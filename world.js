// 86-та вулиця від 5-ї авеню до води: крамниці, метро, 3-тя авеню, приватні будинки, Shore Rd, пірс, міст.
const placeOf=(x,z)=>z<-149.5?'p5':z<-117?'p4':z<-57?'p3':z<-46?'p2':z>16.5?'p1':'p0';
const FOG=0x6a4f74, PIER=-150, OBS=[], CAMB=[], // дерева й ятки, крізь які камера не дивиться
 // перешкоди: [x, z, радіус]
 // де можна ходити: [x1, x2, z1, z2]
 WALK=[[-15,3.2,-149.3,27.4],[-69,57,-55.6,-46.3],[-69,57,16.8,27.2],[-69,57,-149.2,-117.7],[-3.6,3.6,-183.4,-148]],
 // місця для знахідок: x, z, з якого боку стоїть гравець, зона
 SPOTS=[[2.1,-9,1,'s'],[2.1,-25,1,'s'],[2.1,-41,1,'s'],[2.1,-64,1,'s'],[2.1,-76,1,'h'],[2.1,-92,1,'h'],[2.1,-108,1,'h'],[-13.3,-9,1,'s'],[-13.3,-28,1,'s'],[-13.3,-74.5,1,'h'],[-13.3,-92,1,'h'],[-13.3,-109,1,'h'],
 [31,-54.6,1,'s'],[43,-54.6,1,'s'],[-35.5,-54.6,1,'s'],[-47.5,-54.6,1,'s'],[31,18.2,1,'s'],[43,18.2,1,'s'],[-35.5,18.2,1,'s'],[-47.5,18.2,1,'s'],
 [22,-146.5,1,'w'],[46,-147,1,'w'],[-20,-146.5,1,'w'],[-44,-147,1,'w'],[34,-133,1,'w'],[-62,-134,1,'w'],[2.1,-168.5,1,'w'],[-.9,-172,-1,'w']],
 PLACES=[['mkP',.4,-163,-Math.PI/2],['fiP',.6,-157.5,Math.PI/2],['p1',1,13],['p2',1,-45],['p3',1,-68],['p4',0,-131],['p5',0,-151]];
class Quads{constructor(){this.p=[];this.u=[];this.c=[];this.k=new T3.Color()}
 add(a,b,c,d,uv,col=0xffffff){this.k.set(col);const k=[this.k.r,this.k.g,this.k.b],[x,y,w,h]=uv,U=[[x,y],[x+w,y],[x+w,y+h],[x,y+h]],Q=[a,b,c,d];for(const i of[0,1,2,0,2,3]){this.p.push(...Q[i]);this.u.push(...U[i]);this.c.push(...k)}}
 // front: фасад у площині x, d=-1 дивиться ліворуч, 1 праворуч
 front(x,d,z,y,w,h,uv,col){const s=d<0?-1:1;this.add([x,y,z+s*w/2],[x,y,z-s*w/2],[x,y+h,z-s*w/2],[x,y+h,z+s*w/2],uv,col)}
 flat(x,y,z,w,l,col){this.add([x-w/2,y,z+l/2],[x+w/2,y,z+l/2],[x+w/2,y,z-l/2],[x-w/2,y,z-l/2],[0,0,1,1],col)}
 mesh(m){const g=new T3.BufferGeometry(),f=(k,a,n)=>g.setAttribute(k,new T3.Float32BufferAttribute(a,n));f('position',this.p,3);f('uv',this.u,2);f('color',this.c,3);return new T3.Mesh(g,m)}}
