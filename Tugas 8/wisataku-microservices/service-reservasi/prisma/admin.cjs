const {PrismaClient}=require('@prisma/client');
const bcrypt=require('bcrypt'),db=new PrismaClient();
async function seed(){
 if(!process.env.ADMIN_PASSWORD)throw Error('Set ADMIN_PASSWORD');
 const email='admin@example.test';
 await db.user.upsert({where:{email},update:{},create:{nama:'Admin Praktikum',email,role:'admin',passwordHash:await bcrypt.hash(process.env.ADMIN_PASSWORD,10)}});
}
seed().catch(e=>{console.error(e.name);process.exitCode=1}).finally(()=>db.$disconnect());
