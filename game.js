const c=document.getElementById('game'),ctx=c.getContext('2d');
let W,H,DPR;
function resize(){DPR=Math.min(devicePixelRatio||1,2);W=innerWidth;H=innerHeight;c.width=W*DPR;c.height=H*DPR;c.style.width=W+'px';c.style.height=H+'px';ctx.setTransform(DPR,0,0,DPR,0,0)}addEventListener('resize',resize);resize();
const rnd=(a,b)=>a+Math.random*(b-a),clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const keys={},joy={x:0,y:0};let paused=false;
addEventListener('keydown',e=>{keys[e.key.toLower?e.key.toLowerCase():e.key]=true;if(e.code==='Space')dash();if(e.key.toLowerCase()==='j')bolt()});addEventListener('keyup',e=>keys[e.key.toLowerCase()]=false);
const stick=document.getElementById('stick'),joyzone=document.getElementById('joystick');
function joyMove(e){let r=joyzone.getBoundingClientRect(),p=e.touches?e.touches[0]:e,x=p.clientX-(r.left+r.width/2),y=p.clientY-(r.top+r.height/2),m=Math.hypot(x,y)||1,xs=clamp(x,-38,38),ys=clamp(y,-38,38);if(m>38){x=x/m*38;y=y/m*38;xs=x;ys=y}joy.x=x/38;joy.y=y/38;stick.style.left=(29+xs)+'px';stick.style.top=(29+ys)+'px'}
joyzone.addEventListener('pointerdown',e=>{joyzone.setPointerCapture(e.pointerId);joyMove(e)});joyzone.addEventListener('pointermove',e=>{if(e.buttons)joyMove(e)});function joyEnd(){joy.x=joy.y=0;stick.style.left='29px';stick.style.top='29px'}joyzone.addEventListener('pointerup',joyEnd);joyzone.addEventListener('pointercancel',joyEnd);
const player={x:0,y:0,r:20,hp:100,maxHp:100,lv:1,xp:0,maxXp:60,speed:155,inv:0,attackCd:0,dashCd:0,boltCd:0,form:'Slime',atk:18};
let enemies=[],particles=[],bolts=[],chests=[],kills=0,treeTick=0,showQuest=true;
for(let i=0;i<18;i++)chests.push({x:rnd(-700,700),y:rnd(-500,500),open:false});
function spawnEnemy(){let a=Math.random()*Math.PI*2,d=rnd(350,520);return{x:player.x+Math.cos(a)*d,y:player.y+Math.sin(a)*d,r:rnd(13,21),hp:rnd(28,42),maxHp:42,type:Math.random()<.25?'wolf':'slime',speed:rnd(42,62),hurt:0}};
for(let i=0;i<7;i++)enemies.push(spawnEnemy());
let cam={x:0,y:0};
function dist(a,b){return Math.hypot(a.x-b.x,a.y-b.y)}
function dash(){if(paused||player.dashCd>0)return;let dx=joy.x||(keys.d||keys.arrowright?1:keys.a||keys.arrowleft?-1:0),dy=joy.y||(keys.s||keys.arrowdown?1:keys.w||keys.arrowup?-1:0);if(!dx&&!dy)return;let m=Math.hypot(dx,dy)||1;player.x+=dx/m*115;player.y+=dy/m*115;player.dashCd=2.2;player.inv=.45;burst(player.x,player.y,'#8ce8ff',12)}
document.getElementById('dash').onclick=dash;
function bolt(){if(paused||player.boltCd>0)return;let dx=joy.x||(keys.d||keys.arrowright?1:keys.a||keys.arrowleft?-1:0),dy=joy.y||(keys.s||keys.arrowdown?1:keys.w||keys.arrowup?-1:0);if(!dx&&!dy){dx=1;dy=0}let m=Math.hypot(dx,dy);bolts.push({x:player.x,y:player.y,vx:dx/m*330,vy:dy/m*330,life:1.6});player.boltCd=1.1}
document.getElementById('bolt').onclick=bolt;
function burst(x,y,color,n){for(let i=0;i<n;i++){let a=Math.random()*6.28,s=rnd(20,100);particles.push({x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s,life:rnd(.35,.7),color,size:rnd(2,5)})}}
function msg(s){let el=document.getElementById('message');el.textContent=s;el.style.opacity=1;clearTimeout(msg.t);msg.t=setTimeout(()=>el.style.opacity=0,2200)}
function evolution(){paused=true;let panel=document.getElementById('panel'),choices=document.getElementById('choices');choices.innerHTML='';let opts=[['Tempest Slime','Speed +25%, Aqua Bolt damage +12','tempest'],['Guardian Slime','Max HP +40, faster recovery','guardian'],['Predator Slime','Attack +10, gains essence from kills','predator']];opts.forEach(o=>{let b=document.createElement('button');b.className='choice';b.innerHTML=`<strong>${o[0]}</strong>${o[1]}`;b.onclick=()=>{if(o[2]=='tempest'){player.speed*=1.25;player.atk+=4}else if(o[2]=='guardian'){player.maxHp+=40;player.hp=player.maxHp}else{player.atk+=10}player.form=o[0];panel.style.display='none';paused=false;msg(o[0]+' evolution complete!');burst(player.x,player.y,'#ffe58a',40)};choices.appendChild(b)});panel.style.display='flex'}
function getText(){let q=document.getElementById('questText');if(kills<3)q.textContent=`Defeat 3 forest beasts — ${kills}/3`;else if(kills<8)q.textContent=`Explore and defeat more beasts — ${kills}/8`;else q.textContent='Forest threat cleared! Continue exploring'}
let last=performance.now(),time=0;
function update(dt){if(paused)return;time+=dt;player.attackCd-=dt;player.dashCd-=dt;player.boltCd-=dt;player.inv-=dt;if(player.hp<player.maxHp&&player.form==='Guardian Slime')player.hp=Math.min(player.maxHp,player.hp+dt*2);
let dx=(keys.d||keys.arrowright?1:0)-(keys.a||keys.arrowleft?1:0)+joy.x,dy=(keys.s||keys.arrowdown?1:0)-(keys.w||keys.arrowup?1:0)+joy.y,m=Math.hypot(dx,dy);if(m>1){dx/=m;dy/=m}player.x+=dx*player.speed*dt;player.y+=dy*player.speed*dt;
if(player.attackCd<=0){for(let e of enemies){if(dist(player,e)<player.r+e.r+6){e.hp-=player.atk*dt*1.7;e.hurt=.1;player.attackCd=.12}}}
for(let e of enemies){e.hurt-=dt;let d=dist(player,e);if(d<e.r+player.r&&player.inv<=0){player.hp-=12*dt;if(d>0){player.x+=(player.x-e.x)/d*40*dt;player.y+=(player.y-e.y)/d*40*dt}}let a=Math.atan2(player.y-e.y,player.x-e.x);e.x+=Math.cos(a)*e.speed*dt;e.y+=Math.sin(a)*e.speed*dt;if(e.hp<=0&&e.dead!==true){e.dead=true;kills++;player.xp+=18;burst(e.x,e.y,e.type=='wolf'?'#c8ffdd':'#79dfff',16);if(kills===3){msg('Quest progress: 3 beasts defeated!');}if(player.xp>=player.maxXp){player.xp-=player.maxXp;player.lv++;player.maxXp=Math.round(player.maxXp*1.35);player.hp=player.maxHp;evolution()}}}
for(let i=enemies.length-1;i>=0;i--)if(enemies[i].dead)enemies.splice(i,1);
if(enemies.length<7){for(let i=enemies.length;i<7;i++)enemies.push(spawnEnemy())}
for(let b of bolts){b.x+=b.vx*dt;b.y+=b.vy*dt;b.life-=dt;for(let e of enemies){if(!e.dead&&dist(b,e)<b.life&&dist(b,e)<e.r+9){e.hp-=16+(player.atk*.3);b.life=0;burst(b.x,b.y,'#77dfff',5)}}}bolts=bolts.filter(b=>b.life>0);
for(let p of particles){p.x+=p.vx*dt;p.y+=p.vy*dt;p.vx*=.96;p.vy*=.96;p.life-=dt}particles=particles.filter(p=>p.life>0);
for(let x of chests){if(!x.open&&dist(player,x)<28){x.open=true;player.hp=Math.min(player.maxHp,player.hp+25);player.xp+=12;burst(x.x,x.y,'#ffe58a',18);msg('Ancient chest: restored 25 HP')}}
if(player.hp<=0){player.hp=player.maxHp;player.x-=100;player.y-=100;msg('The slime reforms at the grove');}
cam.x+=(player.x-cam.x)*Math.min(1,dt*5);cam.y+=(player.y-cam.y)*Math.min(1,dt*5);getText();document.getElementById('hp').style.width=(player.hp/player.maxHp*100)+'%';document.getElementById('level').textContent='Lv.'+player.lv}
function ground(){ctx.fillStyle='#163d31';ctx.fillRect(0,0,W,H);ctx.save();ctx.translate(W/2-cam.x,H/2-cam.y);let gs=64,ox=-Math.ceil(cam.x/W)*gs-400,oy=-Math.ceil(cam.y/H)*gs-400;for(let x=-1400;x<1400;x+=gs)for(let y=-1400;y<1400;y+=gs){ctx.fillStyle=((x/gs+y/gs)%2===0)?'#1a4838':'#194636';ctx.fillRect(x,y,gs,gs)}
for(let i=-9;i<=9;i++){ctx.fillStyle='rgba(255,255,255,.025)';ctx.fillRect(i*128,-1000,2,2000);ctx.fillRect(-1000,i*128,2000,2)}
for(let i=0;i<60;i++){let x=((i*239)%1800)-900,y=((i*173)%1500)-750;ctx.fillStyle='#102e25';ctx.beginPath();ctx.ellipse(x,y,16,24,0,0,7);ctx.fill();ctx.fillStyle='#236347';ctx.beginPath();ctx.arc(x,y-10,13,0,7);ctx.fill();ctx.fillStyle='#2d7651';ctx.beginPath();ctx.arc(x-8,y-11,7,0,7);ctx.fill();ctx.beginPath();ctx.arc(x+8,y-12,7,0,7);ctx.fill()}ctx.restore()}
function draw(){ctx.clearRect(0,0,W,H);ground();ctx.save();ctx.translate(W/2-cam.x,H/2-cam.y);
for(let x of chests){ctx.fillStyle='#a98745';ctx.fillRect(x.x-11,x.y-7,22,16);ctx.fillStyle='#d9bc68';ctx.fillRect(x.x-12,x.y-9,24,7);ctx.strokeStyle='#5d4425';ctx.strokeRect(x.x-11,x.y-7,22,16)}
for(let b of bolts){ctx.fillStyle='#77dfff';ctx.shadowColor='#77dfff';ctx.shadowBlur=12;ctx.beginPath();ctx.arc(b.x,b.y,7,0,7);ctx.fill();ctx.shadowBlur=0}
for(let e of enemies){ctx.save();ctx.translate(e.x,e.y);ctx.fillStyle=e.hurt>0?'#fff':(e.type=='wolf'?'#79b99a':'#62b6bb');ctx.shadowColor='#78dbe0';ctx.shadowBlur=e.type=='slime'?8:0;ctx.beginPath();ctx.ellipse(0,3,e.r,e.r*.85,0,0,7);ctx.fill();ctx.shadowBlur=0;ctx.fillStyle='#102a25';ctx.beginPath();ctx.arc(-e.r*.35,-2,2,0,7);ctx.arc(e.r*.35,-2,2,0,7);ctx.fill();ctx.fillStyle='#ff7777';ctx.fillRect(-e.r,-e.r-8,e.r*2,4);ctx.fillStyle='#74dd75';ctx.fillRect(-e.r,-e.r-8,e.r*2*(e.hp/e.maxHp),4);ctx.restore()}
ctx.save();ctx.translate(player.x,player.y);if(player.inv>0&&Math.floor(time*15)%2)ctx.globalAlpha=.45;ctx.fillStyle='#78d7c7';ctx.shadowColor='#87f0e8';ctx.shadowBlur=18;ctx.beginPath();ctx.ellipse(0,5,player.r*1.05,player.r*.9,0,0,7);ctx.fill();ctx.shadowBlur=0;ctx.fillStyle='#b9fff1';ctx.beginPath();ctx.ellipse(-7,-8,7,5,-.4,0,7);ctx.fill();ctx.fillStyle='#12352f';ctx.beginPath();ctx.arc(-7,-1,2.5,0,7);ctx.arc(7,-1,2.5,0,7);ctx.fill();ctx.restore();
for(let p of particles){ctx.globalAlpha=clamp(p.life*2,0,1);ctx.fillStyle=p.color;ctx.beginPath();ctx.arc(p.x,p.y,p.size,0,7);ctx.fill()}ctx.globalAlpha=1;ctx.restore();}
function loop(now){let dt=Math.min(.033,(now-last)/1000||0);last=now;update(dt);draw();requestAnimationFrame(loop)}requestAnimationFrame(loop);msg('Welcome to the Spirit Forest!');
