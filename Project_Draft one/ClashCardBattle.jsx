import { useState, useEffect, useRef } from "react";

const ROLE = {
  assassin: { name:'Assassin', color:'#ff4d6d', bg:'rgba(255,77,109,0.12)', icon:'ti-sword' },
  marksman: { name:'Marksman', color:'#ff9f43', bg:'rgba(255,159,67,0.12)', icon:'ti-target' },
  tank:     { name:'Tank',     color:'#54a0ff', bg:'rgba(84,160,255,0.12)', icon:'ti-shield' },
  fighter:  { name:'Fighter',  color:'#c44dff', bg:'rgba(196,77,255,0.12)', icon:'ti-swords' },
  support:  { name:'Support',  color:'#2ed573', bg:'rgba(46,213,115,0.12)', icon:'ti-heart' },
};

const CHARS = [
  {id:'phantom',name:'Phantom',role:'assassin',weapon:'Twin Daggers',hp:750,atk:130,def:35,spd:98,lore:'A ghost—strikes before you know.',
   ab:[{n:'Quick Slash',t:'dmg',m:1.0,cd:0,info:'Fast basic attack (100% dmg)'},{n:'Shadow Step',t:'dmg',m:2.4,cd:2,info:'Teleport strike (240% dmg)'},{n:'Death Mark',t:'dmg',m:3.8,cd:5,info:'Mark for instant death (380% dmg)'}]},
  {id:'venom',name:'Venom',role:'assassin',weapon:'Poison Blades',hp:700,atk:110,def:40,spd:88,lore:'Her blades carry lingering death.',
   ab:[{n:'Venom Sting',t:'dot',m:0.9,cd:0,dv:30,dt:3,info:'Attack + poison 30/turn x3'},{n:'Toxic Cloud',t:'aoe_dot',m:0.6,cd:3,dv:25,dt:3,info:'Poison all enemies'},{n:'Lethal Dose',t:'dmg',m:4.0,cd:5,info:'Lethal injection (400% dmg)'}]},
  {id:'shadow',name:'Shadow',role:'assassin',weapon:'Soul Reaver',hp:800,atk:115,def:45,spd:85,lore:'Walks between worlds, feeds on souls.',
   ab:[{n:'Soul Reave',t:'lifesteal',m:1.1,cd:0,ls:0.3,info:'Attack + heal 30% of dmg'},{n:'Dark Blade',t:'dmg',m:2.0,cd:2,info:'Dark energy strike (200%)'},{n:'Soul Drain',t:'lifesteal',m:3.2,cd:5,ls:0.5,info:'Massive drain + heal 50%'}]},
  {id:'hawkeye',name:'Hawkeye',role:'marksman',weapon:'Sniper Rifle',hp:700,atk:140,def:30,spd:75,lore:'Never misses. Never forgives.',
   ab:[{n:'Precision',t:'dmg',m:1.2,cd:0,info:'Accurate shot (120% dmg)'},{n:'Armor Pierce',t:'pierce',m:2.0,cd:2,info:'Ignores 70% armor (200%)'},{n:'Kill Shot',t:'dmg',m:5.0,cd:6,info:'Ultimate snipe (500% dmg)'}]},
  {id:'storm',name:'Storm',role:'marksman',weapon:'Dual Pistols',hp:720,atk:115,def:35,spd:90,lore:'Two guns. Total annihilation.',
   ab:[{n:'Burst Fire',t:'multi',m:0.6,cd:0,hits:3,info:'3 shots (3x60%)'},{n:'Rapid Fire',t:'multi',m:0.4,cd:2,hits:6,info:'Unload clip (6x40%)'},{n:'Hail Storm',t:'aoe',m:2.5,cd:5,info:'Rain bullets on all (250% each)'}]},
  {id:'volt',name:'Volt',role:'marksman',weapon:'Lightning Cannon',hp:680,atk:150,def:25,spd:70,lore:'Wields thunder as a weapon.',
   ab:[{n:'Static Zap',t:'stun',m:1.0,cd:0,sp:0.25,info:'25% stun chance'},{n:'Chain Lightning',t:'aoe',m:1.8,cd:3,info:'Bounces to all enemies (180%)'},{n:'Overcharge',t:'dmg',m:4.5,cd:6,info:'Full discharge (450%)'}]},
  {id:'golem',name:'Golem',role:'tank',weapon:'War Hammer',hp:1500,atk:80,def:120,spd:40,lore:'An immovable wall of stone and fury.',
   ab:[{n:'Hammer Smash',t:'dmg',m:1.0,cd:0,info:'Heavy smash'},{n:'Shield Wall',t:'shield_ally',m:0,cd:2,sv:300,info:'Give ally 300 shield'},{n:'Earthquake',t:'aoe_stun',m:2.0,cd:5,info:'Stun + damage all enemies'}]},
  {id:'ironwall',name:'Iron Wall',role:'tank',weapon:'Tower Shield',hp:1800,atk:60,def:160,spd:30,lore:'None shall pass.',
   ab:[{n:'Shield Bash',t:'stun',m:0.8,cd:0,sp:0.4,info:'Bash (40% stun chance)'},{n:'Provoke',t:'taunt',m:0,cd:2,info:'Force all enemies to target self'},{n:'Fortress',t:'def_buff_self',m:0,cd:5,dv:2.0,dt:3,info:'2x defense for 3 turns'}]},
  {id:'boulder',name:'Boulder',role:'tank',weapon:'Bare Fists',hp:1600,atk:90,def:140,spd:45,lore:'He does not fight. He destroys.',
   ab:[{n:'Ground Slam',t:'aoe',m:0.8,cd:0,info:'Slam hits all enemies (80%)'},{n:'Bull Charge',t:'dmg',m:2.5,cd:2,info:'Massive charge (250%)'},{n:'Unstoppable',t:'dmg',m:3.0,cd:5,info:'Rampage mode (300%)'}]},
  {id:'brawler',name:'Brawler',role:'fighter',weapon:'Iron Knuckles',hp:1100,atk:100,def:80,spd:80,lore:'Pure instinct. Pure power.',
   ab:[{n:'Power Punch',t:'dmg',m:1.0,cd:0,info:'Heavy punch'},{n:'Combo Strike',t:'multi',m:0.7,cd:2,hits:4,info:'4-hit combo (4x70%)'},{n:'Berserker',t:'atk_buff',m:0,cd:5,bv:1.8,dt:3,info:'+80% attack for 3 turns'}]},
  {id:'warlord',name:'Warlord',role:'fighter',weapon:'Battle Axe',hp:1200,atk:110,def:75,spd:65,lore:'Victory is the only reward.',
   ab:[{n:'Axe Cleave',t:'aoe',m:0.9,cd:0,info:'Wide swing (90% to all)'},{n:'Whirlwind',t:'aoe',m:1.6,cd:2,info:'Spinning slash (160% to all)'},{n:'Execution',t:'execute',m:3.0,cd:5,info:'Execute below 30% HP'}]},
  {id:'valor',name:'Valor',role:'fighter',weapon:'Holy Blade',hp:1100,atk:105,def:90,spd:70,lore:'Justice incarnate. Never wavering.',
   ab:[{n:'Holy Strike',t:'dmg',m:1.1,cd:0,info:'Sacred slash (110%)'},{n:'Divine Wrath',t:'dmg',m:2.8,cd:3,info:'Divine power (280%)'},{n:'Final Judgement',t:'dmg_heal',m:3.5,cd:5,hv:200,info:'350% dmg + heal all allies 200'}]},
  {id:'medic',name:'Medic',role:'support',weapon:'Healing Staff',hp:850,atk:70,def:60,spd:75,lore:'Where others see defeat, she sees survival.',
   ab:[{n:'Heal',t:'heal',m:0,cd:0,hv:300,info:'Heal ally 300 HP'},{n:'Revive',t:'revive',m:0,cd:4,rv:0.5,info:'Revive fallen at 50% HP'},{n:'Mass Heal',t:'heal_all',m:0,cd:6,hv:500,info:'Heal all allies 500 HP'}]},
  {id:'oracle',name:'Oracle',role:'support',weapon:'Crystal Orb',hp:800,atk:75,def:55,spd:72,lore:'Sees all futures. Guides all paths.',
   ab:[{n:'Barrier',t:'shield_ally',m:0,cd:0,sv:250,info:'Shield ally 250 dmg'},{n:'Curse',t:'atk_debuff',m:0,cd:2,dv:0.6,dt:3,info:'Enemy -40% attack 3 turns'},{n:'Foresight',t:'def_buff_all',m:0,cd:5,bv:1.6,dt:2,info:'All allies +60% defense 2t'}]},
  {id:'shaman',name:'Shaman',role:'support',weapon:'Spirit Totem',hp:900,atk:80,def:65,spd:68,lore:'Channels ancestors for the tribe.',
   ab:[{n:'Nature Regen',t:'regen',m:0,cd:0,hv:100,dt:3,info:'Regen 100 HP/turn x3'},{n:'Spirit Totem',t:'regen_all',m:0,cd:3,hv:150,dt:3,info:'All allies regen 150/turn x3'},{n:'Ancestral Fury',t:'aoe_heal',m:2.0,cd:6,hv:300,info:'AOE dmg + heal all allies 300'}]},
];

