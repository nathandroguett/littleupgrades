{
const $=i=>document.getElementById(i),shop=$('shop'),P='#411E61',D='#2D1B4E',O='#FE8A05',Y='#FFC928',M='#79E3CB',C='#FEFBF2';
const U=[
['phone','Phone','24/7 receptionist','Someone’s always there to answer now, day or night.','<path d="M8 40q0-20 16-20t16 20z" fill="#FE8A05"/><circle cx="24" cy="31" r="5" fill="#FEFBF2"/><path d="M3 22q0-13 21-13t21 13H33q0-4-9-4t-9 4z" fill="#411E61"/>'],
['video','Video','Videos','Now people can see what you do from down the street.','<rect x="3" y="8" width="42" height="28" rx="3" fill="#411E61"/><path d="M19 14l14 8-14 8z" fill="#FE8A05"/><path d="M14 42h20" stroke="#411E61" stroke-width="5"/>'],
['song','Song','Music','That’s your tune. Good luck getting it out of your head.','<path d="M17 36V10l22-5v26" fill="none" stroke="#411E61" stroke-width="5"/><circle cx="12" cy="36" r="7" fill="#FE8A05"/><circle cx="34" cy="31" r="7" fill="#FE8A05"/>'],
['promo','Promo','Promotional material','Posters up, specials out. You look open for business.','<path d="M6 8l26-4 5 34-26 4z" fill="#79E3CB"/><path d="M14 8h26v36H14z" fill="#411E61"/><path d="M19 16h16M19 23h10" stroke="#FEFBF2" stroke-width="4"/><circle cx="29" cy="35" r="5" fill="#FE8A05"/>'],
['social','Social','Social media','Word’s getting around, and here come the locals.','<path d="M4 6h40v28H22L12 44V34H4z" fill="#411E61"/><path d="M24 29l-9-9c-4-6 5-11 9-5 4-6 13-1 9 5z" fill="#FE8A05"/>']];
const HINT=matchMedia('(hover:hover) and (pointer:fine)').matches?'Click an upgrade, or drag it onto the building.':'Tap an upgrade to add it.';const on=new Set();let name='';
$('kit').innerHTML=U.map(u=>`<button type="button" data-u="${u[0]}" aria-pressed="false" aria-label="${u[1]}: ${u[2]}"><svg viewBox="0 0 48 48" aria-hidden="true">${u[4]}</svg>${u[1]}</button>`).join('');
$('cks').insertAdjacentHTML('beforeend',U.map(u=>`<label class="ck"><input type="checkbox" id="q-${u[0]}" value="${u[2]}"><span>${u[2]}</span></label>`).join(''));
$('q-video').closest('label').insertAdjacentHTML('afterend','<label class="ck"><input type="checkbox" id="q-makeover" value="Video makeovers"><span>Video makeovers</span></label>');
// drawn parts
$('awn').innerHTML=Array.from({length:10},(_,i)=>`<path ${i%2?'fill="#FEFBF2"':'class="f-awn"'} d="M${244+i*41.2} 420h41.2l0 32a20.6 16 0 0 1-41.2 0z"/>`).join('');
$('bunt').innerHTML=Array.from({length:12},(_,i)=>{const x=252+i*35,t=((x-240)%140)/140,y=290+42*2*t*(1-t);return`<path d="M${x-10} ${y}h20l-10 24z" fill="${[O,M,P][i%3]}"/>`}).join('');
$('notes').innerHTML=[[205,400,-40,0],[215,420,30,1.1],[700,400,40,.5],[690,420,-30,1.7],[210,390,-10,2.3]].map(n=>`<g transform="translate(${n[0]} ${n[1]})"><g class="fl" style="--dx:${n[2]}px;animation-delay:${n[3]}s"><ellipse cx="0" cy="0" rx="11" ry="8"/><path d="M8 0v-40l20 10" fill="none" stroke="${P}" stroke-width="5"/></g></g>`).join('');
$('hearts').innerHTML=[[330,560,-50,0],[540,560,40,.6],[640,540,70,1.3],[420,570,10,1.9],[720,560,20,2.4]].map((n,i)=>`<g transform="translate(${n[0]} ${n[1]})"><g class="fl" style="--dx:${n[2]}px;animation-delay:${n[3]}s"><path d="M0 18L-19-1C-28-15-8-27 0-13 8-27 28-15 19-1z" fill="${i%2?O:P}" stroke="${C}" stroke-width="4"/></g></g>`).join('');
$('qr').innerHTML=['1110111','1010101','1110111','0001000','1110110','1010011','1110101'].map((r,y)=>[...r].map((b,x)=>+b?`<path d="M${217+x*7} ${588+y*7}h7v7h-7z"/>`:'').join('')).join('');
const man=(k,x,y,sk,sh,hr,f,ph,leg=D)=>`<g transform="translate(${x} ${y})"><g class="ppl p-${k}" style="--f:${f}px"><path d="M-13 0v-46h26V0H4v-32h-8V0z" fill="${leg}"/><path d="M-20-44v-32q0-16 20-16t20 16v32z" fill="${sh}"/><path d="M0-92q20 0 20 16v32H8v-48z" fill="#2D1B4E" opacity=".14"/><circle cy="-108" r="18" fill="${sk}"/><path d="${hr}"/><circle cx="${f>0?-9:3}" cy="-107" r="2.5" fill="${D}"/><circle cx="${f>0?0:12}" cy="-107" r="2.5" fill="${D}"/><path d="M${f>0?-9:4}-100q4 5 8 0" fill="none" stroke="${D}" stroke-width="2.5" stroke-linecap="round"/>${ph?`<path d="M14-74l${f>0?-32:14}-14" stroke="${sk}" stroke-width="8" stroke-linecap="round"/><rect x="${f>0?-27:22}" y="-104" width="13" height="23" rx="3" fill="${D}"/>`:''}</g></g>`;
const bun='M-19-108a19 19 0 0 1 38 0q-19-14-38 0zM-8-128a8 8 0 1 1 16 0z',crop='M-19-106a19 20 0 0 1 38 0q-8-12-38 0z',long='M-20-84v-24a20 20 0 0 1 40 0v24h-6v-24q-12-8-28 0v24z';
$('ppl').innerHTML=man('phone',650,648,'#8A5A3C',C,crop,500,0)+man('video',345,650,'#F1C19B',P,long,-500,0,'#6B4C8C')+man('song',500,652,'#C98A5E',M,bun,500,0)+man('promo',142,648,'#5E3B28',O,crop,-400,0)+man('social',415,656,'#8A5A3C',O,bun,-600,1,'#6B4C8C')+man('social',716,654,'#F1C19B',M,crop,500,1)+man('social',578,658,'#C98A5E',Y,long,600,1);
for(const p of $('ppl').querySelectorAll('path[d^="M-19"],path[d^="M-20-84"]'))p.setAttribute('fill','#2D1B4E');
// state
const sky=['#C4BFCE','#C3D1D3','#B2DACF','#9FE0CE','#8BE3CC',M],V={wall:['#A9A2B6',Y,2],wall2:['#938BA3','#F2B114',2],awn:['#877E98',O,1],door:['#6F6684',P,3],glass:['#857D97','#FFF1BE',1],sign:['#6F6684',P,1]};
const small=matchMedia('(max-width:959px)');
function draw(){const n=on.size;for(const u of U){shop.classList.toggle(u[0],on.has(u[0]));document.querySelector(`[data-u=${u[0]}]`).setAttribute('aria-pressed',on.has(u[0]))}
 $('top').style.setProperty('--sky',sky[n]);for(const k in V)shop.style.setProperty('--'+k,V[k][n>=V[k][2]?1:0]);
 $('bld').style.transform=`scale(${.78+n*.044})`;$('sun').style.transform=`translateY(${-n*92}px)`;
 [...$('cl').children].forEach((c,i)=>{c.style.transform=`translateX(${(i?1:-1)*n*130}px)`;c.style.opacity=Math.max(0,1-n*.3)});$('open').textContent=n?'Open':'Closed';$('go').hidden=!n;$('kit').classList.toggle('used',!!n)}
function title(){const t=name||'Your business',s=$('sign');s.textContent=t;s.setAttribute('font-size',Math.min(46,660/Math.max(t.length,1)));$('hi').textContent=t+'.';$('hi').setAttribute('font-size',Math.min(21,340/t.length));$('cap').textContent=name?(name+' is open!').slice(0,32):'Here’s what we do!';$('cap').setAttribute('font-size',name.length>14?10.5:13);for(const e of document.querySelectorAll('.bz'))e.textContent=t}
function set(k,v){if(v===on.has(k))return;v?on.add(k):on.delete(k);$('q-'+k).checked=v;const u=U.find(x=>x[0]===k),n=on.size;
 $('msg').textContent=n===5?`${name||'Your business'} is fully upgraded. Look at that crowd!`:v?u[3]:n?`${u[2]} removed.`:HINT;
 if(k==='song')v?tune():hush();draw();if(n===5&&v)party()}
function party(){if(matchMedia('(prefers-reduced-motion:reduce)').matches)return;const c=$('conf');c.innerHTML=Array.from({length:70},(_,i)=>`<rect class="cf" x="${100+Math.random()*700}" y="${-80-Math.random()*160}" width="13" height="20" fill="${[O,Y,P,C][i%4]}" style="--dx:${Math.random()*160-80}px;--t:${1.8+Math.random()*1.8}s;transform-box:fill-box;transform-origin:center"/>`).join('');setTimeout(()=>c.innerHTML='',4000)}
// original eight-second tune
let ac,bus,tm,song,now='';const hush=()=>{clearTimeout(tm);if(bus){bus.disconnect();bus=null}if(song)song.pause();now='';$('mus').classList.remove('playing');for(const b of document.querySelectorAll('[data-song]')){b.setAttribute('aria-pressed','false');b.setAttribute('aria-label',b.getAttribute('aria-label').replace('Stop','Play'))}};
function tune(){hush();try{ac??=new(window.AudioContext||window.webkitAudioContext)();ac.resume();bus=ac.createGain();bus.gain.value=.22;bus.connect(ac.destination);
 const t0=ac.currentTime+.08,b=60/138,out=bus,nt=(m,at,len,ty,g)=>{const o=ac.createOscillator(),a=ac.createGain(),s=t0+at*b;o.type=ty;o.frequency.value=440*2**((m-69)/12);a.gain.setValueAtTime(0,s);a.gain.linearRampToValueAtTime(g,s+.012);a.gain.exponentialRampToValueAtTime(.001,s+len*b);o.connect(a).connect(out);o.start(s);o.stop(s+len*b+.05)};
 [[67,0,.5],[72,.5,.5],[76,1,1],[74,2,.5],[72,2.5,1],[69,4,.5],[72,4.5,.5],[77,5,1],[76,6,.5],[74,6.5,1],[67,8,.5],[71,8.5,.5],[74,9,.75],[77,10,.5],[76,10.5,.5],[74,11,.75],[72,12,.75],[76,13,.5],[79,13.5,.5],[84,14,2]].forEach(n=>{nt(n[0],n[1],n[2]*1.5,'triangle',.9);nt(n[0]+12,n[1],n[2],'sine',.25)});
 [48,53,55,48].forEach((r,i)=>[0,1,2,3].forEach(q=>{nt(r-(q%2?-7:0),i*4+q,.8,'triangle',.8);[r+12,r+16,r+19].forEach(c=>nt(c,i*4+q+.5,.3,'square',.07))}));
 const buf=ac.createBuffer(1,ac.sampleRate*.12,ac.sampleRate),d=buf.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=(Math.random()*2-1)*(1-i/d.length)**3;for(let q=1;q<16;q+=2){const s=ac.createBufferSource(),g=ac.createGain();s.buffer=buf;g.gain.value=.5;s.connect(g).connect(out);s.start(t0+q*b)}
 tm=setTimeout(hush,16.8*b*1000)}catch(e){hush()}}
// the Music section plays short clips of real songs
$('songs').addEventListener('click',e=>{const b=e.target.closest('[data-song]');if(!b)return;const f=b.dataset.song,go=now!==f;hush();$('serr').textContent='';for(const v of document.querySelectorAll('video'))v.pause();if(!go)return;
 if(!song){song=document.createElement('video');song.playsInline=true;song.onended=hush}
 now=f;song.src=f;b.setAttribute('aria-pressed','true');b.setAttribute('aria-label',b.getAttribute('aria-label').replace('Play','Stop'));$('mus').classList.add('playing');
 song.play().catch(e=>{if(e.name!=='AbortError'&&now===f){hush();$('serr').textContent='That song didn’t play. Tap it to try again.'}})});
document.querySelector('.bars').innerHTML=Array.from({length:34},(_,i)=>`<i style="height:${22+74*Math.abs(Math.sin(i*1.7)*Math.cos(i*.33))}%;animation-delay:-${(i*.13%.9).toFixed(2)}s"></i>`).join('');
$('wk').innerHTML=[['Mon',M,'New in'],['Tue'],['Wed',O,'How it’s made'],['Thu'],['Fri',C,'Weekend special'],['Sat',M,'Meet the team'],['Sun']].map(d=>`<div>${d[0]}${d[1]?`<span style="background:${d[1]}">${d[2]}</span>`:''}</div>`).join('');
// tap, keyboard or mouse drag
let drag,skip;
$('kit').addEventListener('click',e=>{const b=e.target.closest('button');if(!b||skip){skip=0;return}const k=b.dataset.u,add=!on.has(k);set(k,add);
 if(add&&small.matches){const r=shop.getBoundingClientRect();if(r.top<-r.height*.35)shop.scrollIntoView({block:'start'})}});
$('kit').addEventListener('pointerdown',e=>{const b=e.target.closest('button');skip=0;if(b&&e.pointerType==='mouse'&&e.button===0&&!on.has(b.dataset.u))drag={b,x:e.clientX,y:e.clientY}});
addEventListener('pointermove',e=>{if(!drag)return;if(!drag.g&&Math.hypot(e.clientX-drag.x,e.clientY-drag.y)>7){drag.g=document.createElement('div');drag.g.className='ghost';drag.g.append(drag.b.querySelector('svg').cloneNode(true));document.body.append(drag.g)}if(drag.g){drag.g.style.left=e.clientX+'px';drag.g.style.top=e.clientY+'px'}});
const drop=e=>{if(drag?.g){drag.g.remove();const r=shop.getBoundingClientRect();skip=drag.b.contains(document.elementFromPoint(e.clientX,e.clientY));if(e.type==='pointerup'&&e.clientX>r.left&&e.clientX<r.right&&e.clientY>r.top&&e.clientY<r.bottom)set(drag.b.dataset.u,true)}drag=null};
addEventListener('pointerup',drop);addEventListener('pointercancel',drop);
if($('bundle'))$('bundle').onclick=()=>{for(const k of['video','song','promo']){on.add(k);$('q-'+k).checked=true}draw()};
const menu=$('menu');menu.addEventListener('click',e=>{if(e.target.closest('a'))menu.open=false});document.addEventListener('pointerdown',e=>{if(!menu.contains(e.target))menu.open=false});addEventListener('keydown',e=>{if(e.key==='Escape'&&menu.open){menu.open=false;menu.querySelector('summary').focus()}});
// home, our work, prices and about are views of one file
function view(){const p={'#work':'our-work.html','#about':'about.html','#prices':'prices.html'}[location.hash];if(p)location.replace(p)}
addEventListener('hashchange',view);
const big=$('big');document.addEventListener('click',e=>{const b=e.target.closest('[data-big]');if(b){const i=big.querySelector('img');i.src=b.dataset.big;i.alt=b.firstChild.alt;big.showModal();big.scrollTop=0}});big.addEventListener('click',e=>{if(e.target===big||e.target.id==='shut')big.close()});
document.addEventListener('play',e=>{hush();for(const v of document.querySelectorAll('video'))if(v!==e.target)v.pause()},true);
let own=false;$('qb').oninput=()=>own=true;
$('biz').oninput=e=>{name=e.target.value.trim();if(!own)$('qb').value=name;title()};
$('cks').addEventListener('change',e=>{const k=e.target.id.slice(2);if(U.some(u=>u[0]===k))set(k,e.target.checked)});
$('qf').onsubmit=async e=>{e.preventDefault();const f=e.target,b=f.querySelector('.btn'),d=$('done'),v=i=>$(i).value.trim(),how=v('how');if(b.disabled)return;b.disabled=true;b.textContent='Sending…';d.textContent='';const ok=()=>{b.disabled=false;b.textContent='Send message'};try{const r=await fetch('https://api.web3forms.com/submit',{method:'POST',headers:{'Content-Type':'application/json',Accept:'application/json'},signal:AbortSignal.timeout(20000),body:JSON.stringify({access_key:f.elements.access_key.value,subject:'New enquiry from '+(v('qb')||v('who')),from_name:'Little Upgrades website',...(/^\S+@\S+\.\S+$/.test(how)?{replyto:how}:{}),Name:v('who'),Business:v('qb')||'Not given',Email:how,Phone:v('tel')||'Not given',Upgrades:[...f.querySelectorAll('#cks input:checked')].map(x=>x.value).join(', ')||'None ticked',Message:v('more')||'No message',botcheck:f.elements.botcheck.checked})});const j=await r.json();if(!r.ok||!j.success)throw 0;d.textContent='Thanks, '+v('who')+'. We’ve got your request and we’ll reply to '+how+'.';b.textContent='Sent';f.addEventListener('input',ok,{once:true})}catch{ok();d.textContent='Sorry, that didn’t send. Your details are still here, so please try again in a minute.'}};
$('msg').textContent=HINT;title();draw();view();
}