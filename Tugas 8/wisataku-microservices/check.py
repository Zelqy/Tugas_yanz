from pathlib import Path as P
import json,urllib.request as u,urllib.error as e,secrets,re,subprocess as sp,os
base='http://127.0.0.1:3008';b=P('Bukti');b.mkdir(exist_ok=True);rows=[]
admin=next(x.split('=',1)[1] for x in P('.env').read_text().splitlines() if x.startswith('ADMIN_PASSWORD='))
def run(m,path,data=None,t='',code=200):
 r=u.Request(base+path,method=m,data=json.dumps(data).encode() if data else None,headers={'Content-Type':'application/json',**({'Authorization':'Bearer '+t} if t else {})})
 try:res=u.urlopen(r,timeout=12)
 except e.HTTPError as err:res=err
 with res:j=json.load(res);assert res.status==code and 'json' in res.headers['Content-Type'],(m,path,res.status)
 if path not in ['/api/docs-json','/graphql']:rows.append((m.lower(),re.sub(r'/\d+(?=/|$)','/{id}',path.split('?')[0]),code))
 return j
s=run('GET','/api/docs-json');assert run('GET','/health')['reservasi']['status']=='ok'
for v in ['','/v1']:
 assert run('GET',v or '/')['status']=='ok';assert run('GET',v+'/health')['destinasi']['status']=='ok'
 acct={'email':secrets.token_hex(10)+'@example.com','password':secrets.token_hex(18)};user=run('POST',v+'/auth/register',dict(acct,nama='Siti'),code=201);assert user['role']=='wisatawan';token=run('POST',v+'/auth/login',acct)['access_token'];adm=run('POST',v+'/auth/login',dict(email='admin@example.test',password=admin))['access_token'];assert token and adm
 assert run('GET',v+'/destinasi?kategori=Pantai')[0]['id']==1
 d=run('GET',v+'/destinasi/1/lengkap');assert d['hargaTiket']==15000
 dest=dict(nama='Data '+secrets.token_hex(3),kategori='Uji',hargaTiket=12500);x=run('POST',v+'/destinasi',dest,adm,201);assert x['nama']==dest['nama'] and x['id']>6;path=v+'/destinasi/'+str(x['id']);assert run('PATCH',path,{'hargaTiket':15000},adm)['hargaTiket']==15000
 assert run('POST',path+'/ulasan',dict(rating=4,komentar='Uji'),token,201)['rating']==4;assert run('GET',path)['ratingRata']==4
 assert run('DELETE',path,None,adm)['id']==x['id'];run('GET',path,code=404)
 order=run('POST',v+'/reservasi',dict(destinasiId=1,tanggalKunjungan='2027-12-25',jumlahTiket=2),token,201);assert order['totalHarga']==30000 and run('GET',v+'/reservasi/saya',t=token)[0]['id']==order['id']
assert run('GET','/v2/destinasi')[0].get('hargaDewasa') is not None and run('GET','/v2/destinasi/1')['hargaAnak']==7500
q='{destinasi(id:1){nama hargaTiket ratingRata ulasan{rating komentar} fasilitas{namaFasilitas}}}';g=run('POST','/graphql',{'query':q});assert 'errors' not in g and g['data']['destinasi']==dict(nama=d['nama'],hargaTiket=d['hargaTiket'],ratingRata=d['ratingRata'],ulasan=[{k:x[k] for k in ['rating','komentar']} for x in d['ulasanTerbaru']],fasilitas=[dict(namaFasilitas=x['namaFasilitas']) for x in d['fasilitas']]);
expected={(m,p) for p,item in s['paths'].items() for m in item};assert expected=={(m,p) for m,p,c in rows if c<300};assert all(str(c) in s['paths'][p][m]['responses'] for m,p,c in rows);print('REST',len(expected),'GraphQL matches REST',len(g['data']['destinasi']['ulasan']))
for n,obj in [('operasi',rows),('openapi',s),('graphql',dict(query=q,response=g)),('reservasi',{k:order[k] for k in ['id','destinasiId','jumlahTiket','totalHarga','status']})]:(b/(n+'.json')).write_text(json.dumps(obj,indent=2,ensure_ascii=False),encoding='utf8')