const ITEMS = [
  {id:'potion',    name:'Potion',       t:'heal',    v:300,        icon:'ti-heart-plus',     col:'#ff4d6d', info:'Restore 300 HP to ally',   cost:50},
  {id:'mega_pot',  name:'Mega Potion',  t:'heal_all',v:200,        icon:'ti-hearts',          col:'#ff6b9d', info:'Heal all allies 200 HP',   cost:100},
  {id:'shield_orb',name:'Shield Orb',  t:'shield',  v:400,        icon:'ti-shield',           col:'#54a0ff', info:'Grant 400 shield to ally', cost:80},
  {id:'power',     name:'Power Stone',  t:'atk_buff',v:1.5,turns:2,icon:'ti-bolt',             col:'#ffa502', info:'+50% attack for 2 turns',  cost:120},
  {id:'poison',    name:'Poison Flask', t:'dot',     v:80, turns:3,icon:'ti-flask',             col:'#2ed573', info:'Poison enemy 80 dmg/turn', cost:90},
  {id:'bomb',      name:'Bomb',         t:'aoe_dmg', v:300,        icon:'ti-bomb',             col:'#ff6348', info:'Deal 300 dmg to ALL enemies',cost:150},
  {id:'revive',    name:'Revive Gem',   t:'revive',  v:0.5,        icon:'ti-diamond',           col:'#e84393', info:'Revive fallen ally at 50%', cost:200},
  {id:'silence',   name:'Silence Orb',  t:'silence', v:2,          icon:'ti-ban',               col:'#747d8c', info:'Silence enemy 2 turns',    cost:130},
  {id:'elixir',    name:'Elixir',       t:'full_heal',v:1,         icon:'ti-droplet',           col:'#eccc68', info:'Fully restore ally HP',    cost:300},
  {id:'iron_skin', name:'Iron Skin',    t:'def_buff', v:1.5,turns:2,icon:'ti-shield-chevron',   col:'#a29bfe', info:'+50% defense for 2 turns', cost:110},
];

function initBC(c, team) {
  return { ...c, hp:c.hp, maxHp:c.hp, shield:0, status:[], atkM:1, defM:1, cds:[0,0,0], silenced:0, taunted:false, alive:true, team };
}

const AUTO_AB = new Set(['aoe','aoe_dot','aoe_stun','aoe_heal','heal_all','regen_all','def_buff_all','def_buff_self','atk_buff','taunt','revive']);
const ALLY_AB = new Set(['heal','shield_ally','regen']);

function calcD(att, def, ab) {
  const a = att.atk * att.atkM, d = def.def * def.defM;
  if (ab.t === 'pierce') return Math.max(1, Math.floor(a * ab.m - d * 0.15));
  return Math.max(1, Math.floor(a * ab.m - d * 0.5));
}

function doAI(myTeam, oppTeam) {
  const alive = myTeam.filter(c => c.alive);
  const enemies = oppTeam.filter(c => c.alive);
  if (!alive.length || !enemies.length) return null;
  let bestScore = -1, bestChar = null, bestAbIdx = 0, bestTarget = null;
  for (const char of alive) {
    for (let i = char.ab.length - 1; i >= 0; i--) {
      if (char.cds[i] > 0 || (char.silenced > 0 && i > 0)) continue;
      const ab = char.ab[i];
      const isSupp = ALLY_AB.has(ab.t) || ['heal_all','regen','regen_all','def_buff_all','def_buff_self','revive'].includes(ab.t);
      let target, score;
      if (isSupp) {
        const mw = alive.reduce((a,b) => (a.hp/a.maxHp)<(b.hp/b.maxHp)?a:b);
        if (mw.hp/mw.maxHp > 0.75 && i!==0) continue;
        target = mw; score = (1-mw.hp/mw.maxHp)*100 + i*30;
      } else if (AUTO_AB.has(ab.t)) {
        target = null; score = (ab.m||1) * char.atk * (i+1) * 8;
      } else {
        const exec = ab.t==='execute' ? enemies.find(e=>e.hp/e.maxHp<0.3) : null;
        target = exec || enemies.reduce((a,b)=>a.hp<b.hp?a:b);
        score = exec ? 99999 : (ab.m||1)*char.atk*(i+1);
      }
      if (score > bestScore) { bestScore=score; bestChar=char; bestAbIdx=i; bestTarget=target; }
    }
  }
  if (!bestChar) { bestChar=alive[0]; bestAbIdx=0; bestTarget=enemies[0]; }
  return { charId:bestChar.id, abIdx:bestAbIdx, targetId:bestTarget?.id||null };
}

