const STORAGE_KEY = "pji-workspace-v1";
const DEFAULTS = { opportunities: [], reports: [], savedIds: [] };
let data = loadData();

function loadData() {
  try { return { ...DEFAULTS, ...JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}") }; }
  catch { return structuredClone(DEFAULTS); }
}
function persist() { localStorage.setItem(STORAGE_KEY, JSON.stringify(data)); render(); window.PJICloudSave?.(data); }
window.PJIGetData = () => data;
window.PJIApplyRemoteData = remote => { data = { ...DEFAULTS, ...remote }; localStorage.setItem(STORAGE_KEY, JSON.stringify(data)); render(); };
function uid() { return "pji-" + Date.now().toString(36) + Math.random().toString(36).slice(2,7); }
function esc(value="") { return String(value).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c])); }
function money(n) { return Number(n).toLocaleString("en-PK"); }
function salaryState(job) { return job.salary == null || job.salary === "" ? "undisclosed" : Number(job.salary) >= 220000 ? "meets" : "below"; }
function qualified(job) { return salaryState(job) !== "below" && Number(job.fit ?? 0) >= 80 && job.status !== "Closed" && job.status !== "Rejected"; }
function toast(message) { const el=document.getElementById("toast"); el.textContent=message; el.classList.add("show"); setTimeout(()=>el.classList.remove("show"),2400); }
function showView(name) {
  document.querySelectorAll(".view").forEach(v=>v.classList.toggle("active",v.id==="view-"+name));
  document.querySelectorAll(".nav-item").forEach(b=>b.classList.toggle("active",b.dataset.view===name));
  document.getElementById("current-crumb").textContent=name.toUpperCase();
  window.scrollTo({top:0,behavior:"smooth"});
}
document.querySelectorAll("[data-view]").forEach(b=>b.addEventListener("click",()=>showView(b.dataset.view)));
document.querySelectorAll("[data-goto]").forEach(b=>b.addEventListener("click",()=>showView(b.dataset.goto)));

function card(job) {
  const saved=data.savedIds.includes(job.id);
  const sal=salaryState(job);
  const salary=sal==="undisclosed"?"Salary not disclosed":sal==="below"?"Below salary floor":"PKR "+money(job.salary)+"/mo";
  const status=job.status||"New";
  return `<article class="job-card">
    <div><h3 class="job-title">${esc(job.title)}</h3><div class="job-company">${esc(job.company)} · ${esc(job.location||"Location not stated")}</div>
      <div class="job-tags"><span class="tag ${sal==="meets"?"good":sal==="undisclosed"?"warn":""}">${salary}</span><span class="tag">${esc(status)}</span>${job.source?'<span class="tag">'+esc(job.source)+'</span>':''}</div>
      ${job.notes?'<p class="muted" style="line-height:1.6;margin:12px 0 0">'+esc(job.notes).slice(0,260)+'</p>':''}
    </div>
    <div class="job-meta"><div class="salary">${job.fit??"—"}% fit</div><div class="scores">CONF. <b>${job.confidence??"—"}%</b></div>
      <div class="job-actions"><button class="mini-btn" data-save="${esc(job.id)}">${saved?"★ Saved":"☆ Save"}</button><button class="mini-btn" data-status="${esc(job.id)}">Update</button>${job.url?'<a class="mini-btn" href="'+esc(job.url)+'" target="_blank" rel="noopener">Open ↗</a>':''}</div>
    </div>
  </article>`;
}
function bindCards() {
  document.querySelectorAll("[data-save]").forEach(b=>b.addEventListener("click",()=>{
    const id=b.dataset.save; data.savedIds=data.savedIds.includes(id)?data.savedIds.filter(x=>x!==id):[...data.savedIds,id]; persist();
  }));
  document.querySelectorAll("[data-status]").forEach(b=>b.addEventListener("click",()=>{
    const id=b.dataset.status; const job=data.opportunities.find(x=>x.id===id); if(!job)return;
    const states=["New","Review","Applied","Interview","Offer","Rejected","Closed"];
    const current=states.indexOf(job.status||"New"); job.status=states[(current+1)%states.length]; persist(); toast("Status: "+job.status);
  }));
}
function render() {
  const jobs=data.opportunities;
  const q=(document.getElementById("search-input")?.value||"").toLowerCase();
  const sal=document.getElementById("salary-filter")?.value||"all";
  const status=document.getElementById("status-filter")?.value||"all";
  const sort=document.getElementById("sort-filter")?.value||"fit";
  let filtered=jobs.filter(j=>(!q||(j.title+" "+j.company+" "+(j.notes||"")).toLowerCase().includes(q))&&(sal==="all"||salaryState(j)===sal)&&(status==="all"||(j.status||"New")===status));
  filtered.sort((a,b)=>sort==="recent"?new Date(b.date||0)-new Date(a.date||0):sort==="salary"?Number(b.salary||0)-Number(a.salary||0):Number(b.fit||0)-Number(a.fit||0));
  document.getElementById("opportunity-list").innerHTML=filtered.length?filtered.map(card).join(""):'<div class="empty-card">No matching opportunities. Try changing the filters or import a report.</div>';
  document.getElementById("result-count").textContent=filtered.length+" opportunities";
  const saved=jobs.filter(j=>data.savedIds.includes(j.id));
  document.getElementById("saved-list").innerHTML=saved.length?saved.map(card).join(""):'<div class="empty-card">Nothing saved yet. Save roles from the opportunities list to build your shortlist.</div>';
  const apps=jobs.filter(j=>["Applied","Interview","Offer"].includes(j.status));
  document.getElementById("application-list").innerHTML=apps.length?apps.map(card).join(""):'<div class="empty-card">No applications being tracked yet. Change a role status to Applied, Interview or Offer.</div>';
  document.getElementById("pipeline-summary").innerHTML=["Applied","Interview","Offer"].map(s=>'<div class="pipeline-pill"><b>'+jobs.filter(j=>j.status===s).length+'</b>'+s+'</div>').join("");
  const featured=jobs.filter(qualified).sort((a,b)=>b.fit-a.fit).slice(0,3);
  document.getElementById("featured-list").innerHTML=featured.length?featured.map(card).join(""):'<div class="empty-state">No qualified matches yet. Import a report to populate this view. Salary-undisclosed roles remain separate until verified.</div>';
  document.getElementById("metric-qualified").textContent=jobs.filter(qualified).length;
  document.getElementById("metric-verify").textContent=jobs.filter(j=>salaryState(j)==="undisclosed").length;
  document.getElementById("metric-saved").textContent=saved.length;
  document.getElementById("metric-progress").textContent=apps.length;
  document.getElementById("nav-op-count").textContent=jobs.length;
  document.getElementById("report-count").textContent=data.reports.length;
  document.getElementById("report-list").innerHTML=data.reports.length?data.reports.slice().sort((a,b)=>String(b.date).localeCompare(String(a.date))).map(r=>'<div class="report-row"><div><strong>'+esc(r.title||"Daily search report")+'</strong><small>'+esc(r.date||"Date not stated")+' · '+(r.added||0)+' opportunities imported</small></div><span class="tag">'+esc(r.source||"ChatGPT")+'</span></div>').join(""):'<div class="empty-card">No reports imported. Your ChatGPT automation runs separately; import each report here to archive it.</div>';
  document.getElementById("last-updated").textContent=data.reports.length?"Latest import: "+data.reports.map(r=>r.date).sort().at(-1):"No report imported yet";
  bindCards();
}
["search-input","salary-filter","status-filter","sort-filter"].forEach(id=>document.getElementById(id).addEventListener("input",render));

