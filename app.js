{
/* ============ utilities ============ */
let LANG='ar';
const L=(ar,en)=>LANG==='en'?en:ar;
const $=id=>document.getElementById(id);
const DAY=864e5;
const T0=new Date();T0.setHours(0,0,0,0);
const addD=n=>new Date(T0.getTime()+n*DAY);
const diffD=(a,b)=>Math.round((b-a)/DAY);
const fmtD=d=>new Intl.DateTimeFormat(LANG==='en'?'en-GB':'ar-SA-u-ca-gregory-nu-latn',{day:'numeric',month:'short'}).format(d);
const fmtT=d=>new Intl.DateTimeFormat(LANG==='en'?'en-GB':'ar-SA-u-ca-gregory-nu-latn',{hour:'2-digit',minute:'2-digit'}).format(d);
const iso=d=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
const money=n=>n.toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2});
const sar=n=>money(n)+L(' ر.س',' SAR');
const kg=n=>Math.round(n).toLocaleString('en-US')+L(' كجم',' kg');
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const pl=(n,one,two,few,many)=>n===1?one:n===2?two:n>=3&&n<=10?`${n} ${few}`:`${n} ${many}`;
const dd=n=>LANG==='en'?`${n} day${n===1?'':'s'}`:n<=0?`${n} يوم`:pl(n,'يوم واحد','يومان','أيام','يوماً');
const ago=h=>{if(LANG==='en')return h<1?`${Math.round(h*60)} min ago`:h<24?`${Math.round(h)} h ago`:`${Math.round(h/24)} d ago`;
  return h<1?`قبل ${Math.max(1,Math.round(h*60))} دقيقة`:h<24?'قبل '+pl(Math.round(h),'ساعة','ساعتين','ساعات','ساعة'):'قبل '+pl(Math.round(h/24),'يوم','يومين','أيام','يوماً')};
const stamp=lot=>lot.replace('{d}',iso(T0).slice(2).replace(/-/g,''));
const CITY={'جدة':'Jeddah','مكة':'Makkah'};const city=c=>L(c,CITY[c]||c);
const PROD={whole:['دجاج كامل','Whole chicken'],breast:['صدور دجاج','Chicken breast'],thigh:['أفخاذ دجاج','Chicken thighs'],wing:['أجنحة دجاج','Chicken wings']};
const STATE={chilled:['مبرد','Chilled'],frozen:['مجمد','Frozen']};
const pn=p=>L(...PROD[p]),sn=s=>L(...STATE[s]);
const FEE=0.02,VAT=0.15,STALE_H=24,HOLD_H=2;

/* ============ design data (relative to today) ============ */
const SUPS={
a:{n:['المورد التجريبي (أ)','Demo supplier (A)'],ver:'ok',rev:-20,cities:['جدة','مكة'],docs:[[['السجل التجاري','Commercial registration'],300],[['ترخيص المنشأة (يُحدد مع مختص)','Facility licence (TBC)'],25]]},
b:{n:['المورد التجريبي (ب)','Demo supplier (B)'],ver:'ok',rev:-41,cities:['جدة'],docs:[[['السجل التجاري','Commercial registration'],120],[['ترخيص المنشأة (يُحدد مع مختص)','Facility licence (TBC)'],-3]]},
c:{n:['المورد التجريبي (ج)','Demo supplier (C)'],ver:'review',rev:-2,cities:['جدة','مكة'],docs:[[['السجل التجاري','Commercial registration'],210]]},
d:{n:['المورد التجريبي (د)','Demo supplier (D)'],ver:'ok',rev:-63,cities:['جدة','مكة'],docs:[[['السجل التجاري','Commercial registration'],15],[['ترخيص المنشأة (يُحدد مع مختص)','Facility licence (TBC)'],90]]},
e:{n:['المورد التجريبي (هـ)','Demo supplier (E)'],ver:'ok',rev:-12,cities:['جدة','مكة'],docs:[[['السجل التجاري','Commercial registration'],400],[['ترخيص المنشأة (يُحدد مع مختص)','Facility licence (TBC)'],180]]}};
const sup=id=>L(...SUPS[id].n);
const PAY={pre:['تحويل قبل التسليم','Bank transfer before delivery'],net30:['آجل 30 يوماً للمنشآت المعتمدة','Net-30 for approved businesses'],cod:['نقداً عند التسليم','Cash on delivery']};
const O=(id,s,prod,state,pack,packKg,gtin,lot,p,e,qty,price,min,del,lead,upd,pay,label,temp)=>({id,sup:s,prod,state,pack,packKg,gtin,lot:stamp(lot),pd:addD(p),ed:addD(e),qty,res:0,price,min,del:0,lead,upd,pay,credit:pay==='net30',cities:SUPS[s].cities,label,temp,q:false,hidden:false});
const OFFERS=[
O('a','a','whole','chilled',['عبوة 1,000 غ','1,000 g pack'],1,'DEMO-0001','A-{d}-03',-2,7,800,13.40,100,150,1,.7,'pre','ok',true),
O('b','b','whole','chilled',['عبوة 1,100 غ','1,100 g pack'],1.1,'','B{d}-11',-1,8,1500,12.90,300,350,2,3,'net30','ok',false),
O('c','c','whole','chilled',['عبوة 900 غ','900 g pack'],.9,'DEMO-0003','C-77-{d}',-4,4,600,12.20,50,120,1,.3,'pre','review',true),
O('d','d','whole','chilled',['عبوة 1,000 غ','1,000 g pack'],1,'DEMO-0004','D/{d}/2',-3,6,400,12.60,100,180,1,52,'cod','none',false),
O('e','e','whole','frozen',['كرتون 10 × 1,000 غ','Carton 10 × 1,000 g'],10,'DEMO-0005','E-FZ-{d}',-45,320,5000,11.50,500,300,2,5,'net30','ok',true),
O('f','e','whole','frozen',['كرتون 10 × 1,200 غ','Carton 10 × 1,200 g'],12,'','E-FZ2-{d}',-120,240,3000,10.80,1000,300,3,2,'net30','ok',false),
O('g','a','breast','chilled',['صينية 2 كجم','2 kg tray'],2,'DEMO-0007','A-BR-{d}',-1,6,300,24.80,40,150,1,1.5,'pre','ok',true),
O('h','b','breast','chilled',['كيس 5 كجم','5 kg bag'],5,'','B{d}-BR',-3,4,200,22.90,100,350,2,4,'net30','ok',false),
O('i','e','breast','frozen',['كرتون 4 × 2.5 كجم','Carton 4 × 2.5 kg'],10,'DEMO-0009','E-BRF-{d}',-30,330,2000,21.90,200,300,2,6,'net30','ok',true),
O('j','c','thigh','chilled',['صينية 1 كجم','1 kg tray'],1,'DEMO-0010','C-TH-{d}',-1,6,400,17.50,50,120,1,2,'pre','review',true),
O('k','e','thigh','frozen',['كرتون 4 × 2.5 كجم','Carton 4 × 2.5 kg'],10,'','E-THF-{d}',-40,320,2500,15.20,200,300,2,7,'net30','ok',true),
O('l','d','wing','chilled',['كيس 2 كجم','2 kg bag'],2,'DEMO-0012','D/{d}/W',-2,5,250,19.90,50,180,1,30,'cod','ok',false),
O('m','e','wing','frozen',['كرتون 10 كجم','10 kg carton'],10,'','E-WGF-{d}',-20,340,1800,16.40,200,300,2,4,'net30','ok',true)];
const OF=id=>OFFERS.find(o=>o.id===id);
const avail=o=>o.qty-o.res;
const NOW=Date.now();
const S={prod:'whole',state:'chilled',qty:300,city:'جدة',date:addD(2),min:5,pay:'any',sort:'landed',sel:'a',cmp:[],cart:null,sim:'ok',me:'a',opsTab:'sup',thr:{chilled:4,frozen:-18},seq:1050,upTried:false,rx:null,edit:null,
orders:[
{no:'ORD-1039',oid:'e',qty:500,date:addD(-5),status:'received',buyer:'me',temps:[[-19.5,'pickup'],[-18.6,'delivery']]},
{no:'ORD-1042',oid:'b',qty:300,date:addD(-1),status:'delivered',buyer:'me',temps:[[2.1,'pickup'],[6.8,'delivery']]},
{no:'ORD-1045',oid:'a',qty:200,date:addD(1),status:'shipped',buyer:'me',temps:[[1.8,'pickup']]},
{no:'ORD-1047',oid:'a',qty:150,date:addD(2),status:'hold',buyer:'x',until:NOW+80*60e3,temps:[]}],
complaints:[{id:'CMP-208',order:'ORD-1031',oid:'l',reason:['صلاحية أقل من المتفق','Shelf life below agreed'],qty:40,temp:3.1,at:new Date(NOW-26*36e5),status:'quarantine',buyer:'y',note:''}],
apps:[{id:'APP-31',n:['المورد التجريبي (ز)','Demo supplier (G)'],city:'مكة',docs:[['السجل التجاري',true],['ترخيص المنشأة',true],['نموذج ملصق',false]],status:'new'},{id:'APP-32',n:['المورد التجريبي (ح)','Demo supplier (H)'],city:'جدة',docs:[['السجل التجاري',true],['ترخيص المنشأة',false],['نموذج ملصق',false]],status:'new'}],
audit:[]};
S.orders.forEach(o=>{if(['hold','accepted','shipped','delivered'].includes(o.status))OF(o.oid).res+=o.qty});
OF('l').q=true;
const BUY={me:['مطعمك (حساب تجريبي)','Your restaurant (demo)'],x:['مطعم تجريبي (س)','Demo restaurant (X)'],y:['مطعم تجريبي (ص)','Demo restaurant (Y)']};
const ACT={buyer:['المطعم','Restaurant'],supplier:['المورد','Supplier'],ops:['فريق التشغيل','Operations'],system:['النظام','System']};
const log=(who,ar,en)=>S.audit.unshift({t:new Date(),who,ar,en});
log('system','بدء جلسة النموذج التجريبي','Demo session started');

/* ============ shared pieces ============ */
const cost=(o,q,c=S.city)=>{const goods=o.price*q,fee=goods*FEE,sub=goods+o.del+fee,vat=sub*VAT;return{goods,fee,del:o.del,vat,total:sub+vat,perKg:(sub+vat)/q}};
const evalO=(o,s)=>{
  const shelf=diffD(s.date,o.ed),earliest=addD(o.lead),fails=[];
  if(!o.cities.includes(s.city))fails.push(L(`لا يوصّل إلى ${s.city}`,`No delivery to ${city(s.city)}`));
  if(s.date<earliest)fails.push(L(`أقرب تسليم ${fmtD(earliest)}`,`Earliest delivery ${fmtD(earliest)}`));
  if(s.qty>avail(o))fails.push(L(`المتاح ${kg(avail(o))} فقط`,`Only ${kg(avail(o))} available`));
  if(s.qty<o.min)fails.push(L(`الحد الأدنى ${kg(o.min)}`,`Minimum ${kg(o.min)}`));
  if(shelf<s.min)fails.push(L(`يصل وباقي ${dd(shelf)} فقط`,`Arrives with only ${dd(shelf)} left`));
  if(s.pay==='credit'&&!o.credit)fails.push(L('لا يوفر آجل','No credit terms'));
  if(o.q)fails.push(L('التشغيلة معزولة للمراجعة','Batch quarantined for review'));
  return{shelf,fails,stale:o.upd>STALE_H,c:cost(o,Math.max(s.qty,1))};
};
const tag=(k,t)=>`<span class="tag t-${k}">${t}</span>`;
const shelfTag=(sh,min)=>sh<min?tag('bad',L('✕ أقل من شرطك','✕ Below your minimum')):sh<min+2?tag('warn',L('! قريبة من الحد','! Close to minimum')):tag('ok',L('✓ ضمن شرطك','✓ Meets your minimum'));
const freshTag=o=>o.q?tag('bad',L('⛔ معزولة للمراجعة','⛔ Quarantined')):o.upd>STALE_H?tag('warn',L(`⏱ يتطلب تأكيداً · آخر تحديث ${ago(o.upd)}`,`⏱ Needs confirmation · updated ${ago(o.upd)}`)):tag('ok',L(`✓ بيانات حديثة · ${ago(o.upd)}`,`✓ Fresh data · ${ago(o.upd)}`));
const verTag=s=>SUPS[s].ver==='ok'?tag('n',L('تحقق داخلي','Internal check')):tag('warn',L('قيد المراجعة','Under review'));
const tx=p=>{const s=LANG==='en'?-1:1;return p<35?'translateX(0)':p>65?`translateX(calc(${s*100}% - ${s*2}px))`:`translateX(${s*50}%)`};
function ruler(o,arr,min){
  const span=Math.max(diffD(o.pd,o.ed),1),pos=d=>Math.min(100,Math.max(0,diffD(o.pd,d)/span*100));
  const t=pos(T0),a=pos(arr),sh=diffD(arr,o.ed),col=sh<min?'#C96A00':'#1F7A5A';
  return `<div class="bar"></div><div class="gone" style="inset-inline-start:0;width:${a}%"></div>
  <div class="use" style="inset-inline-start:${a}%;width:${100-a}%;background:${col}"></div>
  <div class="mk up" style="inset-inline-start:${t}%"><span style="transform:${tx(t)}">${L('اليوم','Today')}</span></div>
  <div class="mk dn" style="inset-inline-start:${a}%"><span style="transform:${tx(a)}"><b>${L('الوصول','Arrival')} ${fmtD(arr)}</b> · ${L('باقي','left:')} ${dd(Math.max(sh,0))}</span></div>
  <div class="ends"><span>${L('إنتاج','Produced')} ${fmtD(o.pd)}</span><span>${L('انتهاء','Expires')} ${fmtD(o.ed)}</span></div>`;
}
const skel=n=>Array.from({length:n},()=>'<div class="skel" aria-hidden="true"></div>').join('')+`<p role="status" style="color:var(--mute)">${L('جارٍ التحميل… الشبكة بطيئة','Loading… slow network')}</p>`;
const failBox=()=>`<div class="card note n-bad" role="alert"><b>${L('تعذّر تحميل البيانات.','Could not load data.')}</b> ${L('تحقق من الاتصال ثم أعد المحاولة. لم نعرض بيانات قديمة بدلاً منها.','Check your connection and retry. We did not show stale data instead.')}<div style="margin-top:10px"><button class="btn p s" data-retry>${L('إعادة المحاولة','Retry')}</button></div></div>`;
const emptyBox=(t,a)=>`<div class="card" style="text-align:center;padding:32px"><b>${t}</b><p style="margin:6px auto 0;color:var(--mute)">${a}</p></div>`;
function gate(el,fn,emptyMsg){
  if(S.sim==='fail'){el.innerHTML=failBox();return}
  if(S.sim==='empty'){el.innerHTML=emptyBox(...emptyMsg);return}
  if(S.sim==='slow'){el.innerHTML=skel(3);clearTimeout(gate.h);gate.h=setTimeout(fn,1400);return}
  fn();
}
const toast=t=>{const e=$('toast');e.textContent=t;e.classList.add('on');clearTimeout(toast.h);toast.h=setTimeout(()=>e.classList.remove('on'),4500)};


