import { NextRequest, NextResponse } from "next/server";

export const runtime = "nodejs";

async function sendEmail(to:string, subject:string, html:string){
  const key = process.env.RESEND_API_KEY;
  if(!key){ console.log("[INTAKE] Email not sent (no RESEND_API_KEY)."); return; }
  const r = await fetch("https://api.resend.com/emails", {
    method:"POST",
    headers:{
      "Authorization": `Bearer ${key}`,
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      from: "intake@notify.smc-app.local",
      to: [to],
      subject,
      html
    })
  });
  if(!r.ok){
    console.error("Resend failed", await r.text());
  }
}

export async function POST(req: NextRequest){
  try{
    const data = await req.json();
    const to = process.env.INTAKE_TO_EMAIL || "you@example.com";
    const site = process.env.SITE_NAME || "Sell My Cybertruck";
    const base = process.env.PUBLIC_BASE_URL || "";

    const html = `
      <h2>${site} — New Intake</h2>
      <p><b>VIN:</b> ${data.vin}</p>
      <p><b>Name:</b> ${data.firstName} ${data.lastName}</p>
      <p><b>Phone:</b> ${data.phone} | <b>Email:</b> ${data.email}</p>
      <p><b>ZIP:</b> ${data.zip} | <b>State:</b> ${data.registrationState}</p>
      <p><b>Foundation:</b> ${data.isFoundation} | <b>Odometer:</b> ${data.odometer}</p>
      <p><b>Title:</b> ${data.titleStatus} ${data.lienholder?(" — "+data.lienholder):""} ${data.payoffAmount?(" — $"+data.payoffAmount):""}</p>
      <p><b>Urgency:</b> ${data.urgency} | <b>Contact:</b> ${data.contactPref} ${data.contactTime}</p>
      <p><b>Attest:</b> Owner ${data.attestOwner}, Odometer ${data.attestOdometer}, PhotosToday ${data.attestPhotosToday}</p>
      ${base?`<p><a href="${base}">View site</a></p>`:""}
      <hr />
      <p><b>${(data.uploads?.length||0)} upload(s)</b> attached inline below (MVP):</p>
      ${(data.uploads||[]).map((u:any,i:number)=>`<div><div>${i+1}. ${u.kind} — ${u.name}</div><img src="${u.dataUrl}" style="max-width:420px;border:1px solid #ccc;border-radius:8px;margin:6px 0"/></div>`).join("")}
    `;

    await sendEmail(to, `[${site}] New Cybertruck Intake — ${data.vin}`, html);

    console.log("[INTAKE] New submission", {
      vin: data.vin, name: `${data.firstName} ${data.lastName}`, phone: data.phone, email: data.email, uploads: (data.uploads||[]).length
    });

    return NextResponse.json({ ok: true });
  }catch(e:any){
    console.error(e);
    return new NextResponse(e?.message || "Bad request", { status: 400 });
  }
}
