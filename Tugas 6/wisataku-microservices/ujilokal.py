"""Pengujian lokal WisataKu Bab VI. Gunakan hanya pada salinan baru."""
import os,sys,time,secrets,subprocess,shutil,socket,tempfile,json,urllib.request,sqlite3
from pathlib import Path
root=Path(__file__).resolve().parent
host='127.0.0.1';ports={'service-destinasi':5001,'service-reservasi':5002,'gateway':3000}
def active(port):
 with socket.socket() as s:
  s.settimeout(.4);return s.connect_ex((host,port))==0
if any(active(n) for n in ports.values()):sys.exit('Port latihan sedang dipakai. Jangan hentikan proses lain; coba lagi nanti.')
if any((root/k/'.env').exists() for k in ports):sys.exit('Gunakan salinan baru tanpa .env.')
base={**os.environ,'JWT_SECRET':secrets.token_urlsafe(40),'PASS_LAB':secrets.token_hex(16),'SERVICE_DESTINASI_HOST':host,'SERVICE_RESERVASI_HOST':host,'DESTINASI_SERVICE_HOST':host,'RESERVASI_SERVICE_HOST':host,'PORT':'3000','DESTINASI_SERVICE_PORT':'5001','SERVICE_DESTINASI_PORT':'5001','RESERVASI_SERVICE_PORT':'5002','SERVICE_RESERVASI_PORT':'5002'}
npm=shutil.which('npm.cmd' if os.name=='nt' else 'npm');assert npm and shutil.which('node')
lab=Path(tempfile.mkdtemp(prefix='uji-',dir=root));children=[];envs={}
try:
 for name,port in ports.items():
  wd=root/name;env={**base,'DATABASE_URL':'file:'+(lab/(name+'.db')).as_posix()};envs[name]=env
  def run(*args): subprocess.run(args,cwd=wd,env=env,check=True,timeout=240)
  if not (wd/'node_modules').exists():run(npm,'ci','--ignore-scripts','--prefer-offline','--no-fund','--no-audit')
  if name!='gateway':
   for cmd in [('generate',),('migrate','deploy')]:run('node','node_modules/prisma/build/index.js',*cmd)
   run('node','prisma/seed.cjs')
  run(npm,'run','build')
 for name,port in ports.items():
  if active(port):raise RuntimeError('Port sudah digunakan')
  proc=subprocess.Popen(['node','dist/main.js'],cwd=root/name,env=envs[name],stdout=subprocess.DEVNULL);children.append(proc)
  for _ in range(150):
   if proc.poll()!=None:raise RuntimeError('Aplikasi berhenti: '+name)
   if active(port):break
   time.sleep(.15)
  assert active(port) and proc.poll()==None;print(name,port,'siap',flush=True)
 with urllib.request.urlopen('http://127.0.0.1:3000/health',timeout=8) as r:health=json.load(r)
 assert all(health[k]['service']=='service-'+k and health[k]['status']=='ok' for k in ['destinasi','reservasi'])
 subprocess.run([sys.executable,'-X','utf8','verify-bab6.py'],env=base,cwd=root,check=True,timeout=90)
 with sqlite3.connect(lab/'service-reservasi.db') as con:orders=con.execute('SELECT id,destinasiId,jumlahTiket,totalHarga,status FROM Reservasi').fetchall()
 with sqlite3.connect(lab/'service-destinasi.db') as con:count=con.execute('SELECT count(*) FROM Destinasi WHERE id=?',(orders[0][1],)).fetchone()[0]
 print('Reservasi (ID, tujuan, tiket, total, status):',orders,'; destinasi terkait tersisa:',count)
finally:
 for proc in reversed(children):
  if proc.poll()==None:proc.terminate();proc.wait(timeout=12)
 print('Proses latihan dihentikan. Data latihan terpisah di',lab.name)
