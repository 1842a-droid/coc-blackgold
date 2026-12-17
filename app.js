'use strict';
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const icons={
 folder:'M2 19V5h8l2 3h10v11zM2 11h20',
 stat:'M12 2 22 9 18 20H6L2 9Z M12 2v10L6 20m6-8 6 8M2 9l10 3 10-3',
 book:'M12 6Q7 3 2 5v15q5-2 10 1 5-3 10-1V5q-5-2-10 1v15M5 9h4m-4 4h4m6-4h4m-4 4h4',
 sword:'m3 3 4 1 12 13-2 2L4 7zM14 20l6-6m-2 4 4 4M3 21l6-6m-5-1 6 6m5-11 4-5 3-1-1 4-4 4',
 feather:'M3 21 17 7M7 17v-6l7-7a5 5 0 0 1 7 7l-2 2h-5l2 2-2 2H7Z',
 eye:'M2 12q10-15 20 0-10 15-20 0ZM15.5 12a3.5 3.5 0 1 1-7 0 3.5 3.5 0 1 1 7 0',
 copy:'M9 8h12v13H9zM5 16H3V3h12v2',
 camera:'M2 7h5l2-3h6l2 3h5v13H2ZM16 13a4 4 0 1 1-8 0 4 4 0 1 1 8 0',
 pen:'m4 16-1 5 5-1L21 7l-4-4ZM14 6l4 4',
 bag:'M3 7h18v13H3zM8 7V4h8v3M3 12q9 3 18 0M12 12v3',
 down:'m6 9 6 6 6-6',close:'M5 5l14 14M5 19 19 5',
 dice:'M12 2 22 8v9l-10 5-10-5V8ZM2 8l10 5 10-5m-10 5v9M12 7h.2m-6 5h.2m2 4h.2m9-2h.2',
 plus:'M5 12h14M12 5v14',minus:'M5 12h14',
 HP:'M12 21 3 12C-2 5 7 0 12 7 17 0 26 5 21 12Z',
 MP:'M12 2Q8 8 6 11a7 7 0 1 0 12 0Q16 8 12 2ZM9 14q0 3 3 4',
 terminal:'m5 6 6 6-6 6m8 0h6',
 search:'M18 10a7.5 7.5 0 1 1-15 0 7.5 7.5 0 1 1 15 0M16 16l6 6',
 tick:'m4 12 5 5L20 6',right:'m9 5 7 7-7 7',download:'M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5',
 upload:'M12 15V3m-5 5 5-5 5 5M4 16v5h16v-5'
};
function icon(k){return `<svg aria-hidden="true" viewBox="0 0 24 24"><path d="${icons[k==='SAN'?'eye':k]}"/></svg>`}
$$('[data-icon]').forEach(e=>e.insertAdjacentHTML('afterbegin',icon(e.dataset.icon)));
const esc=x=>String(x??'').replace(/[&<>"']/g,t=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[t]));
const dlg=$('dialog'),main=$('main'),body=$('#body'),key='blackgold-v1';
let db={cards:[{}],at:0,short:false}, tab=0,filter='all',query='',timer;
try{const stored=JSON.parse(localStorage.getItem(key));if(stored?.cards?.[stored.at])db=stored}catch{}
let c=db.cards[db.at];
function toast(t){const e=$('#toast');e.textContent=t;e.classList.add('on');clearTimeout(timer);timer=setTimeout(()=>e.classList.remove('on'),2600)}
function save(){
 try{localStorage.setItem(key,JSON.stringify(db));$('#saved').textContent='已存本机';$('#saved').className=''}
 catch{$('#saved').textContent='未保存';$('#saved').className='danger';toast('本机存储不可用或已满，请导出备份')}
}
function refresh(){
 $('#face').src=c.photo||'portrait.svg';
 $('#serial').textContent='INVESTIGATOR  /  NO. '+String(db.at+1).padStart(3,'0');
 $('#name').textContent=c.name||'未命名调查员';
 $('#job').textContent=jobName(c)||'选择职业';
 $('#age').textContent=c.age?c.age+' 岁':'年龄';
 $('#gender').textContent=c.gender||'性别';
 $$('.switch button').forEach((el,i)=>el.setAttribute('aria-pressed',!!i===db.short));
 $('#count').textContent=command(c,db.short).length+' 字符';
 $$('nav button').forEach((el,i)=>el.setAttribute('aria-current',tab===i?'page':'false'));
}
function jobName(o){return +o.job===1?o.prof||'自定义职业':jobs[o.job]?.[0]||''}
function show(title,html){$('.dialogtop h2').textContent=title;body.innerHTML=html;if(!dlg.open)dlg.showModal();body.scrollTop=0}
function btn(action,t,cl='border',ico=''){return `<button class="${cl}" data-do="${action}">${ico?icon(ico):''}${t}</button>`}
function num(k,label,v=c[k]??'',ph=0,signed=false){return `<input type="text" autocomplete="off" inputmode="${signed?'decimal':'numeric'}" data-n="${signed?'s':'u'}" data-key="${k}" maxlength="4" aria-label="${esc(label)}" value="${esc(v)}" placeholder="${ph}">`}
function field(k,label,type='',ph=''){
 const t=type==='num'?num(k,label,undefined,'—'):type==='area'?`<textarea rows="3" data-key="${k}" placeholder="${esc(ph)}">${esc(c[k])}</textarea>`:`<input data-key="${k}" value="${esc(c[k])}" placeholder="${esc(ph||'未填写')}" maxlength="80">`;
 return `<label class="field">${label}${t}</label>`;
}
function head(text,end=''){return `<div class="row head"><h2>${text}</h2><div class="sp"></div>${end}</div>`}
function pair(v){return `<span>${Math.floor(v/2)}</span><em>/</em><span>${Math.floor(v/5)}</span>`}
function profile(){
 show('调查员信息',`<div class="form">${field('name','姓名')}${field('player','玩家')}${field('age','年龄','num')}${field('gender','性别')}${field('era','时代','','如 1920s')}${field('country','国籍')}${field('home','故乡')}${field('live','住地')}${field('time','团内时间')}${field('status','当前状态','','如 健康、清醒')}</div><p class="muted" id="aging"></p>${btn('close','完成','primary wide')}`);
 aging()
}
function aging(){
 const a=+c.age,i=Math.floor(a/10)-4;
 $('#aging').textContent=!a?'':a<15?'年龄补正请与 KP 商议。':'年龄补正（请手动调整）　'+(a<20?'力量与体型合计减 5，教育减 5，幸运掷两次取高。':a<40?'进行 1 次教育成长检定。':`教育成长检定 ${Math.min(4,i+2)} 次，力量、体质、敏捷合计减 ${[5,10,20,40][i]??80*(i-3)}，外貌减 ${Math.min(25,5*(i+1))}。`)
}
function stats(){
 main.innerHTML=`<div class="grid">
 <section class="panel core">${head('基础属性','<span id="total"></span>'+btn('roll','随机掷属性','border roll','dice'))}
 <div class="attrs">${Object.entries(attrs).map(([k,n])=>`<label class="attr"><b>${n}</b><small>${k}</small>${num(k,n,undefined,'—')}<div class="pair" id="p${k}"></div></label>`).join('')}</div>
 <div class="note">点击数值编辑　<span>下方为困难 / 极难成功值</span></div>
 </section>
 <section class="panel state">${head('当前状态',btn('resetVitals','恢复初始值','text'))}
 ${Object.entries(gauges).map(([k,n])=>`<div class="meter ${k}"><div class="row"><b>${icon(k)}${n} <small>${k}</small></b><div class="sp"></div><button data-step="-1" data-for="${k}" aria-label="减少${n}">${icon('minus')}</button>${num(k,n)}<span id="m${k}"></span><button data-step="1" data-for="${k}" aria-label="增加${n}">${icon('plus')}</button></div><div class="line"><div id="bar${k}"></div></div></div>`).join('')}
 <div class="derived"></div></section></div>
 <section class="panel profile">${head('调查员信息',btn('profile','编辑','text','pen'))}<div class="meta"></div></section>`;
 updateStats()
}
function updateStats(){
 const {a,max,mov,db,build,total,gear}=derive(c);
 $('#total').textContent='合计 '+total+'（不含幸运）';
 for(let k in attrs)$('#p'+k).innerHTML=c[k]==null||c[k]===''?'<span>–</span><em>/</em><span>–</span>':pair(a[k]);
 for(let k in gauges){
  const input=$('[data-key='+k+']');if(document.activeElement!==input)input.value=a[k];
  $('#m'+k).textContent='/ '+max[k];$('#bar'+k).style.width=Math.max(0,Math.min(100,a[k]/(max[k]||1)*100))+'%';
 }
 $('.derived').innerHTML=[['移动力',mov],['伤害加值',db],['体格',build],['护甲',gear[1]],['重伤值',Math.ceil(max.HP/2)],['闪避',skillValue(c,'L30')]].map(([n,v])=>`<div>${n}<strong>${esc(v)}</strong></div>`).join('');
 $('.meta').innerHTML=Object.entries({player:'玩家',era:'时代',country:'国籍',home:'故乡',live:'住地',time:'团内时间',status:'状态'}).map(([k,n])=>`<button data-do="profile">${n}<span>${esc(c[k]||'未填写')}</span></button>`).join('');
}
function jobPicker(){
 show('选择职业',`<div class="search">${icon('search')}<input id="findJob" type="search" placeholder="输入职业名或序号" aria-label="搜索职业"></div><div id="choices"></div>`);
 listJobs('')
}
function listJobs(q){
 $('#choices').innerHTML=jobs.map((j,i)=>j&&!j[0].includes(q)&&!String(i).includes(q)?'':!j&&q?'':`<button data-job="${i}" class="choice"><small>${String(i).padStart(3,'0')}</small>${j?esc(j[0]):'不选职业'}<div class="sp"></div>${i>1?`<small>信用 ${j[1]}–${j[2]}</small>`:''}${+c.job===i?icon('tick'):''}</button>`).join('')||'<p>没有匹配项，可选择自定义职业。</p>'+btn('customJob','自定义职业')
}
function customJob(){show('自定义职业',`<div class="form">${field('prof','职业名称')}${field('budget','职业点数','num')}</div>${field('jobSkills','本职技能','area')}${btn('close','完成','primary wide')}`)}
function skillTab(){
 const d=derive(c),j=d.job;
 main.innerHTML=`<section class="panel skills">
 ${head('技能分配',btn('job',esc(jobName(c)||'选择职业')+icon('down'),'border'))}
 <div class="budget">${[['职业',d.jobMax,d.jobUsed],['兴趣',d.hobbyMax,d.hobbyUsed]].map(([n,m,u])=>`<div>${n}剩余 <strong class="${u>m?'danger':''}">${m-u}</strong> / ${m}</div>`).join('')}</div>
 ${j?+c.job===1?btn('customJob','修改职业和点数','text','pen')+' '+esc(c.jobSkills):`<details><summary>本职技能　·　信用评级 ${j[1]}–${j[2]}</summary><p>${esc(j[4])}</p>职业点 = 教育 × 2 + ${j[3].map(k=>attrs[k]).join('、')}${j[3].length>1?'中的最大值':''} × 2</details>`:'<p class="muted">选择职业后计算职业点，兴趣点为智力的两倍。</p>'}
 <div class="tools"><div class="search">${icon('search')}<input type="search" id="search" aria-label="搜索技能" placeholder="搜索技能或别名" value="${esc(query)}"></div><select id="filter" aria-label="筛选技能">${Object.entries({all:'全部技能',changed:'已加点',marked:'成功标记',spec:'专攻与自定义'}).map(([k,n])=>`<option value="${k}" ${filter===k?'selected':''}>${n}</option>`).join('')}</select></div>
 <div id="skillList"></div></section>`;
 listSkills()
}
function label(k){const n=sub(c,k);return n?(special(k)?skills[k][0].replace('：','')+' · ':'')+n:skills[k][0].replace('：','')}
function listSkills(){
 $('#skillList').innerHTML=fullOrder.filter(k=>(label(k)+skills[k][0]+(aliases[k]||'')).toLowerCase().includes(query.trim().toLowerCase())&&({all:true,changed:['job','gain','hobby'].some(t=>+c[k+t]),marked:c[k+'ok'],spec:special(k)})[filter]).map(k=>{
 const v=skillValue(c,k),b=baseValue(c,k);
 return `<button class="skill ${v!==b?'changed':''}" data-skill="${k}"><span>${c[k+'ok']?'✓ ':''}${esc(label(k))}</span><strong>${v}</strong><div class="pair">${pair(v)}</div>${icon('right')}</button>`
 }).join('')||'<p class="muted">没有匹配的技能。</p>'
}
let editing;
function editSkill(k){
 editing=k;
 const options=Object.keys(bases[group(k)]||{});
 show(skills[k][0].replace('：',''),`
 ${special(k)?field(k+'name',custom(k)?'技能名称':'专攻名称','',skills[k][2]||'填写名称')+options.map(t=>btn('sub',t,'chip')).join(''):''}
 <div class="skilltotal"><label>成功率 <input id="rate" inputmode="numeric" maxlength="3" data-n="u" aria-label="最终成功率"> %</label><div id="checks"></div></div>
 <div class="form four">${['base','job','hobby','gain'].map((t,i)=>{let n=['初始','职业','兴趣','成长 / 经历'][i];return `<label class="field">${n}${i===0&&!special(k)?'<output>'+baseValue(c,k)+'</output>':num(k+t,n,i?undefined:baseValue(c,k),0,i===3)}</label>`}).join('')}</div>
 <p class="muted">直接填成功率时，差额计入成长 / 经历，不占用职业和兴趣点。${special(k)?'更改专攻会重算初始值。':''}</p>
 <label class="check"><input type="checkbox" data-key="${k}ok" ${c[k+'ok']?'checked':''}> 标记本次检定成功</label>
 ${btn('close','完成','primary wide')}`);
 updateSkill()
}
function updateSkill(){
 const v=skillValue(c,editing);if(document.activeElement!==$('#rate'))$('#rate').value=v;$('#checks').textContent='困难 '+Math.floor(v/2)+'　极难 '+Math.floor(v/5)
}

function equipment(){
 const d=derive(c),options=(list,val)=>list.map((row,i)=>`<option value="${i}" ${i===+val?'selected':''}>${esc(row[0])}</option>`).join('');
 main.innerHTML=`<div class="grid"><section class="panel">${head('武器',btn('add','添加武器','border','plus'))}
 ${Array.from({length:+c.slots||1},(_,i)=>{
 const w=weapons[c['weapon'+i]||0],k=fullOrder.find(k=>sub(c,k)===w[1]||skills[k][0]===w[1]||(sub(c,k)==='步枪/霰弹枪'&&['步枪','霰弹枪'].includes(w[1])));
 return `<div class="weapon"><div class="row"><select data-key="weapon${i}" aria-label="武器 ${i+1}">${options(weapons,c['weapon'+i]||0)}</select>${i>0?'<button aria-label="移除武器" data-remove="'+i+'">'+icon('close')+'</button>':''}</div><div class="info">${['技能','伤害','射程','贯穿','每轮','装弹量','故障值'].map((n,t)=>`<span>${n} <b>${esc(w[t+1])}${!t&&k?' '+skillValue(c,k):''}</b></span>`).join('')}</div></div>`
 }).join('')}
 ${field('weaponNotes','自定义武器与弹药记录','area')}</section>
 <section class="panel">${head('防具与物品')}
 <select aria-label="防具" data-key="armor">${options(armor,c.armor||0)}</select>
 <div class="info">护甲 ${esc(d.gear[1])}　覆盖 ${esc(d.gear[3])}　移动惩罚 ${esc(d.gear[2])}</div>
 <label class="check"><input type="checkbox" data-key="penalty" ${c.penalty?'checked':''}> 计算护甲移动惩罚</label>
 ${field('pack','随身物品与背包','area')}${field('cash','当前现金与货币')}${field('asset','其他资产','area','住所、载具、收藏等')}</section></div>`;
}
function background(){
 const groups=[['背景故事',{looks:'个人描述与外貌',belief:'思想与信念',people:'重要之人',place:'意义非凡之地',treasure:'宝贵之物',secret:'难言之隐',trait:'特质'}],['经历与神话',{connect:'关键连接',scar:'伤口和疤痕',fear:'恐惧症和狂躁症',experience:'经历模组与人物变化',mythos:'神话接触与古籍',magic:'法术与代价',party:'调查员伙伴'}]];
 main.innerHTML='<div class="grid">'+groups.map(([n,fields])=>'<section class="panel">'+head(n)+Object.entries(fields).map(([k,t])=>field(k,t,'area','记录'+t)).join('')+'</section>').join('')+'</div>'
}
function render(){refresh();[stats,skillTab,equipment,background][tab]()}
function files(){
 show('角色管理',`<p class="muted">角色仅保存在此浏览器。换设备或清除浏览数据前，请导出备份。</p>
 ${db.cards.map((o,i)=>`<button class="choice" data-card="${i}"><small>${String(i+1).padStart(3,'0')}</small><span>${esc(o.name||'未命名调查员')}</span><div class="sp"></div><small>${esc(jobName(o))}</small>${i===db.at?icon('tick'):''}</button>`).join('')}
 ${btn('new','新建调查员','primary wide','plus')}<div class="row actions">${btn('export','导出当前角色','border','download')}${btn('import','导入备份','border','upload')}</div>
 <div class="row actions">${btn('clone','复制角色','text')}${btn('delete','删除当前角色','text danger')}</div>`)
}
function switchCard(i){db.at=i;c=db.cards[i];tab=0;query='';filter='all';save();dlg.close();render();window.scrollTo(0,0)}
function create(o){switchCard(db.cards.push(o)-1)}
function backup(){
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify({blackgold:1,card:c})],{type:'application/json'}));
 a.download=(c.name||'调查员')+'-黑金人物卡.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),4000)
}
$('#restore').onchange=async e=>{
 const f=e.target.files[0];e.target.value='';if(!f)return;
 try{
  if(f.size>2000000)throw Error();
  const o=JSON.parse(await f.text()),v=o.card;
  if(o.blackgold!==1||!v||typeof v!=='object'||Array.isArray(v))throw Error();
  for(const [k,x] of Object.entries(v)){
   if(!/^[A-Za-z][A-Za-z0-9]*$/.test(k)||k in Object.prototype||!['boolean','number','string'].includes(typeof x))throw Error();
   if(k==='photo'&&!/^data:image\/jpeg;base64,[a-zA-Z0-9+/=]+$/.test(x))throw Error();
   if(typeof x!=='string'&&!(k in attrs)&&!(k in gauges)&&k!=='slots'&&!/ok$|^penalty$/.test(k))throw Error();
   if((k in attrs||k in gauges||k==='age'||k==='budget'||/(?:job|gain|hobby|base)$/.test(k))&&!/^-?\d{0,4}$/.test(String(x)))throw Error();
   if(/^weapon\d+$/.test(k)&&(!/^\d+$/.test(x)||!weapons[x]))throw Error()
  }
  if(v.slots!=null&&(!Number.isInteger(v.slots)||v.slots<1||v.slots>30)||v.job!=null&&(!/^\d+$/.test(v.job)||(!jobs[v.job]&&v.job!=='0'))||v.armor!=null&&(!/^\d+$/.test(v.armor)||!armor[v.armor]))throw Error();
  create(v);toast('备份已导入为新角色')
 }catch{alert('无法读取，请选择本网站导出的角色 JSON 备份。')}
};
$('#upload').onchange=async e=>{
 const f=e.target.files[0];e.target.value='';if(!f)return;const target=c;
 try{
  const src=URL.createObjectURL(f),img=new Image();img.src=src;await img.decode();URL.revokeObjectURL(src);
  const cv=document.createElement('canvas');cv.width=330;cv.height=390;
  const scale=Math.max(330/img.width,390/img.height),w=img.width*scale,h=img.height*scale;
  cv.getContext('2d').drawImage(img,(330-w)/2,(390-h)/2,w,h);target.photo=cv.toDataURL('image/jpeg',.86);save();refresh();dlg.close();
 }catch{alert('无法读取这张图片，请换用 JPG 或 PNG。')}
};
function preview(fail=false){
 const s=command(c,db.short);
 show('骰娘指令 · '+(db.short?'简化版':'完整版'),`<p class="muted">${fail?'浏览器限制了自动复制，请长按下方文字，全选并复制。':db.short?'保留属性与状态，只附加与初始值不同的技能。':'包含属性、当前状态、技能值及原表别名。'} 共 ${s.length} 字符。</p>
 <textarea readonly id="cmd" aria-label="骰娘指令" spellcheck="false">${esc(s)}</textarea><p class="muted">复制后粘贴到跑团群，发送给骰娘。</p>${btn('copy','复制 .st 指令','primary wide','copy')}`);
 if(fail){$('#cmd').focus();$('#cmd').select();$('#cmd').setSelectionRange(0,s.length)}
}
async function copy(){
 const s=command(c,db.short);
 try{await navigator.clipboard.writeText(s)}
 catch{
  const t=document.createElement('textarea');t.value=s;t.readOnly=true;t.style.cssText='position:fixed;top:0;left:0;opacity:0';(dlg.open?body:document.body).append(t);
  let ok=false;try{t.focus();t.select();t.setSelectionRange(0,s.length);ok=document.execCommand('copy')}catch{}t.remove();if(!ok)return preview(true)
 }
 dlg.close();toast('已复制'+(db.short?'简化版':'完整版')+' .st 指令，可粘贴给骰娘')
}
const actions={
 files,profile,job:jobPicker,customJob:()=>{c.job='1';save();render();customJob()},
 close:()=>dlg.close(),view:()=>preview(),copy,
 new:()=>create({}),clone:()=>create({...c,name:(c.name||'未命名调查员')+' 副本'}),
 delete:()=>{if(confirm('确定删除「'+(c.name||'未命名调查员')+'」？删除后无法恢复。')){db.cards.splice(db.at,1);if(!db.cards.length)db.cards.push({});switchCard(0)}},
 export:backup,import:()=>$('#restore').click(),
 photo:()=>show('调查员头像','<img class="portraitBig" src="'+(c.photo||'portrait.svg')+'" alt="">'+btn('upload','选择本机图片','primary wide','upload')+btn('defaultPhoto','恢复默认头像','text wide')),
 upload:()=>$('#upload').click(),defaultPhoto:()=>{delete c.photo;save();refresh();dlg.close()},
 roll:()=>{
 const a=randomStats();
 show('随机掷属性','<p class="muted">体型、智力、教育为 (2D6 + 6) × 5，其余属性为 3D6 × 5。年龄补正需手动调整。</p><div class="rolls">'+Object.entries(a).map(([k,v])=>'<div>'+attrs[k]+' <b>'+v+'</b></div>').join('')+'</div><p>合计 '+derive(a).total+'（不含幸运）</p><p class="muted">采用后将替换九项属性，体力、理智和魔法恢复初始值，保留已分配的技能点。</p><div class="row actions">'+btn('roll','再掷一次','border','dice')+'<button id="use" class="primary">采用这组</button></div>');
 $('#use').onclick=()=>{Object.assign(c,a);for(const k in gauges)delete c[k];save();dlg.close();render()}
 },
 resetVitals:()=>{if(confirm('恢复体力、理智和魔法至建卡初始值？')){for(const k in gauges)delete c[k];save();render()}},
 add:()=>{if(c.slots>=30)return toast('最多记录 30 件武器');c.slots=(c.slots||1)+1;save();equipment()},
 sub:e=>{const t=$('[data-key="'+editing+'name"]');t.value=e.textContent;t.dispatchEvent(new Event('input',{bubbles:true}))}
};
document.addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b)return;
 const d=b.dataset;
 if(d.do)return actions[d.do](b);
 if(d.tab){tab=+d.tab;render();window.scrollTo(0,0)}
 if(d.mode){db.short=!!+d.mode;save();refresh()}
 if(d.job){c.job=d.job;save();render();if(d.job==='1')customJob();else dlg.close()}
 if(d.skill)editSkill(d.skill);
 if(d.card)switchCard(+d.card);
 if(d.step){
  const {a,max}=derive(c),k=d.for;
  c[k]=Math.max(0,d.step==='1'?Math.max(a[k],Math.min(max[k],a[k]+1)):a[k]-1);save();refresh();updateStats()
 }
 if(d.remove){for(let i=+d.remove;i<c.slots-1;i++)c['weapon'+i]=c['weapon'+(i+1)]||'0';delete c['weapon'+(c.slots-1)];c.slots--;save();equipment()}
});
document.addEventListener('input',e=>{
 const t=e.target,k=t.dataset.key;
 if(t.id==='search'){query=t.value;listSkills()}
 if(t.id==='findJob')listJobs(t.value.trim());
 if(t.id==='filter'){filter=t.value;listSkills()}
 if(t.id==='rate'){
  t.value=t.value.replace(/\D/g,'').slice(0,3);
  if(t.value==='')return;
  const gain=String(+t.value-skillValue(c,editing)+(+c[editing+'gain']||0));
  c[editing+'gain']=gain;$('[data-key="'+editing+'gain"]').value=gain;
  updateSkill();save();refresh();return
 }
 if(!k)return;
 if(t.dataset.n){
  const neg=t.dataset.n==='s'&&t.value.startsWith('-');
  t.value=(neg?'-':'')+t.value.replace(/\D/g,'').slice(0,3)
 }
 c[k]=t.type==='checkbox'?t.checked:t.value;
 if(k===editing+'name'){delete c[editing+'base'];$('[data-key="'+editing+'base"]').value=baseValue(c,editing)}
 save();refresh();
 if(tab===0)updateStats();
 if($('#aging'))aging();
 if($('#rate'))updateSkill();
 if(tab===2&&(t.tagName==='SELECT'||t.type==='checkbox'))equipment()
});
document.addEventListener('focusin',e=>{if(e.target.dataset.n)e.target.select()});
document.addEventListener('focusout',e=>{
 const k=e.target.dataset.key;
 if(e.target.id==='rate'&&editing)e.target.value=skillValue(c,editing);
 if(k in gauges&&tab===0)e.target.value=derive(c).a[k]
});
dlg.addEventListener('close',()=>{editing=null;body.innerHTML='';render()});
dlg.addEventListener('click',e=>{if(e.target===dlg&&e.target.getBoundingClientRect().top>e.clientY)dlg.close()});
save();render();