const cell=(x,y,w,h)=>[(x+1)/1024,1-(y+h-1)/1024,(w-2)/1024,(h-2)/1024];
const SHOPS=[['PIZZA','#b3222d'],['BAKERY','#8a4b1f'],['VARENYKY','#1f5aa6'],['BOOKS','#1c6b4f'],['FLOWERS','#9a2f6d'],['TOYS','#c05a12'],['PHARMACY','#0f7a55'],['CAFE','#6a3f2a']];
const atlas=()=>tex(1024,1024,x=>{
  const lit=['#ffd48a','#ffc56b','#ffe0a8','#ffb95c'];
  for(let i=0;i<8;i++){const X=i*128,dark=i===5||i===6;let g=x.createLinearGradient(0,0,0,160);g.addColorStop(0,dark?'#332b4a':'#ffedc2');g.addColorStop(1,dark?'#4a3d60':lit[i%4]);x.fillStyle=g;x.fillRect(X,0,128,160);
   if(i===6){x.fillStyle='#6f9fd0';x.fillRect(X+22,70,60,50)}
   if(!dark){x.fillStyle=['#c9473f99','#f7f0e2cc','#6d9c7a99','#e9a93c88','#f7f0e2bb'][i%5];x.beginPath();x.moveTo(X,0);x.lineTo(X+50,0);x.quadraticCurveTo(X+38,80,X+12,160);x.lineTo(X,160);x.moveTo(X+128,0);x.lineTo(X+78,0);x.quadraticCurveTo(X+90,80,X+116,160);x.lineTo(X+128,160);x.fill()}
   if(i===1||i===4){x.fillStyle='#1f5a3e';for(let k=0;k<3;k++){x.beginPath();x.moveTo(X+64,40+k*24);x.lineTo(X+36-k*5,86+k*26);x.lineTo(X+92+k*5,86+k*26);x.fill()}for(let k=0;k<12;k++){x.fillStyle=['#ff5a4e','#ffe27a','#7fd0ff'][k%3];x.beginPath();x.arc(X+45+k*37%42,70+k*23%66,3.4,0,7);x.fill()}}
   if(i===2){x.fillStyle='#3a2836';x.beginPath();x.ellipse(X+64,130,20,26,0,0,7);x.arc(X+64,98,14,0,7);x.fill();x.beginPath();x.moveTo(X+51,96);x.lineTo(X+53,76);x.lineTo(X+64,87);x.lineTo(X+75,76);x.lineTo(X+77,96);x.fill()}
   if(i===3){for(const k of[44,64,84]){x.fillStyle='#f8f4ea';x.fillRect(X+k-3,104,6,34);x.fillStyle='#ff8a2a';x.beginPath();x.ellipse(X+k,96,4,9,0,0,7);x.fill()}}
   x.strokeStyle='#efe6da';x.lineWidth=9;x.strokeRect(X+4,4,120,152);x.lineWidth=5;x.beginPath();x.moveTo(X+4,80);x.lineTo(X+124,80);x.moveTo(X+64,4);x.lineTo(X+64,80);x.stroke();x.fillStyle='#f4f7ff';x.fillRect(X,150,128,10)}
  for(let i=0;i<4;i++){const X=i*256,Y0=160;const g=x.createLinearGradient(0,Y0,0,Y0+200);g.addColorStop(0,'#fff1cc');g.addColorStop(1,'#ffc070');x.fillStyle=g;x.fillRect(X,Y0,256,200);
   for(let r=0;r<3;r++){x.fillStyle='#8a5530';x.fillRect(X+14,Y0+66+r*54,228,6);for(let k=0;k<8;k++){const cx=X+30+k*28,cy=Y0+66+r*54;x.fillStyle=[['#d98b3a','#e8b05c','#a85a24'],['#b7252f','#2b54b8','#2f8a4e','#e9a93c'],['#e2507e','#f3b1c8','#ffffff','#c9434d'],['#c62d35','#f2c14a','#46a862']][i][(k*5+r)%3];if(i===1)x.fillRect(cx-9,cy-34-(k%3)*4,17,34+(k%3)*4);else{x.beginPath();x.ellipse(cx,cy-11,12,i===2?16:11,0,0,7);x.fill()}}}
   x.strokeStyle='#3a2836';x.lineWidth=10;x.strokeRect(X+5,Y0+5,246,190)}
  x.textAlign='center';x.textBaseline='middle';
  SHOPS.forEach((s,i)=>{const X=i%2*512,Y0=360+(i>>1)*60;x.fillStyle=s[1];x.fillRect(X,Y0,512,60);x.strokeStyle='#f6e6c0';x.lineWidth=4;x.strokeRect(X+7,Y0+7,498,46);x.fillStyle='#fff4d8';x.font='700 42px Georgia,serif';x.fillText(s[0],X+256,Y0+33)});
  ['86 St','5 Av','3 Av','Shore Rd'].forEach((s,i)=>{x.fillStyle='#0d6b46';x.fillRect(i*256,600,256,64);x.strokeStyle='#fff';x.lineWidth=4;x.strokeRect(i*256+5,605,246,54);x.fillStyle='#fff';x.font='700 40px Arial,sans-serif';x.fillText(s,i*256+128,634)});
  x.fillStyle='#14121c';x.fillRect(512,664,512,120);x.fillStyle='#fff';x.font='700 62px Arial,sans-serif';x.fillText('86 St Subway',768,728);x.fillRect(512,676,512,5);
  ['#1f5a46','#8d1f2c','#28447c','#5b341b'].forEach((c,i)=>{const X=i*128,Y0=664;x.fillStyle='#e9dfd0';x.fillRect(X,Y0,128,200);x.fillStyle=c;x.fillRect(X+12,Y0+12,104,188);x.fillStyle='#ffdf9c';x.fillRect(X+26,Y0+22,76,30);x.strokeStyle='#00000055';x.lineWidth=4;x.strokeRect(X+26,Y0+120,76,62);x.lineWidth=15;x.strokeStyle='#2f7a4a';x.beginPath();x.arc(X+64,Y0+86,22,0,7);x.stroke();x.fillStyle='#e33b46';for(let k=0;k<7;k++){x.beginPath();x.arc(X+64+Math.cos(k*.9)*22,Y0+86+Math.sin(k*.9)*22,4,0,7);x.fill()}x.fillStyle='#e0b04a';x.beginPath();x.arc(X+104,Y0+116,5,0,7);x.fill()});
});
const brickTex=()=>{const t=tex(256,256,x=>{x.fillStyle='#b9b0b0';x.fillRect(0,0,256,256);for(let r=0;r<16;r++)for(let c=-1;c<8;c++){const v=205+rnd()*50|0;x.fillStyle=`rgb(${v},${v-6},${v-8})`;x.fillRect(c*32+(r%2)*16+1.5,r*16+1.5,29,13)}});t.wrapS=t.wrapT=T3.RepeatWrapping;return t};
const paveTex=()=>{const t=tex(256,256,x=>{x.fillStyle='#c6c3d6';x.fillRect(0,0,256,256);for(let i=0;i<70;i++){x.fillStyle=`rgba(${rnd()>.35?'244,247,255':'140,132,165'},${rnd()*.3})`;x.beginPath();x.ellipse(rnd()*256,rnd()*256,8+rnd()*34,5+rnd()*18,rnd()*3,0,7);x.fill()}x.strokeStyle='#8a83a2';x.lineWidth=2.5;x.strokeRect(0,0,256,256);x.beginPath();x.moveTo(128,0);x.lineTo(128,256);x.moveTo(0,128);x.lineTo(256,128);x.stroke()});t.wrapS=t.wrapT=T3.RepeatWrapping;return t};

// Вогники й сяйво: одна хмара точок з мерехтінням
class Lights{constructor(){this.p=[];this.c=[];this.d=[];this.k=new T3.Color()}
 add(x,y,z,col,size,tw=0){this.k.set(col);this.p.push(x,y,z);this.c.push(this.k.r,this.k.g,this.k.b);this.d.push(size,tw,Math.random()*6.28)}
 string(a,b,n,sag,size=.32){const C=[0xff4a4a,0xffd35a,0x58c7ff,0x6fe08a,0xff8ad0];for(let i=0;i<=n;i++){const t=i/n;this.add(a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t-Math.sin(t*3.1416)*sag,a[2]+(b[2]-a[2])*t,C[i%5],size,1)}}
 mesh(){const g=new T3.BufferGeometry();g.setAttribute('position',new T3.Float32BufferAttribute(this.p,3));g.setAttribute('col',new T3.Float32BufferAttribute(this.c,3));g.setAttribute('dat',new T3.Float32BufferAttribute(this.d,3));
  const m=new T3.ShaderMaterial({transparent:true,depthWrite:false,blending:T3.AdditiveBlending,uniforms:UNI,vertexShader:`attribute vec3 col,dat;uniform float t,ph,fk;varying vec3 c;void main(){vec4 v=modelViewMatrix*vec4(position,1.);float w=dat.y>.5?.55+.45*sin(t*2.2+dat.z):1.;float f=exp(-max(0.,-v.z-10.)*(dat.y<-.5?.0006:fk));c=col*w*f*smoothstep(1.,7.,-v.z);gl_Position=projectionMatrix*v;gl_PointSize=clamp(dat.x*ph/-v.z,1.6,420.);}`,
  fragmentShader:`varying vec3 c;void main(){float d=length(gl_PointCoord-.5)*2.;float a=pow(max(0.,1.-d),2.2);a+=smoothstep(.34,.18,d)*.7;gl_FragColor=vec4(c*a,1.);}`});
  const o=new T3.Points(g,m);o.frustumCulled=false;return o}}
const UNI={t:{value:0},ph:{value:800},fk:{value:.011}};

