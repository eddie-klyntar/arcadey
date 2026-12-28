/* Arcadey gameplay polish pack. Loaded inside the main application closure. */
const heldKeys = new Set();
const keyName = k => String(k || '').toLowerCase();
const isHeld = (...keys) => keys.some(k => heldKeys.has(keyName(k)));
const clamp01 = n => Math.max(0, Math.min(1, n));
const lerp = (a,b,t) => a+(b-a)*t;
const colorMix = (a,b,t) => {
  const parse = value => {
    let hex=String(value).trim().replace(/^#/, '');
    if(hex.length===3)hex=hex.split('').map(ch=>ch+ch).join('');
    if(!/^[\da-f]{6}$/i.test(hex))return [255,255,255];
    return [0,2,4].map(i=>parseInt(hex.slice(i,i+2),16));
  };
  const pa=parse(a),pb=parse(b);
  return '#'+pa.map((v,i)=>Math.round(lerp(v,pb[i],t)).toString(16).padStart(2,'0')).join('');
};
function bgGradient(top,bottom){const g=ctx.createLinearGradient(0,0,0,H);g.addColorStop(0,top);g.addColorStop(1,bottom);ctx.fillStyle=g;ctx.fillRect(0,0,W,H);}
function radialGlow(x,y,r,color){const g=ctx.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,color);g.addColorStop(1,'rgba(0,0,0,0)');ctx.fillStyle=g;ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fill();}
function roundRectStroke(x,y,w,h,r,fill,stroke='#ffffff44',lw=2){rounded(x,y,w,h,r,fill);ctx.strokeStyle=stroke;ctx.lineWidth=lw;ctx.stroke();}
function drawStarfield(time=0,count=70,color='#ffffff'){
  for(let i=0;i<count;i++){
    const x=(i*127.13+Math.sin(time*.0003+i)*8)%W;
    const y=(i*71.71+time*(.008+(i%4)*.003))%(H+8);
    ctx.globalAlpha=.22+(i%5)*.11;ctx.fillStyle=color;ctx.beginPath();ctx.arc(x,y,((i%3)+1)*.65,0,Math.PI*2);ctx.fill();
  }
  ctx.globalAlpha=1;
}
function drawCloud(x,y,s=1,alpha=.7){ctx.save();ctx.globalAlpha=alpha;ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(x,y,18*s,0,Math.PI*2);ctx.arc(x+18*s,y-9*s,23*s,0,Math.PI*2);ctx.arc(x+43*s,y,17*s,0,Math.PI*2);ctx.arc(x+25*s,y+7*s,18*s,0,Math.PI*2);ctx.fill();ctx.restore();}
function drawDoodleHero(x,y,scale=1,tilt=0,boost=false){
  ctx.save();ctx.translate(x,y);ctx.rotate(tilt);ctx.scale(scale,scale);
  ctx.fillStyle='rgba(20,35,55,.16)';ctx.beginPath();ctx.ellipse(0,18,18,5,0,0,Math.PI*2);ctx.fill();
  // feet and little legs
  ctx.strokeStyle='#354a6b';ctx.lineWidth=5;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(-7,12);ctx.lineTo(-12,19);ctx.moveTo(7,12);ctx.lineTo(12,19);ctx.stroke();
  const body=ctx.createLinearGradient(-14,-10,14,17);body.addColorStop(0,'#ffb96c');body.addColorStop(1,'#f16b60');ctx.fillStyle=body;ctx.beginPath();ctx.roundRect(-15,-11,30,29,11);ctx.fill();
  const skin=ctx.createLinearGradient(-12,-27,12,-3);skin.addColorStop(0,'#fff0c9');skin.addColorStop(1,'#e9b879');ctx.fillStyle=skin;ctx.beginPath();ctx.arc(0,-12,14,0,Math.PI*2);ctx.fill();
  ctx.fillStyle='#27334a';ctx.beginPath();ctx.arc(-5,-14,2,0,Math.PI*2);ctx.arc(5,-14,2,0,Math.PI*2);ctx.fill();
  ctx.strokeStyle='#a45b48';ctx.lineWidth=1.5;ctx.beginPath();ctx.arc(0,-9,4,.2,Math.PI-.2);ctx.stroke();
  ctx.fillStyle='#5e79ba';ctx.beginPath();ctx.arc(0,-22,14,Math.PI,Math.PI*2);ctx.lineTo(14,-18);ctx.quadraticCurveTo(0,-12,-14,-18);ctx.fill();
  if(boost){ctx.fillStyle='#7edcff';ctx.beginPath();ctx.moveTo(-8,18);ctx.lineTo(-14,31+Math.random()*5);ctx.lineTo(-1,21);ctx.fill();ctx.beginPath();ctx.moveTo(8,18);ctx.lineTo(14,31+Math.random()*5);ctx.lineTo(1,21);ctx.fill();}
  ctx.restore();
}
function drawAstronaut(x,y,angle=0,thrust=false,time=0){
  ctx.save();ctx.translate(x,y);ctx.rotate(angle);
  if(thrust){radialGlow(-20,10,36,'rgba(91,211,255,.32)');ctx.fillStyle='#ffb34e';ctx.beginPath();ctx.moveTo(-18,6);ctx.lineTo(-36,13+Math.sin(time*.04)*5);ctx.lineTo(-22,20);ctx.fill();ctx.fillStyle='#64dbff';ctx.beginPath();ctx.moveTo(-19,8);ctx.lineTo(-30,13);ctx.lineTo(-20,16);ctx.fill();}
  ctx.fillStyle='#44516b';ctx.beginPath();ctx.roundRect(-22,-14,12,30,5);ctx.fill();
  const suit=ctx.createLinearGradient(-15,-20,17,20);suit.addColorStop(0,'#fff');suit.addColorStop(1,'#9bbbd8');ctx.fillStyle=suit;ctx.beginPath();ctx.roundRect(-12,-18,27,37,10);ctx.fill();
  ctx.strokeStyle='#5e7897';ctx.lineWidth=2;ctx.stroke();
  ctx.fillStyle='#b9e8ff';ctx.beginPath();ctx.arc(8,-18,15,0,Math.PI*2);ctx.fill();ctx.strokeStyle='#fff';ctx.lineWidth=3;ctx.stroke();
  ctx.fillStyle='rgba(36,71,104,.7)';ctx.beginPath();ctx.ellipse(10,-18,9,10,-.3,0,Math.PI*2);ctx.fill();
  ctx.fillStyle='#e3f7ff';ctx.fillRect(-3,4,10,5);ctx.restore();
}
function drawRunnerAvatar(x,y,mode='run',time=0){
  const bob=mode==='jump'?-8*Math.abs(Math.sin(time*.012)):Math.sin(time*.018)*2;
  ctx.save();ctx.translate(x,y+bob);
  if(mode==='slide'){ctx.rotate(-.08);ctx.fillStyle='#ffaf63';ctx.beginPath();ctx.roundRect(-23,-8,44,19,9);ctx.fill();ctx.fillStyle='#273e65';ctx.beginPath();ctx.arc(16,-9,11,0,Math.PI*2);ctx.fill();ctx.restore();return;}
  ctx.strokeStyle='#243b5d';ctx.lineWidth=7;ctx.lineCap='round';const run=Math.sin(time*.02)*9;
  ctx.beginPath();ctx.moveTo(-5,12);ctx.lineTo(-11+run,25);ctx.moveTo(7,12);ctx.lineTo(12-run,24);ctx.stroke();
  ctx.fillStyle='#ff985c';ctx.beginPath();ctx.roundRect(-13,-12,27,29,9);ctx.fill();
  ctx.fillStyle='#273e65';ctx.beginPath();ctx.arc(0,-19,13,0,Math.PI*2);ctx.fill();
  ctx.fillStyle='#bdeaff';ctx.beginPath();ctx.arc(4,-20,4,0,Math.PI*2);ctx.fill();
  ctx.strokeStyle='#ff985c';ctx.lineWidth=6;ctx.beginPath();ctx.moveTo(-10,-5);ctx.lineTo(-19+run,-1);ctx.moveTo(10,-5);ctx.lineTo(19-run,-1);ctx.stroke();ctx.restore();
}
function drawGem(x,y,r,type,time=0,selected=false){
  const colors=['#ff648b','#65d8c3','#72a8ff','#ffc85d','#c08cff','#ff8a57'];
  const c=colors[type%colors.length];ctx.save();ctx.translate(x,y);ctx.rotate(Math.sin(time*.002+x*.02)*.06);ctx.shadowColor=c;ctx.shadowBlur=selected?20:8;
  const g=ctx.createLinearGradient(-r,-r,r,r);g.addColorStop(0,'#fff');g.addColorStop(.24,c);g.addColorStop(1,colorMix(c,'#22243a',.35));
  ctx.fillStyle=g;ctx.beginPath();ctx.moveTo(0,-r);ctx.lineTo(r*.88,-r*.38);ctx.lineTo(r*.66,r*.72);ctx.lineTo(0,r);ctx.lineTo(-r*.66,r*.72);ctx.lineTo(-r*.88,-r*.38);ctx.closePath();ctx.fill();
  ctx.shadowBlur=0;ctx.fillStyle='rgba(255,255,255,.32)';ctx.beginPath();ctx.moveTo(-r*.66,-r*.34);ctx.lineTo(0,-r);ctx.lineTo(r*.68,-r*.34);ctx.lineTo(0,-r*.1);ctx.closePath();ctx.fill();
  ctx.strokeStyle='rgba(255,255,255,.45)';ctx.lineWidth=1.5;ctx.stroke();if(selected){ctx.strokeStyle='#fff';ctx.lineWidth=3;ctx.beginPath();ctx.arc(0,0,r+7,0,Math.PI*2);ctx.stroke();}ctx.restore();
}
function drawCar(x,y,color='#ff745f',scale=1){ctx.save();ctx.translate(x,y);ctx.scale(scale,scale);ctx.fillStyle='rgba(0,0,0,.25)';ctx.beginPath();ctx.ellipse(0,15,34,8,0,0,Math.PI*2);ctx.fill();const g=ctx.createLinearGradient(0,-18,0,18);g.addColorStop(0,colorMix(color,'#ffffff',.4));g.addColorStop(1,color);ctx.fillStyle=g;ctx.beginPath();ctx.roundRect(-32,-12,64,28,9);ctx.fill();ctx.fillStyle='#bfeeff';ctx.beginPath();ctx.moveTo(-17,-12);ctx.lineTo(-9,-25);ctx.lineTo(13,-25);ctx.lineTo(23,-12);ctx.closePath();ctx.fill();ctx.fillStyle='#182438';[-20,20].forEach(x=>{ctx.beginPath();ctx.arc(x,13,7,0,Math.PI*2);ctx.fill();ctx.fillStyle='#91a5bd';ctx.beginPath();ctx.arc(x,13,3,0,Math.PI*2);ctx.fill();ctx.fillStyle='#182438';});ctx.restore();}

/* Keep the original title and IDs, but make their descriptions accurately reflect the upgraded games. */
const meta = games.find(g=>g.id==='doodlehop'); if(meta){meta.name='Doodle Jump';meta.desc='Bounce between moving, breaking, and spring platforms as the camera follows your endless climb.';meta.keys='HOLD ← / → OR USE THE TOUCH PAD · AUTO-BOUNCE';}
const gemMeta=games.find(g=>g.id==='match3'); if(gemMeta){gemMeta.name='Gem Pop';gemMeta.desc='Swap faceted gems, trigger cascades, and build combos in a polished match-three board.';}

