import { clear, fillText, roundedRect } from "../shared/canvas-kit.js";
const FACES=["●","◆","▲","★","✦","♥","♣","♠","☯","☀","☾","花"];
export function createMahjongPairs({ctx,W=640,H=420,beep=()=>{},endGame=()=>{}}={}){
 let tiles,selected,score,moves,ended,remaining;
 function reset(){const faces=[];for(let i=0;i<24;i++)faces.push(FACES[i%FACES.length],FACES[i%FACES.length]);tiles=faces.sort(()=>Math.random()-.5).map((face,i)=>({id:i,face,x:i%8,y:Math.floor(i/8),open:true,removed:false}));selected=null;score=0;moves=0;ended=false;remaining=48;}
 function free(t){const row=tiles.filter(a=>a.y===t.y&&!a.removed);const left=row.some(a=>a.x===t.x-1),right=row.some(a=>a.x===t.x+1);return !(left&&right);}
 function choose(x,y){const t=tiles.find(a=>a.x===x&&a.y===y&&!a.removed);if(!t||!free(t))return;if(!selected){selected=t;return;}if(selected.id===t.id){selected=null;return;}moves++;if(selected.face===t.face){selected.removed=t.removed=true;remaining-=2;score+=80;beep(670,.06,"triangle",.026);if(remaining===0){ended=true;score+=300;endGame("All pairs cleared!");}}else beep(190,.06,"sawtooth",.015);selected=null;}
 function draw(){clear(ctx,W,H,"#1c2640");fillText(ctx,"MAHJONG PAIRS",W/2,22,15,"#e9f1ff");tiles.forEach(t=>{if(t.removed)return;const x=78+t.x*61,y=78+t.y*75;roundedRect(ctx,x,y,54,66,7);ctx.fillStyle=selected&&selected.id===t.id?"#ffe7a2":free(t)?"#f2e9d6":"#9c9c9d";ctx.fill();ctx.strokeStyle="#b2aa97";ctx.stroke();fillText(ctx,t.face,x+27,y+34,25,t.face==="♥"||t.face==="♦"?"#d95861":"#37475b");});fillText(ctx,"PAIRS LEFT "+remaining/2+" · MOVES "+moves,W/2,H-17,11,"#d5e0f3");}
 reset();return {get score(){return score;},getHud:()=>({left:"MATCH TWO IDENTICAL FREE TILES",right:"<strong>Pairs left:</strong> "+remaining/2+" · <strong>Moves:</strong> "+moves}),pointer(x,y){const tx=Math.floor((x-78)/61),ty=Math.floor((y-78)/75);if(tx>=0&&tx<8&&ty>=0&&ty<6)choose(tx,ty);},update(){},draw};
}
