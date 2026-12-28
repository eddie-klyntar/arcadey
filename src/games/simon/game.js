import { clear, fillText, roundedRect } from "../shared/canvas-kit.js";
export function createSimon({ctx,W=640,H=420,beep=()=>{},endGame=()=>{}}={}){
 const colors=["#ec5c68","#55cda2","#5b9de8","#edc75c"],names=["1","2","3","4"],pads=[{x:0,y:0},{x:1,y:0},{x:0,y:1},{x:1,y:1}],size=126,gap=12,ox=(W-size*2-gap)/2,oy=(H-size*2-gap)/2+20;
 let sequence,index,showIndex,showTimer,phase,score,level,ended,flash;
 function reset(){sequence=[];index=0;showIndex=0;showTimer=0;phase="start";score=0;level=0;ended=false;flash=-1;nextRound();}
 function nextRound(){sequence.push(Math.floor(Math.random()*4));index=0;showIndex=0;showTimer=380;phase="show";level=sequence.length;}
 function inputPad(n){if(phase!=="input"||ended)return;flash=n;beep([410,520,620,760][n],.12,"sine",.035);if(sequence[index]!==n){ended=true;endGame("Wrong sequence!");return;}index++;score+=10;if(index===sequence.length){score+=sequence.length*5;phase="between";showTimer=560;}}
 function update(dt){if(phase==="show"){showTimer-=dt;if(showTimer<=0){showIndex++;if(showIndex>=sequence.length){phase="input";flash=-1;}else showTimer=430;}}else if(phase==="between"){showTimer-=dt;if(showTimer<=0)nextRound();}if(flash>=0&&phase==="input")flash=-1;}
 function draw(){clear(ctx,W,H,"#152035");fillText(ctx,"SIMON SAYS",W/2,28,16,"#edf5ff");fillText(ctx,"ROUND "+level+" · INPUT "+Math.min(index+1,level)+"/"+level,W/2,51,10,"#b7c8df");pads.forEach((p,i)=>{const x=ox+p.x*(size+gap),y=oy+p.y*(size+gap);roundedRect(ctx,x,y,size,size,18);ctx.fillStyle=colors[i];ctx.globalAlpha=(phase==="show"&&sequence[showIndex]===i&&showTimer>210)||(phase==="input"&&flash===i)?1:.48;ctx.fill();ctx.globalAlpha=1;});fillText(ctx,phase==="show"?"WATCH THE PATTERN":phase==="input"?"REPEAT THE PATTERN":"GET READY",W/2,H-22,11,"#d9e6fa");}
 reset();return {get score(){return score;},getHud:()=>({left:"WATCH · THEN TAP 1–4 IN ORDER",right:"<strong>Round:</strong> "+level+" · <strong>Score:</strong> "+score}),key(e){const n=Number(e.key)-1;if(n>=0&&n<4)inputPad(n);},pointer(x,y){const cx=x< W/2?0:1,cy=y< H/2?0:1;inputPad(cy*2+cx);},update,draw};
}
