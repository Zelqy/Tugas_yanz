import json,urllib.request as u,urllib.error as err,secrets,datetime
from pathlib import Path
url='http://127.0.0.1:3000';out=[]
def req(path,expect=200,body=None,token=None):
 h={'Accept':'application/json'}
 if body is not None:h['Content-Type']='application/json'
 if token:h['Authorization']='Bearer '+token
 q=u.Request(url+path,data=json.dumps(body).encode() if body else None,headers=h)
 try:r=u.urlopen(q,timeout=10)
 except err.HTTPError as e:r=e
 with r:j=json.load(r);status=r.status
 print(q.get_method(),path,status,flush=True);assert status==expect and 'json' in r.headers['Content-Type'];out.append(dict(method=q.get_method(),path=path,status=status));return j
health=req('/health');assert health['gateway']=='ok' and all(health[k]['service']=='service-'+k and health[k]['status']=='ok' for k in ['destinasi','reservasi'])
legacy=req('/destinasi');a=req('/v1/destinasi');b=req('/v2/destinasi');assert len(a)==6 and sorted(a,key=lambda x:x['id'])==sorted(legacy,key=lambda x:x['id'])
def project(row):
 x=dict(row);t=x.pop('hargaTiket');return dict(x,hargaDewasa=t,hargaAnak=int(t/2+.5))
assert sorted(map(project,a),key=lambda x:x['id'])==sorted(b,key=lambda x:x['id'])
v1=req('/v1/destinasi/1');v2=req('/v2/destinasi/1');print(v1,v2);assert project(v1)==v2 and v2['hargaAnak']==7500
assert [x['id'] for x in req('/v2/destinasi?kategori=Pantai')]==[1]
full=req('/v1/destinasi/1/lengkap');assert len(full['ulasanTerbaru'])==3 and len(full['fasilitas'])==4
assert req('/v2/destinasi/99999',404).get('message');assert req('/v1/reservasi',401,{'destinasiId':1,'jumlahTiket':2,'tanggalKunjungan':'2027-03-01'}).get('message')
login={'email':secrets.token_hex(7)+'@example.com','password':secrets.token_hex(14)};me=req('/v1/auth/register',201,dict(login,nama='Penguji Bab VII'));assert me['role']=='wisatawan';token=req('/v1/auth/login',200,login)['access_token'];assert token
order=req('/v1/reservasi',201,dict(destinasiId=1,jumlahTiket=2,tanggalKunjungan='2027-03-01'),token);assert order['totalHarga']==30000 and order['status']=='pending';assert req('/v1/reservasi/saya',token=token)[0]['id']==order['id'];docs=req('/api/docs-json');assert all(f'/v{i}/destinasi' in docs['paths'] for i in [1,2]);print('ops',len(out),len(docs['paths']));Path('Bukti').mkdir(exist_ok=True);Path('Bukti/uji.json').write_text(json.dumps(dict(date=str(datetime.date.today()),checks=out,health=health,v1=v1,v2=v2,reservasi={k:order[k] for k in ['id','destinasiId','jumlahTiket','totalHarga','status']},catalogCount=len(a)),indent=2),encoding='utf8')
