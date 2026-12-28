import { clear, fillText, circle, clamp } from "../shared/canvas-kit.js";
export function createConnect4({ctx,W=640,H=420,beep=()=>{},endGame=()=>{}}={}){
 const C=7,R=6,cell=48,ox=(W-C*cell)/2,oy=(H-R*cell)/2+15;let board,turn,ended,score,thinking;
 function reset(){board=Array.from({length:R},()=>Array(C).fill(0));turn=1;ended=false;score=0;thinking=false;}
 function landing(col){for(let y=R-1;y>=0;y--)if(!board[y][col])return y;return -1;}
 function wins(x,y,p){const dirs=[[1,0],[0,1],[1,1],[1,-1]];return dirs.some(([dx,dy])=>{let n=1;for(const sign of [-1,1]){let cx=x+dx*sign,cy=y+dy*sign;while(board[cy]?.[cx]===p){n++;cx+=dx*sign;cy+=dy*sign;}}return n>=4;});}
 function drop(col,p=1){if(ended)return false;const y=landing(col);if(y<0)return false;board[y][col]=p;beep(p===1?490:280,.04,"triangle",.02);if(wins(col,y,p)){ended=true;score=p===1?100:0;endGame(p===1?"Four in a row!":"CPU wins!");return true;}if(board.every(row=>row.every(Boolean))){ended=true;score=25;endGame("Board full!");return true;}return true;}
 function chooseCpu(){for(const p of [2,1])for(let x=0;x<C;x++){const y=landing(x);if(y<0)continue;board[y][x]=p;const win=wins(x,y,p);board[y][x]=0;if(win)return x;}const order=[3,2,4,1,5,0,6];return order.find(x=>landing(x)>=0);}
 function play(col){if(ended||turn!==1||col<0||col>=C)return;if(!drop(col,1))return;if(!ended){turn=2;thinking=true;setTimeout(()=>{if(ended)return;const c=chooseCpu();if(c!==undefined)drop(c,2);turn=1;thinking=false;},260);}}
 function draw(){clear(ctx,W,H,"#12223b");fillText(ctx,"CONNECT FOUR",W/2,25,16,"#edf4ff");ctx.fillStyle="#315d9b";ctx.beginPath();ctx.roundRect(ox-8,oy-8,C*cell+16,R*cell+16,16);ctx.fill();for(let y=0;y<R;y++)for(let x=0;x<C;x++){circle(ctx,ox+x*cell+cell/2,oy+y*cell+cell/2,18,board[y][x]===1?"#ff5d6c":board[y][x]===2?"#ffd45d":"#14223a");}fillText(ctx,thinking?"CPU THINKING…":ended?"ROUND OVER":"YOUR TURN · RED",W/2,H-19,11,"#d4e2f8");}
 reset();return {get score(){return score;},getHud:()=>({left:"TAP A COLUMN · CONNECT FOUR",right:"<strong>Turn:</strong> "+(turn===1?"You":"CPU")}),pointer(x){play(Math.floor((x-ox)/cell));},key(e){if(e.key.startsWith("Arrow"))play(clamp(3+(e.key==="ArrowLeft"?-1:e.key==="ArrowRight"?1:0),0,6));},update(){},draw};
}
