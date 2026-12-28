{
const $=id=>document.getElementById(id),RM=matchMedia('(prefers-reduced-motion:reduce)').matches,ALL=[...ITEMS,GOLD,WARD],byId=Object.fromEntries([...ALL,...CRAFTED].map(i=>[i.id,i]));
// ---- Збереження ----
const S=Object.assign({lang:0,snd:true,best:0,games:0,busya:false,coll:{},walk:null},(()=>{try{return JSON.parse(localStorage.getItem('santa-br'))||{}}catch{return{}}})());
const save=()=>{try{localStorage.setItem('santa-br',JSON.stringify(S))}catch{}};
// репліки з ALT чергуються й пам'ятають, на чому зупинилися минулої гри
const t=k=>{const a=ALT[k];if(!a||!a.length)return TXT[k][S.lang];S.alt=S.alt||{};const n=a.length+1,i=S.alt[k]=((S.alt[k]??Math.floor(Math.random()*n))+1)%n;return(i?a[i-1]:TXT[k])[S.lang]},plural=(n,a)=>{if(S.lang)return n+' '+(Math.abs(n)===1?a[3]:a[4]);const m=Math.abs(n),x=m%10,y=m%100;return n+' '+(x===1&&y!==11?a[0]:x>1&&x<5&&(y<12||y>14)?a[1]:a[2])},coins=n=>plural(n,['монета','монети','монет','coin','coins']),spots=n=>plural(n,['місце','місця','місць','space','spaces']);
let ren,scene,home,cam,world,aerial,sky,snow,player,busya,santa,cur,W=null,shift=0,shiftTo=0,yaw=0,yawTo=0,busy=false;
const time={v:0},tw=[],cp=V(0,3,14),cl=V(0,2,0),cpT=V(0,3,14),clT=V(0,2,0);let camMode='menu',damp=2.2,mode='off',goal=null,keys={},head=Math.PI;
const tween=(d,f,g)=>new Promise(r=>tw.push({t:0,d,f,r,g})),wait=(d,g)=>tween(d,null,g),ease=x=>x<.5?2*x*x:1-(2-2*x)**2/2;

// ---- Інтерфейс ----
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
let resolver=null,cardBack=null;
// кнопки завжди на екрані: гортається тільки текст. Нове повідомлення чекає, поки закриють попереднє
let cardQ=Promise.resolve();
function card(o){if(!resolver)return card1(o);const p=cardQ.then(()=>card(o));return p}
function card1(o){ // {title,text,hint,meta,btns:[[id,текст,головна]]}
 const c=$('card');c.innerHTML='<div class="tx">'+(o.title?`<h2>${esc(o.title)}</h2>`:'')+(o.text?`<p>${esc(o.text)}</p>`:'')+(o.hint?`<p class="hint">${esc(o.hint)}</p>`:'')+(o.meta?`<p class="meta">${o.meta}</p>`:'')+`</div><div class="btns">${o.btns.map(b=>`<button data-r="${b[0]}" class="${b[2]?'main':''}">${esc(b[1])}</button>`).join('')}</div>`;
 c.classList.toggle('many',o.btns.length>2);c.hidden=false;c.scrollTop=0;pad();fit();{const x=c.querySelector('.tx'),f=()=>x.classList.toggle('more',x.scrollHeight-x.clientHeight-x.scrollTop>6);x.scrollTop=0;x.onscroll=f;f()}cardBack=o.back||o.btns[o.btns.length-1][0];return cardQ=new Promise(r=>{resolver=v=>{resolver=null;c.hidden=true;shiftTo=0;r(v)}})}
// якщо подія зламалася, гра не завмирає: повертаємо керування
addEventListener('unhandledrejection',e=>{console.error(e.reason);if(!W||W.over||!$('menu').hidden||mode==='roam')return;if(resolver)resolver(cardBack);if(sheetR)closeSheet(sheetBack);kill('talk');lookAtItem=null;tapTo=null;spinM=null;endBusy()});
const fit=()=>{const h=$('stage').clientHeight;shiftTo=$('card').hidden?0:$('card').offsetHeight/h*.5};
$('card').addEventListener('click',e=>{const b=e.target.closest('[data-r]');if(b&&resolver){AU.play('tap');resolver(b.dataset.r)}});
let toastT=0;function toast(s,d=4){$('toast').textContent=s;$('toast').classList.add('on');toastT=d}
function hud(){$('hud').hidden=!W||W.over;pad();if(!W){shown=null;return}wallet();$('sackN').textContent=`${t('sack')} ${used()}/${BAG}`;$('backB').textContent='← '+t('back');$('mapB').textContent=t('map');if(W.ride!=null&&!(W.bag.includes(W.ride)&&canRide(W.ride))){W.ride=null;if(player.rid||parkP)toast(t('onFoot'),5)}const rb=W.ride??rideOf(),q=$('rideB');q.hidden=rb==null;q.textContent=t(W.ride!=null?'rideOff':'ride');if(rb!=null&&!W.rh&&mode==='roam'){W.rh=1;toast(t('rideH'),6)}}
const money=()=>W?(W.gift||0)+(W.sale||0)+W.bonus+W.nose+W.avoid*2+W.extra:0,inSack=()=>W.bag.reduce((a,b)=>a+(defOf(b).seal?0:outOf(b)[2]),0);let shown=null;
let parts=null,partW=null,chipT=0;
function wallet(){const v=money(),k=inSack();if(W.sackV!==k||partW!==W||!$('walS').dataset.l!==!S.lang){W.sackV=k;$('walS').dataset.l=S.lang||'';$('walS').textContent=k?`${k>0?'+':'−'}${Math.abs(k)} ${t('inS1')}`:''}
 const q={gift:W.gift||0,sale:W.sale||0,bonus:W.bonus,nose:W.nose,av:W.avoid*2,ex:W.extra};if(partW!==W){partW=W;parts=q;shown=null}
 if(shown===v)return;const up=shown!==null&&v>shown;shown=v;$('walN').textContent=v;$('walB').setAttribute('aria-label',t('wal')+': '+coins(v));if(up){const b=$('walB');b.classList.remove('up');void b.offsetWidth;b.classList.add('up');const l=[];for(const z in q)if(q[z]>parts[z])l.push(`+${q[z]-parts[z]}`+({bonus:' '+t('gnB'),nose:' '+t('gnN'),av:' '+t('gnA')}[z]||''));$('chip').textContent=l.join(', ');$('chip').classList.add('on');chipT=3.2}parts=q}
function pad(){$('pad').hidden=!(W&&!W.over&&mode==='roam');if(mode!=='roam')$('near').hidden=true}
const thumbs={};let tr,ts,tc;
function thumb(id){if(thumbs[id])return thumbs[id];try{if(!tr){tr=new T3.WebGLRenderer({alpha:true,antialias:true,preserveDrawingBuffer:true});tr.setSize(150,150,false);ts=new T3.Scene();lights(ts,1);tc=new T3.PerspectiveCamera(30,1,.1,30)}
 const m=itemMesh(id);if(m.glow)m.glow.visible=false;m.rotation.y=-.5;ts.add(m);const b=new T3.Box3().setFromObject(m),c=b.getCenter(V(0,0,0)),r=b.getSize(V(0,0,0)).length()*.5;tc.position.set(c.x,c.y+r*.9,c.z+r*3.5);tc.lookAt(c);tr.render(ts,tc);ts.remove(m);return thumbs[id]=tr.domElement.toDataURL()}catch{return''}}
const pic=id=>{const u=thumb(id);return u?`<img src="${u}" alt="">`:'<i></i>'};
let sheetR=null;
let sheetBack='x';
function sheet(title,html,btn,back='x'){sheetBack=back;keys={};$('sheet').innerHTML=`<div class="in"><button class="bk" data-r="${back}">← ${esc(t('back'))}</button><h2 tabindex="-1">${esc(title)}</h2>${html}${btn.map(b=>`<button data-r="${b[0]}" class="${b[2]?'main':''}">${esc(b[1])}</button>`).join('')}</div>`;$('sheet').hidden=false;$('sheet').scrollTop=0;$('sheet').querySelector('h2').focus({preventScroll:true});return new Promise(r=>sheetR=r)}
const closeSheet=v=>{if(!sheetR)return;const r=sheetR;sheetR=null;$('sheet').hidden=true;r(v)};
$('sheet').addEventListener('click',e=>{const y=e.target.closest('[data-toy]');if(y&&W){const b=+y.dataset.toy;return AU.toy(W.items[b].id,outOf(b)[0]==='J',toyN++)}const b=e.target.closest('[data-r]');if(b&&sheetR){AU.play('tap');closeSheet(b.dataset.r)}});
// Кнопка «Назад» у грі та кнопка «назад» самого телефона роблять одне й те саме
function goBack(){if(sheetR)return closeSheet(sheetBack);if(resolver)return resolver(cardBack);if(W&&!W.over&&mode==='roam')pause()}
let trapped=false;
function trap(){try{if(location.hash!=='#gra'){location.hash='gra'}trapped=true}catch{}}
addEventListener('popstate',()=>{if(!trapped||location.hash==='#gra')return;const playing=W&&(!$('menu').hidden?sheetR:true);if(playing||sheetR){goBack();if(W&&$('menu').hidden||sheetR)setTimeout(trap,50);else trapped=false}else trapped=false});

// ---- Прогулянка: випадкові знахідки ----
const used=()=>W?W.bag.reduce((a,i)=>a+defOf(i).size,0):0,defOf=i=>byId[W.items[i].id],outIt=it=>{const o=[...byId[it.id].o[it.o]];if(it.plus)o[2]=Math.max(1,o[2])+it.plus;if(it.q>=0&&QUIP[o[0]]){const p=QUIP[o[0]],x=p[it.q%p.length];o[3]+=' '+x[0];o[4]+=' '+x[1]}return o},outOf=i=>outIt(W.items[i]);
function roll(d,z){const w=d.o.map(o=>o[1]*(z<-117&&(o[0]==='T'||o[0]==='G')?1.6:1));let r=Math.random()*w.reduce((a,b)=>a+b,0);for(let i=0;i<w.length;i++)if((r-=w[i])<0)return i;return 0}
const clear=(x,z,r)=>OBS.every(o=>Math.hypot(o[0]-x,o[1]-z)>o[2]+r);
const FIND=ITEMS.filter(d=>d.z);
// речі з останніх прогулянок не повторюються, поки є свіжіші
function pickItem(zn,used){const d=pick1(zn,used);S.last=[...(S.last||[]).filter(i=>i!==d.id),d.id].slice(-46);return d}
function pick1(zn,used){const L=new Set(S.last||[]),q=ITEMS.filter(d=>d.z.includes(zn)&&!used.has(d.id)&&!L.has(d.id));if(q.length>2)return q[Math.floor(Math.random()*q.length)];const p=ITEMS.filter(d=>d.z.includes(zn)&&!used.has(d.id));return p[Math.floor(Math.random()*p.length)]||FIND[Math.floor(Math.random()*FIND.length)]}
const mk=(d,k)=>{const [x,z,s]=SPOTS[k];return{id:d.id,o:roll(d,z),x,z,s,k,st:0,q:Math.random()<.5?Math.floor(Math.random()*420):-1,v:Math.random()<.4?Math.floor(Math.random()*SEEN.length):-1}};
// Санта губить тільки нові загорнуті подарунки; частина місць дістається їм
const skin=i=>i.id==='gift'?WRAPS[Math.max(0,i.k)%4]:i.id;
function wrapUp(i){const d=byId.gift;Object.assign(i,{id:'gift',o:roll(d,0),q:-1,v:-1});return i}
function santaDrop(L,n){L.filter(i=>i.ev==='elf'&&!i.seen).forEach(wrapUp);const c=L.filter(i=>!i.st&&!i.ev&&!i.seen&&i.id!=='gift'&&i.id!=='gold'&&i.id!=='wardrobe').sort(()=>Math.random()-.5);c.slice(0,Math.max(0,n-L.filter(i=>i.id==='gift'&&!i.st).length)).forEach(wrapUp)}
function newWalk(){
 const usedIds=new Set(),ks=SPOTS.map((_,k)=>k).sort(()=>Math.random()-.5).slice(0,FINDS).sort((a,b)=>a-b),items=ks.map(k=>{const d=pickItem(SPOTS[k][3],usedIds);usedIds.add(d.id);return mk(d,k)});
 // посуд або чашки: приблизно кожна десята знахідка
 if(!items.some(i=>i.id==='cups'||i.id==='dishes')){const k=Math.floor(Math.random()*items.length);items[k]=mk(byId[Math.random()<.5?'cups':'dishes'],items[k].k)}
 const rare=i=>i.id==='gold'||i.id==='wardrobe',put=(p,ok,ev)=>{if(Math.random()>=p)return;const c=items.filter(i=>!i.ev&&!rare(i)&&ok(i.k,i));if(c.length)c[Math.floor(Math.random()*c.length)].ev=ev},home=k=>k>=4&&k<=6,main=k=>k<12;
 if(Math.random()<RARE_BOOKS)items[Math.floor(Math.random()*items.length)].id='gold';
 if(Math.random()<RARE_WARDROBE){const c=items.filter(i=>i.k<20&&i.id!=='gold');c[Math.floor(Math.random()*c.length)].id='wardrobe'}
 items.forEach(i=>{if(rare(i))i.o=0});
 put(NEIGHBOR,home,'neighbor');put(RIVAL,k=>main(k)&&!home(k)||k>19&&k<24,'rival');put(ELF,k=>!home(k)&&k<20,'elf');put(CAT,k=>k<20&&!home(k),'cat');put(RACCOON,k=>k>18&&k<26||k<4,'raccoon');put(RATS,main,'rats');santaDrop(items,GIFT_N);
 return{v:2,items,bag:[],given:0,drops:0,out:0,sale:0,met:{},sn:0,avoid:0,streak:0,bonus:0,extra:0,nose:0,gift:0,ts:0,dog:0,looked:0,brought:0,fast:false,p:[1.1,8,Math.PI]}}
// прогулянки з першої версії: зберігаємо мішок і бали, речі розкладаємо наново
function upgrade(o){if(!o||o.v===2)return o;try{const w=newWalk();for(const b of o.bag){w.bag.push(w.items.length);w.items.push({...o.items[b],x:0,z:0,s:1,st:2,ev:null})}for(const k of['avoid','streak','bonus','extra','nose'])w[k]=o[k]||0;w.looked=o.i||0;return w}catch{return null}}
function saveW(){if(!W||W.over)return;S.walk={...W,items:W.items.map(({m,ratty,...x})=>x),p:[player.position.x,player.position.z,head]};save()}
const actors=[];
function clearItems(){bigT=null;ship=null;while(actors.length){const a=actors.pop();a.parent&&a.parent.remove(a)}}
function addItem(it){const san=it.id==='gift',m=itemMesh(skin(it)),sc=it.id==='sofa'||it.id==='wardrobe'?1:1.15;m.position.set(it.x,.02,it.z);m.rotation.y=it.s>0?-.22:.22;m.scale.setScalar(sc);m.sh=shadow(1.7,1.3);m.add(m.sh);
  const gl=new T3.Sprite(new T3.SpriteMaterial({map:softTex,color:0xffdf9a,blending:T3.AdditiveBlending,transparent:true,opacity:.35,depthWrite:false}));gl.scale.set(2.7,2.1,1);gl.position.set(0,.5,-.45);m.add(gl);if(san){gl.material.color.set(0xffe9b0);gl.material.opacity=.85;gl.scale.set(3.6,3.2,1);const f=it.x*3;tween(1e6,(k,q)=>{gl.material.opacity=.55+Math.sin(q*2.2+f)*.18},'r')}m.halo=gl;it.m=m;scene.add(m);actors.push(m);return m}
const isP=b=>{const d=defOf(b);return d.san||!d.seal&&'TG'.includes(outOf(b)[0])},tally=()=>{const p=W.bag.filter(isP).length;return[p,W.bag.filter(b=>!isP(b)&&!defOf(b).seal).length]};
const isRare=i=>i.id==='gold'||i.id==='wardrobe',price=b=>Math.max(1,outOf(b)[2]),tradable=()=>W.bag.filter(b=>!isRare(W.items[b]));
// Санта губить ще подарунки, а сусіди виносять ще старих речей. Щоразу більше шансів, що серед них скарб
function refill(){const p=player.position,act=W.items.filter(i=>i.st===0),busyK=new Set(act.map(i=>i.k)),have=new Set(act.map(i=>i.id)),ks=SPOTS.map((_,k)=>k).filter(k=>!busyK.has(k)&&Math.hypot(SPOTS[k][0]-p.x,SPOTS[k][1]-p.z)>12).sort(()=>Math.random()-.5).slice(0,Math.max(0,Math.min(12,FINDS-act.length)));W.out=0;if(!ks.length)return;
 const nw=ks.map(k=>{const d=pickItem(SPOTS[k][3],have);have.add(d.id);return mk(d,k)}),ev=(p,e)=>{const c=nw.filter(i=>!i.ev&&!(i.k>=4&&i.k<=6)&&i.k<20);if(Math.random()<p&&c.length)c[Math.floor(Math.random()*c.length)].ev=e};let rare=act.some(isRare);
 if(!rare&&Math.random()<DROP+DROP_UP*W.drops+GIFT_UP*W.given){const w=nw.filter(i=>i.k<20),g=w.length&&Math.random()<.5?w[0]:nw[0];g.id=g===w[0]&&Math.random()<.6?'wardrobe':'gold';g.o=0;g.ev=null;rare=true;W.shine=1}
 nw.forEach(i=>{if(isRare(i))i.ev='x'});{const c=nw.filter(i=>!i.ev&&i.k>=4&&i.k<=6);if(c.length&&Math.random()<.7)c[0].ev='neighbor'}ev(.35,'rival');ev(.3,'elf');ev(.4,'cat');nw.forEach(i=>{if(i.ev==='x')i.ev=null});
 santaDrop(nw,Math.ceil(nw.length/4));W.drops++;nw.forEach(i=>{W.items.push(i);addItem(i)});AU.play('bells');flySanta();toast(t(rare?'dropR':'drop'),7)}
const give2=b=>{W.bag=W.bag.filter(x=>x!==b);W.items[b].st=4;W.out++;hud()};
function placeItems(){clearItems();npc.length=0;W.items.forEach(it=>{if(it.st)return;addItem(it);
  if(it.ev==='raccoon'){const a=makeRaccoon();a.position.set(it.x-it.s*.75,0,it.z-1.35);a.rotation.y=.12;a.scale.setScalar(1.1);scene.add(a);actors.push(a);tween(1e6,(k,s)=>{const c=Math.sin(s*2.4);a.donut.position.y=1.08+Math.max(0,c)*.1;a.donut.position.z=.26-Math.max(0,c)*.02;a.head.rotation.x=.12+Math.sin(s*14)*.05*(c>.3);a.head.rotation.y=Math.sin(s*.7)*.3},'r')}
  if(it.ev==='cat'){const a=makeCat();a.position.set(it.x-it.s*.3,0,it.z+1.05);a.rotation.y=-it.s*.25;a.scale.setScalar(1.25);scene.add(a);actors.push(a);it.m.cat=a;tween(1e6,(k,s)=>{a.paw.rotation.x=-.9+Math.sin(s*2.1)*.5;a.paw.rotation.z=-it.s*.6;a.head.rotation.y=Math.sin(s*.9)*.35},'r')}});
 // перехожі
 const ts=makeTsylia();ts.gait=0;ts.position.set(.6,0,-22);ts.path=[[.6,-20],[.6,-43]];ts.kind='ts';const w=makePasser(1);w.gait=0;w.position.set(.2,0,-70);w.path=[[.2,-62],[.2,-112]];w.kind='do';const d=makeDog();d.position.set(.9,0,-1);d.position.set(.75,-.0,.9);d.gait=0;d.scale.setScalar(1.1);w.add(d);w.dog=d;w.arms[1].rotation.x=-.5;const po=makePasser(3);po.gait=0;po.position.set(18,0,-46.9);po.path=[[18,-46.9],[-16,-46.9]];po.kind='po';const fi=makeFisher();fi.gait=0;fi.position.set(3,0,-157.5);fi.rotation.y=Math.PI/2;fi.path=[[3,-157.5],[3,-157.5]];fi.kind='fi';fi.fix=Math.PI/2;const tk=makeTackle();tk.position.set(3,0,-157.5);scene.add(tk);actors.push(tk);
 for(const [k,x,z,a] of STALLS){const g=makeStall(k);g.position.set(x,0,z);g.rotation.y=a;scene.add(g);actors.push(g);if(k==='tr')bigT=g;let n=null;if(k==='ba')n=makeRival();if(k==='mk')n=makePasser(0);if(k==='co')n=makePasser(1);if(n){n.gait=0;const c=Math.sin(a),e=Math.cos(a),q=k==='ba'?0:-.45;n.position.set(x+c*q,0,z+e*q);n.rotation.y=a;scene.add(n);actors.push(n)}
  const pt={position:V(x,0,z),kind:k,still:1,n,g,a,r:STALLS.find(q=>q[0]===k)[4]};npc.push(pt);if(k==='sn')g.stage.forEach((m,i)=>m.visible=i<W.sn)}
 for(const n of[ts,w,po,fi]){n.leg=0;scene.add(n);actors.push(n);npc.push(n)}
 for(const n of npc){const id=W.rides&&W.rides[n.kind];if(id)n.path&&!n.fix?mount(n,id):park(n,id)}
 const g=new T3.Sprite(new T3.SpriteMaterial({map:softTex,color:0xffdf9a,blending:T3.AdditiveBlending,transparent:true,depthWrite:false}));g.scale.set(5,5,1);g.position.set(-.9,4.35,-79);scene.add(g);actors.push(g);let lt=0;tween(1e6,(k,s)=>{const n=player.position.z<-68&&player.position.z>-90&&Math.abs(player.position.x)<16;g.material.opacity=n&&Math.sin(s*17)*Math.sin(s*5.3)*Math.sin(s*2)>.12?1:.05;if(n&&!lt&&mode==='roam'){lt=1;toast(t('lampy'),4)}},'r')}
const npc=[];

// ---- Рух ----
let move=null;
const walkTo=(x,z,sp=3.1)=>new Promise(r=>move={x,z,sp,r});
function gait(o,dt,moving,k=1){o.gait+=dt*(moving?9*k:0);const a=moving?Math.sin(o.gait)*.62:0;o.legs.forEach((l,i)=>{const s=o.legs.length>2?((i===0||i===3)?1:-1):(i?1:-1);l.rotation.x+=(a*s-l.rotation.x)*Math.min(1,dt*14)});o.arms&&!o.pushing&&o.arms.forEach((l,i)=>l.rotation.x+=(a*(i?-1:1)*.8-l.rotation.x)*Math.min(1,dt*14))}
const turn=(o,to,dt,s=7)=>{let d=(to-o.rotation.y)%(2*Math.PI);if(d>Math.PI)d-=2*Math.PI;if(d<-Math.PI)d+=2*Math.PI;o.rotation.y+=d*Math.min(1,dt*s)};
let stepA=0,lookAtItem=null,bigT=null,hop=0,stuck=0;
// ---- Катання ----
const canRide=b=>!!RIDES[W.items[b].id]&&outOf(b)[0]!=='J',rideOf=()=>W.bag.find(canRide);
function mount(g,id){unmount(g);const r=RIDES[id],m=itemMesh(id);m.rotation.y=-Math.PI/2;m.position.set(0,-r.h,r.z);g.add(m);g.veh=m;g.rid=id;g.position.y=r.h;if(g.dog)g.dog.position.y=-r.h;if(g.cart)g.cart.position.set(0,-r.h,-2.6)}
function unmount(g){if(!g.rid)return;g.remove(g.veh);g.veh=g.rid=null;g.position.y=0;g.legs.forEach(l=>l.rotation.x=0);g.arms.forEach(a=>a.rotation.x=g.pushing?-1.25:0);if(g.dog)g.dog.position.y=0;if(g.cart)g.cart.position.set(0,0,0)}
// ноги крутять педалі, відштовхуються або відпочивають на санчатах
function pose(g,dt,mv){const r=RIDES[g.rid];if(mv)g.gait+=dt*(r.p==='kick'?5:9);const s=Math.sin(g.gait);g.legs.forEach((l,i)=>{const a=r.p==='sit'?-1.4:r.p==='pedal'?-.75+(i?s:-s)*.42:i&&mv?s*.6:.05;l.rotation.x+=(a-l.rotation.x)*Math.min(1,dt*14)});g.arms.forEach(a=>a.rotation.x+=(r.a-a.rotation.x)*Math.min(1,dt*10));g.position.y=r.h+(mv?Math.abs(Math.sin(time.v*11))*.015:0)}
const stride=(g,dt,mv,k)=>g.rid?pose(g,dt,mv):gait(g,dt,mv,k),bell=id=>id==='bike'||id==='n_scooter'?AU.toy('bike',false,0):AU.play('bells');
function park(n,id){const g=n.n||n,m=itemMesh(id);if(n.parked)scene.remove(n.parked);const o={fi:[-.4,1.9],ba:[1.6,.3],mk:[.1,2.6],co:[2.4,0]}[n.kind]||[1,0];m.position.set(g.position.x+o[0],0,g.position.z+o[1]);m.rotation.y=.6;scene.add(m);actors.push(m);n.parked=m}
const glide=(g,x,z,sp)=>{const a=g.position.clone(),d=Math.hypot(x-a.x,z-a.z),h=Math.atan2(x-a.x,z-a.z);return tween(d/sp,k=>{g.position.x=a.x+(x-a.x)*k;g.position.z=a.z+(z-a.z)*k;turn(g,h,lastDt,6);pose(g,lastDt,true);g.dog&&gait(g.dog,lastDt,true,2)},'r')};
// отримали транспорт у подарунок: коло пошани й гайда кататися
async function rideAway(n,id,bad){const g=n.n||n,p=player.position,w=W,h={x:g.position.x,z:g.position.z,a:g.rotation.y},fixed=n.still||n.fix;kill('talk');n.away=1;mount(g,id);bell(id);toast(t(bad?'rd_bad':'rd_'+id),6);if(busya.visible){busya.mode='jump';AU.play('bark')}
 // місце для кола: на доріжці й не на гравцеві
 let c=null;for(let i=0;i<16&&!c;i++){const a=i*.393,x=h.x+Math.sin(a)*1.4,z=h.z+Math.cos(a)*1.4;if(inside(x,z,-.9)&&Math.hypot(x-p.x,z-p.z)>2.5)c=[x,z]}if(!c)c=[h.x,h.z+1.4];
 const d=Math.hypot(p.x-c[0],p.z-c[1])||1;let b=5.4;while(b>2.4&&!inside(p.x+(p.x-c[0])/d*b,p.z+(p.z-c[1])/d*b,2))b-=.4;cpT.set(p.x+(p.x-c[0])/d*b,3.9,p.z+(p.z-c[1])/d*b);clT.set(c[0],.9,c[1]);const a0=Math.atan2(h.x-c[0],h.z-c[1]),n0=bad?3:1;
 await tween(n0*2.4,k=>{const a=a0+k*6.283*n0;g.position.x=c[0]+Math.sin(a)*1.4;g.position.z=c[1]+Math.cos(a)*1.4;g.rotation.y=a+1.57;pose(g,lastDt,true)},'r');if(W!==w)return;
 if(bad){unmount(g);g.position.set(h.x,0,h.z);g.rotation.y=h.a;n.away=0;return}
 W.rides={...W.rides,[n.kind]:id};const far=n.path&&!fixed&&(Math.hypot(n.path[0][0]-p.x,n.path[0][1]-p.z)>Math.hypot(n.path[1][0]-p.x,n.path[1][1]-p.z)?0:1),pts=fixed?[...TRIPS[n.kind],[h.x,h.z]]:[n.path[far]];
 (async()=>{for(const q of pts){await glide(g,q[0],q[1],6);if(W!==w)return}if(fixed){unmount(g);g.rotation.y=h.a;park(n,id)}else n.leg=1-far;n.away=0})();
 await tween(2.3,()=>clT.lerp(V(g.position.x,1,g.position.z),Math.min(1,lastDt*7)),'talk')}
// гравець: сісти, злізти; під час розмов транспорт чекає поруч
let parkP=null;
function setRide(b){W.ride=b;hud();if(b==null)return;const id=W.items[b].id;bell(id);toast(t(busya.visible?'rideGo':'rideGo1'),4);if(busya.visible)setTimeout(()=>AU.play('bark'),300)}
function syncRide(){const p=player,on=W&&!W.over&&W.ride!=null;if(on&&!(W.bag.includes(W.ride)&&canRide(W.ride))){W.ride=null;if(mode==='roam')hud();toast(t('onFoot'),5);return syncRide()}
 const id=on&&mode==='roam'?W.items[W.ride].id:null;if(id===(p.rid||null))return;if(parkP){parkP.parent&&parkP.parent.remove(parkP);parkP=null}if(id)return mount(p,id);unmount(p);
 if(on){const i=W.items[W.ride].id,r=p.rotation.y;parkP=itemMesh(i);parkP.position.set(p.position.x-Math.cos(r)*1.1,0,p.position.z+Math.sin(r)*1.1);parkP.rotation.y=r-Math.PI/2;scene.add(parkP);actors.push(parkP)}}
// хоч одні справні колеса чи полозки мають трапитися за прогулянку
function rideDrop(w){if(w.rd)return w;w.rd=1;if(w.items.some(i=>RIDES[i.id]&&(i.st===0||w.bag.includes(w.items.indexOf(i)))&&byId[i.id].o[i.o][0]!=='J'))return w;const c=w.items.filter(i=>!i.st&&!i.ev&&!i.seen&&i.id!=='gift'&&!isRare(i)),n=c.filter(i=>i.k<7);const L=n.length?n:c;if(L.length){const d=byId[Math.random()<.5?'bike':'sled'],i=L[Math.floor(Math.random()*L.length)];Object.assign(i,{id:d.id,o:d.o.findIndex(o=>o[0]==='G'),q:-1,v:-1})}return w}
// ---- Вільна прогулянка ----
const inside=(x,z,m=0)=>WALK.some(w=>x>w[0]-m&&x<w[1]+m&&z>w[2]-m&&z<w[3]+m);
// якщо попереду авто чи дерево, самі обходимо його збоку
let bias=1;
function step(dx,dz){const p=player.position,x=p.x,z=p.z,L=Math.hypot(dx,dz);let best=0,bx=x,bz=z;const nr=(a,b,q)=>Math.hypot(a-x,b-z)<q&&(a-x)*dx+(b-z)*dz>0,face=W.items.some(i=>i.st===0&&i.m&&nr(i.x,i.z,1.7))||npc.some(n=>nr(n.position.x,n.position.z,(n.r||.4)+1));for(const a of face?[0]:[0,.6*bias,-.6*bias,1.15*bias,-1.15*bias,1.6*bias]){const c=Math.cos(a),s=Math.sin(a);p.x=x;p.z=z;step1(dx*c+dz*s,dz*c-dx*s);const g=Math.hypot(p.x-x,p.z-z);if(g>best+.001){best=g;bx=p.x;bz=p.z;if(a)bias=Math.sign(a)}if(best>L*.6)break}p.x=bx;p.z=bz;return best}
for(const q of STALLS)OBS.push([q[1],q[2],q[4]]);
function step1(dx,dz){const p=player.position,ox=p.x,oz=p.z;let x=ox+dx,z=oz+dz;const push=(a,b,r)=>{const ex=x-a,ez=z-b,d=Math.hypot(ex,ez),R=r+.36;if(d<R&&d>.001){x=a+ex/d*R;z=b+ez/d*R}};
 for(const o of OBS)if(Math.abs(o[0]-x)<3&&Math.abs(o[1]-z)<3)push(...o);for(const it of W.items)if(it.st===0&&it.m)push(it.x,it.z,.75);for(const n of npc)if(!n.still&&n.visible)push(n.position.x,n.position.z,.4);
 if(!inside(x,z)){if(inside(x,oz))z=oz;else if(inside(ox,z))x=ox;else{x=ox;z=oz}}
 p.x=x;p.z=z;return Math.hypot(x-ox,z-oz)}
function roam(dt){const p=player.position,v=((W.fast?6.4:5.4)+(W.hot>0?1.6:0)+Math.min(2.4,Math.max(0,runT-1.2)*1.2))*(player.rid?RIDES[player.rid].v:1)*dt;let mv=false;if(W.hot>0)W.hot-=dt;W.t=(W.t||0)+dt;
 if(keys.L)head+=dt*1.9;if(keys.R)head-=dt*1.9;
 if(keys.F){goal=null;mv=step(Math.sin(head)*v,Math.cos(head)*v)>v*.12}
 else if(goal){const dx=goal.x-p.x,dz=goal.z-p.z,d=Math.hypot(dx,dz),a=Math.atan2(dx,dz);let q=(a-head)%(2*Math.PI);if(q>Math.PI)q-=2*Math.PI;if(q<-Math.PI)q+=2*Math.PI;if(!keys.L&&!keys.R)head+=q*Math.min(1,dt*2.4);
  const gd=goal.it?2.1:goal.n?(goal.n.r||.4)+2.1:.3;if(goal.n&&!goal.n.still){goal.x=goal.n.position.x;goal.z=goal.n.position.z}if(d<(goal.md??1e9)-.05){goal.md=d;goal.mt=0}else if((goal.mt=(goal.mt||0)+dt)>.7){goal=null;return near(dt),world2(dt),false}if(d<gd){const g=goal;goal=null;if(g.it&&g.it.st===0)return void inspect(g.it);if(g.n)return void talk(g.n)}else{const m=step(dx/d*Math.min(v,d),dz/d*Math.min(v,d));mv=m>v*.12;stuck=m<v*.3?stuck+dt:0;if(stuck>.8){stuck=0;goal=null}turn(player,a,dt)}}
 if(keys.F||!goal)turn(player,head,dt,9);
 runT=mv?runT+dt:0;if(mv&&!player.rid){stepA+=dt;if(stepA>.36){stepA=0;AU.play('step')}}
 near(dt);world2(dt);return mv}
let runT=0,nearO=null,lastPl='',saveT=0;
function near(dt){const p=player.position;let best=null,bd=4.2;for(const it of W.items)if(it.st===0&&it.m){const d=Math.hypot(it.x-p.x,it.z-p.z);if(d<bd){bd=d;best={it}}
   if(it.ev==='rats'&&!it.ratty&&d<11){it.ratty=1;const ax=it.k<12;for(let k=0;k<3;k++)run('rat',V(it.x-7,0,it.z+4-k*.5),V(it.x+(ax?2:6),0,it.z+2.4-k*.7),3,.2+k*.35,1.35);toast(t('rat'),4);AU.play('mouse')}
   if(it.ev==='raccoon'&&!it.ratty&&d<7){it.ratty=1;toast(t('rac'),5)}}
 for(const n of npc){const d=Math.hypot(n.position.x-p.x,n.position.z-p.z);if(d<(n.kind==='tr'?5.4:4.7)&&d<bd+.6&&!(n.done>1)&&!n.away){bd=d;best={n}}}
 const id=best?(best.it?best.it.k+best.it.id:best.n.kind):'';if(id!==(nearO&&nearO.key)){nearO=best?{...best,key:id}:null;const b=$('near');b.hidden=!best;if(best){b.textContent=best.it?`${t('look')}: ${(best.it.id==='gold'?byId.books:byId[best.it.id]).n[S.lang]}`:TXT[best.n.kind+'L']?t(best.n.kind+'L'):`${t('talk')}: ${t(best.n.kind+'T')}`;AU.play('tap');const g=best.it;if(g&&busya.visible&&!g.h&&!g.seen&&g.id!=='gift'){g.h=1;const k=Math.random()<.13?'TGJX'[Math.floor(Math.random()*4)]:isRare(g)?'T':outIt(g)[0];toast(t('h'+k),3.5);if(k==='T')AU.play('bark');if(k==='X')AU.play('grr')}}}
 else if(best&&$('near').hidden)$('near').hidden=false;
 if(best&&best.it&&busya.visible&&!busya.free&&!moving){busya.target.set(best.it.x-best.it.s*.7,0,best.it.z+.8);busya.look=best.it.m.position;busya.mode='sniff'}
 const pl=placeOf(p.x,p.z);if(pl!==lastPl){lastPl=pl;toast(t(pl),4)}
 if((saveT+=dt)>3){saveT=0;saveW()}}
// ---- Життя вулиці ----
let amb=6,flakeN=5,truckT=45,bringT=22,flake=null,truck=null;
function world2(dt){const p=player.position,main=Math.abs(p.x)<17&&p.z>-116&&p.z<16;
 for(const n of npc){if(n.still||n.away)continue;const d=Math.hypot(n.position.x-p.x,n.position.z-p.z);if(n.fix){turn(n,d<4.3&&!(n.done>1)?Math.atan2(p.x-n.position.x,p.z-n.position.z):n.fix,dt,4);gait(n,dt,false);continue}if(d<4.3&&!(n.done>1)){turn(n,Math.atan2(p.x-n.position.x,p.z-n.position.z),dt,5);stride(n,dt,false);n.dog&&gait(n.dog,dt,false)}else{const g=n.path[n.leg],dz=g[1]-n.position.z,dx=g[0]-n.position.x,l=Math.hypot(dx,dz);if(l<.3)n.leg=1-n.leg;else if(d>1){const s=Math.min(l,dt*(n.rid?3.8:1.15));n.position.x+=dx/l*s;n.position.z+=dz/l*s;turn(n,Math.atan2(dx,dz),dt,4)}stride(n,dt,true,.6);n.dog&&gait(n.dog,dt,true,n.rid?2:1.1)}if(n.dog)n.dog.tail.rotation.z=Math.sin(time.v*11)*.6}
 if((amb-=dt)<0){amb=11+Math.random()*13;const w=p.z<-116;AU.play((w?['a_horn','a_gull','a_wind','a_chime']:['a_bell','a_wind','a_dog','a_car','a_chime','a_laugh'])[Math.floor(Math.random()*(w?4:6))])}
 // велика сніжинка, яку можна впіймати
 if(!flake&&(flakeN-=dt)<0){flakeN=16+Math.random()*14;const a=head+rr(-.35,.35),x=p.x+Math.sin(a)*8,z=p.z+Math.cos(a)*8;if(inside(x,z)){flake=new T3.Sprite(new T3.SpriteMaterial({map:flakeTex,transparent:true,depthWrite:false}));flake.scale.setScalar(.75);flake.position.set(x,5.5,z);flake.x=x;scene.add(flake)}}
 if(flake){flake.position.y=Math.max(1.1,flake.position.y-dt*.62);flake.position.x=flake.x+Math.sin(time.v*1.3)*.5;flake.material.rotation+=dt*.7;flake.life=(flake.life||0)+dt;const d=Math.hypot(flake.position.x-p.x,flake.position.z-p.z);if(d<1.3&&flake.position.y<2.6){W.gift++;AU.play('flake');toast(t('flk'),2.5);scene.remove(flake);flake=null}else if(flake.life>20||d>22){scene.remove(flake);flake=null}}
 if(!truck&&(truckT-=dt)<0){const c=W.items.filter(i=>i.st===0&&i.k<7&&!i.ev&&i.id!=='gold'&&i.id!=='wardrobe'&&p.z-i.z>8&&p.z-i.z<46);if(main){truckT=75+Math.random()*30;truckEvent(c.length&&Math.random()<.7?c[Math.floor(Math.random()*c.length)]:null)}else truckT=6}
 ships(dt);
 if((bringT-=dt)<0){const c=SPOTS.map((q,k)=>k).filter(k=>k<20&&!W.items.some(i=>i.k===k&&i.st===0)&&(q=>{const d=Math.hypot(q[0]-p.x,q[1]-p.z),a=Math.cos(Math.atan2(q[0]-p.x,q[1]-p.z)-head);return d>5&&d<24&&a>.35})(SPOTS[k]));if(W.brought<14&&c.length){bringT=38+Math.random()*25;bringEvent(c[Math.floor(Math.random()*c.length)])}else bringT=4}
 if(W.items.filter(i=>i.st===0).length<4&&W.t>8||W.out>=4)refill();
 if(!S.busya&&(W.looked>=1||W.t>30)&&!W.meet){W.meet=1;meetBusya()}}
// ---- Затока: кораблі й салют ----
let shipN=18,ship=null,fwN=70;
function ships(dt){const p=player.position,see=p.z<30&&Math.abs(p.x)<16||p.z<-116;if(!ship&&(shipN-=dt)<0){if(!see)shipN=5;else{shipN=35+Math.random()*30;const k=Math.random()<.5?1:0,d=Math.random()<.5?1:-1,x0=-d*(p.z<-116?95:60),z=k?-216:-262;ship=makeShip(k);ship.scale.setScalar(k?1.5:1.15);ship.rotation.y=d>0?0:Math.PI;scene.add(ship);actors.push(ship);AU.play('ship');toast(t('shipT'),4);const T=ship,w=W;tween(k?34:46,(q,s)=>{T.position.set(x0+d*q*(p.z<-116||s>0?Math.abs(x0)*2:0),-1.6+Math.sin(s*.9)*.12,z);T.rotation.z=Math.sin(s*.7)*.012},'r').then(()=>{scene.remove(T);if(W===w)ship=null})}}
 if((fwN-=dt)<0){if(!see)fwN=5;else{fwN=80+Math.random()*50;toast(t('fwT'),4);for(let i=0;i<6;i++)firework(rr(-45,45),rr(17,36),-250,i*.9)}}}
function firework(x,y,z,delay){const c=[0xff5a4e,0xffd35a,0x58c7ff,0x8ff0a0,0xff8ad0][Math.floor(Math.random()*5)],n=44,g=new T3.BufferGeometry(),a=new Float32Array(n*3),v=[];for(let i=0;i<n;i++){const u=Math.random()*6.283,h=Math.random()*2-1,r=Math.sqrt(1-h*h);v.push([Math.cos(u)*r,h,Math.sin(u)*r])}g.setAttribute('position',new T3.BufferAttribute(a,3));const m=new T3.Points(g,new T3.PointsMaterial({color:c,size:2.6,map:softTex,transparent:true,depthWrite:false,blending:T3.AdditiveBlending,fog:false}));m.frustumCulled=false;m.visible=false;m.position.set(x,y,z);scene.add(m);actors.push(m);let b=false;tween(delay+2.4,(k,s)=>{const q=s-delay;if(q<0)return;if(!b){b=true;m.visible=true;AU.play('boom')}const r=15*(1-Math.exp(-q*2.4));for(let i=0;i<n;i++){a[i*3]=v[i][0]*r;a[i*3+1]=v[i][1]*r-q*q*1.7;a[i*3+2]=v[i][2]*r}g.attributes.position.needsUpdate=true;m.material.opacity=Math.max(0,1-q/2.3)},'r').then(()=>{scene.remove(m);g.dispose();m.material.dispose()})}
async function truckEvent(it){const w=W;truck=makeTruck();truck.position.set(-7.25,0,player.position.z+34);truck.rotation.y=0;scene.add(truck);actors.push(truck);carO.visible=false;AU.play('truck');
 const go=(z1,sp)=>{let r;const T=truck;return new Promise(ok=>{tween(1e6,()=>{if(!truck||W!==w)return ok();const p=player.position,bl=Math.abs(p.x+7.25)<2.1&&T.position.z-p.z>0&&T.position.z-p.z<8.5;if(!bl)T.position.z-=sp*lastDt;if(T.position.z<=z1){kill(T);ok()}},T)})};
 await go(it?it.z-3.4:player.position.z-16,8);if(W!==w)return truck=null;if(!it)toast(t('trk0'),4);if(it&&it.st===0&&it.m&&mode==='roam'){it.st=1;AU.play('beep');const m=it.m,a=m.position.clone(),s=m.scale.x;m.sh.visible=m.halo.visible=false;toast(t('trk'),5);await tween(1.3,k=>{m.position.lerpVectors(a,V(-7.25,1.4,truck.position.z+3.2),k);m.position.y+=Math.sin(k*3.14)*2.6;m.rotation.x=k*5;m.scale.setScalar(s*(1-k*.5))});scene.remove(m);AU.play('clatter');saveW();await wait(1)}
 if(W!==w)return truck=null;AU.play('truck');await go(-150,9);if(truck){scene.remove(truck);truck=null}}
async function bringEvent(k){const w=W;w.brought++;const have=new Set(W.items.map(i=>i.id)),it=mk(pickItem(SPOTS[k][3],have),k),own=k>=4&&k<=6&&Math.random()<NB_DUMP,n=own?makeNeighbor():makePasser(Math.floor(Math.random()*4)),side=k<7?[2.1,-.6]:k<12?[-2.6,-.6]:[.2,-1.9],m=itemMesh(it.id);n.gait=0;n.position.set(it.x+side[0],0,it.z+side[1]);scene.add(n);actors.push(n);AU.play('door');m.scale.setScalar(.6);m.position.set(0,.75,.55);n.add(m);n.pushing=1;n.arms.forEach(a=>a.rotation.x=-1.2);if(own){it.dump=1;if(Math.random()<.7)it.ev='neighbor'}toast(t(own?'nbD':'brg'),5);
 await actorWalk(n,it.x+side[0]*.35,it.z+side[1]*.35-.35,1.1);if(W!==w)return;n.remove(m);W.items.push(it);addItem(it);AU.play('pop');n.pushing=0;n.arms[0].rotation.x=0;const T=n;n.rotation.y=Math.atan2(player.position.x-n.position.x,player.position.z-n.position.z);await tween(1.4,(q,s)=>{T.arms[1].rotation.x=-2.7;T.arms[1].rotation.z=Math.sin(s*11)*.35});n.arms[1].rotation.set(0,0,.25);await actorWalk(n,it.x+side[0],it.z+side[1],1.4);n.visible=false}
// камера з-за плеча: видно обличчя того, з ким говоримо
function overCam(p,q){const n=cam.aspect<.75,d=Math.hypot(q.x-p.x,q.z-p.z)||1,c=(q.x-p.x)/d,e=(q.z-p.z)/d,k=n?2.5:1.9,g=p.x>1.9?-1:1;cpT.set(p.x-c*k-e*g*1.05,2,p.z-e*k+c*g*1.05);clT.set(q.x-e*g*.1,1.15,q.z+c*g*.1)}
const rowOf=(b,note)=>`<button data-r="b${b}" class="row">${pic(skin(W.items[b]))}<span>${esc(defOf(b).n[S.lang])}<small>${note}</small></span></button>`,noteOf=b=>defOf(b).seal?'?':coins(price(b));
async function choose(title,note=noteOf){const r=await sheet(title,`<div class="list">${tradable().map(b=>rowOf(b,note(b))).join('')}</div>`,[]);return r[0]==='b'?+r.slice(1):-1}
async function talk(n){if(mode!=='roam'||n.away)return;mode='busy';goal=null;keys={};pad();const p=player.position,q=n.position,k=n.kind;camMode='item';lookAtItem=q;
 if(n.still){await stall(n);lookAtItem=null;if(!W||W.over)return;return endBusy()}
 overCam(p,q);if(!n.dog)AU.play('good');const c=W.met[k]||(k==='ts'?W.ts:k==='do'?W.dog:0)||0;W.met[k]=c+1;n.done=1;
 let txt=t(k+Math.min(k==='ts'?3:2,c+1));if(k==='ts'){if(!c){W.gift+=8;AU.play('coin')}if(c===1)W.fast=true}else{if(!c)W.gift+=k==='do'?5:4;if(n.dog){AU.play('bark');busya.mode='wag'}}
 tween(1e6,()=>turn(n,Math.atan2(p.x-q.x,p.z-q.z),lastDt,6),'talk');const can=tradable().length>0;
 let rode=false,r=await card({title:t(k+'T'),text:txt,back:'ok',btns:can?[['give',t('give'),1],['ok',t('ok')]]:[['ok',t('ok'),1]]});
 if(r==='give'){const b=await choose(t('giveT'));if(b>=0){const o=outOf(b),sn=W.items[b].id==='gift',g=sn||'TG'.includes(o[0]),v=sn?25:g?price(b):3,m=itemMesh(skin(W.items[b])),a=V(p.x,1.1,p.z),z=V(q.x+(p.x-q.x)*.25,1.15,q.z+(p.z-q.z)*.25);give2(b);W.given+=sn?2:1;W.gift+=v;m.scale.setScalar(.5);scene.add(m);actors.push(m);AU.play('pop');await tween(.7,u=>{m.position.lerpVectors(a,z,u);m.position.y+=Math.sin(u*3.14)*.7;m.rotation.y=u*5});n.arms[0].rotation.x=n.arms[1].rotation.x=-1.2;if(g){AU.play('coin');burst(q,12);if(busya.visible)busya.mode='jump'}else AU.play(o[0]==='X'?'mouse':'junk');
   await card({title:t('thx'),text:(sn?sanTxt():t('g'+k+(g?'G':'J')))+' +'+coins(v),hint:t('luck'),btns:[['ok',t('ok'),1]]});scene.remove(m);const v2=sn?sanId:W.items[b].id;if(RIDES[v2]){await rideAway(n,v2,o[0]==='J'&&!sn);rode=true}}}
 if(k==='fi'&&!rode&&(!W.bag.some(b=>W.items[b].id==='fish')||Math.random()<FISH)){if(used()+1>BAG)await card({title:t('fishT'),text:t('fishF'),btns:[['ok',t('ok'),1]]});else{AU.play('splash');await card({title:t('fishT'),text:t('fishB'),btns:[['ok',t('take'),1]]});await gain(byId.fish,roll(byId.fish,0))}}
 kill('talk');n.done=2;setTimeout(()=>n.done=0,k==='ts'&&!c?0:15000);lookAtItem=null;endBusy()}
async function stall(n){const p=player.position,q=n.position,k=n.kind,c=Math.sin(n.a),e=Math.cos(n.a);if(k!=='tr'&&k!=='sn'){const f=k==='ba'?2.3:2.6;await walkTo(q.x+c*f,q.z+e*f,6);cpT.set(p.x+c*2.7+e*1.5,2.25,p.z+e*2.7-c*1.5);clT.set(q.x+c*.4,1.25,q.z+e*.4)}else{const d=Math.hypot(p.x-q.x,p.z-q.z)||1,l=k==='tr'?12:5.4;let u=(p.x-q.x)/d,v=(p.z-q.z)/d;for(const a of[0,.5,-.5,1,-1,1.6,-1.6,2.4,3.1]){const x=u*Math.cos(a)-v*Math.sin(a),z=u*Math.sin(a)+v*Math.cos(a);if(k==='tr'||[2,3.6,5.4].every(m=>clear(q.x+x*m,q.z+z*m,1.1))){u=x;v=z;break}}cpT.set(q.x+u*l+v*1.2,k==='tr'?5.6:2.2,q.z+v*l-u*1.2);clT.set(q.x,k==='tr'?4.2:1.2,q.z)}
 if(k==='mk')return market(n);if(k==='ba')return barter(n);
 if(k==='co'){W.hot=60;AU.play('good');const can=tradable().length>0;if(await card({title:t('coT'),text:t('co1'),back:'ok',btns:can?[['give',t('give'),1],['ok',t('ok')]]:[['ok',t('ok'),1]]})==='give'){const b=await choose(t('giveT'));if(b>=0){const id=W.items[b].id,o=outOf(b),sn=id==='gift',g=sn||'TG'.includes(o[0]),v=sn?25:g?price(b):3;give2(b);W.given+=sn?2:1;W.gift+=v;AU.play(g?'coin':'junk');if(g)burst(p,12);await card({title:t('thx'),text:(sn?sanTxt():t(g?'gcoG':'gcoJ'))+' +'+coins(v),hint:t('luck'),btns:[['ok',t('ok'),1]]});const u=sn?sanId:id;if(RIDES[u])await rideAway(n,u,o[0]==='J'&&!sn)}}return}
 if(k==='tr'){const f=!W.met.tr;W.met.tr=1;AU.play('bells');if(f){W.gift+=5;burst(V(p.x,0,p.z),8)}return card({title:t('trT'),text:t(f?'tr1':'tr2'),btns:[['ok',t('ok'),1]]})}
 if(k==='sn'){for(;;){if(W.sn>=3)return card({title:t('snT'),text:t('sn4'),btns:[['ok',t('ok'),1]]});const m=n.g.stage[W.sn++];m.visible=true;AU.play('pop');await tween(.5,u=>m.scale.setScalar(Math.max(.01,Math.min(1.08,u*1.25))));m.scale.setScalar(1);const last=W.sn===3;if(last){W.gift+=15;AU.play('coin');burst(q,18)}const r=await card({title:t('snT'),text:t('sn'+W.sn),back:'ok',btns:last?[['ok',t('ok'),1]]:[['more',t('snL'),1],['ok',t('back')]]});if(r!=='more')return}}}
// річ, яку дали просто в руки: одразу в мішок
async function gain(d,o){W.items.push({id:d.id,o,x:0,z:0,s:1,k:-1,st:2,seen:1});W.bag.push(W.items.length-1);const u=d.o[o];if(!S.coll[d.id]||u[0]==='T')S.coll[d.id]=u[0];hud();AU.play(u[0]==='T'?'coin':u[0]==='G'?'good':u[0]==='X'?'smell':'junk');if(u[0]==='T')burst(player.position,16);if(u[0]==='X')smell(player.position);await sheet(d.n[S.lang],`<div class="one">${pic(d.id)}</div><p>${esc(u[3+S.lang])}</p><p><b>${u[2]>1?`${t('worth')}: ${coins(u[2])}`:u[2]<0?`${t('minus')} ${coins(u[2]).replace('-','−')}`:t('zero')}</b></p>`,[['x',t('ok'),1]])}
async function market(n){let did=0,toy=null;let f=1,hag=false,first=true;for(;;){const L=tradable();if(!L.length){await card({title:t('mkT'),text:t('mk0'),btns:[['ok',t('ok'),1]]});break}
  // закриті коробки торговець відкриває просто на прилавку
  const est=Math.max(1,Math.round(L.reduce((a,b)=>a+(defOf(b).seal?6:price(b)),0)*f)),r=await card({title:t('mkT'),text:first?t('mk1'):'',meta:`${t('offer')} <b>${coins(est)}</b>`,back:'no',btns:[['all',t('sellAll'),1],...(hag?[]:[['hag',t('hag')]]),['one',t('one')],['no',t('back')]]});first=false;
  if(r==='no')break;if(r==='hag'){hag=true;const y=Math.random()<.6;f=y?1.4:.85;AU.play(y?'good':'hey');await card({title:t('mkT'),text:t(y?'hagY':'hagN'),btns:[['ok',t('ok'),1]]});continue}
  let list=L,sum=est;if(r==='one'){const b=await choose(t('which'));if(b<0)continue;list=[b];sum=Math.max(1,Math.round((defOf(b).seal?6:price(b))*f))}
  for(const b of list){if(RIDES[W.items[b].id]&&outOf(b)[0]!=='J')toy=W.items[b].id;give2(b)}did=1;W.sale+=sum;AU.play('coin');burst(player.position,Math.min(26,8+list.length*3),sum>40);if(busya.visible)busya.mode='jump';const q=t('soldB').split('|');await card({title:t('sold'),text:q[Math.floor(Math.random()*q.length)],meta:`<b>+${coins(sum)}</b>`,btns:[['ok',t('ok'),1]]});if(r==='all')break}
 if(did&&Math.random()<JUNKBACK){const c=ITEMS.filter(d=>!d.seal&&d.id!=='fish'&&d.size<=Math.min(3,BAG-used())&&d.o.some(o=>o[0]==='J'));if(c.length){const d=c[Math.floor(Math.random()*c.length)];AU.play('hey');await card({title:t('jbT'),text:t('jbB'),btns:[['ok',t('ok'),1]]});await gain(d,d.o.findIndex(o=>o[0]==='J'))}}
 if(toy)await rideAway(n,toy);
 if(W.out>=4)refill();
 if(W.back){const b=W.back;W.back=null;if(await card({title:t('mkT'),text:'',back:'no',btns:[['yes',t('backW'),1],['no',t('stay')]]})==='yes')await teleport(...b)}}
async function barter(n){for(;;){if(!tradable().length)return card({title:t('baT'),text:t('ba0'),btns:[['ok',t('ok'),1]]});const ans=await card({title:t('baT'),text:t('ba1'),back:'no',btns:[['y',t('baY'),1],['gift',t('give')],['no',t('back')]]});if(ans==='gift'){const b=await choose(t('giveT'));if(b<0)continue;const id=W.items[b].id,o=outOf(b),fish=id==='fish',sn=W.items[b].id==='gift',g=sn||'TG'.includes(o[0]),v=fish?15:sn?25:g?price(b):3;give2(b);W.given+=sn?2:1;W.gift+=v;AU.play(fish?'gold':g?'coin':'junk');burst(player.position,fish?30:12);await card({title:t('thx'),text:(sn?sanTxt():t(fish?'gbaF':g?'gbaG':'gbaJ'))+' +'+coins(v),hint:t('luck'),btns:[['ok',t('ok'),1]]});if(fish){const c=FIND.filter(d=>!d.seal&&d.size<=BAG-used()&&d.o.some(o=>o[0]==='T')),d=c[Math.floor(Math.random()*c.length)];if(d)await gain(d,d.o.findIndex(o=>o[0]==='T'))}const u=sn?sanId:id;if(RIDES[u])return rideAway(n,u,o[0]==='J'&&!sn);continue}if(ans!=='y')return;
  const b=await choose(t('baW'));if(b<0)continue;const room=BAG-used()+defOf(b).size,pool=ITEMS.filter(d=>!d.seal&&!d.san&&d.size<=room).sort(()=>Math.random()-.5).slice(0,3),box=pool.map(d=>{const w=d.o.map(o=>o[1]*({T:3,G:1.5,J:1,X:.8}[o[0]]));let r=Math.random()*w.reduce((x,y)=>x+y,0),i=0;for(;i<w.length-1;i++)if((r-=w[i])<0)break;return{d,o:i}});give2(b);AU.play('cart');
  const g=+(await card({title:t('box'),back:'1',btns:[0,1,2].map(i=>[String(i),`${t('boxN')} ${i+1}`,1])})),x=box[g],o=x.d.o[x.o];AU.play('bells');await tween(.9,u=>{hop=Math.abs(Math.sin(u*9))*.12});hop=0;W.items.push({id:x.d.id,o:x.o,x:0,z:0,s:1,k:-1,st:2,seen:1});W.bag.push(W.items.length-1);if(!S.coll[x.d.id]||o[0]==='T')S.coll[x.d.id]=o[0];hud();const good='TG'.includes(o[0]);AU.play(good?'coin':'junk');if(good)burst(player.position,14);
  await sheet(x.d.n[S.lang],`<p>${esc(o[3+S.lang])}</p><p>${esc(t(good?'baG':'baB'))}</p><div class="list">${box.map((y,i)=>`<div class="row"${i===g?' style="background:#ffe3a6"':''}>${pic(y.d.id)}<span>${t('boxN')} ${i+1}${i===g?'. '+esc(t('yours')):''}<small>${esc(y.d.n[S.lang])}, ${coins(Math.max(1,y.d.o[y.o][2]))}</small></span></div>`).join('')}</div>`,[['x',t('ok'),1]])}}
async function teleport(x,z,h=Math.PI){await fade(1);head=h;player.position.set(x,0,z);player.rotation.y=head;busya.position.set(x+(Math.abs(x)<4&&z<-150?0:1),0,z+1);busya.target.copy(busya.position);follow();cp.copy(cpT);cl.copy(clT);camMode='roam';await fade(0)}
const toMarket=async()=>{W.back=[player.position.x,player.position.z,head];mode='busy';pad();await teleport(.4,-163,-Math.PI/2);endBusy()};
// Скарб знайдено: гроші сипляться з неба й з кишень
function rain(n,at,y=6){for(let i=0;i<n;i++){const b=i%3>0,m=new T3.Mesh(b?billG:coinG,b?billM:coinM),d=Math.random()*3.4,x=at.x+rr(-1.8,1.8),z=at.z+rr(-1.4,1.4),v=b?2.6:4.6,fl=.03+Math.random()*.22,a=Math.random()*6;m.visible=false;cur.add(m);if(cur===street)actors.push(m);tween(d+y/v+30,(k,s)=>{const q=s-d;if(q<0)return;m.visible=true;const h=y-v*q;if(h>fl){m.position.set(x+(b?Math.sin(q*4+a)*.3:0),h,z);m.rotation.set(q*3+a,q*4,a)}else{m.position.y=fl;m.rotation.set(b?-1.5:.1,0,a)}},cur===street?'r':'h').then(()=>cur.remove(m))}}
async function finale(){const p=player.position;W.won=true;S.won=(S.won||0)+1;save();const n=cam.aspect<.75,k=n?5.4:4.6;lookAtItem=null;const u=p.x>0&&Math.abs(p.x)<4?0:.2;cpT.set(p.x-u,1.9,p.z+k);clT.set(p.x,1.1,p.z);await wait(.2);AU.play('gold');busya.mode='jump';busya.look=cam.position;rain(150,p);lookAtItem=cam.position;for(let i=0;i<4;i++){burst(p,16,true);AU.play('coin');tween(.6,k=>hop=Math.sin(k*3.14)*.3);await wait(.8)}AU.play('bells');await card({title:t('finT'),text:t('finB'),btns:[['ok',t('endB'),1]]});lookAtItem=null;hop=0;goHome()}
function endBusy(){mode='roam';camMode='roam';busya.free=false;busya.look=null;nearO=null;hud();saveW()}
const W_FWD=()=>V(Math.sin(head),0,Math.cos(head));
function pause(){if(mode!=='roam')return;saveW();mode='pause';keys={};goal=null;menu()}
function resume(){$('menu').hidden=true;mode='roam';camMode='roam';hud();trap()}
function updPlayer(dt){const p=player;let mv=false;syncRide();if(mode==='roam'&&W&&!move)mv=roam(dt)||false;if(move){const dx=move.x-p.position.x,dz=move.z-p.position.z,d=Math.hypot(dx,dz),st=move.sp*dt;if(d<=st){p.position.x=move.x;p.position.z=move.z;const r=move.r;move=null;r()}else{p.position.x+=dx/d*st;p.position.z+=dz/d*st;turn(p,Math.atan2(dx,dz),dt);mv=true;stepA+=dt;if(stepA>.36){stepA=0;AU.play('step')}}}
 else if(lookAtItem)turn(p,Math.atan2(lookAtItem.x-p.position.x,lookAtItem.z-p.position.z)*.8,dt,5);
 moving=mv;stride(p,dt,mv);if(p.rid)p.position.y+=hop;else p.position.y=(mv?Math.abs(Math.sin(p.gait))*.035:Math.sin(time.v*2)*.006)+hop;p.sack.rotation.z=Math.sin(p.gait)*.05;const f=.45+.65*Math.min(1,used()/BAG);p.sack.scale.setScalar(p.sack.scale.x+(f-p.sack.scale.x)*Math.min(1,dt*3))}
let moving=false;
function updBusya(dt){const b=busya;if(!b.visible)return;const T=time.v,p=player.position;if(b.free||mode!=='roam'){}else if(moving||Math.hypot(b.target.x-p.x,b.target.z-p.z)>5.2){const f=.9+Math.sin(T*.8)*.5+(player.rid?.9:0),q=player.rid?-1.2+Math.sin(T*.5)*.2:.75+Math.sin(T*.5)*.25;b.target.set(p.x+Math.sin(head)*f-Math.cos(head)*q,0,p.z+Math.cos(head)*f+Math.sin(head)*q);b.mode='walk';b.look=null}else if(b.mode==='walk')b.mode='wag'
 const dx=b.target.x-b.position.x,dz=b.target.z-b.position.z,d=Math.hypot(dx,dz),mv=d>(b.rest?.3:.07);b.rest=!mv;if(mv){const s=Math.min(d,dt*Math.min(player.rid?15:8,1+d*(player.rid?4:2.6)));b.position.x+=dx/d*s;b.position.z+=dz/d*s;if(b.mode!=='back')turn(b,Math.atan2(dx,dz),dt,9)}if(cur===street){const o=(x,z,q)=>{const ex=b.position.x-x,ez=b.position.z-z,l=Math.hypot(ex,ez);if(l<q&&l>.001){b.position.x=x+ex/l*q;b.position.z=z+ez/l*q;if(Math.hypot(b.target.x-x,b.target.z-z)<q){b.target.x=b.position.x;b.target.z=b.position.z}}};o(p.x,p.z,player.rid?1:.72);for(const n of npc)if(n.visible!==false)o(n.position.x,n.position.z,n.kind==='sn'||n.kind==='tr'?n.r:.75);if(W)for(const i of W.items)if(i.st===0&&i.m)o(i.x,i.z,.8);for(const q of OBS)if(Math.abs(q[0]-b.position.x)<2&&Math.abs(q[1]-b.position.z)<2)o(q[0],q[1],q[2]+.2)}
 if((!mv||b.mode==='back')&&b.look)turn(b,Math.atan2(b.look.x-b.position.x,b.look.z-b.position.z),dt,6);
 gait(b,dt,mv,1.7);const m=b.mode,j=m==='jump'?Math.abs(Math.sin(T*8))*.2:0;b.b.position.y=j+(mv?Math.abs(Math.sin(b.gait))*(player.rid?.1:.02):0);b.tail.rotation.z=Math.sin(T*(m==='jump'?24:m==='wag'?16:m==='back'?0:8))*(m==='back'?0:.55);b.tail.rotation.x=m==='back'?-1.3:0;
 b.head.rotation.x+=((m==='sniff'?.55+Math.sin(T*9)*.08:m==='bored'?-.35:m==='back'?.18:0)-b.head.rotation.x)*dt*6;b.head.rotation.z=m==='wag'?Math.sin(T*2.2)*.22:0;if(!mv&&m==='back')b.legs[1].rotation.x=-1.1;b.b.rotation.x=m==='sit'?-.35:0}
let side=0; // на транспорті камера трохи збоку, щоб його було видно
function follow(){const n=cam.aspect<.75,k=n?1.12:1,p=player.position,yo=side+=((player.rid?.42:0)-side)*Math.min(1,lastDt*2.5),sx=Math.sin(head+yo),cz=Math.cos(head+yo);let d=6.2*k;const hid=q=>CAMB.some(o=>{for(let m=1.4;m<=q;m+=.6)if(Math.hypot(p.x-sx*m-o[0],p.z-cz*m-o[1])<o[2])return true;return false});while(d>1.5&&hid(d))d-=.4;while(d>2.4&&!inside(p.x-sx*d,p.z-cz*d,Math.abs(p.x)>17||p.z>16.8&&Math.abs(p.x)>5?-1:1.1))d-=.4;const h=2.75*k+(6.2*k-d)*.42;const qx=p.x-sx*d,qz=p.z-cz*d,up=OBS.some(o=>o[2]>1&&Math.hypot(o[0]-qx-sx,o[1]-qz-cz)<2.6)?1.3:0;cpT.set(qx,h+up,qz);clT.set(p.x+sx*4.5,1.45,p.z+cz*4.5)}
function closeUp(it){const n=cam.aspect<.75,x=it.x-it.s*.78,d=(n?6.1:4.9)*(it.id==='wardrobe'?1.25:1);cpT.set(x-.25,2.05,it.z+d);clT.set(x,it.id==='wardrobe'?1.15:.78,it.z)}

// ---- Ефекти ----
const coinG=new T3.CylinderGeometry(.075,.075,.02,14),coinM=new T3.MeshStandardMaterial({color:0xffc83d,metalness:.35,roughness:.3,emissive:0x5a3a00}),billG=new T3.PlaneGeometry(.3,.14),billM=new T3.MeshStandardMaterial({color:0x8fcf9a,side:T3.DoubleSide,emissive:0x1c3a22});
function burst(at,n,bills){for(let i=0;i<n;i++){const b=bills&&i%3===0,m=new T3.Mesh(b?billG:coinG,b?billM:coinM),vx=rr(-1.5,1.5),vz=rr(-.6,1.4),vy=rr(3,5.6),d=rr(0,bills?1.6:.25);m.visible=false;cur.add(m);tween(d+2,(k,s)=>{const q=s-d;if(q<0)return;m.visible=true;let y=.75+vy*q-(b?3.4:5)*q*q;if(y<.03)y=.03;else m.rotation.set(q*7+i,q*5,i);m.position.set(at.x+vx*Math.min(q,1.5),at.y+y,at.z+vz*Math.min(q,1.5));m.scale.setScalar(k>.88?(1-k)/.12+.01:1)}).then(()=>cur.remove(m)||m.parent&&m.parent.remove(m))}}
const cMat=MAT.item;
function run(kind,from,to,d,delay=0,sc=1){const m=new T3.Mesh(critterGeo[kind],cMat);m.visible=false;scene.add(m);m.scale.setScalar(sc);const a=Math.atan2(to.x-from.x,to.z-from.z);return tween(d+delay,(k,s)=>{const q=(s-delay)/d;if(q<0)return;m.visible=true;m.position.lerpVectors(from,to,q);m.position.x+=Math.sin(q*22)*.06;m.position.y=.02+Math.abs(Math.sin(q*d*18))*.03;m.rotation.y=a+Math.sin(q*22)*.35}).then(()=>scene.remove(m))}
function smell(at){for(let i=0;i<9;i++){const s=new T3.Sprite(new T3.SpriteMaterial({map:softTex,color:0x9fcf4a,transparent:true,opacity:0,depthWrite:false})),x=rr(-.5,.5),d=i*.16;scene.add(s);tween(2.6+d,(k,q)=>{const u=Math.max(0,(q-d)/2.6);s.position.set(at.x+x+Math.sin(u*7+i)*.25,at.y+.5+u*1.7,at.z+.3);s.scale.setScalar(.5+u*1.1);s.material.opacity=Math.sin(u*3.14)*.62}).then(()=>scene.remove(s))}}
function nasty(ev,at){if(ev==='roach'){AU.play('roach');for(let i=0;i<20;i++){const a=i/20*6.283+rr(-.2,.2);run('roach',V(at.x+Math.cos(a)*.3,0,at.z+Math.sin(a)*.2),V(at.x+Math.cos(a)*rr(2.4,4),0,at.z+Math.sin(a)*rr(2,3.4)+.8),rr(1.5,2.6),rr(0,.7),rr(1.1,1.7))}}
 else if(ev==='mouse'){AU.play('mouse');run('mouse',V(at.x,.1,at.z+.25),V(at.x-1.2,0,at.z+2.2),1.3,.15,1.4);run('mouse',V(at.x,.1,at.z+.2),V(at.x-4.6,0,at.z+.9),2.2,.6,1.2)}else{AU.play('smell');smell(at)}
 tween(.5,k=>hop=Math.sin(k*3.14)*.3).then(()=>hop=0);if(busya.visible)setTimeout(()=>AU.play('bark'),350)}

// ---- Персонажі ----
async function actorWalk(g,x,z,sp){const a=g.position.clone(),d=Math.hypot(x-a.x,z-a.z);g.rotation.y=Math.atan2(x-a.x,z-a.z);let last=0;await tween(d/sp,(k,s)=>{g.position.x=a.x+(x-a.x)*k;g.position.z=a.z+(z-a.z)*k;gait(g,Math.max(0,s-last),true);last=s});g.legs.forEach(l=>l.rotation.x=0)}
async function neighborEvent(it){const say=it.dump?'nbB':Math.random()<.5?'nB':'nbB2';const n=makeNeighbor(),m=it.m.position;n.gait=0;n.position.set(4.3,0,it.z-1.1);scene.add(n);actors.push(n);AU.play('hey');toast(t('nT'),2);if(busya.visible){busya.mode='back';busya.look=n.position}
 cpT.x+=.95;cpT.z+=1;clT.x+=.75;clT.y=1.05;await actorWalk(n,m.x+.95,m.z+.35,1.7);n.rotation.y=-.75;let shoo=true;tween(600,(k,s)=>{if(shoo){n.arms[1].rotation.x=-1.9+Math.sin(s*9)*.4;n.arms[0].rotation.x=-1.5-Math.sin(s*9)*.4;n.head.rotation.z=Math.sin(s*4)*.08}},'n');AU.play('hey');
 const r=await card({title:t('nT'),text:t(say),btns:[['wish',t('nA'),1],['sorry',t('nS')]]});shoo=false;kill('n');n.arms.forEach(a=>a.rotation.x=0);let ours=false;
 if(r==='wish'){ours=Math.random()<.75;AU.play(ours?'good':'hey');if(ours)n.arms[1].rotation.x=-.9;await card({title:t('nT'),text:t(ours?'nY':'nN'),btns:[['ok',t('ok'),1]]})}else await card({title:t('nT'),text:t('nG'),btns:[['ok',t('ok'),1]]});
 if(!ours){n.arms.forEach(a=>a.rotation.x=-1.3);it.m.position.set(0,.75,.55);it.m.rotation.y=0;it.m.sh.visible=it.m.halo.visible=false;const s=.6;it.m.scale.setScalar(s);n.add(it.m)}
 actorWalk(n,4.6,it.z-1.4,1.5).then(()=>{n.visible=false});return ours}
async function rivalEvent(it){const n=makeRival(),m=it.m.position,ax=it.k<12;n.gait=0;const f=ax?V(0,0,1):V(1,0,0),st=ax?V(m.x-.4,0,m.z-10):V(m.x-11,0,m.z+.5),at=ax?V(m.x-.4,0,m.z-1.9):V(m.x-1.9,0,m.z+.5);n.position.copy(st);scene.add(n);actors.push(n);if(!ax){cpT.x-=.4;cpT.z+=1;clT.x-=.4}AU.play('cart');await actorWalk(n,at.x,at.z,4.2);AU.play('cart');
 it.m.sh.visible=it.m.halo.visible=false;const a=m.clone(),b=at.clone().add(f.clone().multiplyScalar(1.05)).setY(1.05);await tween(.55,k=>{it.m.position.lerpVectors(a,b,k);it.m.position.y+=Math.sin(k*3.14)*.9;it.m.scale.setScalar(1.15-k*.6)});AU.play('pop');it.m.position.set(0,1.05,1.05);it.m.scale.setScalar(.55);n.add(it.m);
 W.gift+=5;await card({title:t('vT'),text:t('vB'),btns:[['ok',t('ok'),1]]});AU.play('cart');actorWalk(n,st.x-(ax?.4:14),st.z-(ax?16:0),3.6).then(()=>{n.visible=false})}
async function elfEvent(it){const n=makeElf(),m=it.m.position;n.gait=0;n.position.set(m.x+3.2,0,m.z+3);scene.add(n);actors.push(n);AU.play('bells');clT.x+=.35;cpT.z+=.6;await actorWalk(n,m.x+.55,m.z+1.15,3.4);n.rotation.y=-.5;n.arms[1].rotation.x=-1.4;const nice=Math.random()<.6;W.gift+=nice?20:6;AU.play('coin');if(nice)burst(m,14);await card({title:t('elT'),text:t(nice?'elB':'elA'),btns:[['ok',t('ok'),1]]});
 if(!nice){it.m.sh.visible=it.m.halo.visible=false;n.arms.forEach(a=>a.rotation.x=-1.3);n.pushing=1;it.m.position.set(0,1,.6);it.m.scale.setScalar(.8);n.add(it.m)}n.arms[1].rotation.x=nice?0:-1.3;AU.play('bells');actorWalk(n,m.x+3.4,m.z+7,3.8).then(()=>n.visible=false);return nice}

// ---- Основний цикл ----
const kill=g=>{for(let i=tw.length;i--;)if(tw[i].g===g)tw.splice(i,1)};
function hint(k){if(Math.random()<.13)k=['T','G','J','X'][Math.floor(Math.random()*4)];busya.mode={T:'jump',G:'wag',J:'bored',X:'back'}[k];if(k==='X'){busya.target.z+=.8;AU.play('grr')}else if(k==='T')AU.play('bark');return t('h'+k)}
async function walk(){W.over=false;mode='roam';camMode='roam';lookAtItem=null;busya.visible=S.busya;busya.free=false;lastPl='';nearO=null;hud();trap()}
async function inspect(it){if(mode!=='roam'||it.st)return;mode='busy';goal=null;keys={};pad();const h0=head;await examine(it);it.m&&it.st===1&&it.m.halo&&(it.m.halo.visible=false);W.looked++;if(!W||W.over)return;lookAtItem=null;head=h0;kill('n');endBusy();if(goMk){goMk=false;toMarket()}}
async function examine(it){
  const d=byId[it.id],z=it.z;if(it.y0==null)it.y0=0;
  camMode='item';closeUp(it);busya.free=true;busya.look=it.m.position;busya.target.set(it.x-it.s*.95,0,z+1);busya.mode='sniff';
  await walkTo(it.x-it.s*1.6,z+.05,4);lookAtItem=it.m.position;
  if(it.ev==='rival'){it.st=1;return rivalEvent(it)}
  if(it.ev==='elf'){it.ev=null;if(!await elfEvent(it)){it.st=1;return}closeUp(it)}
  if(it.ev==='cat'){const a=it.m.cat,q=a.position,n=cam.aspect<.75;busya.target.set(it.x-it.s*1.5,0,z-.9);busya.look=q;cpT.set(q.x-it.s*.5,1.5,q.z+(n?4.3:3.5));clT.set(q.x-it.s*.3,.62,q.z);AU.play('meow');const c=await card({title:t('catT'),text:t('catB'),back:'back',btns:[['pet',t('catP'),1],['back',t('catN')]]});if(c!=='pet')return;it.ev=null;AU.play('purr');
   const y=a.rotation.y;await tween(1.7,k=>{q.y=Math.abs(Math.sin(k*9.4))*.07;a.rotation.y=y+Math.sin(k*12.6)*.3;a.scale.setScalar(1.25+Math.sin(k*3.14)*.12)});q.y=0;W.gift+=5;AU.play('coin');burst(q,8);await card({title:t('catT'),text:t('catY'),btns:[['ok',t('ok'),1]]});
   const f=V(q.x,0,q.z),to=V(it.x-it.s*3.4,0,z+4.5);a.rotation.y=Math.atan2(to.x-f.x,to.z-f.z);tween(2,k=>{q.lerpVectors(f,to,k);q.y=Math.abs(Math.sin(k*25))*.09}).then(()=>a.visible=false);closeUp(it);busya.target.set(it.x-it.s*.95,0,z+1);busya.look=it.m.position;await wait(.5)}
  if(it.id==='gift')return present(it);
  const o=outIt(it),disguise=it.id==='gold'?byId.books:d;
  let intro='';
  if(!it.seen){const bk=it.id==='gold'||it.id==='books';if(isRare(it)||bk){const r=await ask({title:disguise.n[S.lang],text:d.l[S.lang]+(bk?' '+t('bkA'):''),hint:busya.visible?hint(isRare(it)?'T':o[0]):'',back:'back',btns:[['look',t(bk?'bkY':'wdY'),1],['pass',t('pass')]]},'look');if(r==='back')return;if(r==='pass'){it.st=1;return}}
   if(!d.seal){await reveal(it,o);it.seen=1}intro=d.l[S.lang]+' ';
   if(it.ev==='neighbor'&&o[0]!=='X'){it.ev=null;if(!await neighborEvent(it)){it.st=1;return}closeUp(it)}}
  if(it.id==='gold'||it.id==='wardrobe'){await card({title:d.n[S.lang],text:o[3+S.lang],btns:[['take',t('take'),1]]});stash(it);if(busya.visible)W.nose+=10;await wait(.5);await finale();return}
  for(;;){const q=outIt(it),can=!d.seal&&q[0]==='J',toy=TOYS.has(it.id);if(it.hs==null)it.hs=!!SECRET[it.id]&&!it.sec&&'TG'.includes(q[0])&&Math.random()<.5;const look=it.hs&&!it.sec;
   const meta=d.seal?`${t('place1')}: <b>${spots(d.size)}</b>`:`${q[2]>1?`${t('worth')}: <b>${coins(q[2])}</b>`:q[2]<0?`${t('minus')} <b>${coins(q[2]).replace('-','−')}</b>`:`<b>${t('zero')}</b>`}<br>${t('place1')}: <b>${spots(d.size)}</b>`;spinM=it.m;toyIt=toy?it:null;
   const r=await card({title:d.n[S.lang],text:intro+(d.seal?t('sealT'):q[3+S.lang]),hint:toy?t('toyH'):'',meta,back:'back',btns:[...(d.eat&&busya.visible?[['feed',t('feed'),1]]:[]),...(look?[['sec',t('secret'),1]]:[]),...(can?[['craft',t('craft'),1]]:[]),['take',t('take'),!look&&!(d.eat&&busya.visible)&&!can&&(d.seal||q[2]>1)],['leave',t('leave'),!d.seal&&!can&&q[2]<=1]]});spinM=null;toyIt=null;intro='';
   if(r==='back')return;
   if(r==='feed'){it.st=1;await eat(it.m,-it.s*.5);return}
   if(r==='sec'){it.sec=1;await secret(it,d);continue}
   if(r==='craft'){const c=await pickCraft(it.id);if(!c)continue;if(used()+1>BAG&&!await full(byId[c]))return;scene.remove(it.m);it.st=2;W.bag.push(W.items.indexOf(it));await doCraft(it,c);return}
   if(r==='take'){if(used()+d.size>BAG&&!await full(d))return;stash(it);if(!d.seal){if('TG'.includes(q[0])){W.streak++;if(W.streak>1)W.bonus+=3;if(busya.visible)W.nose+=2}else W.streak=0}}
   else{it.st=1;if(!d.seal&&'JX'.includes(q[0]))W.avoid++}
   return}
}
let spinM=null;
// подарунок від Санти: відкрити тут або взяти загорнутим, щоб комусь подарувати
// що всередині: не повторюємо останні подарунки, навіть від гри до гри
function pickP(own=true){const f=x=>!(S.lastP||[]).includes(x.id),T=own&&S.busya&&Math.random()<.16?TREATS.filter(f):[],L=T.length?T:NEWP.filter(x=>f(x)&&(!x.eat||own&&S.busya)),x=L[Math.floor(Math.random()*L.length)];S.lastP=[...(S.lastP||[]),x.id].slice(-16);return x}
function unwrap(it){const x=pickP();it.id=x.id;it.o=roll(x,0);it.seen=it.sec=1;it.q=it.v=-1;return x}
let sanId='';const sanTxt=()=>`${t('gSan')} ${t('sanIn')} ${(x=>(sanId=x.id,x))(pickP(false)).n[S.lang].replace(/^./,c=>c.toLowerCase())}.`;
async function eat(m,x){busya.free=true;busya.look=m.position;busya.target.set(m.position.x+x,0,m.position.z+.25);busya.mode='jump';AU.play('bark');await wait(.9);busya.mode='sniff';m.halo&&(m.halo.visible=false);const c=m.scale.x;for(let i=1;i<4;i++){AU.play('pop');await tween(.32,k=>{m.scale.setScalar(c*Math.max(.01,1-(i-1+k)/3));busya.position.y=Math.abs(Math.sin(k*6.28))*.05})}busya.position.y=0;m.parent&&m.parent.remove(m);W.nose+=10;AU.play('good');busya.mode='wag';await card({title:t('fed'),text:t('fedB'),meta:`<b>+${coins(10)}</b>`,btns:[['ok',t('ok'),1]]})}
async function present(it){const d=byId.gift,r=await card({title:d.n[S.lang],text:d.l[S.lang],hint:t('sanH'),back:'back',btns:[['open',t('open'),1],['take',t('sanTake')],['leave',t('leave')]]});
 if(r==='back')return;if(r==='leave'){it.st=1;return}
 if(r==='take'){if(used()+d.size>BAG&&!await full(d))return;stash(it);return}
 const m=it.m;AU.play('bells');busya.mode='jump';await tween(1.1,k=>{m.rotation.z=Math.sin(k*26)*.12*(1-k*.4);m.scale.setScalar(1.15+k*.2)});burst(m.position,30);AU.play('good');scene.remove(m);
 const x=unwrap(it);
 const n=addItem(it);n.position.y=.3;lookAtItem=n.position;await tween(.7,k=>{n.scale.setScalar(1.15*Math.min(1,.2+k));n.rotation.y=k*6.28;n.position.y=.02+Math.sin(k*3.14)*.5});if(outIt(it)[0]==='T'){AU.play('coin');burst(n.position,20)}if(TOYS.has(it.id))toyTap(it);
 if(!S.coll[x.id]||outIt(it)[0]==='T')S.coll[x.id]=outIt(it)[0];saveW();return examine(it)}
// уважно роздивитися: клеймо, схованка, дрібниця або «ой»
async function secret(it,d){const m=it.m,y=m.rotation.y,x=SECRET[it.id];AU.play('door');await tween(1.5,k=>{m.rotation.y=y+Math.PI*2*ease(k);m.position.y=.02+Math.sin(k*3.14)*.28});let v=x[2],s=x[S.lang];
 if(x[0]==='map'){const g=W.items.find(i=>!i.st&&isRare(i));s=g?`${t('mapF')} ${t(placeOf(g.x,g.z))}!`:t('mapN');v=g?10:25}
 W.gift+=v;AU.play('gold');burst(m.position,22);if(busya.visible)busya.mode='jump';await card({title:t('secT'),text:s,meta:`<b>+${coins(v)}</b>`,btns:[['ok',t('ok'),1]]})}
let toyIt=null,toyN=0;
function toyTap(it){const m=it.m;AU.toy(it.id,outIt(it)[0]==='J',toyN++);if(!m||m.hop)return;m.hop=1;const y=m.position.y;tween(.45,k=>{m.position.y=y+Math.sin(k*3.14)*.12;m.rotation.z=Math.sin(k*12.6)*.06*(1-k)}).then(()=>{m.hop=0;m.position.y=y})}
async function pickCraft(id){const h=[...id].reduce((a,c)=>a+c.charCodeAt(0),0)+(S.games||0)*3,L=[...(byId['c_'+id]?['c_'+id]:[]),INVS[h%INVS.length],INVS[(h+3)%INVS.length]],r=await sheet(t('craftT'),`<p>${esc(t('craftH'))}</p><div class="list">${L.map(c=>`<button data-r="${c}" class="row">${pic(c)}<span>${esc(byId[c].n[S.lang])}<small>${esc(t('luckP'))}</small></span></button>`).join('')}</div>`,[]);return byId[r]?r:null}
async function doCraft(it,c){const d=byId[c];it.id=c;it.o=roll(d,0);it.q=-1;it.plus=0;it.seen=1;hud();for(let i=0;i<3;i++){AU.play(i<2?'crack':'clatter');await tween(.42,k=>hop=Math.sin(k*3.14)*.12)}hop=0;const o=outIt(it);AU.play(o[0]==='T'?'gold':o[0]==='G'?'good':'junk');if(o[0]!=='J')burst(player.position,o[0]==='T'?30:12);
 await sheet(d.n[S.lang],`<div class="one">${pic(c)}</div><p>${esc(o[3+S.lang])}</p><p><b>${t('worth')}: ${coins(o[2])}</b></p>`,[['x',t('ok'),1]])}
async function pierEnd(){W.pier=1;mode='busy';goal=null;keys={};pad();camMode='item';await walkTo(-.9,-177.5);busya.free=true;busya.target.set(-.1,0,-177.2);busya.look=null;busya.mode='sit';player.rotation.y=Math.PI;const n=cam.aspect<.75;cpT.set(1.5,2.4,n?-168.5:-171);clT.set(n?-3.2:-9,4.4,-205);AU.play('bells');flySanta();await card({title:t('end'),text:t('endT'),btns:[['no',t('ok'),1]]});head=0;endBusy()}
const ask=async(o,tapId)=>{tapTo=tapId;const r=await card(o);tapTo=null;return r};let tapTo=null;
async function full(d){const r=await card({title:t('full'),text:t('fullB'),back:'no',btns:[['mk',t('toMk'),1],['put',t('putD')],['no',t('back')]]});if(r==='put')return swap(d);if(r==='mk')goMk=true;return false}
let goMk=false;
async function swap(d){for(;;){const r=await sheet(t('full'),`<p>${esc(t('fullT'))} (${esc(d.n[S.lang])}: ${spots(d.size)})</p><div class="list">${W.bag.filter(b=>defOf(b).size).map(b=>`<button data-r="b${b}" class="row">${pic(skin(W.items[b]))}<span>${esc(defOf(b).n[S.lang])}<small>${spots(defOf(b).size)}${defOf(b).seal?'':outOf(b)[2]>0?', '+coins(outOf(b)[2]):''}</small></span></button>`).join('')}</div>`,[['no',t('nothing')]],'no');if(r==='no')return false;const k=+r.slice(1);W.bag=W.bag.filter(b=>b!==k);W.items[k].st=3;hud();if(used()+d.size<=BAG)return true}}
function stash(it){it.st=2;W.bag.push(W.items.indexOf(it));hud();const m=it.m,a=m.position.clone(),s=m.scale.x;m.halo.visible=m.sh.visible=false;AU.play(it.id==='gold'||it.id==='wardrobe'?'coin':'pop');tween(.6,k=>{const p=player.position;m.position.lerpVectors(a,V(p.x,1.1,p.z),k);m.position.y+=Math.sin(k*3.14)*.8;m.scale.setScalar(s*(1-k*.93));m.rotation.y+=.12}).then(()=>scene.remove(m))}
async function reveal(it,o){const m=it.m,p=m.position,d=byId[it.id];busya.mode='sniff';
 if(it.id==='gold'){AU.play('gold');cpT.lerp(V(p.x,1.7,p.z),.08);clT.y=1.1;m.halo.visible=false;await tween(1.3,k=>{m.cover.rotation.z=ease(k)*2.75;m.glow.material.opacity=k*.9;m.position.y=.02+ease(k)*.3});burst(p,60,true);busya.mode='jump';AU.play('bark');await wait(2);burst(p,40,true);S.coll[it.id]='T';return}
 if(it.id==='wardrobe'){AU.play('gold');const y=m.rotation.y;await tween(2.2,k=>{m.rotation.y=y+Math.sin(k*3.14)*.5;m.halo.material.opacity=.35+k*.5;m.halo.scale.setScalar(2.7+k*2)});burst(p,34);busya.mode='jump';AU.play('bark');await wait(1);S.coll[it.id]='T';return}
 const brk=o[0]==='J'&&BREAKS.includes(it.id);
 if(TOYS.has(it.id)&&o[0]!=='X'){toyTap(it);busya.mode=o[0]==='T'?'jump':'wag';if(o[0]==='T')burst(p,16);await wait(brk?1.1:.7);if(brk)await shatter(m,it.id);if(!S.coll[it.id]||o[0]==='T')S.coll[it.id]=o[0];save();return}
 if(d.flip){const y=m.rotation.y;m.sh.visible=false;await tween(1.5,k=>{m.rotation.y=y+Math.PI*(brk?.6:2)*ease(k);m.position.y=.02+Math.sin(Math.min(1,k*1.3)*1.57)*.32})}
 else{const y=m.rotation.y;await tween(.7,k=>{m.rotation.z=Math.sin(k*18)*.07*(1-k);m.rotation.y=y+Math.sin(k*3.14)*.3})}
 if(o[0]==='X'){nasty(o[5],p);busya.mode='back';busya.target.z+=.5;await wait(1.5)}
 else if(o[0]==='T'){AU.play('coin');burst(p,16);busya.mode='jump';await wait(1)}
 else if(o[0]==='G'){AU.play('good');busya.mode='wag';await wait(.45)}
 else if(brk){await shatter(m,it.id);busya.mode='bored'}else if(it.id==='football'){AU.play('hiss');const y=m.position.y;await tween(1.1,k=>{const e=ease(k);m.children[0].scale.set(1+e*.25,1-e*.68,1+e*.2);m.position.y=y+(.02-y)*e;m.rotation.z=Math.sin(k*30)*.12*(1-k)});await wait(.4)}
 else{AU.play('junk');busya.mode='bored';if(!d.flip)tween(.6,k=>m.rotation.z=(it.s>0?-1:1)*.16*ease(k));await wait(.6)}
 if(!S.coll[it.id]||o[0]==='T')S.coll[it.id]=o[0];save()}
// тремтить, тріщить і розсипається на шматки
async function shatter(m,id){const y=m.rotation.y,h=m.position.y;AU.play('crack');await tween(.75,k=>{m.rotation.z=Math.sin(k*46)*.06;m.rotation.y=y+Math.sin(k*39)*.05});AU.play('crack');const ps=shards(id),dy=(h-.02)/m.scale.x;m.children[0].visible=false;m.position.y=.02;m.rotation.z=0;m.sh.visible=true;ps.forEach(p=>{p.position.y+=dy;m.add(p);p.a=p.position.clone();p.v=V(p.a.x*1.5+rr(-.5,.5),rr(.6,2.2),p.a.z*1.2+rr(-.3,.8));p.w=V(rr(-4,4),rr(-3,3),rr(-4,4));p.rest=Math.max(.03,Math.min(p.wide.y,p.wide.x,p.wide.z)*.5)});let hit=false;
 await tween(1.25,(k,s)=>{for(const p of ps){let q=s;const tt=(p.v.y+Math.sqrt(Math.max(0,p.v.y**2+2*9*(p.a.y-p.rest))))/9;if(q>tt){q=tt;if(!hit){hit=true;AU.play('clatter')}}p.position.set(p.a.x+p.v.x*q*.62,p.a.y+p.v.y*q-4.5*q*q,p.a.z+p.v.z*q*.62);const e=Math.min(1,q/tt),lie=p.wide.y>p.wide.x*1.6?1.5:0;p.rotation.set(p.w.x*e*.09*(lie?0:1),p.w.y*e,lie*e*(p.w.z>0?1:-1)+p.w.z*e*.06)}});busya.look=m.position;AU.play('junk');await wait(.5)}
async function meetBusya(){mode='busy';goal=null;keys={};pad();const z=player.position.z,px=player.position.x,c=Math.sin(head),e=Math.cos(head);S.busya=true;save();camMode='item';lookAtItem=null;const b=busya;b.visible=true;b.position.set(px+c*9,0,z+e*9);b.free=true;b.mode='jump';b.look=null;const n=cam.aspect<.75,k=n?5:4.2;b.target.set(px+c*1.5-e*.35,0,z+e*1.5+c*.35);AU.play('bark');cpT.set(px+c*k,1.75,z+e*k);clT.set(px,.75,z);await wait(2.4);b.look=cam.position;b.mode='wag';await card({title:t('busT'),text:t('busB'),btns:[['pet',t('pet'),1]]});AU.play('bark');b.mode='jump';await wait(.9);endBusy()}

async function goHome(){W.over=true;mode='off';keys={};goal=null;$('menu').hidden=true;hud();await fade(1);kill('r');kill('talk');clearItems();if(flake){scene.remove(flake);flake=null}truck=null;S.walk=null;S.games++;save();cur=home;camMode='fixed';home.add(player);player.position.set(-1.5,0,.1);player.rotation.y=.5;move=null;if(S.busya){busya.visible=true;home.add(busya);busya.position.set(1.7,0,1.5);busya.target.set(1.6,0,1.7);busya.free=true;busya.look=V(.5,0,8);busya.mode='wag'}
 const n=cam.aspect<.75;cpT.set(0,3.1,n?9.6:7.4);clT.set(0,1.25,0);cp.copy(cpT);cl.copy(clT);const stuff=[],eaten=[];
 W.bag.forEach((b,k)=>{const m=itemMesh(skin(W.items[b])),big=defOf(b).size>3,c=k%4,r=Math.floor(k/4);if(m.glow)m.glow.material.opacity=.5;const w=W.items[b].id==='wardrobe';m.position.set(w?1.2:-1.2+c*.8+(r%2)*.3,.05,w?-1.7:.75+r*.75);m.rotation.y=rr(-.3,.3);m.sc=w?1.15:big?.62:.72;m.scale.setScalar(.01);m.add(shadow(1.4,1.2));home.add(m);stuff.push(m)});
 const guests=[];if(W.won){for(const [f,x,z] of[[makeTsylia,-.45,-1.2],[makeNeighbor,.5,-1.5],[makeElf,1.5,-.9]]){const g=f();g.position.set(x,0,z);home.add(g);guests.push(g);tween(1e6,(k,q)=>{g.arms[1].rotation.x=-2.6;g.arms[1].rotation.z=Math.sin(q*7+x*3)*.3;g.position.y=Math.abs(Math.sin(q*3+x))*.06},'h')}}
 await fade(0);AU.play('good');if(W.won){rain(110,V(0,0,1.2),5);await card({title:t('finH'),text:t('finHB'),btns:[['ok',t('next'),1]]})}
 if(!W.bag.length)await card({title:t('h1'),text:t('none'),btns:[['ok',t('next'),1]]});else{await card({title:t('h1'),text:t('h1t'),btns:[['ok',t('unpack'),1]]});
  for(let k=0;k<stuff.length;k++){const m=stuff[k];AU.play('pop');await tween(.32,q=>{m.scale.setScalar(m.sc*Math.min(1.12,q*1.2));m.position.y=.05+Math.sin(q*3.14)*.7});m.scale.setScalar(m.sc)}
  for(let k=0;k<stuff.length;k++){const b=W.bag[k];let d=defOf(b);if(!d.seal)continue;let m=stuff[k],o=outOf(b);const x=m.position.clone();tween(.6,q=>{m.position.lerpVectors(x,V(0,.05,2.4),ease(q));m.scale.setScalar(m.sc*(1+q*.6))});await card({title:d.n[S.lang],text:d.l[S.lang],btns:[['ok',t('open'),1]]});await tween(.6,q=>m.rotation.z=Math.sin(q*22)*.1*(1-q));if(d.san){d=unwrap(W.items[b]);o=outOf(b);const n=itemMesh(d.id);n.position.copy(m.position);n.scale.copy(m.scale);n.sc=m.sc;n.add(shadow(1.4,1.2));home.remove(m);home.add(n);stuff[k]=m=n;burst(m.position,14)}if(o[0]==='T'){AU.play('coin');burst(m.position,24)}else if(o[0]==='X'){scene=home;nasty(o[5],m.position);scene=street}else AU.play(o[0]==='G'?'good':'junk');if(!S.coll[d.id]||o[0]==='T')S.coll[d.id]=o[0];await wait(.5);await card({title:d.n[S.lang],text:o[3+S.lang],meta:o[2]>1?`${t('worth')}: <b>${coins(o[2])}</b>`:o[2]<0?`<b>${coins(o[2]).replace('-','−')}</b>`:`<b>${t('zero')}</b>`,btns:[['ok',t('next'),1]]});if(d.eat&&S.busya){await eat(m,.75);eaten.push(b);continue}const y=m.position.clone();tween(.5,q=>{m.position.lerpVectors(y,x,ease(q));m.scale.setScalar(m.sc*(1.6-q*.6))})}}
 W.bag=W.bag.filter(b=>!eaten.includes(b));const finds=W.bag.reduce((a,b)=>a+outOf(b)[2],0)+W.extra,gf=W.gift||0,av=W.avoid*2,total=Math.max(0,finds+av+W.bonus+W.nose+gf+(W.sale||0)),rec=total>S.best;if(rec)S.best=total;S.total=(S.total||0)+total;save();
 const [np,nj]=tally(),recP=np>(S.bestP||0);if(recP)S.bestP=np;save();const line=(a,b)=>`<li><span>${esc(a)}</span><b>${String(b).replace('-','−')}</b></li>`;
 AU.play('coin');await sheet(t('r'),`<p class="big">${esc(t('pres'))}: ${np}</p>${np+nj?`<p>${esc(t(!nj?'preB':np>nj?'preC':'preD'))}</p>`:''}<p class="big">${coins(total)}</p>${rec?`<p class="rec">${esc(t('rec'))}</p>`:''}<ul class="sum">${line(t('sum1'),finds)}${line(t('sum2'),av)}${line(t('sum3'),W.bonus)}${S.busya?line(t('sum4'),W.nose):''}${line(t('sum5'),gf)}${line(t('sum6'),W.sale||0)}</ul><div class="list">${W.bag.map(b=>`<div class="row">${pic(skin(W.items[b]))}<span>${esc(defOf(b).n[S.lang])}<small>${esc(t(isP(b)?'isP':'isJ'))}, ${coins(outOf(b)[2]).replace('-','−')}</small></span></div>`).join('')}</div>`,[['again',t('again'),1],['menu',t('menu')]],'menu').then(async r=>{
  await fade(1);kill('h');for(const c of[...home.children])if(c.geometry===coinG||c.geometry===billG)home.remove(c);guests.forEach(m=>home.remove(m));stuff.forEach(m=>home.remove(m));cur=street;street.add(player,busya);busya.free=false;busya.look=null;W=null;busy=false;reset();if(r==='again')begin(newWalk(),false);else{menu();await fade(0)}})}
const fade=v=>{const f=$('fade');f.classList.toggle('on',!!v);return wait(.55)};
let street;
function reset(){head=Math.PI;mode='off';player.position.set(1.1,0,8);player.rotation.y=Math.PI;busya.position.set(2,0,7.6);busya.target.copy(busya.position);busya.visible=S.busya;busya.mode='wag';lookAtItem=null}

// ---- Заставка ----
let pass=null;
function flySanta(){if(pass)return;const p=player.position;pass=tween(11,k=>{const a=V(p.x-90+k*190,38+Math.sin(k*3.14)*16,p.z-150);santa.position.copy(a);santa.lookAt(a.x+10,a.y+(k<.5?2:-2),a.z);santa.scale.setScalar(1.7);santa.visible=k<1;santa.anim(time.v)}).then(()=>pass=null)}
async function intro(){camMode='film';let sk=false;$('skip').hidden=false;$('skip').textContent=t('skip');$('skip').onclick=()=>{sk=true;for(const w of tw)if(w.g==='i')w.t=w.d};
 const F=(a,b,c,d,dur)=>sk?0:tween(dur,k=>{const e=ease(k);cp.lerpVectors(a,b,RM?1:e);cl.lerpVectors(c,d,RM?1:e)},'i'),far=v=>{scene.fog.near=v?260:25;scene.fog.far=v?1500:170;UNI.fk.value=v?.0011:.011};
 const cap=s=>{if(!sk){$('cap').textContent=s;$('cap').classList.add('on')}};const n=cam.aspect<.75;
 far(1);aerial.visible=true;AU.play('whoosh');cp.set(110,210,230);cl.set(330,-70,-300);await fade(0);cap(t('c0'));
 await F(V(110,210,230),V(60,165,190),V(330,-70,-300),V(250,-70,-260),2.6);await F(V(60,165,190),V(10,120,140),V(250,-70,-260),V(-60,-70,-220),4);
 cap(t('c1'));AU.play('bells');santa.visible=true;santa.scale.setScalar(2.5);const path=k=>V(75-k*100+Math.sin(k*5)*9,112-k*48+Math.sin(k*3.14)*-10,100-k*175),drops=[];let nd=0,said=false;
 const base=cp.clone();if(!sk)await tween(8.5,(k,s)=>{const p=path(k),q=path(k+.03);santa.position.copy(p);santa.lookAt(q);if(k>.35)santa.rotation.z+=Math.sin(s*7)*.12;santa.anim(s);const e=Math.min(1,k*2.2);if(!RM)cp.set(base.x+(p.x*.55+(n?4:14)-base.x)*e,base.y+(p.y+17-base.y)*e,base.z+(p.z+(n?52:40)-base.z)*e);cl.lerpVectors(V(-60,-70,-220),V(p.x,p.y-(k>.35?9:3),p.z-6),Math.min(1,k*3));
   if(k>.36&&!said){said=true;cap(t('c2'));AU.play('pop')}while(k>.36&&nd<(k-.36)*110){const m=itemMesh(WRAPS[nd%4]);m.scale.setScalar(rr(2.6,4));m.position.set(p.x+rr(-2,2),p.y+1,p.z+rr(2,6));m.v=V(rr(-7,7),rr(3,9),rr(-6,6));m.w=V(rr(-3,3),rr(-3,3),rr(-3,3));scene.add(m);drops.push(m);nd++}
   for(const m of drops){const dt=lastDt;m.v.y-=11*dt;m.position.addScaledVector(m.v,dt);m.rotation.x+=m.w.x*dt;m.rotation.z+=m.w.z*dt;if(m.position.y<2)m.visible=false}},'i');
 drops.forEach(m=>scene.remove(m));cap(t('c3'));santa.visible=false;
 if(!sk){player.visible=true;follow();const a=cp.clone(),b=cl.clone(),e2=cpT.clone(),l2=clT.clone(),mid=V(-6,40,46);await tween(4.2,k=>{const e=ease(k),u=a.clone().lerp(mid,e),v=mid.clone().lerp(e2,e);cp.lerpVectors(u,v,e);if(RM)cp.copy(e2);cl.lerpVectors(b,l2,Math.min(1,e*1.25));if(k>.72||RM)aerial.visible=false;const f=Math.max(0,1-k*1.35);scene.fog.near=25+235*f;scene.fog.far=170+1330*f;UNI.fk.value=.011-.0099*f},'i')}
 else{await fade(1);follow();cp.copy(cpT);cl.copy(clT)}
 aerial.visible=false;far(0);$('skip').hidden=true;$('cap').classList.remove('on');camMode='walk';if(sk)await fade(0)}

// ---- Меню ----
function menu(){camMode='menu';hud();$('hud').hidden=true;$('menu').hidden=false;$('card').hidden=true;shiftTo=0;labels()}
const sackOf=w=>{try{return w.bag.reduce((a,b)=>a+byId[w.items[b].id].size,0)}catch{return 0}};
function labels(){document.documentElement.lang=S.lang?'en':'uk';$('ttl').textContent=t('title');$('plc').textContent=t('place');$('go').textContent=t(S.walk?'cont':'start');$('fin').hidden=$('neu').hidden=!(S.walk||W&&mode==='pause');$('neu').textContent=t('restart');$('fin').textContent=t('finish');$('acts').classList.toggle('p',!$('fin').hidden);$('col').textContent=t('coll');$('how').textContent=t('how');$('ins').hidden=!APP.show;$('ins').textContent=APP.T.btn[S.lang];$('rec').textContent=S.walk?`${t('saved')}. ${t('sack')} ${sackOf(S.walk)}/${BAG}`:S.best?`${S.bestP?`${t('bestP')}: ${S.bestP}. `:''}${t('best')}: ${coins(S.best)}${S.won?`. ${t('won')}: ${S.won}`:''}`:t('noBest');$('l0').setAttribute('aria-pressed',S.lang===0);$('l1').setAttribute('aria-pressed',S.lang===1);snd()}
function snd(){for(const b of document.querySelectorAll('.snd')){b.setAttribute('aria-label',t(S.snd?'sOn':'sOff'));b.classList.toggle('off',!S.snd)}AU.set(S.snd)}
const fill=w=>Object.assign({given:0,drops:0,out:0,sale:0,met:{},sn:0},w);
async function begin(w,film){w=fill(w);AU.init();$('menu').hidden=true;W=w;W.over=true;mode='off';busy=true;[player.position.x,player.position.z,head]=W.p||[1.1,8,Math.PI];if(!inside(player.position.x,player.position.z)){player.position.x=1.1;player.position.z=8}player.rotation.y=head;busya.position.set(player.position.x-Math.cos(head),0,player.position.z+Math.sin(head));busya.target.copy(busya.position);if((w.goal||0)<8)santaDrop(w.items,Math.min(GIFT_N,Math.ceil(w.items.filter(i=>!i.st).length/4)));rideDrop(w);for(const i of w.items)if(i.k===26&&!i.st)i.z=SPOTS[26][1];placeItems();amb=6;truckT=45;bringT=22;truck=null;if(film){await fade(1);await intro()}else{follow();cp.copy(cpT);cl.copy(clT);await fade(0)}await walk();if(film||(w.goal||0)<13){w.goal=13;mode='busy';pad();await card({title:t('goalT'),text:t('goalB'),btns:[['ok',t('goalOk'),1]]});if(W===w&&!W.over){endBusy();toast(t('free'),7)}}}
const wire=()=>{
 $('go').onclick=()=>{AU.init();AU.play('tap');if(W&&mode==='pause')return resume();if(busy)return;S.walk?fade(1).then(()=>begin(S.walk,false)):begin(newWalk(),true)};
 // завершити з підрахунком або почати все спочатку: з меню, навіть якщо гру щойно відкрили знову
 const sure=async(a,b,c)=>{AU.init();AU.play('tap');if(busy&&!(W&&mode==='pause'))return false;return await sheet(t(a),`<p>${esc(t(b))}</p>`,[['yes',t(c),1],['x',t('no2')]])==='yes'};
 $('fin').onclick=async()=>{if(!await sure('finish','finishT','finishY'))return;if(!W)W=fill(S.walk);goHome()};
 $('neu').onclick=async()=>{if(!await sure('restart','restartT','restartY'))return;busy=true;await fade(1);kill('r');kill('talk');clearItems();if(flake){scene.remove(flake);flake=null}truck=null;W=null;S.walk=null;save();reset();begin(newWalk(),false)};
 for(const l of[0,1])$('l'+l).onclick=()=>{S.lang=l;save();labels();AU.play('tap')};
 document.querySelectorAll('.snd').forEach(b=>b.onclick=()=>{S.snd=!S.snd;AU.init();save();snd()});
 $('col').onclick=()=>{AU.init();sheet(t('coll'),`<p>${esc(t('found'))}: ${ALL.filter(d=>S.coll[d.id]).length} / ${ALL.length}</p><div class="grid">${ALL.map(d=>S.coll[d.id]?`<div class="${d===GOLD||d===WARD?'rare':''}">${pic(d.id)}<span>${esc(d.n[S.lang])}</span></div>`:`<div class="no"><i>?</i><span>${esc(t('unk'))}</span></div>`).join('')}</div>`,[['x',t('back'),1]])};
 $('how').onclick=()=>{AU.init();sheet(t('how'),`<ul class="how">${t('howT').split('|').map(s=>`<li>${esc(s)}</li>`).join('')}</ul>`,[['x',t('back'),1]])};
 // піктограмка на екрані телефона: одразу системне віконце, а де його немає, підказка з малюнками
 APP.onChange(labels);
 $('ins').onclick=async()=>{AU.init();AU.play('tap');const L=k=>APP.T[k][S.lang],yes=()=>sheet(L('okT'),`<p>${esc(L('end'))}</p>`,[['x',t('back'),1]]);
  if(APP.canAsk){if(await APP.ask())yes();return}
  const r=await sheet(L('btn'),APP.html(S.lang),APP.inApp?[['copy',L('copy'),1]]:[['x',t('back')]]);
  if(r==='now'&&await APP.ask())yes();if(r==='copy')toast(L(await APP.copy()?'copied':'copyNo'),4)};
 $('walB').onclick=()=>{if(sheetR||mode!=='roam')return;AU.play('tap');const l=(a,b)=>`<li><span>${esc(a)}</span><b>${String(b).replace('-','−')}</b></li>`,k=inSack(),q=W.bag.some(b=>defOf(b).seal);sheet(t('wal'),`<p class="big">${coins(money())}</p><ul class="sum">${l(t('sum6'),W.sale)}${l(t('sum5'),W.gift)}${l(t('sum2'),W.avoid*2)}${l(t('sum3'),W.bonus)}${S.busya?l(t('sum4'),W.nose):''}${W.extra?l(t('sum1'),W.extra):''}</ul><p>${esc(t('inS'))}: <b>${coins(k).replace('-','−')}</b>${q?'. '+esc(t('inQ')):''}</p><p>${esc(t('all'))}: <b>${coins((S.total||0)+money())}</b></p>`,[['x',t('back'),1]])};
 $('rideB').onclick=()=>{if(sheetR||mode!=='roam')return;AU.play('tap');setRide(W.ride!=null?null:rideOf())};
 $('backB').onclick=()=>{AU.play('tap');goBack()};
 $('sackN').onclick=async()=>{if(sheetR)return;AU.play('tap');for(;;){const can=b=>mode==='roam'&&!defOf(b).seal&&!defOf(b).craft&&outOf(b)[0]==='J',r=await sheet(`${t('sack')} ${used()}/${BAG}`,W.bag.length?`<p>${esc(t('pres'))}: <b>${tally()[0]}</b>. ${esc(t('junkN'))}: <b>${tally()[1]}</b></p><div class="list">${W.bag.map(b=>can(b)?`<button data-r="c${b}" class="row">${pic(skin(W.items[b]))}<span>${esc(defOf(b).n[S.lang])}<small>${esc(t('isJ'))}. ${esc(t('craftN'))}</small></span></button>`:mode==='roam'&&canRide(b)?`<button data-r="r${b}" class="row">${pic(W.items[b].id)}<span>${esc(defOf(b).n[S.lang])}<small>${esc(t(W.ride===b?'rideOff':'rideN'))}, ${coins(outOf(b)[2])}</small></span></button>`:`<div class="row"${TOYS.has(W.items[b].id)?` data-toy="${b}"`:''}>${pic(skin(W.items[b]))}<span>${esc(defOf(b).n[S.lang])}<small>${TOYS.has(W.items[b].id)?'♪ ':''}${defOf(b).size?spots(defOf(b).size):''}${defOf(b).seal?'':(defOf(b).size?', ':'')+coins(outOf(b)[2]).replace('-','−')}</small></span></div>`).join('')}</div>`:`<p>${esc(t('empty'))}</p>`,mode==='roam'&&W.bag.length?[['mk',t('toMk'),1]]:[]);
  if(r==='mk'&&mode==='roam')return void toMarket();if(r[0]==='r'&&mode==='roam'){const b=+r.slice(1);return void setRide(W.ride===b?null:b)}if(r[0]!=='c'||mode!=='roam')return;const it=W.items[+r.slice(1)],c=await pickCraft(it.id);if(!c)continue;mode='busy';goal=null;pad();await doCraft(it,c);endBusy()}};
 // карта: захід (вода) ліворуч, північ угорі
 $('mapB').onclick=async()=>{if(sheetR||mode!=='roam')return;AU.play('tap');const X=z=>(z+190)*1.5,Yy=x=>(62-x)*1.5,R=(z1,z2,x1,x2,c)=>`<rect x="${X(z1)}" y="${Yy(x2)}" width="${(z2-z1)*1.5}" height="${(x2-x1)*1.5}" fill="${c}"/>`,T=(z,x,s,rot)=>`<text transform="translate(${X(z)} ${Yy(x)})${rot?' rotate(-90)':''}">${s}</text>`,p=player.position;
  const svg=`<svg viewBox="0 0 338 206" role="img" aria-label="${esc(t('map'))}">${R(-190,36,-76,62,'#d9cfe0')}${R(-190,-150,-76,62,'#3d5f94')}${R(-150,-128,-76,62,'#b9d6b0')}${R(-184,-150,-5,5,'#b98a57')}${[[-128,-116],[-57,-45],[16,28]].map(a=>R(a[0],a[1],-76,62,'#fff')).join('')}${R(-150,28,-17,5,'#fff')}<path d="M0 206Q14 150 34 170" fill="none" stroke="#fff" stroke-width="3"/>${T(-119.4,24,'Shore Rd',1)}${T(-48.4,24,'3 Av',1)}${T(24.6,24,'5 Av',1)}${T(-104,-9,'86 St')}${T(-186,14,'Pier')}${W.items.filter(i=>i.st===0).map(i=>i.id==='gift'?`<rect x="${X(i.z)-4.6}" y="${Yy(i.x)-4.6}" width="9.2" height="9.2" fill="#1f8a5c" stroke="#fff" stroke-width="1.6"/>`:`<circle cx="${X(i.z)}" cy="${Yy(i.x)}" r="4.6" fill="#e9a320" stroke="#4a2a55" stroke-width="1.4"/>`).join('')}<g transform="translate(${X(-157.5)} ${Yy(9)})" fill="#1d6fd0" stroke="#fff" stroke-width="1.6"><path d="M6 0L14 -6V6Z"/><ellipse rx="9" ry="5.6"/></g><circle cx="${X(p.z)}" cy="${Yy(p.x)}" r="7.5" fill="#d3202e" stroke="#fff" stroke-width="3"/></svg>`;
  const r=await sheet(t('map'),`${svg}<p>${esc(t('mapT'))}</p><h3>${esc(t('goTo'))}</h3>`,PLACES.map((q,i)=>[String(i),t(q[0])]));if(r==='x'||mode!=='roam')return;const q=PLACES[+r];mode='busy';pad();await teleport(q[1],q[2],q[3]);endBusy()};
 $('near').onclick=()=>{if(!nearO||mode!=='roam')return;AU.play('tap');nearO.it?inspect(nearO.it):talk(nearO.n)};
 // стрілки: тримати або коротко торкнутися
 for(const k of['L','F','R']){const b=$('k'+k);let t0=0,tm=0;const on=e=>{e.preventDefault();if(mode!=='roam')return;clearTimeout(tm);t0=time.v;keys[k]=1;b.classList.add('on');try{b.setPointerCapture(e.pointerId)}catch{}},off=()=>{if(!b.classList.contains('on'))return;b.classList.remove('on');const left=(k==='F'?.75:.28)-(time.v-t0);clearTimeout(tm);if(left>0)tm=setTimeout(()=>keys[k]=0,left*1000);else keys[k]=0};b.addEventListener('pointerdown',on);for(const e of['pointerup','pointercancel','lostpointercapture'])b.addEventListener(e,off);b.addEventListener('contextmenu',e=>e.preventDefault())}
 // провести пальцем: озирнутися; торкнутися вулиці: піти туди
 let d=null;const c=$('c'),ray=new T3.Raycaster();c.onpointerdown=e=>{d={x:e.clientX,h:head,y:yawTo,m:0};c.setPointerCapture(e.pointerId)};c.onpointermove=e=>{if(!d)return;const q=e.clientX-d.x;d.m=Math.max(d.m,Math.abs(q));if(d.m<9)return;if(mode==='roam'){goal=null;head=d.h+q*.006}else if(spinM){spinM.rotation.y+=(e.clientX-(d.l??d.x))*.014;d.l=e.clientX}else yawTo=Math.max(-1.3,Math.min(1.3,d.y+q*.005))};
 c.onpointerup=c.onpointercancel=e=>{if(d&&d.m<9&&e.type==='pointerup'){if(toyIt&&resolver)toyTap(toyIt);else if(tapTo&&resolver){AU.play('tap');resolver(tapTo)}else if(mode==='roam'){const b=c.getBoundingClientRect(),m=new T3.Vector2((e.clientX-b.left)/b.width*2-1,1-(e.clientY-b.top)/b.height*2);let hit=null,hd=.2;const v=V(0,0,0),near=(x,z,o)=>{v.set(x,.6,z).project(cam);if(v.z<1){const q=Math.hypot((v.x-m.x)*cam.aspect,v.y-m.y);if(q<hd&&Math.hypot(x-player.position.x,z-player.position.z)<30){hd=q;hit={x,z,...o}}}};W.items.forEach(it=>it.st===0&&it.m&&near(it.x,it.z,{it}));npc.forEach(n=>near(n.position.x,n.position.z,{n}));
   if(hit&&hit.n){const n=hit.n;if(Math.hypot(n.position.x-player.position.x,n.position.z-player.position.z)<3.5)return d=null,void talk(n);hit={x:n.position.x,z:n.position.z,n}}if(!hit){ray.setFromCamera(m,cam);const o=ray.ray.origin,q=ray.ray.direction;if(q.y<-.02){const k=Math.min(35,-o.y/q.y);hit={x:o.x+q.x*k,z:o.z+q.z*k}}}if(hit){goal=hit;stuck=0;AU.play('tap')}}}d=null;yawTo=0};
 const KM={ArrowUp:'F',w:'F',W:'F',ArrowLeft:'L',a:'L',A:'L',ArrowRight:'R',d:'R',D:'R'};addEventListener('keydown',e=>{if(e.key==='Escape')return goBack();if(KM[e.key]&&mode==='roam'){e.preventDefault();keys[KM[e.key]]=1}if(e.key==='Enter'&&mode==='roam'&&nearO&&e.target.tagName!=='BUTTON')$('near').click()});addEventListener('keyup',e=>{if(KM[e.key])keys[KM[e.key]]=0});addEventListener('blur',()=>keys={});addEventListener('pagehide',()=>mode==='roam'&&saveW());
 addEventListener('keydown',e=>{if(e.target.tagName==='BUTTON')return;if((e.key==='Enter'||e.key===' '||e.key==='e')&&!$('card').hidden){e.preventDefault();$('card').querySelector('.main')?.click()}});
 document.addEventListener('visibilitychange',()=>{keys={};if(document.hidden&&mode==='roam')saveW();if(AU.ctx)document.hidden?AU.ctx.suspend():AU.ctx.resume()});new ResizeObserver(size).observe($('stage'))};

let pr=Math.min(devicePixelRatio||1,1.5),fN=0,fT=0,lastDt=0,prev=0,nextSanta=45,carO;
function size(){const s=$('stage'),w=s.clientWidth||1,h=s.clientHeight||1;ren.setPixelRatio(pr);ren.setSize(w,h,false);cam.aspect=w/h;cam.fov=w/h<.75?56:46;cam.updateProjectionMatrix();UNI.ph.value=h*pr/2/Math.tan(cam.fov*Math.PI/360);fit();}
function frame(now){requestAnimationFrame(frame);const raw=(now-prev)/1000;prev=now;const dt=lastDt=Math.min(.1,Math.max(0,raw));time.v+=dt;UNI.t.value=time.v;
 for(let i=0;i<tw.length;i++){const w=tw[i];w.t+=dt;const k=Math.min(1,w.t/w.d);try{w.f&&w.f(k,Math.min(w.t,w.d))}catch(e){console.error(e);w.t=w.d;w.f=null}if(k>=1||w.t>=w.d){tw.splice(tw.indexOf(w),1);i--;w.r()}}
 if(chipT>0&&(chipT-=dt)<=0)$('chip').classList.remove('on');if(toastT>0&&(toastT-=dt)<=0)$('toast').classList.remove('on');
 if(W&&!W.over)wallet();updPlayer(dt);updBusya(dt);if(mode==='roam'&&W&&!W.pier&&player.position.z<-175)pierEnd();
 if(cur===street){nextSanta-=dt;if(nextSanta<0&&camMode==='roam'){nextSanta=80;flySanta();AU.play('bells')}{const p=player.position,z=carO.position.z,bl=(Math.abs(p.x+7)<2&&z-p.z>0&&z-p.z<7.5)||truck;if(!bl)carO.position.z-=7*dt;if(z<-200)carO.position.z=60;carO.visible=!truck&&z>-126&&z<30}}
 if(camMode==='roam'||camMode==='walk')follow();if(camMode==='menu'){const n=cam.aspect<.75,q=W?W.p0||0:0;if(W){follow();clT.y=2.3}else{cpT.set(-.7+Math.sin(time.v*.12)*.5,2.1,n?14.5:13.5);clT.set(n?.6:.2,n?2.5:2.4,2)}cp.lerp(cpT,Math.min(1,dt*3));cl.lerp(clT,Math.min(1,dt*3))}
 else if(camMode!=='film'){const a=Math.min(1,dt*(camMode==='roam'?4.2:damp));cp.lerp(cpT,a);cl.lerp(clT,a)}
 yaw+=(yawTo-yaw)*Math.min(1,dt*6);shift+=(shiftTo-shift)*Math.min(1,dt*5);cam.position.copy(cp);const q=cl.clone().sub(cp).applyAxisAngle(V(0,1,0),yaw).add(cp);cam.lookAt(q);
 const w=$('stage').clientWidth,h=$('stage').clientHeight;if(shift>.002)cam.setViewOffset(w,h,0,shift*h,w,h);else if(cam.view&&cam.view.enabled)cam.clearViewOffset();
 sky.position.copy(cp);if(bigT){const m=bigT.body.material,q=bigT.position,a=cam.position,b=player.position,ux=b.x-a.x,uz=b.z-a.z,k=Math.max(0,Math.min(1,((q.x-a.x)*ux+(q.z-a.z)*uz)/(ux*ux+uz*uz||1))),hide=Math.hypot(a.x+ux*k-q.x,a.z+uz*k-q.z)<2.7&&(k<.97||mode==='roam'),o=hide?.14:1;m.opacity+=(o-m.opacity)*Math.min(1,dt*10);const f=m.opacity<.97;if(m.transparent!==f){m.transparent=f;m.needsUpdate=true}m.depthWrite=!f}ren.render(cur,cam);
 // якщо телефон не встигає, знижуємо чіткість
 if(raw<.5){fT+=raw;if(++fN===30){if(fT/30>.026&&pr>.85){pr=Math.max(.8,pr*.78);size()}fN=fT=0}}}
function boot(){
 ren=new T3.WebGLRenderer({canvas:$('c'),antialias:true,powerPreference:'high-performance'});cam=new T3.PerspectiveCamera(50,1,.1,2600);
 street=scene=cur=new T3.Scene();scene.fog=new T3.Fog(FOG,25,170);scene.background=new T3.Color(FOG);lights(scene);world=makeWorld();sky=makeSky();snow=makeSnow(900);aerial=makeAerial();aerial.visible=false;home=makeHome();player=makePlayer();busya=makeBusya();santa=makeSanta();santa.visible=false;
 carO=new T3.Group();carO.add(mesh([B(0x8d2f3c,1.75,.55,4.1,0,.42,0),B(0x2b2740,1.45,.55,2.1,0,.93,.1),B(SNOWC,1.5,.1,2,0,1.24,.1),...[-.8,.8].flatMap(a=>[-1.3,1.3].map(b=>Y(0x1c1924,.33,.33,.22,a,.18,b,0,0,1.5708)))],MAT.world));const L=new Lights();for(const x of[-.6,.6]){L.add(x,.55,-2.1,0xfff0c8,1.5);L.add(x,.55,2.1,0xff3a3a,.9)}carO.add(L.mesh());carO.position.x=-7;scene.add(world,sky,snow,aerial,player,busya,santa,carO);
 reset();wire();size();S.walk=upgrade(S.walk);menu();cp.set(-.7,2.1,14.5);cl.set(.6,2.5,2);$('go').disabled=false;requestAnimationFrame(n=>{prev=n;frame(n)})}
const SNOWC=0xe9edfb;
labels();$('go').textContent=t('load');
setTimeout(()=>{try{if(typeof THREE==='undefined')throw 0;boot()}catch(e){console.error(e);$('go').hidden=true;$('rec').textContent=t('err')}},30);
}
