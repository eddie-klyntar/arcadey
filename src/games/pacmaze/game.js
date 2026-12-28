import { clear, fillText, circle, clamp } from "../shared/canvas-kit.js";

const MAP=[
"################",
"#......##......#",
"#.##.#.##.#.##.#",
"#o##.#....#.##o#",
"#....#.##.#....#",
"####.#.##.#.####",
"#..............#",
"#.##.###..###.##",
"#o...#....#...o#",
"###..#.##.#..###",
"#....#....#....#",
"#.##.######.##.#",
"#..............#",
"################"
];
export function createPacmaze({ctx,W=640,H=420,runtime,beep=()=>{},endGame=()=>{}}={}){
  const cell=27,ox=(W-16*cell)/2,oy=(H-14*cell)/2,input=runtime&&runtime.input;
  let grid,player,ghosts,score,lives,power,moveTimer,ended,dots;
  function reset(){grid=MAP.map(row=>row.split(""));player={x:1,y:1,dir:{x:0,y:0},want:{x:0,y:0}};ghosts=[{x:14,y:1,color:"#ff829b",timer:0},{x:14,y:12,color:"#8edcff",timer:0},{x:1,y:12,color:"#d5a4ff",timer:0}];score=0;lives=3;power=0;moveTimer=0;ended=false;dots=grid.flat().filter(x=>x==="."||x==="o").length;}
  function can(x,y){return y>=0&&y<grid.length&&x>=0&&x<grid[0].length&&grid[y][x]!=="#";}
  function move(entity,dir){if(can(entity.x+dir.x,entity.y+dir.y)){entity.x+=dir.x;entity.y+=dir.y;}}
  function update(dt){if(ended)return;const ax=input?(input.axis("arrowleft","arrowright")||input.axis("a","d")):0,ay=input?(input.axis("arrowup","arrowdown")||input.axis("w","s")):0;if(ax)player.want={x:ax,y:0};if(ay)player.want={x:0,y:ay};moveTimer+=dt;while(moveTimer>=115){moveTimer-=115;if(can(player.x+player.want.x,player.y+player.want.y))player.dir=player.want;move(player,player.dir);const tile=grid[player.y][player.x];if(tile==="."||tile==="o"){grid[player.y][player.x]=" ";score+=tile==="o"?50:10;if(tile==="o")power=4500;dots--;beep(500,.025,"sine",.016);}ghosts.forEach(g=>{g.timer+=1;const dirs=[{x:1,y:0},{x:-1,y:0},{x:0,y:1},{x:0,y:-1}].filter(d=>can(g.x+d.x,g.y+d.y));if(dirs.length){let chosen=dirs[Math.floor(Math.random()*dirs.length)];if(power<=0&&Math.random()<.72)chosen=dirs.reduce((best,d)=>Math.hypot(g.x+d.x-player.x,g.y+d.y-player.y)<Math.hypot(g.x+best.x-player.x,g.y+best.y-player.y)?d:best,dirs[0]);move(g,chosen);}});const caught=ghosts.some(g=>g.x===player.x&&g.y===player.y);if(caught){if(power>0){ghosts.forEach(g=>{if(g.x===player.x&&g.y===player.y){g.x=14;g.y=1;score+=200;}});}else{lives--;player={x:1,y:1,dir:{x:0,y:0},want:{x:0,y:0}};if(lives<=0){ended=true;endGame("Caught in the maze!");}break;}}if(dots<=0){ended=true;endGame("Maze cleared!");break;}}power=Math.max(0,power-dt);}
  function draw(){clear(ctx,W,H,"#070b24");for(let y=0;y<grid.length;y++)for(let x=0;x<grid[y].length;x++){const px=ox+x*cell,py=oy+y*cell;if(grid[y][x]==="#"){ctx.fillStyle="#223f91";ctx.fillRect(px+1,py+1,cell-2,cell-2);ctx.strokeStyle="#5378dc";ctx.strokeRect(px+4,py+4,cell-8,cell-8);}else if(grid[y][x]==="."){circle(ctx,px+cell/2,py+cell/2,2.5,"#ffe9aa");}else if(grid[y][x]==="o"){circle(ctx,px+cell/2,py+cell/2,7,"#fff1a7");}}ghosts.forEach(g=>{ctx.fillStyle=power>0?"#80d9f7":g.color;ctx.beginPath();ctx.arc(ox+g.x*cell+cell/2,oy+g.y*cell+cell/2,10,Math.PI,0);ctx.lineTo(ox+(g.x+1)*cell-3,oy+(g.y+1)*cell-3);ctx.lineTo(ox+g.x*cell+3,oy+(g.y+1)*cell-3);ctx.closePath();ctx.fill();});circle(ctx,ox+player.x*cell+cell/2,oy+player.y*cell+cell/2,10,"#ffdc58");fillText(ctx,"SCORE "+score,W/2,18,12,"#fff");}
  reset();return {get score(){return score;},getHud:()=>({left:"ARROWS / WASD · EAT ALL DOTS",right:"<strong>Score:</strong> "+score+" · <strong>Lives:</strong> "+lives}),key(e){const k=e.key.toLowerCase();if(k==="arrowup"||k==="w")player.want={x:0,y:-1};if(k==="arrowdown"||k==="s")player.want={x:0,y:1};if(k==="arrowleft"||k==="a")player.want={x:-1,y:0};if(k==="arrowright"||k==="d")player.want={x:1,y:0};},update,draw};
}
