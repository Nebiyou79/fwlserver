const Appointment=require('../models/Appointment');
const Availability=require('../models/Availability');
const {DateTime}=require('luxon');
const ZONE='America/New_York';
const SERVICES=['Tax Consultation','Accounting Services','Financial Planning','Business Advisory'];
const validDate=d=>typeof d==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(d)&&DateTime.fromISO(d,{zone:ZONE}).isValid;
const dateKey=d=>new Date(`${d}T00:00:00.000Z`);
const normalizeTime=t=>typeof t==='string'&&/^\d{2}:00(?::00)?$/.test(t)?t.slice(0,5):null;
function httpError(status,message){const e=new Error(message);e.status=status;return e;}
function validate(v){
 if(!v||typeof v!=='object')throw httpError(422,'Invalid booking information');
 const name=typeof v.name==='string'?v.name.trim():'';
 const email=typeof v.email==='string'?v.email.trim().toLowerCase():'';
 const phone=typeof v.phone==='string'?v.phone.trim():'';
 const notes=typeof v.notes==='string'?v.notes.trim():'';
 const start=normalizeTime(v.timeSlot?.startTime),end=normalizeTime(v.timeSlot?.endTime);
 if(name.length<2||name.length>160||email.length>254||!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)||phone.length<5||phone.length>40||notes.length>4000||!SERVICES.includes(v.service)||!['in-person','virtual'].includes(v.appointmentType)||!validDate(v.date)||!start||!end)throw httpError(422,'Invalid booking information');
 return {name,email,phone,notes,service:v.service,appointmentType:v.appointmentType,date:v.date,timeSlot:{startTime:start,endTime:end}};
}
async function getSlots(date){
 if(!validDate(date))throw httpError(400,'Invalid date');
 const day=DateTime.fromISO(date,{zone:ZONE});const now=DateTime.now().setZone(ZONE);
 if(day.startOf('day')<now.startOf('day')||day.weekday>5)return [];
 const range={ $gte:dateKey(date), $lt:dateKey(day.plus({days:1}).toISODate()) };
 const overrides=await Availability.find({date:range}).lean();
 if(overrides.some(a=>a.isHoliday))return [];
 const startHour=Math.max(13,Number(process.env.START_HOUR||13));
 const endHour=Math.min(24,Number(process.env.END_HOUR||17));
 const existing=await Appointment.find({date:range,status:{$ne:'cancelled'}}).select('timeSlot.startTime').lean();
 const taken=new Set(existing.map(a=>normalizeTime(a.timeSlot?.startTime)).filter(Boolean));
 const slots=[];
 for(let h=startHour;h<endHour;h++){
  const startTime=`${String(h).padStart(2,'0')}:00`,endTime=`${String(h+1).padStart(2,'0')}:00`;
  if(taken.has(startTime))continue;
  if(date===now.toISODate()&&h<=now.hour)continue;
  // Honor previously configured blocked/disabled slots, if a date override exists.
  if(overrides.some(a=>a.slots?.some(s=>normalizeTime(s.startTime)===startTime && (s.available===false || s.bookedCount>=s.maxCapacity))))continue;
  slots.push({startTime,endTime});
 }
 return slots;
}
async function createBooking(payload){
 const v=validate(payload);
 if(!(await getSlots(v.date)).some(s=>s.startTime===v.timeSlot.startTime&&s.endTime===v.timeSlot.endTime))throw httpError(409,'This time is no longer available');
 try{
  const doc=await Appointment.create({...v,date:dateKey(v.date),timeSlot:{startTime:`${v.timeSlot.startTime}:00`,endTime:`${v.timeSlot.endTime}:00`}});
  return {...v,id:String(doc._id)};
 }catch(e){if(e.code===11000)throw httpError(409,'This time has already been booked');throw e;}
}
module.exports={getSlots,createBooking,validDate};
