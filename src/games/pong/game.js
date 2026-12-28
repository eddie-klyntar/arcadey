import { clear, roundedRect, fillText, clamp } from "../shared/canvas-kit.js";

export function createPong({ctx,W=640,H=420,runtime,beep=()=>{},endGame=()=>{}}={}){
  const input=runtime&&runtime.input;
  const paddleH=78,paddleW=12;
  let playerY,aiY,ball,score,opponent,serve,serveTimer,paused,ended;
  function resetBall(direction){ball={x:W/2,y:H/2,vx:direction*235,vy:(Math.random()-.5)*230,r:8};serve=true;serveTimer=500;}
  function reset(){playerY=aiY=H/2-paddleH/2;score=0;opponent=0;paused=false;ended=false;resetBall(Math.random()>.5?1:-1);}
  function update(dt){
    if(paused||ended)return;const s=dt/1000;
    const axis=input?(input.axis("arrowup","arrowdown")||input.axis("w","s")):0;
    playerY=clamp(playerY+axis*370*s,0,H-paddleH);
    const target=ball.y-paddleH/2;
    aiY+=clamp(target-aiY,-260*s,260*s);
    aiY=clamp(aiY,0,H-paddleH);
    if(serve){serveTimer-=dt;if(serveTimer<=0)serve=false;return;}
    ball.x+=ball.vx*s;ball.y+=ball.vy*s;
    if(ball.y<ball.r||ball.y>H-ball.r){ball.vy*=-1;ball.y=clamp(ball.y,ball.r,H-ball.r);beep(220,.025,"sine",.018);}
    const hit=(px,py,dir)=>{
      if(ball.vx*dir>0&&ball.x+ball.r>px&&ball.x-ball.r<px+paddleW&&ball.y+ball.r>py&&ball.y-ball.r<py+paddleH){
        const offset=(ball.y-(py+paddleH/2))/(paddleH/2);
        ball.vx=dir*(Math.min(520,Math.abs(ball.vx)*1.055+12));
        ball.vy=offset*310;ball.x=dir>0?px+paddleW+ball.r:px-ball.r;beep(420+Math.abs(offset)*220,.04,"triangle",.025);
      }
    };
    hit(24,playerY, -1);hit(W-36,aiY,1);
    if(ball.x<-20||ball.x>W+20){
      if(ball.x<0)opponent++;else score++;
      if(score>=7||opponent>=7){ended=true;endGame(score>=7?"You win!":"CPU wins!");return;}
      resetBall(ball.x<0?1:-1);
    }
  }
  function draw(){
    clear(ctx,W,H,"#09131f");ctx.fillStyle="#15273a";ctx.fillRect(0,0,W,H);
    ctx.setLineDash([9,10]);ctx.strokeStyle="rgba(255,255,255,.27)";ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(W/2,10);ctx.lineTo(W/2,H-10);ctx.stroke();ctx.setLineDash([]);
    roundedRect(ctx,24,playerY,paddleW,paddleH,6);ctx.fillStyle="#62e6cc";ctx.fill();
    roundedRect(ctx,W-36,aiY,paddleW,paddleH,6);ctx.fillStyle="#ff8b9b";ctx.fill();
    ctx.shadowColor="#fff";ctx.shadowBlur=12;ctx.beginPath();ctx.arc(ball.x,ball.y,ball.r,0,Math.PI*2);ctx.fillStyle="#fff";ctx.fill();ctx.shadowBlur=0;
    fillText(ctx,score, W/2-48,34,24,"#d9fff5");fillText(ctx,opponent,W/2+48,34,24,"#ffe1e5");
    if(serve)fillText(ctx,"GET READY",W/2,H/2+50,12,"#c5d5e8");
  }
  reset();
  return {get score(){return score;},getHud:()=>({left:"W / S OR ↑ / ↓ · FIRST TO 7",right:"<strong>You:</strong> "+score+" · <strong>CPU:</strong> "+opponent}),move(x,y){playerY=clamp(y-paddleH/2,0,H-paddleH);},update,draw,key(e){const k=e.key.toLowerCase();if(k==="arrowup"||k==="w")playerY=clamp(playerY-34,0,H-paddleH);if(k==="arrowdown"||k==="s")playerY=clamp(playerY+34,0,H-paddleH);if(k==="p")paused=!paused;},onDestroy(){paused=true;}};
}
