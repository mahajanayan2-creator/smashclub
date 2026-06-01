const SHOT_CATS = {
  'Overhead': ['Clear','Drop','Smash','Slice','Drive'],
  'Net':      ['Net drop','Net kill','Net lift','Net push'],
  'Service':  ['High serve','Low serve','Flick serve','Drive serve'],
  'Defence':  ['Lift','Block','Drive','Lunge return'],
};

const BADGE_DEFS = [
  {name:'Consistent',   icon:'ti-flame',      desc:'Attend 10+ sessions',     key:'sessions', threshold:10 },
  {name:'Net master',   icon:'ti-target',     desc:'Net avg 4+ stars',        key:'net',      threshold:4  },
  {name:'Smash king',   icon:'ti-bolt',       desc:'Smash rated 4+ stars',    key:'smash',    threshold:4  },
  {name:'All-rounder',  icon:'ti-shield',     desc:'All categories avg 3.5+', key:'allround', threshold:3.5},
  {name:'Most improved',icon:'ti-trending-up',desc:'Coach award',             key:'manual',   threshold:null},
  {name:'Team spirit',  icon:'ti-heart',      desc:'Coach award',             key:'manual',   threshold:null},
  {name:'Century',      icon:'ti-star',       desc:'Earn 100+ points',        key:'pts',      threshold:100},
  {name:'Elite',        icon:'ti-crown',      desc:'Reach elite level',       key:'level',    threshold:null},
  {name:'Hat-trick',    icon:'ti-refresh',    desc:'3+ session streak',       key:'streak',   threshold:3  },
];

const AVATAR_COLS = [
  {bg:'#e8f5e9',c:'#1b5e20'},{bg:'#e3f2fd',c:'#0d47a1'},{bg:'#f3e5f5',c:'#4a148c'},
  {bg:'#fff3e0',c:'#bf360c'},{bg:'#e0f7fa',c:'#006064'},{bg:'#fce4ec',c:'#880e4f'},
  {bg:'#f1f8e9',c:'#33691e'},{bg:'#ede7f6',c:'#311b92'},{bg:'#e8eaf6',c:'#1a237e'},
  {bg:'#fbe9e7',c:'#bf360c'},{bg:'#e0f2f1',c:'#004d40'},{bg:'#fff8e1',c:'#f57f17'},
  {bg:'#e8eaf6',c:'#283593'},{bg:'#fce4ec',c:'#880e4f'},{bg:'#f9fbe7',c:'#558b2f'},
];

function rnd(n,d=1){return parseFloat(n.toFixed(d));}
function catAvg(shots,cat){const v=Object.values(shots[cat]||{});if(!v.length)return 0;return rnd(v.reduce((a,b)=>a+b,0)/v.length);}
function allAvg(shots){const v=Object.values(shots).flatMap(c=>Object.values(c));if(!v.length)return 0;return rnd(v.reduce((a,b)=>a+b,0)/v.length);}
function totalPts(p){return Object.values(p.shots).flatMap(c=>Object.values(c)).reduce((a,b)=>a+b,0)*5+(p.bonusPts||0);}
function shouldUpgrade(p){const a=allAvg(p.shots);return(p.level==='beginner'&&a>=3.5)||(p.level==='inter'&&a>=4.0)||(p.level==='advanced'&&a>=4.5);}
function nextLevel(l){return{beginner:'intermediate',inter:'advanced',advanced:'elite',elite:'elite'}[l];}

function getBadgeStatus(p,bd){
  if(bd.key==='manual')  return{earned:(p.manualBadges||[]).includes(bd.name),pct:0};
  if(bd.key==='sessions')return{earned:p.sessCount>=bd.threshold,pct:Math.min(1,p.sessCount/bd.threshold)};
  if(bd.key==='net')     return{earned:catAvg(p.shots,'Net')>=bd.threshold,pct:Math.min(1,catAvg(p.shots,'Net')/bd.threshold)};
  if(bd.key==='smash')   return{earned:(p.shots['Overhead']?.['Smash']||0)>=bd.threshold,pct:Math.min(1,(p.shots['Overhead']?.['Smash']||0)/bd.threshold)};
  if(bd.key==='allround')return{earned:Object.keys(SHOT_CATS).every(c=>catAvg(p.shots,c)>=bd.threshold),pct:Math.min(1,allAvg(p.shots)/bd.threshold)};
  if(bd.key==='pts')     return{earned:totalPts(p)>=bd.threshold,pct:Math.min(1,totalPts(p)/bd.threshold)};
  if(bd.key==='level')   return{earned:p.level==='elite',pct:0};
  if(bd.key==='streak')  return{earned:(p.streak||0)>=bd.threshold,pct:Math.min(1,(p.streak||0)/bd.threshold)};
  return{earned:false,pct:0};
}

function mkShots(){const s={};Object.entries(SHOT_CATS).forEach(([c,sl])=>{s[c]={};sl.forEach(sh=>{s[c][sh]=Math.floor(Math.random()*4)+1;});});return s;}
function levelBadgeHTML(level){const map={beginner:'badge-beginner',inter:'badge-inter',advanced:'badge-advanced',elite:'badge-elite',trial:'badge-trial'};return`<span class="badge ${map[level]||'badge-beginner'}">${level}</span>`;}
function avatarHTML(p,size=40,fontSize='0.8rem'){return`<div class="avatar" style="width:${size}px;height:${size}px;font-size:${fontSize};background:${p.col.bg};color:${p.col.c}">${p.fn[0]}${p.ln[0]}</div>`;}
function sparklineHTML(history){return`<div class="sparkline">${history.map(h=>`<div class="spark-bar" style="height:${Math.round(h.avg/5*20)}px" title="${h.week}: ${h.avg}★"></div>`).join('')}</div>`;}