function makeWorld(){
  const g=new T3.Group(),W=[],BR=[],PV=[],Q=new Quads(),L=new Lights(),PL=new Quads(),SN=0xc3c6e6;
  const win=(i)=>cell(i*128,0,128,160);
  const lamp=(x,z,d)=>{OBS.push([x,z,.3]);W.push(Y(0x2c2838,.06,.1,4.6,x,2.3,z,0,0,0,8),Y(0x2c2838,.17,.2,.4,x,.2,z,0,0,0,8),B(0x2c2838,1.1,.07,.07,x+d*.5,4.55,z),B(0x2c2838,.44,.1,.24,x+d*1,4.5,z),B(SN,.44,.06,.24,x+d*1,4.58,z));L.add(x+d,4.4,z,0xffcf86,3.4);L.add(x+d,4.4,z,0xfff0cc,.9);PL.flat(x+d,.03,z,8.5,8.5,0x7a5230)};
  const roofSnow=(x,y,z,w,d)=>W.push(B(SN,w,.18,d,x,y,z));
  function house(d,fx,z,w,h,tint,i){ // d: куди дивиться фасад
    const cx=fx-d*4;BR.push(B(tint,8,h,w-.05,cx,h/2,z));W.push(B(0xd9cdbd,.5,.35,w,fx+d*.1,h-.1,z),B(0xcbbfae,.16,.16,w,fx+d*.05,h*.52,z));roofSnow(cx,h+.16,z,8.5,w);
    const bz=z+w*.2,bw=w*.46,bh=h*.86;BR.push(B(tint,1,bh,bw,fx+d*.4,bh/2,bz));W.push(B(0xd9cdbd,1.2,.2,bw+.2,fx+d*.4,bh,bz));roofSnow(fx+d*.4,bh+.16,bz,1.2,bw+.2);
    for(const y of[1.1,h*.56]){Q.front(fx+d*.91,d,bz-bw*.23,y,1.15,1.7,win(Math.floor(rnd()*8)));Q.front(fx+d*.91,d,bz+bw*.23,y,1.15,1.7,win(Math.floor(rnd()*5)));W.push(B(SN,.2,.09,bw,fx+d*.96,y-.05,bz))}
    const dz=z-w*.27;Q.front(fx+d*.02,d,dz,.72,1.25,2.2,cell(i%4*128,664,128,200));Q.front(fx+d*.02,d,dz,h*.56,1.1,1.6,win(Math.floor(rnd()*7)));
    for(let s=0;s<4;s++)W.push(B(0xa89aa0,.42*(4-s),.18,1.7,fx+d*.21*(4-s),.09+s*.18,dz));
    for(const e of[-.85,.85])W.push(B(0x2c2838,1.6,.05,.05,fx+d*.85,1.35,dz+e,0,0,-d*.42),B(0x2c2838,.06,1,.06,fx+d*1.6,.55,dz+e),B(0x2c2838,.06,1,.06,fx+d*.25,1.2,dz+e));
    W.push(S(0x2a5a40,.42,fx+d*1.25,.3,bz-.5,1,.8,1.5),S(0x2a5a40,.42,fx+d*1.25,.3,bz+.6,1,.8,1.5),S(SN,.4,fx+d*1.25,.5,bz-.5,1,.4,1.4),S(SN,.4,fx+d*1.25,.5,bz+.6,1,.4,1.4));
    L.string([fx+d*.42,h-.3,z-w/2],[fx+d*.42,h-.3,z+w/2],15,.0);if(i%2)L.string([fx+d*1.6,.75,bz-1.1],[fx+d*1.6,.75,bz+1.2],8,-.15,.26);L.add(fx+d*.35,3.1,dz,0xffc77a,1.6);PL.flat(fx+d*1.9,.028,bz,3.4,4.5,0x4a2f18);
  }
  function shop(d,fx,z,w,h,tint,i){
    BR.push(B(tint,8,h,w-.05,fx-d*4,h/2,z));W.push(B(0xd9cdbd,.5,.4,w,fx+d*.1,h-.1,z),B(0x3a2836,.12,3.1,w-.5,fx+d*.03,1.55,z));roofSnow(fx-d*4,h+.18,z,8.5,w);
    const s=SHOPS[i%8];Q.front(fx+d*.12,d,z-d*1.1,.55,w-3.2,2.3,cell([0,0,3,1,2,3,0,3][i%8]*256,160,256,200));Q.front(fx+d*.12,d,z+d*(w/2-1.1),.05,1.35,2.75,cell(i%4*128,664,128,200));Q.front(fx+d*.3,d,z,3.25,w-1,.85,cell(i%2*512,360+(i%8>>1)*60,512,60));
    W.push(B(s[1],1.25,.07,w-1.2,fx+d*.7,3.05,z,0,0,-d*.42),B(0xfff4e0,.06,.24,w-1.2,fx+d*1.27,2.72,z),B(SN,1.1,.07,w-1.2,fx+d*.66,3.13,z,0,0,-d*.42));
    for(let k=-1;k<2;k++)Q.front(fx+d*.03,d,z+k*w*.3,h*.62,1.25,1.8,win(Math.floor(rnd()*8)));
    L.string([fx+d*1.35,2.75,z-w/2+.6],[fx+d*1.35,2.75,z+w/2-.6],13,.0,.36);PL.flat(fx+d*2.2,.028,z,4.6,w,0x7a4d22);
  }
  function car(x,z,c){OBS.push([x,z-1.1,1.05],[x,z+1.1,1.05]);const m=[B(c,1.75,.55,4.1,x,.42,z),S(c,.5,x,.62,z+1.55,1.6,.5,1),S(c,.5,x,.62,z-1.6,1.6,.5,1),B(0x2b2740,1.45,.55,2.1,x,.93,z-.1),B(SN,1.5,.16,2.05,x,1.24,z-.1),B(SN,1.55,.1,.9,x,.76,z+1.4),B(SN,1.55,.1,.75,x,.76,z-1.6),...[-.8,.8].flatMap(a=>[-1.3,1.3].map(b=>Y(0x1c1924,.33,.33,.22,x+a,.18,z+b,0,0,1.5708))),B(0xc92f38,.35,.13,.05,x-.6,.55,z+2.06),B(0xc92f38,.35,.13,.05,x+.6,.55,z+2.06)];W.push(...m)}
  const tints=[0xa8604f,0x9a5a58,0xb0785a,0x8d5566,0xa66a4c,0xc09a7c],cars=[0x3f5f8a,0x8d2f3c,0x56606e,0xb9bccb,0x2f6a5c];
  // крамниці
  for(let i=0;i<8;i++){const z=12-i*7.6;if(z<-41.5)break;shop(-1,4.7,z,7.5,pick([7.6,8.4,9]),tints[i%6],i);shop(1,-17,z,7.5,pick([7.6,8.6,9.4]),tints[(i+3)%6],i+3)}
  for(let i=0;i<2;i++){const z=-60.5-i*7.5;shop(-1,4.7,z,7.4,8.4,tints[(i+4)%6],i+6);shop(1,-17,z,7.4,9,tints[(i+1)%6],i+1)}
  for(let i=2;i<8;i++){const z=-60.8-i*7.3;house(-1,5.1,z,7.2,pick([6.8,7.3,7]),tints[(i*2+1)%6],i);house(1,-17,z,7.2,pick([6.8,7.4,7]),tints[(i+2)%6],i+1)}
  // далекі будинки поперечних вулиць
  for(const s of[1,-1])for(let i=0;i<4;i++)for(const z of[-41.4,-60.4,-112,12.4,31.4]){const x=s>0?63.5+i*8:-75.5-i*8;BR.push(B(tints[i%6],7.8,7.2,7,x,3.6,z));roofSnow(x,7.3,z,8,7)}
  // земля
  W.push(B(0x9c9cc6,260,.1,190,0,-.27,-35));
  for(const [a,b] of[[20,-46],[-56,-116]]){const l=a-b,c=(a+b)/2;PV.push(B(0xb3b1c9,7.6,.3,l,1.4,-.15,c),B(0xb3b1c9,5.2,.3,l,-14.6,-.15,c));W.push(B(0x3c3650,9.7,.1,l,-7.25,-.19,c),B(0xb3aec4,.22,.32,l,-2.42,-.145,c),B(0xb3aec4,.22,.32,l,-12.05,-.145,c));for(let z=a-3;z>b;z-=3.1){W.push(S(0xb3b6dc,.6,-2.75+rr(-.1,.1),-.05,z,.75,.5,rr(1.8,3)),S(0xb3b6dc,.6,-11.7,-.05,z,.75,.5,rr(1.8,3)));W.push(B(0xd9d3a8,.12,.02,1.4,-7.25,-.135,z))}}
  for(const [a,b] of[[-46,-56],[-116,-128]]){const l=a-b,c=(a+b)/2;W.push(B(0x3c3650,200,.1,l,0,-.06,c));for(let k=0;k<8;k++)W.push(B(0xcfd2e2,.5,.02,l-1.5,-1.9+k*.85,0,c));}
  W.push(B(0x3c3650,200,.1,12,0,-.06,21.9));for(let k=0;k<8;k++)W.push(B(0xcfd2e2,.5,.02,9,-1.9+k*.85,0,21.9));
  // парковані авто, дерева, ліхтарі
  for(let i=0;i<20;i++){const z=9-i*6.4;if((z<-42&&z>-60)||z<-112)continue;if(i%5!==3)car(-4,z,cars[i%5]);if(i%4!==1)car(-10.6,z+2,cars[(i+2)%5])}
  for(let i=0;i<8;i++){const z=6-i*17;if(z>-46||(z<-56&&z>-116)){lamp(-1.9,z,1);if(i!==3)lamp(-12.6,z-8,-1)}
    PL.flat(-6.4,-.12,z,1.1,13,0x7a5228);PL.flat(-8.3,-.12,z-6,1,12,0x5b2f3c);PL.flat(-7.2,-.12,z+4,.8,9,0x2f5a5c)}
  const bare=(x,z)=>{OBS.push([x,z,.35]);W.push(Y(0x4a3a44,.09,.16,2.6,x,1.3,z,0,0,0,7));for(let k=0;k<9;k++){const a=k*2.4,t=.45+rnd()*.5,l=rr(1.2,2);W.push(Y(0x4a3a44,.02,.06,l,x+Math.sin(t)*Math.cos(a)*l/2,2.4+k*.12+Math.cos(t)*l/2,z+Math.sin(t)*Math.sin(a)*l/2,Math.sin(a)*t,0,-Math.cos(a)*t,5));for(let j=1;j<4;j++)L.add(x+Math.sin(t)*Math.cos(a)*l*j/3,2.4+k*.12+Math.cos(t)*l*j/3,z+Math.sin(t)*Math.sin(a)*l*j/3,0xffdf9c,.24,1)}};
  for(const z of[-3,-20,-37,-66,-83,-100]){bare(-12.9,z+3);bare(-1.95,z)}
  for(const z of[2,-13,-28,-41])L.string([-1.9,4.3,z],[4.5,4.9,z-3],14,.9,.4);
  const pine=(x,z,s,deco)=>{CAMB.push([x,z,.95*s]);OBS.push([x,z,.9*s]);W.push(Y(0x4a3226,.12*s,.16*s,.6*s,x,.3*s,z));for(let k=0;k<4;k++)W.push(Y(0x1f5a46,.02,(1.15-k*.22)*s,1.05*s,x,(.95+k*.62)*s,z,0,0,0,11),Y(0xdfe8fb,.02,(.62-k*.12)*s,.5*s,x,(1.26+k*.62)*s,z,0,0,0,11));if(deco){for(let k=0;k<46;k++){const h=k/46,a=k*2.4,r=(1.12-h*.95)*s;L.add(x+Math.cos(a)*r,(.6+h*2.6)*s,z+Math.sin(a)*r,[0xff4a4a,0xffd35a,0x58c7ff,0x6fe08a][k%4],.4,1)}L.add(x,3.5*s,z,0xffe9a0,2.4,1)}};
  // вхід у метро: зелені перила й зелені кулі
  {const x=-1.55,z=-33;OBS.push([x,z-.8,.95],[x,z+.8,.95]);W.push(B(0x14121c,1,.04,3,x,.02,z),B(0x1f6a48,.07,1.1,3,x-.5,.55,z),B(0x1f6a48,.07,1.1,3,x+.5,.55,z),B(0x1f6a48,1,1.1,.07,x,.55,z-1.5));for(let k=0;k<5;k++)W.push(B(0x6d6880,.9,.05,.4,x,.05+k*.01,z+1.2-k*.4));for(const s of[-.5,.5]){W.push(Y(0x1f6a48,.05,.06,2,x+s,1,z+1.5),S(0x7ff0a8,.17,x+s,2.1,z+1.5));L.add(x+s,2.1,z+1.5,0x6fffa0,1.5)}W.push(B(0x14121c,1.3,.34,.06,x,2.62,z-1.4),Y(0x1f6a48,.04,.04,2.6,x-.5,1.3,z-1.4),Y(0x1f6a48,.04,.04,2.6,x+.5,1.3,z-1.4));Q.add([x-.62,2.47,z-1.36],[x+.62,2.47,z-1.36],[x+.62,2.77,z-1.36],[x-.62,2.77,z-1.36],cell(512,664,512,120))}
  // парк на Shore Road
  W.push(B(0xa6a4c8,140,.2,22,-6,-.105,-139));PV.push(B(0xb3b1c9,6,.24,23,.6,-.11,-139.5),B(0xb3b1c9,140,.22,5,-6,-.1,-147));pine(6.2,-134,1.7,1);pine(-5.6,-137,1.25,0);pine(-9,-132,1.5,0);pine(9.5,-143,1.4,0);pine(-6.5,-145.5,1.1,1);pine(-14,-141,1.7,0);pine(13,-136,1.6,0);
  const bench=(x,z,r)=>{OBS.push([x,z,.95]);for(const k of[-.8,.8])W.push(B(0x2c2838,.08,.45,.5,x+k*Math.cos(r),.22,z-k*Math.sin(r),0,r));W.push(B(0x7a4c30,2,.08,.5,x,.47,z,0,r),B(SN,1.9,.08,.46,x,.54,z,0,r),B(0x7a4c30,2,.4,.07,x-Math.sin(r)*.27,.8,z-Math.cos(r)*.27,-.15,r))};
  for(const x of[14,30,54,-28,-52])bench(x,-143.6,3.1416);for(const [x,z,s,d] of[[19,-133,1.5,0],[27,-139,1.3,1],[41,-135,1.7,0],[52,-131,1.4,1],[-26,-134,1.6,0],[-35,-139,1.3,1],[-49,-132,1.7,0],[-55,-140,1.4,0]])pine(x,z,s,d);for(const x of[18,38,-16,-38,-58])lamp(x,-145,1);
  bench(4.6,-139,-1.57);bench(-3.4,-141.5,1.57);for(const z of[-132,-146])lamp(-3,z,1);
  // берег і пірс
  W.push(B(0x7d7592,240,2,1,0,-1.05,PIER-.3));const rail=(x1,z1,x2,z2)=>{const l=Math.hypot(x2-x1,z2-z1),r=Math.atan2(x2-x1,z2-z1),n=Math.round(l/1.6);for(const y of[.55,1.05])W.push(B(0x3a3450,.06,.06,l,(x1+x2)/2,y,(z1+z2)/2,0,r));for(let i=0;i<=n;i++)W.push(B(0x3a3450,.08,1.1,.08,x1+(x2-x1)*i/n,.55,z1+(z2-z1)*i/n));W.push(B(SN,.12,.05,l,(x1+x2)/2,1.1,(z1+z2)/2,0,r))};
  for(let z=PIER;z>-184;z-=.62)W.push(B(pick([0x8b6a5c,0x7d5f55,0x977566]),8.4,.14,.56,0,-.07,z-.3));for(let z=-153;z>-184;z-=6)for(const x of[-3.8,3.8])W.push(Y(0x4a3a44,.2,.2,4,x,-2,z));
  rail(-4.1,PIER,-4.1,-184);rail(4.1,PIER,4.1,-184);rail(-4.1,-184,4.1,-184);rail(-4.1,PIER,-74,PIER);rail(4.1,PIER,62,PIER);
  for(const z of[-157,-168,-179]){lamp(-3.8,z,1);lamp(3.8,z-4,-1)}L.string([-3.8,4.2,-157],[-3.8,4.2,-168],14,.8,.4);L.string([-3.8,4.2,-168],[-3.8,4.2,-179],14,.8,.4);
  // вказівники вулиць
  [[-1.9,-44.6,1,2],[-1.9,-114.6,2,3],[-1.9,-7.5,0,1]].forEach(([x,z,a,b])=>{W.push(Y(0x8a8f9f,.04,.04,3.2,x,1.6,z,0,0,0,7));Q.add([x-1.3,2.75,z+.02],[x+.3,2.75,z+.02],[x+.3,3.13,z+.02],[x-1.3,3.13,z+.02],cell(b*256,600,256,64));Q.add([x-1.3,2.3,z+.05],[x+.3,2.3,z+.05],[x+.3,2.68,z+.05],[x-1.3,2.68,z+.05],cell(0,600,256,64))});
  // світлофори на розі
  for(const [x,z] of[[-2,-45.6],[-12.4,-57],[-2,15.4],[3.6,28.3]]){W.push(Y(0x2c2838,.06,.09,3.6,x,1.8,z,0,0,0,8),B(0xd9a52a,.34,.95,.3,x,3.5,z));OBS.push([x,z,.3]);[0xff4a3a,0xffb43a,0x4dff9a].forEach((c,k)=>L.add(x,3.8-k*.3,z+.2,c,k===1?.35:.75))}
  const mBR=new T3.MeshLambertMaterial({vertexColors:true,map:brickTex()}),mPV=new T3.MeshLambertMaterial({vertexColors:true,map:paveTex()}),mQ=new T3.MeshBasicMaterial({map:atlas(),vertexColors:true}),mPL=new T3.MeshBasicMaterial({map:softTex,vertexColors:true,transparent:true,blending:T3.AdditiveBlending,depthWrite:false,fog:false});
  // кожна вулиця окремою групою, щоб не малювати те, чого не видно
  const flush=()=>{g.add(new T3.Mesh(merge(W),MAT.world),new T3.Mesh(merge(BR,2.4),mBR),new T3.Mesh(merge(PV,3.2),mPV),Q.mesh(mQ),PL.mesh(mPL));W.length=BR.length=PV.length=0;for(const q of[Q,PL]){q.p=[];q.u=[];q.c=[]}};
  flush();
  // авеню: будуємо вздовж z і повертаємо на 90 градусів
  const avenue=(cz,sg,fn)=>{const l0=L.p.length,o0=OBS.length,M=new T3.Matrix4().makeRotationY(Math.PI/2).setPosition(0,0,cz),v=V(0,0,0),pos=(a,i0)=>{for(let i=i0;i<a.length;i+=3){v.set(a[i],a[i+1],a[i+2]).applyMatrix4(M);a[i]=v.x;a[i+1]=v.y;a[i+2]=v.z}};fn(sg);for(const a of[W,BR,PV])a.forEach(q=>q.m.premultiply(M));pos(Q.p,0);pos(PL.p,0);pos(L.p,l0);for(let i=o0;i<OBS.length;i++){const [x,z,r]=OBS[i];OBS[i]=[z,cz-x,r]}flush()};
  const ZS=s=>[0,1,2,3,4,5].map(k=>s>0?17.1+k*7.6:-29.1-k*7.6),mid=s=>s>0?36:-48;
  const shops=(s,k0)=>{ZS(s).forEach((z,k)=>{shop(-1,5.9,z,7.5,pick([7.6,8.4,9]),tints[(k+k0)%6],k+k0);shop(1,-5.9,z,7.5,pick([7.6,8.6,9.2]),tints[(k+k0+3)%6],k+k0+4)});for(const e of[1,-1])PV.push(B(0xb3b1c9,2.9,.1,47,e*4.45,-.03,mid(s)));
    for(const z of s>0?[22,40,56]:[-28,-43,-60]){lamp(3.3,z,-1);lamp(-3.3,z+5,1);L.string([-3.3,4.4,z+5],[3.3,4.4,z],10,.6,.4)}for(const z of s>0?[27,34,46]:[-33,-41,-53])car(-1.75,z,pick(cars));for(const z of s>0?[36,52]:[-38,-55])bare(-3.4,z)};
  for(const s of[1,-1]){avenue(-50.9,s,q=>shops(q,q>0?2:5));avenue(21.9,s,q=>shops(q,q>0?0:3));
    avenue(-121.4,s,q=>{ZS(q).forEach((z,k)=>house(1,-5.9,z,7.4,pick([6.8,7.3,7]),tints[(k+q+1)%6],k));PV.push(B(0xb3b1c9,2.9,.1,47,-4.45,-.03,mid(q)));for(const z of q>0?[20,38,55]:[-30,-46,-62])lamp(-3.1,z,1);for(const z of q>0?[26,33,47]:[-36,-52])car(-1.6,z,pick(cars))})}

  // міст Верразано: дві вежі, троси, намисто вогнів
  const BG=[],A=V(-205,0,-330),Z=V(26,0,-560),dir=Z.clone().sub(A),len=dir.length();dir.normalize();const ang=Math.atan2(dir.x,dir.z),at=(s,y,o=0)=>[A.x+dir.x*s+dir.z*o,y,A.z+dir.z*s-dir.x*o],c1=0x9a86b4,c2=0x7c6b9a;
  for(const s of[0,len]){for(const o of[-6,6])BG.push(B(c1,5,74,5,...at(s,36,o),0,ang));BG.push(B(c1,17,9,5,...at(s,70),0,ang),B(c1,17,6,5,...at(s,21),0,ang))}
  BG.push(B(c2,13,3,len+260,...at(len/2,24),0,ang));
  const cab=s=>s<0?26+(s+130)/130*46:s>len?72-(s-len)/130*46:30+Math.pow((s/len-.5)*2,2)*42;
  for(let s=-130;s<len+130;s+=9){const y=cab(s),y2=cab(s+9);for(const o of[-6,6]){const a=V(...at(s,y,o)),b=V(...at(s+9,y2,o)),m=a.clone().add(b).multiplyScalar(.5),q=new T3.Quaternion().setFromUnitVectors(V(0,1,0),b.clone().sub(a).normalize());BG.push({g:new T3.CylinderGeometry(.6,.6,a.distanceTo(b),5),c:c1,m:new T3.Matrix4().compose(m,q,V(1,1,1))},B(c2,.35,y-24,.35,...at(s,(y+24)/2,o)))}L.add(...at(s,y+1,-6),0xbfffe8,7,-1);L.add(...at(s+4.5,(y+y2)/2+1,-6),0xbfffe8,5,-1);L.add(...at(s,26,-7),0xffcf86,5,-1)}
  for(const s of[0,len])L.add(...at(s,77),0xff5a4e,14,-1);
  g.add(new T3.Mesh(merge(BG),new T3.MeshBasicMaterial({vertexColors:true,fog:false})));
  // Стейтен-Айленд і далекий Мангеттен
  const FR=[];for(let i=0;i<26;i++)FR.push(S(0x4d3c62,60,-300+i*32,-22,-700-Math.sin(i)*20,1.2,.55+.2*Math.sin(i*1.7),.5));
  for(let i=0;i<26;i++){const h=rr(24,95)*(i===12?1.6:1),x=330+i*9,z=-520+i*7;FR.push(B(0x41325c,7,h,7,x,h/2-3,z));for(let k=0;k<h/6;k++)L.add(x-3+rnd()*6,rnd()*h,z+4.5,k%4?0xffd79a:0xcfe4ff,7,-1);if(i===12)L.add(x,h+4,z,0xff6a5e,12,-1)}
  for(let i=0;i<120;i++)L.add(rr(-330,460),rr(0,14),-662+rr(-3,3),pick([0xffd79a,0xffc070,0xcfe4ff]),4,-1);
  g.add(new T3.Mesh(merge(FR),new T3.MeshBasicMaterial({vertexColors:true,fog:false})));
  const water=new T3.Mesh(new T3.PlaneGeometry(1600,700),new T3.ShaderMaterial({uniforms:UNI,vertexShader:`varying vec3 p;void main(){vec4 w=modelMatrix*vec4(position,1.);p=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`,
   fragmentShader:`varying vec3 p;uniform float t;float h(vec2 q){return fract(sin(dot(q,vec2(12.9,78.2)))*43758.5);}float n(vec2 q){vec2 i=floor(q),f=fract(q);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
   void main(){float d=length(p.xz-cameraPosition.xz);vec3 c=mix(vec3(.13,.11,.24),vec3(.47,.34,.47),smoothstep(10.,420.,d));float w=n(p.xz*vec2(.35,1.6)+vec2(t*.25,t*.5));w*=n(p.xz*vec2(.9,3.4)-vec2(t*.4,0.));c+=vec3(.95,.68,.5)*smoothstep(.45,.85,w)*.3*smoothstep(500.,60.,d);float a=smoothstep(.35,.0,abs(fract(p.x*.021)-.5))*smoothstep(330.,120.,d);c+=vec3(.5,.62,.6)*a*smoothstep(.3,.7,w)*.5;gl_FragColor=vec4(c,1.);}`}));
  water.rotation.x=-Math.PI/2;water.position.set(0,-1.5,PIER-350);g.add(water);
  g.add(L.mesh());return g;
}
function makeSky(){
  const g=new T3.Group(),t=tex(16,512,(x)=>{const q=x.createLinearGradient(0,0,0,512);[[0,'#17163a'],[.25,'#2b2454'],[.4,'#54406f'],[.49,'#946584'],[.52,'#6a4f74'],[1,'#6a4f74']].forEach(s=>q.addColorStop(...s));x.fillStyle=q;x.fillRect(0,0,16,512)});
  g.add(new T3.Mesh(new T3.SphereGeometry(1100,24,24),new T3.MeshBasicMaterial({map:t,side:T3.BackSide,fog:false,depthWrite:false})));
  const L=new Lights();for(let i=0;i<260;i++){const a=rr(0,6.28),e=rr(.16,1.4);L.add(900*Math.cos(e)*Math.cos(a),900*Math.sin(e),900*Math.cos(e)*Math.sin(a),0xdfe6ff,rr(3,8),i%3?-1:1)}
  // мерехтливі зорі лишаємо без туману
  for(let i=1;i<L.d.length;i+=3)L.d[i]=-1;
  L.add(230,470,-700,0xfff3da,190,-1);const m=L.mesh();g.add(m);
  const moon=new T3.Mesh(new T3.CircleGeometry(34,40),new T3.MeshBasicMaterial({color:0xfff6e2,fog:false}));moon.position.set(230,470,-700);moon.lookAt(0,0,0);g.add(moon);return g;
}
function makeSnow(n){const p=[];for(let i=0;i<n;i++)p.push(Math.random()*30,Math.random()*16,Math.random()*30);const g=new T3.BufferGeometry();g.setAttribute('position',new T3.Float32BufferAttribute(p,3));
  const m=new T3.ShaderMaterial({transparent:true,depthWrite:false,uniforms:UNI,vertexShader:`uniform float t,ph;varying float a;void main(){vec3 b=vec3(30.,16.,30.),q=position+vec3(sin(t*.5+position.z)*.7+t*.25,-t*(.75+fract(position.x)*.5),sin(t*.4+position.x)*.6);q=mod(q-cameraPosition,b)-b*.5+cameraPosition;vec4 v=viewMatrix*vec4(q,1.);gl_Position=projectionMatrix*v;gl_PointSize=min(.075*ph/-v.z,16.);a=smoothstep(.6,2.5,-v.z)*.85;}`,fragmentShader:`varying float a;void main(){float d=length(gl_PointCoord-.5)*2.;gl_FragColor=vec4(.95,.96,1.,a*smoothstep(1.,.25,d));}`});
  const o=new T3.Points(g,m);o.frustumCulled=false;return o}