const premiumCreators = {
  towerstack(){
    const blockH=34,baseY=382;let stack=[{x:126,w:388,h:0}],moving={x:0,w:388,dir:1},speed=190,score=0,combo=0,perfects=0,particles=[],debris=[],clock=0,cam=0,dropFlash=0;
    const palette=['#40d4bd','#6c9dff','#b68bff','#ff9b72','#f2ca65','#ed79b4'];
    function drop(self){const prev=stack[stack.length-1];let left=Math.max(prev.x,moving.x);const right=Math.min(prev.x+prev.w,moving.x+moving.w),width=right-left;dropFlash=1;
      if(width<14){self.score=score;endGame('The stack collapsed!');return;}
      const overLeft=Math.max(0,prev.x-moving.x),overRight=Math.max(0,moving.x+moving.w-(prev.x+prev.w));
      const perfect=Math.abs(width-prev.w)<7;
      if(perfect){combo++;perfects++;score+=Math.round(80+combo*25);left=prev.x;}
      else{combo=0;score+=Math.round(width*.65);}
      if(overLeft>8)debris.push({x:moving.x,y:baseY-stack.length*blockH+cam,w:overLeft,vx:-110,vy:-40,rot:0,vr:-2,c:palette[stack.length%palette.length]});
      if(overRight>8)debris.push({x:prev.x+prev.w,y:baseY-stack.length*blockH+cam,w:overRight,vx:120,vy:-30,rot:0,vr:2,c:palette[stack.length%palette.length]});
      if(perfect){for(let i=0;i<16;i++){const a=Math.random()*Math.PI*2,v=65+Math.random()*180;particles.push({x:left+width/2,y:baseY-stack.length*blockH+cam,vx:Math.cos(a)*v,vy:Math.sin(a)*v,life:.7+Math.random()*.4,c:'#fff',r:2+Math.random()*3});}beep(900+Math.min(combo,5)*70,.07,'triangle');}
      else beep(420+Math.min(width,100)*2,.04,'sine');
      stack.push({x:left,w:width,h:stack.length});self.score=score;speed=Math.min(520,speed+5.5+stack.length*.08);moving={x: moving.dir>0?0:W-width,w:width,dir:-moving.dir};
      cam=Math.max(0,(stack.length-5)*blockH);
    }
    return {score:0,debug:{get height(){return stack.length;},get camera(){return cam;},get movingY(){return baseY-stack.length*blockH+cam;}},getHud:()=>({left:'TAP / SPACE TO DROP · PERFECT LANDINGS BUILD A COMBO',right:`<strong>Height</strong> ${stack.length-1} · <strong>Perfects</strong> ${perfects} · <strong>Score</strong> ${score}`}),key(e){if(e.key===' '||e.key==='Enter')drop(this);},pointer(){drop(this);},update(dt){const d=dt/1000;clock+=dt;moving.x+=moving.dir*speed*d;if(moving.x<0){moving.x=0;moving.dir=1;}if(moving.x+moving.w>W){moving.x=W-moving.w;moving.dir=-1;}dropFlash=Math.max(0,dropFlash-d*3);
      debris.forEach(p=>{p.x+=p.vx*d;p.y+=p.vy*d;p.vy+=600*d;p.rot+=p.vr*d;p.life=(p.life??3)-d;});debris=debris.filter(p=>p.life>0);particles.forEach(p=>{p.x+=p.vx*d;p.y+=p.vy*d;p.vy+=180*d;p.life-=d;});particles=particles.filter(p=>p.life>0);},draw(){
      bgGradient('#101a39','#243d62');const par=cam*.25;
      // soft sun and layered skyline
      radialGlow(500,92,155,'rgba(255,194,115,.20)');
      for(let layer=0;layer<3;layer++){ctx.fillStyle=['#243c5a','#1d314d','#17283f'][layer];ctx.beginPath();ctx.moveTo(0,H);for(let x=0;x<=W;x+=40){const y=270+layer*42+Math.sin(x*.012+layer*2+clock*.0001)*20+Math.cos(x*.023+layer)*12+((x+par*(.4+layer*.25))%155<1?0:0);ctx.lineTo(x,y);}ctx.lineTo(W,H);ctx.closePath();ctx.fill();}
      for(let i=0;i<18;i++){const x=((i*43+11)%W),h=35+(i*37)%95;ctx.fillStyle='rgba(12,22,43,.42)';ctx.fillRect(x,350-h-par*.08,h*.42,h);for(let wy=0;wy<4;wy++)for(let wx=0;wx<2;wx++){ctx.fillStyle='rgba(255,216,140,.18)';ctx.fillRect(x+6+wx*8,350-h+9+wy*14,3,5);}}
      // grounded base and tower blocks
      rounded(75,baseY-3,490,20,9,'#16233b');
      stack.forEach((b,i)=>{const y=baseY-(i+1)*blockH+cam;if(y>H||y<-blockH)return;const c=palette[i%palette.length],g=ctx.createLinearGradient(b.x,y,b.x+b.w,y+blockH);g.addColorStop(0,colorMix(c,'#ffffff',.18));g.addColorStop(1,colorMix(c,'#17243c',.24));ctx.fillStyle=g;ctx.fillRect(b.x,y,b.w,blockH-2);ctx.fillStyle=colorMix(c,'#ffffff',.36);ctx.beginPath();ctx.moveTo(b.x,y);ctx.lineTo(b.x+7,y-7);ctx.lineTo(b.x+b.w+7,y-7);ctx.lineTo(b.x+b.w,y);ctx.closePath();ctx.fill();ctx.fillStyle=colorMix(c,'#10182b',.36);ctx.beginPath();ctx.moveTo(b.x+b.w,y);ctx.lineTo(b.x+b.w+7,y-7);ctx.lineTo(b.x+b.w+7,y+blockH-9);ctx.lineTo(b.x+b.w,y+blockH-2);ctx.closePath();ctx.fill();});
      const my=baseY-stack.length*blockH+cam;const mg=ctx.createLinearGradient(0,my,0,my+blockH);mg.addColorStop(0,'#fff0bd');mg.addColorStop(1,'#ff9b60');ctx.shadowColor='#ffc579';ctx.shadowBlur=dropFlash?20:10;ctx.fillStyle=mg;ctx.fillRect(moving.x,my,moving.w,blockH-2);ctx.shadowBlur=0;ctx.fillStyle='rgba(255,255,255,.4)';ctx.fillRect(moving.x+5,my+5,Math.max(0,moving.w-10),3);
      debris.forEach(p=>{ctx.save();ctx.translate(p.x,p.y);ctx.rotate(p.rot);ctx.fillStyle=p.c;ctx.fillRect(0,0,p.w,blockH-2);ctx.restore();});particles.forEach(p=>{ctx.globalAlpha=clamp01(p.life);ctx.fillStyle=p.c;ctx.beginPath();ctx.arc(p.x,p.y,p.r,0,Math.PI*2);ctx.fill();});ctx.globalAlpha=1;
      rounded(18,18,130,38,12,'rgba(7,14,31,.56)');drawText(`FLOOR  ${String(stack.length-1).padStart(3,'0')}`,83,43,13,'#e9f4ff');if(combo>1){drawText(`${combo}× PERFECT`,W-110,43,12,'#ffe29b');}
    }};
  },
  doodlehop(){
    let p={x:320,y:354,vy:0,vx:0},plats=[],coins=[],springs=[],enemies=[],particles=[],camera=0,score=0,time=0,spawnHeight=0,tilt=0;
    for(let i=0;i<10;i++)plats.push({x:35+Math.random()*500,y:380-i*51,w:68+Math.random()*18,type:i===0?'normal':(i%7===0?'spring':i%4===0?'moving':i%5===0?'break': 'normal'),dir:Math.random()>.5?1:-1,phase:Math.random()*6,alive:true});
    plats[0]={x:270,y:370,w:100,type:'normal',dir:1,phase:0,alive:true};
    // A guaranteed first climb: reachable platforms form a gentle ladder directly above the spawn.
    [[275,325],[280,280],[285,235],[275,190],[285,145]].forEach(([x,y],i)=>{plats[i+1]={x,y,w:90,type:i===3?'moving':'normal',dir:i%2?1:-1,phase:i*.7,alive:true};});
    for(let i=0;i<4;i++)coins.push({x:120+i*130,y:270-i*105,r:10,spin:Math.random()*6,alive:true});
    function burst(x,y,c){for(let i=0;i<9;i++){const a=Math.random()*Math.PI*2,v=35+Math.random()*120;particles.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,life:.5+Math.random()*.3,c});}}
    return {score:0,debug:{get height(){return score;},get camera(){return camera;},get platformCount(){return plats.length;},get playerY(){return p.y;},get velocityY(){return p.vy;},get platforms(){return plats.slice(0,6).map(v=>({x:v.x,y:v.y,type:v.type,alive:v.alive}));}},getHud:()=>({left:'HOLD ◀ / ▶ OR USE THE TOUCH PAD · AUTO-BOUNCE',right:`<strong>Height</strong> ${Math.floor(score)} m · <strong>Gems</strong> ${coins.filter(c=>!c.alive).length}`}),key(){},pointer(x){p.x=x;},move(x){p.x=lerp(p.x,x,.22);},update(dt){const d=dt/1000;time+=dt;let dir=(isHeld('ArrowRight','d')?1:0)-(isHeld('ArrowLeft','a')?1:0);if(dir)p.vx=lerp(p.vx,dir*285,Math.min(1,d*8));else p.vx*=Math.pow(.08,d);p.x+=p.vx*d;p.x=(p.x+W)%W;tilt=lerp(tilt,dir*.15,.12);
      const oldY=p.y;p.vy+=760*d;p.y+=p.vy*d;
      plats.forEach(pl=>{if(pl.type==='moving'){pl.x+=pl.dir*(48+Math.min(90,score*.08))*d;if(pl.x<8||pl.x+pl.w>W-8)pl.dir*=-1;}});
      if(p.vy>0){for(const pl of plats){if(!pl.alive)continue;if(oldY+15<=pl.y&&p.y+15>=pl.y&&p.x+10>pl.x&&p.x-10<pl.x+pl.w){p.y=pl.y-15;p.vy=pl.type==='spring'?-760:-475;burst(p.x,pl.y,'#b9ff9d');beep(pl.type==='spring'?880:540,.04,'triangle');if(pl.type==='break')pl.alive=false;break;}}}
      // Camera follows the player; scenery scrolls in the opposite direction and the hero stays on screen.
      if(p.y<190){const shift=190-p.y;p.y=190;camera+=shift;score=Math.max(score,camera*.55);plats.forEach(pl=>pl.y+=shift);coins.forEach(c=>c.y+=shift);enemies.forEach(e=>e.y+=shift);springs.forEach(e=>e.y+=shift);}
      plats.forEach(pl=>{if(pl.y>H+30||!pl.alive){const top=Math.min(...plats.filter(v=>v.alive).map(v=>v.y));pl.y=top-(48+Math.random()*36);pl.x=12+Math.random()*(W-pl.w-24);pl.type=Math.random()<.1?'spring':Math.random()<.25?'moving':Math.random()<.18?'break':'normal';pl.alive=true;}});
      coins.forEach(c=>{c.spin+=d*5;if(c.alive&&Math.hypot(p.x-c.x,p.y-c.y)<25){c.alive=false;score+=18;burst(c.x,c.y,'#ffda78');beep(980,.035,'sine');}});coins=coins.filter(c=>c.alive||c.y<H+30);if(coins.length<4){const top=Math.min(...plats.map(pl=>pl.y));coins.push({x:30+Math.random()*(W-60),y:top-40,r:10,spin:0,alive:true});}
      enemies.forEach(e=>{e.x+=e.dir*45*d;if(e.x<30||e.x>W-30)e.dir*=-1;if(Math.hypot(p.x-e.x,p.y-e.y)<24){if(p.vy>0&&p.y<e.y){e.y=-999;p.vy=-610;score+=35;burst(e.x,e.y,'#ff8fa8');}else endGame('A sky critter got you!');}});
      particles.forEach(q=>{q.x+=q.vx*d;q.y+=q.vy*d;q.vy+=170*d;q.life-=d;});particles=particles.filter(q=>q.life>0);this.score=Math.floor(score);
      if(p.y>H+35)endGame('Missed every platform!');},draw(){
      bgGradient('#9bdcff','#e8f7ff');radialGlow(520,65,115,'rgba(255,239,164,.8)');
      for(let i=0;i<7;i++){const y=85+i*105+(camera*.12%(H+90));drawCloud((i*121+time*.012)%760-60,y,.65+(i%3)*.18,.52);}
      ctx.fillStyle='#b9dfd6';ctx.beginPath();ctx.moveTo(0,360);for(let x=0;x<=W;x+=30)ctx.lineTo(x,320+Math.sin(x*.011+camera*.001)*28);ctx.lineTo(W,H);ctx.lineTo(0,H);ctx.fill();
      plats.forEach(pl=>{if(!pl.alive)return;const colors={normal:['#4fc47b','#278653'],moving:['#56cfe1','#23879b'],spring:['#ffd36b','#cf8c38'],break:['#dc9c80','#a95d59']};const c=colors[pl.type];ctx.fillStyle='rgba(26,64,80,.18)';ctx.beginPath();ctx.ellipse(pl.x+pl.w/2,pl.y+9,pl.w*.55,6,0,0,Math.PI*2);ctx.fill();rounded(pl.x,pl.y,pl.w,13,7,c[1]);rounded(pl.x+2,pl.y-3,pl.w-4,9,6,c[0]);if(pl.type==='spring'){rounded(pl.x+pl.w/2-9,pl.y-14,18,12,5,'#ffef9a');ctx.strokeStyle='#fff1ab';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(pl.x+pl.w/2-7,pl.y-10);ctx.lineTo(pl.x+pl.w/2+7,pl.y-10);ctx.stroke();}});
      coins.forEach(c=>{if(!c.alive)return;ctx.save();ctx.translate(c.x,c.y);ctx.scale(.5+Math.abs(Math.cos(c.spin))*.5,1);radialGlow(0,0,18,'rgba(255,218,101,.35)');ctx.fillStyle='#ffc94c';ctx.beginPath();ctx.arc(0,0,c.r,0,Math.PI*2);ctx.fill();ctx.strokeStyle='#fff3b3';ctx.lineWidth=2;ctx.stroke();drawText('★',0,5,11,'#fff5cd');ctx.restore();});
      enemies.forEach(e=>{ctx.fillStyle='#a95a89';ctx.beginPath();ctx.arc(e.x,e.y,13,0,Math.PI*2);ctx.fill();ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(e.x-4,e.y-2,3,0,Math.PI*2);ctx.arc(e.x+4,e.y-2,3,0,Math.PI*2);ctx.fill();});
      drawDoodleHero(p.x,p.y,1,tilt,p.vy<0);particles.forEach(q=>{ctx.globalAlpha=clamp01(q.life*2);ctx.fillStyle=q.c;ctx.beginPath();ctx.arc(q.x,q.y,3,0,Math.PI*2);ctx.fill();});ctx.globalAlpha=1;
      rounded(17,15,126,37,12,'rgba(35,91,125,.18)');drawText(`HEIGHT  ${Math.floor(score)}m`,80,39,12,'#24516c');
    }};
  },
  jetpackdash(){
    let player={x:140,y:210,vy:0,tilt:0},obstacles=[],orbs=[],particles=[],distance=0,score=0,time=0,spawn=0,orbClock=0,boost=false,touchBoost=false,shield=1,nearMiss=0;
    function spawnGate(){const gap=130-Math.min(35,distance*.012),top=45+Math.random()*(H-gap-100);obstacles.push({x:W+50,top,gap,w:46,pulse:Math.random()*6});if(Math.random()<.75)orbs.push({x:W+75,y:top+gap/2+(Math.random()-.5)*gap*.5,r:9,phase:0});}
    function puff(){for(let i=0;i<3;i++)particles.push({x:player.x-20,y:player.y+6,vx:-80-Math.random()*100,vy:(Math.random()-.5)*65,life:.35+Math.random()*.2});}
    return {score:0,getHud:()=>({left:'HOLD BOOST TO RISE · RELEASE TO FALL · COLLECT ENERGY',right:`<strong>Distance</strong> ${Math.floor(distance)} · <strong>Energy</strong> ${Math.max(0,Math.floor(shield*100))}%`}),key(){},pointer(){touchBoost=true;},pointerUp(){touchBoost=false;},update(dt){const d=dt/1000;time+=dt;boost=isHeld(' ','ArrowUp','w')||touchBoost;player.vy+=(boost?-870:650)*d;player.vy=clamp(player.vy,-330,360);player.y+=player.vy*d;player.tilt=lerp(player.tilt,player.vy*.0008,.12);distance+=d*(32+Math.min(22,distance*.02));score=Math.floor(distance);this.score=score;spawn+=dt;if(spawn>Math.max(830,1320-distance*2.7)){spawn=0;spawnGate();}obstacles.forEach(o=>{o.x-=(245+distance*.22)*d;o.pulse+=d*4;});orbs.forEach(o=>{o.x-=(245+distance*.22)*d;o.phase+=d*4;});obstacles=obstacles.filter(o=>o.x>-80);orbs=orbs.filter(o=>o.x>-30);
      if(boost&&time%65<18)puff();particles.forEach(p=>{p.x+=p.vx*d;p.y+=p.vy*d;p.life-=d;});particles=particles.filter(p=>p.life>0);
      if(player.y<20||player.y>H-25)endGame('Flight systems overloaded!');
      for(const o of obstacles){if(player.x+17>o.x&&player.x-17<o.x+o.w){if(player.y-16<o.top||player.y+16>o.top+o.gap){if(shield>0){shield=0;o.x=-100;player.vy=-220;beep(180,.18,'sawtooth');}else endGame('Collision!');}}}
      orbs=orbs.filter(o=>{if(Math.hypot(player.x-o.x,player.y-o.y)<23){shield=Math.min(1,shield+.28);score+=40;this.score=score;beep(1000,.06,'triangle');return false;}return true;});boost=false;
    },draw(){bgGradient('#101a38','#193e57');drawStarfield(time,55,'#c7e9ff');
      for(let layer=0;layer<3;layer++){const speed=[.018,.032,.055][layer],offset=(time*speed)%180;ctx.fillStyle=['#172d4a','#163854','#204e64'][layer];for(let x=-180-offset;x<W+180;x+=180){const hh=90+(Math.floor((x+180)/180*17)%6)*25;ctx.beginPath();ctx.moveTo(x,H);ctx.lineTo(x,H-hh);ctx.lineTo(x+36,H-hh-20);ctx.lineTo(x+75,H-hh-20);ctx.lineTo(x+96,H-hh+4);ctx.lineTo(x+96,H);ctx.fill();for(let wy=0;wy<4;wy++)for(let wx=0;wx<2;wx++){ctx.fillStyle='rgba(141,214,246,.23)';ctx.fillRect(x+12+wx*27,H-hh+10+wy*18,7,9);ctx.fillStyle=['#172d4a','#163854','#204e64'][layer];}}}
      obstacles.forEach(o=>{const g=ctx.createLinearGradient(o.x,0,o.x+o.w,0);g.addColorStop(0,'#e56c5c');g.addColorStop(.5,'#ffb477');g.addColorStop(1,'#b84d60');ctx.fillStyle=g;ctx.beginPath();ctx.roundRect(o.x,0,o.w,o.top,8);ctx.roundRect(o.x,o.top+o.gap,o.w,H-o.top-o.gap,8);ctx.fill();ctx.fillStyle='rgba(255,255,255,.25)';for(let y=16;y<o.top-15;y+=26)ctx.fillRect(o.x+8,y,o.w-16,3);for(let y=o.top+o.gap+16;y<H-15;y+=26)ctx.fillRect(o.x+8,y,o.w-16,3);});
      orbs.forEach(o=>{radialGlow(o.x,o.y,24,'rgba(76,218,255,.25)');ctx.strokeStyle='#7ce8ff';ctx.lineWidth=3;ctx.beginPath();ctx.arc(o.x,o.y,o.r+Math.sin(o.phase)*2,0,Math.PI*2);ctx.stroke();ctx.fillStyle='#d9fbff';ctx.beginPath();ctx.arc(o.x,o.y,4,0,Math.PI*2);ctx.fill();});
      particles.forEach(p=>{ctx.globalAlpha=clamp01(p.life*3);ctx.fillStyle='#ffbd68';ctx.beginPath();ctx.arc(p.x,p.y,3,0,Math.PI*2);ctx.fill();});ctx.globalAlpha=1;drawAstronaut(player.x,player.y,player.tilt,boost,time);
      rounded(20,18,134,37,12,'rgba(4,12,25,.45)');drawText(`${Math.floor(distance)} m`,87,42,14,'#eaf8ff');
    }};
  },
  fruitslice(){
    let fruits=[],halves=[],particles=[],trail=[],score=0,miss=0,time=45,spawn=480,combo=0,comboTimer=0,slash=0,blade={x:0,y:0};
    const types=[{name:'watermelon',base:'#35b777',inner:'#f45f68',seed:'#182b2a'},{name:'orange',base:'#ff9d43',inner:'#ffc96b',seed:'#fff2d6'},{name:'kiwi',base:'#a4ca54',inner:'#d7ef90',seed:'#283b27'},{name:'strawberry',base:'#eb5d76',inner:'#ff96a8',seed:'#fff2e4'},{name:'lemon',base:'#f0cf4e',inner:'#fff1a0',seed:'#c4932f'}];
    function spawnFruit(){const bomb=Math.random()<.16,kind=types[randInt(types.length)];fruits.push({x:60+Math.random()*520,y:430,vx:(Math.random()-.5)*205,vy:-520-Math.random()*170,r:bomb?19:21,bomb,kind,cut:false,rot:Math.random()*6,vr:(Math.random()-.5)*4});}
    function segmentHit(a,b,f){const dx=b.x-a.x,dy=b.y-a.y,l=dx*dx+dy*dy;if(!l)return Math.hypot(f.x-a.x,f.y-a.y)<f.r+9;const t=clamp01(((f.x-a.x)*dx+(f.y-a.y)*dy)/l),x=a.x+t*dx,y=a.y+t*dy;return Math.hypot(f.x-x,f.y-y)<f.r+10;}
    function burst(f){for(let i=0;i<18;i++){const a=Math.random()*Math.PI*2,v=60+Math.random()*230;particles.push({x:f.x,y:f.y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,life:.35+Math.random()*.4,c:f.bomb?'#ff6d79':f.kind.inner,r:2+Math.random()*4});}}
    function slice(a,b){if(!a||!b)return;let hit=false;fruits.forEach(f=>{if(f.cut||!segmentHit(a,b,f))return;f.cut=true;hit=true;burst(f);if(!f.bomb){halves.push({x:f.x-5,y:f.y,vx:-115+Math.random()*35,vy:-115,rot:f.rot,vr:-4,life:.7,c:f.kind.inner},{x:f.x+5,y:f.y,vx:115+Math.random()*35,vy:-105,rot:f.rot,vr:4,life:.7,c:f.kind.base});}if(f.bomb){score=Math.max(0,score-60);combo=0;comboTimer=0;beep(130,.2,'sawtooth');}else{combo=comboTimer>0?combo+1:1;comboTimer=.9;score+=10+Math.min(8,combo-1)*5;beep(560+Math.min(combo,8)*60,.04,'triangle');}});if(hit)this.score=score;}
    return {score:0,getHud:()=>({left:'DRAG THROUGH FRUIT · AVOID BOMBS · CHAIN COMBOS',right:`<strong>Score</strong> ${score} · <strong>Combo</strong> ×${combo} · <strong>Missed</strong> ${miss}/8 · ${Math.ceil(time)}s`}),pointer(x,y){blade={x,y};trail=[{x,y,t:performance.now()}];},move(x,y){const now=performance.now(),next={x,y};if(trail.length){slice(trail[trail.length-1],next);}trail.push({...next,t:now});trail=trail.filter(p=>now-p.t<150);blade=next;slash=.14;},pointerUp(){trail=[];},update(dt){const d=dt/1000;time-=d;spawn+=dt;comboTimer=Math.max(0,comboTimer-d);if(!comboTimer)combo=0;if(spawn>590){spawn=0;spawnFruit();if(Math.random()<.12)spawnFruit();}fruits.forEach(f=>{f.x+=f.vx*d;f.y+=f.vy*d;f.vy+=850*d;f.rot+=f.vr*d;});fruits=fruits.filter(f=>{if(f.y>H+45&&!f.cut&&!f.bomb&&!f.missed){miss++;f.missed=true;}return f.y<H+70&&!f.cut;});halves.forEach(h=>{h.x+=h.vx*d;h.y+=h.vy*d;h.vy+=600*d;h.rot+=h.vr*d;h.life-=d;});halves=halves.filter(h=>h.life>0);particles.forEach(p=>{p.x+=p.vx*d;p.y+=p.vy*d;p.vy+=260*d;p.life-=d;});particles=particles.filter(p=>p.life>0);trail=trail.filter(p=>performance.now()-p.t<140);slash=Math.max(0,slash-d);this.score=score;if(time<=0||miss>=8){time=0;endGame(miss>=8?'Too much fruit missed!':'Slice session complete!');}},draw(){bgGradient('#18243b','#101a2b');radialGlow(320,120,240,'rgba(61,131,171,.13)');
      for(let i=0;i<9;i++){ctx.strokeStyle='rgba(255,255,255,.025)';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(i*85,0);ctx.lineTo(i*85,H);ctx.stroke();}
      fruits.forEach(f=>{ctx.save();ctx.translate(f.x,f.y);ctx.rotate(f.rot);if(f.bomb){const g=ctx.createRadialGradient(-7,-8,2,0,0,23);g.addColorStop(0,'#737d91');g.addColorStop(1,'#202938');ctx.fillStyle=g;ctx.beginPath();ctx.arc(0,0,f.r,0,Math.PI*2);ctx.fill();ctx.strokeStyle='#ffb96e';ctx.lineWidth=4;ctx.beginPath();ctx.moveTo(0,-18);ctx.quadraticCurveTo(8,-31,17,-28);ctx.stroke();radialGlow(17,-28,13,'rgba(255,126,68,.65)');}else{const g=ctx.createRadialGradient(-8,-12,2,2,3,27);g.addColorStop(0,'#fff');g.addColorStop(.2,f.kind.inner);g.addColorStop(1,f.kind.base);ctx.fillStyle=g;ctx.beginPath();ctx.arc(0,0,f.r,0,Math.PI*2);ctx.fill();ctx.strokeStyle='rgba(255,255,255,.5)';ctx.lineWidth=2;ctx.stroke();if(f.kind.name==='watermelon'){ctx.strokeStyle='#1b7b4e';ctx.lineWidth=3;for(let i=-1;i<=1;i++){ctx.beginPath();ctx.moveTo(i*7,-15);ctx.quadraticCurveTo(i*14,0,i*7,16);ctx.stroke();}}else if(f.kind.name==='strawberry'){ctx.fillStyle='#4eaa64';ctx.beginPath();ctx.ellipse(0,-19,9,4,-.3,0,Math.PI*2);ctx.fill();}else{ctx.fillStyle=f.kind.seed;for(let i=0;i<6;i++){const a=i*Math.PI/3;ctx.beginPath();ctx.arc(Math.cos(a)*9,Math.sin(a)*9,1.7,0,Math.PI*2);ctx.fill();}}}ctx.restore();});
      halves.forEach(h=>{ctx.save();ctx.translate(h.x,h.y);ctx.rotate(h.rot);ctx.fillStyle=h.c;ctx.beginPath();ctx.ellipse(0,0,11,20,0,0,Math.PI);ctx.fill();ctx.restore();});
      particles.forEach(p=>{ctx.globalAlpha=clamp01(p.life*2.2);ctx.fillStyle=p.c;ctx.beginPath();ctx.arc(p.x,p.y,p.r,0,Math.PI*2);ctx.fill();});ctx.globalAlpha=1;
      if(trail.length>1){ctx.lineCap='round';for(let i=1;i<trail.length;i++){ctx.strokeStyle=`rgba(183,244,255,${i/trail.length*.8})`;ctx.lineWidth=2+i/trail.length*7;ctx.beginPath();ctx.moveTo(trail[i-1].x,trail[i-1].y);ctx.lineTo(trail[i].x,trail[i].y);ctx.stroke();}}
      rounded(18,18,116,35,11,'rgba(5,12,25,.5)');drawText(`SCORE ${score}`,76,41,12,'#eff8ff');
    }};
  },
  match3(){
    const N=8,S=44,ox=144,oy=26,colors=6;let board=[],selected=null,score=0,moves=28,combo=0,turn=0,anim=[],particles=[],hint=0,clock=0;
    const tileColors=['#ff678f','#5ed2bb','#76a8ff','#ffc95f','#b48aff','#ff946e'];
    function randomBoard(){board=Array.from({length:N},()=>Array.from({length:N},()=>randInt(colors)));for(let y=0;y<N;y++)for(let x=0;x<N;x++){while((x>=2&&board[y][x]===board[y][x-1]&&board[y][x]===board[y][x-2])||(y>=2&&board[y][x]===board[y-1][x]&&board[y][x]===board[y-2][x]))board[y][x]=randInt(colors);}}
    function findMatches(){const found=new Set();for(let y=0;y<N;y++)for(let x=0;x<N;x++){const v=board[y][x];if(v<0)continue;let n=1;while(x+n<N&&board[y][x+n]===v)n++;if(n>=3)for(let k=0;k<n;k++)found.add(y*N+x+k);n=1;while(y+n<N&&board[y+n][x]===v)n++;if(n>=3)for(let k=0;k<n;k++)found.add((y+k)*N+x);}return [...found];}
    function findHint(){for(let y=0;y<N;y++)for(let x=0;x<N;x++)for(const [dx,dy] of [[1,0],[0,1]]){const xx=x+dx,yy=y+dy;if(xx>=N||yy>=N)continue;[board[y][x],board[yy][xx]]=[board[yy][xx],board[y][x]];const ok=findMatches().length>0;[board[y][x],board[yy][xx]]=[board[yy][xx],board[y][x]];if(ok)return [[x,y],[xx,yy]];}return null;}
    function collapse(){for(let x=0;x<N;x++){const vals=[];for(let y=N-1;y>=0;y--)if(board[y][x]>=0)vals.push(board[y][x]);while(vals.length<N)vals.push(randInt(colors));for(let y=N-1;y>=0;y--)board[y][x]=vals[N-1-y];}}
    function resolve(self,chain=0){const m=findMatches();if(!m.length){combo=0;return false;}combo=chain+1;score+=m.length*10*(chain+1);self.score=score;const big=m.length>=4;for(const idx of m){const x=idx%N,y=Math.floor(idx/N);particles.push({x:ox+x*S+S/2,y:oy+y*S+S/2,c:tileColors[board[y][x]],life:.42});board[y][x]=-1;}if(big){score+=70*chain;self.score=score;beep(920,.07,'triangle');}else beep(530+chain*80,.05);collapse();if(chain<6&&findMatches().length)return resolve(self,chain+1);return true;}
    randomBoard();
    return {score:0,getHud:()=>({left:'SWAP ADJACENT GEMS · MATCH 3+ · 4+ CREATES A BONUS',right:`<strong>Score</strong> ${score} · <strong>Moves</strong> ${moves} · <strong>Chain</strong> ×${Math.max(1,combo)}`}),pointer(x,y){const gx=Math.floor((x-ox)/S),gy=Math.floor((y-oy)/S);if(gx<0||gy<0||gx>=N||gy>=N)return;if(!selected){selected=[gx,gy];return;}const [sx,sy]=selected;if(sx===gx&&sy===gy){selected=null;return;}if(Math.abs(sx-gx)+Math.abs(sy-gy)===1){[board[sy][sx],board[gy][gx]]=[board[gy][gx],board[sy][sx]];if(findMatches().length){moves--;turn++;resolve(this);if(score>=1600)endGame('Gem master! Target reached.');if(moves<=0)endGame('Out of moves!');}else{[board[sy][sx],board[gy][gx]]=[board[gy][gx],board[sy][sx]];beep(210,.03,'sine');}}selected=null;},update(dt){clock+=dt;hint+=dt;particles.forEach(p=>{p.life-=dt/1000;});particles=particles.filter(p=>p.life>0);},draw(){bgGradient('#191d32','#242746');rounded(ox-10,oy-9,N*S+20,N*S+20,20,'#2c3457');for(let y=0;y<N;y++)for(let x=0;x<N;x++){const px=ox+x*S,py=oy+y*S;rounded(px+2,py+2,S-4,S-4,11,'rgba(8,14,35,.44)');drawGem(px+S/2,py+S/2-1,15,board[y][x],clock,selected&&selected[0]===x&&selected[1]===y);}
      particles.forEach(p=>{ctx.globalAlpha=clamp01(p.life*2.5);ctx.fillStyle=p.c;ctx.beginPath();ctx.arc(p.x,p.y,4+(1-p.life)*12,0,Math.PI*2);ctx.fill();});ctx.globalAlpha=1;
      if(selected){const x=ox+selected[0]*S+S/2,y=oy+selected[1]*S+S/2;ctx.strokeStyle='#fff';ctx.lineWidth=2;ctx.setLineDash([4,3]);ctx.beginPath();ctx.arc(x,y,23+Math.sin(clock*.008)*2,0,Math.PI*2);ctx.stroke();ctx.setLineDash([]);}
      rounded(ox,oy+N*S+10,190,31,10,'rgba(7,12,27,.56)');drawText(`${Math.max(0,1600-score)} TO TARGET`,ox+95,oy+N*S+31,11,'#f5edff');
    }};
  },
  bubbleshooter(){
    const R=10,C=13,dx=35,dy=31,ox=94,oy=24,rad=17;const palette=['#ff718e','#5fd8c0','#6ea8ff','#ffc85b','#b58aff'];let board=[],current=randInt(5),next=randInt(5),projectile=null,aim={x:320,y:60},score=0,misses=0,shots=0,particles=[],time=0;
    const cx=(x,y)=>ox+x*dx+(y%2?dx/2:0),cy=y=>oy+y*dy;
    function neighbors(x,y){return [[x-1,y],[x+1,y],[x+(y%2?0:-1),y-1],[x+(y%2?1:0),y-1],[x+(y%2?0:-1),y+1],[x+(y%2?1:0),y+1]].filter(([a,b])=>a>=0&&a<C&&b>=0&&b<R);}
    function filled(x,y){return board[y]&&board[y][x]>=0;}
    function groupAt(x,y){const c=board[y][x],q=[[x,y]],seen=new Set([x+':'+y]);for(let i=0;i<q.length;i++){const [a,b]=q[i];neighbors(a,b).forEach(([nx,ny])=>{const k=nx+':'+ny;if(!seen.has(k)&&filled(nx,ny)&&board[ny][nx]===c){seen.add(k);q.push([nx,ny]);}});}return q;}
    function placeAt(x,y,c){let best=null,bd=1e9;for(let yy=0;yy<R;yy++)for(let xx=0;xx<C;xx++)if(board[yy][xx]<0){const ns=neighbors(xx,yy);if(yy===0||ns.some(([nx,ny])=>filled(nx,ny))){const d=Math.hypot(cx(xx,yy)-x,cy(yy)-y);if(d<bd){bd=d;best=[xx,yy];}}}if(!best)return;const [bx,by]=best;board[by][bx]=c;const g=groupAt(bx,by);if(g.length>=3){g.forEach(([gx,gy])=>{particles.push({x:cx(gx,gy),y:cy(gy),c:palette[c],life:.45});board[gy][gx]=-1;});score+=g.length*20;this.score=score;beep(780,.06,'triangle');
        // Bubbles no longer connected to the ceiling drop away.
        const attached=new Set(),q=[];for(let x0=0;x0<C;x0++)if(filled(x0,0)){q.push([x0,0]);attached.add(x0+':0');}for(let i=0;i<q.length;i++)neighbors(...q[i]).forEach(([nx,ny])=>{const k=nx+':'+ny;if(filled(nx,ny)&&!attached.has(k)){attached.add(k);q.push([nx,ny]);}});for(let yy=0;yy<R;yy++)for(let xx=0;xx<C;xx++)if(filled(xx,yy)&&!attached.has(xx+':'+yy)){board[yy][xx]=-1;score+=5;}
      }else if(shots%5===0){misses++;const row=Array.from({length:C},()=>randInt(5));board.unshift(row);board.pop();}if(board.every(r=>r.every(v=>v<0)))endGame('Board cleared!');if(misses>=7)endGame('The bubbles reached the launcher!');}
    board=Array.from({length:R},(_,y)=>Array.from({length:C},(_,x)=>y<5?randInt(5):-1));
    function shoot(self){if(projectile)return;const ax=aim.x-320,ay=aim.y-384,ang=Math.atan2(ay,ax);projectile={x:320,y:384,vx:Math.cos(ang)*510,vy:Math.sin(ang)*510,c:current};shots++;current=next;next=randInt(5);beep(400,.04,'triangle');}
    return {score:0,getHud:()=>({left:'AIM WITH POINTER · TAP TO SHOOT · CLEAR THE HANGING CLUSTERS',right:`<strong>Score</strong> ${score} · <strong>Shots</strong> ${shots} · <strong>Rows</strong> ${misses}/7`}),pointer(x,y){aim={x,y};if(y<350)shoot(this);},key(e){if(e.key===' ')shoot(this);},update(dt){const d=dt/1000;time+=dt;if(projectile){projectile.x+=projectile.vx*d;projectile.y+=projectile.vy*d;if(projectile.x<ox+rad||projectile.x>W-ox-rad){projectile.vx*=-1;projectile.x=clamp(projectile.x,ox+rad,W-ox-rad);}let hit=projectile.y<oy+rad;for(let y=0;y<R&&!hit;y++)for(let x=0;x<C;x++)if(filled(x,y)&&Math.hypot(projectile.x-cx(x,y),projectile.y-cy(y))<rad*2-2)hit=true;if(hit){placeAt.call(this,projectile.x,projectile.y,projectile.c);projectile=null;}}
      particles.forEach(p=>p.life-=d);particles=particles.filter(p=>p.life>0);},draw(){bgGradient('#15243b','#101a31');radialGlow(320,355,190,'rgba(72,167,220,.13)');rounded(ox-14,oy-12,dx*C+28,dy*9+28,20,'rgba(5,12,26,.42)');
      for(let y=0;y<R;y++)for(let x=0;x<C;x++)if(filled(x,y)){const px=cx(x,y),py=cy(y);const g=ctx.createRadialGradient(px-7,py-8,2,px,py,rad);g.addColorStop(0,'#fff');g.addColorStop(.22,palette[board[y][x]]);g.addColorStop(1,colorMix(palette[board[y][x]],'#18243e',.3));ctx.fillStyle=g;ctx.beginPath();ctx.arc(px,py,rad,0,Math.PI*2);ctx.fill();ctx.strokeStyle='rgba(255,255,255,.45)';ctx.lineWidth=1.5;ctx.stroke();}
      // Aim guide, next shot and launcher.
      const angle=Math.atan2(aim.y-384,aim.x-320);ctx.setLineDash([5,7]);ctx.strokeStyle='rgba(232,246,255,.45)';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(320,384);ctx.lineTo(320+Math.cos(angle)*155,384+Math.sin(angle)*155);ctx.stroke();ctx.setLineDash([]);
      ctx.fillStyle='#344d6d';ctx.beginPath();ctx.arc(320,390,34,Math.PI,Math.PI*2);ctx.fill();ctx.fillStyle=palette[current];ctx.beginPath();ctx.arc(320,369,rad,0,Math.PI*2);ctx.fill();ctx.fillStyle=palette[next];ctx.beginPath();ctx.arc(372,393,9,0,Math.PI*2);ctx.fill();if(projectile){ctx.fillStyle=palette[projectile.c];ctx.beginPath();ctx.arc(projectile.x,projectile.y,rad,0,Math.PI*2);ctx.fill();}
      particles.forEach(p=>{ctx.globalAlpha=clamp01(p.life*2);ctx.fillStyle=p.c;ctx.beginPath();ctx.arc(p.x,p.y,4,0,Math.PI*2);ctx.fill();});ctx.globalAlpha=1;drawText('BUBBLE POPPER',W/2,18,12,'#d7efff');
    }};
  },
  marblerun(){
    let chain=[],shot=null,current=randInt(5),next=randInt(5),aim={x:320,y:100},score=0,level=1,combo=0,clock=0,particles=[];const palette=['#ff657f','#f3c65e','#5cd7bd','#829cff','#c28cff'];
    function point(t){const x=26+clamp(t,0,1)*590,y=210+Math.sin(t*Math.PI*2.05)*91+Math.sin(t*Math.PI*4.1)*28;return{x,y};}
    function init(){chain=[];for(let i=0;i<15+level*2;i++)chain.push({t:i*.032,c:randInt(5)});}init();
    function matchAt(i,self){const c=chain[i]?.c;if(c===undefined)return;let a=i,b=i;while(a>0&&chain[a-1].c===c)a--;while(b<chain.length-1&&chain[b+1].c===c)b++;if(b-a+1>=3){const n=b-a+1;score+=n*25*(combo+1);self.score=score;combo++;for(let j=a;j<=b;j++){const pos=point(chain[j].t);particles.push({x:pos.x,y:pos.y,c:palette[c],life:.5});}chain.splice(a,n);if(combo>1)beep(950,.06,'triangle');else beep(620,.05);return true;}return false;}
    function fire(){if(shot)return;const dx=aim.x-320,dy=aim.y-365,a=Math.atan2(dy,dx);shot={x:320,y:365,vx:Math.cos(a)*560,vy:Math.sin(a)*560,c:current};current=next;next=randInt(5);beep(370,.04);}
    return {score:0,debug:{get chainCount(){return chain.length;},get frontT(){return chain.at(-1)?.t||0;},get chainT(){return chain.map(m=>m.t);}},getHud:()=>({left:'AIM & SHOOT · MATCH THREE MARBLES · STOP THE CHAIN',right:`<strong>Score</strong> ${score} · <strong>Level</strong> ${level} · <strong>Combo</strong> ×${combo+1}`}),pointer(x,y){aim={x,y};if(y<340)fire();},key(e){if(e.key===' ')fire();},update(dt){const d=dt/1000;clock+=d;chain.forEach((m,i)=>{m.t+=d*(.023+level*.003);});if(chain.some(m=>m.t>.98))endGame('The marble chain reached the exit!');if(shot){shot.x+=shot.vx*d;shot.y+=shot.vy*d;if(shot.x<10||shot.x>630||shot.y<5)shot=null;else{let closest=-1,dd=34;chain.forEach((m,i)=>{const p=point(m.t),dist=Math.hypot(shot.x-p.x,shot.y-p.y);if(dist<dd){dd=dist;closest=i;}});if(closest>=0){const t=chain[closest].t;chain.splice(closest,0,{t,c:shot.c});matchAt.call(this,closest,this);shot=null;}}}
      if(!chain.length){level++;init();combo=0;}particles.forEach(p=>p.life-=d);particles=particles.filter(p=>p.life>0);},draw(){bgGradient('#17172e','#281c3a');
      ctx.strokeStyle='rgba(0,0,0,.34)';ctx.lineWidth=44;ctx.lineCap='round';ctx.beginPath();for(let i=0;i<=120;i++){const p=point(i/120);if(i===0)ctx.moveTo(p.x,p.y);else ctx.lineTo(p.x,p.y);}ctx.stroke();ctx.strokeStyle='#b68f65';ctx.lineWidth=33;ctx.beginPath();for(let i=0;i<=120;i++){const p=point(i/120);if(i===0)ctx.moveTo(p.x,p.y);else ctx.lineTo(p.x,p.y);}ctx.stroke();ctx.strokeStyle='rgba(255,231,184,.3)';ctx.lineWidth=3;ctx.setLineDash([7,9]);ctx.stroke();ctx.setLineDash([]);
      chain.forEach((m,i)=>{const p=point(m.t),g=ctx.createRadialGradient(p.x-6,p.y-7,2,p.x,p.y,17);g.addColorStop(0,'#fff');g.addColorStop(.22,palette[m.c]);g.addColorStop(1,colorMix(palette[m.c],'#222',.35));ctx.fillStyle=g;ctx.beginPath();ctx.arc(p.x,p.y,15,0,Math.PI*2);ctx.fill();ctx.strokeStyle='rgba(255,255,255,.48)';ctx.lineWidth=1.5;ctx.stroke();});
      // exit gate and shooter
      const end=point(1);ctx.fillStyle='#ff697e';ctx.beginPath();ctx.arc(end.x,end.y,21,0,Math.PI*2);ctx.fill();drawText('!',end.x,end.y+6,21,'#fff');ctx.fillStyle='#475b85';ctx.beginPath();ctx.arc(320,380,34,Math.PI,Math.PI*2);ctx.fill();ctx.fillStyle=palette[current];ctx.beginPath();ctx.arc(320,366,15,0,Math.PI*2);ctx.fill();ctx.fillStyle=palette[next];ctx.beginPath();ctx.arc(371,386,8,0,Math.PI*2);ctx.fill();if(shot){ctx.fillStyle=palette[shot.c];ctx.beginPath();ctx.arc(shot.x,shot.y,14,0,Math.PI*2);ctx.fill();}
      particles.forEach(p=>{ctx.globalAlpha=clamp01(p.life*2);ctx.fillStyle=p.c;ctx.beginPath();ctx.arc(p.x,p.y,5,0,Math.PI*2);ctx.fill();});ctx.globalAlpha=1;drawText('MARBLE RUN',W/2,25,13,'#f9e8ff');
    }};
  },
  helixdrop(){
    let angle=0,ball={y:145,vy:90},score=0,layer=0,combo=0,clock=0,particles=[];const layers=[];for(let i=0;i<28;i++){const gap=randInt(8),danger=randInt(8);layers.push({gap,danger,rot:(Math.random()-.5)*.4,spin:(Math.random()>.5?1:-1)*(.18+Math.random()*.18),hue:i});}
    function delta(a,b){return Math.atan2(Math.sin(a-b),Math.cos(a-b));}
    function burst(x,y){for(let i=0;i<13;i++){const a=Math.random()*Math.PI*2,v=60+Math.random()*150;particles.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,life:.55,c:'#67e9d1'});}}
    return {score:0,debug:{get layer(){return layer;}},getHud:()=>({left:'← / → ROTATE THE HELIX · DROP THROUGH THE GAPS',right:`<strong>Depth</strong> ${layer} · <strong>Combo</strong> ×${combo+1} · <strong>Score</strong> ${score}`}),key(e){if(e.key==='ArrowLeft'||e.key.toLowerCase()==='a')angle-=.23;if(e.key==='ArrowRight'||e.key.toLowerCase()==='d')angle+=.23;},update(dt){const d=dt/1000;clock+=dt;if(isHeld('ArrowLeft','a'))angle-=2.2*d;if(isHeld('ArrowRight','d'))angle+=2.2*d;ball.vy+=520*d;ball.y+=ball.vy*d;const activeLayer=layers[layer%layers.length];if(ball.y>304){const a=Math.atan2(-1,0)+angle+activeLayer.rot;const sector=((Math.round((a+Math.PI)/(Math.PI*2)*8)%8)+8)%8;const gap=sector===activeLayer.gap;const danger=sector===activeLayer.danger;if(gap){layer++;score+=100+combo*25;combo++;this.score=score;ball.y=190;ball.vy=-35;activeLayer.rot+=.5;burst(W/2,304);beep(800+Math.min(combo,5)*50,.06,'triangle');}else if(danger){endGame('Landed on a danger zone!');}else{combo=0;ball.y=294;ball.vy=-210;beep(220,.08,'sine');}}
      particles.forEach(p=>{p.x+=p.vx*d;p.y+=p.vy*d;p.vy+=190*d;p.life-=d;});particles=particles.filter(p=>p.life>0);},draw(){bgGradient('#14172e','#0f2030');radialGlow(320,240,240,'rgba(113,81,255,.12)');drawStarfield(clock,42,'#e3ebff');
      // Perspective helix tower made from stacked elliptical rings.
      const base=layers[layer%layers.length];for(let row=8;row>=0;row--){const idx=(layer+row)%layers.length,l=layers[idx],y=285-row*27,rx=150-row*6,ry=30-row*1.1;ctx.fillStyle=`hsl(${188+idx*12} 43% ${18+row*2}%)`;ctx.beginPath();ctx.moveTo(W/2-rx,y-ry);ctx.lineTo(W/2-rx,y+ry);ctx.quadraticCurveTo(W/2,y+ry*2.1,W/2+rx,y+ry);ctx.lineTo(W/2+rx,y-ry);ctx.quadraticCurveTo(W/2,y-ry*1.1,W/2-rx,y-ry);ctx.fill();
        for(let seg=0;seg<8;seg++){const start=seg*Math.PI/4+angle+l.rot,end=start+Math.PI/4-.045;const isGap=seg===l.gap,isDanger=seg===l.danger;if(isGap)continue;const col=isDanger?'#f05f78':`hsl(${185+idx*13+seg*3} 65% ${45+row*2}%)`;ctx.strokeStyle=col;ctx.lineWidth=14-row*.7;ctx.beginPath();ctx.ellipse(W/2,y,rx,ry,0,start,end);ctx.stroke();ctx.strokeStyle='rgba(255,255,255,.16)';ctx.lineWidth=2;ctx.beginPath();ctx.ellipse(W/2,y-5,rx,ry,0,start,end);ctx.stroke();}}
      radialGlow(320,ball.y,38,'rgba(255,205,97,.26)');const g=ctx.createRadialGradient(312,ball.y-10,2,320,ball.y,18);g.addColorStop(0,'#fff9cf');g.addColorStop(.4,'#ffd265');g.addColorStop(1,'#de7a45');ctx.fillStyle=g;ctx.beginPath();ctx.arc(320,ball.y,15,0,Math.PI*2);ctx.fill();ctx.strokeStyle='rgba(255,255,255,.55)';ctx.lineWidth=2;ctx.stroke();particles.forEach(p=>{ctx.globalAlpha=clamp01(p.life*2);ctx.fillStyle=p.c;ctx.beginPath();ctx.arc(p.x,p.y,3,0,Math.PI*2);ctx.fill();});ctx.globalAlpha=1;drawText('HELIX DROP',W/2,27,13,'#e6e8ff');
    }};
  },
  colorswitch(){
    const colors=['#ff688f','#61d9c0','#ffc85a','#7f9dff'];let ball={x:320,y:350,vy:-180},gates=[],score=0,time=0,particles=[];function addGate(y){gates.push({y,rot:Math.random()*Math.PI*2,speed:(Math.random()>.5?1:-1)*(.65+Math.random()*.45),type:randInt(3),passed:false});}addGate(205);addGate(-135);
    function burst(y){for(let i=0;i<10;i++){const a=Math.random()*Math.PI*2,v=50+Math.random()*130;particles.push({x:320,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,life:.45,c:colors[randInt(4)]});}}
    return {score:0,getHud:()=>({left:'TAP TO HOP · PASS THE ROTATING MATCHING COLOUR',right:`<strong>Score</strong> ${score} · <strong>Best streak</strong> ${score}`}),key(e){if(e.key===' '||e.key==='ArrowUp')ball.vy=-330;},pointer(){ball.vy=-330;},update(dt){const d=dt/1000;time+=dt;ball.vy+=760*d;ball.y+=ball.vy*d;gates.forEach(g=>{g.y+=Math.max(125,ball.vy*.6)*d;g.rot+=g.speed*d;});
      for(const g of gates){if(!g.passed&&ball.y>g.y-16&&ball.y<g.y+16){const angle=Math.PI/2+g.rot,sector=((Math.floor(((angle%(Math.PI*2)+Math.PI*2)%(Math.PI*2))/(Math.PI/2)))+4)%4;if(sector!==0){endGame('Wrong colour!');return;}g.passed=true;score++;this.score=score;burst(g.y);beep(760,.05,'triangle');}}
      gates=gates.filter(g=>g.y<H+100);if(gates.length<2){const y=Math.min(...gates.map(g=>g.y));addGate(y-340);}if(ball.y>H-8||ball.y<10)endGame('Out of bounds!');particles.forEach(p=>{p.x+=p.vx*d;p.y+=p.vy*d;p.vy+=100*d;p.life-=d;});particles=particles.filter(p=>p.life>0);},draw(){bgGradient('#17152b','#23183c');drawStarfield(time,38,'#d7d1ff');gates.forEach(g=>{ctx.save();ctx.translate(320,g.y);ctx.rotate(g.rot);for(let i=0;i<4;i++){ctx.strokeStyle=colors[i];ctx.lineWidth=19;ctx.lineCap='round';ctx.beginPath();ctx.arc(0,0,82,i*Math.PI/2+.055,(i+1)*Math.PI/2-.055);ctx.stroke();}ctx.restore();});radialGlow(ball.x,ball.y,30,'rgba(255,255,255,.15)');const g=ctx.createRadialGradient(ball.x-5,ball.y-6,1,ball.x,ball.y,15);g.addColorStop(0,'#fff');g.addColorStop(1,colors[0]);ctx.fillStyle=g;ctx.beginPath();ctx.arc(ball.x,ball.y,13,0,Math.PI*2);ctx.fill();particles.forEach(p=>{ctx.globalAlpha=clamp01(p.life*2);ctx.fillStyle=p.c;ctx.beginPath();ctx.arc(p.x,p.y,3,0,Math.PI*2);ctx.fill();});ctx.globalAlpha=1;drawText('COLOR GATE',W/2,27,13,'#fff');}};
  },
  trafficdash(){
    let lane=1,playerX=320,traffic=[],coins=[],distance=0,score=0,time=0,spawn=0,shake=0,boost=0,particles=[];const laneX=[230,320,410];
    function shift(d){lane=clamp(lane+d,0,2);beep(260+lane*45,.025);}
    return {score:0,getHud:()=>({left:'SWIPE / TAP LEFT OR RIGHT · DODGE TRAFFIC · COLLECT TOKENS',right:`<strong>Distance</strong> ${Math.floor(distance)} m · <strong>Tokens</strong> ${score}`}),key(e){if(e.key==='ArrowLeft'||e.key.toLowerCase()==='a')shift(-1);if(e.key==='ArrowRight'||e.key.toLowerCase()==='d')shift(1);},pointer(x){shift(x<W/2?-1:1);},update(dt){const d=dt/1000;time+=dt;distance+=d*(25+Math.min(28,distance*.012));playerX=lerp(playerX,laneX[lane],Math.min(1,d*11));spawn+=dt;if(spawn>Math.max(430,800-distance*1.8)){spawn=0;const ln=randInt(3);traffic.push({lane:ln,y:-80,type:randInt(4),speed:260+Math.random()*100});if(Math.random()<.54)coins.push({lane:randInt(3),y:-125});}traffic.forEach(o=>o.y+=(o.speed+distance*.7)*d);coins.forEach(o=>o.y+=(300+distance*.6)*d);traffic=traffic.filter(o=>o.y<H+100);coins=coins.filter(o=>o.y<H+50);if(traffic.some(o=>o.lane===lane&&o.y>310&&o.y<390)){endGame('Traffic collision!');return;}coins=coins.filter(o=>{if(o.lane===lane&&o.y>320&&o.y<390){score+=1;this.score=score;beep(990,.04,'triangle');for(let i=0;i<8;i++)particles.push({x:playerX,y:347,vx:(Math.random()-.5)*110,vy:-Math.random()*150,life:.4,c:'#ffe18a'});return false;}return true;});particles.forEach(p=>{p.x+=p.vx*d;p.y+=p.vy*d;p.vy+=220*d;p.life-=d;});particles=particles.filter(p=>p.life>0);},draw(){bgGradient('#172639','#192d3e');
      // scrolling roadside scenery
      for(let i=0;i<8;i++){const x=i%2?18:560,y=(i*73+time*.17)%(H+80)-50;ctx.fillStyle=i%2?'#28513f':'#244765';ctx.beginPath();ctx.moveTo(x+30,y);ctx.lineTo(x+10,y+55);ctx.lineTo(x+50,y+55);ctx.fill();}
      ctx.fillStyle='#59616d';ctx.beginPath();ctx.moveTo(150,0);ctx.lineTo(490,0);ctx.lineTo(565,H);ctx.lineTo(75,H);ctx.closePath();ctx.fill();ctx.fillStyle='#343d4a';ctx.beginPath();ctx.moveTo(181,0);ctx.lineTo(459,0);ctx.lineTo(512,H);ctx.lineTo(128,H);ctx.closePath();ctx.fill();
      ctx.strokeStyle='rgba(255,255,255,.62)';ctx.lineWidth=4;ctx.setLineDash([25,22]);ctx.lineDashOffset=-(time*.25)%47;for(let x of [278,362]){ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(320+(x-320)*1.8,H);ctx.stroke();}ctx.setLineDash([]);
      traffic.forEach(o=>{const x=laneX[o.lane],sc=.62+o.y/H*.42;drawCar(x,o.y,['#ff6c70','#f0b858','#6fa8ee','#7cceaa'][o.type],sc);});coins.forEach(o=>{const x=laneX[o.lane];radialGlow(x,o.y,20,'rgba(255,217,98,.32)');ctx.fillStyle='#ffd15c';ctx.beginPath();ctx.arc(x,o.y,10,0,Math.PI*2);ctx.fill();ctx.strokeStyle='#fff4bf';ctx.stroke();});drawCar(playerX,354,'#55d8c3',1.05);particles.forEach(p=>{ctx.globalAlpha=clamp01(p.life*2.5);ctx.fillStyle=p.c;ctx.beginPath();ctx.arc(p.x,p.y,3,0,Math.PI*2);ctx.fill();});ctx.globalAlpha=1;drawText('TRAFFIC DASH',W/2,26,13,'#fff1de');
    }};
  },
  lanerunner(){
    let lane=1,runnerX=320,jumpT=0,slideT=0,obs=[],coins=[],distance=0,score=0,time=0,spawn=0,particles=[];const lanes=[230,320,410];
    function act(k){if(k==='ArrowLeft'||k==='a')lane=clamp(lane-1,0,2);if(k==='ArrowRight'||k==='d')lane=clamp(lane+1,0,2);if(k==='ArrowUp'||k==='w'){if(jumpT<=0&&slideT<=0)jumpT=.72;}if(k==='ArrowDown'||k==='s')slideT=.65;}
    return {score:0,getHud:()=>({left:'← / → CHANGE LANES · ↑ JUMP · ↓ SLIDE',right:`<strong>Run</strong> ${Math.floor(distance)} m · <strong>Coins</strong> ${score}`}),key(e){act(e.key.toLowerCase().startsWith('arrow')?e.key:e.key.toLowerCase());},update(dt){const d=dt/1000;time+=dt;distance+=d*(22+Math.min(35,distance*.015));runnerX=lerp(runnerX,lanes[lane],Math.min(1,d*10));jumpT=Math.max(0,jumpT-d);slideT=Math.max(0,slideT-d);spawn+=dt;if(spawn>Math.max(420,820-distance*2)){spawn=0;const ln=randInt(3),kind=randInt(3);obs.push({lane:ln,y:-70,kind});if(Math.random()<.68){const coinLane=randInt(3);for(let k=0;k<4;k++)coins.push({lane:coinLane,y:-130-k*42,spin:Math.random()*4});}}
      obs.forEach(o=>o.y+=(330+distance*.75)*d);coins.forEach(o=>{o.y+=(330+distance*.75)*d;o.spin+=d*8;});obs=obs.filter(o=>o.y<H+80);if(obs.some(o=>o.lane===lane&&o.y>310&&o.y<375&&((o.kind===0&&jumpT<=.1)||(o.kind===1&&slideT<=.08)||(o.kind===2))))endGame('Run over!');coins=coins.filter(o=>{if(o.lane===lane&&o.y>315&&o.y<382){score++;this.score=score;beep(970,.03,'triangle');return false;}return o.y<H+35;});particles.forEach(p=>{p.x+=p.vx*d;p.y+=p.vy*d;p.life-=d;});particles=particles.filter(p=>p.life>0);},pointer(x,y){if(x<W*.32)act('ArrowLeft');else if(x>W*.68)act('ArrowRight');else if(y<H*.55)act('ArrowUp');else act('ArrowDown');},draw(){bgGradient('#18273b','#172f43');drawStarfield(time,20,'#d5eaff');
      // 3D subway track
      ctx.fillStyle='#252f43';ctx.beginPath();ctx.moveTo(212,0);ctx.lineTo(428,0);ctx.lineTo(610,H);ctx.lineTo(30,H);ctx.closePath();ctx.fill();ctx.strokeStyle='#71859d';ctx.lineWidth=4;ctx.beginPath();ctx.moveTo(258,0);ctx.lineTo(156,H);ctx.moveTo(382,0);ctx.lineTo(484,H);ctx.stroke();ctx.strokeStyle='rgba(255,255,255,.5)';ctx.lineWidth=3;ctx.setLineDash([25,22]);ctx.lineDashOffset=-(time*.3)%47;ctx.beginPath();ctx.moveTo(320,0);ctx.lineTo(320,H);ctx.stroke();ctx.setLineDash([]);
      // Track sleepers for forward motion illusion
      for(let i=0;i<13;i++){const z=(i*43+time*.38)%560,y=z;const w=18+y*.54;ctx.strokeStyle='rgba(165,193,213,.33)';ctx.lineWidth=1+y*.014;ctx.beginPath();ctx.moveTo(320-w,y);ctx.lineTo(320+w,y);ctx.stroke();}
      obs.forEach(o=>{const x=lanes[o.lane],sc=.55+o.y/H*.55;if(o.kind===0){rounded(x-28*sc,o.y-18*sc,56*sc,33*sc,8,'#e66d6e');rounded(x-22*sc,o.y-12*sc,44*sc,6*sc,3,'#ffb3a5');}else if(o.kind===1){rounded(x-34*sc,o.y-39*sc,68*sc,12*sc,5,'#edc167');rounded(x-28*sc,o.y-30*sc,9*sc,34*sc,4,'#8e9ba8');rounded(x+19*sc,o.y-30*sc,9*sc,34*sc,4,'#8e9ba8');}else{rounded(x-34*sc,o.y-42*sc,68*sc,45*sc,8,'#6a8bb5');rounded(x-25*sc,o.y-34*sc,50*sc,14*sc,4,'#a8e8f1');}});
      coins.forEach(o=>{const x=lanes[o.lane],r=5+o.y/H*7;ctx.save();ctx.translate(x,o.y);ctx.scale(Math.max(.25,Math.abs(Math.cos(o.spin))),1);ctx.fillStyle='#ffd363';ctx.beginPath();ctx.arc(0,0,r,0,Math.PI*2);ctx.fill();ctx.strokeStyle='#fff0ad';ctx.stroke();ctx.restore();});
      const mode=jumpT>0?'jump':slideT>0?'slide':'run',y=jumpT>0?342-Math.sin((jumpT/.72)*Math.PI)*78:352;drawRunnerAvatar(runnerX,y,mode,time);rounded(18,17,128,35,11,'rgba(5,12,25,.45)');drawText(`${Math.floor(distance)} m`,82,40,13,'#edf6ff');
    }};
  },
  platformquest(){
    const worldW=2400;let p={x:72,y:302,vx:0,vy:0,on:false,face:1},camera=0,cameraY=0,score=0,time=0,particles=[],coins=[],enemies=[];
    const platforms=[{x:0,y:374,w:340},{x:390,y:330,w:160},{x:600,y:286,w:150},{x:805,y:330,w:150},{x:1005,y:274,w:160},{x:1240,y:322,w:165},{x:1450,y:267,w:155},{x:1660,y:310,w:165},{x:1885,y:265,w:145},{x:2110,y:344,w:290},{x:265,y:285,w:75},{x:705,y:220,w:76},{x:1110,y:194,w:80},{x:1555,y:190,w:76},{x:1980,y:184,w:80}];
    for(let i=0;i<26;i++){const pl=platforms[(i*7)%platforms.length];coins.push({x:pl.x+35+Math.random()*Math.max(15,pl.w-60),y:pl.y-34,alive:true,spin:Math.random()*6});}
    for(let i=0;i<7;i++){const x=480+i*260;enemies.push({x,y:280,baseX:x,dir:1,alive:true});}
    function jump(){if(p.on){p.vy=-470;p.on=false;beep(450,.04);}}
    return {score:0,debug:{get camera(){return camera;},get playerWorldX(){return p.x;}},getHud:()=>({left:'← / → RUN · SPACE / ↑ JUMP · REACH THE EXIT FLAG',right:`<strong>Gems</strong> ${score} · <strong>World</strong> ${Math.floor(p.x/worldW*100)}%`}),key(e){if(e.key===' '||e.key==='ArrowUp'||e.key.toLowerCase()==='w')jump();},update(dt){const d=dt/1000;time+=dt;const dir=(isHeld('ArrowRight','d')?1:0)-(isHeld('ArrowLeft','a')?1:0);p.vx=lerp(p.vx,dir*235,Math.min(1,d*9));if(dir)p.face=dir;p.x+=p.vx*d;p.vy+=940*d;p.vy=Math.min(720,p.vy);const prevY=p.y;p.y+=p.vy*d;p.on=false;
      platforms.forEach(pl=>{if(p.vy>=0&&p.x+12>pl.x&&p.x-12<pl.x+pl.w&&prevY+14<=pl.y&&p.y+14>=pl.y){p.y=pl.y-14;p.vy=0;p.on=true;}});
      p.x=clamp(p.x,0,worldW);camera=lerp(camera,clamp(p.x-235,0,worldW-W),Math.min(1,d*6));cameraY=lerp(cameraY,clamp(p.y-245,-50,120),Math.min(1,d*3));
      enemies.forEach(e=>{if(!e.alive)return;e.x+=e.dir*48*d;if(e.x<e.baseX-45||e.x>e.baseX+45)e.dir*=-1;if(Math.abs(p.x-e.x)<24&&Math.abs(p.y-e.y)<24){if(p.vy>80&&p.y<e.y){e.alive=false;p.vy=-340;score+=60;this.score=score;}else endGame('A rover caught you!');}});
      coins=coins.filter(c=>{if(c.alive&&Math.hypot(p.x-c.x,p.y-c.y)<24){score+=25;this.score=score;c.alive=false;particles.push({x:c.x,y:c.y,life:.5});beep(980,.04);return false;}return c.alive;});if(p.y>H+120)endGame('You fell into the valley!');if(p.x>worldW-120){this.score=score+250;endGame('Level complete!');}},draw(){bgGradient('#8ed5ff','#e7f5ff');radialGlow(515,80,120,'rgba(255,235,151,.72)');
      for(let layer=0;layer<3;layer++){ctx.fillStyle=['#a5cfb6','#76b99f','#4e997f'][layer];ctx.beginPath();ctx.moveTo(0,H);for(let x=0;x<=W;x+=25){const wx=x+camera*(.22+layer*.16);ctx.lineTo(x,280+layer*46+Math.sin(wx*.006+layer)*26+Math.cos(wx*.014)*12);}ctx.lineTo(W,H);ctx.fill();}
      // Clouds drifting with their own parallax.
      for(let i=0;i<8;i++){const x=(i*151-camera*.16)%800;drawCloud(x< -70?x+800:x,70+(i%3)*53,.65,.5);}
      platforms.forEach(pl=>{const x=pl.x-camera,y=pl.y-cameraY;if(x+pl.w<-40||x>W+40)return;ctx.fillStyle='rgba(20,63,79,.18)';ctx.fillRect(x,y+7,pl.w,13);rounded(x,y,pl.w,17,5,'#8a5e47');rounded(x,y-5,pl.w,9,5,'#55c879');ctx.fillStyle='rgba(255,255,255,.28)';ctx.fillRect(x+5,y-3,pl.w-10,2);});
      coins.forEach(c=>{const x=c.x-camera,y=c.y-cameraY;ctx.save();ctx.translate(x,y);ctx.scale(.55+Math.abs(Math.cos(c.spin+time*.004))*.45,1);ctx.fillStyle='#ffc950';ctx.beginPath();ctx.arc(0,0,10,0,Math.PI*2);ctx.fill();ctx.strokeStyle='#fff1ad';ctx.stroke();ctx.restore();});
      enemies.forEach(e=>{if(!e.alive)return;const x=e.x-camera,y=e.y-cameraY;ctx.fillStyle='#c85f68';ctx.beginPath();ctx.roundRect(x-14,y-13,28,27,9);ctx.fill();ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(x-5,y-3,3,0,Math.PI*2);ctx.arc(x+5,y-3,3,0,Math.PI*2);ctx.fill();});
      // Exit beacon
      const ex=worldW-100-camera;ctx.fillStyle='#fff';ctx.fillRect(ex,190-cameraY,4,165);ctx.fillStyle='#ff637c';ctx.beginPath();ctx.moveTo(ex+4,192-cameraY);ctx.lineTo(ex+48,207-cameraY);ctx.lineTo(ex+4,225-cameraY);ctx.fill();
      drawDoodleHero(p.x-camera,p.y-cameraY,1,p.face*.04,false);rounded(18,18,105,34,10,'rgba(25,60,78,.28)');drawText(`${Math.floor(p.x/worldW*100)}%`,70,41,13,'#214f68');
    }};
  },
  pinball(){
    let ball={x:320,y:300,vx:0,vy:0,launched:false},fl={l:0,r:0},bumps=[{x:220,y:130,r:25,phase:0,score:100},{x:420,y:130,r:25,phase:1,score:100},{x:320,y:80,r:22,phase:2,score:150},{x:320,y:205,r:18,phase:3,score:200}],score=0,lives=3,clock=0,particles=[];
    const leftPivot={x:274,y:355},rightPivot={x:366,y:355};
    function launch(){ball={x:320,y:350,vx:(Math.random()-.5)*100,vy:-385,launched:true};beep(310,.08);}
    function hitBumper(b){const dx=ball.x-b.x,dy=ball.y-b.y,dd=Math.hypot(dx,dy);if(dd<b.r+10&&dd>0){const nx=dx/dd,ny=dy/dd;ball.vx=nx*350;ball.vy=ny*350;score+=b.score;this.score=score;b.phase+=.6;for(let i=0;i<12;i++){const a=Math.random()*Math.PI*2;particles.push({x:b.x,y:b.y,vx:Math.cos(a)*120,vy:Math.sin(a)*120,life:.4,c:'#ffd66f'});}beep(850,.06,'triangle');}}
    return {score:0,getHud:()=>({left:'HOLD ← / Z & → / X TO FLIP · SPACE TO LAUNCH',right:`<strong>Score</strong> ${score} · <strong>Balls</strong> ${lives}`}),key(e){const k=e.key.toLowerCase();if(k===' '&&!ball.launched)launch();},keydown(e){const k=e.key.toLowerCase();if(k==='z'||k==='arrowleft')fl.l=1;if(k==='x'||k==='arrowright')fl.r=1;},keyup(e){const k=e.key.toLowerCase();if(k==='z'||k==='arrowleft')fl.l=0;if(k==='x'||k==='arrowright')fl.r=0;},update(dt){const d=dt/1000;clock+=dt;fl.l=isHeld('z','ArrowLeft')?1:Math.max(0,fl.l-d*2.8);fl.r=isHeld('x','ArrowRight')?1:Math.max(0,fl.r-d*2.8);if(!ball.launched){ball.y=350;return;}ball.vy+=520*d;ball.x+=ball.vx*d;ball.y+=ball.vy*d;ball.vx*=Math.pow(.997,d*60);ball.vy*=Math.pow(.999,d*60);if(ball.x<110||ball.x>530){ball.x=clamp(ball.x,110,530);ball.vx*=-.82;}if(ball.y<35){ball.y=35;ball.vy=Math.abs(ball.vy)*.8;}
      bumps.forEach(b=>hitBumper.call(this,b));
      const lp={x:274,y:355},rp={x:366,y:355};if(fl.l&&ball.x<315&&ball.y>325&&ball.y<384){ball.vy=-380;ball.vx=-170;score+=10;this.score=score;}if(fl.r&&ball.x>325&&ball.y>325&&ball.y<384){ball.vy=-380;ball.vx=170;score+=10;this.score=score;}
      if(ball.y>H+5){lives--;if(lives<=0)endGame('Out of balls!');else ball={x:320,y:350,vx:0,vy:0,launched:false};}},draw(){bgGradient('#131b30','#1f2c46');rounded(92,18,456,385,30,'#263d5a');rounded(101,26,438,368,25,'#14283d');ctx.strokeStyle='#d2e7fa';ctx.lineWidth=5;ctx.strokeRect(101,26,438,368);
      // Neon rails and lane lighting
      ctx.strokeStyle='rgba(106,226,240,.55)';ctx.lineWidth=5;ctx.beginPath();ctx.moveTo(118,45);ctx.lineTo(118,365);ctx.moveTo(522,45);ctx.lineTo(522,365);ctx.stroke();
      bumps.forEach(b=>{const glow=ctx.createRadialGradient(b.x,b.y,3,b.x,b.y,b.r+15);glow.addColorStop(0,'#fff4bd');glow.addColorStop(.35,'#ffc75e');glow.addColorStop(1,'rgba(255,120,85,0)');ctx.fillStyle=glow;ctx.beginPath();ctx.arc(b.x,b.y,b.r+15,0,Math.PI*2);ctx.fill();ctx.fillStyle='#e9a94f';ctx.beginPath();ctx.arc(b.x,b.y,b.r,0,Math.PI*2);ctx.fill();ctx.strokeStyle='#fff1be';ctx.lineWidth=3;ctx.stroke();});
      // Flipper bats
      ctx.save();ctx.translate(leftPivot.x,leftPivot.y);ctx.rotate(fl.l?-.42:.08);rounded(-7,-7,112,14,7,fl.l?'#ff8cbe':'#72d5d9');ctx.restore();ctx.save();ctx.translate(rightPivot.x,rightPivot.y);ctx.rotate(fl.r?.42:-.08);rounded(-105,-7,112,14,7,fl.r?'#ff8cbe':'#72d5d9');ctx.restore();
      radialGlow(ball.x,ball.y,22,'rgba(255,255,255,.2)');const g=ctx.createRadialGradient(ball.x-5,ball.y-6,2,ball.x,ball.y,12);g.addColorStop(0,'#fff');g.addColorStop(1,'#b1d5e9');ctx.fillStyle=g;ctx.beginPath();ctx.arc(ball.x,ball.y,11,0,Math.PI*2);ctx.fill();particles.forEach(p=>{p.x+=p.vx*.016;p.y+=p.vy*.016;p.life-=.016;ctx.globalAlpha=clamp01(p.life*2);ctx.fillStyle=p.c;ctx.beginPath();ctx.arc(p.x,p.y,3,0,Math.PI*2);ctx.fill();});ctx.globalAlpha=1;if(!ball.launched)drawText('PRESS SPACE TO LAUNCH',W/2,310,13,'#d5eaf7');
    }};
  },
  lunarlander(){
    let ship={x:320,y:80,vx:0,vy:20,a:0,thrust:false},fuel=100,score=0,time=0,particles=[],landed=false;const pad={x:270,w:100,y:370};
    return {score:0,getHud:()=>({left:'HOLD ↑ THRUST · HOLD ← / → TO ROTATE · SOFT LANDING',right:`<strong>Fuel</strong> ${Math.ceil(fuel)}% · <strong>Vertical speed</strong> ${Math.abs(ship.vy).toFixed(0)}`}),key(){},update(dt){const d=dt/1000;time+=dt;const turn=(isHeld('ArrowRight','d')?1:0)-(isHeld('ArrowLeft','a')?1:0);ship.a+=turn*2.3*d;ship.thrust=isHeld('ArrowUp','w',' ');if(ship.thrust&&fuel>0){ship.vx+=Math.sin(ship.a)*210*d;ship.vy-=Math.cos(ship.a)*230*d;fuel=Math.max(0,fuel-18*d);for(let i=0;i<2;i++)particles.push({x:ship.x,y:ship.y+16,vx:(Math.random()-.5)*35,vy:65+Math.random()*90,life:.25,c:'#ffad58'});}ship.vy+=95*d;ship.vx*=Math.pow(.998,d*60);ship.vy=Math.min(260,ship.vy);ship.x+=ship.vx*d;ship.y+=ship.vy*d;if(ship.x<15||ship.x>625){ship.x=clamp(ship.x,15,625);ship.vx*=-.55;}
      if(ship.y>pad.y-10){const within=ship.x>pad.x&&ship.x<pad.x+pad.w,angleOk=Math.abs(ship.a)<.18,speedOk=Math.abs(ship.vy)<55&&Math.abs(ship.vx)<45;if(within&&angleOk&&speedOk){ship.y=pad.y-10;landed=true;this.score=500+Math.floor(fuel*5);endGame('Perfect lunar landing!');}else endGame(within?'Hard landing!':'Missed the landing pad!');}
      if(ship.y<18){ship.y=18;ship.vy=Math.abs(ship.vy)*.55;}particles.forEach(p=>{p.x+=p.vx*d;p.y+=p.vy*d;p.life-=d;});particles=particles.filter(p=>p.life>0);},draw(){bgGradient('#081427','#172e43');drawStarfield(time,85,'#d8eaff');ctx.fillStyle='#38465a';ctx.beginPath();ctx.moveTo(0,360);for(let x=0;x<=W;x+=20)ctx.lineTo(x,345+Math.sin(x*.013)*15+Math.cos(x*.033)*8);ctx.lineTo(W,H);ctx.fill();rounded(pad.x,pad.y,pad.w,8,4,'#a2dbb8');ctx.strokeStyle='#ddf2d8';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(pad.x+50,pad.y);ctx.lineTo(pad.x+50,pad.y-20);ctx.stroke();ctx.fillStyle='#ffdd7d';ctx.beginPath();ctx.arc(pad.x+50,pad.y-22,4,0,Math.PI*2);ctx.fill();
      particles.forEach(p=>{ctx.globalAlpha=clamp01(p.life*4);ctx.fillStyle=p.c;ctx.beginPath();ctx.arc(p.x,p.y,3,0,Math.PI*2);ctx.fill();});ctx.globalAlpha=1;ctx.save();ctx.translate(ship.x,ship.y);ctx.rotate(ship.a);if(ship.thrust){ctx.fillStyle='#ffb05b';ctx.beginPath();ctx.moveTo(-7,14);ctx.lineTo(0,35+Math.random()*8);ctx.lineTo(7,14);ctx.fill();}ctx.fillStyle='#d7e5f2';ctx.beginPath();ctx.moveTo(0,-19);ctx.lineTo(14,16);ctx.lineTo(0,10);ctx.lineTo(-14,16);ctx.closePath();ctx.fill();ctx.strokeStyle='#84bddc';ctx.lineWidth=2;ctx.stroke();ctx.restore();drawText('LUNAR LANDER',W/2,25,13,'#e5f1ff');}}
  },
  minigolf(){
    const courses=[
      {tee:{x:82,y:345},hole:{x:552,y:74},par:3,water:[{x:350,y:180,rx:75,ry:45}],sand:[{x:180,y:115,rx:57,ry:30},{x:485,y:315,rx:60,ry:28}],walls:[{x:205,y:220,w:230,h:13},{x:430,y:135,w:14,h:112}],trees:[[90,75],[565,260],[110,270],[535,160]]},
      {tee:{x:88,y:78},hole:{x:544,y:344},par:4,water:[{x:290,y:205,rx:65,ry:58}],sand:[{x:180,y:330,rx:55,ry:24},{x:440,y:86,rx:54,ry:24}],walls:[{x:180,y:150,w:14,h:155},{x:350,y:245,w:190,h:13}],trees:[[70,265],[570,70],[95,170],[550,230]]},
      {tee:{x:85,y:345},hole:{x:555,y:80},par:4,water:[{x:445,y:220,rx:82,ry:48}],sand:[{x:260,y:86,rx:65,ry:26},{x:140,y:220,rx:50,ry:26}],walls:[{x:160,y:170,w:260,h:13},{x:470,y:270,w:14,h:95}],trees:[[75,70],[565,345],[90,245],[535,150]]}
    ];
    let holeIndex=0,course=courses[0],ball={x:82,y:345,vx:0,vy:0},drag=null,strokes=0,total=0,score=0,clock=0,particles=[],sink=0,windmill=0,toast='PULL BACK FROM THE BALL TO PUTT';
    function loadHole(){course=courses[holeIndex];ball={x:course.tee.x,y:course.tee.y,vx:0,vy:0};strokes=0;drag=null;sink=0;toast='PULL BACK FROM THE BALL TO PUTT';}
    function putt(x,y){const dx=ball.x-x,dy=ball.y-y,mag=Math.hypot(dx,dy);if(mag<5)return;const power=Math.min(560,mag*3.8);ball.vx=dx/mag*power;ball.vy=dy/mag*power;strokes++;total++;toast='NICE SHOT';beep(330+Math.min(power,500)*.5,.055);for(let i=0;i<5;i++)particles.push({x:ball.x,y:ball.y,vx:(Math.random()-.5)*70,vy:(Math.random()-.5)*70,life:.35,c:'#d7efb0'});}
    function insideEllipse(x,y,e){return ((x-e.x)/e.rx)**2+((y-e.y)/e.ry)**2<1;}
    function wallHit(w){const nx=clamp(ball.x,w.x,w.x+w.w),ny=clamp(ball.y,w.y,w.y+ w.h);if(Math.hypot(ball.x-nx,ball.y-ny)<9){const dx=ball.x-nx,dy=ball.y-ny;if(Math.abs(dx)>Math.abs(dy))ball.vx*=-.72;else ball.vy*=-.72;ball.x+=Math.sign(dx||1)*2;ball.y+=Math.sign(dy||1)*2;beep(170,.018,'sine',.012);}}
    return {score:0,debug:{get ball(){return {...ball};},get holeIndex(){return holeIndex;},get strokes(){return total;}},getHud:()=>({left:'DRAG BACK FROM THE BALL · RELEASE TO PUTT · AVOID WATER',right:`<strong>Hole</strong> ${holeIndex+1}/3 · <strong>Strokes</strong> ${strokes} · <strong>Par</strong> ${course.par}`}),pointer(x,y){if(Math.hypot(x-ball.x,y-ball.y)<42&&Math.hypot(ball.vx,ball.vy)<30)drag={x,y};},move(x,y){if(drag)drag={x,y};},pointerUp(x,y){if(drag){putt(x,y);drag=null;}},key(e){if(e.key===' '&&Math.hypot(ball.vx,ball.vy)<30)putt(ball.x-42,ball.y+42);},update(dt){const d=dt/1000;clock+=dt;windmill+=d*1.35;const speed=Math.hypot(ball.vx,ball.vy);if(sink>0){sink-=d;if(sink<=0){holeIndex++;if(holeIndex>=courses.length){this.score=Math.max(0,10000-total*140);endGame('Course complete!');}else loadHole();}return;}
      if(speed>4){ball.x+=ball.vx*d;ball.y+=ball.vy*d;const dragF=Math.pow(.986,d*60);ball.vx*=dragF;ball.vy*=dragF;}
      if(ball.x<34||ball.x>606){ball.x=clamp(ball.x,34,606);ball.vx*=-.68;}if(ball.y<34||ball.y>386){ball.y=clamp(ball.y,34,386);ball.vy*=-.68;}
      course.walls.forEach(w=>wallHit(w));
      const rotorX=320,rotorY=205,arms=[0,Math.PI/2,Math.PI,Math.PI*1.5];arms.forEach(a=>{const ang=a+windmill,ex=rotorX+Math.cos(ang)*60,ey=rotorY+Math.sin(ang)*60;const dx=ball.x-rotorX,dy=ball.y-rotorY,proj=clamp((dx*Math.cos(ang)+dy*Math.sin(ang))/60,0,1),dist=Math.hypot(ball.x-(rotorX+Math.cos(ang)*proj*60),ball.y-(rotorY+Math.sin(ang)*proj*60));if(dist<10){ball.vx+=Math.cos(ang)*80;ball.vy+=Math.sin(ang)*80;}});
      if(course.water.some(w=>insideEllipse(ball.x,ball.y,w))){total++;strokes++;ball={x:course.tee.x,y:course.tee.y,vx:0,vy:0};toast='SPLASH! +1 PENALTY STROKE';beep(120,.12,'sine');}
      const hx=course.hole.x,hy=course.hole.y,dist=Math.hypot(ball.x-hx,ball.y-hy);if(dist<48){ball.vx+=(hx-ball.x)*d*3.8;ball.vy+=(hy-ball.y)*d*3.8;}if(dist<18&&Math.hypot(ball.vx,ball.vy)<180){ball.x=hx;ball.y=hy;sink=.75;beep(920,.12,'triangle');this.score=Math.max(0,10000-total*140+(holeIndex+1)*500);}
      particles.forEach(p=>{p.x+=p.vx*d;p.y+=p.vy*d;p.life-=d;});particles=particles.filter(p=>p.life>0);},draw(){bgGradient('#17392d','#0d2b25');
      // Cut grass, fairway and course boundary.
      for(let y=27;y<393;y+=28){ctx.fillStyle=y%56?'rgba(147,201,121,.07)':'rgba(205,230,152,.065)';ctx.fillRect(25,y,590,14);}rounded(24,22,592,376,25,'rgba(12,48,36,.55)');ctx.strokeStyle='#5b9c68';ctx.lineWidth=3;ctx.strokeRect(30,28,580,364);
      ctx.strokeStyle='#8cc77b';ctx.lineWidth=110;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(course.tee.x,course.tee.y);ctx.bezierCurveTo(180,course.tee.y,350,course.hole.y,course.hole.x,course.hole.y);ctx.stroke();ctx.strokeStyle='rgba(236,255,194,.16)';ctx.lineWidth=2;ctx.setLineDash([6,14]);ctx.stroke();ctx.setLineDash([]);
      course.sand.forEach(a=>{ctx.fillStyle='#d5bc83';ctx.beginPath();ctx.ellipse(a.x,a.y,a.rx,a.ry,0,0,Math.PI*2);ctx.fill();ctx.strokeStyle='rgba(255,244,197,.45)';ctx.lineWidth=2;ctx.stroke();for(let i=0;i<12;i++){ctx.fillStyle='rgba(130,100,58,.15)';ctx.beginPath();ctx.arc(a.x+Math.cos(i*2.4)*a.rx*.7,a.y+Math.sin(i*2.4)*a.ry*.55,1.5,0,Math.PI*2);ctx.fill();}});
      course.water.forEach(w=>{const g=ctx.createRadialGradient(w.x-w.rx*.3,w.y-w.ry*.3,3,w.x,w.y,w.rx);g.addColorStop(0,'#52b9bd');g.addColorStop(1,'#205f75');ctx.fillStyle=g;ctx.beginPath();ctx.ellipse(w.x,w.y,w.rx,w.ry,-.2,0,Math.PI*2);ctx.fill();ctx.strokeStyle='rgba(195,245,237,.45)';ctx.lineWidth=3;ctx.stroke();for(let i=0;i<3;i++){ctx.strokeStyle='rgba(255,255,255,.2)';ctx.beginPath();ctx.ellipse(w.x+i*8,w.y-i*8,w.rx*.55,w.ry*.42,0,0,Math.PI*2);ctx.stroke();}});
      course.walls.forEach(w=>{rounded(w.x,w.y+4,w.w,w.h,6,'rgba(0,0,0,.2)');rounded(w.x,w.y,w.w,w.h,6,'#a9c5a1');ctx.fillStyle='rgba(255,255,255,.35)';ctx.fillRect(w.x+4,w.y+2,Math.max(0,w.w-8),2);});
      // Windmill obstacle.
      ctx.save();ctx.translate(320,205);ctx.rotate(windmill);for(let i=0;i<4;i++){ctx.fillStyle='#efb95b';ctx.beginPath();ctx.roundRect(-5,-10,80,20,8);ctx.fill();ctx.strokeStyle='#fff0c1';ctx.lineWidth=2;ctx.stroke();ctx.rotate(Math.PI/2);}ctx.fillStyle='#eee4c6';ctx.beginPath();ctx.arc(0,0,11,0,Math.PI*2);ctx.fill();ctx.restore();
      course.trees.forEach(([x,y])=>{ctx.fillStyle='rgba(0,0,0,.2)';ctx.beginPath();ctx.ellipse(x+3,y+8,15,7,0,0,Math.PI*2);ctx.fill();ctx.fillStyle='#6b4934';ctx.fillRect(x-4,y-2,8,22);ctx.fillStyle='#2e774a';ctx.beginPath();ctx.arc(x,y-9,17,0,Math.PI*2);ctx.fill();ctx.fillStyle='#4b9b5b';ctx.beginPath();ctx.arc(x-5,y-14,10,0,Math.PI*2);ctx.fill();});
      const h=course.hole;ctx.fillStyle='rgba(0,0,0,.3)';ctx.beginPath();ctx.ellipse(h.x,h.y+5,16,8,0,0,Math.PI*2);ctx.fill();ctx.fillStyle='#101d18';ctx.beginPath();ctx.ellipse(h.x,h.y,13,9,0,0,Math.PI*2);ctx.fill();ctx.strokeStyle='#d6e7c1';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(h.x+3,h.y-4);ctx.lineTo(h.x+3,h.y-53);ctx.stroke();ctx.fillStyle='#f16b7a';ctx.beginPath();ctx.moveTo(h.x+4,h.y-52);ctx.lineTo(h.x+33,h.y-43);ctx.lineTo(h.x+4,h.y-34);ctx.fill();
      if(drag){const dx=ball.x-drag.x,dy=ball.y-drag.y;ctx.strokeStyle='#fff2b7';ctx.lineWidth=3;ctx.setLineDash([5,6]);ctx.beginPath();ctx.moveTo(ball.x,ball.y);ctx.lineTo(ball.x+dx*1.25,ball.y+dy*1.25);ctx.stroke();ctx.setLineDash([]);ctx.fillStyle='#ffe29a';ctx.beginPath();ctx.arc(drag.x,drag.y,7,0,Math.PI*2);ctx.fill();}
      ctx.fillStyle='rgba(0,0,0,.25)';ctx.beginPath();ctx.ellipse(ball.x+3,ball.y+6,10,5,0,0,Math.PI*2);ctx.fill();const bg=ctx.createRadialGradient(ball.x-3,ball.y-4,1,ball.x,ball.y,10);bg.addColorStop(0,'#fff');bg.addColorStop(1,'#c7d4d0');ctx.fillStyle=bg;ctx.beginPath();ctx.arc(ball.x,ball.y,9,0,Math.PI*2);ctx.fill();particles.forEach(p=>{ctx.globalAlpha=clamp01(p.life*3);ctx.fillStyle=p.c;ctx.beginPath();ctx.arc(p.x,p.y,3,0,Math.PI*2);ctx.fill();});ctx.globalAlpha=1;
      rounded(18,16,165,33,10,'rgba(3,18,18,.48)');drawText(`HOLE ${holeIndex+1}  ·  PAR ${course.par}`,100,38,11,'#eaffda');drawText(toast,W/2,405,11,'#f3ffe5');
    }};
  },
  knifehit(){
    let rotation=0,direction=1,speed=.85,attached=[],apples=[],flying=null,score=0,level=1,hits=0,needed=6,clock=0,particles=[];
    function resetLevel(){attached=[];apples=[];hits=0;needed=Math.min(12,5+Math.floor(level*.7));speed=.78+Math.min(1.35,level*.075);direction=level%2?1:-1;for(let i=0;i<Math.min(3,Math.floor(level/2)+1);i++)apples.push(Math.random()*Math.PI*2);}
    function adiff(a,b){return Math.abs(Math.atan2(Math.sin(a-b),Math.cos(a-b)));}
    function fire(){if(!flying)flying={y:H+32,vy:-980,trail:[]};}
    resetLevel();
    return {score:0,debug:{get attached(){return attached.length;},get level(){return level;},get hits(){return hits;}},getHud:()=>({left:'TAP / SPACE TO THROW · AVOID THE BLADES · HIT APPLES FOR BONUS',right:`<strong>Score</strong> ${score} · <strong>Level</strong> ${level} · <strong>Knives</strong> ${hits}/${needed}`}),key(e){if(e.key===' '||e.key==='ArrowUp')fire();},pointer(){fire();},update(dt){const d=dt/1000;clock+=dt;rotation+=direction*speed*d;if(flying){flying.y+=flying.vy*d;flying.trail.push({y:flying.y,life:.18});flying.trail=flying.trail.filter(t=>{t.life-=d;return t.life>0;});if(flying.y<=270){const a=rotation+Math.PI/2;if(attached.some(k=>adiff(k.a,a)<.24)){endGame('Blade collision!');flying=null;return;}let bonus=0;apples=apples.filter(ap=>{if(adiff(ap,a)<.22){bonus++;return false;}return true;});attached.push({a});hits++;score+=20+bonus*100;this.score=score;for(let i=0;i<10+bonus*5;i++){const ang=Math.random()*Math.PI*2,v=40+Math.random()*150;particles.push({x:320+Math.cos(a)*72,y:170+Math.sin(a)*72,vx:Math.cos(ang)*v,vy:Math.sin(ang)*v,life:.45,c:bonus?'#ffcf68':'#d7e8f4'});}beep(bonus?950:560,.05,'triangle');flying=null;if(hits>=needed){level++;resetLevel();beep(1100,.11,'triangle');}}}particles.forEach(p=>{p.x+=p.vx*d;p.y+=p.vy*d;p.vy+=190*d;p.life-=d;});particles=particles.filter(p=>p.life>0);},draw(){bgGradient('#141521','#201b2b');radialGlow(320,170,170,'rgba(205,119,70,.13)');
      // Wood target, concentric grain, and rotating blade field.
      ctx.save();ctx.translate(320,170);ctx.rotate(rotation);const wood=ctx.createRadialGradient(-15,-18,5,0,0,68);wood.addColorStop(0,'#d68a5d');wood.addColorStop(.58,'#a95b3d');wood.addColorStop(1,'#633321');ctx.fillStyle=wood;ctx.beginPath();ctx.arc(0,0,62,0,Math.PI*2);ctx.fill();for(let r of [18,31,44,55]){ctx.strokeStyle='rgba(70,35,22,.35)';ctx.lineWidth=2;ctx.beginPath();ctx.ellipse(0,0,r,r*.86,0,0,Math.PI*2);ctx.stroke();}ctx.strokeStyle='rgba(255,214,164,.3)';ctx.lineWidth=2;ctx.beginPath();ctx.arc(0,0,59,0,Math.PI*2);ctx.stroke();
      apples.forEach(a=>{const x=Math.cos(a)*75,y=Math.sin(a)*75;ctx.fillStyle='#e65d65';ctx.beginPath();ctx.arc(x,y,10,0,Math.PI*2);ctx.fill();ctx.fillStyle='#63b46e';ctx.beginPath();ctx.ellipse(x+2,y-9,5,2,-.4,0,Math.PI*2);ctx.fill();});
      attached.forEach(k=>{ctx.save();ctx.rotate(k.a);ctx.fillStyle='#eaf2f8';ctx.beginPath();ctx.moveTo(-4,-98);ctx.lineTo(0,-112);ctx.lineTo(4,-98);ctx.lineTo(4,-65);ctx.lineTo(-4,-65);ctx.closePath();ctx.fill();ctx.fillStyle='#7994b6';ctx.fillRect(-6,-68,12,10);ctx.restore();});ctx.fillStyle='#dca16e';ctx.beginPath();ctx.arc(0,0,9,0,Math.PI*2);ctx.fill();ctx.restore();
      flying?.trail.forEach(t=>{ctx.globalAlpha=t.life*2;ctx.strokeStyle='#c9e8ff';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(320,t.y+18);ctx.lineTo(320,t.y+34);ctx.stroke();});ctx.globalAlpha=1;if(flying){ctx.save();ctx.translate(320,flying.y);ctx.fillStyle='#edf5fc';ctx.beginPath();ctx.moveTo(0,-31);ctx.lineTo(6,-14);ctx.lineTo(5,19);ctx.lineTo(-5,19);ctx.lineTo(-6,-14);ctx.closePath();ctx.fill();ctx.fillStyle='#7d9bbd';ctx.fillRect(-7,12,14,9);ctx.restore();}
      particles.forEach(p=>{ctx.globalAlpha=clamp01(p.life*2.2);ctx.fillStyle=p.c;ctx.beginPath();ctx.arc(p.x,p.y,3,0,Math.PI*2);ctx.fill();});ctx.globalAlpha=1;rounded(18,18,122,34,10,'rgba(3,8,20,.48)');drawText(`LEVEL ${level}`,79,40,12,'#f7e5d7');drawText('KNIFE HIT',W/2,27,13,'#fff1e6');
    }};
  },
  tetris(){
    const C=10,R=20,S=18,ox=230,oy=22;const shapes=[[[1,1,1,1]],[[1,1],[1,1]],[[0,1,0],[1,1,1]],[[1,0,0],[1,1,1]],[[0,0,1],[1,1,1]],[[1,1,0],[0,1,1]],[[0,1,1],[1,1,0]]];const colors=['#55d6be','#f7d66d','#ba94ff','#6d9fff','#ff9b6b','#80d879','#ff7fa8'];let board=Array.from({length:R},()=>Array(C).fill(0)),pieceId=0,piece,px=3,py=0,bag=[],fall=0,lines=0,level=1,score=0,lock=0,particles=[];
    function next(){if(!bag.length)bag=[0,1,2,3,4,5,6].sort(()=>Math.random()-.5);pieceId=bag.pop();piece=shapes[pieceId].map(r=>r.slice());px=3;py=0;lock=0;if(collide(px,py,piece)){this.score=score;endGame('Stack topped out!');}}
    function collide(x,y,p){return p.some((r,dy)=>r.some((v,dx)=>v&&(x+dx<0||x+dx>=C||y+dy>=R||(y+dy>=0&&board[y+dy][x+dx]))));}
    function rotate(){const rotated=piece[0].map((_,x)=>piece.map(row=>row[x]).reverse());for(const kick of [0,-1,1,-2,2])if(!collide(px+kick,py,rotated)){piece=rotated;px+=kick;beep(400,.025);return;}}
    function merge(self){piece.forEach((r,y)=>r.forEach((v,x)=>{if(v&&py+y>=0)board[py+y][px+x]=pieceId+1;}));let n=0;for(let y=R-1;y>=0;y--){if(board[y].every(Boolean)){board.splice(y,1);board.unshift(Array(C).fill(0));n++;y++;}}if(n){lines+=n;score+=[0,100,300,500,800][n]*level;level=1+Math.floor(lines/10);this.score=score;beep(650+n*110,.1,'triangle');}next.call(self);}
    next.call({});
    return {score:0,getHud:()=>({left:'← / → MOVE · ↑ ROTATE · ↓ SOFT DROP · SPACE HARD DROP',right:`<strong>Score</strong> ${score} · <strong>Lines</strong> ${lines} · <strong>Level</strong> ${level}`}),key(e){const k=e.key;if(k==='ArrowLeft'&&!collide(px-1,py,piece))px--;if(k==='ArrowRight'&&!collide(px+1,py,piece))px++;if(k==='ArrowUp')rotate();if(k==='ArrowDown'&&!collide(px,py+1,piece)){py++;score++;this.score=score;}if(k===' '){while(!collide(px,py+1,piece))py++;merge(this);}},update(dt){const d=dt/1000;fall+=dt;const interval=Math.max(90,680-(level-1)*48);if(isHeld('ArrowLeft','a')&&!collide(px-1,py,piece))px-=2.5*d;if(isHeld('ArrowRight','d')&&!collide(px+1,py,piece))px+=2.5*d;if(isHeld('ArrowDown','s'))fall+=dt*2;if(fall>interval){fall=0;if(!collide(px,py+1,piece))py++;else{lock+=dt;if(lock>420)merge(this);}}},draw(){bgGradient('#141a2d','#1b2840');rounded(ox-13,oy-12,C*S+26,R*S+24,15,'rgba(4,9,22,.55)');for(let y=0;y<R;y++)for(let x=0;x<C;x++){rounded(ox+x*S+1,oy+y*S+1,S-2,S-2,'#293750');if(board[y][x]){const c=colors[board[y][x]-1];const g=ctx.createLinearGradient(ox+x*S,oy+y*S,ox+x*S+S,oy+y*S+S);g.addColorStop(0,'#fff');g.addColorStop(.18,c);g.addColorStop(1,colorMix(c,'#18243d',.25));rounded(ox+x*S+1,oy+y*S+1,S-2,S-2,4,c);ctx.fillStyle='rgba(255,255,255,.25)';ctx.fillRect(ox+x*S+3,oy+y*S+3,S-6,2);}}
      // Ghost and falling piece
      let gy=py;while(!collide(px,gy+1,piece))gy++;piece.forEach((r,y)=>r.forEach((v,x)=>{if(v){ctx.globalAlpha=.22;rounded(ox+(px+x)*S+1,oy+(gy+y)*S+1,S-2,S-2,4,colors[pieceId]);ctx.globalAlpha=1;rounded(ox+(px+x)*S+1,oy+(py+y)*S+1,S-2,S-2,4,colors[pieceId]);ctx.fillStyle='rgba(255,255,255,.4)';ctx.fillRect(ox+(px+x)*S+3,oy+(py+y)*S+3,S-6,2);}}));drawText('NEXT',145,90,12,'#dbe6ff');const nextId=bag.length?bag[bag.length-1]:0;shapes[nextId].forEach((r,y)=>r.forEach((v,x)=>{if(v)rounded(138+x*13,110+y*13,11,11,3,colors[nextId]);}));drawText(`LV ${level}`,145,205,14,'#ffe39a');}}
  },
};
Object.assign(creators,premiumCreators);

