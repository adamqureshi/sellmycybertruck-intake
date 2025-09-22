"use client";
import { useState, useMemo } from "react";
import { z } from "zod";

const schema = z.object({
  vin: z.string().length(17),
  phone: z.string().min(8),
  smsConsent: z.boolean().refine(v=>v===true, "SMS consent required"),
  email: z.string().email(),
  firstName: z.string().min(1),
  lastName: z.string().min(1),
  zip: z.string().min(5).max(10),
  isFoundation: z.enum(["yes","no","unsure"]),
  odometer: z.number().min(0).max(500000),
  titleStatus: z.enum(["title_in_hand","has_loan"]),
  lienholder: z.string().optional(),
  payoffAmount: z.number().optional(),
  payoffGoodThrough: z.string().optional(),
  registrationState: z.string().min(2).max(2),
  urgency: z.enum(["today","1_3_days","4_7_days","exploring"]),
  contactPref: z.enum(["text","call","email"]),
  contactTime: z.enum(["am","pm","eve"]),
  attestOwner: z.boolean(),
  attestOdometer: z.boolean(),
  attestPhotosToday: z.boolean(),
});

type FormData = z.infer<typeof schema> & {
  uploads: { kind: string; name: string; dataUrl: string }[]
};

export default function Home() {
  const [step, setStep] = useState(1);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [uploads, setUploads] = useState<{kind:string; name:string; dataUrl:string}[]>([]);

  const [form, setForm] = useState<FormData>({
    vin:"", phone:"", smsConsent:false, email:"", firstName:"", lastName:"", zip:"",
    isFoundation:"unsure", odometer:0, titleStatus:"title_in_hand",
    lienholder:"", payoffAmount: undefined, payoffGoodThrough:"",
    registrationState:"NY",
    urgency:"today", contactPref:"text", contactTime:"am",
    attestOwner:false, attestOdometer:false, attestPhotosToday:false,
    uploads: []
  });

  const stepDots = useMemo(()=>[1,2,3,4].map(i => <div key={i} className={"dot"+(i===step?" on":"")}/>),[step]);

  function update<K extends keyof FormData>(key:K, value:FormData[K]){
    setForm(prev => ({...prev, [key]: value}));
  }

  async function onSubmit(e: React.FormEvent){
    e.preventDefault();
    setError(null);
    try{
      const parsed = schema.parse(form);
      setSubmitting(true);
      const res = await fetch("/api/intake", {
        method:"POST",
        headers:{ "Content-Type":"application/json" },
        body: JSON.stringify({...parsed, uploads})
      });
      if(!res.ok){ throw new Error(await res.text()); }
      window.location.href = "/thank-you";
    }catch(err:any){
      setError(err?.message || "Something went wrong");
    }finally{
      setSubmitting(false);
    }
  }

  async function handleFiles(kind:string, files: FileList | null){
    if(!files || !files.length) return;
    const max = 6; // MVP safety
    const selected = Array.from(files).slice(0, max);
    const encoded = await Promise.all(selected.map(f => new Promise<{kind:string; name:string; dataUrl:string}>((resolve,reject)=>{
      const reader = new FileReader();
      reader.onload = () => resolve({ kind, name:f.name, dataUrl: String(reader.result) });
      reader.onerror = reject;
      reader.readAsDataURL(f);
    })));
    const merged = [...uploads, ...encoded].slice(0, max);
    setUploads(merged);
    update("uploads", merged as any);
  }

  return (
    <div className="card">
      <h1>Get a Real Cash Offer for Your Cybertruck—Fast.</h1>
      <p className="lead">Text-first. No lowballs. We close quickly when you’re ready.</p>

      <div className="stepper">{stepDots}</div>

      <form onSubmit={onSubmit}>
        {step===1 && (
          <section>
            <div className="row two">
              <div>
                <label>VIN (17 characters)</label>
                <input value={form.vin} onChange={e=>update("vin", e.target.value.trim().toUpperCase())} placeholder="e.g., 7FCTBEEE..." maxLength={17}/>
                <div className="hint">We verify with live decoders.</div>
              </div>
              <div>
                <label>Mobile number</label>
                <input value={form.phone} onChange={e=>update("phone", e.target.value)} placeholder="+1 917 555 1234"/>
                <div className="hint">By providing your number, you agree to receive texts. Reply STOP to opt out.</div>
              </div>
            </div>
            <div className="row two">
              <div>
                <label>Email</label>
                <input value={form.email} onChange={e=>update("email", e.target.value)} placeholder="you@example.com"/>
              </div>
              <div>
                <label>ZIP</label>
                <input value={form.zip} onChange={e=>update("zip", e.target.value)} placeholder="11713"/>
              </div>
            </div>
            <div className="row two">
              <div>
                <label>First name</label>
                <input value={form.firstName} onChange={e=>update("firstName", e.target.value)} />
              </div>
              <div>
                <label>Last name</label>
                <input value={form.lastName} onChange={e=>update("lastName", e.target.value)} />
              </div>
            </div>
            <label style={{display:"flex",alignItems:"center",gap:8, marginTop:10}}>
              <input type="checkbox" checked={form.smsConsent} onChange={e=>update("smsConsent", e.target.checked)} />
              I agree to receive texts about my cash offer.
            </label>
            <div className="cta" style={{marginTop:14}}>
              <button type="button" className="ghost" onClick={()=>setStep(2)}>Next →</button>
            </div>
          </section>
        )}

        {step===2 && (
          <section>
            <div className="row two">
              <div>
                <label>Foundation Series?</label>
                <select value={form.isFoundation} onChange={e=>update("isFoundation", e.target.value as any)}>
                  <option value="unsure">Not sure</option>
                  <option value="yes">Yes</option>
                  <option value="no">No</option>
                </select>
              </div>
              <div>
                <label>Odometer (miles)</label>
                <input type="number" value={form.odometer} onChange={e=>update("odometer", Number(e.target.value||0))}/>
              </div>
            </div>
            <div className="row two">
              <div>
                <label>Title status</label>
                <select value={form.titleStatus} onChange={e=>update("titleStatus", e.target.value as any)}>
                  <option value="title_in_hand">Title in hand</option>
                  <option value="has_loan">Has a loan</option>
                </select>
              </div>
              <div>
                <label>Registration state</label>
                <input value={form.registrationState} onChange={e=>update("registrationState", e.target.value.toUpperCase().slice(0,2))} placeholder="NY" maxLength={2}/>
              </div>
            </div>

            {form.titleStatus==="has_loan" && (
              <div className="row two">
                <div>
                  <label>Lienholder</label>
                  <input value={form.lienholder||""} onChange={e=>update("lienholder", e.target.value)} placeholder="e.g., Tesla Finance"/>
                </div>
                <div>
                  <label>Estimated payoff (USD)</label>
                  <input type="number" value={form.payoffAmount||0} onChange={e=>update("payoffAmount", Number(e.target.value||0))}/>
                  <div className="hint">We can text you exact payoff steps.</div>
                </div>
              </div>
            )}

            <div className="cta" style={{marginTop:14}}>
              <button type="button" className="ghost" onClick={()=>setStep(1)}>← Back</button>
              <button type="button" className="ghost" onClick={()=>setStep(3)}>Next →</button>
            </div>
          </section>
        )}

        {step===3 && (
          <section>
            <label>Required screenshots</label>
            <div className="uploader">
              <div><b>In-truck Software tab</b> showing odometer</div>
              <input type="file" accept="image/*" multiple onChange={e=>handleFiles("odometer_screen", e.target.files)} />
            </div>
            <div style={{height:8}}/>
            <div className="uploader">
              <div><b>Tesla app</b> home screen showing VIN + odometer</div>
              <input type="file" accept="image/*" multiple onChange={e=>handleFiles("app_screen", e.target.files)} />
            </div>
            <div style={{height:8}}/>
            <label>Vehicle photos (up to 6)</label>
            <div className="uploader">
              <div>Front 3/4, Rear 3/4, Driver, Passenger, Interior, any damage</div>
              <input type="file" accept="image/*" multiple onChange={e=>handleFiles("photo", e.target.files)} />
            </div>
            {uploads.length>0 && (
              <div className="thumbs">
                {uploads.map((u,i)=>(<img key={i} src={u.dataUrl} alt={u.name}/>))}
              </div>
            )}
            <div className="cta" style={{marginTop:14}}>
              <button type="button" className="ghost" onClick={()=>setStep(2)}>← Back</button>
              <button type="button" className="ghost" onClick={()=>setStep(4)}>Next →</button>
            </div>
          </section>
        )}

        {step===4 && (
          <section>
            <label>How fast do you want cash?</label>
            <div className="chips">
              {(["today","1_3_days","4_7_days","exploring"] as const).map(opt => (
                <div key={opt} className={"chip"+(form.urgency===opt?" active":"")} onClick={()=>update("urgency", opt)}>
                  {opt.replace("_","–").replace("_","–").replace("1_3","1–3")}
                </div>
              ))}
            </div>
            <div className="row two" style={{marginTop:10}}>
              <div>
                <label>Best way to contact</label>
                <select value={form.contactPref} onChange={e=>update("contactPref", e.target.value as any)}>
                  <option value="text">Text</option>
                  <option value="call">Call</option>
                  <option value="email">Email</option>
                </select>
              </div>
              <div>
                <label>Best time</label>
                <select value={form.contactTime} onChange={e=>update("contactTime", e.target.value as any)}>
                  <option value="am">Morning</option>
                  <option value="pm">Afternoon</option>
                  <option value="eve">Evening</option>
                </select>
              </div>
            </div>
            <label style={{display:"flex",alignItems:"center",gap:8, marginTop:10}}>
              <input type="checkbox" checked={form.attestOwner} onChange={e=>update("attestOwner", e.target.checked)} />
              I am authorized to sell this vehicle.
            </label>
            <label style={{display:"flex",alignItems:"center",gap:8, marginTop:6}}>
              <input type="checkbox" checked={form.attestOdometer} onChange={e=>update("attestOdometer", e.target.checked)} />
              Odometer reading is accurate.
            </label>
            <label style={{display:"flex",alignItems:"center",gap:8, marginTop:6}}>
              <input type="checkbox" checked={form.attestPhotosToday} onChange={e=>update("attestPhotosToday", e.target.checked)} />
              Photos/screenshots are from today.
            </label>

            {error && <div className="success" style={{borderColor:'#4a2b2b', background:'#1a0c0c', marginTop:10}}>{error}</div>}

            <div className="cta" style={{marginTop:14}}>
              <button type="button" className="ghost" onClick={()=>setStep(3)}>← Back</button>
              <button className="btn" disabled={submitting}>{submitting ? "Submitting..." : "Lock My Cash Offer Review →"}</button>
            </div>
          </section>
        )}
      </form>
    </div>
  );
}