function lights(s,warm){s.add(new T3.HemisphereLight(warm?0xffe2bd:0xb6b8d6,warm?0x7a4a38:0x6f5c6e,warm?.75:.82));const a=new T3.DirectionalLight(warm?0xffcf94:0xffd3a0,warm?.6:.62);a.position.set(-3,6,7);const b=new T3.DirectionalLight(warm?0xffa85c:0x9fb4ff,warm?.4:.7);b.position.set(5,7,-8);s.add(a,b)}

function makeHome(){
  const s=new T3.Scene();s.background=new T3.Color(0x3a1f2a);lights(s,1);const W=[],L=new Lights(),Q=new Quads();
  W.push(B(0x9c6238,12,.2,9,0,-.1,1.5));for(let i=0;i<12;i++)W.push(B(i%2?0xa66b3e:0x945a32,.98,.02,9,-5.4+i,.005,1.5));
  W.push(B(0x2f6a5c,12,5.2,.2,0,2.6,-3),B(0xf0e4cf,12,1.1,.24,0,.55,-2.98),B(0xe3d3b8,12,.1,.3,0,1.12,-2.95),B(0x2a5f53,.2,5.2,9,-4.6,2.6,1.5),B(0x2a5f53,.2,5.2,9,4.6,2.6,1.5),B(0xf0e4cf,12,.2,.4,0,5,-2.9));
  // вікно з мостом
  const wt=tex(256,256,x=>{const g=x.createLinearGradient(0,0,0,256);g.addColorStop(0,'#1d1b45');g.addColorStop(1,'#a06c8c');x.fillStyle=g;x.fillRect(0,0,256,256);x.strokeStyle='#d8c8ee';x.lineWidth=5;x.strokeRect(52,96,10,100);x.strokeRect(190,96,10,100);x.lineWidth=3;x.beginPath();x.moveTo(0,160);x.lineTo(57,98);x.quadraticCurveTo(126,218,195,98);x.lineTo(256,160);x.moveTo(0,186);x.lineTo(256,186);x.stroke();x.fillStyle='#fff';for(let i=0;i<60;i++)x.fillRect(rnd()*256,rnd()*256,2.4,2.4);x.fillStyle='#463a66';x.fillRect(0,200,256,56)});
  const w=new T3.Mesh(new T3.PlaneGeometry(1.7,1.9),new T3.MeshBasicMaterial({map:wt}));w.position.set(0,3,-2.88);s.add(w);
  W.push(B(0xfaf3e6,2,.14,.16,0,4,-2.84),B(0xfaf3e6,2.1,.14,.3,0,2,-2.8),B(0xfaf3e6,.13,2,.16,-.92,3,-2.84),B(0xfaf3e6,.13,2,.16,.92,3,-2.84),B(0xfaf3e6,.07,1.9,.12,0,3,-2.84),B(0xfaf3e6,1.8,.07,.12,0,3,-2.84),B(RD,.5,2.5,.12,-1.25,2.85,-2.8),B(RD,.5,2.5,.12,1.25,2.85,-2.8));
  // камін
  W.push(B(0x9b4a3c,2,1.7,.7,2.5,.85,-2.6),B(0x2a1a1c,1.1,1,.1,2.5,.55,-2.24),B(0x6b3d22,2.3,.16,.95,2.5,1.75,-2.5),Y(0x6b3d22,.09,.09,.8,2.5,.15,-2.2,0,0,1.5708),Y(0x5b341b,.08,.08,.7,2.45,.28,-2.2,0,.3,1.4));for(const [x,c] of[[1.8,RD],[2.3,0xf4ead6],[2.8,0x1f7a5c]])W.push(B(c,.2,.42,.08,x,1.44,-2.05),S(c,.12,x+.07,1.22,-2,1.4,.8,.7),B(IV,.23,.1,.1,x,1.63,-2.05));
  // ялинка
  const tx=-2.35,tz=-1.7;W.push(Y(0x6b3d22,.15,.18,.5,tx,.25,tz));for(let k=0;k<5;k++)W.push(Y(k%2?0x1f6a48:0x258055,.03,1.15-k*.19,1.05,tx,.95+k*.6,tz,0,0,0,14));for(let k=0;k<70;k++){const h=k/70,a=k*2.4,r=1.08-h*.95;L.add(tx+Math.cos(a)*r,.6+h*3,tz+Math.sin(a)*r,[0xff5a4e,0xffd35a,0x58c7ff,0x8ff0a0][k%4],.34,1)}L.add(tx,4,tz,0xffe9a0,1.7);W.push(S(0xffe08a,.13,tx,3.98,tz));
  for(let k=0;k<14;k++){const a=k*1.7,r=1.02-k*.06;W.push(S([RD,GO,0xf4ead6][k%3],.09,tx+Math.cos(a)*r,.65+k*.2,tz+Math.sin(a)*r))}
  W.push(part(new T3.CylinderGeometry(2.6,2.6,.03,40),0x8d2f3c,[0,.03,1.2]),part(new T3.CylinderGeometry(2.3,2.3,.035,40),0xe8d4b0,[0,.03,1.2]),part(new T3.CylinderGeometry(2.1,2.1,.04,40),0xa63a48,[0,.03,1.2]));
  L.string([-4,4.6,-2.8],[0,4.7,-2.8],12,.5,.34);L.string([0,4.7,-2.8],[4,4.6,-2.8],12,.5,.34);L.add(2.5,.6,-2,0xff8a2a,2.6,1);L.add(2.4,.45,-2,0xffc84a,1.5,1);L.add(2.6,.75,-2,0xff6a1a,1.4,1);
  s.add(new T3.Mesh(merge(W),MAT.world),L.mesh());return s;
}