/* ============ illustrations (self-made SVG, no external images) ============ */
const SK='#F2D3B3',SKS='#C99A73';
const PIECE={
whole:`<ellipse cx="0" cy="0" rx="46" ry="31" fill="${SK}" stroke="${SKS}" stroke-width="2.5"/><ellipse cx="-36" cy="20" rx="18" ry="10" transform="rotate(-25 -36 20)" fill="${SK}" stroke="${SKS}" stroke-width="2.5"/><ellipse cx="36" cy="20" rx="18" ry="10" transform="rotate(25 36 20)" fill="${SK}" stroke="${SKS}" stroke-width="2.5"/><ellipse cx="-8" cy="-12" rx="22" ry="8" fill="#fff" opacity=".35"/>`,
breast:`<path d="M-62,0 C-62,-30 -8,-32 -4,0 C-8,28 -62,30 -62,0Z" fill="${SK}" stroke="${SKS}" stroke-width="2.5"/><path d="M62,0 C62,-30 8,-32 4,0 C8,28 62,30 62,0Z" fill="${SK}" stroke="${SKS}" stroke-width="2.5"/><ellipse cx="-36" cy="-12" rx="14" ry="5" fill="#fff" opacity=".35"/><ellipse cx="36" cy="-12" rx="14" ry="5" fill="#fff" opacity=".35"/>`,
thigh:[-48,0,48].map((x,i)=>`<ellipse cx="${x}" cy="${i===1?4:0}" rx="23" ry="18" fill="${SK}" stroke="${SKS}" stroke-width="2.5"/><circle cx="${x+9}" cy="${(i===1?4:0)-4}" r="4" fill="#fff" opacity=".6"/>`).join(''),
wing:[-48,0,48].map(x=>`<path transform="translate(${x} 0)" d="M-22,-8 Q-2,-24 20,-8 Q8,0 20,14 Q-2,6 -22,10Z" fill="${SK}" stroke="${SKS}" stroke-width="2.5" stroke-linejoin="round"/>`).join('')};
const snow=(x,y,r)=>`<g transform="translate(${x} ${y})" stroke="#2b6f99" stroke-width="2.5" stroke-linecap="round">${[0,60,120].map(a=>`<line x1="0" y1="${-r}" x2="0" y2="${r}" transform="rotate(${a})"/>`).join('')}</g>`;
function productArt(prod,state){
  const bg=state==='frozen'?'#E3EEF6':'#E3F2EC';
  const obj=state==='frozen'
   ?`<polygon points="70,56 100,34 280,34 250,56" fill="#DDBB86"/><polygon points="250,56 280,34 280,138 250,160" fill="#A9844F"/><rect x="70" y="56" width="180" height="104" fill="#C9A16B"/><rect x="96" y="74" width="128" height="68" rx="6" fill="#fff"/><g transform="translate(160 108) scale(.62)">${PIECE[prod]}</g>${snow(212,86,9)}<rect x="70" y="56" width="180" height="6" fill="#000" opacity=".06"/>`
   :`<rect x="52" y="62" width="216" height="96" rx="16" fill="#123B4A"/><rect x="62" y="70" width="196" height="80" rx="11" fill="#1d5266"/><g transform="translate(160 110)">${PIECE[prod]}</g><path d="M70,74 L150,74 L96,146 L70,146Z" fill="#fff" opacity=".13"/><rect x="200" y="54" width="62" height="22" rx="4" fill="#fff"/><rect x="206" y="60" width="50" height="3" fill="#123B4A"/><rect x="206" y="67" width="34" height="3" fill="#123B4A" opacity=".5"/>`;
  return `<svg viewBox="0 0 320 180" preserveAspectRatio="xMidYMid slice" role="img" aria-label="${pn(prod)} ${sn(state)}"><rect width="320" height="180" fill="${bg}"/><ellipse cx="164" cy="164" rx="122" ry="9" fill="#000" opacity=".08"/>${obj}</svg>`;
}
function labelArt(o){
  const bars=[...o.lot].map((ch,i)=>{const w=1+ch.charCodeAt(0)%3;return `<rect x="${60+i*11}" y="140" width="${w}" height="26" fill="#172B33"/><rect x="${65+i*11}" y="140" width="${1+(i%2)}" height="26" fill="#172B33"/>`}).join('');
  return `<svg viewBox="0 0 320 200" preserveAspectRatio="xMidYMid meet" role="img" aria-label="${L('ملصق توضيحي','Illustrative label')} ${esc(o.lot)}"><rect width="320" height="200" fill="#e8eeec"/><rect x="34" y="16" width="252" height="168" rx="8" fill="#fff" stroke="#c9d4d1"/><rect x="34" y="16" width="252" height="28" rx="8" fill="#123B4A"/><rect x="34" y="36" width="252" height="8" fill="#123B4A"/>
  <text x="272" y="35" text-anchor="end" fill="#fff" font-size="14" font-family="IBM Plex Sans Arabic,Tahoma,sans-serif">${pn(o.prod)} ${sn(o.state)}</text>
  <g font-family="ui-monospace,Menlo,Consolas,monospace" font-size="13" fill="#172B33"><text x="52" y="70">LOT  ${esc(o.lot)}</text><text x="52" y="92">PROD ${iso(o.pd)}</text><text x="52" y="114">EXP  ${iso(o.ed)}</text><text x="52" y="132" font-size="11" fill="#4d6169">${esc(o.packKg)} kg · ${o.state==='frozen'?'≤ -18°C':'0–4°C'} *</text></g>${bars}</svg>`;
}
const SUPC={a:'#1F7A5A',b:'#123B4A',c:'#7a4b9a',d:'#C96A00',e:'#2b6f99'};
const supBadge=id=>{const m=SUPS[id].n[0].match(/\((.+)\)/),t=m?m[1]:'?';return `<svg width="34" height="34" viewBox="0 0 34 34" aria-hidden="true" style="flex:none"><circle cx="17" cy="17" r="16" fill="${SUPC[id]||'#123B4A'}"/><text x="17" y="22" text-anchor="middle" fill="#fff" font-size="14" font-weight="700" font-family="IBM Plex Sans Arabic,Tahoma,sans-serif">${t}</text></svg>`};
const ICON={
sup:`<svg viewBox="0 0 64 64" aria-hidden="true"><polygon points="10,22 20,14 54,14 44,22" fill="#DDBB86"/><polygon points="44,22 54,14 54,44 44,52" fill="#A9844F"/><rect x="10" y="22" width="34" height="30" fill="#C9A16B"/><rect x="17" y="29" width="20" height="12" rx="2" fill="#fff"/></svg>`,
ops:`<svg viewBox="0 0 64 64" aria-hidden="true"><rect x="14" y="10" width="36" height="46" rx="5" fill="#123B4A"/><rect x="19" y="16" width="26" height="35" rx="2" fill="#fff"/><rect x="24" y="6" width="16" height="8" rx="3" fill="#1F7A5A"/><path d="M24 34 l5 5 l11 -12" stroke="#1F7A5A" stroke-width="4" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
rest:`<svg viewBox="0 0 64 64" aria-hidden="true"><rect x="6" y="46" width="52" height="6" rx="3" fill="#123B4A"/><path d="M12 44 A20 20 0 0 1 52 44Z" fill="#1F7A5A"/><circle cx="32" cy="22" r="3.5" fill="#1F7A5A"/><path d="M20 38 A13 13 0 0 1 30 28" stroke="#fff" stroke-width="3" fill="none" opacity=".5" stroke-linecap="round"/></svg>`};
const LOGO=`<svg width="30" height="30" viewBox="0 0 30 30" aria-hidden="true"><rect width="30" height="30" rx="8" fill="#1F7A5A"/><path d="M7 16 l5 5 l11 -12" stroke="#fff" stroke-width="3.4" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
function paintStatic(){$('logo').innerHTML=LOGO;document.querySelectorAll('[data-art]').forEach(e=>e.innerHTML=ICON[e.dataset.art]);$('h-art').innerHTML=productArt('whole','chilled')}

/* ============ home ============ */
function home(){
  const o=OF('a'),arr=addD(1),c=cost(o,300);
  $('h-lot').textContent=o.lot;$('h-price').textContent=sar(o.price)+L(' / كجم',' / kg');$('h-landed').textContent=sar(c.perKg);
  $('h-ruler').innerHTML=ruler(o,arr,5);
  $('h-note').innerHTML=L(`عند وصولها غداً يبقى <b>${dd(diffD(arr,o.ed))}</b> قبل الانتهاء. الجزء المخطط مضى قبل وصولها لمطبخك.`,`Arriving tomorrow, it has <b>${dd(diffD(arr,o.ed))}</b> before expiry. The hatched part is used up before it reaches your kitchen.`);
  const ex=['c','a','b'].map(id=>{const x=OF(id);return{n:sup(x.sup),sh:diffD(addD(2),x.ed),price:x.price}});
  const mx=Math.max(...ex.map(x=>x.sh));
  $('h-cmp').innerHTML=ex.map(x=>`<div class="row"><span>${esc(x.n)}<br><span class="num" style="color:var(--mute)">${money(x.price)} ${L('ر.س/كجم','SAR/kg')}</span></span><div class="track"><div class="fill" style="width:${Math.max(x.sh/mx*100,30)}%;background:${x.sh>=5?'#1F7A5A':'#C96A00'}"><span>${dd(x.sh)} ${L('عند الوصول','on arrival')}</span></div></div></div>`).join('');
}

/* ============ catalog ============ */
function catalog(){
  const el=$('cat-out');
  gate(el,()=>{
    const q=$('q').value.trim().toLowerCase(),st=$('k-state').value,ct=$('k-city').value,mn=+$('k-min').value||0,guest=$('guest').checked;
    const groups=[];
    for(const p of Object.keys(PROD))for(const s of Object.keys(STATE)){
      let os=OFFERS.filter(o=>o.prod===p&&o.state===s&&!o.hidden);
      if(st&&s!==st)continue;
      if(ct)os=os.filter(o=>o.cities.includes(ct));
      if(mn)os=os.filter(o=>o.min<=mn);
      if(q){const hay=[...PROD[p],...STATE[s],...os.map(o=>SUPS[o.sup].n.join(' '))].join(' ').toLowerCase();if(!hay.includes(q))continue}
      if(!os.length)continue;
      groups.push({p,s,os});
    }
    if(!groups.length){el.innerHTML=emptyBox(L('لا توجد أصناف مطابقة','No matching products'),L('جرّب كلمة أخرى أو أزل أحد الفلاتر. يمكنك أيضاً طلب عرض سعر من فريق التشغيل.','Try another word or remove a filter. You can also request a quote from operations.'))+`<p style="text-align:center;margin-top:10px"><a href="#contact">${L('طلب عرض سعر','Request a quote')}</a></p>`;return}
    el.innerHTML=`<p style="color:var(--mute)">${L(`${groups.length} أصناف · بيانات تصميمية`,`${groups.length} products · design data`)}</p><div class="cat">${groups.map(g=>{
      const pr=g.os.map(o=>o.price),sh=Math.max(...g.os.map(o=>diffD(addD(o.lead),o.ed)));
      return `<div class="card"><div class="art" style="aspect-ratio:16/9">${productArt(g.p,g.s)}</div>
      <h3 style="margin:4px 0 0">${pn(g.p)} ${sn(g.s)}</h3>
      <span style="color:var(--mute);font-size:14px">${L(`${g.os.length} عروض من ${new Set(g.os.map(o=>o.sup)).size} موردين`,`${g.os.length} offers from ${new Set(g.os.map(o=>o.sup)).size} suppliers`)}</span>
      ${guest?`<span class="tag t-n" style="align-self:flex-start">${L('سجّل منشأتك لرؤية الأسعار','Register your business to see prices')}</span>`:`<span><b class="num">${money(Math.min(...pr))} – ${money(Math.max(...pr))}</b> ${L('ر.س/كجم، التوصيل مجاني','SAR/kg, free delivery')}</span>`}
      <span style="font-size:14px">${L('أطول صلاحية عند أقرب تسليم:','Longest shelf life at earliest delivery:')} <b>${dd(sh)}</b></span>
      <button class="btn ${guest?'o':'p'} s" data-go="${g.p}|${g.s}" style="margin-top:auto">${guest?L('سجّل لتقارن','Register to compare'):L('قارن العروض','Compare offers')}</button></div>`}).join('')}</div>`;
  },[L('لا توجد عروض بعد','No offers yet'),L('لم يرفع أي مورد تشغيلات في منطقتك. سنخبرك عند توفر عروض.','No supplier has listed batches in your area yet. We will notify you.')]);
}

/* ============ compare ============ */
function compare(){
  const qv=+$('f-qty').value;
  $('e-qty').textContent=qv>0?'':L('أدخل كمية أكبر من صفر.','Enter a quantity above zero.');
  $('f-qty').setAttribute('aria-invalid',qv>0?'false':'true');
  const L1=$('c-list');
  gate(L1,()=>{
  const rows=OFFERS.filter(o=>o.prod===S.prod&&o.state===S.state&&!o.hidden).map(o=>({o,...evalO(o,S)}));
  const key={landed:r=>r.c.perKg,price:r=>r.o.price,shelf:r=>-r.shelf,fast:r=>r.o.lead,fresh:r=>r.o.upd}[S.sort];
  rows.sort((a,b)=>(a.fails.length>0)-(b.fails.length>0)||(S.sort==='landed'?(a.stale-b.stale):0)||key(a)-key(b));
  const ok=rows.filter(r=>!r.fails.length);
  $('c-count').innerHTML=L(`<b>${ok.length}</b> عروض تحقق شروطك من ${rows.length}`,`<b>${ok.length}</b> of ${rows.length} offers meet your conditions`)+` · <span style="color:var(--mute);font-size:14px">${L('بيانات تصميمية','design data')}</span>`;
  if(!rows.length){L1.innerHTML=emptyBox(L('لا توجد عروض مطابقة','No matching offers'),L('لا يوجد عرض لهذا المنتج والحالة. جرّب تغيير الحالة أو اطلب عرض سعر.','No offer for this product and state. Try another state or request a quote.'));return}
  const best=ok.find(r=>!r.stale);
  L1.innerHTML=rows.map(r=>{const o=r.o,f=r.fails.length>0,top=r===best&&S.sort==='landed';
    const why=f?L('لا يحقق شروطك: ','Does not meet your conditions: ')+r.fails.join(L('، ',', ')):top?L(`الأول لأنه أقل تكلفة مسلّمة (${sar(r.c.perKg)}/كجم) ضمن شروطك وبياناته حديثة.`,`First because it has the lowest delivered cost (${sar(r.c.perKg)}/kg) within your conditions and fresh data.`):r.stale?L('يحقق شروطك لكن بياناته قديمة، لذلك أُخفي الحجز الفوري حتى يؤكد المورد.','Meets your conditions but its data is stale, so instant reservation is hidden until the supplier confirms.'):L(`يحقق شروطك. الفرق عن الأول ${best?sar(r.c.perKg-best.c.perKg):'—'} للكيلو.`,`Meets your conditions. ${best?sar(r.c.perKg-best.c.perKg):'—'}/kg more than the first.`);
    const span=Math.max(diffD(o.pd,o.ed),1),a=Math.min(100,Math.max(0,diffD(o.pd,S.date)/span*100)),inC=S.cmp.includes(o.id);
    return `<article class="offer${top?' top1':''}${f?' fail':''}" aria-label="${esc(sup(o.sup))}">
    <div><div style="display:flex;flex-wrap:wrap;gap:6px;align-items:center;margin-bottom:4px">${supBadge(o.sup)}<b>${esc(sup(o.sup))}</b>${verTag(o.sup)}${top?tag('ok',L('★ الأنسب لشروطك','★ Best fit')):''}</div>
    <div class="meta">${pn(o.prod)} ${sn(o.state)} · ${esc(L(...o.pack))} · ${L('تشغيلة','batch')} <span class="ltr">${esc(o.lot)}</span> · GTIN ${o.gtin?`<span class="ltr">${esc(o.gtin)}</span>`:L('غير متوفر','n/a')}</div>
    <div class="meta">${L('إنتاج','Produced')} ${fmtD(o.pd)} · ${L('انتهاء','expires')} ${fmtD(o.ed)} · ${L('متاح','available')} <span class="num">${kg(avail(o))}</span> · ${L('حد أدنى','min')} <span class="num">${kg(o.min)}</span></div>
    <div class="meta">${L('سعر العبوة','Pack price')} <span class="num">${sar(o.price*o.packKg)}</span> · ${L('توصيل مجاني','free delivery')} · ${L('أقرب تسليم','earliest')} ${fmtD(addD(o.lead))} · ${esc(L(...PAY[o.pay]))}</div>
    <div style="margin-top:6px">${freshTag(o)}</div></div>
    <div><div class="days"><span class="big num">${r.shelf}</span><span>${L(r.shelf>=3&&r.shelf<=10?'أيام متبقية عند الوصول':'يوم متبقٍ عند الوصول','days left on arrival')}</span></div>${shelfTag(r.shelf,S.min)}
    <div class="mini" aria-hidden="true"><i style="inset-inline-start:${a}%;width:${100-a}%;background:${r.shelf<S.min?'#C96A00':'#1F7A5A'}"></i></div>
    <div style="margin-top:8px"><span class="big num">${money(r.c.perKg)}</span> ${L('ر.س/كجم مسلّم','SAR/kg delivered')}</div>
    <div class="meta num">${L('اسمي','list')} ${sar(o.price)} · ${L('الإجمالي','total')} ${sar(r.c.total)}</div></div>
    <div class="acts"><a class="btn o s" href="#offer" data-sel="${o.id}">${L('التفاصيل','Details')}</a>
    <label style="display:flex;gap:6px;align-items:center;font-weight:500;margin:0;min-height:40px"><input type="checkbox" data-cmp="${o.id}" ${inC?'checked':''} style="width:20px;min-height:20px"> ${L('قارن','Compare')}</label>
    ${f?'':r.stale?`<button class="btn o s" data-confirm="${o.id}">${L('اطلب تأكيداً من المورد','Ask supplier to confirm')}</button>`:`<button class="btn p s" data-add="${o.id}">${L('أضف إلى الطلب','Add to order')}</button>`}</div>
    <div class="why1">${esc(why)}</div></article>`}).join('');
  side();
  },[L('لا توجد عروض الآن','No offers right now'),L('لم يحدّث أي مورد عروضه لهذا المنتج. جرّب لاحقاً أو اطلب عرض سعر.','No supplier has updated offers for this product. Try later or request a quote.')]);
}
function side(){
  const el=$('c-side'),os=S.cmp.map(OF).filter(Boolean);
  if(os.length<2){el.innerHTML=os.length?`<p class="note n-info" style="margin-top:0">${L('اختر عرضاً آخر على الأقل للمقارنة جنباً إلى جنب (حتى 3).','Pick at least one more offer to compare side by side (up to 3).')}</p>`:'';return}
  const rs=os.map(o=>({o,...evalO(o,S)}));
  const rowsDef=[[L('المورد','Supplier'),r=>esc(sup(r.o.sup))],[L('التشغيلة','Batch'),r=>`<span class="ltr">${esc(r.o.lot)}</span>`],[L('الإنتاج','Produced'),r=>fmtD(r.o.pd)],[L('الانتهاء','Expires'),r=>fmtD(r.o.ed)],[L('الصلاحية عند الوصول','Shelf on arrival'),r=>`<b>${dd(r.shelf)}</b>`],[L('السعر الاسمي','List price'),r=>sar(r.o.price)],[L('التوصيل','Delivery'),r=>L('مجاني','Free')],[L('المسلّم للكيلو','Delivered /kg'),r=>`<b>${sar(r.c.perKg)}</b>`],[L('الحد الأدنى','Minimum'),r=>kg(r.o.min)],[L('الدفع','Payment'),r=>esc(L(...PAY[r.o.pay]))],[L('آخر تحديث','Updated'),r=>ago(r.o.upd)],[L('شروطك','Your conditions'),r=>r.fails.length?tag('bad','✕ '+esc(r.fails[0])):tag('ok','✓')]];
  el.innerHTML=`<div class="card" style="margin-bottom:12px"><div style="display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap;align-items:center"><h3 style="margin:0">${L('مقارنة جنباً إلى جنب','Side by side')}</h3><button class="btn o s" data-cmpclear>${L('مسح','Clear')}</button></div>
  <div class="scroll"><table class="cmpt"><tbody>${rowsDef.map(([h,f])=>`<tr><th scope="row">${h}</th>${rs.map(r=>`<td>${f(r)}</td>`).join('')}</tr>`).join('')}</tbody></table></div></div>`;
}

/* ============ offer detail ============ */
function offer(){
  const o=OF(S.sel)||OF('a'),r=evalO(o,S),c=r.c,q=S.qty;
  const conf=[[SUPS[o.sup].ver==='ok',L('هوية المورد','Supplier identity'),SUPS[o.sup].ver==='ok'?L('تحقق داخلي من السجل التجاري','Internal check of commercial registration'):L('المستندات قيد المراجعة','Documents under review')],
  [o.label==='ok',L('صورة الملصق','Label photo'),o.label==='ok'?L('مرفوعة ومطابقة لرقم التشغيلة (مراجعة بشرية)','Uploaded and matched to batch no. (human review)'):o.label==='review'?L('مرفوعة وبانتظار المراجعة','Uploaded, awaiting review'):L('لم تُرفع بعد','Not uploaded')],
  [!r.stale,L('الكمية والسعر','Quantity and price'),r.stale?L(`آخر تحديث ${ago(o.upd)}، يحتاج تأكيداً`,`Updated ${ago(o.upd)}, needs confirmation`):L(`محدثة ${ago(o.upd)}`,`Updated ${ago(o.upd)}`)],
  [false,L('تاريخ الوصول','Arrival date'),L('يؤكده المورد عند قبول الطلب','Confirmed by the supplier on acceptance')],
  [o.temp,L('سجل الحرارة أثناء النقل','Transport temperature log'),o.temp?L('يتوفر من المورد بعد الشحن','Available from supplier after dispatch'):L('غير متوفر لدى هذا المورد','Not available from this supplier')]];
  const lg=[[o.upd,L('تحديث الكمية والسعر','Quantity and price updated'),ACT.supplier],[o.upd+20,L('رفع صورة الملصق','Label photo uploaded'),ACT.supplier],[o.upd+26,L('مراجعة الملصق','Label reviewed'),ACT.ops],[o.upd+30,L('إنشاء التشغيلة','Batch created'),ACT.supplier]].filter((x,i)=>o.label!=='none'||(i!==1&&i!==2));
  $('o-body').innerHTML=`
  <div style="display:flex;flex-wrap:wrap;gap:8px 16px;align-items:center;justify-content:space-between">
  <h1 style="font-size:clamp(24px,3vw,36px);margin:0">${pn(o.prod)} ${sn(o.state)} · ${esc(sup(o.sup))}</h1>${freshTag(o)}</div>
  ${r.stale&&!o.q?`<div class="note n-warn"><b>${L(`بيانات هذا العرض أقدم من ${STALE_H} ساعة.`,`This offer's data is older than ${STALE_H} hours.`)}</b> ${L('أخفينا الحجز الفوري. اطلب تأكيداً من المورد للسعر والكمية قبل الطلب.','Instant reservation is hidden. Ask the supplier to confirm price and quantity first.')}</div>`:''}
  ${r.fails.length?`<div class="note n-bad"><b>${L('لا يحقق شروط طلبك:','Does not meet your conditions:')}</b> ${esc(r.fails.join(L('، ',', ')))}</div>`:''}
  <div class="dl" style="margin-top:16px">
  <div class="grid">
  <div class="card"><h2 style="font-size:20px">${L('الصلاحية عند الوصول','Shelf life on arrival')}</h2>
  <div class="ruler">${ruler(o,S.date,S.min)}</div>
  <p style="margin:0">${L(`إذا وصلت الشحنة ${fmtD(S.date)} يبقى <b>${dd(r.shelf)}</b> حتى تاريخ الانتهاء المطبوع (${fmtD(o.ed)}). الحساب: تاريخ الانتهاء ناقص يوم الوصول المتوقع. لو تأخر التسليم يوماً ينقص يوماً.`,`If the shipment arrives ${fmtD(S.date)}, <b>${dd(r.shelf)}</b> remain until the printed expiry (${fmtD(o.ed)}). Calculation: expiry date minus expected arrival day. Each day of delay removes a day.`)}</p></div>
  <div class="card"><h2 style="font-size:20px">${L('بيانات التشغيلة','Batch data')}</h2>
  <dl class="kv">
  <div><dt>${L('رقم التشغيلة (كما في الملصق)','Batch no. (as on label)')}</dt><dd class="ltr">${esc(o.lot)}</dd></div>
  <div><dt>${L('GTIN / معرّف المنتج','GTIN / product ID')}</dt><dd>${o.gtin?esc(o.gtin):L('غير متوفر','Not available')}</dd></div>
  <div><dt>${L('تاريخ الإنتاج','Production date')}</dt><dd>${fmtD(o.pd)}</dd></div>
  <div><dt>${L('تاريخ الانتهاء','Expiry date')}</dt><dd>${fmtD(o.ed)}</dd></div>
  <div><dt>${L('العبوة','Pack')}</dt><dd>${esc(L(...o.pack))}</dd></div>
  <div><dt>${L('سعر العبوة','Pack price')}</dt><dd class="num">${sar(o.price*o.packKg)}</dd></div>
  <div><dt>${L('المتاح الآن','Available now')}</dt><dd class="num">${kg(avail(o))}</dd></div>
  <div><dt>${L('محجوز','Reserved')}</dt><dd class="num">${kg(o.res)}</dd></div>
  <div><dt>${L('الحد الأدنى','Minimum')}</dt><dd class="num">${kg(o.min)}</dd></div>
  <div><dt>${L('أقرب تسليم','Earliest delivery')}</dt><dd>${fmtD(addD(o.lead))}</dd></div>
  <div><dt>${L('الدفع','Payment')}</dt><dd>${esc(L(...PAY[o.pay]))}</dd></div>
  <div><dt>${L('يوصّل إلى','Delivers to')}</dt><dd>${o.cities.map(city).join(L('، ',', '))}</dd></div>
  </dl></div>
  <div class="card"><h2 style="font-size:20px">${L('ما هو مؤكد وما يحتاج تأكيداً','What is confirmed and what is not')}</h2>
  <ul class="chk">${conf.map(([k,t,d])=>`<li>${k?tag('ok',L('✓ مؤكد','✓ Confirmed')):tag('warn',L('! يحتاج تأكيداً','! Needs confirmation'))}<span><b>${t}:</b> ${esc(d)}</span></li>`).join('')}</ul>
  <p style="font-size:13px;color:var(--mute);margin:10px 0 0">${L('«مؤكد» يعني أن الدليل رُفع وروجع داخلياً، ولا يعني ضمان سلامة الغذاء. عتبات الحرارة تحتاج اعتماد مختص.','"Confirmed" means evidence was uploaded and reviewed internally. It does not guarantee food safety. Temperature thresholds need specialist approval.')}</p></div>
  <div class="card"><h2 style="font-size:20px">${L('سجل التحديث','Update log')}</h2><div class="scroll"><table class="stack"><thead><tr><th>${L('متى','When')}</th><th>${L('ماذا','What')}</th><th>${L('بواسطة','By')}</th></tr></thead><tbody>${lg.map(l=>`<tr><td data-l="${L('متى','When')}">${ago(l[0])}</td><td data-l="${L('ماذا','What')}">${l[1]}</td><td data-l="${L('بواسطة','By')}">${L(...l[2])}</td></tr>`).join('')}</tbody></table></div></div>
  </div>
  <div class="grid sticky-sum" style="align-content:start">
  <div class="card"><h2 style="font-size:20px">${L('التكلفة المسلّمة لـ','Delivered cost for')} <span class="num">${kg(q)}</span></h2>
  <table><tbody>
  <tr><td>${L('المنتج','Product')} (${money(o.price)} × ${q})</td><td class="r num">${sar(c.goods)}</td></tr>
  <tr><td>${L('التوصيل إلى','Delivery to')} ${city(S.city)}</td><td class="r"><b style="color:var(--green)">${L('مجاني','Free')}</b></td></tr>
  <tr><td><span class="guess">${L('رسوم المنصة 2%','Platform fee 2%')}</span></td><td class="r num">${sar(c.fee)}</td></tr>
  <tr><td>${L('ضريبة القيمة المضافة 15%','VAT 15%')}</td><td class="r num">${sar(c.vat)}</td></tr>
  <tr class="tot"><td>${L('الإجمالي','Total')}</td><td class="r num">${sar(c.total)}</td></tr>
  <tr><td><b>${L('للكيلو مسلّماً','Per kg delivered')}</b></td><td class="r num"><b>${sar(c.perKg)}</b></td></tr>
  </tbody></table>
  <div style="display:flex;flex-direction:column;gap:8px;margin-top:14px">
  ${r.fails.length?'':r.stale?`<button class="btn p" data-confirm="${o.id}">${L('اطلب تأكيداً من المورد','Ask supplier to confirm')}</button>`:`<button class="btn p" data-add="${o.id}">${L('أضف إلى الطلب','Add to order')}</button>`}
  <a class="btn o" href="#compare">${L('قارن بعروض أخرى','Compare with other offers')}</a></div>
  <p style="font-size:13px;color:var(--mute);margin:10px 0 0">${L('لا يوجد دفع في هذا النموذج.','No payment in this prototype.')}</p></div>
  <div class="card"><h3>${L('المنتج','Product')}</h3><div class="art" style="aspect-ratio:16/9">${productArt(o.prod,o.state)}</div><h3 style="margin-top:14px">${L('صورة الملصق','Label photo')}</h3>${o.label!=='none'?`<div class="art">${labelArt(o)}</div><p class="art-cap">${L('* قيم الحرارة على الملصق التوضيحي ليست نظامية.','* Temperatures on the illustrative label are not legal values.')}</p>`:`<div class="ph">${L('لم يرفع المورد صورة الملصق','The supplier has not uploaded the label')}</div>`}</div></div>
  </div></div>`;
}

/* ============ cart ============ */
function cart(){
  const el=$('cart-body'),c0=S.cart;
  $('cartn').textContent=c0?'(1)':'';
  if(!c0){el.innerHTML=emptyBox(L('لا يوجد عرض في طلبك','Your order is empty'),L('اختر عرضاً من المقارنة ثم «أضف إلى الطلب».','Pick an offer from the comparison, then "Add to order".'))+`<p style="text-align:center;margin-top:12px"><a class="btn p" href="#compare">${L('قارن العروض','Compare offers')}</a></p>`;return}
  const o=OF(c0.id),s={...S,qty:c0.qty,date:c0.date},r=evalO(o,s),c=r.c;
  const qErr=c0.qty>avail(o)?L(`كمية غير كافية: المتاح ${kg(avail(o))} فقط.`,`Insufficient quantity: only ${kg(avail(o))} available.`):c0.qty<o.min?L(`أقل من الحد الأدنى للمورد (${kg(o.min)}).`,`Below the supplier minimum (${kg(o.min)}).`):!(c0.qty>0)?L('أدخل كمية صحيحة.','Enter a valid quantity.'):'';
  const dErr=c0.date<addD(o.lead)?L(`أقرب تسليم لهذا المورد ${fmtD(addD(o.lead))}.`,`Earliest delivery for this supplier is ${fmtD(addD(o.lead))}.`):'';
  const blocked=qErr||dErr||r.stale||o.q;
  el.innerHTML=`<div class="dl">
  <form class="card" id="cartf" novalidate>
  <div style="display:flex;flex-wrap:wrap;gap:8px;justify-content:space-between;align-items:center"><h2 style="font-size:20px;margin:0">${pn(o.prod)} ${sn(o.state)} · ${esc(sup(o.sup))}</h2>${freshTag(o)}</div>
  <p class="meta" style="margin:6px 0 14px">${L('تشغيلة','Batch')} <span class="ltr">${esc(o.lot)}</span> · ${L('انتهاء','expires')} ${fmtD(o.ed)} · ${esc(L(...o.pack))}</p>
  <div class="grid" style="grid-template-columns:repeat(auto-fit,minmax(12em,1fr))">
  <div><label for="ct-qty">${L('الكمية (كجم)','Quantity (kg)')}</label><input id="ct-qty" type="number" min="1" value="${c0.qty}" aria-invalid="${qErr?'true':'false'}" aria-describedby="ct-qe"><div class="ferr" id="ct-qe" role="alert">${qErr}</div></div>
  <div><label for="ct-date">${L('يوم التسليم','Delivery day')}</label><input id="ct-date" type="date" value="${iso(c0.date)}" min="${iso(addD(1))}" aria-invalid="${dErr?'true':'false'}" aria-describedby="ct-de"><div class="ferr" id="ct-de" role="alert">${dErr}</div></div>
  <div><label for="ct-win">${L('نافذة التسليم','Delivery window')}</label><select id="ct-win">${[['6–9 ص','6–9 am'],['9–12 ظ','9–12 noon'],['2–5 م','2–5 pm']].map((w,i)=>`<option value="${i}" ${c0.win==i?'selected':''}>${L(...w)}</option>`).join('')}</select></div>
  </div>
  <div class="card" style="margin-top:14px;background:var(--bg)">
  <label style="display:flex;gap:10px;align-items:flex-start;font-weight:500"><input type="checkbox" id="ct-cond" ${c0.cond?'checked':''} style="width:22px;min-height:22px;flex:none;margin-top:2px"> <span>${L(`شرط القبول: أرفض الاستلام إذا كانت الصلاحية المتبقية عند الوصول أقل من <b>${dd(S.min)}</b>، أو كان رقم التشغيلة على الملصق مختلفاً.`,`Acceptance condition: I will refuse delivery if the remaining shelf life on arrival is below <b>${dd(S.min)}</b>, or the label batch number differs.`)}</span></label>
  </div>
  <div class="ruler">${ruler(o,c0.date,S.min)}</div>
  ${r.stale?`<div class="note n-warn">${L('بيانات العرض قديمة. اطلب تأكيداً من المورد قبل الحجز.','Offer data is stale. Ask the supplier to confirm before reserving.')}</div>`:''}
  <div style="display:flex;flex-wrap:wrap;gap:8px;margin-top:8px">
  <button class="btn p" type="submit" ${blocked?'disabled':''}>${L('احجز مؤقتاً وأرسل للمورد','Hold and send to supplier')}</button>
  <button class="btn o" type="button" data-cartclear>${L('إزالة','Remove')}</button></div>
  <p style="font-size:13px;color:var(--mute);margin:10px 0 0">${L(`الحجز يحجز الكمية لمدة <span class="guess">${HOLD_H} ساعات</span> بانتظار قبول المورد، ثم تُعاد تلقائياً إن لم يرد. لا يُنفذ أي دفع.`,`The hold reserves the quantity for <span class="guess">${HOLD_H} hours</span> pending supplier acceptance, then releases automatically. No payment is taken.`)}</p>
  </form>
  <div class="card sticky-sum"><h3>${L('ملخص الرسوم','Fee summary')}</h3>
  <table><tbody>
  <tr><td>${L('المنتج','Product')}</td><td class="r num">${sar(c.goods)}</td></tr>
  <tr><td>${L('التوصيل','Delivery')}</td><td class="r"><b style="color:var(--green)">${L('مجاني','Free')}</b></td></tr>
  <tr><td><span class="guess">${L('رسوم المنصة 2%','Platform fee 2%')}</span></td><td class="r num">${sar(c.fee)}</td></tr>
  <tr><td>${L('الضريبة 15%','VAT 15%')}</td><td class="r num">${sar(c.vat)}</td></tr>
  <tr class="tot"><td>${L('الإجمالي المتوقع','Expected total')}</td><td class="r num">${sar(c.total)}</td></tr>
  <tr><td>${L('للكيلو مسلّماً','Per kg delivered')}</td><td class="r num">${sar(c.perKg)}</td></tr>
  </tbody></table>
  <p style="font-size:14px;margin:12px 0 0"><b>${L('الدفع:','Payment:')}</b> ${esc(L(...PAY[o.pay]))}</p></div>
  </div>`;
}

/* ============ orders ============ */
const STEPS=[['حجز مؤقت','Hold'],['قبول المورد','Supplier accepts'],['شُحن','Shipped'],['سُلّم','Delivered'],['الاستلام','Receipt']];
const SIDX={hold:0,accepted:1,adjusted:0,shipped:2,delivered:3,received:4,partial:4,disputed:4,rejected:1,expired:0};
const STXT={hold:['بانتظار قبول المورد','Awaiting supplier'],adjusted:['المورد اقترح تعديلاً','Supplier proposed a change'],accepted:['قبِل المورد','Accepted'],shipped:['في الطريق','On the way'],delivered:['سُلّم · بانتظار تأكيد الاستلام','Delivered · confirm receipt'],received:['استُلم كاملاً','Received in full'],partial:['قبول جزئي · قيد المراجعة','Partial acceptance · in review'],disputed:['اعتراض · التشغيلة معزولة','Disputed · batch quarantined'],rejected:['رفض المورد · أُعيدت الكمية','Rejected · quantity released'],expired:['انتهت المهلة · أُعيدت الكمية','Hold expired · quantity released']};
const STK={hold:'warn',adjusted:'warn',accepted:'ok',shipped:'n',delivered:'warn',received:'ok',partial:'warn',disputed:'bad',rejected:'bad',expired:'bad'};
function tl(o){const i=SIDX[o.status],bad=['rejected','expired','disputed'].includes(o.status);
  return `<ol class="tl">${STEPS.map((s,k)=>`<li class="${k<i||(k===i&&['received'].includes(o.status))?'done':k===i?(bad?'bad':'cur'):''}">${L(...s)}</li>`).join('')}</ol>`}
const REASONS=[['حرارة غير مقبولة عند الاستلام','Unacceptable temperature on receipt'],['صلاحية أقل من المتفق','Shelf life below agreed'],['رقم التشغيلة لا يطابق الملصق','Batch no. does not match label'],['تلف العبوة','Damaged packaging'],['كمية ناقصة','Short quantity'],['أخرى','Other']];
function orders(){
  const el=$('orders-body'),mine=S.orders.filter(o=>o.buyer==='me').slice().reverse();
  if(!mine.length){el.innerHTML=emptyBox(L('لا توجد طلبات','No orders yet'),L('طلباتك تظهر هنا بعد أول حجز.','Your orders appear here after your first hold.'));return}
  el.innerHTML=mine.map(od=>{const o=OF(od.oid),c=cost(o,od.qty),rx=S.rx===od.no;
    let act='';
    if(od.status==='hold')act=`<div class="note n-warn">${L(`محجوز حتى ${fmtT(new Date(od.until))}. الطلب ليس نهائياً قبل قبول المورد.`,`Held until ${fmtT(new Date(od.until))}. Not final until the supplier accepts.`)}<div style="display:flex;flex-wrap:wrap;gap:8px;margin-top:8px"><a class="btn o s" href="#supplier-dash" data-as="${o.sup}">${L('جرّب الرد من واجهة المورد','Respond from the supplier view')}</a><button class="btn o s" data-sim="${od.no}|accepted">${L('محاكاة: قبول','Simulate: accept')}</button><button class="btn o s" data-sim="${od.no}|rejected">${L('محاكاة: رفض','Simulate: reject')}</button><button class="btn o s" data-sim="${od.no}|expired">${L('محاكاة: انتهاء المهلة','Simulate: expiry')}</button></div></div>`;
    if(od.status==='adjusted')act=`<div class="note n-warn">${L(`اقترح المورد ${kg(od.adj)} بدلاً من ${kg(od.qty)}.`,`The supplier proposed ${kg(od.adj)} instead of ${kg(od.qty)}.`)}<div style="display:flex;gap:8px;margin-top:8px;flex-wrap:wrap"><button class="btn p s" data-adjok="${od.no}">${L('قبول التعديل','Accept change')}</button><button class="btn o s" data-sim="${od.no}|rejected">${L('رفض وإلغاء','Decline and cancel')}</button></div></div>`;
    if(od.status==='shipped')act=`<div style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn o s" data-sim="${od.no}|delivered">${L('محاكاة: وصلت الشحنة','Simulate: delivered')}</button></div>`;
    if(od.status==='delivered'&&!rx)act=`<div class="note n-info"><b>${L('سجّل الاستلام.','Record receipt.')}</b> ${L('افحص الحرارة والملصق ورقم التشغيلة قبل القبول.','Check temperature, label and batch number before accepting.')}<div style="display:flex;flex-wrap:wrap;gap:8px;margin-top:8px"><button class="btn g s" data-recv="${od.no}">${L('قبول كامل','Accept in full')}</button><button class="btn o s" data-rx="${od.no}|partial">${L('قبول جزئي','Partial acceptance')}</button><button class="btn o s" data-rx="${od.no}|disputed" style="color:var(--red)">${L('اعتراض','Dispute')}</button></div></div>`;
    if(rx)act=rxForm(od);
    if(od.status==='disputed'||od.status==='partial'){const cp=S.complaints.find(x=>x.order===od.no);act=cp?`<div class="note n-bad">${L(`اعتراض ${cp.id}: ${esc(L(...cp.reason))} · ${kg(cp.qty)} متأثرة${cp.temp!==''?` · ${cp.temp}°C`:''}. التشغيلة معزولة حتى يراجعها فريق التشغيل.`,`Dispute ${cp.id}: ${esc(L(...cp.reason))} · ${kg(cp.qty)} affected${cp.temp!==''?` · ${cp.temp}°C`:''}. Batch quarantined until operations review.`)}</div>`:''}
    return `<article class="card" style="margin-bottom:14px"><div style="display:flex;flex-wrap:wrap;gap:8px 14px;justify-content:space-between;align-items:center"><h2 style="font-size:19px;margin:0"><span class="ltr">${od.no}</span> · ${pn(o.prod)} ${sn(o.state)} · ${kg(od.qty)}</h2>${tag(STK[od.status],L(...STXT[od.status]))}</div>
    <p class="meta" style="margin:4px 0 0">${esc(sup(o.sup))} · ${L('تشغيلة','batch')} <span class="ltr">${esc(o.lot)}</span> · ${L('التسليم','delivery')} ${fmtD(od.date)} · ${L('الإجمالي','total')} <span class="num">${sar(c.total)}</span></p>
    ${tl(od)}${act}</article>`}).join('');
}
function rxForm(od){const mode=od.rxMode,o=OF(od.oid);
  return `<form class="card" id="rxf" data-no="${od.no}" novalidate style="background:var(--bg)"><h3>${mode==='partial'?L('قبول جزئي','Partial acceptance'):L('اعتراض على الشحنة','Dispute this shipment')}</h3>
  <div class="grid" style="grid-template-columns:repeat(auto-fit,minmax(13em,1fr))">
  ${mode==='partial'?`<div><label for="rx-acc">${L('الكمية المقبولة (كجم)','Accepted quantity (kg)')}</label><input id="rx-acc" type="number" min="0" max="${od.qty}" value="${Math.round(od.qty*.8)}" aria-describedby="rx-acce"><div class="ferr" id="rx-acce" role="alert"></div></div>`:`<div><label for="rx-qty">${L('الكمية المتأثرة (كجم)','Affected quantity (kg)')}</label><input id="rx-qty" type="number" min="1" max="${od.qty}" value="${od.qty}" aria-describedby="rx-qtye"><div class="ferr" id="rx-qtye" role="alert"></div></div>`}
  <div><label for="rx-reason">${L('السبب','Reason')}</label><select id="rx-reason">${REASONS.map((r,i)=>`<option value="${i}">${L(...r)}</option>`).join('')}</select></div>
  <div><label for="rx-temp">${L('الحرارة عند الاستلام (°C)','Temperature on receipt (°C)')}</label><input id="rx-temp" type="number" step="0.1" inputmode="decimal" placeholder="${o.state==='frozen'?'-18.0':'3.5'}"></div>
  <div><label for="rx-time">${L('وقت الفحص','Inspection time')}</label><input id="rx-time" type="datetime-local" value="${iso(new Date())}T${String(new Date().getHours()).padStart(2,'0')}:${String(new Date().getMinutes()).padStart(2,'0')}"></div>
  <div><label for="rx-photo">${L('صور (الملصق والعبوة)','Photos (label and pack)')}</label><input id="rx-photo" type="file" accept="image/*" multiple style="padding:8px"></div>
  <div><label for="rx-note">${L('ملاحظات','Notes')}</label><input id="rx-note" maxlength="300"></div>
  </div>
  <div class="ph" id="rx-ph" style="aspect-ratio:auto;min-height:60px;margin-top:12px">${L('لم تُرفق صور بعد. الصور تبقى في جهازك في هذا النموذج.','No photos yet. Photos stay on your device in this prototype.')}</div>
  <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:12px"><button class="btn p" type="submit">${L('إرسال وعزل التشغيلة','Submit and quarantine batch')}</button><button class="btn o" type="button" data-rxcancel>${L('إلغاء','Cancel')}</button></div>
  <p style="font-size:13px;color:var(--mute);margin:8px 0 0">${L('سياسة الإرجاع والائتمان تحكمها العقود ولم تُحسم بعد.','Return and credit policy is governed by contract and not yet decided.')}</p></form>`}

/* ============ supplier dashboard ============ */
function supDash(){
  const el=$('sd-body');
  $('as-sup').innerHTML=Object.keys(SUPS).map(k=>`<option value="${k}" ${k===S.me?'selected':''}>${esc(sup(k))}</option>`).join('');
  gate(el,()=>{
  const mine=OFFERS.filter(o=>o.sup===S.me),inc=S.orders.filter(od=>OF(od.oid).sup===S.me&&['hold','accepted','shipped'].includes(od.status));
  const stale=mine.filter(o=>o.upd>STALE_H),noLab=mine.filter(o=>o.label==='none'),near=mine.filter(o=>diffD(T0,o.ed)<=3),qd=mine.filter(o=>o.q),docs=SUPS[S.me].docs.filter(d=>d[1]<=30);
  const alerts=[...stale.map(o=>['warn',L(`التشغيلة ${o.lot} لم تُحدّث منذ ${ago(o.upd).replace('قبل ','')}. أُخفي الحجز الفوري عنها.`,`Batch ${o.lot} not updated for ${ago(o.upd).replace(' ago','')}. Instant reservation hidden.`)]),
   ...noLab.map(o=>['warn',L(`التشغيلة ${o.lot} بلا صورة ملصق.`,`Batch ${o.lot} has no label photo.`)]),
   ...near.map(o=>['warn',L(`التشغيلة ${o.lot} تنتهي خلال ${dd(diffD(T0,o.ed))}.`,`Batch ${o.lot} expires in ${dd(diffD(T0,o.ed))}.`)]),
   ...qd.map(o=>['bad',L(`التشغيلة ${o.lot} معزولة بسبب اعتراض. لا تظهر للبيع.`,`Batch ${o.lot} is quarantined after a dispute and hidden from sale.`)]),
   ...docs.map(d=>[d[1]<0?'bad':'warn',L(`${d[0][0]} ${d[1]<0?'منتهٍ منذ '+dd(-d[1]):'ينتهي خلال '+dd(d[1])}.`,`${d[0][1]} ${d[1]<0?'expired '+dd(-d[1])+' ago':'expires in '+dd(d[1])}.`)])];
  if(!mine.length){el.innerHTML=emptyBox(L('لا توجد تشغيلات','No batches yet'),L('ارفع ملف CSV أو أضف تشغيلة يدوياً لتظهر للمطاعم.','Upload a CSV or add a batch manually to appear to restaurants.'));return}
  const ed=S.edit&&OF(S.edit);
  el.innerHTML=`<div class="kpis">
  <div class="kpi"><b>${mine.length}</b><span>${L('تشغيلات منشورة','Listed batches')}</span></div>
  <div class="kpi ${stale.length?'w':''}"><b>${stale.length}</b><span>${L('تحتاج تحديثاً','Need an update')}</span></div>
  <div class="kpi ${inc.filter(x=>x.status==='hold').length?'w':''}"><b>${inc.filter(x=>x.status==='hold').length}</b><span>${L('طلبات بانتظار ردك','Orders awaiting you')}</span></div>
  <div class="kpi ${alerts.length?'r':''}"><b>${alerts.length}</b><span>${L('تنبيهات','Alerts')}</span></div></div>
  <div class="sec"><h2 style="font-size:21px">${L('الطلبات الواردة','Incoming orders')}</h2>
  ${inc.length?inc.map(od=>{const o=OF(od.oid);return `<div class="card" style="margin-bottom:10px;display:flex;flex-wrap:wrap;gap:10px 16px;align-items:center;justify-content:space-between">
  <div><b class="ltr">${od.no}</b> · ${esc(L(...BUY[od.buyer]))}<div class="meta">${pn(o.prod)} ${sn(o.state)} · ${kg(od.qty)} · ${L('تشغيلة','batch')} <span class="ltr">${esc(o.lot)}</span> · ${L('التسليم','delivery')} ${fmtD(od.date)}${od.status==='hold'?' · '+L(`ينتهي الحجز ${fmtT(new Date(od.until))}`,`hold ends ${fmtT(new Date(od.until))}`):''}</div></div>
  <div style="display:flex;flex-wrap:wrap;gap:8px;align-items:center">${tag(STK[od.status],L(...STXT[od.status]))}
  ${od.status==='hold'?`<button class="btn g s" data-sim="${od.no}|accepted">${L('قبول','Accept')}</button><span style="display:inline-flex;gap:4px;align-items:center"><input type="number" id="adj-${od.no}" value="${Math.round(od.qty*.7)}" min="1" style="width:6.5em;min-height:40px" aria-label="${L('كمية بديلة','Alternative quantity')}"><button class="btn o s" data-adj="${od.no}">${L('اقترح كمية','Propose qty')}</button></span><button class="btn o s" data-sim="${od.no}|rejected" style="color:var(--red)">${L('رفض','Reject')}</button>`:''}
  ${od.status==='accepted'?`<button class="btn o s" data-sim="${od.no}|shipped">${L('تأكيد الشحن','Confirm dispatch')}</button>`:''}
  ${od.status==='shipped'?`<button class="btn o s" data-sim="${od.no}|delivered">${L('تأكيد التسليم','Confirm delivery')}</button>`:''}</div></div>`}).join(''):`<p style="color:var(--mute)">${L('لا توجد طلبات واردة الآن.','No incoming orders right now.')}</p>`}</div>
  <div class="sec"><h2 style="font-size:21px">${L('التنبيهات','Alerts')}</h2>${alerts.length?`<ul class="chk">${alerts.map(([k,t])=>`<li>${tag(k,k==='bad'?'✕':'!')}<span>${esc(t)}</span></li>`).join('')}</ul>`:`<p style="color:var(--mute)">${L('لا توجد تنبيهات.','No alerts.')}</p>`}</div>
  <div class="sec"><div style="display:flex;flex-wrap:wrap;gap:8px;justify-content:space-between;align-items:center"><h2 style="font-size:21px;margin:0">${L('التشغيلات','Batches')}</h2><a class="btn o s" href="#supplier">${L('رفع ملف CSV','Upload CSV')}</a></div>
  ${ed?`<form class="card" id="editf" style="margin-top:12px;border-color:var(--navy)" novalidate><h3>${L('تحديث التشغيلة','Update batch')} <span class="ltr">${esc(ed.lot)}</span></h3><div class="grid" style="grid-template-columns:repeat(auto-fit,minmax(11em,1fr));align-items:end">
  <div><label for="ed-qty">${L('الكمية المتاحة (كجم)','Available (kg)')}</label><input id="ed-qty" type="number" min="0" value="${ed.qty}"></div>
  <div><label for="ed-price">${L('السعر للكيلو (ر.س)','Price per kg (SAR)')}</label><input id="ed-price" type="number" step="0.01" min="0" value="${ed.price}"></div>
  <div style="display:flex;gap:8px"><button class="btn p" type="submit">${L('حفظ','Save')}</button><button class="btn o" type="button" data-editx>${L('إلغاء','Cancel')}</button></div></div><div class="ferr" id="ed-e" role="alert"></div>
  <p style="font-size:13px;color:var(--mute);margin:6px 0 0">${L('لا يمكن تعديل رقم التشغيلة أو التواريخ بعد النشر. أنشئ تشغيلة جديدة إذا اختلف الملصق.','Batch number and dates cannot be edited after publishing. Create a new batch if the label differs.')}</p></form>`:''}
  <div class="scroll" style="margin-top:12px"><table class="stack"><thead><tr><th>${L('التشغيلة','Batch')}</th><th>${L('المنتج','Product')}</th><th>${L('الإنتاج / الانتهاء','Produced / expires')}</th><th class="r">${L('متاح / محجوز','Available / held')}</th><th class="r">${L('السعر','Price')}</th><th>${L('الحالة','Status')}</th><th>${L('الملصق','Label')}</th><th></th></tr></thead><tbody>
  ${mine.map(o=>`<tr><td data-l="${L('التشغيلة','Batch')}"><span class="ltr" style="white-space:nowrap">${esc(o.lot)}</span></td><td data-l="${L('المنتج','Product')}">${pn(o.prod)} ${sn(o.state)}</td><td data-l="${L('الإنتاج / الانتهاء','Produced / expires')}">${fmtD(o.pd)} · ${fmtD(o.ed)}</td><td data-l="${L('متاح / محجوز','Available / held')}" class="r num">${kg(avail(o))} / ${kg(o.res)}</td><td data-l="${L('السعر','Price')}" class="r num">${money(o.price)}</td><td data-l="${L('الحالة','Status')}">${freshTag(o)}</td>
  <td data-l="${L('الملصق','Label')}">${o.label==='ok'?tag('ok',L('✓ معتمد','✓ Approved')):o.label==='review'?tag('warn',L('بانتظار المراجعة','In review')):`<label class="btn o s" style="margin:0" for="lab-${o.id}">${L('رفع صورة','Upload photo')}</label><input type="file" id="lab-${o.id}" data-lab="${o.id}" accept="image/*" style="position:absolute;width:1px;height:1px;opacity:0">`}</td>
  <td><div style="display:flex;gap:6px;flex-wrap:wrap"><button class="btn o s" data-edit="${o.id}">${L('تحديث','Update')}</button><button class="btn o s" data-fresh="${o.id}" title="${L('تأكيد أن الكمية والسعر صحيحان الآن','Confirm quantity and price are correct now')}">${L('تأكيد الآن','Confirm now')}</button></div></td></tr>`).join('')}
  </tbody></table></div></div>`;
  },[L('لا توجد بيانات','No data'),L('لم نتمكن من العثور على تشغيلات لحسابك.','No batches found for your account.')]);
}

/* ============ supplier upload ============ */
const COLS=['sku','product','state','pack_kg','lot','production_date','expiry_date','qty_kg','price_per_kg','min_kg','city'];
$('tpl').textContent=COLS.join(',')+'\nWC-1000,whole,chilled,1.0,A-'+iso(T0).slice(2).replace(/-/g,'')+'-03,'+iso(addD(-1))+','+iso(addD(8))+',800,13.40,100,Jeddah';
const RULES=[['كل الأعمدة موجودة بالترتيب','All columns present in order'],['رقم التشغيلة غير فارغ','Batch number not empty'],['التاريخ بصيغة YYYY-MM-DD ولا نقدّر تاريخاً ناقصاً','Dates as YYYY-MM-DD; missing dates are never estimated'],['الانتهاء بعد الإنتاج وغير منتهٍ','Expiry after production and not past'],['الحالة chilled أو frozen','State is chilled or frozen'],['الكمية والسعر أرقام موجبة','Quantity and price are positive'],['الحد الأدنى لا يتجاوز الكمية','Minimum does not exceed quantity'],['لا تكرار لرقم التشغيلة في الملف','No duplicate batch numbers in the file']];
function sampleCSV(){const d=n=>iso(addD(n)),k=iso(T0).slice(2).replace(/-/g,'');return [COLS.join(','),
`WC-1000,whole,chilled,1.0,A-${k}-04,${d(-1)},${d(8)},800,13.40,100,Jeddah`,
`WC-1100,whole,chilled,1.1,,${d(-1)},${d(8)},500,13.10,100,Jeddah`,
`BR-2000,breast,chilled,2.0,A-BR-${k}-2,${d(-1)},${d(6)},300,24.80,40,Makkah`,
`WF-1000,whole,frozen,10,E-FZ-${k}-9,,${d(300)},5000,11.50,500,Jeddah`,
`WC-0900,whole,chilled,0.9,C-77-${k}-1,${d(2)},${d(-1)},600,12.20,50,Jeddah`,
`BR-5000,breast,fresh,5.0,B${k}-BR2,${d(-3)},${d(4)},200,22.90,300,Jeddah`,
`WC-1000,whole,chilled,1.0,A-${k}-04,${d(-1)},${d(8)},100,13.40,100,Jeddah`].join('\n')}
function validate(text){
  const lines=text.replace(/^﻿/,'').trim().split(/\r?\n/).filter(Boolean);
  if(!lines.length)return{err:L('الملف فارغ.','The file is empty.')};
  const head=lines[0].split(',').map(s=>s.trim().toLowerCase());
  if(head.join(',')!==COLS.join(','))return{err:L('أعمدة الملف لا تطابق القالب. انسخ القالب واستخدم نفس العناوين والترتيب.','Columns do not match the template. Copy the template and keep the same headers and order.')};
  if(lines.length>501)return{err:L('الحد الأقصى 500 صف في الملف الواحد.','Maximum 500 rows per file.')};
  const dre=/^\d{4}-\d{2}-\d{2}$/,seen={};
  return{rows:lines.slice(1).map((l,i)=>{const v=l.split(',').map(s=>s.trim()),r=Object.fromEntries(COLS.map((c,j)=>[c,v[j]??''])),e=[];
    if(!r.lot)e.push(L('رقم التشغيلة فارغ','Batch number empty'));else if(seen[r.lot])e.push(L(`مكرر مع السطر ${seen[r.lot]}`,`Duplicate of line ${seen[r.lot]}`));else seen[r.lot]=i+2;
    if(!r.production_date)e.push(L('تاريخ الإنتاج ناقص (لن نقدّره)','Production date missing (not estimated)'));else if(!dre.test(r.production_date))e.push(L('صيغة تاريخ الإنتاج','Production date format'));
    if(!r.expiry_date)e.push(L('تاريخ الانتهاء ناقص','Expiry date missing'));else if(!dre.test(r.expiry_date))e.push(L('صيغة تاريخ الانتهاء','Expiry date format'));
    if(dre.test(r.production_date)&&dre.test(r.expiry_date)&&r.expiry_date<=r.production_date)e.push(L('الانتهاء قبل الإنتاج','Expiry before production'));
    if(dre.test(r.expiry_date)&&r.expiry_date<iso(T0))e.push(L('منتهي الصلاحية','Already expired'));
    if(!['chilled','frozen'].includes(r.state))e.push(L(`الحالة «${r.state}» غير معروفة`,`Unknown state "${r.state}"`));
    if(!(+r.qty_kg>0))e.push(L('الكمية','Quantity'));if(!(+r.price_per_kg>0))e.push(L('السعر','Price'));
    if(+r.min_kg>+r.qty_kg)e.push(L('الحد الأدنى أكبر من الكمية','Minimum exceeds quantity'));
    return{n:i+2,r,e}})};
}
function showUpload(text,name){
  const out=$('s-out');out.innerHTML=`<div class="card" role="status">${L('جارٍ فحص','Checking')} ${esc(name)}…</div>`;
  setTimeout(()=>{const v=validate(text);
    if(v.err){out.innerHTML=`<div class="card note n-bad" role="alert"><b>${L('تعذّر قراءة الملف.','Could not read the file.')}</b> ${esc(v.err)}</div>`;return}
    const good=v.rows.filter(x=>!x.e.length).length,bad=v.rows.length-good;
    const pm={whole:L('كامل','whole'),breast:L('صدور','breast')},sm={chilled:L('مبرد','chilled'),frozen:L('مجمد','frozen')};
    out.innerHTML=`<div class="card"><div style="display:flex;flex-wrap:wrap;gap:8px;align-items:center;justify-content:space-between;margin-bottom:10px"><b class="ltr">${esc(name)}</b><span>${tag('ok',`✓ ${good} ${L('جاهزة للنشر','ready')}`)} ${tag('bad',`✕ ${bad} ${L('تحتاج إصلاح','need fixing')}`)}</span></div>
    <div class="scroll"><table class="stack"><thead><tr><th>${L('السطر','Line')}</th><th>${L('التشغيلة','Batch')}</th><th>${L('المنتج','Product')}</th><th>${L('الإنتاج','Produced')}</th><th>${L('الانتهاء','Expires')}</th><th class="r">${L('الكمية','Qty')}</th><th class="r">${L('السعر','Price')}</th><th>${L('النتيجة','Result')}</th></tr></thead><tbody>
    ${v.rows.map(x=>`<tr${x.e.length?' style="background:var(--redbg)"':''}><td data-l="${L('السطر','Line')}">${x.n}</td><td data-l="${L('التشغيلة','Batch')}"><span class="ltr" style="white-space:nowrap">${esc(x.r.lot||'—')}</span></td><td data-l="${L('المنتج','Product')}">${pm[x.r.product]||esc(x.r.product)} ${sm[x.r.state]||esc(x.r.state)}</td><td data-l="${L('الإنتاج','Produced')}" class="num">${esc(x.r.production_date||'—')}</td><td data-l="${L('الانتهاء','Expires')}" class="num">${esc(x.r.expiry_date||'—')}</td><td data-l="${L('الكمية','Qty')}" class="r num">${esc(x.r.qty_kg)}</td><td data-l="${L('السعر','Price')}" class="r num">${esc(x.r.price_per_kg)}</td><td data-l="${L('النتيجة','Result')}">${x.e.length?`<span class="tag t-bad" style="white-space:normal;border-radius:8px">✕ ${esc(x.e.join(L('، ',', ')))}</span>`:tag('ok',L('✓ سليم','✓ Valid'))}</td></tr>`).join('')}
    </tbody></table></div>
    <div style="display:flex;flex-wrap:wrap;gap:8px;margin-top:12px"><button class="btn g" id="pub" ${good?'':'disabled'}>${L(`انشر ${good} صفوف سليمة (محاكاة)`,`Publish ${good} valid rows (demo)`)}</button><button class="btn o" id="clr">${L('إلغاء','Cancel')}</button></div>
    <p style="font-size:13px;color:var(--mute);margin:8px 0 0">${L('الصفوف المرفوضة لا تُنشر ولا تُخفى بصمت. تبقى هنا حتى تصلحها وتعيد الرفع. التشغيلات المنشورة تنتظر مراجعة الملصق قبل شارة «مؤكد».','Rejected rows are not published or silently dropped. They stay here until you fix and re-upload. Published batches await label review before showing "confirmed".')}</p></div>`;
  },S.sim==='slow'?1600:500);
}
function supplier(){
  $('rules').innerHTML=RULES.map(r=>`<li>${tag('n','✓')}<span>${L(...r)}</span></li>`).join('');
  if(S.sim==='fail'){$('s-out').innerHTML=failBox();return}
  if(!S.upTried){S.upTried=true;showUpload(sampleCSV(),'batches-sample.csv')}
}

/* ============ operations ============ */
function ops(){
  const el=$('ops-body');
  gate(el,()=>{
  const staleO=OFFERS.filter(o=>o.upd>STALE_H&&!o.hidden),holds=S.orders.filter(o=>o.status==='hold'),cps=S.complaints,labs=OFFERS.filter(o=>o.label==='review'),apps=S.apps.filter(a=>a.status==='new');
  const docs=Object.entries(SUPS).flatMap(([k,s])=>s.docs.map(d=>({k,d}))).filter(x=>x.d[1]<=30).sort((a,b)=>a.d[1]-b.d[1]);
  const temps=S.orders.flatMap(od=>od.temps.map(t=>({od,o:OF(od.oid),v:t[0],at:t[1]})));
  const over=t=>t.v>S.thr[t.o.state];
  const tabs=[['sup',L('اعتماد الموردين','Supplier approval'),apps.length],['lab',L('الملصقات والتشغيلات','Labels and batches'),labs.length],['stale',L('عروض قديمة','Stale offers'),staleO.length],['hold',L('الحجوزات','Holds'),holds.length],['cmp',L('الاعتراضات','Disputes'),cps.filter(c=>c.status==='quarantine').length],['docs',L('مستندات','Documents'),docs.length],['temp',L('الحرارة','Temperature'),temps.filter(over).length],['audit',L('سجل التدقيق','Audit log'),0]];
  const T=S.opsTab;let body='';
  if(T==='sup')body=apps.length?apps.map(a=>`<div class="card" style="margin-bottom:10px"><div style="display:flex;flex-wrap:wrap;gap:8px;justify-content:space-between;align-items:center"><b>${esc(L(...a.n))} · ${city(a.city)}</b><span class="ltr meta">${a.id}</span></div><ul class="chk" style="margin:10px 0">${a.docs.map(d=>`<li>${d[1]?tag('ok',L('✓ مرفوع','✓ Uploaded')):tag('warn',L('! ناقص','! Missing'))}<span>${d[0]}</span></li>`).join('')}</ul><div style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn g s" data-app="${a.id}|approved" ${a.docs.every(d=>d[1])?'':'disabled'}>${L('اعتماد','Approve')}</button><button class="btn o s" data-app="${a.id}|docs">${L('طلب المستندات الناقصة','Request missing documents')}</button><button class="btn o s" data-app="${a.id}|rejected" style="color:var(--red)">${L('رفض','Reject')}</button></div>${a.docs.every(d=>d[1])?'':`<p class="meta" style="margin:6px 0 0">${L('الاعتماد معطل حتى تكتمل المستندات. قائمة المستندات المطلوبة تُحدد مع مختص.','Approval disabled until documents are complete. The required list is set with a specialist.')}</p>`}</div>`).join(''):emptyBox(L('لا طلبات انضمام جديدة','No new applications'),'');
  if(T==='lab')body=labs.length?labs.map(o=>`<div class="card" style="margin-bottom:10px;display:grid;grid-template-columns:minmax(0,1fr) minmax(0,2fr);gap:14px"><div class="art">${labelArt(o)}</div><div><b>${esc(sup(o.sup))}</b><p class="meta">${pn(o.prod)} ${sn(o.state)} · ${L('التشغيلة المُدخلة','entered batch')} <span class="ltr">${esc(o.lot)}</span> · ${L('انتهاء','expires')} ${fmtD(o.ed)}</p><p style="font-size:14px">${L('طابق رقم التشغيلة وتاريخ الانتهاء ونوع التاريخ في الصورة مع البيانات المُدخلة.','Match the batch number, expiry date and date type in the photo against the entered data.')}</p><div style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn g s" data-labok="${o.id}">${L('مطابق','Matches')}</button><button class="btn o s" data-labno="${o.id}" style="color:var(--red)">${L('غير مطابق: إخفاء وإبلاغ المورد','Mismatch: hide and notify')}</button></div></div></div>`).join(''):emptyBox(L('لا ملصقات بانتظار المراجعة','No labels awaiting review'),'');
  if(T==='stale')body=staleO.length?`<div class="scroll"><table class="stack"><thead><tr><th>${L('المورد','Supplier')}</th><th>${L('التشغيلة','Batch')}</th><th>${L('آخر تحديث','Updated')}</th><th>${L('الإجراء الحالي','Current treatment')}</th><th></th></tr></thead><tbody>${staleO.map(o=>`<tr><td data-l="${L('المورد','Supplier')}">${esc(sup(o.sup))}</td><td data-l="${L('التشغيلة','Batch')}"><span class="ltr">${esc(o.lot)}</span></td><td data-l="${L('آخر تحديث','Updated')}">${ago(o.upd)}</td><td data-l="${L('الإجراء الحالي','Current treatment')}">${L('الحجز الفوري مخفي، طلب تأكيد فقط','Instant hold hidden, confirmation only')}</td><td><div style="display:flex;gap:6px;flex-wrap:wrap"><button class="btn o s" data-nudge="${o.id}">${L('تذكير المورد','Remind supplier')}</button><button class="btn o s" data-hide="${o.id}">${L('إخفاء من البيع','Hide from sale')}</button></div></td></tr>`).join('')}</tbody></table></div>`:emptyBox(L('لا عروض قديمة','No stale offers'),'');
  if(T==='hold')body=holds.length?holds.map(od=>{const o=OF(od.oid),m=Math.max(0,Math.round((od.until-Date.now())/6e4));return `<div class="card" style="margin-bottom:10px;display:flex;flex-wrap:wrap;gap:10px;justify-content:space-between;align-items:center"><div><b class="ltr">${od.no}</b> · ${esc(L(...BUY[od.buyer]))} ← ${esc(sup(o.sup))}<div class="meta">${kg(od.qty)} · <span class="ltr">${esc(o.lot)}</span> · ${L(`متبقٍ ${m} دقيقة على المهلة`,`${m} min left on hold`)}</div></div><button class="btn o s" data-sim="${od.no}|expired">${L('إنهاء المهلة وإعادة الكمية','Expire and release')}</button></div>`}).join(''):emptyBox(L('لا حجوزات معلقة','No pending holds'),L('عند كل حجز تُخصم الكمية من المتاح وتُعاد عند الرفض أو انتهاء المهلة.','Each hold deducts from available stock and is released on rejection or expiry.'));
  if(T==='cmp')body=cps.length?cps.map(c=>{const o=OF(c.oid);return `<div class="card" style="margin-bottom:10px"><div style="display:flex;flex-wrap:wrap;gap:8px;justify-content:space-between;align-items:center"><b><span class="ltr">${c.id}</span> · ${esc(L(...c.reason))}</b>${c.status==='quarantine'?tag('bad',L('⛔ التشغيلة معزولة','⛔ Batch quarantined')):tag('ok',L('✓ مغلق','✓ Closed'))+' '+esc(c.res||'')}</div>
  <p class="meta" style="margin:6px 0">${esc(L(...BUY[c.buyer]))} · ${L('طلب','order')} <span class="ltr">${c.order}</span> · ${esc(sup(o.sup))} · ${L('تشغيلة','batch')} <span class="ltr">${esc(o.lot)}</span> · ${kg(c.qty)} ${L('متأثرة','affected')} · ${c.temp!==''?c.temp+'°C':L('لا قراءة حرارة','no temperature reading')} · ${fmtD(c.at)} ${fmtT(c.at)}${c.note?' · '+esc(c.note):''}</p>
  ${c.status==='quarantine'?`<div style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn o s" data-cres="${c.id}|${L('طُلب رد المورد','Supplier response requested')}">${L('طلب رد المورد','Request supplier response')}</button><button class="btn o s" data-cres="${c.id}|${L('أُغلق بائتمان','Closed with credit')}">${L('إغلاق: ائتمان','Close: credit')}</button><button class="btn o s" data-cres="${c.id}|${L('أُغلق بإرجاع','Closed with return')}">${L('إغلاق: إرجاع','Close: return')}</button><button class="btn o s" data-unq="${c.id}">${L('رفع العزل عن التشغيلة','Release quarantine')}</button></div><p class="meta" style="margin:6px 0 0">${L('عند مؤشر خطر على السلامة: أوقف البيع، حدد المطاعم المتأثرة، وأخطر الجهات المختصة وفق الإجراء المعتمد.','On a safety risk: stop sale, identify affected restaurants, and notify authorities per the approved procedure.')}</p>`:''}</div>`}).join(''):emptyBox(L('لا اعتراضات','No disputes'),'');
  if(T==='docs')body=`<div class="scroll"><table class="stack"><thead><tr><th>${L('المورد','Supplier')}</th><th>${L('المستند','Document')}</th><th>${L('الحالة','Status')}</th><th></th></tr></thead><tbody>${docs.map(x=>`<tr><td data-l="${L('المورد','Supplier')}">${esc(sup(x.k))}</td><td data-l="${L('المستند','Document')}">${esc(L(...x.d[0]))}</td><td data-l="${L('الحالة','Status')}">${x.d[1]<0?tag('bad',L(`✕ منتهٍ منذ ${dd(-x.d[1])}`,`✕ Expired ${dd(-x.d[1])} ago`)):tag('warn',L(`! ينتهي خلال ${dd(x.d[1])}`,`! Expires in ${dd(x.d[1])}`))}</td><td><button class="btn o s" data-docreq="${x.k}">${L('طلب تجديد','Request renewal')}</button></td></tr>`).join('')}</tbody></table></div>`;
  if(T==='temp')body=`<div class="card" style="margin-bottom:12px"><div class="grid" style="grid-template-columns:repeat(auto-fit,minmax(12em,1fr));align-items:end"><div><label for="thr-c">${L('حد أعلى تجريبي للمبرد (°C)','Test upper limit, chilled (°C)')}</label><input id="thr-c" type="number" step="0.5" value="${S.thr.chilled}"></div><div><label for="thr-f">${L('حد أعلى تجريبي للمجمد (°C)','Test upper limit, frozen (°C)')}</label><input id="thr-f" type="number" step="0.5" value="${S.thr.frozen}"></div></div><p class="meta" style="margin:8px 0 0">${L('قيم تجريبية للاختبار وليست عتبات نظامية. العتبات الحقيقية تختلف حسب المنتج والمرحلة وتحتاج اعتماد مختص سلامة غذاء.','Test values, not legal thresholds. Real thresholds vary by product and stage and need a food-safety specialist.')}</p></div>
  <div class="scroll"><table class="stack"><thead><tr><th>${L('الطلب','Order')}</th><th>${L('التشغيلة','Batch')}</th><th>${L('المرحلة','Stage')}</th><th class="r">°C</th><th>${L('مقارنة بالعتبة التجريبية','vs test limit')}</th><th></th></tr></thead><tbody>${temps.map(t=>`<tr><td data-l="${L('الطلب','Order')}"><span class="ltr">${t.od.no}</span></td><td data-l="${L('التشغيلة','Batch')}"><span class="ltr">${esc(t.o.lot)}</span> · ${sn(t.o.state)}</td><td data-l="${L('المرحلة','Stage')}">${t.at==='pickup'?L('عند التحميل','At pickup'):L('عند التسليم','At delivery')}</td><td data-l="°C" class="r num">${t.v}</td><td data-l="${L('مقارنة بالعتبة التجريبية','vs test limit')}">${over(t)?tag('bad',L('✕ أعلى من الحد التجريبي','✕ Above test limit')):tag('ok',L('✓ ضمن الحد التجريبي','✓ Within test limit'))}</td><td>${over(t)&&!t.o.q?`<button class="btn o s" data-quar="${t.o.id}">${L('عزل التشغيلة','Quarantine batch')}</button>`:t.o.q?tag('bad',L('معزولة','Quarantined')):''}</td></tr>`).join('')}</tbody></table></div><p class="meta">${L('مصدر القراءات: إدخال يدوي من الناقل أو المطعم في هذا النموذج. لا نخترع قراءة غير موجودة.','Readings source: manual entry by carrier or restaurant in this prototype. Missing readings are never invented.')}</p>`;
  if(T==='audit')body=`<p class="meta">${L('سجل إلحاقي: لا يستطيع المستخدم التجاري تعديله أو حذفه. يحتاج حماية على الخادم في المنتج الحقيقي.','Append-only: business users cannot edit or delete it. Needs server-side protection in production.')}</p><div class="scroll audit"><table class="stack"><thead><tr><th>${L('الوقت','Time')}</th><th>${L('الطرف','Actor')}</th><th>${L('الحدث','Event')}</th></tr></thead><tbody>${S.audit.map(a=>`<tr><td data-l="${L('الوقت','Time')}" class="num">${fmtT(a.t)}</td><td data-l="${L('الطرف','Actor')}">${L(...ACT[a.who])}</td><td data-l="${L('الحدث','Event')}">${esc(L(a.ar,a.en))}</td></tr>`).join('')}</tbody></table></div>`;
  el.innerHTML=`<div class="tabs" role="tablist">${tabs.map(([k,t,n])=>`<button role="tab" aria-selected="${k===T}" data-tab="${k}">${t}${n?`<span class="cnt">${n}</span>`:''}</button>`).join('')}</div><div role="tabpanel">${body}</div>`;
  },[L('لا توجد بيانات تشغيل','No operations data'),L('الطوابير فارغة.','Queues are empty.')]);
}

/* ============ suppliers page ============ */
function suppliers(){
  $('sup-list').innerHTML=Object.keys(SUPS).map(k=>{const s=SUPS[k],os=OFFERS.filter(o=>o.sup===k),labs=os.filter(o=>o.label==='ok').length;
  return `<div class="card"><div style="display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap;align-items:center"><span style="display:flex;gap:8px;align-items:center">${supBadge(k)}<h3 style="margin:0">${esc(sup(k))}</h3></span>${verTag(k)}</div>
  <p class="meta" style="margin:6px 0">${L('يوصّل إلى','Delivers to')} ${s.cities.map(city).join(L('، ',', '))} · ${L(`${os.length} تشغيلات منشورة`,`${os.length} listed batches`)}</p>
  <ul class="chk" style="font-size:14px">
  <li>${s.ver==='ok'?tag('ok','✓'):tag('warn','!')}<span>${s.ver==='ok'?L(`السجل التجاري روجع داخلياً ${ago(-s.rev*24)}`,`Commercial registration reviewed ${ago(-s.rev*24)}`):L('المستندات قيد المراجعة','Documents under review')}</span></li>
  <li>${labs===os.length?tag('ok','✓'):tag('warn','!')}<span>${L(`ملصقات معتمدة: ${labs} من ${os.length}`,`Approved labels: ${labs} of ${os.length}`)}</span></li>
  <li>${os.some(o=>o.temp)?tag('ok','✓'):tag('n','–')}<span>${os.some(o=>o.temp)?L('يوفر سجل حرارة للنقل','Provides transport temperature log'):L('لا يوفر سجل حرارة','No temperature log')}</span></li>
  <li>${tag('n','–')}<span>${L(...PAY[os[0]?.pay||'pre'])}</span></li></ul>
  <a class="btn o s" href="#catalog" style="margin-top:10px">${L('عرض أصنافه في الكتالوج','See products in catalog')}</a></div>`}).join('');
}

/* ============ routing ============ */
const VIEWS={home,how:()=>{},catalog,compare,offer,cart,orders,'supplier-dash':supDash,supplier,ops,suppliers,faq:()=>{},terms:()=>{},privacy:()=>{},contact:()=>{}};
const ROLE={'supplier-dash':'supplier',supplier:'supplier',ops:'ops'};
let cur='home';
function route(scroll=true){
  const h=location.hash.slice(1);cur=h in VIEWS?h:'home';
  document.querySelectorAll('.view').forEach(v=>v.classList.toggle('on',v.id==='v-'+cur));
  document.querySelectorAll('nav.main a').forEach(a=>a.getAttribute('href')==='#'+cur?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current'));
  const role=ROLE[cur]||'buyer';document.querySelectorAll('.roles a').forEach(a=>a.classList.toggle('on',a.dataset.role===role));
  $('top').classList.remove('open');$('menu').setAttribute('aria-expanded','false');
  VIEWS[cur]();$('cartn').textContent=S.cart?'(1)':'';
  if(scroll)window.scrollTo(0,0);
}
const rerender=()=>route(false);

/* ============ language ============ */
function applyLang(){
  document.documentElement.lang=LANG;document.documentElement.dir=LANG==='en'?'ltr':'rtl';
  document.querySelectorAll('[data-en]').forEach(e=>{if(e.dataset.ar===undefined)e.dataset.ar=e.textContent;e.textContent=LANG==='en'?e.dataset.en:e.dataset.ar});
  document.querySelectorAll('option').forEach(o=>{if(CITY[o.value]||CITY[o.textContent]){const v=o.value||o.textContent;o.value=v;o.textContent=city(v)}});
  document.querySelectorAll('.en-only').forEach(e=>e.hidden=LANG!=='en');
  paintStatic();$('lang').textContent=LANG==='en'?'العربية':'English';
  $('q').placeholder=L('مثال: صدور، مجمد، المورد (أ)','e.g. breast, frozen, supplier (A)');
  $('ivbtn').textContent=document.body.classList.contains('ivon')?L('إخفاء أسئلة المقابلة','Hide interview questions'):L('أسئلة المقابلة','Interview questions');
  rerender();
}

/* ============ events ============ */
const fd=$('f-date');fd.value=iso(S.date);fd.min=iso(addD(1));
const parseD=v=>{const [y,m,d]=v.split('-').map(Number);return new Date(y,m-1,d)};
const upd=()=>{S.prod=$('f-prod').value;S.qty=Math.max(1,+$('f-qty').value||1);S.city=$('f-city').value;S.date=fd.value?parseD(fd.value):addD(2);S.min=Math.max(0,+$('f-min').value||0);S.pay=$('f-pay').value;S.sort=$('f-sort').value;compare()};
$('req').addEventListener('input',upd);$('req').addEventListener('submit',e=>e.preventDefault());$('f-sort').addEventListener('change',upd);
$('f-state').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;S.state=b.dataset.v;document.querySelectorAll('#f-state button').forEach(x=>x.setAttribute('aria-pressed',x===b));$('f-min').value=S.state==='frozen'?60:5;upd()});
['q','k-state','k-city','k-min','guest'].forEach(id=>$(id).addEventListener('input',catalog));
$('as-sup').addEventListener('change',e=>{S.me=e.target.value;S.edit=null;supDash()});
$('sim').addEventListener('change',e=>{S.sim=e.target.value;rerender();toast(L('تغيّرت حالة الاختبار. افتح الكتالوج أو المقارنة أو اللوحات لرؤيتها.','Test state changed. Open catalog, comparison or dashboards to see it.'))});
$('menu').addEventListener('click',()=>{const o=$('top').classList.toggle('open');$('menu').setAttribute('aria-expanded',o)});
$('lang').addEventListener('click',()=>{LANG=LANG==='en'?'ar':'en';applyLang()});
$('reset').addEventListener('click',()=>{location.hash='home';location.reload()});
const skip=$('skip');skip.addEventListener('focus',()=>skip.style.insetInlineStart='8px');skip.addEventListener('blur',()=>skip.style.insetInlineStart='-999px');
$('ivbtn').addEventListener('click',()=>{const on=document.body.classList.toggle('ivon');$('ivbtn').setAttribute('aria-pressed',on);$('ivbtn').textContent=on?L('إخفاء أسئلة المقابلة','Hide interview questions'):L('أسئلة المقابلة','Interview questions')});
const setStatus=(no,st,extra)=>{const od=S.orders.find(x=>x.no===no);if(!od)return;const o=OF(od.oid),prev=od.status;
  if(['rejected','expired'].includes(st)&&['hold','adjusted'].includes(prev))o.res=Math.max(0,o.res-od.qty);
  if(st==='received'||st==='partial'||st==='disputed'){if(['delivered'].includes(prev)){o.qty=Math.max(0,o.qty-od.qty);o.res=Math.max(0,o.res-od.qty)}}
  od.status=st;Object.assign(od,extra||{});
  const who={accepted:'supplier',rejected:'supplier',shipped:'supplier',delivered:'supplier',expired:'system',received:'buyer',partial:'buyer',disputed:'buyer'}[st]||'system';
  log(who,`${no}: ${STXT[prev][0]} ← ${STXT[st][0]}`,`${no}: ${STXT[prev][1]} → ${STXT[st][1]}`);
  if(st==='delivered'&&!od.temps.some(t=>t[1]==='delivery'))od.temps.push([o.state==='frozen'?-18.9:3.2,'delivery']);
};
document.addEventListener('click',e=>{
  const t=e.target,c=sel=>t.closest(sel);let x;
  if((x=c('[data-sel]')))S.sel=x.dataset.sel;
  if((x=c('[data-go]'))){const [p,s]=x.dataset.go.split('|');if($('guest').checked){location.hash='contact';return}S.prod=p;S.state=s;$('f-prod').value=p;document.querySelectorAll('#f-state button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.v===s));$('f-min').value=s==='frozen'?60:5;S.min=+$('f-min').value;location.hash='compare'}
  if((x=c('[data-add]'))){const id=x.dataset.add;if(S.cart&&S.cart.id!==id)toast(L('استبدلنا العرض السابق في الطلب. النموذج يدعم عرضاً واحداً لكل طلب.','Replaced the previous offer. The prototype supports one offer per order.'));S.cart={id,qty:S.qty,date:S.date,win:0,cond:true};location.hash='cart'}
  if((x=c('[data-confirm]'))){const o=OF(x.dataset.confirm);log('buyer',`طلب تأكيد للتشغيلة ${o.lot}`,`Confirmation requested for batch ${o.lot}`);toast(L(`أُرسل طلب تأكيد إلى ${sup(o.sup)} (محاكاة).`,`Confirmation request sent to ${sup(o.sup)} (demo).`));x.disabled=true;x.textContent=L('بانتظار رد المورد','Awaiting supplier')}
  if((x=c('[data-cmp]'))){const id=x.dataset.cmp;if(x.checked){if(S.cmp.length>=3){x.checked=false;toast(L('يمكن مقارنة 3 عروض كحد أقصى.','You can compare up to 3 offers.'));return}S.cmp.push(id)}else S.cmp=S.cmp.filter(i=>i!==id);side()}
  if(c('[data-cmpclear]')){S.cmp=[];compare()}
  if(c('[data-cartclear]')){S.cart=null;cart();$('cartn').textContent=''}
  if((x=c('[data-sim]'))){const [no,st]=x.dataset.sim.split('|');setStatus(no,st);toast(L(`${no}: ${STXT[st][0]}`,`${no}: ${STXT[st][1]}`));rerender()}
  if((x=c('[data-adj]'))){const no=x.dataset.adj,v=+$('adj-'+no).value,od=S.orders.find(o=>o.no===no);if(!(v>0)||v>=od.qty){toast(L('أدخل كمية أقل من المطلوبة.','Enter a quantity below the requested one.'));return}setStatus(no,'adjusted',{adj:v});toast(L('أُرسل اقتراح التعديل للمطعم.','Change proposal sent to the restaurant.'));rerender()}
  if((x=c('[data-adjok]'))){const od=S.orders.find(o=>o.no===x.dataset.adjok),o=OF(od.oid);o.res-=od.qty-od.adj;od.qty=od.adj;setStatus(od.no,'accepted');rerender()}
  if((x=c('[data-as]'))){S.me=x.dataset.as}
  if((x=c('[data-recv]'))){setStatus(x.dataset.recv,'received');toast(L('سُجّل الاستلام الكامل.','Full receipt recorded.'));rerender()}
  if((x=c('[data-rx]'))){const [no,m]=x.dataset.rx.split('|');S.rx=no;S.orders.find(o=>o.no===no).rxMode=m;orders();setTimeout(()=>$('rx-reason')?.focus(),50)}
  if(c('[data-rxcancel]')){S.rx=null;orders()}
  if((x=c('[data-edit]'))){S.edit=x.dataset.edit;supDash();setTimeout(()=>$('ed-qty')?.focus(),50)}
  if(c('[data-editx]')){S.edit=null;supDash()}
  if((x=c('[data-fresh]'))){const o=OF(x.dataset.fresh);o.upd=0.01;log('supplier',`تأكيد بيانات التشغيلة ${o.lot}`,`Batch ${o.lot} data confirmed`);toast(L('أُكدت البيانات. عادت التشغيلة «حديثة» وظهر الحجز الفوري.','Data confirmed. The batch is fresh again and instant hold is back.'));rerender()}
  if((x=c('[data-tab]'))){S.opsTab=x.dataset.tab;ops()}
  if((x=c('[data-app]'))){const [id,st]=x.dataset.app.split('|'),a=S.apps.find(z=>z.id===id);if(st==='docs'){log('ops',`طلب مستندات ناقصة من ${a.n[0]}`,`Missing documents requested from ${a.n[1]}`);toast(L('أُرسل طلب المستندات (محاكاة).','Document request sent (demo).'));return}a.status=st;log('ops',`${st==='approved'?'اعتماد':'رفض'} ${a.n[0]}`,`${st==='approved'?'Approved':'Rejected'} ${a.n[1]}`);ops()}
  if((x=c('[data-labok]'))){const o=OF(x.dataset.labok);o.label='ok';log('ops',`اعتماد ملصق ${o.lot}`,`Label approved for ${o.lot}`);ops()}
  if((x=c('[data-labno]'))){const o=OF(x.dataset.labno);o.label='none';o.hidden=true;log('ops',`ملصق غير مطابق: إخفاء ${o.lot}`,`Label mismatch: ${o.lot} hidden`);ops()}
  if((x=c('[data-nudge]'))){const o=OF(x.dataset.nudge);log('ops',`تذكير المورد بتحديث ${o.lot}`,`Supplier reminded to update ${o.lot}`);toast(L('أُرسل التذكير (محاكاة).','Reminder sent (demo).'))}
  if((x=c('[data-hide]'))){const o=OF(x.dataset.hide);o.hidden=true;log('ops',`إخفاء ${o.lot} من البيع`,`${o.lot} hidden from sale`);ops()}
  if((x=c('[data-cres]'))){const [id,res]=x.dataset.cres.split('|'),cp=S.complaints.find(z=>z.id===id);if(res.includes('رد')||res.includes('response')){log('ops',`${id}: طُلب رد المورد`,`${id}: supplier response requested`);toast(L('طُلب رد المورد (محاكاة).','Supplier response requested (demo).'));return}cp.status='closed';cp.res=res;log('ops',`${id}: ${res}`,`${id}: ${res}`);ops()}
  if((x=c('[data-unq]'))){const cp=S.complaints.find(z=>z.id===x.dataset.unq),o=OF(cp.oid);o.q=false;cp.status='closed';cp.res=L('رُفع العزل','Quarantine released');log('ops',`رفع العزل عن ${o.lot}`,`Quarantine released on ${o.lot}`);ops()}
  if((x=c('[data-quar]'))){const o=OF(x.dataset.quar);o.q=true;log('ops',`عزل ${o.lot} بسبب قراءة حرارة`,`${o.lot} quarantined after temperature reading`);ops()}
  if((x=c('[data-docreq]'))){log('ops',`طلب تجديد مستند من ${SUPS[x.dataset.docreq].n[0]}`,`Document renewal requested from ${SUPS[x.dataset.docreq].n[1]}`);toast(L('أُرسل طلب التجديد (محاكاة).','Renewal request sent (demo).'))}
  if(c('[data-retry]')){S.sim='ok';$('sim').value='ok';rerender()}
  if(t.id==='pub'){const n=+((t.textContent.match(/\d+/)||[0])[0]);log('supplier',`نشر ${n} تشغيلات من ملف CSV`,`Published ${n} batches from CSV`);toast(L('محاكاة: نُشرت الصفوف السليمة بانتظار مراجعة الملصقات.','Demo: valid rows published, pending label review.'));t.disabled=true}
  if(t.id==='clr')$('s-out').innerHTML='';
});
document.addEventListener('input',e=>{
  const t=e.target;
  if(S.cart&&['ct-qty','ct-date','ct-win','ct-cond'].includes(t.id)){S.cart.qty=+$('ct-qty').value||0;if($('ct-date').value)S.cart.date=parseD($('ct-date').value);S.cart.win=+$('ct-win').value;S.cart.cond=$('ct-cond').checked;const f=document.activeElement?.id;cart();if(f&&$(f)){$(f).focus()}}
  if(t.id==='thr-c'||t.id==='thr-f'){S.thr.chilled=+$('thr-c').value;S.thr.frozen=+$('thr-f').value;const f=t.id;ops();$(f).focus()}
  if(t.id==='rx-photo'){const n=t.files.length;$('rx-ph').textContent=n?L(`أُرفقت ${n} صور (تبقى في جهازك).`,`${n} photo(s) attached (kept on your device).`):''}
});
document.addEventListener('change',e=>{
  const t=e.target;
  if(t.dataset&&t.dataset.lab&&t.files.length){const o=OF(t.dataset.lab);o.label='review';log('supplier',`رفع صورة ملصق ${o.lot}`,`Label photo uploaded for ${o.lot}`);toast(L('رُفعت الصورة وهي بانتظار مراجعة فريق التشغيل.','Photo uploaded and awaiting operations review.'));supDash()}
});
document.addEventListener('submit',e=>{
  const f=e.target;e.preventDefault();
  if(f.id==='cartf'){const c0=S.cart,o=OF(c0.id);if(c0.qty>avail(o)||c0.qty<o.min||c0.date<addD(o.lead))return;
    const no='ORD-'+(S.seq++);o.res+=c0.qty;S.orders.push({no,oid:o.id,qty:c0.qty,date:c0.date,status:'hold',buyer:'me',until:Date.now()+HOLD_H*36e5,temps:[],cond:c0.cond});
    log('buyer',`${no}: حجز مؤقت ${c0.qty} كجم من ${o.lot}`,`${no}: hold ${c0.qty} kg of ${o.lot}`);S.cart=null;toast(L(`حجز مؤقت تجريبي ${no}. بانتظار قبول المورد. لم يُنفذ أي دفع.`,`Demo hold ${no}. Awaiting supplier. No payment taken.`));location.hash='orders'}
  if(f.id==='rxf'){const no=f.dataset.no,od=S.orders.find(o=>o.no===no),mode=od.rxMode;let q;
    if(mode==='partial'){const a=+$('rx-acc').value;if(!(a>=0&&a<od.qty)){$('rx-acce').textContent=L(`أدخل كمية بين 0 و${od.qty-1}.`,`Enter 0 to ${od.qty-1}.`);$('rx-acc').setAttribute('aria-invalid','true');$('rx-acc').focus();return}q=od.qty-a}
    else{q=+$('rx-qty').value;if(!(q>0&&q<=od.qty)){$('rx-qtye').textContent=L(`أدخل كمية بين 1 و${od.qty}.`,`Enter 1 to ${od.qty}.`);$('rx-qty').setAttribute('aria-invalid','true');$('rx-qty').focus();return}}
    const id='CMP-'+(210+S.complaints.length),tv=$('rx-temp').value,tm=$('rx-time').value;
    S.complaints.unshift({id,order:no,oid:od.oid,reason:REASONS[+$('rx-reason').value],qty:q,temp:tv===''?'':+tv,at:tm?new Date(tm):new Date(),status:'quarantine',buyer:'me',note:$('rx-note').value.slice(0,300)});
    if(tv!=='')od.temps.push([+tv,'delivery']);
    OF(od.oid).q=true;S.rx=null;setStatus(no,mode);log('system',`عزل التشغيلة ${OF(od.oid).lot} بسبب ${id}`,`Batch ${OF(od.oid).lot} quarantined due to ${id}`);
    toast(L(`سُجّل الاعتراض ${id} وعُزلت التشغيلة للمراجعة.`,`Dispute ${id} recorded and batch quarantined.`));orders()}
  if(f.id==='editf'){const o=OF(S.edit),q=+$('ed-qty').value,p=+$('ed-price').value;if(!(q>=o.res)||!(p>0)){$('ed-e').textContent=L(`الكمية لا تقل عن المحجوز (${kg(o.res)}) والسعر أكبر من صفر.`,`Quantity cannot be below held (${kg(o.res)}) and price must be above zero.`);return}
    log('supplier',`${o.lot}: الكمية ${o.qty}←${q}، السعر ${o.price}←${p}`,`${o.lot}: qty ${o.qty}→${q}, price ${o.price}→${p}`);o.qty=q;o.price=p;o.upd=0.01;S.edit=null;toast(L('حُفظ التحديث وأصبحت البيانات حديثة.','Update saved; data is fresh.'));supDash()}
  if(f.id==='cform'){const ph=$('c-phone').value.trim(),msg=$('c-msg').value.trim();let bad=false;
    $('e-phone').textContent=/^05\d{8}$/.test(ph)?'':(bad=true,L('أدخل رقم جوال سعودي من 10 أرقام يبدأ بـ 05.','Enter a 10-digit Saudi mobile starting with 05.'));$('c-phone').setAttribute('aria-invalid',$('e-phone').textContent?'true':'false');
    $('e-msg').textContent=msg.length>=10?'':(bad=true,L('اكتب 10 أحرف على الأقل.','Write at least 10 characters.'));$('c-msg').setAttribute('aria-invalid',$('e-msg').textContent?'true':'false');
    if(bad){(document.querySelector('#cform [aria-invalid=true]')||$('c-phone')).focus();return}
    $('c-out').innerHTML=`<div class="note n-ok" role="status">${L('النموذج تجريبي: لم تُرسل الرسالة فعلياً. في المنتج الحقيقي يصل رقم متابعة برسالة.','Demo form: nothing was actually sent. In production a tracking number would follow by SMS.')}</div>`;f.reset()}
});
$('sample').addEventListener('click',()=>showUpload(sampleCSV(),'batches-sample.csv'));
const readF=f=>{if(!f)return;if(!/\.csv$/i.test(f.name)){$('s-out').innerHTML=`<div class="card note n-bad" role="alert"><b>${L('نوع الملف غير مدعوم.','Unsupported file type.')}</b> ${L('ارفع ملف CSV فقط. ملفات Excel تُحفظ أولاً بصيغة CSV.','Upload CSV only. Save Excel files as CSV first.')}</div>`;return}
  if(f.size>2e6){$('s-out').innerHTML=`<div class="card note n-bad" role="alert">${L('الملف أكبر من 2 ميغابايت.','File is larger than 2 MB.')}</div>`;return}
  const r=new FileReader();r.onload=()=>showUpload(String(r.result),f.name);r.onerror=()=>{$('s-out').innerHTML=failBox()};r.readAsText(f)};
$('file').addEventListener('change',e=>readF(e.target.files[0]));
const dr=$('drop');
dr.addEventListener('dragover',e=>{e.preventDefault();dr.classList.add('over')});
dr.addEventListener('dragleave',()=>dr.classList.remove('over'));
dr.addEventListener('drop',e=>{e.preventDefault();dr.classList.remove('over');readF(e.dataTransfer.files[0])});
$('copy').addEventListener('click',async()=>{try{await navigator.clipboard.writeText($('tpl').textContent);toast(L('نُسخ القالب.','Template copied.'))}catch(_){toast(L('تعذّر النسخ. حدّد النص وانسخه يدوياً.','Copy failed. Select the text and copy it manually.'))}});
window.addEventListener('hashchange',()=>route(true));
paintStatic();
route();
}
