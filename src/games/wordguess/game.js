import { clear, fillText, roundedRect } from "../shared/canvas-kit.js";
const WORDS=["PLANET","GARDEN","PUZZLE","ARCADE","ORANGE","CASTLE","ROCKET","JUNGLE","GUITAR","POCKET"];
export function createWordGuess({ctx,W=640,H=420,beep=()=>{},endGame=()=>{}}={}){
 let word,guess,used,tries,score,ended,won;
 function reset(){word=WORDS[Math.floor(Math.random()*WORDS.length)];guess="";used=[];tries=0;score=0;ended=false;won=false;}
 function submit(){if(ended||guess.length!==word.length)return;tries++;if(guess===word){won=true;ended=true;score=100+(6-tries)*20;endGame("Word found!");}else{for(const c of guess)used.push(c);if(tries>=6){ended=true;score=0;endGame("The word was "+word);}}guess="";}
 function key(e){const k=e.key.toUpperCase();if(k==="ENTER"){submit();return;}if(k==="BACKSPACE"){guess=guess.slice(0,-1);return;}if(/^[A-Z]$/.test(k)&&guess.length<word.length)guess+=k;}
 function draw(){clear(ctx,W,H,"#162038");fillText(ctx,"WORD GUESS",W/2,28,18,"#f2f5ff");fillText(ctx,"FIND THE "+word.length+"-LETTER WORD",W/2,53,10,"#b9c9e3");const size=47,gap=8,ox=(W-word.length*(size+gap)+gap)/2,oy=124;for(let i=0;i<word.length;i++){roundedRect(ctx,ox+i*(size+gap),oy,size,size,8);ctx.fillStyle=guess[i]?"#526e9e":"#293b5a";ctx.fill();fillText(ctx,guess[i]||"",ox+i*(size+gap)+size/2,oy+size/2,22,"#fff");}fillText(ctx,"GUESSES "+tries+" / 6",W/2,oy+92,12,"#c7d7ee");const alphabet="ABCDEFGHIJKLMNOPQRSTUVWXYZ";alphabet.split("").forEach((c,i)=>{const row=Math.floor(i/9),col=i%9,x=90+col*52,y=280+row*30;roundedRect(ctx,x,y,42,24,5);ctx.fillStyle=used.includes(c)?"#39445a":"#6683ad";ctx.fill();fillText(ctx,c,x+21,y+12,11,"#fff");});fillText(ctx,"TYPE LETTERS · ENTER TO SUBMIT",W/2,H-16,10,"#d0ddf0");}
 reset();return {get score(){return score;},getHud:()=>({left:"TYPE A WORD · ENTER TO SUBMIT",right:"<strong>Attempts:</strong> "+tries+" / 6"}),key,update(){},draw};
}
