const $=id=>document.getElementById(id);
let language=localStorage.getItem("pubgdns-lang")||"fa",selected=null,custom=JSON.parse(localStorage.getItem("pubgdns-custom")||"[]"),results={};
const translations={
fa:{eyebrow:"مرکز مدیریت DNS",title:"اتصال سریع‌تر، انتخاب هوشمندتر",subtitle:"DNS موردنظرت را انتخاب کن و تأخیر پاسخ‌دهی را بررسی کن.",dnsTitle:"فهرست DNSها",addTitle:"افزودن DNS دلخواه",add:"افزودن",testTitle:"تست پاسخ‌دهی DNS",limit:"حداکثر ۳۰ ثانیه",testHint:"این تست زمان پاسخ یک درخواست DNS-over-HTTPS را در مرورگر اندازه می‌گیرد؛ پینگ واقعی سرور PUBG نیست.",test:"شروع تست DNSهای فهرست",footer:"ابزار بررسی DNS در مرورگر",search:"جست‌وجوی DNS...",name:"نام",latency:"کمترین تأخیر",choose:"انتخاب",chosen:"انتخاب شد",empty:"موردی پیدا نشد",need:"نام و آدرس DNS را وارد کن.",invalid:"آدرس IP معتبر نیست.",added:"DNS اضافه شد.",testing:"در حال تست…",done:"تست تمام شد."},
en:{eyebrow:"DNS CONTROL CENTER",title:"Faster connection. Smarter choice.",subtitle:"Choose a DNS and check its response time.",dnsTitle:"DNS directory",addTitle:"Add custom DNS",add:"Add",testTitle:"DNS response test",limit:"30-second limit",testHint:"This measures a DNS-over-HTTPS request in your browser; it is not the actual PUBG game ping.",test:"Test listed DNS servers",footer:"Browser-based DNS checker",search:"Search DNS...",name:"Name",latency:"Lowest latency",choose:"Select",chosen:"Selected",empty:"No results found",need:"Enter a name and DNS address.",invalid:"Enter a valid IP address.",added:"DNS added.",testing:"Testing…",done:"Test finished."}};
function t(k){return translations[language][k]||k}
function all(){return [...window.DNS_DATABASE,...custom]}
function esc(s){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
function render(){
 document.documentElement.lang=language;document.documentElement.dir=language==="fa"?"rtl":"ltr";
 document.querySelectorAll("[data-i18n]").forEach(el=>el.textContent=t(el.dataset.i18n));
 $("search").placeholder=t("search");$("sort").options[0].text=t("name");$("sort").options[1].text=t("latency");$("langBtn").textContent=language==="fa"?"EN":"فا";
 let q=$("search").value.trim().toLowerCase(),list=all().filter(x=>(x.name+" "+x.address).toLowerCase().includes(q));
 if($("sort").value==="latency")list.sort((a,b)=>(results[a.id]??99999)-(results[b.id]??99999));
 $("count").textContent=list.length;
 $("dnsList").innerHTML=list.length?list.map((x,i)=>`<div class="dns-card ${selected===x.id?"selected":""}" style="animation-delay:${Math.min(i*45,300)}ms"><div><strong>${esc(x.name)}</strong><small>${esc(x.address)} · ${results[x.id]!=null?results[x.id]+" ms":"—"}</small></div><button data-select="${esc(x.id)}" class="${selected===x.id?"active":""}">${selected===x.id?t("chosen"):t("choose")}</button></div>`).join(""):`<p>${t("empty")}</p>`;
 document.querySelectorAll("[data-select]").forEach(b=>b.onclick=()=>{selected=b.dataset.select;render()});
}
function validIP(ip){return /^(?:(?:25[0-5]|2[0-4]\d|1?\d?\d)\.){3}(?:25[0-5]|2[0-4]\d|1?\d?\d)$/.test(ip)||/^[0-9a-fA-F:]+$/.test(ip)&&ip.includes(":")}
$("langBtn").onclick=()=>{language=language==="fa"?"en":"fa";localStorage.setItem("pubgdns-lang",language);render()};
$("search").oninput=render;$("sort").onchange=render;
$("addBtn").onclick=()=>{let name=$("dnsName").value.trim(),address=$("dnsAddress").value.trim();if(!name||!address){$("message").textContent=t("need");return}if(!validIP(address)){$("message").textContent=t("invalid");return}custom.push({id:"custom-"+Date.now(),name,address,doh:"https://cloudflare-dns.com/dns-query"});localStorage.setItem("pubgdns-custom",JSON.stringify(custom));$("dnsName").value="";$("dnsAddress").value="";$("message").textContent=t("added");render()};
async function measure(item,signal){let url=item.doh+(item.doh.includes("?")?"&":"?")+"name=example.com&type=A",start=performance.now(),response=await fetch(url,{headers:{"accept":"application/dns-json"},signal,cache:"no-store"});if(!response.ok)throw Error("HTTP "+response.status);await response.text();return Math.round(performance.now()-start)}
$("testBtn").onclick=async()=>{let btn=$("testBtn");btn.disabled=true;$("testStatus").textContent=t("testing");results={};render();let controller=new AbortController(),timer=setTimeout(()=>controller.abort(),30000);try{await Promise.all(all().map(async item=>{try{results[item.id]=await measure(item,controller.signal)}catch(e){results[item.id]=null}}));$("testStatus").textContent=t("done")}finally{clearTimeout(timer);btn.disabled=false;render()}};
render();