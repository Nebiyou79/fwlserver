const express=require('express');const router=express.Router();
const {getSlots,createBooking,validDate}=require('../services/booking');const {sendBookingEmails}=require('../services/email');
router.get('/availability',async(req,res,next)=>{try{if(!validDate(req.query.date))return res.status(400).json({error:'Invalid date. Use YYYY-MM-DD.'});res.json(await getSlots(req.query.date));}catch(e){next(e)}});
router.post('/',async(req,res,next)=>{try{const booking=await createBooking(req.body);res.status(201).json({success:true,message:'Appointment booked successfully',id:booking.id});void sendBookingEmails(booking).catch(e=>console.error('[email] Unexpected error:',e.message));}catch(e){next(e)}});
module.exports=router;