function execAction(prev, charId, abIdx, targetId) {
  const teams = prev.teams.map(t => t.map(c => ({...c, status:[...c.status], cds:[...c.cds]})));
  const cur = prev.turn, opp = 1-cur;
  const log = [];
  const charRef = teams[cur].find(c=>c.id===charId);
  if (!charRef) return prev;
  const ab = charRef.ab[abIdx];
  charRef.cds[abIdx] = ab.cd;
  for (let i=0;i<charRef.cds.length;i++) if(i!==abIdx&&charRef.cds[i]>0) charRef.cds[i]--;

  const myAlive = teams[cur].filter(c=>c.alive);
  const oppAlive = teams[opp].filter(c=>c.alive);
  const mut = (id) => { for(const t of teams){const r=t.find(c=>c.id===id);if(r)return r;} return null; };
  const targetRef = targetId ? mut(targetId) : null;

  const hit = (t, d) => {
    if (!t) return 0;
    let damage=Math.max(0,d), sh=0;
    if(t.shield>0){sh=Math.min(t.shield,damage);damage-=sh;t.shield-=sh;}
    const actual=Math.min(t.hp,damage); t.hp=Math.max(0,t.hp-damage); t.alive=t.hp>0;
    if(actual>0) log.push(`${charRef.name} hit ${t.name} for ${actual}`);
    if(!t.alive) log.push(`${t.name} defeated!`);
    return actual;
  };
  const heal = (t, v) => {
    if(!t||!t.alive) return;
    const b=t.hp; t.hp=Math.min(t.maxHp,t.hp+v);
    if(t.hp-b>0) log.push(`${t.name} healed ${t.hp-b} HP`);
  };

  switch(ab.t) {
    case 'dmg': case 'pierce': if(targetRef) hit(mut(targetId),calcD(charRef,targetRef,ab)); break;
    case 'multi': if(targetRef){const base=Math.max(1,Math.floor(charRef.atk*charRef.atkM*ab.m-targetRef.def*targetRef.defM*0.5));const ph=Math.floor(base/(ab.hits||1));for(let i=0;i<(ab.hits||1);i++)hit(mut(targetId),ph);} break;
    case 'aoe': for(const e of [...oppAlive]) hit(mut(e.id),calcD(charRef,e,ab)); break;
    case 'lifesteal': if(targetRef){const d=hit(mut(targetId),calcD(charRef,targetRef,ab));heal(mut(charRef.id),Math.floor(d*(ab.ls||0.3)));} break;
    case 'dot': if(targetRef){hit(mut(targetId),calcD(charRef,targetRef,ab));const t=mut(targetId);if(t&&t.alive){t.status.push({t:'poison',v:ab.dv||30,turns:ab.dt||3});log.push(`${t.name} poisoned!`);}} break;
    case 'aoe_dot': for(const e of [...oppAlive]){hit(mut(e.id),calcD(charRef,e,ab));const t=mut(e.id);if(t&&t.alive)t.status.push({t:'poison',v:ab.dv||25,turns:ab.dt||3});}log.push('All enemies poisoned!'); break;
    case 'stun': if(targetRef){hit(mut(targetId),calcD(charRef,targetRef,ab));if(Math.random()<(ab.sp||0.25)){const t=mut(targetId);if(t&&t.alive){t.status.push({t:'stun',turns:1});log.push(`${t.name} stunned!`);}}} break;
    case 'aoe_stun': for(const e of [...oppAlive]){hit(mut(e.id),calcD(charRef,e,ab));if(Math.random()<0.4){const t=mut(e.id);if(t&&t.alive)t.status.push({t:'stun',turns:1});}}log.push('Earthquake! Enemies may be stunned!'); break;
    case 'shield_ally': {const t=targetRef?mut(targetId):myAlive[0]?mut(myAlive[0].id):null;if(t){t.shield+=(ab.sv||250);log.push(`${t.name} +${ab.sv||250} shield!`);}} break;
    case 'heal': {const t=targetRef?mut(targetId):myAlive.length?mut(myAlive.reduce((a,b)=>a.hp<b.hp?a:b).id):null;if(t)heal(t,ab.hv||300);} break;
    case 'heal_all': for(const a of myAlive) heal(mut(a.id),ab.hv||300); break;
    case 'regen': {const t=targetRef?mut(targetId):myAlive[0]?mut(myAlive[0].id):null;if(t&&t.alive){t.status.push({t:'regen',v:ab.hv||100,turns:ab.dt||3});log.push(`${t.name} regenerating!`);}} break;
    case 'regen_all': for(const a of myAlive){const t=mut(a.id);if(t)t.status.push({t:'regen',v:ab.hv||150,turns:ab.dt||3});}log.push('All allies regenerating!'); break;
    case 'revive': {const dead=teams[cur].find(c=>!c.alive);if(dead){const t=mut(dead.id);t.hp=Math.floor(t.maxHp*(ab.rv||0.5));t.alive=true;log.push(`${dead.name} revived!`);}else log.push('No ally to revive!');} break;
    case 'taunt': for(const e of oppAlive){const t=mut(e.id);if(t)t.taunted=charRef.id;}log.push(`${charRef.name} taunts all enemies!`); break;
    case 'atk_buff': {const me=mut(charRef.id);if(me){me.status.push({t:'atk_buff',v:ab.bv||1.8,turns:ab.dt||3});log.push(`${me.name} enters berserker!`);}} break;
    case 'def_buff_self': {const me=mut(charRef.id);if(me){me.status.push({t:'def_buff',v:ab.dv||2.0,turns:ab.dt||3});log.push(`${me.name} hardens armor!`);}} break;
    case 'def_buff_all': for(const a of myAlive){const t=mut(a.id);if(t)t.status.push({t:'def_buff',v:ab.bv||1.6,turns:ab.dt||2});}log.push('All allies defense boosted!'); break;
    case 'atk_debuff': if(targetRef){const t=mut(targetId);if(t&&t.alive){t.status.push({t:'atk_buff',v:ab.dv||0.6,turns:ab.dt||3});log.push(`${t.name} attack weakened!`);}} break;
    case 'execute': if(targetRef){const t=mut(targetId);if(t){const d=(t.hp/t.maxHp)<0.3?t.hp+99999:calcD(charRef,t,ab);hit(t,d);}} break;
    case 'dmg_heal': if(targetRef){const d=hit(mut(targetId),calcD(charRef,targetRef,ab));for(const a of myAlive) heal(mut(a.id),ab.hv||200);} break;
    case 'aoe_heal': for(const e of [...oppAlive]) hit(mut(e.id),calcD(charRef,e,ab)); for(const a of myAlive) heal(mut(a.id),ab.hv||300); break;
    default: if(targetRef) hit(mut(targetId),calcD(charRef,targetRef,ab));
  }

  teams.forEach(t=>t.forEach(c=>{c.alive=c.hp>0;}));
  if (!teams[0].some(c=>c.alive)||!teams[1].some(c=>c.alive)) {
    return {...prev,teams,phase:'done',winner:teams[0].some(c=>c.alive)?0:1,log:[...prev.log,...log].slice(-12),round:prev.round+1};
  }

  const next = 1-cur;
  teams[next] = teams[next].map(c => {
    if(!c.alive) return c;
    let hp=c.hp,atkM=1,defM=1,sil=Math.max(0,c.silenced-1);
    const st=[];
    for(const s of c.status){
      const r=s.turns-1;
      if(s.t==='poison'){hp=Math.max(0,hp-s.v);if(r>0)st.push({...s,turns:r});}
      else if(s.t==='regen'){hp=Math.min(c.maxHp,hp+s.v);if(r>0)st.push({...s,turns:r});}
      else if(s.t==='atk_buff'){atkM=s.v;if(r>0)st.push({...s,turns:r});}
      else if(s.t==='def_buff'){defM=s.v;if(r>0)st.push({...s,turns:r});}
      else if(s.t==='stun'&&r>0)st.push({...s,turns:r});
    }
    return {...c,hp:Math.max(0,hp),alive:Math.max(0,hp)>0,status:st,atkM,defM,silenced:sil};
  });

  teams.forEach(t=>t.forEach(c=>{c.alive=c.hp>0;}));
  if(!teams[0].some(c=>c.alive)||!teams[1].some(c=>c.alive)) {
    return {...prev,teams,phase:'done',winner:teams[0].some(c=>c.alive)?0:1,log:[...prev.log,...log,'Status dealt fatal damage!'].slice(-12),round:prev.round+1};
  }
  return {...prev,teams,turn:next,phase:'charSelect',activeChar:null,activeAbIdx:null,activeAb:null,
    log:[...prev.log,...log].slice(-12),round:prev.round+1,showItems:false,selectedItem:null};
}

