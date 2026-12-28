import { clear, roundedRect, circle, fillText, randomInt } from "../shared/canvas-kit.js";

export function createSnake({ctx,W=640,H=420,runtime,beep=()=>{},endGame=()=>{}}={}) {
  const cols=20, rows=13, cell=30, ox=(W-cols*cell)/2, oy=(H-rows*cell)/2;
  const input=runtime && runtime.input;
  let body, direction, pending, food, timer, score, speed, paused, ended;
  function reset(){
    body=[{x:9,y:6},{x:8,y:6},{x:7,y:6}];
    direction={x:1,y:0}; pending={x:1,y:0}; timer=0; score=0; speed=112; paused=false; ended=false; food=null; spawnFood();
  }
  function spawnFood(){
    const free=[];
    for(let y=0;y<rows;y++)for(let x=0;x<cols;x++)if(!body.some(p=>p.x===x&&p.y===y))free.push({x,y});
    food=free.length?free[randomInt(0,free.length-1)]:null;
    if(!food){ended=true;endGame("Board cleared!");}
  }
  function turn(x,y){if(x!==-direction.x||y!==-direction.y)pending={x,y};}
  function step(){
    direction=pending;
    const head={x:body[0].x+direction.x,y:body[0].y+direction.y};
    if(head.x<0||head.y<0||head.x>=cols||head.y>=rows||body.slice(0,-1).some(p=>p.x===head.x&&p.y===head.y)){
      ended=true;endGame("Snake collided!");return;
    }
    body.unshift(head);
    if(food&&head.x===food.x&&head.y===food.y){score+=10;speed=Math.max(58,speed-2.5);beep(760,.06,"triangle",.04);spawnFood();}
    else body.pop();
  }
  function update(dt){
    if(ended||paused)return;
    let x=0,y=0;
    if(input){x=input.axis("arrowleft","arrowright")||input.axis("a","d");y=input.axis("arrowup","arrowdown")||input.axis("w","s");}
    if(x)turn(x,0);if(y)turn(0,y);
    timer+=dt;
    while(timer>=speed&&!ended){timer-=speed;step();}
  }
  function draw(){
    clear(ctx,W,H,"#071a1b");
    ctx.fillStyle="#0e2928";ctx.fillRect(ox-9,oy-9,cols*cell+18,rows*cell+18);
    for(let y=0;y<rows;y++)for(let x=0;x<cols;x++){ctx.fillStyle=(x+y)%2?"#102f2c":"#123631";ctx.fillRect(ox+x*cell,oy+y*cell,cell-1,cell-1);}
    if(food){circle(ctx,ox+food.x*cell+cell/2,oy+food.y*cell+cell/2,cell*.29,"#ffbd62","#fff0c7",2);circle(ctx,ox+food.x*cell+cell*.43,oy+food.y*cell+cell*.4,3,"#fff7dc");}
    body.forEach((p,i)=>{const x=ox+p.x*cell+2,y=oy+p.y*cell+2;roundedRect(ctx,x,y,cell-4,cell-4, i?8:11);ctx.fillStyle=i?"#43c9a9":"#c7ff6b";ctx.fill();if(!i){circle(ctx,x+10,y+10,2.6,"#143b32");circle(ctx,x+19,y+10,2.6,"#143b32");}});
    fillText(ctx,"SCORE  "+score,W/2,22,13,"#c4f8da");
    if(paused)fillText(ctx,"PAUSED",W/2,H/2,30,"#fff");
  }
  reset();
  return {get score(){return score;},getHud:()=>({left:"ARROWS / WASD · AVOID YOUR TAIL",right:"<strong>Score:</strong> "+score}),key(e){const k=e.key.toLowerCase();if(k==="arrowup"||k==="w")turn(0,-1);if(k==="arrowdown"||k==="s")turn(0,1);if(k==="arrowleft"||k==="a")turn(-1,0);if(k==="arrowright"||k==="d")turn(1,0);if(k==="p")paused=!paused;},update,draw,onDestroy(){paused=true;}};
}
