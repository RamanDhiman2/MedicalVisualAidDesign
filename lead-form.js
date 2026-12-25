/* Enquiry form for the service pages. Put <div id="lead-form" data-topic="..."></div> where it should show.
   Add data-download="Label|file,Label|file" to give download buttons after the form instead of opening WhatsApp.
   Saves the lead in Google Sheet and opens WhatsApp. The homepage form has the same two settings in its CONFIG. */
(()=>{
const WHATSAPP="919888135632";
const LEAD_SHEET="https://script.google.com/macros/s/AKfycby33tg5xA9V6uSPthfO00WNulPmWrCBStFcgbla00jHbaEuy69AKCqM4PQ-CIL7we9POw/exec";
const STATES=["Andhra Pradesh","Arunachal Pradesh","Assam","Bihar","Chhattisgarh","Goa","Gujarat","Haryana","Himachal Pradesh","Jharkhand","Karnataka","Kerala","Madhya Pradesh","Maharashtra","Manipur","Meghalaya","Mizoram","Nagaland","Odisha","Punjab","Rajasthan","Sikkim","Tamil Nadu","Telangana","Tripura","Uttar Pradesh","Uttarakhand","West Bengal","Andaman & Nicobar Islands","Chandigarh","Dadra & Nagar Haveli and Daman & Diu","Delhi","Jammu & Kashmir","Ladakh","Lakshadweep","Puducherry"];
const box=document.getElementById("lead-form"),topic=box.dataset.topic,download=box.dataset.download;
document.head.insertAdjacentHTML("beforeend",`<style>
#lead-form form{background:#fff;color:var(--ink);border-radius:24px;padding:28px;display:grid;gap:14px;max-width:460px;margin:0 auto 20px;text-align:left}
#lead-form label{font-size:13px;font-weight:600;display:grid;gap:6px}
#lead-form input,#lead-form select{font:inherit;font-weight:400;font-size:16px;padding:13px 14px;border-radius:12px;border:1px solid var(--line);background:var(--bg);width:100%;min-width:0;color:var(--ink)}
#lead-form input:focus,#lead-form select:focus{outline:2px solid var(--brand);outline-offset:1px;background:#fff}
#lead-form .two{display:grid;grid-template-columns:1fr 1fr;gap:12px}
#lead-form .btn{justify-content:center;border:0;font-family:inherit}
#lead-form form p{margin:0;font-size:14px;color:var(--brand-d);text-align:center}
@media(max-width:420px){#lead-form .two{grid-template-columns:1fr}}
</style>`);
box.innerHTML=`<form>
<label>Name<input name="name" required autocomplete="name" placeholder="Your full name"></label>
<label>WhatsApp number<input name="phone" required type="tel" inputmode="numeric" autocomplete="tel-national" pattern="[6-9][0-9]{9}" placeholder="10-digit mobile number" title="Enter a valid 10-digit Indian mobile number"></label>
<div class="two"><label>State<select name="state" required><option value="">Select state</option>${STATES.map(s=>`<option>${s.replace(/&/g,"&amp;")}</option>`).join("")}</select></label>
<label>City<input name="city" required autocomplete="address-level2" placeholder="Your city"></label></div>
<button class="btn btn-dark" type="submit">${download?"Get the files":"Send enquiry"} ↗</button><p role="status" hidden></p></form>`;
const form=box.firstElementChild,msg=form.querySelector("p");
form.phone.addEventListener("input",()=>{form.phone.value=form.phone.value.replace(/\D/g,"").replace(/^(91|0)(?=[6-9]\d{9}$)/,"")});
form.addEventListener("submit",async e=>{
  e.preventDefault();
  const d=Object.fromEntries(new FormData(form));
  const saved=fetch(LEAD_SHEET,{method:"POST",body:new URLSearchParams({topic,...d,page:location.pathname}),keepalive:true}).then(r=>r.json()).then(r=>r.ok===true).catch(()=>false);
  if(download){box.innerHTML=`<form><p role="status">Thank you. Your files are ready.</p>${download.split(",").map(x=>x.split("|")).map(([label,file])=>`<a class="btn btn-dark" href="${file}" download>${label} ↓</a>`).join("")}</form>`;return}
  window.open(`https://wa.me/${WHATSAPP}?text=`+encodeURIComponent(`New enquiry — ${topic}\nName: ${d.name}\nWhatsApp: ${d.phone}\nState: ${d.state}\nCity: ${d.city}`),"_blank","noopener");
  msg.textContent="Your enquiry is ready in WhatsApp. Press send there and we'll reply soon.";
  msg.hidden=false;
  form.reset();
  if(await saved)msg.textContent="We have received your enquiry and will contact you soon. For a faster reply, press send in WhatsApp.";
});
})();
