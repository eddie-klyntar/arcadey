import { clear, fillText, roundedRect } from "../shared/canvas-kit.js";
export function createMemory({ctx,W=640,H=420,beep=()=>{},endGame=()=>{}}={}){
 const N=4,cell=72,gap=10,ox=(W-N*cell-(N-1)*gap)/2,oy=(H-N*cell-(N-1)*gap)/2+18,icons=["◆","●","▲","★","✦","♥","⬟","✚"];
 let cards,opened,matches,turns,lock,score,ended,hideTimer;
 function reset(){const deck=[...icons,...icons].sort(()=>Math.random()-.5);cards=deck.map((v,i)=>({v,open:false,done:false,id:i}));opened=[];matches=0;turns=0;lock=false;score=0;ended=false;hideTimer=0;}
 function choose(i){if(ended||lock||cards[i].open||cards[i].done)return;cards[i].open=true;opened.push(i);beep(430,.035,"sine",.02);if(opened.length===2){turns++;const [a,b]=opened;if(cards[a].v===cards[b].v){cards[a].done=cards[b].done=true;matches++;score+=100;opened=[];beep(790,.08,"triangle",.03);if(matches===8){ended=true;score+=Math.max(0,500-turns*12);endGame("All pairs found!");}}else{lock=true;hideTimer=700;}}}
 function update(dt){if(lock){hideTimer-=dt;if(hideTimer<=0){opened.forEach(i=>cards[i].open=false);opened=[];lock=false;}}}
 function draw(){clear(ctx,W,H,"#201b37");fillText(ctx,"MEMORY MATCH",W/2,28,17,"#f7edff");fillText(ctx,"PAIRS "+matches+" / 8     MOVES "+turns,W/2,52,10,"#c8b5e8");cards.forEach((c,i)=>{const x=ox+(i%N)*(cell+gap),y=oy+Math.floor(i/N)*(cell+gap);roundedRect(ctx,x,y,cell,cell,10);ctx.fillStyle=c.done?"#337e72":c.open?"#f5d98b":"#5f4d8b";ctx.fill();if(c.open||c.done)fillText(ctx,c.v,x+cell/2,y+cell/2,31,c.done?"#eafff3":"#4d3155");else fillText(ctx,"?",x+cell/2,y+cell/2,25,"#e5dbff");});}
 reset();return {get score(){return score;},getHud:()=>({left:"TAP TWO CARDS · FIND ALL EIGHT PAIRS",right:"<strong>Pairs:</strong> "+matches+" · <strong>Moves:</strong> "+turns}),pointer(x,y){const cx=Math.floor((x-ox)/(cell+gap)),cy=Math.floor((y-oy)/(cell+gap));if(cx>=0&&cx<N&&cy>=0&&cy<N)choose(cy*N+cx);},update,draw};
}