function showUnlock(name){
  const bd=BADGE_DEFS.find(b=>b.name===name);
  const el=document.createElement('div');
  el.className='unlock-celebrate';
  el.innerHTML=`<div class="unlock-card"><div style="font-size:2.5rem;margin-bottom:10px"><i class="ti ${bd?.icon||'ti-star'}" style="color:#5dca85"></i></div><div style="font-size:1.1rem;font-weight:600;margin-bottom:4px">Badge unlocked!</div><div style="font-size:0.9rem;color:#7fbf9f">${name}</div><button onclick="this.closest('.unlock-celebrate').remove()" style="margin-top:16px;background:rgba(255,255,255,0.12);border:none;color:#fff;padding:7px 18px;border-radius:8px;cursor:pointer;font-size:0.8rem">Dismiss</button></div>`;
  document.body.appendChild(el);
  setTimeout(()=>el.remove(),3500);
}

const NAMES=[['Jamie','Lee'],['Priya','Sharma'],['Marcus','Brown'],['Aisha','Patel'],['Tom','Walsh'],['Chen','Wei'],['Sophie','Okafor'],['Raj','Mehta'],['Lena','Kovac'],['Finn','Murphy'],['Yuki','Tanaka'],['Demi','Rogers'],['Sam','Adeyemi'],['Nora','Liu'],['Rio','Santos']];
const LEVELS=['beginner','inter','inter','advanced','beginner','elite','inter','advanced','beginner','inter','advanced','beginner','elite','inter','advanced'];

const players=NAMES.map(([fn,ln],i)=>{
  const shots=mkShots();
  const history=Array.from({length:6},(_,w)=>({week:`W${w+1}`,avg:rnd(2+Math.random()*2)}));
  history[5].avg=allAvg(shots);
  return{id:i,fn,ln,level:i===3||i===7?'trial':LEVELS[i],shots,bonusPts:Math.floor(Math.random()*30),notes:'',manualBadges:[],sessCount:Math.floor(Math.random()*15)+1,streak:Math.floor(Math.random()*4),history,goals:[{id:1,text:'Hit 4★ on smash',done:(shots['Overhead']?.['Smash']||0)>=4},{id:2,text:'Attend 10 sessions',done:false}],isTrial:i===3||i===7,col:AVATAR_COLS[i%AVATAR_COLS.length]};
});

let feedItems=[
  {type:'badge',  pid:5, text:'Chen Wei earned <strong>Net master</strong>',              time:'2h ago', icon:'ti-medal',    iconBg:'#f0faf4',iconColor:'#1a6640'},
  {type:'levelup',pid:10,text:'Yuki Tanaka moved up to <strong>advanced</strong>',         time:'1d ago', icon:'ti-arrow-up', iconBg:'#e3f2fd',iconColor:'#0d47a1'},
  {type:'pb',     pid:0, text:'Jamie Lee hit a personal best — avg <strong>3.8★</strong>', time:'1d ago', icon:'ti-star',     iconBg:'#f3e5f5',iconColor:'#6a1b9a'},
  {type:'goal',   pid:1, text:'Priya Sharma completed: <strong>Attend 10 sessions</strong>',time:'2d ago',icon:'ti-check',    iconBg:'#f0faf4',iconColor:'#1a6640'},
  {type:'session',pid:-1,text:'Thursday smash clinic — 4 players attended',               time:'3d ago', icon:'ti-calendar', iconBg:'#e8f5e9',iconColor:'#2a5a3a'},
  {type:'badge',  pid:12,text:'Sam Adeyemi earned <strong>Century</strong>',               time:'3d ago', icon:'ti-medal',    iconBg:'#f0faf4',iconColor:'#1a6640'},
];

let sessions=[
  {id:1,date:'2026-05-27',name:'Tuesday drills',       focus:'Footwork',  players:['Jamie L.','Priya S.','Marcus B.']},
  {id:2,date:'2026-05-29',name:'Thursday smash clinic',focus:'Smashes',   players:['Aisha P.','Tom W.','Chen W.','Sophie O.']},
  {id:3,date:'2026-05-31',name:'Saturday match play',  focus:'Match play',players:['Jamie L.','Raj M.','Lena K.','Finn M.']},
];

let squads=[
  {id:1,name:'Monday Juniors',          day:'Monday',   level:'beginner',members:[0,4,8,11]},
  {id:2,name:'Elite Squad',             day:'Thursday', level:'elite',   members:[5,12]},
  {id:3,name:'Wednesday Intermediates', day:'Wednesday',level:'inter',   members:[1,2,6,9,13]},
];

function $(id){return document.getElementById(id);}
function togAccordion(header){const body=header.nextElementSibling;const isOpen=body.classList.contains('open');body.classList.toggle('open',!isOpen);const icon=header.querySelector('.toggle-icon');if(icon)icon.style.transform=!isOpen?'rotate(180deg)':'';}
function showModal(html){const bd=document.createElement('div');bd.className='overlay-backdrop';bd.innerHTML=`<div class="modal">${html}</div>`;bd.addEventListener('click',e=>{if(e.target===bd)bd.remove();});document.body.appendChild(bd);return bd;}
function showView(id){document.querySelectorAll('.view').forEach(v=>v.classList.remove('active'));const el=$(id);if(el)el.classList.add('active');}
