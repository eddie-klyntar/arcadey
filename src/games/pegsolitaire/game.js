import { clear, fillText, circle } from "../shared/canvas-kit.js";
export function createPegSolitaire({ctx,W=640,H=420,beep=()=>{},endGame=()=>{}}={}){
 const N=7,cell=47,ox=(W-N*cell)/2,oy=(H-N*cell)/2+12;let board,selected,remaining,score,ended;
 function valid(x,y){return (x>=2&&x<=4)||(y>=2&&y<=4);}
 function reset(){board=Array.from({length:N},(_,y)=>Array.from({length:N},(_,x)=>valid(x,y)?1:-1));board[3][3]=0;selected=null;remaining=32;score=0;ended=false;}
 function move(x,y){if(ended||!valid(x,y))return;if(selected===null){if(board[y][x]===1)selected={x,y};return;}const dx=x-selected.x,dy=y-selected.y;if(Math.abs(dx)+Math.abs(dy)===2&&board[y][x]===0){const mx=selected.x+dx/2,my=selected.y+dy/2;if(board[my][mx]===1){board[y][x]=1;board[my][mx]=0;board[selected.y][selected.x]=0;remaining--;score+=10;beep(510,.04,"triangle",.022);selected=null;if(remaining===1){ended=true;score+=250;endGame("One peg remains!");}return;}}selected=board[y][x]===1?{x,y}:null;}
 function draw(){clear(ctx,W,H,"#203249");fillText(ctx,"PEG SOLITAIRE",W/2,22,16,"#e9f4ff");for(let y=0;y<N;y++)for(let x=0;x<N;x++)if(valid(x,y)){const px=ox+x*cell+cell/2,py=oy+y*cell+cell/2;ctx.fillStyle="#647f9e";ctx.fillRect(ox+x*cell,oy+y*cell,cell,cell);if(board[y][x]===1)circle(ctx,px,py,17,selected&&selected.x===x&&selected.y===y?"#ffe08a":"#87c3dc","#e1f4ff",2);else circle(ctx,px,py,5,"#26374d");}fillText(ctx,"PEGS "+remaining,W/2,H-16,11,"#d4e5f4");}
 reset();return {get score(){return score;},getHud:()=>({left:"SELECT A PEG · JUMP OVER ANOTHER INTO AN EMPTY HOLE",right:"<strong>Pegs:</strong> "+remaining+" · <strong>Score:</strong> "+score}),pointer(x,y){const cx=Math.floor((x-ox)/cell),cy=Math.floor((y-oy)/cell);move(cx,cy);},update(){},draw};
}
