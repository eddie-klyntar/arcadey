import { clear, fillText, circle } from "../shared/canvas-kit.js";
const COLORS=["#ff5e83","#f4d45e","#60d9b1","#64a9f4"];
export function createColorSwitch({ctx,W=640,H=420,beep=()=>{},endGame=()=>{}}={}){
 let ball,vy,score,phase,gates,ended,jumpPulse,time;
 function reset(){ball={x:W/2,y:H-80,r:9,color:0};vy=-210;score=0;phase=0;gates=[{y:H-230,r:55,rot:0},{y:H-430,r:55,rot:1.1},{y:H-630,r:55,rot:2.2}];ended=false;jumpPulse=0;time=0;}
 function hop(){if(ended)return;vy=-300;beep(540,.035,"triangle",.02);}
 function update(dt){if(ended)return;const s=dt/1000;time+=dt;if(jumpPulse>0){jumpPulse-=dt;hop();}vy+=670*s;ball.y+=vy*s;gates.forEach(g=>{g.rot+=.9*s;if(ball.y<g.y+g.r&&ball.y>g.y-g.r){const angle=(Math.atan2(ball.y-g.y,ball.x-W/2)-g.rot+Math.PI*2)%(Math.PI*2);const seg=Math.floor(angle/(Math.PI/2));const color=seg%4;if(color!==ball.color){ended=true;endGame("Wrong colour!");return;}if(!g.passed&&vy>0){g.passed=true;score+=1;ball.color=(ball.color+1+Math.floor(Math.random()*3))%4;beep(850,.05,"sine",.03);}}});gates=gates.filter(g=>g.y>-120);if(gates.length<3){const last=Math.min(...gates.map(g=>g.y));gates.push({y:last-200,r:55,rot:Math.random()*6.28,passed:false});}if(ball.y>H-15||ball.y<10){ended=true;endGame("Out of bounds!");}}
 function draw(){clear(ctx,W,H,"#171a34");gates.forEach(g=>{ctx.save();ctx.translate(W/2,g.y);ctx.rotate(g.rot);for(let i=0;i<4;i++){ctx.strokeStyle=COLORS[i];ctx.lineWidth=14;ctx.beginPath();ctx.arc(0,0,g.r,i*Math.PI/2+.04,(i+1)*Math.PI/2-.04);ctx.stroke();}ctx.restore();});circle(ctx,ball.x,ball.y,ball.r,COLORS[ball.color],"#fff",2);fillText(ctx,"COLOR GATE",W/2,24,14,"#edf0ff");fillText(ctx,"SCORE "+score,W/2,46,11,"#cbd4f1");}
 reset();return {get score(){return score;},getHud:()=>({left:"TAP / SPACE TO HOP THROUGH YOUR MATCHING COLOUR",right:"<strong>Score:</strong> "+score+" · <strong>Colour:</strong> "+(ball.color+1)}),key(e){if(e.key===" "||e.key==="ArrowUp")hop();},pointer(){hop();},update,draw};
}
