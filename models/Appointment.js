const mongoose = require('mongoose');
const schema = new mongoose.Schema({
 name:{type:String,required:true,trim:true,maxlength:160},
 email:{type:String,required:true,trim:true,lowercase:true,maxlength:254},
 phone:{type:String,required:true,trim:true,maxlength:40},
 service:{type:String,required:true,enum:['Tax Consultation','Accounting Services','Financial Planning','Business Advisory']},
 appointmentType:{type:String,required:true,enum:['in-person','virtual']},
 date:{type:Date,required:true},
 timeSlot:{startTime:{type:String,required:true},endTime:{type:String,required:true}},
 notes:{type:String,default:'',maxlength:4000},
 status:{type:String,enum:['scheduled','completed','cancelled'],default:'scheduled'}
},{timestamps:true});
// A unique index prevents concurrent bookings of the same date/time.
// Index creation requires existing active appointments to have no duplicates.
schema.index({date:1,'timeSlot.startTime':1},{unique:true,partialFilterExpression:{status:{$in:['scheduled','completed']}}});
module.exports=mongoose.model('Appointment',schema);
