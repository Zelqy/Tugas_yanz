from pathlib import Path
import secrets,os
p=Path(__file__).resolve().with_name('.env')
with p.open('x',encoding='ascii') as f:
 os.chmod(p,0o600)
 for key in ['DB_ROOT','DEST_PASSWORD','RES_PASSWORD','JWT_SECRET','ADMIN_PASSWORD']:print(key+'='+secrets.token_hex(32),file=f)
print('Konfigurasi lokal dibuat. Simpan .env bersama cadangan volume, jangan unggah.')