// Район згори: тільки для заставки
function makeAerial(){
  const g=new T3.Group(),n=1500,wt=tex(128,128,x=>{x.fillStyle='#6d4a56';x.fillRect(0,0,128,128);for(let r=0;r<4;r++)for(let c=0;c<5;c++){x.fillStyle=rnd()>.38?pick(['#ffd48a','#ffbf60','#ffe6b8']):'#33284a';x.fillRect(7+c*24,9+r*31,14,18)}});
  const side=new T3.MeshBasicMaterial({map:wt}),roof=new T3.MeshBasicMaterial({color:0xb4b2d6}),m=new T3.InstancedMesh(new T3.BoxGeometry(1,1,1),[side,side,roof,roof,side,side],n),M=new T3.Matrix4(),L=new Lights(),W=[];let k=0;
  // авеню вздовж x, вулиці вздовж z, як на карті
  const avs=[290,235,180,125,70,22,-51,-122];
  for(let a=0;a<avs.length-1;a++)for(let s=-13;s<=13;s++){const x0=s*27-7.2;if(Math.abs(s)<1)continue;const z0=avs[a],z1=avs[a+1],d=z0-z1-12,cnt=Math.floor(d/13);for(let i=0;i<cnt;i++)for(const o of[-6.5,6.5]){if(k>=n)break;const h=rr(6,a<5?15:10)*(rnd()>.95?1.8:1);M.compose(V(x0+o,h/2,z0-6-(i+.5)*d/cnt),new T3.Quaternion(),V(9,h,d/cnt-1.5));m.setMatrixAt(k++,M)}}
  m.count=k;g.add(m);W.push(B(0x9a94c4,900,.1,460,0,-.35,80));
  for(const a of avs){W.push(B(0x4c4164,760,.1,11,0,-.2,a));for(let x=-370;x<370;x+=11)L.add(x,4,a+(x%2?4:-4),0xffb860,6)}
  for(let s=-14;s<=14;s++){W.push(B(0x4c4164,8,.1,420,s*27+6.3,-.22,85));for(let z=-118;z<290;z+=19)L.add(s*27+6.3,4,z,0xffcf86,4.4)}
  for(let i=0;i<240;i++)L.add(rr(-350,350),rr(8,14),rr(-118,285),[0xff4a4a,0x6fe08a,0x58c7ff,0xffd35a][i%4],2.6,1);
  g.add(new T3.Mesh(merge(W),new T3.MeshBasicMaterial({vertexColors:true})),L.mesh());return g;
}

