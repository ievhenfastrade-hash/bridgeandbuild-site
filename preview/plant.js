// Solar plant diagram: what still reaches the grid when a part fails.
{
const $=s=>document.querySelector(s),pv=$('#pvs'),off=new Set([5,11,18,19,26,33,40,44]);let h='';
for(let r=0;r<6;r++)for(let c=0;c<8;c++)h+=`<path class="pv" d="M${c*50+(5-r)*6+4} ${r*38+8}h42l-6 28h-42z"/>`;pv.innerHTML=h;
const say={ok:['100%','Panels generate, the transformer lifts the voltage, the grid takes the power.'],pv:['83%','Eight blocks are down. The rest keeps generating while they are replaced one by one.'],tr:['0%','All panels are intact, but nothing leaves the site. One machine stops the whole plant.'],sp:['100%','A spare is on site and the substation is modular, so the plant can come back once the unit is swapped.']};
const set=m=>{$('#plant').dataset.s=m;[...pv.children].forEach((e,i)=>e.classList.toggle('off',m==='pv'&&off.has(i)));$('#pct').textContent=say[m][0];$('#say').textContent=say[m][1];document.querySelectorAll('.modes button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.m===m))};
document.querySelectorAll('.modes button').forEach(b=>b.onclick=()=>set(b.dataset.m));set('ok');
}
