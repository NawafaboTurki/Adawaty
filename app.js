const $=i=>document.getElementById(i);let lang=localStorage.lang||"ar";const t=(a,e)=>lang=="ar"?a:e;
function toggleTheme(){let l=document.body.classList.toggle("light");localStorage.theme=l?"light":"dark";$("themeBtn").textContent=l?"🌙":"☀️"}
if(localStorage.theme=="light"){document.body.classList.add("light");$("themeBtn").textContent="🌙"}
let xp=+localStorage.xp||0,favs=[],used=new Set(),cur="calc",tInt,sInt,elapsed=0,startAt=0,pickLock=false;
try{let f=JSON.parse(localStorage.favs||"[]");if(Array.isArray(f))favs=f}catch(e){}
const CUR={"🇸🇦 SAR":1,"🇺🇸 USD":3.75,"🇪🇺 EUR":4.05,"🇬🇧 GBP":4.75,"🇦🇪 AED":1.02,"🇰🇼 KWD":12.2,"🇶🇦 QAR":1.03,"🇧🇭 BHD":9.95,"🇴🇲 OMR":9.74,"🇪🇬 EGP":.078,"🇹🇷 TRY":.11,"🇯🇵 JPY":.025,"🇮🇳 INR":.045,"🇵🇰 PKR":.013,"🇵🇭 PHP":.066,"🇮🇩 IDR":.00023,"🇨🇳 CNY":.52,"🇨🇭 CHF":4.25,"🇨🇦 CAD":2.7,"🇦🇺 AUD":2.45};
const opts=s=>Object.keys(CUR).map(c=>`<option ${c==s?"selected":""}>${c}</option>`).join("");
const one=(p,f)=>`<input id="a" type="number" placeholder="${p}"><button onclick="${f}">${t("احسب","Calculate")}</button><div class="res" id="o"></div>`;
const two=(p,q,f)=>`<input id="a" type="number" placeholder="${p}"><input id="b" type="number" placeholder="${q}"><button onclick="${f}">${t("احسب","Calculate")}</button><div class="res" id="o"></div>`;
const slider=(id,label,min,max,val)=>`<p style="margin:12px 0 4px">${label} <b id="${id}V">${val}</b></p><input type="range" id="${id}" min="${min}" max="${max}" value="${val}" style="width:100%" oninput="enhDraw()">`;
const T={
calc:["🧮 الحاسبة","🧮 Calculator",()=>`<input id="calcIn" readonly placeholder="0"><div class="res" id="o"></div><div class="keys">${["C","(",")","/","7","8","9","*","4","5","6","-","1","2","3","+","0",".","⌫","="].map(x=>`<button onclick="key('${x}')">${x}</button>`).join("")}</div>`],
percent:["٪ النسبة","٪ Percent",()=>two("200","15%","calc2('percent')")],
discount:["🏷️ الخصومات","🏷️ Discount",()=>two(t("السعر","Price"),t("الخصم %","Discount %"),"discount()")],
unit:["🔄 الوحدات","🔄 Units",()=>`<input id="a" type="number"><select id="b"><option value="m">m → km</option><option value="km">km → m</option><option value="kg">kg → g</option><option value="c">°C → °F</option><option value="cm">cm → inch</option></select><button onclick="unit()">${t("حوّل","Convert")}</button><div class="res" id="o"></div>`],
words:["📝 عد الكلمات","📝 Word Counter",()=>`<textarea id="a" rows="4" oninput="words()"></textarea><div class="res" id="o"></div>`],
qr:["🔳 QR","🔳 QR Code",()=>`<input id="a" placeholder="https://..."><button onclick="makeQR()">${t("إنشاء QR","Create QR")}</button><div id="qr"></div>`],
name:["🎲 اسم عشوائي","🎲 Random Name",()=>`<textarea id="a" rows="4" placeholder="${t("اسم بكل سطر","One name per line")}"></textarea><button onclick="pick()">${t("اختر 🎲","Pick 🎲")}</button><div class="res" id="o"></div>`],
pass:["🔐 كلمة مرور","🔐 Password",()=>`<input id="a" type="number" value="12"><button onclick="pass()">${t("إنشاء","Generate")}</button><button class="gray" onclick="copyPass()">${t("نسخ","Copy")}</button><div class="res" id="o"></div>`],
stop:["⏱️ ساعة إيقاف","⏱️ Stopwatch",()=>`<div class="res" id="o">00:00.0</div><div class="row"><button onclick="startStop()">${t("ابدأ","Start")}</button><button class="gray" onclick="pauseStop()">${t("إيقاف","Pause")}</button><button class="gray" onclick="resetStop()">${t("تصفير","Reset")}</button></div>`],
timer:["⏳ العد التنازلي","⏳ Countdown",()=>`<input id="a" type="number" placeholder="${t("ثواني","Seconds")}"><div class="res" id="o">0</div><button onclick="timer()">${t("ابدأ","Start")}</button>`],
age:["🎂 حساب العمر","🎂 Age",()=>`<input id="a" type="date"><button onclick="age()">${t("احسب","Calculate")}</button><div class="res" id="o"></div>`],
bmi:["⚖️ BMI","⚖️ BMI",()=>two(t("الوزن kg","Weight kg"),t("الطول cm","Height cm"),"calc2('bmi')")],
zakat:["🕌 حساب الزكاة","🕌 Zakat",()=>one(t("المبلغ","Amount"),"calc2('zakat')")],
salary:["💼 حساب الراتب","💼 Salary",()=>one(t("الراتب","Salary"),"salary()")],
hijri:["📅 هجري / ميلادي","📅 Hijri Date",()=>`<input id="a" type="date"><button onclick="hijri()">${t("حوّل","Convert")}</button><div class="res" id="o"></div>`],
reverse:["🔁 عكس النص","🔁 Reverse Text",()=>`<textarea id="a" rows="3"></textarea><button onclick="reverseText()">${t("اعكس","Reverse")}</button><div class="res" id="o"></div>`],
color:["🎨 لون عشوائي","🎨 Random Color",()=>`<div id="colorBox"></div><button onclick="color()">${t("لون جديد","New Color")}</button><div class="res" id="o"></div>`],
currency:["💱 العملات","💱 Currencies",()=>`<input id="a" type="number" placeholder="${t("المبلغ","Amount")}"><select id="from">${opts("🇺🇸 USD")}</select><select id="to">${opts("🇸🇦 SAR")}</select><button onclick="convertCur()">${t("حوّل 💱","Convert 💱")}</button><div class="res" id="o"></div>`],
enhance:["✨ محسّن الصور","✨ Image Enhancer",()=>`<label style="display:block;padding:22px;border:2px dashed #888;border-radius:16px;text-align:center;cursor:pointer;font-size:18px">📷 ${t("اختر صورة من جهازك","Choose an image")}<input type="file" accept="image/*" style="display:none !important" onchange="enhLoad(event)"></label><canvas id="enhCanvas" style="width:100%;border-radius:14px;margin-top:14px;display:none"></canvas><div id="enhBox" style="display:none !important"><div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:8px;margin-top:14px"><button class="gray" onclick="enhPreset('auto')">✨ ${t("تلقائي","Auto")}</button><button class="gray" onclick="enhPreset('vivid')">🌈 ${t("حيوي","Vivid")}</button><button class="gray" onclick="enhPreset('warm')">🌅 ${t("دافئ","Warm")}</button><button class="gray" onclick="enhPreset('cool')">❄️ ${t("بارد","Cool")}</button><button class="gray" onclick="enhPreset('bw')">⚫ ${t("أبيض وأسود","B&W")}</button><button class="gray" onclick="enhPreset('old')">📜 ${t("قديم","Vintage")}</button></div>${slider("enhB",t("☀️ السطوع","☀️ Brightness"),50,150,100)}${slider("enhC",t("◐ التباين","◐ Contrast"),50,150,100)}${slider("enhS",t("🎨 تشبع الألوان","🎨 Saturation"),0,220,100)}${slider("enhH",t("🌡️ حرارة اللون","🌡️ Hue"),-60,60,0)}${slider("enhBlur",t("💨 الضبابية","💨 Blur"),0,10,0)}${slider("enhGray",t("⚫ الأبيض والأسود","⚫ Grayscale"),0,100,0)}<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:14px"><button class="gray" onclick="enhRotate()">🔄 ${t("تدوير","Rotate")}</button><button class="gray" onclick="enhFlip()">🪞 ${t("قلب أفقي","Flip")}</button><button class="gray" onpointerdown="enhBefore(1)" onpointerup="enhBefore(0)" onpointerleave="enhBefore(0)">👀 ${t("اضغط لمشاهدة الأصلية","Hold for original")}</button><button class="gray" onclick="enhReset()">↩️ ${t("إعادة تعيين","Reset")}</button></div><button onclick="enhSave('png')">⬇️ ${t("تحميل PNG","Download PNG")}</button><button onclick="enhSave('jpg')">⬇️ ${t("تحميل JPG","Download JPG")}</button></div>`],
ai:["🤖 ذكاء اصطناعي","🤖 AI",()=>`<h3>🎨 ${t("توليد صورة من وصفك","Generate an image")}</h3><textarea id="aiPrompt" rows="3" placeholder="${t("مثال: حصان عربي في الصحراء وقت الغروب","Example: an Arabian horse in the desert at sunset")}"></textarea><div style="display:grid;grid-template-columns:1fr 1fr;gap:8px"><button class="gray" onclick="aiIdea('حصان عربي أصيل في الصحراء وقت الغروب')">🐎 ${t("حصان عربي","Horse")}</button><button class="gray" onclick="aiIdea('مدينة مستقبلية في الرياض ليلا')">🌃 ${t("مدينة مستقبلية","Future city")}</button><button class="gray" onclick="aiIdea('رائد فضاء يمشي على القمر')">🚀 ${t("رائد فضاء","Astronaut")}</button><button class="gray" onclick="aiIdea('قلعة قديمة فوق جبل والغيوم حولها')">🏰 ${t("قلعة قديمة","Castle")}</button></div><select id="aiStyle"><option value=", detailed, high quality">${t("🎨 بدون أسلوب","🎨 No style")}</option><option value=", ultra realistic, 8k photo">${t("📷 واقعي","📷 Realistic")}</option><option value=", anime style">${t("🌸 أنمي","🌸 Anime")}</option><option value=", digital art, vibrant">${t("🖌️ فن رقمي","🖌️ Digital art")}</option><option value=", 3d render, pixar style">${t("🧊 ثلاثي الأبعاد","🧊 3D")}</option></select><select id="aiSize"><option value="1024x1024">⬛ ${t("مربع","Square")}</option><option value="1024x576">▬ ${t("عريض","Wide")}</option><option value="576x1024">▮ ${t("طولي للجوال","Tall")}</option></select><button onclick="aiImage()">✨ ${t("ولّد الصورة","Generate")}</button><div class="res" id="aiOut"></div><img id="aiImg" style="width:100%;border-radius:14px;display:none"><button id="aiDl" style="display:none" onclick="aiDownload()">⬇️ ${t("تحميل الصورة","Download image")}</button><hr style="margin:22px 0;opacity:.3"><h3>💬 ${t("اسأل الذكاء الاصطناعي","Ask AI")}</h3><div style="display:grid;grid-template-columns:1fr 1fr;gap:8px"><button class="gray" onclick="aiAsk('اكتب لي نكتة قصيرة')">😂 ${t("نكتة","Joke")}</button><button class="gray" onclick="aiAsk('اعطني معلومة غريبة')">🤯 ${t("معلومة غريبة","Fact")}</button><button class="gray" onclick="aiAsk('اكتب لي قصة قصيرة جدا')">📖 ${t("قصة قصيرة","Story")}</button><button class="gray" onclick="aiAsk('اعطني فكرة مشروع صغير')">💡 ${t("فكرة مشروع","Idea")}</button></div><textarea id="aiQ" rows="3" placeholder="${t("اكتب سؤالك هنا...","Type your question...")}"></textarea><button onclick="aiChat()">🤖 ${t("اسأل","Ask")}</button><div id="aiAns" style="white-space:pre-wrap;line-height:1.9;padding:10px"></div><button class="gray" id="aiCopy" style="display:none" onclick="aiCopyAns()">📋 ${t("نسخ الجواب","Copy answer")}</button><button class="gray" onclick="aiClear()">🗑️ ${t("محادثة جديدة","New chat")}</button>`]};
const ids=Object.keys(T);favs=favs.filter(i=>ids.includes(i));const nm=id=>lang=="ar"?T[id][0]:T[id][1];
function party(n){if(window.confetti)confetti({particleCount:n,spread:100})}
function showXP(){$("xpText").textContent=t("⭐ المستوى ","⭐ Level ")+(Math.floor(xp/100)+1)+" · "+xp+t(" نقطة"," points");$("fill").style.width=xp%100+"%"}
function addXP(n){let o=Math.floor(xp/100);xp+=n;localStorage.xp=xp;showXP();$("toast").textContent="+"+n+" ⭐";$("toast").classList.add("show");
setTimeout(()=>$("toast").classList.remove("show"),1400);if(Math.floor(xp/100)>o)party(220)}
function applyLang(){document.documentElement.lang=lang;document.documentElement.dir=lang=="ar"?"rtl":"ltr";
$("sub").textContent=t("منصة الأدوات والألعاب اللي ما ينمل منها ✨","Tools and games you never get bored of ✨");
$("tab-tools").textContent=t("🧰 الأدوات","🧰 Tools");$("tab-games").textContent=t("🎮 الألعاب","🎮 Games");$("tab-favs").textContent=t("⭐ المفضلة","⭐ Favorites");
$("search").placeholder=t("🔍 ابحث عن أداة...","🔍 Search tools...");
$("xoTitle").textContent=t("❌⭕ إكس أو ضد الذكاء","❌⭕ Tic Tac Toe vs AI");$("reactTitle").textContent=t("⚡ سرعة رد الفعل","⚡ Reaction Speed");
$("memTitle").textContent=t("🧠 لعبة الذاكرة","🧠 Memory Game");$("xoNew").textContent=$("memNew").textContent=t("لعبة جديدة 🔄","New Game 🔄");
let lv=$("level");lv.options[0].text=t("😊 سهل","😊 Easy");lv.options[1].text=t("🔥 متوسط","🔥 Medium");lv.options[2].text=t("💀 صعب","💀 Hard");
if(rState=="idle")$("react").textContent=t("اضغط للبدء","Tap to Start");renderMenu();openTool(cur,false);drawXO();drawMem();showXP()}
function toggleLang(){lang=lang=="ar"?"en":"ar";localStorage.lang=lang;applyLang()}
function tab(n){if(n!="games"&&rState!="idle"){clearTimeout(rTimer);rState="idle";$("react").style.background="#475569";$("react").textContent=t("اضغط للبدء","Tap to Start")}
["tools","games","favs"].forEach(x=>{$("sec-"+x).style.display=x==n?"":"none";$("tab-"+x).classList.toggle("on",x==n)});scrollTo({top:0,behavior:"smooth"})}
async function share(){try{navigator.share?await navigator.share({title:"Adawaty",url:location.href}):(await navigator.clipboard.writeText(location.href),alert(t("تم النسخ ✅","Copied ✅")))}catch(e){}}
function renderMenu(){let order=[...ids].sort((a,b)=>(favs.includes(b)?1:0)-(favs.includes(a)?1:0));
$("menu").innerHTML=order.map(id=>`<button class="tool" data-n="${nm(id).toLowerCase()}" onclick="openTool('${id}')">${favs.includes(id)?"⭐ ":""}${nm(id)}</button>`).join("");
$("favMenu").innerHTML=favs.map(id=>`<button class="tool" onclick="tab('tools');openTool('${id}')">⭐ ${nm(id)}</button>`).join("");
$("noFav").textContent=favs.length?"":t("ما عندك مفضلة بعد","No favorites yet");find()}
function openTool(id,scroll=true){cur=id;pauseStop();clearInterval(tInt);
$("panel").innerHTML=`<div class="row"><h2 style="flex:1">${nm(id)}</h2><button class="gray" style="width:60px" onclick="fav('${id}')">${favs.includes(id)?"⭐":"☆"}</button></div>`+T[id][2]();
if(id=="words")words();if(id=="color")color();
if(scroll){$("panel").scrollIntoView({behavior:"smooth"});if(!used.has(id)){used.add(id);addXP(2)}}}
function fav(id){favs=favs.includes(id)?favs.filter(x=>x!=id):[...favs,id];localStorage.favs=JSON.stringify(favs);renderMenu();openTool(id,false)}
function find(){let q=$("search").value.toLowerCase();document.querySelectorAll("#menu .tool").forEach(b=>b.style.display=b.dataset.n.includes(q)?"":"none")}
function key(k){let e=$("calcIn");if(k=="C"){e.value="";$("o").textContent=""}else if(k=="⌫")e.value=e.value.slice(0,-1);
else if(k=="="){try{let r=Function("return "+e.value)();$("o").textContent=isFinite(r)?r:t("خطأ","Error")}catch(x){$("o").textContent=t("خطأ","Error")}}else e.value+=k}
function calc2(x){let a=+$("a").value,b=$("b")?+$("b").value:0,r;if(x=="percent")r=a*b/100;
if(x=="bmi")r=b?(a/(b/100)**2).toFixed(1):t("خطأ","Error");if(x=="zakat")r=t("الزكاة: ","Zakat: ")+(a*.025).toFixed(2);$("o").textContent=r}
function convertCur(){let a=+$("a").value;if(!a){$("o").textContent=t("عبّ المبلغ","Enter amount");return}
$("o").textContent=(a*CUR[$("from").value]/CUR[$("to").value]).toLocaleString("en",{maximumFractionDigits:2})+" "+$("to").value.split(" ").pop()}
function discount(){let p=+$("a").value,d=+$("b").value;$("o").innerHTML=d>100?t("الخصم من 0 إلى 100","Discount 0-100"):t("بعد الخصم: ","After: ")+(p-p*d/100).toFixed(2)+"<br>"+t("وفّرت: ","Saved: ")+(p*d/100).toFixed(2)}
function unit(){let v=+$("a").value;$("o").textContent={m:v/1000+" km",km:v*1000+" m",kg:v*1000+" g",c:(v*9/5+32).toFixed(2)+" °F",cm:(v/2.54).toFixed(2)+" inch"}[$("b").value]}
function words(){let v=$("a").value;$("o").textContent=t("الكلمات: ","Words: ")+(v.trim()?v.trim().split(/\s+/).length:0)+" | "+t("الحروف: ","Chars: ")+v.length}
function makeQR(){let v=$("a").value.trim();if(v&&window.QRCode){$("qr").innerHTML="";$("qr").style.display="block";new QRCode($("qr"),{text:v,width:220,height:220});party(70);addXP(5)}}
function pick(){if(pickLock)return;let a=$("a").value.split("\n").map(x=>x.trim()).filter(Boolean);if(!a.length)return;pickLock=true;let n=0;
let iv=setInterval(()=>{$("o").textContent=a[Math.random()*a.length|0];if(++n>18){clearInterval(iv);pickLock=false;$("o").textContent="🎉 "+$("o").textContent;party(160);addXP(5)}},80)}
function pass(){let l=Math.min(40,Math.max(6,+$("a").value||12)),c="ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789!@#$%",p="",a=new Uint32Array(l);
crypto.getRandomValues(a);a.forEach(n=>p+=c[n%c.length]);$("o").textContent=p}
async function copyPass(){if(!$("o").textContent)return;try{await navigator.clipboard.writeText($("o").textContent);alert(t("تم النسخ ✅","Copied ✅"))}catch(e){alert(t("ما قدر ينسخ","Copy failed"))}}
function showStop(){let s=elapsed/1000;$("o").textContent=String(s/60|0).padStart(2,"0")+":"+String(s%60|0).padStart(2,"0")+"."+(s%1*10|0)}
function startStop(){if(!sInt){startAt=Date.now()-elapsed;sInt=setInterval(()=>{elapsed=Date.now()-startAt;showStop()},100)}}
function pauseStop(){clearInterval(sInt);sInt=null}function resetStop(){pauseStop();elapsed=0;showStop()}
function timer(){clearInterval(tInt);let s=+$("a").value|0;if(s<1){$("o").textContent=t("عبّ الثواني","Enter seconds");return}$("o").textContent=s;
tInt=setInterval(()=>{$("o").textContent=--s;if(s<=0){clearInterval(tInt);$("o").textContent=t("انتهى الوقت ⏰","Time up ⏰");navigator.vibrate&&navigator.vibrate(300)}},1000)}
function age(){let d=new Date($("a").value);$("o").textContent=isNaN(d)?t("اختر التاريخ","Pick a date"):((Date.now()-d)/315576e5|0)+t(" سنة"," years")}
function salary(){let s=+$("a").value;$("o").innerHTML=t("باليوم: ","Per day: ")+(s/30).toFixed(2)+"<br>"+t("بالساعة: ","Per hour: ")+(s/240).toFixed(2)}
function hijri(){let d=new Date($("a").value);$("o").textContent=isNaN(d)?t("اختر التاريخ","Pick a date"):new Intl.DateTimeFormat(lang=="ar"?"ar-SA-u-ca-islamic":"en-u-ca-islamic",{dateStyle:"full"}).format(d)}
function reverseText(){$("o").textContent=[...$("a").value].reverse().join("")}
function color(){let c="#"+(Math.random()*16777215|0).toString(16).padStart(6,"0").toUpperCase();$("colorBox").style.background=c;$("o").textContent=c}
let enhImg=new Image(),enhRot=0,enhFlipX=1,enhOrig=0,enhSepia=0;
function enhLoad(e){let f=e.target.files[0];if(!f)return;enhRot=0;enhFlipX=1;enhSepia=0;enhImg.onload=()=>{let c=$("enhCanvas");c.style.display="block";$("enhBox").style.setProperty("display","block","important");enhDraw()};enhImg.src=URL.createObjectURL(f)}
function enhDraw(){let c=$("enhCanvas");if(!c||!enhImg.naturalWidth)return;["enhB","enhC","enhS","enhH","enhBlur","enhGray"].forEach(id=>$(id+"V").textContent=$(id).value);
let w=enhImg.naturalWidth,h=enhImg.naturalHeight,swap=enhRot%180!=0;c.width=swap?h:w;c.height=swap?w:h;let x=c.getContext("2d");
x.filter=enhOrig?"none":`brightness(${$("enhB").value}%) contrast(${$("enhC").value}%) saturate(${$("enhS").value}%) hue-rotate(${$("enhH").value}deg) blur(${$("enhBlur").value}px) grayscale(${$("enhGray").value}%) sepia(${enhSepia}%)`;
x.translate(c.width/2,c.height/2);x.rotate(enhRot*Math.PI/180);x.scale(enhFlipX,1);x.drawImage(enhImg,-w/2,-h/2,w,h)}
function enhSet(b,c,s,h,g,sep){$("enhB").value=b;$("enhC").value=c;$("enhS").value=s;$("enhH").value=h;$("enhBlur").value=0;$("enhGray").value=g;enhSepia=sep;enhDraw()}
function enhPreset(p){let v={auto:[108,115,125,0,0,0],vivid:[105,120,180,0,0,0],warm:[108,110,135,-18,0,25],cool:[104,112,120,18,0,0],bw:[105,125,100,0,100,0],old:[102,95,70,0,20,65]}[p];if(v){enhSet(...v);addXP(5)}}
function enhRotate(){enhRot=(enhRot+90)%360;enhDraw()}
function enhFlip(){enhFlipX*=-1;enhDraw()}
function enhBefore(v){enhOrig=v;enhDraw()}
function enhReset(){enhRot=0;enhFlipX=1;enhSet(100,100,100,0,0,0)}
function enhSave(type){let a=document.createElement("a");a.download="adawaty-enhanced."+type;a.href=$("enhCanvas").toDataURL(type=="jpg"?"image/jpeg":"image/png",.92);a.click();party(70)}
let aiHistory=[];
function aiIdea(x){$("aiPrompt").value=x;aiImage()}
function aiAsk(x){$("aiQ").value=x;aiChat()}
function aiClear(){aiHistory=[];$("aiAns").textContent="";$("aiCopy").style.display="none"}
async function aiCopyAns(){try{await navigator.clipboard.writeText($("aiAns").textContent);alert(t("تم النسخ ✅","Copied ✅"))}catch(e){}}
async function aiImage(){let p=$("aiPrompt").value.trim();if(!p){$("aiOut").textContent=t("اكتب وصف الصورة أول","Describe the image first");return}
$("aiOut").textContent=t("يترجم وصفك ويولّد الصورة... ⏳","Translating and generating... ⏳");$("aiImg").style.display="none";$("aiDl").style.display="none";
let en=p;try{let r=await fetch("https://text.pollinations.ai/"+encodeURIComponent("Translate this image description to English only, reply with the translation only, keep it safe and family friendly: "+p));if(r.ok){let x=(await r.text()).trim();if(x)en=x}}catch(e){}
let[w,h]=$("aiSize").value.split("x"),img=$("aiImg");
img.onload=()=>{$("aiOut").textContent="";img.style.display="block";$("aiDl").style.display="block";party(90);addXP(10)};
img.onerror=()=>{$("aiOut").textContent=t("ما ضبط، جرّب مرة ثانية","Failed, try again")};
img.src="https://image.pollinations.ai/prompt/"+encodeURIComponent(en+$("aiStyle").value+", safe, family friendly, fully clothed")+"?width="+w+"&height="+h+"&seed="+(Math.random()*99999|0)+"&nologo=true&safe=true"}
async function aiDownload(){try{let r=await fetch($("aiImg").src),b=await r.blob(),a=document.createElement("a");a.href=URL.createObjectURL(b);a.download="adawaty-ai.jpg";a.click()}catch(e){open($("aiImg").src)}}
async function aiChat(){let q=$("aiQ").value.trim();if(!q)return;$("aiAns").textContent=t("يفكر... 🤖","Thinking... 🤖");$("aiCopy").style.display="none";
let ctx=aiHistory.slice(-6).join("\n");
try{let r=await fetch("https://text.pollinations.ai/"+encodeURIComponent("أنت مساعد ذكي وودود في موقع Adawaty. جاوب بنفس لغة السؤال وباختصار مفيد.\n"+ctx+"\nالمستخدم: "+q));if(!r.ok)throw 0;
let ans=await r.text();$("aiAns").textContent=ans;$("aiCopy").style.display="block";aiHistory.push("المستخدم: "+q,"المساعد: "+ans);addXP(10)}
catch(e){$("aiAns").textContent=t("ما قدر يجاوب الحين، جرّب مرة ثانية","Could not answer now, try again")}}
let xo=Array(9).fill(""),xoLock=false,xoDone=false,score={x:0,o:0,d:0};
const lines=[[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];
function winner(b){for(let l of lines)if(b[l[0]]&&b[l[0]]==b[l[1]]&&b[l[1]]==b[l[2]])return b[l[0]];return b.includes("")?"":"draw"}
function drawXO(){let w=winner(xo);if(w&&!xoDone){xoDone=true;w=="X"?(score.x++,addXP(20)):w=="O"?score.o++:(score.d++,addXP(5))}
$("xoBoard").innerHTML=xo.map((v,i)=>`<button onclick="playXO(${i})">${v=="X"?"❌":v=="O"?"⭕":""}</button>`).join("");
$("xoScore").textContent="❌ "+t("أنت ","You ")+score.x+" | ⭕ "+t("الذكاء ","AI ")+score.o+" | 🤝 "+score.d;
$("xoOut").textContent=w=="X"?t("فزت 🎉","You win 🎉"):w=="O"?t("فاز الذكاء 🤖","AI wins 🤖"):w=="draw"?t("تعادل 🤝","Draw 🤝"):xoLock?t("الذكاء يفكر 🤖","AI thinking 🤖"):t("دورك ❌","Your turn ❌")}
function minimax(b,max){let w=winner(b);if(w=="O")return 10;if(w=="X")return -10;if(w=="draw")return 0;let best=max?-99:99;
for(let i=0;i<9;i++)if(!b[i]){b[i]=max?"O":"X";let s=minimax(b,!max);b[i]="";best=max?Math.max(best,s):Math.min(best,s)}return best}
function aiMove(){let e=xo.map((v,i)=>v?null:i).filter(v=>v!==null),lv=$("level").value;
if(lv=="easy")return e[Math.random()*e.length|0];
if(lv=="hard"){let best=-99,m=e[0];for(let i of e){xo[i]="O";let s=minimax(xo,false);xo[i]="";if(s>best){best=s;m=i}}return m}
for(let p of["O","X"])for(let i of e){xo[i]=p;let w=winner(xo);xo[i]="";if(w==p)return i}
return e.includes(4)?4:e[Math.random()*e.length|0]}
function playXO(i){if(xoLock||xo[i]||winner(xo))return;xo[i]="X";drawXO();if(winner(xo)=="X"){party(180);return}
if(!winner(xo)){xoLock=true;drawXO();setTimeout(()=>{xo[aiMove()]="O";xoLock=false;drawXO()},450)}}
function resetXO(){xo=Array(9).fill("");xoLock=xoDone=false;drawXO()}
let rState="idle",rTimer,rStart;
function reactClick(){let box=$("react");
if(rState=="idle"){rState="wait";box.style.background="#ef4444";box.textContent=t("انتظر الأخضر...","Wait for green...");$("reactOut").textContent="";
rTimer=setTimeout(()=>{rState="ready";rStart=Date.now();box.style.background="#22c55e";box.textContent=t("اضغط! ⚡","Tap! ⚡")},1000+Math.random()*3000)}
else if(rState=="wait"){clearTimeout(rTimer);rState="idle";box.style.background="#475569";box.textContent=t("بدري! اضغط للبدء","Too soon! Tap to start")}
else{let ms=Date.now()-rStart,best=+localStorage.reactBest||0;rState="idle";box.style.background="#475569";box.textContent=t("اضغط للبدء","Tap to Start");
if(!best||ms<best){localStorage.reactBest=ms;best=ms}$("reactOut").textContent=ms+" ms ⚡ | 🏆 "+best;if(ms<300)addXP(15)}}
let mem=[],memOpen=[],memMoves=0,memLock=false,memDone=false;
function resetMem(){let e=["🍎","🍌","🍇","🍓","🍊","🍋","🍉","🥝"];mem=[...e,...e].map(x=>({e:x,matched:false})).sort(()=>Math.random()-.5);
memOpen=[];memMoves=0;memLock=false;memDone=false;drawMem()}
function drawMem(){$("memBoard").innerHTML=mem.map((v,i)=>`<button class="${v.matched?"matched":memOpen.includes(i)?"open":""}" onclick="flipMem(${i})">${v.matched||memOpen.includes(i)?v.e:"❓"}</button>`).join("");
$("memOut").textContent=memDone?t("خلصتها بـ ","Finished in ")+memMoves+t(" حركة 🎉"," moves 🎉"):t("الحركات: ","Moves: ")+memMoves}
function flipMem(i){if(memLock||mem[i].matched||memOpen.includes(i))return;memOpen.push(i);drawMem();
if(memOpen.length==2){memMoves++;let[a,b]=memOpen;
if(mem[a].e==mem[b].e){mem[a].matched=mem[b].matched=true;memOpen=[];if(mem.every(x=>x.matched)){memDone=true;party(200);addXP(30)}drawMem()}
else{memLock=true;drawMem();setTimeout(()=>{memOpen=[];memLock=false;drawMem()},700)}}}
if('serviceWorker' in navigator)navigator.serviceWorker.register('sw.js?v=13');
resetMem();applyLang();
