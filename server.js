require('dotenv').config({path:require('path').join(__dirname,'.env')});
const express=require('express');const cors=require('cors');const helmet=require('helmet');const rateLimit=require('express-rate-limit');const mongoose=require('mongoose');
const app=express();app.disable('x-powered-by');app.use(helmet());
const allowed=(process.env.CLIENT_URL||'http://localhost:3000,https://fwl-cpa.com,https://www.fwl-cpa.com').split(',').map(s=>s.trim());
app.use(cors({origin(origin,cb){if(!origin||allowed.includes(origin))return cb(null,true);cb(new Error('Origin not allowed'));},methods:['GET','POST','OPTIONS'],allowedHeaders:['Content-Type']}));
app.use(express.json({limit:'32kb'}));
app.get('/api/health',async(req,res)=>{try{await mongoose.connection.db.admin().ping();res.json({ok:true,service:'Finance World Booking API',database:'connected',databaseType:'MongoDB'});}catch(e){res.status(503).json({ok:false,error:'Database unavailable'});}});
app.use('/api/appointments',rateLimit({windowMs:15*60*1000,limit:60,standardHeaders:'draft-7',legacyHeaders:false}),require('./routes/appointments'));
app.use((req,res)=>res.status(404).json({error:'API endpoint not found'}));
app.use((err,req,res,next)=>{if(err.message==='Origin not allowed')return res.status(403).json({error:'Origin not allowed'});console.error('[api]',err);res.status(err.status||500).json({error:err.status?err.message:'Internal server error'});});
async function start(){
 if(!process.env.MONGODB_URI)throw new Error('MONGODB_URI must be configured');
 await mongoose.connect(process.env.MONGODB_URI,{serverSelectionTimeoutMS:12000});
 // Ensure uniqueness is enforced before accepting bookings. Fails if existing duplicates need cleanup.
 await require('./models/Appointment').createIndexes();
 await require('./models/Availability').createIndexes();
 console.log('MongoDB connected:',mongoose.connection.name);
 console.log('Allowed origins:',allowed.join(', '));
 const port=process.env.PORT||5000;
 const server=app.listen(port,()=>console.log(`Finance World API listening on port ${port}; MongoDB connected`));
 process.on('SIGTERM',()=>server.close(()=>mongoose.disconnect().finally(()=>process.exit(0))));
}
start().catch(e=>{console.error('[startup]',e.message);process.exit(1)});
