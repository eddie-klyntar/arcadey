import { clear, roundedRect, fillText, clamp } from "../shared/canvas-kit.js";

export function createBreakout({ctx,W=640,H=420,runtime,beep=()=>{},endGame=()=>{}}={}){
  const input=runtime&&runtime.input,cols=10,rows=5,gap=5,brickW=51,brickH=18,left=(W-cols*(brickW+gap)+gap)/2;
  let paddle,ball,bricks,lives,score,level,paused,ended,serve;
  function layout(){bricks=[];for(let y=0;y<rows;y++)for(let x=0;x<cols;x++)bricks.push({x:left+x*(brickW+gap),y:54+y*(brickH+gap),w:brickW,h:brickH,hp:y<2?2:1,alive:true,color:["#ff718a","#ffb35e","#f5d65f","#62d9b6","#68b7ff"][y]});}
  function resetBall(){ball={x:paddle.x+paddle.w/2,y:paddle.y-12,vx:(Math.random()-.5)*150,vy:-260,r:7};serve=true;}
  function reset(){paddle={x:W/2-48,y:H-35,w:96,h:12,speed:410};lives=3;score=0;level=1;paused=false;ended=false;layout();resetBall();}
  function update(dt){if(paused||ended)return;const s=dt/1000,axis=input?(input.axis("arrowleft","arrowright")||input.axis("a","d")):0;paddle.x=clamp(paddle.x+axis*paddle.speed*s,0,W-paddle.w);if(serve){ball.x=paddle.x+paddle.w/2;ball.y=paddle.y-12;return;}ball.x+=ball.vx*s;ball.y+=ball.vy*s;
    if(ball.x<ball.r||ball.x>W-ball.r){ball.vx*=-1;ball.x=clamp(ball.x,ball.r,W-ball.r);beep(230,.02,"sine",.017);}if(ball.y<ball.r){ball.vy=Math.abs(ball.vy);beep(230,.02,"sine",.017);}
    if(ball.vy>0&&ball.y+ball.r>=paddle.y&&ball.y-ball.r<=paddle.y+paddle.h&&ball.x>=paddle.x&&ball.x<=paddle.x+paddle.w){const off=(ball.x-(paddle.x+paddle.w/2))/(paddle.w/2);ball.vx=off*340;ball.vy=-Math.max(240,Math.abs(ball.vy));ball.y=paddle.y-ball.r;beep(460,.035,"triangle",.02);}
    for(const b of bricks){if(!b.alive)continue;if(ball.x+ball.r>b.x&&ball.x-ball.r<b.x+b.w&&ball.y+ball.r>b.y&&ball.y-ball.r<b.y+b.h){const ox=Math.min(ball.x+ball.r-b.x,b.x+b.w-(ball.x-ball.r));const oy=Math.min(ball.y+ball.r-b.y,b.y+b.h-(ball.y-ball.r));if(ox<oy)ball.vx*=-1;else ball.vy*=-1;b.hp--;if(b.hp<=0){b.alive=false;score+=10*level;}else score+=3;beep(560,.03,"sine",.025);break;}}
    if(!bricks.some(b=>b.alive)){level++;layout();ball.vx*=1.07;ball.vy*=1.07;resetBall();}
    if(ball.y>H+20){lives--;if(lives<=0){ended=true;endGame("Out of lives!");}else resetBall();}
  }
  function draw(){clear(ctx,W,H,"#10172b");const bg=ctx.createLinearGradient(0,0,0,H);bg.addColorStop(0,"#1d294a");bg.addColorStop(1,"#10172b");ctx.fillStyle=bg;ctx.fillRect(0,0,W,H);bricks.forEach(b=>{if(!b.alive)return;roundedRect(ctx,b.x,b.y,b.w,b.h,5);ctx.fillStyle=b.color;ctx.fill();if(b.hp>1){ctx.fillStyle="rgba(255,255,255,.5)";ctx.fillRect(b.x+6,b.y+4,b.w-12,2);}});roundedRect(ctx,paddle.x,paddle.y,paddle.w,paddle.h,6);ctx.fillStyle="#6de8d0";ctx.fill();ctx.shadowColor="#fff";ctx.shadowBlur=14;ctx.beginPath();ctx.arc(ball.x,ball.y,ball.r,0,Math.PI*2);ctx.fillStyle="#fff";ctx.fill();ctx.shadowBlur=0;fillText(ctx,"BREAKOUT",W/2,25,12,"#c8d6ff");fillText(ctx,"♥".repeat(lives),W-55,24,13,"#ff829b","right");}
  reset();
  return {get score(){return score;},getHud:()=>({left:"MOVE ← → · TAP TO LAUNCH",right:"<strong>Score:</strong> "+score+" · <strong>Lives:</strong> "+lives+" · <strong>Level:</strong> "+level}),key(e){if(e.key===" "||e.key==="Enter")serve=false;if(e.key==="ArrowLeft"||e.key.toLowerCase()==="a")paddle.x=clamp(paddle.x-36,0,W-paddle.w);if(e.key==="ArrowRight"||e.key.toLowerCase()==="d")paddle.x=clamp(paddle.x+36,0,W-paddle.w);if(e.key.toLowerCase()==="p")paused=!paused;},pointer(){serve=false;},move(x){paddle.x=clamp(x-paddle.w/2,0,W-paddle.w);},update,draw,onDestroy(){paused=true;}};
}
