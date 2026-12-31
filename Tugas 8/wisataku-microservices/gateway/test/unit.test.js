const {prices}=require('../dist/destinasi/v2.controller');
const {RolesGuard}=require('../dist/auth/roles.guard');
const {toHttpException}=require('../dist/common/microservice-client');
test('Harga anak dibulatkan dan kolom v1 tidak bocor',()=>expect(prices({id:1,hargaTiket:15001})).toEqual({id:1,hargaDewasa:15001,hargaAnak:7501}));
test('Harga nol dipertahankan',()=>expect(prices({hargaTiket:0}).hargaAnak).toBe(0));
const guard=role=>new RolesGuard({getAllAndOverride:()=>['admin']}).canActivate({getHandler(){},getClass(){},switchToHttp:()=>({getRequest:()=>({user:{role}})})});
test('Admin lolos aturan admin',()=>expect(guard('admin')).toBe(true));
test('Wisatawan ditolak pada aturan admin',()=>expect(()=>guard('wisatawan')).toThrow(/admin/));
test('Kesalahan 404 dari TCP tetap 404',()=>expect(toHttpException({statusCode:404,message:'Tidak ditemukan'},'destinasi.findOne').getStatus()).toBe(404));