/* Upgrade continuous input and touch buttons without breaking legacy one-shot games. */
makeButton = function(label,key,wide=false){
  const b=document.createElement('button');b.className='control-key'+(wide?' wide':'');b.textContent=label;let pointerAt=0,pointerHeld=false;
  const fire=()=>{if(active&&active.key&&!active.ended)active.key({key,preventDefault(){}});};
  b.addEventListener('pointerdown',e=>{e.preventDefault();pointerAt=performance.now();pointerHeld=true;heldKeys.add(keyName(key));b.setPointerCapture?.(e.pointerId);if(active?.keydown)active.keydown({key,repeat:false,preventDefault(){}});fire();},{passive:false});
  const release=()=>{if(!pointerHeld)return;pointerHeld=false;heldKeys.delete(keyName(key));if(active?.keyup)active.keyup({key,preventDefault(){}});};
  b.addEventListener('pointerup',release);b.addEventListener('pointercancel',release);b.addEventListener('lostpointercapture',release);
  b.addEventListener('click',()=>{if(performance.now()-pointerAt<450)return;fire();});
  return b;
};
const legacySetControls = setControls;
setControls = function(id){
  legacySetControls(id);
  const row=$('#controlRow');
  if(['towerstack','knifehit','colorswitch','missilecommand','doodlehop','platformquest','lanerunner','trafficdash','helixdrop','jetpackdash','pinball','lunarlander'].includes(id)){
    row.innerHTML='';
    const add=(label,key,wide=false)=>row.append(makeButton(label,key,wide));
    if(id==='towerstack')add('DROP BLOCK',' ',true);
    else if(id==='knifehit')add('THROW KNIFE',' ',true);
    else if(id==='colorswitch')add('TAP TO HOP',' ',true);
    else if(id==='missilecommand')add('FIRE CENTRE',' ',true);
    else if(id==='jetpackdash')add('HOLD BOOST',' ',true);
    else if(id==='pinball'){add('LEFT FLIP','z',true);add('LAUNCH',' ',true);add('RIGHT FLIP','x',true);}
    else if(id==='lunarlander'){add('ROTATE ◀','ArrowLeft');add('THRUST','ArrowUp',true);add('ROTATE ▶','ArrowRight');}
    else if(id==='platformquest'){add('◀','ArrowLeft');add('JUMP',' ',true);add('▶','ArrowRight');}
    else if(id==='lanerunner'){add('◀','ArrowLeft');add('JUMP','ArrowUp',true);add('SLIDE','ArrowDown',true);add('▶','ArrowRight');}
    else if(id==='trafficdash'){add('◀ LANE','ArrowLeft',true);add('▶ LANE','ArrowRight',true);}
    else if(id==='helixdrop'){add('ROTATE ◀','ArrowLeft',true);add('ROTATE ▶','ArrowRight',true);}
    else {add('◀','ArrowLeft',true);add('▶','ArrowRight',true);}
  }
};

/* Better keyboard state for analog/continuous movement. */
window.addEventListener('keydown',e=>{heldKeys.add(keyName(e.key));if(e.key===' ')heldKeys.add(' ');});
window.addEventListener('keyup',e=>{heldKeys.delete(keyName(e.key));if(e.key===' ')heldKeys.delete(' ');});
window.addEventListener('blur',()=>heldKeys.clear());

/* Canvas resolution: render at device pixel ratio while retaining the 640×420 game coordinate system. */
const pixelRatio=Math.min(2.5,Math.max(1,window.devicePixelRatio||1));
canvas.width=Math.round(W*pixelRatio);canvas.height=Math.round(H*pixelRatio);ctx.setTransform(pixelRatio,0,0,pixelRatio,0,0);
