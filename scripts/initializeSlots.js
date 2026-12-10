require('dotenv').config({path:require('path').join(__dirname,'../.env')});
const mongoose=require('mongoose');
const {DateTime}=require('luxon');
const Availability=require('../models/Availability');
async function main(){
 const days=Number(process.argv[2]||365);
 if(!Number.isInteger(days)||days<1||days>3660)throw Error('Days must be 1–3660');
 if(!process.env.MONGODB_URI)throw Error('MONGODB_URI missing');
 await mongoose.connect(process.env.MONGODB_URI);
 await Availability.createIndexes();
 const today=DateTime.now().setZone('America/New_York').startOf('day');
 let created=0,skipped=0;
 for(let i=0;i<days;i++){
  const day=today.plus({days:i});if(day.weekday>5)continue;
  const date=new Date(day.toISODate()+'T00:00:00Z');
  const next=new Date(day.plus({days:1}).toISODate()+'T00:00:00Z');
  if(await Availability.exists({date:{$gte:date,$lt:next}})){skipped++;continue;}
  const slots=Array.from({length:4},(_,i)=>({startTime:`${13+i}:00:00`,endTime:`${14+i}:00:00`,available:true,maxCapacity:1,bookedCount:0}));
  const r=await Availability.updateOne({date},{$setOnInsert:{date,slots,businessHours:{open:'13:00:00',close:'17:00:00'},isHoliday:false}},{upsert:true});
  created+=r.upsertedCount;skipped+=1-r.upsertedCount;
 }
 console.log(`Database ${mongoose.connection.name}: ${created} dates created, ${skipped} existing dates preserved.`);
}
main().catch(e=>{console.error(e.message);process.exitCode=1;}).finally(()=>mongoose.disconnect());
