import { clear, fillText } from "../shared/canvas-kit.js";
const SHAPES=[[[1,1,1,1]],[[1,0,0],[1,1,1]],[[0,0,1],[1,1,1]],[[1,1],[1,1]],[[0,1,1],[1,1,0]],[[0,1,0],[1,1,1]],[[1,1,0],[0,1,1]]];
const COLORS=["#4ed7cb","#599cff","#ffab5e","#f0d35e","#78d38c","#b889f7","#f27e9a"];
export function createTetris({ctx,W=640,H=420,beep=()=>{},endGame=()=>{}}={}){
 const C=10,R=18,cell=20,ox=(W-C*cell)/2,oy=(H-R*cell)/2+8;let board,piece,next,score,lines,level,dropTimer,ended;
 function spawn(){const i=Math.floor(Math.random()*SHAPES.length),m=SHAPES[i].map(r=>r.slice());piece={m,x:Math.floor((C-m[0].length)/2),y:0,color:i};if(collide(piece.x,piece.y,m)){ended=true;endGame("Stack reached the top!");}}
 function reset(){board=Array.from({length:R},()=>Array(C).fill(-1));score=0;lines=0;level=1;dropTimer=0;ended=false;spawn();next=Math.floor(Math.random()*7);}
 function collide(x,y,m){for(let r=0;r<m.length;r++)for(let c=0;c<m[r].length;c++)if(m[r][c]&&(x+c<0||x+c>=C||y+r>=R||(y+r>=0&&board[y+r][x+c]>=0)))return true;return false;}
 function lock(){piece.m.forEach((row,y)=>row.forEach((v,x)=>{if(v&&piece.y+y>=0)board[piece.y+y][piece.x+x]=piece.color;}));let cleared=0;for(let y=R-1;y>=0;y--)if(board[y].every(v=>v>=0)){board.splice(y,1);board.unshift(Array(C).fill(-1));cleared++;y++;}if(cleared){lines+=cleared;score+=[0,100,300,500,800][cleared]*level;level=1+Math.floor(lines/10);beep(650+cleared*100,.08,"triangle",.04);}spawn();}
 function rotate(m){return m[0].map((_,i)=>m.map(row=>row[i]).reverse());}
 function move(dx,dy){if(!collide(piece.x+dx,piece.y+dy,piece.m)){piece.x+=dx;piece.y+=dy;return true;}if(dy>0)lock();return false;}
 function drop(){while(move(0,1))score+=1;lock();}
 function update(dt){if(ended)return;dropTimer+=dt;const interval=Math.max(85,760-(level-1)*58);if(dropTimer>=interval){dropTimer=0;move(0,1);}}
 function draw(){clear(ctx,W,H,"#101a2b");ctx.fillStyle="#192940";ctx.fillRect(ox-6,oy-6,C*cell+12,R*cell+12);for(let y=0;y<R;y++)for(let x=0;x<C;x++){ctx.fillStyle=board[y][x]<0?"#22354c":COLORS[board[y][x]];ctx.fillRect(ox+x*cell+1,oy+y*cell+1,cell-2,cell-2);}piece.m.forEach((row,y)=>row.forEach((v,x)=>{if(v){ctx.fillStyle=COLORS[piece.color];ctx.fillRect(ox+(piece.x+x)*cell+1,oy+(piece.y+y)*cell+1,cell-2,cell-2);}}));fillText(ctx,"TETRIS",W/2,24,14,"#dcecff");fillText(ctx,"SCORE "+score,W/2,48,10,"#b9cde3");fillText(ctx,"LEVEL "+level,W/2,66,10,"#b9cde3");}
 reset();return {get score(){return score;},getHud:()=>({left:"← → MOVE · ↑ ROTATE · ↓ SOFT DROP · SPACE HARD DROP",right:"<strong>Score:</strong> "+score+" · <strong>Lines:</strong> "+lines+" · <strong>Level:</strong> "+level}),key(e){if(e.key==="ArrowLeft"||e.key.toLowerCase()==="a")move(-1,0);if(e.key==="ArrowRight"||e.key.toLowerCase()==="d")move(1,0);if(e.key==="ArrowDown"||e.key.toLowerCase()==="s")move(0,1);if(e.key==="ArrowUp"||e.key.toLowerCase()==="w"){const m=rotate(piece.m);if(!collide(piece.x,piece.y,m))piece.m=m;}if(e.key===" ")drop();},update,draw};
}
