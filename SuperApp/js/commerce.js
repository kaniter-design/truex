/* Phase 7 A+ commercial integration. Canonical mock entitlement per selected home.
   All services, compatibility, permissions, offers and catalogue availability are demo fixtures, not production facts. */
const TX_SERVICES = [
 {id:'security',name:'Security Care',th:'ดูแลความปลอดภัย',en:'Home security care',icon:'icon-miniapp-security.png',kind:'care'},
 {id:'pet',name:'Pet Care',th:'ดูแลสัตว์เลี้ยง',en:'Pet care',icon:'icon-miniapp-pet.png',kind:'care'},
 {id:'elderly',name:'Elderly Care',th:'ดูแลผู้สูงอายุ',en:'Elderly care',icon:'icon-miniapp-elderly.png',kind:'care'},
 {id:'cloud',name:'TrueX AI Cloud Plus',th:'บริการดิจิทัลสำหรับกล้องที่รองรับ',en:'Digital service for compatible cameras',kind:'digital'}
];
const TX_PRODUCTS=[
 {id:'camera',th:'TrueX Smart Camera',en:'TrueX Smart Camera',img:'device-camera-5pro.png',type:'camera'},
 {id:'bulb',th:'หลอดไฟอัจฉริยะ TrueX',en:'TrueX Smart Bulb',img:'device-bulb.png',type:'bulb'},
 {id:'plug',th:'ปลั๊กอัจฉริยะ',en:'Smart Plug',img:'smart-plug.webp',type:'plug'},
 {id:'lock',th:'กลอนประตูดิจิทัล',en:'Digital Door Lock',img:'digital-lock.webp',type:'lock'},
 {id:'smoke',th:'เซ็นเซอร์ควัน',en:'Smoke Sensor',img:'smoke-detect.png',type:'smoke'},
 {id:'leak',th:'เซ็นเซอร์น้ำรั่ว',en:'Water Leak Sensor',img:'water-leak.webp',type:'leak'}
];
const TX_FIXTURES=[
 ['F01','empty','บ้านใหม่','New home','none','none','soon','none'],
 ['F02','one','กล้อง 1 ตัว · ยังไม่สมัคร','One camera, no plan','none','none','soon','none'],
 ['F03','multi','หลายกล้อง · Cloud active / Pet trial','Multi cameras, Cloud active / Pet trial','none','trial','soon','active'],
 ['F04','mixed','Pet Care active','Pet Care active','none','active','soon','none'],
 ['F05','smart','อุปกรณ์ ไม่มีกล้อง','Smart devices, no camera','none','none','soon','none'],
 ['F06','offline','กล้อง Offline · Cloud active','Offline camera, Cloud active','none','active','soon','active'],
 ['F07','alert','เหตุสำคัญ + Offline','Critical and offline','active','none','soon','active'],
 ['F08','loading','ข้อมูลและสิทธิ์ไม่ทราบ','Data and rights unknown','unknown','unknown','unknown','unknown'],
 ['F09','mixed','สมาชิกจำกัดสิทธิ์','Restricted member','none','active','soon','active','restricted'],
 ['F10','mixed','Cloud หมดอายุ','Cloud expired','none','none','soon','expired'],
 ['F11','mixed','Partner ไม่พร้อม · Pet active','Partner unavailable, Pet active','none','partner','soon','active'],
 ['F12','mixed','ไม่มี offer / สินค้า','No offers or products','unknown','unknown','soon','unknown','no-products'],
 ['F13','mixed','เปลี่ยนบ้านขณะเปิด detail','Switch home during detail','none','active','soon','none','switch-home'],
 ['F14','mixed','เกิด critical ระหว่าง browse','Critical event during browse','active','none','soon','active'],
 ['F15','mixed','ยกเลิกแต่สิทธิ์ยังมีผล','Cancelled but access remains','none','cancelled','soon','cancelled'],
 ['F16','mixed','Active + eligibility unknown','Active with eligibility unknown','none','active','soon','active','restricted-unknown'],
 ['F17','mixed','Offer เปลี่ยนก่อนยืนยัน','Offer changes before confirmation','none','none','soon','none','stale'],
 ['F18','mixed','ทุกโซนไม่มีข้อเสนอ','All zones unavailable','unavailable','unavailable','soon','unknown','no-products']
];
const TX_L=(th,en)=>isEn()?en:th;
let txNextFixture=null;
let txShopFilter='all';
let txOfferSnapshot=null;
function txInit(preset) {
 const f=TX_FIXTURES.find(x=>x[0]===txNextFixture)||TX_FIXTURES.find(x=>x[1]===preset)||TX_FIXTURES[3];
 const flag=f[8]||'', restricted=flag.startsWith('restricted');
 S.commerce={fixture:f[0],context:'home-a',version:1,flag,services:{},catalogueAvailable:flag!=='no-products',intents:[],permission:{canView:true,canLaunch:true,canManage:!restricted,canSubscribe:!restricted,canPurchase:!restricted}};
 for(const [i,def] of TX_SERVICES.entries()){
  const raw=f[4+i]; S.commerce.services[def.id]={entitlement:['active','trial','cancelled','expired','unknown'].includes(raw)?raw:raw==='partner'?'active':'none',availability:raw==='soon'?'soon':raw==='unavailable'||raw==='partner'?'unavailable':raw==='unknown'?'unknown':'available',effective:['active','trial','cancelled','partner'].includes(raw),version:1,approvedMockOffer:!['unknown','soon','partner','unavailable'].includes(raw)&&flag!=='no-products',eligibilityUnknown:raw==='unknown'||flag==='restricted-unknown'};
 }
 if(f[0]==='F07'&&S.devices[0])S.devices[0].online=false;
 txShopFilter='all';txOfferSnapshot=null;txNextFixture=null;
}
function txUseFixture(id){const f=TX_FIXTURES.find(x=>x[0]===id);if(!f)return;txNextFixture=id;reset(f[1]);if($('#salesFixture'))$('#salesFixture').value=id;}
function txCritical(){return S.devices.some(d=>d.triggered)}
function txSuppressed(){return S.loading||txCritical()||S.devices.some(d=>!d.online)}
function txDef(id){return TX_SERVICES.find(x=>x.id===id)}
function txInfo(id){
 const d=txDef(id), st=S.commerce?.services[id],p=S.commerce?.permission;
 if(!d||!st||!p)return {kind:'unknown',label:TX_L('ตรวจสอบข้อมูล','Check status')};
 const eligibility=st.eligibilityUnknown||S.loading?'unknown':S.devices.some(x=>x.type==='camera')?'eligible':'requires';
 const canView=p.canView===true, canLaunch=p.canLaunch===true, canManage=p.canManage===true;
 if(!canView)return {kind:'restricted',label:TX_L('จำกัดสิทธิ์','Restricted')};
 if(st.availability==='soon')return {kind:'soon',label:TX_L('เร็ว ๆ นี้ (จำลอง)','Coming soon (demo)')};
 if(st.availability==='unavailable')return {kind:'unavailable',label:TX_L('ไม่พร้อมใช้งาน','Unavailable'),effective:st.effective};
 if(st.availability!=='available'||st.entitlement==='unknown')return {kind:'unknown',label:TX_L('ตรวจสอบข้อมูล','Check status')};
 if(st.effective){
  if(!canLaunch&&d.kind==='care')return {kind:'restricted',label:TX_L('จำกัดสิทธิ์','Restricted'),effective:true};
  return {kind:'active',label:d.kind==='care'?TX_L('เปิดบริการ','Open service'):canManage?TX_L('จัดการ','Manage'):TX_L('ดูสิทธิ์','View access'),effective:true,manage:canManage,trial:st.entitlement==='trial',cancelled:st.entitlement==='cancelled'};
 }
 if(eligibility==='unknown')return {kind:'unknown',label:TX_L('ตรวจสอบข้อมูล','Check status')};
 if(eligibility==='requires')return {kind:'requires',label:TX_L('ต้องมีอุปกรณ์','Requires device')};
 if(p.canSubscribe!==true)return {kind:'restricted',label:TX_L('ให้เจ้าของจัดการ','Owner manages')};
 if(!st.approvedMockOffer)return {kind:'unknown',label:TX_L('ข้อมูลรอยืนยัน','Pending information')};
 if(txSuppressed())return {kind:'neutral',label:TX_L('ดูข้อมูล','View information')};
 return {kind:'offer',label:d.kind==='care'?TX_L('ดูรายละเอียด','View details'):TX_L('ดูแพ็กเกจ','View plans'),expired:st.entitlement==='expired'};
}
function txIcon(d){return d.icon?'<img src="assets/'+d.icon+'" alt="">':I('cloud')}
function txStateCopy(info){return info.kind==='active'?(info.trial?TX_L('ทดลองใช้ (จำลอง)','Trial (demo)'):info.cancelled?TX_L('ยังมีสิทธิ์ใช้งาน','Access remains'):TX_L('บริการของคุณ','Your service')):info.effective?TX_L('ยังมีสิทธิ์ · บริการไม่พร้อม','Access retained · unavailable'):info.kind==='offer'?TX_L('แพ็กเกจจำลอง · เงื่อนไขรอยืนยัน','Demo plan · terms unconfirmed'):info.label}
function txSection(title,body,action='',id=''){return '<section class="section tx-zone" data-zone="'+id+'">'+sectionHead(title,action)+body+'</section>'}
function txNeutral(msg,action,label){return '<div class="card tx-neutral"><span>'+esc(msg)+'</span>'+btn(label,action,'','plain')+'</div>'}
function txCareCard(d){const info=txInfo(d.id);const label=info.kind==='active'&&info.trial?TX_L('ทดลองใช้ · เปิดบริการ','Trial · Open'):info.kind==='active'&&info.cancelled?TX_L('ยังมีสิทธิ์ · เปิดบริการ','Access remains · Open'):info.label;return btn(txIcon(d)+'<span class="tx-care-name">'+esc(d.name)+'</span><span class="tx-care-state '+(info.kind==='active'?'owned':'')+'">'+esc(label)+'</span>','tx-care',d.id,'tx-care-card','aria-label="'+esc(d.name+' · '+label)+'"')}
function txCareZone(hub=false){
 const all=TX_SERVICES.filter(x=>x.kind==='care'),reduce=txSuppressed()&&!hub,list=reduce?all.filter(d=>txInfo(d.id).kind==='active'):all;
 const body=list.length?'<div class="tx-care-grid">'+list.map(txCareCard).join('')+'</div>':txNeutral(TX_L('เปิดบริการที่มีสิทธิ์ได้จากศูนย์บริการ','Access services from the hub'),'tx-hub',TX_L('ดูบริการ','Services'));
 return txSection(TX_L('บริการดูแลบ้าน','Care services'),body,hub?'':btn(TX_L('ดูทั้งหมด','View all'),'tx-hub-care','','plain'),'care');
}
function txDigitalZone(hub=false){
 const d=txDef('cloud'),info=txInfo('cloud');const body=txSuppressed()&&!hub&&info.kind!=='active'?txNeutral(TX_L('ตรวจสอบข้อมูลบริการในศูนย์บริการ','Check services in the hub'),'tx-hub',TX_L('ดูบริการ','Services')):
 '<div class="card tx-digital"><span class="tx-cloud-icon">'+I('cloud')+'</span><div class="tx-digital-copy"><strong>'+d.name+'</strong><small>'+esc(txStateCopy(info))+'</small></div>'+btn(esc(info.label),'tx-digital','cloud','secondary')+'</div>';
 return txSection(TX_L('บริการดิจิทัล','Digital services'),body,hub?'':btn(TX_L('ดูทั้งหมด','View all'),'tx-hub-digital','','plain'),'digital');
}
function txRecommend(){
 const n=cams().length,types=new Set(S.devices.map(x=>x.type));
 const order=!n?['camera','bulb']:n>2?['plug','lock']:types.has('bulb')?['bulb','plug']:['camera','bulb'];
 return order.map(id=>TX_PRODUCTS.find(p=>p.id===id));
}
function txProductCard(p){return btn('<span class="tx-product-img"><img src="assets/'+p.img+'" alt=""></span><strong>'+esc(TX_L(p.th,p.en))+'</strong>','tx-product',p.id,'tx-product-card','aria-label="'+esc(TX_L(p.th,p.en)+' · '+TX_L('ดูรายละเอียด','View details'))+'"')}
function txShopZone(hub=false){
 const suppressed=txSuppressed(), available=S.commerce.catalogueAvailable;
 const body=suppressed||!available?txNeutral(available?TX_L('เลือกดูสินค้าได้เมื่อคุณพร้อม','Browse when ready'):TX_L('ข้อมูลสินค้ารอยืนยัน','Catalogue pending confirmation'),'tx-shop',TX_L('ดูร้านค้า','Shop')):'<div class="tx-product-grid">'+txRecommend().map(txProductCard).join('')+'</div>';
 return txSection(TX_L('เลือกซื้อสินค้า','Shop products'),body,btn(TX_L('ดูทั้งหมด','View all'),'tx-shop','','plain'),'shop');
}
function txCommercial(hub=false){
 const title='';
 return '<div class="tx-commercial '+(hub?'tx-hub':'')+'" id="tx-commercial">'+title+txCareZone(hub)+txDigitalZone(hub)+txShopZone(hub)+'</div>';
}
function txRenderHub(){return txCommercial(true)}
function txRenderCare(){const d=txDef(selectedId);if(!d||d.kind!=='care')return txRenderHub();const info=txInfo(d.id);
 return '<div class="card stack tx-detail"><div class="tx-detail-brand">'+txIcon(d)+'<div><h2>'+d.name+'</h2><small>'+esc(TX_L(d.th,d.en))+'</small></div></div><span class="tx-detail-status">'+esc(txStateCopy(info))+'</span>'+(info.kind==='active'?'<h3>'+TX_L('เปิดบริการจำลองแล้ว','Demo service opened')+'</h3><p>'+TX_L('นี่คือหน้าปลายทางจำลอง ยังไม่เชื่อมต่อ Miniapp หรือข้อมูลลูกค้าจริง','This is a simulated destination; no live miniapp or customer data.')+'</p>'+btn(TX_L('ดูสิทธิ์บริการ','View access'),'tx-digital',d.id,'secondary full'):info.kind==='offer'?'<p>'+TX_L('ตรวจสอบสิทธิ์และเงื่อนไขก่อนเริ่มใช้บริการ','Review access and terms before activation')+'</p>'+btn(TX_L('ดูแพ็กเกจ','View plan'),'tx-digital',d.id,'primary full'):'<p>'+esc(info.label)+'</p>'+btn(TX_L('ตรวจสอบอีกครั้ง','Check again'),'tx-refresh',d.id,'secondary full'))+'</div>';
}
function txRenderDigital(){
 const d=txDef(selectedId)||txDef('cloud'), info=txInfo(d.id),st=S.commerce.services[d.id];
 return '<div class="card stack tx-detail"><div class="tx-detail-brand"><span class="tx-cloud-icon">'+txIcon(d)+'</span><div><h2>'+d.name+'</h2><small>'+esc(TX_L(d.th,d.en))+'</small></div></div><span class="tx-detail-status">'+esc(txStateCopy(info))+'</span><p class="muted">'+TX_L('สถานะ แพ็กเกจ และสิทธิ์ทั้งหมดในหน้านี้เป็นข้อมูลจำลอง ราคาและเงื่อนไขจริงยังต้องยืนยัน','All access and plan data is simulated; real pricing and terms require confirmation.')+'</p>'+(info.kind==='active'?'<p>'+TX_L('สิทธิ์ยังมีผล','Access is effective')+'</p>'+(info.manage&&!info.cancelled&&S.commerce.permission.canManage===true?btn(TX_L('จำลองการยกเลิกต่ออายุ','Simulate cancelling renewal'),'tx-cancel-plan',d.id,'secondary full'):''):info.kind==='offer'?btn(TX_L('ทดลองสมัครแบบจำลอง','Simulate subscription'),'tx-request',d.id,'primary full'):info.kind==='requires'?btn(TX_L('ดูอุปกรณ์ที่เกี่ยวข้อง','Browse product categories'),'tx-shop','','secondary full'):btn(TX_L('ตรวจสอบอีกครั้ง','Check again'),'tx-refresh',d.id,'secondary full'))+'</div>';
}
function txRenderConfirm(){
 const snap=txOfferSnapshot,d=snap&&txDef(snap.id);if(!d)return txRenderHub();
 const valid=txCanConfirm(snap);
 return '<div class="card stack tx-detail"><h2>'+TX_L('ยืนยันการสมัครจำลอง','Confirm simulated subscription')+'</h2><strong>'+d.name+'</strong><p>'+TX_L('ไม่มีการคิดเงิน ไม่มีการสมัครบริการจริง และไม่มีการส่งข้อมูลออกจาก prototype','No payment, real subscription or data transfer occurs.')+'</p>'+(valid?btn(TX_L('ยืนยันจำลอง','Confirm demo'),'tx-confirm',d.id,'primary full'):'<p class="critical">'+TX_L('ข้อมูลหรือสิทธิ์เปลี่ยนแปลง กรุณาตรวจสอบใหม่','Information or permissions changed. Review again.')+'</p>')+btn(TX_L('กลับไปดูข้อมูล','Review details'),'tx-digital',d.id,'secondary full')+'</div>';
}
function txCanConfirm(snap){return !!snap&&snap.context===S.commerce.context&&snap.version===S.commerce.version&&snap.serviceVersion===S.commerce.services[snap.id]?.version&&txInfo(snap.id).kind==='offer'&&!txSuppressed()}
function txRenderShop(){
 let all=TX_PRODUCTS.filter(p=>txShopFilter==='all'||txShopFilter===p.type);
 return '<div class="filters" role="group" aria-label="'+TX_L('กรองประเภทสินค้า','Filter product categories')+'">'+['all',...TX_PRODUCTS.map(p=>p.type)].map(k=>btn(k==='all'?t().all:t().types[k],'tx-filter',k,k===txShopFilter?'active':'','aria-pressed="'+(k===txShopFilter)+'"')).join('')+'</div><p class="muted">'+TX_L('รายการสินค้าในต้นแบบ · ราคาและสต็อกรอยืนยัน','Demo catalogue · pricing and stock unconfirmed')+'</p>'+(S.commerce.catalogueAvailable?'<div class="tx-product-grid section">'+all.map(txProductCard).join('')+'</div>':'<div class="card hero-empty"><h3>'+TX_L('ยังไม่มีข้อมูลสินค้าที่พร้อมแสดง','No catalogue available')+'</h3>'+btn(TX_L('ตรวจสอบอีกครั้ง','Check again'),'tx-refresh','','secondary full')+'</div>');
}
function txRenderProduct(){
 const p=TX_PRODUCTS.find(x=>x.id===selectedId);if(!p)return txRenderShop();
 const allowed=S.commerce.catalogueAvailable&&S.commerce.permission.canPurchase===true;
 return '<div class="card stack tx-detail"><div class="tx-product-hero"><img src="assets/'+p.img+'" alt=""></div><h2>'+esc(TX_L(p.th,p.en))+'</h2><p class="muted">'+TX_L('ราคาและสต็อกรอยืนยัน · ไม่มีการซื้อจริง','Pricing and stock unconfirmed · no real purchase')+'</p>'+(allowed?btn(TX_L('สนใจสินค้า (จำลอง)','Register demo interest'),'tx-intent',p.id,'primary full'):'<p>'+TX_L(S.commerce.permission.canPurchase!==true?'บัญชีสมาชิกไม่สามารถสั่งซื้อได้ (เฉพาะเจ้าของบ้าน)':'ยังไม่สามารถดำเนินการได้ในสถานะนี้',S.commerce.permission.canPurchase!==true?'Member account cannot purchase (owner only)':'Action unavailable in this state')+'</p>')+'<small>'+TX_L('การเลือกซื้อไม่เพิ่มอุปกรณ์เข้าบ้าน','Browsing products does not add devices to your home')+'</small></div>';
}
function txRenderIntent(){const p=TX_PRODUCTS.find(x=>x.id===selectedId);return '<div class="card hero-empty"><div class="tx-cloud-icon">'+I('shield')+'</div><h2>'+TX_L('บันทึกความสนใจจำลอง','Demo interest recorded')+'</h2><p>'+esc(TX_L(p?.th,p?.en))+'</p><small>'+TX_L('ไม่มีการซื้อหรือส่งข้อมูลจริง','No real order or data transfer')+'</small>'+btn(TX_L('กลับไปเลือกสินค้า','Back to catalogue'),'tx-shop','','primary full')+'</div>'}
function txHandle(act,id){
 switch(act){
 case 'tx-hub':go('services');break;
 case 'tx-hub-care':case 'tx-hub-digital':go('services');document.querySelector('[data-zone="'+(act==='tx-hub-care'?'care':'digital')+'"]')?.scrollIntoView({block:'start'});break;
 case 'tx-care':go('care',id);break;
 case 'tx-digital':go('digital',id||'cloud');break;
 case 'tx-shop':txShopFilter='all';go('shop');break;
 case 'tx-filter':txShopFilter=id;render();break;
 case 'tx-product':if(S.commerce.catalogueAvailable)go('product',id);break;
 case 'tx-intent':if(S.commerce.catalogueAvailable&&S.commerce.permission.canPurchase===true&&TX_PRODUCTS.some(p=>p.id===id)){if(!S.commerce.intents.includes(id))S.commerce.intents.push(id);go('intent',id)}break;
 case 'tx-request':if(txInfo(id).kind==='offer'){txOfferSnapshot={id,context:S.commerce.context,version:S.commerce.version,serviceVersion:S.commerce.services[id].version};go('service-confirm',id)}break;
 case 'tx-confirm':if(txCanConfirm(txOfferSnapshot)&&txOfferSnapshot.id===id){let st=S.commerce.services[id];st.entitlement='active';st.effective=true;st.version++;txOfferSnapshot=null;go('digital',id);showFeedback(TX_L('สมัครจำลองสำเร็จ · ไม่มีการคิดเงิน','Demo subscription active · no charge'))}else{showFeedback(TX_L('ข้อมูลเปลี่ยนแปลง กรุณาตรวจสอบใหม่','Information changed; review again'),'error')}break;
 case 'tx-cancel-plan':if(S.commerce.permission.canManage&&txInfo(id).kind==='active'){let st=S.commerce.services[id];undoSnapshot={kind:'cancelPlan',id,prevEntitlement:st.entitlement};st.entitlement='cancelled';st.version++;showFeedback(TX_L('จำลองยกเลิกต่ออายุ · สิทธิ์ยังมีผล','Demo renewal cancelled · access remains'),'warning',true)}break;
 case 'tx-refresh':showFeedback(TX_L('สถานะจำลองยังคงเดิมจนกว่าจะเปลี่ยน fixture','Demo status stays unchanged until the fixture changes'),'warning');break;
 default:return false;
 }return true;
}
function txTransition(){
 const c=S.commerce;
 if(c.fixture==='F13'){generation++;S.pendingId=null;modalLockId=null;addFlow={};c.context='home-b';c.version++;for(const st of Object.values(c.services)){st.entitlement='unknown';st.effective=false;st.availability='unknown';st.eligibilityUnknown=true;st.version++}txOfferSnapshot=null;S.loading=true;S.devices=[];S.events=[];S.homeName='บ้านใหม่ (จำลอง)';S.homeNameEn='New home (demo)';historyStack=[];go('services');}
 else if(c.fixture==='F14'){const d=S.devices.find(x=>x.type==='smoke');if(d){d.triggered=true;addEvent(d,'ตรวจพบควันผิดปกติ','Smoke detected',true)}render()}
 else if(c.fixture==='F17'){c.version++;for(const st of Object.values(c.services)){st.approvedMockOffer=false;st.version++}render()}
 else {showFeedback(TX_L('ใช้ Transition กับ F13 / F14 / F17','Use transition with F13 / F14 / F17'),'warning')}
}
function txSyncLab(){
 const el=$('#salesFixture');if(el){el.innerHTML=TX_FIXTURES.map(f=>'<option value="'+f[0]+'">'+f[0]+' · '+esc(TX_L(f[2],f[3]))+'</option>').join('');el.value=S.commerce.fixture;el.onchange=e=>txUseFixture(e.target.value)}
 const b=$('#salesTransition');if(b)b.onclick=txTransition;
 const j=$('#salesJump');if(j)j.onclick=()=>{if(route!=='home')go('home');const z=$('#tx-commercial'),m=$('#app main');if(z&&m)m.scrollTop=z.offsetTop-m.offsetTop}
}

