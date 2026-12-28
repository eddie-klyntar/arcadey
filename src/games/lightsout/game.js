import { clear, fillText, roundedRect } from "../shared/canvas-kit.js";
export function createLightsOut({ctx,W=640,H=420,beep=()=>{},endGame=()=>{}}={}){
 const N=5,cell=60,gap=8,ox=(W-N*cell-(N-1)*gap)/2,oy=(H-N*cell-(N-1)*gap)/2+20;let grid,moves,score,ended;
 function toggle(x,y){for(const [dx,dy] of [[0,0],[1,0],[-1,0],[0,1],[0,-1]])if(grid[y+dy]?.[x+dx]!==undefined)grid[y+dy][x+dx]^=1;}
 function reset(){grid=Array.from({length:N},()=>Array(N).fill(0));for(let i=0;i<16;i++)toggle(Math.floor(Math.random()*N),Math.floor(Math.random()*N));moves=0;score=0;ended=false;}
 function play(x,y){if(ended||x<0||y<0||x>=N||y>=N)return;toggle(x,y);moves++;score+=5;beep(460,.03,"sine",.018);if(grid.flat().every(v=>v===0)){ended=true;score+=250;endGame("All lights out!");}}
 function draw(){clear(ctx,W,H,"#142238");fillText(ctx,"LIGHTS OUT",W/2,25,17,"#e9f1ff");for(let y=0;y<N;y++)for(let x=0;x<N;x++){const px=ox+x*(cell+gap),py=oy+y*(cell+gap);roundedRect(ctx,px,py,cell,cell,10);ctx.fillStyle=grid[y][x]?"#ffdc7b":"#344a65";ctx.fill();if(grid[y][x]){ctx.shadowColor="#ffdc7b";ctx.shadowBlur=12;ctx.fillStyle="#fff3bd";ctx.beginPath();ctx.arc(px+cell/2,py+cell/2,9,0,6.28);ctx.fill();ctx.shadowBlur=0;}}fillText(ctx,"MOVES "+moves,W/2,H-20,11,"#cbd8ea");}
 reset();return {get score(){return score;},getHud:()=>({left:"TAP A LIGHT · IT TOGGLES IT AND ITS NEIGHBOURS",right:"<strong>Moves:</strong> "+moves+" · <strong>Score:</strong> "+score}),pointer(x,y){play(Math.floor((x-ox)/(cell+gap)),Math.floor((y-oy)/(cell+gap)));},update(){},draw};
}