// ---- Місця, де щось відбувається: у кожної вулиці своє ----
const STALLS=[['mk',-2.5,-163,Math.PI/2,1.3],['ba',-24,-47.6,Math.PI,.8],['co',14,25.6,Math.PI,1.3],['tr',-20,22,0,2.5],['sn',12,-139,0,.8]];
function makeStall(k){const g=new T3.Group(),L=new Lights(),W=[];
 const awn=(w,z,a,b)=>{for(let i=0;i<8;i++)W.push(B(i%2?b:a,w/8,.07,1.7,-w/2+w/16+i*w/8,2.55,z,.22));for(const x of[-w/2,w/2])W.push(Y(0x5b3a26,.05,.05,2.6,x,1.3,z+.7),Y(0x5b3a26,.05,.05,2.6,x,1.3,z-.7));for(let i=0;i<9;i++)L.add(-w/2+i*w/8,2.42,z+.86,[0xff5a4e,0xffd35a,0x58c7ff,0x8ff0a0][i%4],.42,1);L.add(0,2.1,z,0xffcf86,2.6)};
 const sign=(txt,c,w,y,z)=>{const m=new T3.Mesh(new T3.PlaneGeometry(w,.52),new T3.MeshBasicMaterial({map:tex(512,112,x=>{x.fillStyle=c;x.fillRect(0,0,512,112);x.strokeStyle='#fff3d6';x.lineWidth=6;x.strokeRect(8,8,496,96);x.fillStyle='#fff3d6';x.font='bold 60px Georgia,serif';x.textAlign='center';x.textBaseline='middle';x.fillText(txt,256,60,470)})}));m.position.set(0,y,z);g.add(m)};
 if(k==='mk'){awn(3.6,0,0xc92f38,0xf6ead6);sign('GARAGE SALE','#a3202c',3.1,3.05,.72);W.push(B(0x8a5a36,3.4,.09,.9,0,.82,.45),B(0xf4ead6,3.5,.5,.03,0,.6,.92),B(0x8a5a36,.08,.8,.08,-1.6,.4,.3),B(0x8a5a36,.08,.8,.08,1.6,.4,.3));['teapot','cups','football','clock','lamp'].filter(i=>MODELS[i]).forEach((i,n,a)=>{const m=itemMesh(i);m.scale.setScalar(.5);m.position.set(-1.3+n*2.6/Math.max(1,a.length-1),.87,.45);g.add(m)})}
 if(k==='co'){awn(2.6,0,0x1f7a5c,0xf6ead6);sign('HOT COCOA','#6a3f2a',2.3,3.05,.72);W.push(B(0x7a4630,2.4,.95,.7,0,.48,.4),B(0xf4ead6,2.5,.07,.8,0,.97,.4),Y(0xc92f38,.24,.24,.5,-.7,1.25,.4),S(0xc92f38,.24,-.7,1.5,.4,1,.4,1));for(let i=0;i<4;i++)W.push(Y(0xfff6e6,.09,.07,.18,0+i*.28,1.09,.5),S(0xffffff,.07,i*.28,1.2,.5))}
 if(k==='tr'){W.push(Y(0x4a3226,.3,.4,1.3,0,.6,0),Y(0xa3202c,1.5,1.6,.5,0,.25,0,0,0,0,18));for(let i=0;i<7;i++)W.push(Y(i%2?0x1f6a48:0x2a7f58,.05,2.5-i*.32,1.9,0,1.9+i*1.05,0,0,0,0,18));for(let i=0;i<150;i++){const h=i/150,a=i*2.4,r=2.35*(1-h)+.1;L.add(Math.cos(a)*r,1.5+h*7.3,Math.sin(a)*r,[0xff5a4e,0xffd35a,0x58c7ff,0x8ff0a0,0xffffff][i%5],.6,1)}L.add(0,9.2,0,0xffe9a0,3.4);W.push(S(0xffe08a,.3,0,9.1,0));for(let i=0;i<24;i++){const h=i/24,a=i*1.7,r=2.3*(1-h)+.12;W.push(S([0xd3202e,0xe9a320,0xf4ead6][i%3],.17,Math.cos(a)*r,1.6+h*6.8,Math.sin(a)*r))}for(let i=0;i<5;i++){const a=.4+i*1.1;W.push(B([0xc92f38,0x2b6fb8,0xe9a320][i%3],.6,.5,.6,Math.cos(a)*1.9,.25,Math.sin(a)*1.9,0,a),B(0xfff3d6,.12,.52,.62,Math.cos(a)*1.9,.25,Math.sin(a)*1.9,0,a))}}
 if(W.length){g.body=mesh(W,k==='tr'?MAT.item.clone():MAT.item);g.add(g.body)}
 if(k==='sn'){g.stage=[[S(0xf4f7ff,.62,0,.5,0)],[S(0xf4f7ff,.44,0,1.32,0),S(0x2c2838,.045,0,1.25,.43),S(0x2c2838,.045,0,1.45,.42)],[S(0xf4f7ff,.31,0,1.95,0),S(0x2c2838,.045,-.11,2.03,.28),S(0x2c2838,.045,.11,2.03,.28),Y(0xff8a2a,.005,.05,.34,0,1.94,.42,1.57),Y(0x2c2838,.34,.34,.05,0,2.18,0),Y(0x2c2838,.22,.22,.36,0,2.36,0),O(0xc92f38,.27,.08,0,1.68,0,1.57),Y(0x5b3a26,.025,.03,.8,-.7,1.5,0,0,0,1),Y(0x5b3a26,.025,.03,.8,.7,1.5,0,0,0,-1)]].map(p=>{const m=mesh(p,MAT.item);m.visible=false;g.add(m);return m});g.add(mesh([S(0xf4f7ff,.6,-.9,.1,.3,1,.5,1),S(0xf4f7ff,.5,.9,.08,.1,1,.5,1),S(0xf4f7ff,.45,.3,.05,.8,1.3,.4,1)],MAT.item))}
 if(k!=='sn'&&k!=='ba')g.add(L.mesh());return g}
