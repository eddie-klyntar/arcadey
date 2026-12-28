import { clear, fillText, roundedRect, clamp } from "../shared/canvas-kit.js";
const PUZZLE=[
[5,3,0,0,7,0,0,0,0],[6,0,0,1,9,5,0,0,0],[0,9,8,0,0,0,0,6,0],
[8,0,0,0,6,0,0,0,3],[4,0,0,8,0,3,0,0,1],[7,0,0,0,2,0,0,0,6],
[0,6,0,0,0,0,2,8,0],[0,0,0,4,1,9,0,0,5],[0,0,0,0,8,0,0,7,9]
];
export function createSudoku({ctx,W=640,H=420,beep=()=>{},endGame=()=>{}}={}){
 const cell=39,ox=(W-9*cell)/2,oy=(H-9*cell)/2+8;let board,selected,errors,score,ended;
 function reset(){board=PUZZLE.map(r=>r.slice());selected={x:0,y:0};errors=0;score=0;ended=false;}
 function valid(x,y,n){for(let i=0;i<9;i++)if((i!==x&&board[y][i]===n)||(i!==y&&board[i][x]===n))return false;const bx=Math.floor(x/3)*3,by=Math.floor(y/3)*3;for(let cy=by;cy<by+3;cy++)for(let cx=bx;cx<bx+3;cx++)if((cx!==x||cy!==y)&&board[cy][cx]===n)return false;return true;}
 function set(n){if(ended||PUZZLE[selected.y][selected.x])return;if(n===0){board[selected.y][selected.x]=0;return;}if(!valid(selected.x,selected.y,n)){errors++;beep(180,.07,"sawtooth",.02);return;}board[selected.y][selected.x]=n;score+=5;beep(620,.03,"sine",.018);if(board.flat().every(Boolean)){ended=true;score+=250;endGame("Sudoku solved!");}}
 function draw(){clear(ctx,W,H,"#e8edf5");ctx.fillStyle="#273950";fillText(ctx,"SUDOKU",W/2,24,16,"#26384f");for(let y=0;y<9;y++)for(let x=0;x<9;x++){const px=ox+x*cell,py=oy+y*cell;if(selected.x===x&&selected.y===y)ctx.fillStyle="#d3e6ff";else if(Math.floor(x/3)%2===Math.floor(y/3)%2)ctx.fillStyle="#f8fbff";else ctx.fillStyle="#e3eaf3";ctx.fillRect(px,py,cell,cell);const v=board[y][x];if(v)fillText(ctx,v,px+cell/2,py+cell/2,17,PUZZLE[y][x]?"#40546c":"#2675b8");}for(let i=0;i<=9;i++){ctx.strokeStyle=i%3===0?"#344b67":"#9aaabc";ctx.lineWidth=i%3===0?2.5:0.8;ctx.beginPath();ctx.moveTo(ox+i*cell,oy);ctx.lineTo(ox+i*cell,oy+9*cell);ctx.moveTo(ox,oy+i*cell);ctx.lineTo(ox+9*cell,oy+i*cell);ctx.stroke();}fillText(ctx,"ERRORS "+errors,W/2,H-16,10,"#596d85");}
 reset();return {get score(){return score;},getHud:()=>({left:"SELECT A CELL · ENTER A VALID DIGIT",right:"<strong>Score:</strong> "+score+" · <strong>Errors:</strong> "+errors}),key(e){if(e.key.startsWith("Arrow")){selected.x=clamp(selected.x+(e.key==="ArrowLeft"?-1:e.key==="ArrowRight"?1:0),0,8);selected.y=clamp(selected.y+(e.key==="ArrowUp"?-1:e.key==="ArrowDown"?1:0),0,8);}else if(/^[1-9]$/.test(e.key))set(Number(e.key));else if(e.key==="Backspace"||e.key==="Delete")set(0);},pointer(x,y){const gx=Math.floor((x-ox)/cell),gy=Math.floor((y-oy)/cell);if(gx>=0&&gx<9&&gy>=0&&gy<9)selected={x:gx,y:gy};},update(){},draw};
}
