const form=document.querySelector('form'),fields=document.querySelector('#fields'),thanks=document.querySelector('#thanks'),add=document.querySelector('#add'),guests=[...form.querySelectorAll('.person')],errorBox=form.querySelector('[role=alert]'),send=form.querySelector('.send');
function toggle(two){
 guests[1].hidden=guests[1].disabled=!two;
 add.textContent=two?'Ответить только за себя':'+ Ответить за второго гостя';
}
add.onclick=()=>toggle(guests[1].hidden);
for(const guest of guests){
 const drinks=guest.querySelector('.drinks'),boxes=[...drinks.querySelectorAll('input')];
 guest.onchange=({target:t})=>{
 if(t.type==='radio')drinks.hidden=t.value==='Не смогу';
 if(t.type==='checkbox'&&t.checked)boxes.forEach(box=>{if((box===boxes[5])!==(t===boxes[5]))box.checked=false});
 };
}
form.onreset=()=>{toggle(false);for(const guest of guests)guest.querySelector('.drinks').hidden=false;thanks.hidden=true;fields.hidden=false};
form.onsubmit=async e=>{
 e.preventDefault();if(send.disabled)return;
 const key=(window.WEB3FORMS_KEY||'').trim();
 errorBox.hidden=false;
 if(!key||key.includes('ВСТАВЬТЕ')){errorBox.textContent='Анкета пока не подключена. Напишите Ане или Артёму в Telegram ниже.';return}
 const message=guests.filter(g=>!g.hidden).map(g=>{
 const reply=g.querySelector('input[type=radio]:checked').value;
 const drinks=[...g.querySelectorAll('input[type=checkbox]:checked')].map(i=>i.value);
 return g.querySelector('input').value.trim()+' — '+reply+(reply==='Не смогу'?'':'\nНапитки: '+(drinks.join(', ')||'не указаны'));
 }).join('\n\n')+'\n\nПожелания: '+(form.elements.wishes.value.trim()||'нет');
 fields.inert=true;send.disabled=true;send.textContent='Отправляем…';errorBox.hidden=true;
 const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),20000);
 try{
 const res=await fetch('https://api.web3forms.com/submit',{method:'POST',headers:{'Content-Type':'application/json',Accept:'application/json'},body:JSON.stringify({access_key:key,subject:'Аня и Артём · Анкета гостей 24 апреля',message}),signal:controller.signal});
 if(!res.ok||(await res.json()).success!==true)throw Error();
 fields.hidden=true;thanks.hidden=false;thanks.focus();thanks.scrollIntoView({block:'center'});
 }catch{errorBox.hidden=false;errorBox.textContent='Не удалось подтвердить отправку. Попробуйте ещё раз или напишите нам в Telegram.'}
 finally{clearTimeout(timer);fields.inert=false;send.disabled=false;send.textContent='Отправить ответ'}
};
let mode=0;
function adapt(){
 const width=document.documentElement.clientWidth;
 const wide=mode===2||(!mode&&width>=760);
 document.body.classList.toggle('desktop',wide);
 document.querySelector('main').style.zoom=wide?Math.min(1,width/960):Math.min(mode?1:1.25,width/390);
 document.querySelectorAll('aside button').forEach((el,i)=>el.style.background=i===mode?'#526e60':'transparent');
}
function setMode(n){mode=n;adapt();window.scrollTo(0,0)}
window.addEventListener('resize',adapt);adapt();
