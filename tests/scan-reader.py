"""Exercise the actual local OCR model. Supply a Caveat TTF as the first argument."""
from playwright.sync_api import sync_playwright
from reportlab.pdfgen import canvas
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from tempfile import TemporaryDirectory
from pathlib import Path
import sys
with TemporaryDirectory() as folder,sync_playwright() as pw:
    pdfmetrics.registerFont(TTFont('hand',sys.argv[1]))
    pdf=Path(folder)/'example.pdf'
    c=canvas.Canvas(str(pdf),pagesize=(640,350),pageCompression=0)
    for i in range(13):
        c.setFont('hand',42)
        c.drawString(50,200,'I measured 15 volts.')
        c.addLiteral('%'+' '*2000000)
        c.showPage()
    c.save()
    assert pdf.stat().st_size>25000000
    b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
    p=b.new_page(ignore_https_errors=True)
    p.goto(sys.argv[2] if len(sys.argv)>2 else 'http://localhost:8793/')
    p.set_content('<input type=file>')
    p.set_input_files('input',pdf)
    result=p.evaluate("""async()=>{
      const {pages,transcribe}=await import('/teacher/local.js');
      const signal=new AbortController().signal;
      const file=document.querySelector('input').files[0];
      const scans=await pages(file,30,signal);
      const photo=await (await fetch(scans[0])).blob();
      const large=new File([photo,new Uint8Array(26000000)],'large.jpg',{type:'image/jpeg'});
      const [second]=await pages(large,17,signal);
      const texts=[];
      for(const src of [scans[0],second])texts.push(await transcribe(await (await fetch(src)).blob(),signal));
      for(const [f,n] of [[file,12],[{size:75000001},30]]){
        let error='';
        try{await pages(f,n,signal);}catch(e){error=e.message;}
        if(!/30 pages|75 MB/.test(error))throw Error('Missing limit warning');
      }
      return [scans.length,...texts];
    }""")
    print(result)
    assert result==[13,'I measured 15 volts.','I measured 15 volts.']
