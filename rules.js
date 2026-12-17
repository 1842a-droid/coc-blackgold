'use strict';
const attrs = {STR:'力量',DEX:'敏捷',POW:'意志',CON:'体质',APP:'外貌',EDU:'教育',SIZ:'体型',INT:'智力',LUCK:'幸运'};
const gauges = {HP:'体力',SAN:'理智',MP:'魔法'};
const fullOrder = Object.keys(skills).sort();
const aliases = {
 L26:'计算机 计算机使用 电脑', L27:'信用 信誉 信用评级', L28:'克苏鲁 克苏鲁神话 cm',
 L31:'汽车 驾驶 汽车驾驶', R18:'图书馆 图书馆使用', R20:'开锁 撬锁 锁匠',
 R23:'博物学 自然学',R24:'领航 导航',R26:'重型操作 重型机械 操作重型机械 重型'
};
const bases = {格斗:{鞭子:5,电锯:10,斧:15,剑:20,绞具:15,链枷:10,矛:20},射击:{'步枪/霰弹枪':25,冲锋枪:15,弓:15,喷射器:10,机枪:10,重武器:10},科学:{数学:10}};
function group(k){return skills[k][0].replace(/[①②③：12]/g,'')}
function custom(k){return k==='R49'||k==='R50'}
function special(k){return !['L35','L39'].includes(k)&&(group(k)!==skills[k][0]||k==='L50')}
function sub(c,k){return (c[k+'name']??skills[k][2]).trim().replace(/\s+/g,'')}
function baseValue(c,k){
 if(k==='L30')return Math.floor(+c.DEX/2)||0;
 if(k==='L50')return +c.EDU||0;
 const b=c[k+'base'];
 if (b!=null&&b!=='')return +b;
 const t=bases[group(k)];
 return (t&&Object.hasOwn(t,sub(c,k)))?t[sub(c,k)]:skills[k][1];
}
function skillValue(c,k){return baseValue(c,k)+['job','hobby','gain'].reduce((s,i)=>s+(+c[k+i]||0),0)}
function derive(c){
 const a=Object.fromEntries(Object.keys(attrs).map(k=>[k,+c[k]||0]));
 const {STR,DEX,SIZ,CON,POW,INT,EDU}=a;
 const sum=STR+SIZ;
 const build=sum<=1?0:sum<65?-2:sum<85?-1:sum<125?0:sum<165?1:sum<205?2:3+Math.floor((sum-205)/80);
 const db=build<1?String(build):build===1?'+1D4':'+'+(build-1)+'D6';
 const gear=armor[c.armor]||armor[0];
 const mov=8+(STR>SIZ&&DEX>SIZ?1:STR<SIZ&&DEX<SIZ?-1:0)-Math.max(0,Math.floor((+c.age||0)/10)-3)-(c.penalty?(+gear[2]||0):0);
 const max={HP:Math.floor((CON+SIZ)/10),MP:Math.floor(POW/5),SAN:Math.max(0,99-skillValue(c,'L28'))};
 const start={...max,SAN:Math.min(POW,max.SAN)};
 for(const k in gauges)a[k]=c[k]==null||c[k]===''?start[k]:+c[k];
 const job=jobs[c.job],jobMax=+c.job===1?(+c.budget||0):job?EDU*2+2*Math.max(...job[3].map(k=>a[k])):0;
 const used=t=>fullOrder.reduce((v,k)=>v+(+c[k+t]||0),0);
 return {a,max,start,mov,gear,db,build,job,jobMax,hobbyMax:INT*2,jobUsed:used('job'),hobbyUsed:used('hobby'),total:Object.keys(attrs).slice(0,8).reduce((s,k)=>s+a[k],0)};
}
function command(c,short=false){
 const {a}=derive(c);
 const terms=['.st '];
 const add=(names,v)=>names.split(' ').forEach(n=>terms.push(n+v));
 for(const k of Object.keys(attrs).slice(0,8)){
   add(attrs[k]+(k==='EDU'&&!short?' 知识':k==='INT'?' 灵感':'')+' '+k.toLowerCase(),a[k]);
 }
 add('san san值 理智 理智值',a.SAN);add('幸运 运气',a.LUCK);add('mp 魔法',a.MP);add('hp 体力',a.HP);
 for (const k of short?shortOrder:fullOrder){
   const n=sub(c,k), v=skillValue(c,k), g=group(k);
   if(short){
     if(v!==baseValue(c,k))add(n||g,v);
   }else if(custom(k)){
     if(n||v||k==='R50')add(n||g,v);
   }else if(g==='射击'&&n==='步枪/霰弹枪'){
     add('步枪/霰弹枪 步枪 霰弹枪 步霰',v);
   }else if(['R38','L50'].includes(k)){
     add(g,v);
   }else if(!special(k)||n||v!==baseValue(c,k)){
     add(aliases[k]||n||g,v);
   }
 }
 return terms.join('');
}
function randomStats(){
 const die=()=>Math.floor(Math.random()*6)+1;
 return Object.fromEntries(Object.keys(attrs).map(k=>[k,(die()+die()+(['INT','SIZ','EDU'].includes(k)?6:die()))*5]));
}