export default function CardBattle() {
  const [screen, setScreen] = useState('home');
  const [gold, setGold] = useState(1000);
  const [inventory, setInventory] = useState([]);
  const [customChars, setCustomChars] = useState([]);
  const [gameMode, setGameMode] = useState('ai');
  const [p1Team, setP1Team] = useState([]);
  const [p2Team, setP2Team] = useState([]);
  const [draftPhase, setDraftPhase] = useState(1);
  const [battle, setBattle] = useState(null);
  const [result, setResult] = useState(null);
  const [rosterSel, setRosterSel] = useState(null);
  const [createForm, setCreateForm] = useState({
    name:'', role:'assassin', weapon:'', hp:900, atk:110, def:70, spd:80, lore:'',
    ab:[{n:'Basic Attack',t:'dmg',m:1.0,cd:0,info:'Basic attack'},{n:'Special',t:'dmg',m:2.0,cd:2,info:'Special attack'},{n:'Ultimate',t:'dmg',m:3.5,cd:5,info:'Ultimate ability'}]
  });
  const goldRef = useRef(gold);
  useEffect(()=>{goldRef.current=gold;},[gold]);

  useEffect(()=>{
    (async()=>{
      try {
        const g=await window.storage.get('cg_gold'); if(g)setGold(+g.value);
        const inv=await window.storage.get('cg_inv'); if(inv)setInventory(JSON.parse(inv.value));
        const cc=await window.storage.get('cg_custom'); if(cc)setCustomChars(JSON.parse(cc.value));
      } catch(e){}
    })();
  },[]);

  const saveG = async(v)=>{setGold(v);try{await window.storage.set('cg_gold',String(v));}catch(e){}};
  const saveInv = async(v)=>{setInventory(v);try{await window.storage.set('cg_inv',JSON.stringify(v));}catch(e){}};
  const saveCC = async(v)=>{setCustomChars(v);try{await window.storage.set('cg_custom',JSON.stringify(v));}catch(e){}};

  useEffect(()=>{
    if(!battle||battle.phase!=='done') return;
    const won=battle.winner===0;
    const earned=won?200:50;
    saveG(goldRef.current+earned);
    setResult(won?'win':'lose');
    const t=setTimeout(()=>setScreen('result'),700);
    return()=>clearTimeout(t);
  },[battle?.phase, battle?.winner]);

  useEffect(()=>{
    if(gameMode!=='ai'||!battle||battle.turn!==1||battle.phase!=='charSelect') return;
    const t=setTimeout(()=>{
      setBattle(prev=>{
        if(!prev||prev.turn!==1||prev.phase!=='charSelect') return prev;
        const action=doAI(prev.teams[1],prev.teams[0]);
        if(!action) return prev;
        return execAction(prev,action.charId,action.abIdx,action.targetId);
      });
    },950);
    return()=>clearTimeout(t);
  },[battle?.round, battle?.turn, battle?.phase, gameMode]);

  const allChars = [...CHARS, ...customChars];

  function startDraft(mode) { setGameMode(mode); setP1Team([]); setP2Team([]); setDraftPhase(1); setScreen('draft'); }

  function confirmDraft() {
    if(draftPhase===1&&gameMode==='pvp'){setDraftPhase(2);setP2Team([]);return;}
    let team2 = gameMode==='pvp' ? p2Team : (()=>{
      const roles=Object.keys(ROLE).sort(()=>Math.random()-0.5).slice(0,3);
      return roles.map(r=>{const opts=allChars.filter(c=>c.role===r);return opts[Math.floor(Math.random()*opts.length)];}).filter(Boolean);
    })();
    const first=p1Team[0].spd>=(team2[0]?.spd||0)?0:1;
    const p1Items=inventory.map(id=>ITEMS.find(it=>it.id===id)).filter(Boolean);
    setBattle({teams:[p1Team.map(c=>initBC(c,0)),team2.map(c=>initBC(c,1))],turn:first,phase:'charSelect',
      activeChar:null,activeAbIdx:null,activeAb:null,
      log:[`Battle start! ${first===0?'Your team':'Enemy team'} goes first (higher speed)!`],
      p1Items,round:0,showItems:false,selectedItem:null,winner:null});
    setResult(null); setScreen('battle');
  }

  function handleCharSelect(char) {
    if(!battle||battle.phase!=='charSelect') return;
    if(char.team!==battle.turn||!char.alive) return;
    const stun=char.status.find(s=>s.t==='stun');
    if(stun){setBattle(p=>({...p,log:[...p.log,`${char.name} is stunned! Turn skipped.`].slice(-12),turn:1-p.turn,round:p.round+1,phase:'charSelect'}));return;}
    setBattle(p=>({...p,phase:'abilitySelect',activeChar:char.id}));
  }

  function handleAbilitySelect(abIdx) {
    if(!battle||battle.phase!=='abilitySelect') return;
    const char=[...battle.teams[0],...battle.teams[1]].find(c=>c.id===battle.activeChar);
    if(!char) return;
    if(char.cds[abIdx]>0){setBattle(p=>({...p,log:[...p.log,`On cooldown! (${char.cds[abIdx]}t remaining)`].slice(-12)}));return;}
    if(char.silenced>0&&abIdx>0){setBattle(p=>({...p,log:[...p.log,'Silenced! Only basic attack available.'].slice(-12)}));return;}
    const ab=char.ab[abIdx];
    if(AUTO_AB.has(ab.t)){setBattle(p=>execAction(p,char.id,abIdx,null));}
    else{setBattle(p=>({...p,phase:'targetSelect',activeAbIdx:abIdx,activeAb:ab}));}
  }

  function handleTargetSelect(targetId) {
    if(!battle||battle.phase!=='targetSelect') return;
    setBattle(p=>execAction(p,p.activeChar,p.activeAbIdx,targetId));
  }

  function handleItemClick(item) {
    const autoItems=['heal_all','aoe_dmg'];
    if(autoItems.includes(item.t)){applyItem(item,null);}
    else{setBattle(p=>({...p,selectedItem:item,phase:'itemTarget',activeAb:{t:item.t,info:item.info},showItems:false}));}
  }

  function applyItem(item, targetId) {
    setBattle(prev=>{
      const teams=prev.teams.map(t=>t.map(c=>({...c,status:[...c.status]})));
      const cur=prev.turn, opp=1-cur;
      const myAlive=teams[cur].filter(c=>c.alive), oppAlive=teams[opp].filter(c=>c.alive);
      const log=[];
      const mut=(id)=>{for(const t of teams){const r=t.find(c=>c.id===id);if(r)return r;}return null;};
      const target=targetId?mut(targetId):null;
      const applyH=(t,v)=>{if(!t||!t.alive)return;const b=t.hp;t.hp=Math.min(t.maxHp,t.hp+v);if(t.hp-b>0)log.push(`Healed ${t.name} ${t.hp-b} HP`);};
      const applyD=(t,d)=>{if(!t)return;let sh=0;if(t.shield>0){sh=Math.min(t.shield,d);d-=sh;t.shield-=sh;}t.hp=Math.max(0,t.hp-d);t.alive=t.hp>0;};
      switch(item.t){
        case 'heal': applyH(target,item.v||300); break;
        case 'full_heal': if(target){target.hp=target.maxHp;log.push(`${target.name} fully healed!`);} break;
        case 'heal_all': myAlive.forEach(c=>applyH(mut(c.id),item.v||200)); break;
        case 'shield': if(target){target.shield+=(item.v||400);log.push(`${target.name} +${item.v||400} shield!`);} break;
        case 'atk_buff': if(target){target.status.push({t:'atk_buff',v:item.v||1.5,turns:item.turns||2});log.push('Attack boosted!');} break;
        case 'def_buff': if(target){target.status.push({t:'def_buff',v:item.v||1.5,turns:item.turns||2});log.push('Defense boosted!');} break;
        case 'dot': if(target){target.status.push({t:'poison',v:item.v||80,turns:item.turns||3});log.push(`${target.name} poisoned!`);} break;
        case 'aoe_dmg': oppAlive.forEach(c=>{applyD(mut(c.id),item.v||300);});log.push(`Bomb! ${item.v||300} dmg to all enemies!`); break;
        case 'revive': {const dead=teams[cur].find(c=>!c.alive);if(dead){const t=mut(dead.id);t.hp=Math.floor(t.maxHp*0.5);t.alive=true;log.push(`${dead.name} revived!`);}} break;
        case 'silence': if(target){target.silenced=(item.v||2);log.push(`${target.name} silenced for ${item.v||2} turns!`);} break;
      }
      const newP1Items=[...prev.p1Items];const ii=newP1Items.findIndex(it=>it.id===item.id);if(ii>=0)newP1Items.splice(ii,1);
      const invCopy=[...inventory];const ivi=invCopy.indexOf(item.id);if(ivi>=0)invCopy.splice(ivi,1);
      saveInv(invCopy);
      teams.forEach(t=>t.forEach(c=>{c.alive=c.hp>0;}));
      if(!teams[0].some(c=>c.alive)||!teams[1].some(c=>c.alive)){
        return {...prev,teams,phase:'done',winner:teams[0].some(c=>c.alive)?0:1,log:[...prev.log,...log].slice(-12),p1Items:newP1Items};
      }
      const next=1-cur;
      return {...prev,teams,turn:next,phase:'charSelect',activeChar:null,activeAbIdx:null,activeAb:null,selectedItem:null,showItems:false,
        log:[...prev.log,...log].slice(-12),p1Items:newP1Items,round:prev.round+1};
    });
  }

  const S = {
    btn:(c='#54a0ff')=>({background:'transparent',border:`1.5px solid ${c}`,color:c,borderRadius:8,padding:'7px 14px',cursor:'pointer',fontWeight:500,fontSize:13}),
    card:{background:'var(--color-background-secondary)',border:'0.5px solid var(--color-border-tertiary)',borderRadius:12,padding:14},
    tag:(role)=>({display:'inline-flex',alignItems:'center',gap:3,padding:'3px 8px',background:ROLE[role]?.bg||'transparent',border:`1px solid ${ROLE[role]?.color||'#888'}`,borderRadius:20,fontSize:10,color:ROLE[role]?.color||'#888'}),
  };

  // --- HOME ---
  if(screen==='home') return(
    <div style={{padding:'1.5rem 1rem',maxWidth:560,margin:'0 auto'}}>
      <h2 className="sr-only">CLASH Card Battle — Main Menu</h2>
      <div style={{textAlign:'center',marginBottom:'1.5rem'}}>
        <div style={{fontSize:10,letterSpacing:6,color:'var(--color-text-tertiary)',marginBottom:6,textTransform:'uppercase'}}>Tactical Card Battle</div>
        <div style={{fontSize:42,fontWeight:500,color:'var(--color-text-primary)',letterSpacing:-2,lineHeight:1}}>CLASH</div>
        <div style={{fontSize:12,color:'var(--color-text-secondary)',marginTop:5}}>3v3 · 5 Roles · 15 Characters · Items & Abilities</div>
      </div>
      <div style={{display:'flex',justifyContent:'center',gap:10,marginBottom:'1.5rem'}}>
        {[[gold,'ti-coin','Gold','#ffa502'],[inventory.length,'ti-backpack','Items','#54a0ff'],[allChars.length,'ti-users','Characters','#2ed573']].map(([v,ic,lb,c])=>(
          <div key={lb} style={{...S.card,padding:'6px 12px',display:'flex',alignItems:'center',gap:6}}>
            <i className={`ti ${ic}`} style={{fontSize:14,color:c}} aria-hidden="true"/>
            <span style={{fontWeight:500,color:'var(--color-text-primary)',fontSize:14}}>{v}</span>
            <span style={{fontSize:10,color:'var(--color-text-secondary)'}}>{lb}</span>
          </div>
        ))}
      </div>
      <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:10,marginBottom:10}}>
        {[{mode:'ai',icon:'ti-robot',label:'VS AI',sub:'Battle the computer',col:'#54a0ff'},{mode:'pvp',icon:'ti-users',label:'1v1 Friends',sub:'Hotseat on same device',col:'#c44dff'}].map(({mode,icon,label,sub,col})=>(
          <button key={mode} onClick={()=>startDraft(mode)} style={{...S.card,border:`1.5px solid ${col}`,cursor:'pointer',textAlign:'center',padding:20,display:'block',width:'100%'}}>
            <i className={`ti ${icon}`} style={{fontSize:28,color:col,display:'block',marginBottom:8}} aria-hidden="true"/>
            <div style={{fontWeight:500,color:'var(--color-text-primary)',fontSize:15}}>{label}</div>
            <div style={{fontSize:11,color:'var(--color-text-secondary)',marginTop:3}}>{sub}</div>
          </button>
        ))}
      </div>
      <div style={{display:'grid',gridTemplateColumns:'repeat(3,1fr)',gap:10,marginBottom:'1.5rem'}}>
        {[{s:'store',icon:'ti-shopping-cart',label:'Store',col:'#2ed573'},{s:'roster',icon:'ti-cards',label:'Roster',col:'#ff9f43'},{s:'create',icon:'ti-user-plus',label:'Create',col:'#ff4d6d'}].map(({s,icon,label,col})=>(
          <button key={s} onClick={()=>setScreen(s)} style={{...S.card,cursor:'pointer',textAlign:'center',padding:14,display:'block',width:'100%'}}>
            <i className={`ti ${icon}`} style={{fontSize:20,color:col,display:'block',marginBottom:5}} aria-hidden="true"/>
            <div style={{fontSize:12,fontWeight:500,color:'var(--color-text-primary)'}}>{label}</div>
          </button>
        ))}
      </div>
      <div style={S.card}>
        <div style={{fontSize:11,color:'var(--color-text-tertiary)',marginBottom:8}}>How to play</div>
        <div style={{display:'flex',flexWrap:'wrap',gap:5,marginBottom:8}}>
          {Object.entries(ROLE).map(([k,r])=>(
            <span key={k} style={S.tag(k)}><i className={`ti ${r.icon}`} style={{fontSize:10}} aria-hidden="true"/> {r.name}</span>
          ))}
        </div>
        <div style={{fontSize:11,color:'var(--color-text-tertiary)',lineHeight:1.6}}>
          Pick 3 characters from different roles · Each has unique weapons + 3 abilities · Use items during battle · Win gold to buy more items
        </div>
      </div>
    </div>
  );

  // --- DRAFT ---
  if(screen==='draft') {
    const curT=draftPhase===1?p1Team:p2Team;
    const setCurT=draftPhase===1?setP1Team:setP2Team;
    const canPick=(c)=>!curT.find(x=>x.id===c.id)&&!curT.find(x=>x.role===c.role)&&curT.length<3;
    return(
      <div style={{padding:'1rem',maxWidth:680,margin:'0 auto'}}>
        <h2 className="sr-only">Team Draft</h2>
        <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:14}}>
          <button onClick={()=>setScreen('home')} style={S.btn()}><i className="ti ti-arrow-left" aria-hidden="true"/> Back</button>
          <div style={{fontSize:14,fontWeight:500,color:'var(--color-text-primary)'}}>{gameMode==='pvp'?`Player ${draftPhase} — `:''}Pick Team ({curT.length}/3)</div>
          <button onClick={confirmDraft} disabled={curT.length!==3} style={{...S.btn('#2ed573'),opacity:curT.length===3?1:0.4}}>
            {draftPhase===1&&gameMode==='pvp'?'Next':'Fight'} <i className="ti ti-arrow-right" aria-hidden="true"/>
          </button>
        </div>
        <div style={{display:'grid',gridTemplateColumns:'repeat(3,1fr)',gap:8,marginBottom:12}}>
          {[0,1,2].map(i=>{
            const c=curT[i];
            if(!c) return(<div key={i} style={{...S.card,textAlign:'center',padding:16,border:'1px dashed var(--color-border-tertiary)'}}>
              <i className="ti ti-plus" style={{fontSize:18,color:'var(--color-text-tertiary)'}} aria-hidden="true"/>
              <div style={{fontSize:11,color:'var(--color-text-tertiary)',marginTop:4}}>Empty slot</div>
            </div>);
            const r=ROLE[c.role];
            return(<div key={i} style={{...S.card,borderColor:r.color,position:'relative',padding:10}}>
              <button onClick={()=>setCurT(p=>p.filter(x=>x.id!==c.id))} style={{position:'absolute',top:5,right:5,background:'none',border:'none',cursor:'pointer',color:'var(--color-text-tertiary)',fontSize:14,padding:0}}>
                <i className="ti ti-x" aria-hidden="true"/>
              </button>
              <div style={{fontSize:10,color:r.color,marginBottom:2}}><i className={`ti ${r.icon}`} style={{fontSize:10}} aria-hidden="true"/> {r.name}</div>
              <div style={{fontWeight:500,fontSize:13,color:'var(--color-text-primary)'}}>{c.name}</div>
              <div style={{fontSize:10,color:'var(--color-text-secondary)'}}>{c.weapon}</div>
            </div>);
          })}
        </div>
        <div style={{display:'flex',flexWrap:'wrap',gap:5,marginBottom:10}}>
          {Object.entries(ROLE).map(([k,r])=>{
            const used=curT.find(c=>c.role===k);
            return<span key={k} style={{...S.tag(k),opacity:used?0.4:1}}><i className={`ti ${r.icon}`} style={{fontSize:9}} aria-hidden="true"/> {r.name}{used?' ✓':''}</span>;
          })}
        </div>
        <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fill,minmax(150px,1fr))',gap:8}}>
          {allChars.map(char=>{
            const sel=!!curT.find(c=>c.id===char.id);
            const ok=canPick(char);
            const r=ROLE[char.role]||ROLE.fighter;
            return(<div key={char.id} onClick={()=>ok&&setCurT(p=>[...p,char])}
              style={{...S.card,border:`1.5px solid ${sel?r.color:'var(--color-border-tertiary)'}`,background:sel?r.bg:'var(--color-background-secondary)',
                cursor:ok?'pointer':'default',opacity:(!ok&&!sel)?0.45:1,transition:'border-color 0.12s,background 0.12s'}}>
              <div style={{display:'flex',alignItems:'center',gap:3,marginBottom:5}}>
                <i className={`ti ${r.icon}`} style={{fontSize:11,color:r.color}} aria-hidden="true"/>
                <span style={{fontSize:9,color:r.color}}>{r.name}</span>
                {char.custom&&<span style={{fontSize:8,color:'#2ed573',marginLeft:'auto'}}>Custom</span>}
              </div>
              <div style={{fontWeight:500,fontSize:14,color:'var(--color-text-primary)'}}>{char.name}</div>
              <div style={{fontSize:10,color:'var(--color-text-secondary)',marginBottom:6}}>{char.weapon}</div>
              <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:3}}>
                {[['HP',char.hp],['ATK',char.atk],['DEF',char.def],['SPD',char.spd]].map(([k,v])=>(
                  <div key={k} style={{background:'var(--color-background-tertiary)',borderRadius:4,padding:'2px 0',textAlign:'center'}}>
                    <div style={{fontSize:8,color:'var(--color-text-tertiary)'}}>{k}</div>
                    <div style={{fontSize:11,fontWeight:500,color:'var(--color-text-primary)'}}>{v}</div>
                  </div>
                ))}
              </div>
              <div style={{marginTop:5,fontSize:9,color:'var(--color-text-tertiary)',lineHeight:1.3}}>
                {char.ab.map(a=>a.n).join(' · ')}
              </div>
            </div>);
          })}
        </div>
      </div>
    );
  }

  // --- BATTLE ---
  if(screen==='battle'&&battle) {
    const {teams,turn,phase,activeChar,activeAb,p1Items,log,showItems,selectedItem}=battle;
    const allFlat=[...teams[0],...teams[1]];
    const activeCharObj=allFlat.find(c=>c.id===activeChar);
    const isHuman=gameMode==='pvp'||turn===0;

    const getValidTargets=(ab)=>{
      if(!ab) return null;
      if(ab.t==='revive') return teams[turn].filter(c=>!c.alive);
      if(ALLY_AB.has(ab.t)) return teams[turn].filter(c=>c.alive);
      return teams[1-turn].filter(c=>c.alive);
    };
    const itemTargets=(item)=>{
      if(!item) return null;
      if(item.t==='revive') return teams[turn].filter(c=>!c.alive);
      if(['heal','full_heal','shield','atk_buff','def_buff'].includes(item.t)) return teams[turn].filter(c=>c.alive);
      if(['dot','silence'].includes(item.t)) return teams[1-turn].filter(c=>c.alive);
      return null;
    };
    const validT=phase==='targetSelect'&&activeAb?getValidTargets(activeAb):phase==='itemTarget'&&selectedItem?itemTargets(selectedItem):null;

    const BCard=({char})=>{
      const r=ROLE[char.role]||ROLE.fighter;
      const hp=char.hp/char.maxHp*100;
      const clickable=(phase==='charSelect'&&char.team===turn&&char.alive&&isHuman)||((phase==='targetSelect'||phase==='itemTarget')&&validT?.find(c=>c.id===char.id));
      const highlighted=!!(validT?.find(c=>c.id===char.id));
      const active=char.id===activeChar;
      const stcols={poison:'#2ed573',regen:'#54d070',atk_buff:'#ffa502',def_buff:'#54a0ff',stun:'#ff9f43'};
      const stlbl={poison:'Psn',regen:'Reg',atk_buff:'ATK+',def_buff:'DEF+',stun:'Stun'};
      return(
        <div onClick={()=>{
          if(phase==='charSelect'&&char.team===turn&&char.alive&&isHuman) handleCharSelect(char);
          else if(phase==='targetSelect'&&validT?.find(c=>c.id===char.id)) handleTargetSelect(char.id);
          else if(phase==='itemTarget'&&validT?.find(c=>c.id===char.id)) applyItem(selectedItem,char.id);
        }} style={{...S.card,padding:10,marginBottom:8,
          border:`1.5px solid ${active?r.color:highlighted?'#ffa502':'var(--color-border-tertiary)'}`,
          background:active?r.bg:highlighted?'rgba(255,165,2,0.08)':'var(--color-background-secondary)',
          cursor:clickable?'pointer':'default',opacity:!char.alive?0.3:1,transition:'border-color 0.12s,background 0.12s',position:'relative'}}>
          <div style={{display:'flex',justifyContent:'space-between',marginBottom:3}}>
            <span style={{fontSize:9,color:r.color}}><i className={`ti ${r.icon}`} style={{fontSize:9}} aria-hidden="true"/> {r.name}</span>
            {char.shield>0&&<span style={{fontSize:9,color:'#54a0ff'}}><i className="ti ti-shield" style={{fontSize:9}} aria-hidden="true"/> {char.shield}</span>}
          </div>
          <div style={{fontWeight:500,fontSize:13,color:'var(--color-text-primary)'}}>{char.name}</div>
          <div style={{fontSize:10,color:'var(--color-text-secondary)',marginBottom:5}}>{char.weapon}</div>
          <div style={{marginBottom:4}}>
            <div style={{display:'flex',justifyContent:'space-between',fontSize:9,color:'var(--color-text-tertiary)',marginBottom:2}}>
              <span>HP</span><span>{char.hp}/{char.maxHp}</span>
            </div>
            <div style={{height:5,background:'var(--color-background-tertiary)',borderRadius:3,overflow:'hidden'}}>
              <div style={{height:'100%',width:`${hp}%`,background:hp>50?'#2ed573':hp>25?'#ffa502':'#ff4d6d',borderRadius:3,transition:'width 0.35s'}}/>
            </div>
          </div>
          <div style={{display:'flex',flexWrap:'wrap',gap:2,marginBottom:3}}>
            {char.status.map((st,i)=>{const c2=stcols[st.t]||'#888';return<span key={i} style={{fontSize:8,color:c2,background:`${c2}22`,borderRadius:10,padding:'1px 4px'}}>{stlbl[st.t]||st.t}{st.turns}</span>;})}
            {char.silenced>0&&<span style={{fontSize:8,color:'#747d8c',background:'#74747d22',borderRadius:10,padding:'1px 4px'}}>Sil{char.silenced}</span>}
          </div>
          <div style={{display:'flex',gap:2}}>
            {char.ab.map((ab,i)=>(
              <div key={i} style={{flex:1,background:'var(--color-background-tertiary)',borderRadius:4,padding:'2px 0',textAlign:'center'}}>
                <div style={{fontSize:7,color:'var(--color-text-tertiary)',overflow:'hidden',whiteSpace:'nowrap',textOverflow:'ellipsis',padding:'0 2px'}}>{ab.n.split(' ')[0]}</div>
                <div style={{fontSize:9,color:char.cds[i]>0?'#ff4d6d':'#2ed573',fontWeight:500}}>{char.cds[i]>0?`${char.cds[i]}t`:'OK'}</div>
              </div>
            ))}
          </div>
          {!char.alive&&<div style={{position:'absolute',inset:0,display:'flex',alignItems:'center',justifyContent:'center',background:'rgba(0,0,0,0.55)',borderRadius:11}}>
            <i className="ti ti-skull" style={{fontSize:22,color:'#555'}} aria-hidden="true"/>
          </div>}
        </div>
      );
    };

    return(
      <div style={{padding:'0.75rem',maxWidth:680,margin:'0 auto'}}>
        <h2 className="sr-only">Battle</h2>
        <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:10}}>
          <div style={{fontSize:11,color:'var(--color-text-secondary)'}}>Round {battle.round+1}</div>
          <div style={{fontSize:12,fontWeight:500,color:turn===0?'#54a0ff':'#ff4d6d'}}>
            {gameMode==='pvp'?`Player ${turn+1}'s Turn`:turn===0?'Your Turn':'AI Thinking...'}
          </div>
          <div style={{fontSize:11,color:'var(--color-text-secondary)'}}><i className="ti ti-coin" style={{fontSize:12,color:'#ffa502'}} aria-hidden="true"/> {gold}g</div>
        </div>
        <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:10,marginBottom:10}}>
          <div>
            <div style={{fontSize:10,fontWeight:turn===0?500:400,color:turn===0?'#54a0ff':'var(--color-text-tertiary)',marginBottom:5}}>
              {gameMode==='pvp'?'Player 1':'Your Team'} {turn===0&&'▶'}
            </div>
            {teams[0].map(c=><BCard key={c.id} char={c}/>)}
          </div>
          <div>
            <div style={{fontSize:10,fontWeight:turn===1?500:400,color:turn===1?'#ff4d6d':'var(--color-text-tertiary)',marginBottom:5}}>
              {gameMode==='pvp'?'Player 2':'Enemy'} {turn===1&&'▶'}
            </div>
            {teams[1].map(c=><BCard key={c.id} char={c}/>)}
          </div>
        </div>
        {isHuman&&(
          <div style={{...S.card,marginBottom:10}}>
            {phase==='charSelect'&&<div style={{fontSize:12,color:'var(--color-text-secondary)',textAlign:'center',padding:'6px 0'}}>
              <i className="ti ti-click" aria-hidden="true"/> Select a character on your team to act
            </div>}
            {phase==='abilitySelect'&&activeCharObj&&(<>
              <div style={{fontSize:11,color:'var(--color-text-secondary)',marginBottom:8}}>{activeCharObj.name} — Choose action:</div>
              <div style={{display:'grid',gridTemplateColumns:'repeat(3,1fr)',gap:6,marginBottom:8}}>
                {activeCharObj.ab.map((ab,i)=>{
                  const onCd=activeCharObj.cds[i]>0, sil=activeCharObj.silenced>0&&i>0;
                  return(<button key={i} onClick={()=>!onCd&&!sil&&handleAbilitySelect(i)}
                    style={{...S.card,padding:8,cursor:onCd||sil?'default':'pointer',textAlign:'left',
                      border:`1.5px solid ${onCd||sil?'var(--color-border-tertiary)':'#54a0ff'}`,opacity:onCd||sil?0.5:1}}>
                    <div style={{fontWeight:500,fontSize:12,color:'var(--color-text-primary)',marginBottom:2}}>{ab.n}</div>
                    <div style={{fontSize:10,color:'var(--color-text-secondary)',marginBottom:3}}>{ab.info}</div>
                    <div style={{fontSize:9,color:onCd?'#ff4d6d':sil?'#747d8c':'#2ed573'}}>
                      {onCd?`CD: ${activeCharObj.cds[i]} turns`:sil?'Silenced':'Ready'}{!onCd&&!sil&&ab.cd>0?` · CD: ${ab.cd}t`:''}
                    </div>
                  </button>);
                })}
              </div>
              <div style={{display:'flex',gap:6,flexWrap:'wrap'}}>
                <button onClick={()=>setBattle(p=>({...p,phase:'charSelect',activeChar:null}))} style={S.btn('#747d8c')}>Cancel</button>
                {p1Items.length>0&&<button onClick={()=>setBattle(p=>({...p,showItems:!p.showItems}))} style={S.btn('#ffa502')}>
                  <i className="ti ti-backpack" aria-hidden="true"/> Items ({p1Items.length})
                </button>}
              </div>
            </>)}
            {phase==='targetSelect'&&(<div style={{border:'1.5px solid #ffa502',borderRadius:8,padding:'8px 10px'}}>
              <div style={{fontSize:12,fontWeight:500,color:'#ffa502',marginBottom:3}}>{activeAb?.n||''} — Select target</div>
              <div style={{fontSize:11,color:'var(--color-text-secondary)',marginBottom:6}}>{activeAb?.info||''}</div>
              <button onClick={()=>setBattle(p=>({...p,phase:'abilitySelect'}))} style={S.btn('#747d8c')}>Cancel</button>
            </div>)}
            {phase==='itemTarget'&&selectedItem&&(<div style={{border:`1.5px solid ${selectedItem.col}`,borderRadius:8,padding:'8px 10px'}}>
              <div style={{fontSize:12,fontWeight:500,color:selectedItem.col,marginBottom:3}}>
                <i className={`ti ${selectedItem.icon}`} style={{fontSize:12}} aria-hidden="true"/> {selectedItem.name} — Select target
              </div>
              <div style={{fontSize:11,color:'var(--color-text-secondary)',marginBottom:6}}>{selectedItem.info}</div>
              <button onClick={()=>setBattle(p=>({...p,phase:'abilitySelect',selectedItem:null}))} style={S.btn('#747d8c')}>Cancel</button>
            </div>)}
          </div>
        )}
        {showItems&&isHuman&&(
          <div style={{...S.card,marginBottom:10}}>
            <div style={{fontSize:11,color:'var(--color-text-secondary)',marginBottom:8}}>Use Item (ends your turn):</div>
            <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fill,minmax(130px,1fr))',gap:6}}>
              {p1Items.map((item,idx)=>(
                <button key={idx} onClick={()=>handleItemClick(item)}
                  style={{...S.card,padding:8,cursor:'pointer',border:`1px solid ${item.col}50`,textAlign:'left',display:'block'}}>
                  <i className={`ti ${item.icon}`} style={{fontSize:14,color:item.col}} aria-hidden="true"/>
                  <div style={{fontSize:11,fontWeight:500,color:'var(--color-text-primary)',marginTop:2}}>{item.name}</div>
                  <div style={{fontSize:9,color:'var(--color-text-secondary)'}}>{item.info}</div>
                </button>
              ))}
            </div>
          </div>
        )}
        <div style={{...S.card,padding:10}}>
          <div style={{fontSize:10,color:'var(--color-text-tertiary)',marginBottom:5}}>Battle Log</div>
          {[...log].reverse().map((entry,i)=>(
            <div key={i} style={{fontSize:11,color:i===0?'var(--color-text-primary)':'var(--color-text-tertiary)',padding:'2px 0',borderBottom:'0.5px solid var(--color-border-tertiary)'}}>
              {entry}
            </div>
          ))}
        </div>
      </div>
    );
  }

  // --- STORE ---
  if(screen==='store') return(
    <div style={{padding:'1rem',maxWidth:600,margin:'0 auto'}}>
      <h2 className="sr-only">Item Store</h2>
      <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:14}}>
        <button onClick={()=>setScreen('home')} style={S.btn()}><i className="ti ti-arrow-left" aria-hidden="true"/> Back</button>
        <div style={{fontWeight:500,color:'var(--color-text-primary)'}}>Item Store</div>
        <div style={{display:'flex',alignItems:'center',gap:5}}>
          <i className="ti ti-coin" style={{fontSize:14,color:'#ffa502'}} aria-hidden="true"/>
          <span style={{fontWeight:500,color:'var(--color-text-primary)'}}>{gold}g</span>
        </div>
      </div>
      <div style={{fontSize:11,color:'var(--color-text-secondary)',marginBottom:12}}>
        Items in bag: {inventory.length} · Items carry into your next battle · Win battles to earn gold
      </div>
      <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fill,minmax(172px,1fr))',gap:10}}>
        {ITEMS.map(item=>{
          const cnt=inventory.filter(id=>id===item.id).length;
          const can=gold>=item.cost;
          return(<div key={item.id} style={{...S.card,border:`1px solid ${item.col}40`}}>
            <div style={{display:'flex',alignItems:'center',gap:8,marginBottom:6}}>
              <i className={`ti ${item.icon}`} style={{fontSize:20,color:item.col}} aria-hidden="true"/>
              <div>
                <div style={{fontWeight:500,fontSize:13,color:'var(--color-text-primary)'}}>{item.name}</div>
                {cnt>0&&<div style={{fontSize:9,color:'#2ed573'}}>In bag: {cnt}</div>}
              </div>
            </div>
            <div style={{fontSize:10,color:'var(--color-text-secondary)',marginBottom:8}}>{item.info}</div>
            <div style={{display:'flex',justifyContent:'space-between',alignItems:'center'}}>
              <span style={{fontSize:13,color:'#ffa502',fontWeight:500}}>{item.cost}g</span>
              <button onClick={()=>{if(can){saveG(gold-item.cost);saveInv([...inventory,item.id]);}}}
                disabled={!can} style={{...S.btn('#2ed573'),padding:'4px 12px',fontSize:11,opacity:can?1:0.4}}>Buy</button>
            </div>
          </div>);
        })}
      </div>
    </div>
  );

  // --- ROSTER ---
  if(screen==='roster') return(
    <div style={{padding:'1rem',maxWidth:680,margin:'0 auto'}}>
      <h2 className="sr-only">Character Roster</h2>
      <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:14}}>
        <button onClick={()=>setScreen('home')} style={S.btn()}><i className="ti ti-arrow-left" aria-hidden="true"/> Back</button>
        <div style={{fontWeight:500,color:'var(--color-text-primary)'}}>Roster ({allChars.length})</div>
        <button onClick={()=>setScreen('create')} style={S.btn('#2ed573')}><i className="ti ti-plus" aria-hidden="true"/> New</button>
      </div>
      {Object.entries(ROLE).map(([rk,rv])=>{
        const chars=allChars.filter(c=>c.role===rk);
        return(<div key={rk} style={{marginBottom:18}}>
          <div style={{display:'flex',alignItems:'center',gap:5,marginBottom:8,paddingBottom:5,borderBottom:'0.5px solid var(--color-border-tertiary)'}}>
            <i className={`ti ${rv.icon}`} style={{fontSize:14,color:rv.color}} aria-hidden="true"/>
            <span style={{fontWeight:500,color:rv.color}}>{rv.name}s</span>
            <span style={{fontSize:10,color:'var(--color-text-tertiary)'}}>({chars.length})</span>
          </div>
          <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fill,minmax(155px,1fr))',gap:8}}>
            {chars.map(char=>(
              <div key={char.id} onClick={()=>setRosterSel(rosterSel?.id===char.id?null:char)}
                style={{...S.card,cursor:'pointer',border:`1.5px solid ${rosterSel?.id===char.id?rv.color:'var(--color-border-tertiary)'}`,
                  background:rosterSel?.id===char.id?rv.bg:'var(--color-background-secondary)'}}>
                <div style={{fontWeight:500,fontSize:14,color:'var(--color-text-primary)'}}>{char.name}</div>
                <div style={{fontSize:10,color:'var(--color-text-secondary)',marginBottom:6}}>{char.weapon}</div>
                <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:3,marginBottom:6}}>
                  {[['HP',char.hp],['ATK',char.atk],['DEF',char.def],['SPD',char.spd]].map(([k,v])=>(
                    <div key={k} style={{background:'var(--color-background-tertiary)',borderRadius:4,padding:'2px 0',textAlign:'center'}}>
                      <div style={{fontSize:8,color:'var(--color-text-tertiary)'}}>{k}</div>
                      <div style={{fontSize:11,fontWeight:500,color:'var(--color-text-primary)'}}>{v}</div>
                    </div>
                  ))}
                </div>
                {char.custom&&(
                  <div style={{display:'flex',gap:6,alignItems:'center'}}>
                    <span style={{fontSize:9,color:'#2ed573',background:'rgba(46,213,115,0.15)',borderRadius:10,padding:'1px 6px'}}>Custom</span>
                    <button onClick={e=>{e.stopPropagation();const nc=customChars.filter(c=>c.id!==char.id);saveCC(nc);if(rosterSel?.id===char.id)setRosterSel(null);}}
                      style={{fontSize:9,color:'#ff4d6d',background:'none',border:'none',cursor:'pointer',padding:0}}>Delete</button>
                  </div>
                )}
              </div>
            ))}
          </div>
          {rosterSel&&rosterSel.role===rk&&(
            <div style={{...S.card,marginTop:8,border:`1px solid ${rv.color}`}}>
              <div style={{display:'flex',justifyContent:'space-between',alignItems:'flex-start',marginBottom:4}}>
                <div style={{fontWeight:500,fontSize:15,color:'var(--color-text-primary)'}}>{rosterSel.name}</div>
                <span style={S.tag(rk)}><i className={`ti ${rv.icon}`} style={{fontSize:9}} aria-hidden="true"/> {rv.name}</span>
              </div>
              <div style={{fontSize:11,color:'var(--color-text-secondary)',fontStyle:'italic',marginBottom:10}}>{rosterSel.lore||'No lore.'}</div>
              <div style={{fontSize:11,fontWeight:500,color:'var(--color-text-secondary)',marginBottom:6}}>Abilities:</div>
              {rosterSel.ab.map((ab,i)=>(
                <div key={i} style={{padding:'6px 8px',background:'var(--color-background-tertiary)',borderRadius:6,marginBottom:4}}>
                  <div style={{display:'flex',justifyContent:'space-between',marginBottom:1}}>
                    <span style={{fontWeight:500,fontSize:12,color:'var(--color-text-primary)'}}>{ab.n}</span>
                    <span style={{fontSize:10,color:'var(--color-text-tertiary)'}}>CD: {ab.cd===0?'None':ab.cd+'t'}</span>
                  </div>
                  <div style={{fontSize:11,color:'var(--color-text-secondary)'}}>{ab.info}</div>
                </div>
              ))}
            </div>
          )}
        </div>);
      })}
    </div>
  );

  // --- CREATE ---
  if(screen==='create') {
    const cf=createForm;
    const setCF=setCreateForm;
    const setAb=(i,patch)=>setCF(p=>{const a=[...p.ab];a[i]={...a[i],...patch};return{...p,ab:a};});
    const saveChar=()=>{
      if(!cf.name||!cf.weapon) return;
      const nc={...cf,id:`custom_${Date.now()}`,custom:true};
      saveCC([...customChars,nc]);
      setCF({name:'',role:'assassin',weapon:'',hp:900,atk:110,def:70,spd:80,lore:'',
        ab:[{n:'Basic Attack',t:'dmg',m:1.0,cd:0,info:'Basic attack'},{n:'Special',t:'dmg',m:2.0,cd:2,info:'Special attack'},{n:'Ultimate',t:'dmg',m:3.5,cd:5,info:'Ultimate ability'}]});
      setScreen('roster');
    };
    return(
      <div style={{padding:'1rem',maxWidth:500,margin:'0 auto'}}>
        <h2 className="sr-only">Create Custom Character</h2>
        <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:14}}>
          <button onClick={()=>setScreen('roster')} style={S.btn()}><i className="ti ti-arrow-left" aria-hidden="true"/> Back</button>
          <div style={{fontWeight:500,color:'var(--color-text-primary)'}}>Create Character</div>
          <button onClick={saveChar} disabled={!cf.name||!cf.weapon} style={{...S.btn('#2ed573'),opacity:cf.name&&cf.weapon?1:0.4}}>Save</button>
        </div>
        <div style={{...S.card,marginBottom:12}}>
          <div style={{fontSize:12,color:'var(--color-text-secondary)',marginBottom:10,fontWeight:500}}>Basic Info</div>
          <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:8,marginBottom:8}}>
            <div>
              <label style={{fontSize:11,color:'var(--color-text-secondary)',display:'block',marginBottom:4}}>Name *</label>
              <input value={cf.name} onChange={e=>setCF(p=>({...p,name:e.target.value}))} placeholder="Character name" style={{width:'100%',boxSizing:'border-box',fontSize:13}}/>
            </div>
            <div>
              <label style={{fontSize:11,color:'var(--color-text-secondary)',display:'block',marginBottom:4}}>Weapon *</label>
              <input value={cf.weapon} onChange={e=>setCF(p=>({...p,weapon:e.target.value}))} placeholder="Weapon name" style={{width:'100%',boxSizing:'border-box',fontSize:13}}/>
            </div>
          </div>
          <div style={{marginBottom:8}}>
            <label style={{fontSize:11,color:'var(--color-text-secondary)',display:'block',marginBottom:6}}>Role</label>
            <div style={{display:'flex',flexWrap:'wrap',gap:5}}>
              {Object.entries(ROLE).map(([k,r])=>(
                <button key={k} onClick={()=>setCF(p=>({...p,role:k}))}
                  style={{...S.tag(k),cursor:'pointer',border:`1.5px solid ${cf.role===k?r.color:r.color+'40'}`,background:cf.role===k?r.bg:'transparent'}}>
                  <i className={`ti ${r.icon}`} style={{fontSize:9}} aria-hidden="true"/> {r.name}
                </button>
              ))}
            </div>
          </div>
          <div>
            <label style={{fontSize:11,color:'var(--color-text-secondary)',display:'block',marginBottom:4}}>Lore / Backstory</label>
            <input value={cf.lore} onChange={e=>setCF(p=>({...p,lore:e.target.value}))} placeholder="Character lore..." style={{width:'100%',boxSizing:'border-box',fontSize:13}}/>
          </div>
        </div>
        <div style={{...S.card,marginBottom:12}}>
          <div style={{fontSize:12,color:'var(--color-text-secondary)',marginBottom:10,fontWeight:500}}>Stats</div>
          <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:10}}>
            {[['hp','HP',400,2000,50],['atk','Attack',40,200,5],['def','Defense',15,200,5],['spd','Speed',20,120,5]].map(([key,lb,mn,mx,st])=>(
              <div key={key}>
                <label style={{fontSize:11,color:'var(--color-text-secondary)',display:'flex',justifyContent:'space-between',marginBottom:3}}>
                  <span>{lb}</span><span style={{fontWeight:500,color:'var(--color-text-primary)'}}>{cf[key]}</span>
                </label>
                <input type="range" min={mn} max={mx} step={st} value={cf[key]} onChange={e=>setCF(p=>({...p,[key]:+e.target.value}))} style={{width:'100%'}}/>
              </div>
            ))}
          </div>
        </div>
        <div style={S.card}>
          <div style={{fontSize:12,color:'var(--color-text-secondary)',marginBottom:10,fontWeight:500}}>Abilities (3)</div>
          {cf.ab.map((ab,i)=>(
            <div key={i} style={{marginBottom:10,padding:10,background:'var(--color-background-tertiary)',borderRadius:8}}>
              <div style={{fontSize:11,color:'var(--color-text-tertiary)',marginBottom:6}}>Ability {i+1} {i===0?'(Basic)':i===1?'(Special)':'(Ultimate)'}</div>
              <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:6,marginBottom:6}}>
                <input value={ab.n} onChange={e=>setAb(i,{n:e.target.value})} placeholder="Ability name" style={{fontSize:12}}/>
                <input value={ab.info} onChange={e=>setAb(i,{info:e.target.value})} placeholder="Description" style={{fontSize:12}}/>
              </div>
              <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:6}}>
                <div>
                  <label style={{fontSize:10,color:'var(--color-text-tertiary)',display:'flex',justifyContent:'space-between'}}>
                    <span>Dmg Multiplier</span><span style={{color:'var(--color-text-primary)'}}>{ab.m.toFixed(1)}x</span>
                  </label>
                  <input type="range" min={0.5} max={5.5} step={0.1} value={ab.m} onChange={e=>setAb(i,{m:+e.target.value})} style={{width:'100%'}}/>
                </div>
                <div>
                  <label style={{fontSize:10,color:'var(--color-text-tertiary)',display:'flex',justifyContent:'space-between'}}>
                    <span>Cooldown</span><span style={{color:'var(--color-text-primary)'}}>{ab.cd===0?'None':ab.cd+'t'}</span>
                  </label>
                  <input type="range" min={0} max={6} step={1} value={ab.cd} onChange={e=>setAb(i,{cd:+e.target.value})} style={{width:'100%'}}/>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  // --- RESULT ---
  if(screen==='result') return(
    <div style={{padding:'2rem 1rem',maxWidth:400,margin:'0 auto',textAlign:'center'}}>
      <h2 className="sr-only">Battle Result</h2>
      {result==='win'
        ?<i className="ti ti-trophy" style={{fontSize:64,color:'#ffa502',display:'block',marginBottom:16}} aria-hidden="true"/>
        :<i className="ti ti-skull" style={{fontSize:64,color:'#ff4d6d',display:'block',marginBottom:16}} aria-hidden="true"/>}
      <div style={{fontSize:32,fontWeight:500,color:result==='win'?'#ffa502':'#ff4d6d',marginBottom:8}}>
        {result==='win'?'Victory!':'Defeat'}
      </div>
      <div style={{fontSize:14,color:'var(--color-text-secondary)',marginBottom:24}}>
        {result==='win'?'+200 gold earned!':'+50 gold for fighting'}
      </div>
      <div style={{...S.card,display:'inline-flex',alignItems:'center',gap:8,padding:'8px 20px',marginBottom:20}}>
        <i className="ti ti-coin" style={{fontSize:16,color:'#ffa502'}} aria-hidden="true"/>
        <span style={{fontWeight:500,color:'var(--color-text-primary)',fontSize:16}}>{gold} Gold</span>
      </div>
      <div style={{display:'flex',gap:10,justifyContent:'center'}}>
        <button onClick={()=>{setP1Team([]);setP2Team([]);setDraftPhase(1);setScreen('draft');}} style={S.btn('#54a0ff')}>
          <i className="ti ti-refresh" aria-hidden="true"/> Play Again
        </button>
        <button onClick={()=>setScreen('store')} style={S.btn('#ffa502')}>
          <i className="ti ti-shopping-cart" aria-hidden="true"/> Store
        </button>
        <button onClick={()=>setScreen('home')} style={S.btn('#2ed573')}>
          <i className="ti ti-home" aria-hidden="true"/> Home
        </button>
      </div>
    </div>
  );

  return null;
}
