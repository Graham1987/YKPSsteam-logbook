// PP-OCRv5 mobile detection and recognition. Only model assets are fetched.
import * as ort from './model/ort.wasm.min.mjs';
ort.env.wasm.numThreads=1;
ort.env.wasm.wasmPaths=new URL('./model/',import.meta.url).href;
let ready;
async function load(){
  const asset=name=>new URL('./model/'+name,import.meta.url).href;
  const session=name=>ort.InferenceSession.create(asset(name),{executionProviders:['wasm']});
  const chars=await (await fetch(asset('characters.json'))).json();
  const det=await session('det.onnx');
  try{return {chars,det,rec:await session('rec.onnx')};}
  catch(e){await det.release();throw e;}
}
async function infer(model,image,rect,w,h,detect){
  const canvas=document.createElement('canvas');canvas.width=w;canvas.height=h;
  const ctx=canvas.getContext('2d');
  ctx.fillStyle='#fff';ctx.fillRect(0,0,w,h);
  ctx.drawImage(image,...rect,0,0,w,h);
  const pixels=ctx.getImageData(0,0,w,h).data;
  const n=w*h,data=new Float32Array(n*3);
  for(let c=0;c<3;c++){
    const mean=detect?[.485,.456,.406][c]:.5,std=detect?[.229,.224,.225][c]:.5;
    for(let i=0;i<n;i++)data[c*n+i]=(pixels[4*i+2-c]/255-mean)/std;
  }
  const input=new ort.Tensor('float32',data,[1,3,h,w]);
  try{return (await model.run({[model.inputNames[0]]:input}))[model.outputNames[0]];}
  finally{input.dispose();}
}
// Connected regions in the detector's probability map, expanded to capture character edges.
function regions({data,dims},image){
  const [h,w]=dims.slice(-2),queue=new Int32Array(w*h),boxes=[];
  for(let i=0;i<w*h;i++){
    if(data[i]<.3)continue;
    let end=1,l=w,r=0,t=h,b=0;
    queue[0]=i;data[i]=0;
    for(let j=0;j<end;j++){
      const p=queue[j],x=p%w,y=Math.floor(p/w);
      l=Math.min(l,x);r=Math.max(r,x);t=Math.min(t,y);b=Math.max(b,y);
      for(const k of [p-w,p+w,x?p-1:-1,x<w-1?p+1:-1]){
        if(data[k]>=.3){queue[end++]=k;data[k]=0;}
      }
    }
    if(end<12||r-l<3||b-t<2)continue;
    const pad=Math.max(2,Math.min(r-l,b-t)*.68);
    boxes.push([Math.max(0,l-pad),Math.max(0,t-pad),Math.min(w,r+pad),Math.min(h,b+pad)]);
  }
  boxes.sort((a,b)=>a[1]-b[1]);
  const lines=[];
  for(const box of boxes){
    let line=lines.at(-1);
    if(!line||box[1]>line[0][1]+(line[0][3]-line[0][1])*.5)lines.push(line=[]);
    line.push(box);
  }
  return lines.flatMap(line=>line.sort((a,b)=>a[0]-b[0])).map(([l,t,r,b])=>
    [l*image.width/w,t*image.height/h,(r-l)*image.width/w,(b-t)*image.height/h]);
}
function decode({data,dims},chars){
  const count=dims.at(-1);
  if(count!==chars.length)throw Error('Recognition dictionary mismatch.');
  let prev=0,text='',confidence=0,n=0;
  for(let i=0;i<data.length;i+=count){
    let best=0;
    for(let j=1;j<count;j++)if(data[i+j]>data[i+best])best=j;
    if(best&&best!==prev){text+=chars[best];confidence+=data[i+best];n++;}
    prev=best;
  }
  return n&&confidence/n>.60?text.trim():'[unclear]';
}
export async function readPage(blob,signal,progress=()=>{}){
  const {det,rec,chars}=await (ready??=load().catch(e=>{ready=null;throw e;}));
  signal.throwIfAborted();
  const img=await createImageBitmap(blob);
  try{
    const scale=960/Math.max(img.width,img.height);
    const size=x=>Math.max(32,Math.round(x*scale/32)*32);
    const map=await infer(det,img,[0,0,img.width,img.height],size(img.width),size(img.height),true);
    const boxes=regions(map,img);map.dispose();
    if(!boxes.length)throw Error('No readable lines found. Try a brighter, upright scan or enter the text manually.');
    if(boxes.length>180)throw Error('Dense page. Crop it into smaller sections and retry.');
    const lines=[];
    for(const rect of boxes){
      signal.throwIfAborted();
      progress('Reading text region '+(lines.length+1)+' of '+boxes.length+'…');
      const width=Math.min(1600,Math.max(32,Math.round(48*rect[2]/rect[3])));
      const out=await infer(rec,img,rect,width,48,false);
      try{lines.push(decode(out,chars));}finally{out.dispose();}
      await new Promise(resolve=>setTimeout(resolve,0));
    }
    return lines.join('\n');
  }finally{img.close();}
}
