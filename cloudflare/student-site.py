"""Build student-only static files in a fresh directory outside the repository."""
from pathlib import Path
import sys
root=Path(__file__).resolve().parents[1]
dest=Path(sys.argv[1])
dest.mkdir(exist_ok=False)
api='https://ykps-steam-logbook-dev.pages.dev'
s=(root/'index.html').read_text()
# Exclude the private teacher folder shortcut from the student build.
s=''.join(line for line in s.splitlines(keepends=True) if 'Open YK Pao OneDrive</a>' not in line)
assert 'YKPS_STEAM_Portfolios_2026_2027' not in s
for prefix in ['fetch("/api/portfolio"', "fetch('/api/submissions'"]:
    assert s.count(prefix)==1
    s=s.replace(prefix,prefix.replace('/api/',api+'/api/'))
start=s.index('  function teacherLink(){')
end=s.index('  async function storeDirect',start)
s=s[:start]+s[end:]
start=s.index('  $("mTch").onclick=')
end=s.index('  $("odLink").value=',start)
s=s[:start]+"""  function clearTeacherReset(){}
  $('pwMod').remove();
  $('mTch').disabled=true;
"""+s[end:]
start=s.index("  $('practiceTest').onclick=")
end=s.index('  function aStatus(',start)
s=s[:start]+"  function showPrivate(){}\n"+s[end:]
assert 'TEACHER_RECOVERY_CODE' not in s
s=s.replace("endpoint:'/api/buddy'",f"endpoint:'{api}/api/buddy'")
import shutil
shutil.copytree(root/'buddy',dest/'buddy')
shutil.copytree(root/'guide',dest/'guide')
(dest/'index.html').write_text(s)
(dest/'offline.js').write_bytes((root/'offline.js').read_bytes())
(dest/'_headers').write_text("""/*
  Referrer-Policy: no-referrer
  X-Content-Type-Options: nosniff
  Content-Security-Policy: frame-ancestors 'none'; object-src 'none'; base-uri 'none'
""")
