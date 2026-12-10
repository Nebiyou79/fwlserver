const nodemailer=require('nodemailer');
const escape=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const transporter=nodemailer.createTransport({host:process.env.SMTP_HOST,port:Number(process.env.SMTP_PORT||465),secure:Number(process.env.SMTP_PORT||465)===465,auth:{user:process.env.SMTP_USER,pass:process.env.SMTP_PASSWORD},connectionTimeout:12000,greetingTimeout:12000,socketTimeout:15000});
function details(b){return `<table cellpadding="7" style="border-collapse:collapse"><tr><td>Service</td><td>${escape(b.service)}</td></tr><tr><td>Date</td><td>${escape(b.date)}</td></tr><tr><td>Time (Eastern)</td><td>${escape(b.timeSlot.startTime)}–${escape(b.timeSlot.endTime)}</td></tr><tr><td>Meeting</td><td>${b.appointmentType==='virtual'?'Virtual':'In person'}</td></tr></table>`;}
function wrapper(body){return `<!doctype html><html><body style="font-family:Arial,sans-serif;color:#19283c;max-width:600px;margin:auto"><header style="background:#102c4b;color:#fff;padding:22px"><h2>FINANCE WORLD</h2><div>Haile &amp; Associates, PC</div></header><main style="padding:22px">${body}</main><footer style="background:#f4f5f7;padding:16px;font-size:12px">Finance World · fwl-cpa.com</footer></body></html>`;}
async function sendBookingEmails(b){
 const from={name:'Finance World',address:process.env.MAIL_FROM||process.env.SMTP_USER};
 const tasks=[
  {label:'customer',mail:{from,to:b.email,subject:`Finance World appointment confirmation — ${b.date}`,html:wrapper(`<h3>Appointment confirmed</h3><p>Dear ${escape(b.name)},</p><p>Thank you for scheduling an appointment with Finance World.</p>${details(b)}<p>For questions, reply to this email.</p>`) }},
  {label:'admin',mail:{from,to:process.env.ADMIN_EMAIL,replyTo:b.email,subject:`New appointment #${b.id}: ${b.name}`,html:wrapper(`<h3>New appointment #${b.id}</h3><p><strong>Name:</strong> ${escape(b.name)}<br><strong>Email:</strong> ${escape(b.email)}<br><strong>Phone:</strong> ${escape(b.phone)}</p>${details(b)}<p><strong>Notes:</strong> ${escape(b.notes||'None')}</p>`)}}
 ];
 return Promise.allSettled(tasks.map(async t=>{const result=await transporter.sendMail(t.mail);console.log(`[email] ${t.label} accepted: ${result.messageId}`);return t.label;})).then(results=>{results.forEach((r,i)=>{if(r.status==='rejected')console.error(`[email] ${tasks[i].label} failed:`,r.reason?.message||r.reason)});return results;});
}
module.exports={sendBookingEmails,transporter};