const dialog=document.getElementById("job-dialog");
function openDialog(){dialog.showModal();}
["add-job","add-job-top"].forEach(id=>document.getElementById(id).addEventListener("click",openDialog));
document.getElementById("close-dialog").addEventListener("click",()=>dialog.close());
document.getElementById("cancel-dialog").addEventListener("click",()=>dialog.close());
document.getElementById("job-form").addEventListener("submit",e=>{
  e.preventDefault(); const f=new FormData(e.currentTarget); const raw=Object.fromEntries(f.entries());
  const job={id:uid(),title:raw.title.trim(),company:raw.company.trim(),location:raw.location.trim(),salary:raw.salary?Number(raw.salary):null,fit:Number(raw.fit),confidence:Number(raw.confidence),status:raw.status,url:raw.url.trim(),notes:raw.notes.trim(),date:new Date().toISOString(),source:"Manual entry"};
  data.opportunities.unshift(job); e.currentTarget.reset(); dialog.close(); persist(); toast("Opportunity saved");
});

function normalizeOpportunity(raw, reportDate) {
  const salary=raw.salary_monthly_pkr ?? raw.salary_pkr_monthly ?? raw.salary ?? null;
  const role=raw.title || raw.role || raw.job_title || "Untitled role";
  const company=raw.company || raw.employer || raw.organization || "Employer not stated";
  return {id:uid(),title:String(role),company:String(company),location:raw.location||raw.work_arrangement||"Not stated",salary:salary===""?null:salary==null?null:Number(salary),fit:Number(raw.candidate_fit_score??raw.fit_score??raw.fit??0),confidence:Number(raw.vacancy_confidence_score??raw.confidence_score??raw.confidence??0),status:raw.status||"New",url:raw.application_url||raw.url||raw.source_url||"",notes:raw.notes||raw.requirements_summary||raw.summary||"",date:raw.date_found||raw.checked_at||reportDate||new Date().toISOString().slice(0,10),source:raw.source||"Imported report",application_requirements:raw.application_requirements||raw.requirements||[]};
}
function importReport(obj) {
  const reportDate=obj.report_date||obj.date||obj.generated_at||new Date().toISOString().slice(0,10);
  const rawJobs=obj.opportunities||obj.jobs||obj.results;
  if(!Array.isArray(rawJobs)) throw new Error("JSON must contain an opportunities, jobs or results array.");
  let added=0;
  for(const raw of rawJobs){
    const job=normalizeOpportunity(raw,reportDate);
    const duplicate=data.opportunities.some(j=>j.url&&job.url&&j.url===job.url);
    if(!duplicate){data.opportunities.push(job);added++;}
  }
  data.reports.push({id:uid(),title:obj.report_title||"Daily search report",date:String(reportDate).slice(0,10),added,source:obj.source||"ChatGPT"});
  persist(); toast(added+" new opportunities imported");
}
function chooseFile(){document.getElementById("file-input").click();}
["import-btn","import-btn-2"].forEach(id=>document.getElementById(id).addEventListener("click",chooseFile));
document.getElementById("file-input").addEventListener("change",async e=>{
  const file=e.target.files[0]; if(!file)return;
  try{importReport(JSON.parse(await file.text()));}catch(err){toast("Import failed: "+err.message);}finally{e.target.value="";}
});
function exportData(){
  const blob=new Blob([JSON.stringify({format:"pji-export-v1",exported_at:new Date().toISOString(),...data},null,2)],{type:"application/json"});
  const a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download="pji-workspace-backup.json";a.click();URL.revokeObjectURL(a.href);toast("Workspace backup exported");
}
document.getElementById("export-btn").addEventListener("click",exportData);
render();