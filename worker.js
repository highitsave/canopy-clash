const rooms=new Map();
const chars="ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
const maxPlayers=8;
const codeOK=s=>/^[A-Z0-9]{4,6}$/.test(s||"");
function makeCode(){let s="";for(let i=0;i<5;i++)s+=chars[Math.random()*chars.length|0];return s;}
function send(ws,msg){try{if(ws.readyState===1)ws.send(JSON.stringify(msg));}catch{}}
function cleanRoom(code){const r=rooms.get(code);if(r&&!r.players.size)rooms.delete(code);}
function snapshot(r){return [...r.players.values()].map(p=>({id:p.id,pos:p.pos,rot:p.rot,it:p.id===r.it}));}
function broadcast(r,msg){for(const p of r.players.values())send(p.ws,msg);}
function updateRoom(r){broadcast(r,{type:"state",players:snapshot(r),it:r.it});}
function dist2(a,b){return (a[0]-b[0])**2+(a[1]-b[1])**2+(a[2]-b[2])**2;}
function checkTag(r){if(Date.now()<r.tagAt)return;const chaser=r.players.get(r.it);if(!chaser)return;for(const p of r.players.values()){if(p.id!==r.it&&dist2(p.pos,chaser.pos)<1.44){r.it=p.id;r.tagAt=Date.now()+1200;broadcast(r,{type:"tag",it:r.it});break;}}}
function json(body,status=200){return new Response(JSON.stringify(body),{status,headers:{"content-type":"application/json","access-control-allow-origin":"*","cache-control":"no-store"}});}
export default {async fetch(req){const u=new URL(req.url);if(req.method==="OPTIONS")return new Response(null,{headers:{"access-control-allow-origin":"*","access-control-allow-methods":"GET,POST,OPTIONS","access-control-allow-headers":"content-type"}});
if(u.pathname==="/new"){let code;do{code=makeCode();}while(rooms.has(code));rooms.set(code,{players:new Map(),it:null,tagAt:0});return json({room:code});}
if(u.pathname==="/ws"){if(req.headers.get("Upgrade")?.toLowerCase()!=="websocket")return new Response("WebSocket upgrade required",{status:426});const code=(u.searchParams.get("room")||"").toUpperCase();if(!codeOK(code))return new Response("Room code must be 4-6 letters or digits",{status:400});let r=rooms.get(code);if(!r){r={players:new Map(),it:null,tagAt:0};rooms.set(code,r);}if(r.players.size>=maxPlayers)return new Response("Room full (8 players maximum)",{status:409});const pair=new WebSocketPair(),client=pair[0],server=pair[1],id=crypto.randomUUID();server.accept();const p={id,ws:server,pos:[0,0,0],rot:[0,0,0]};r.players.set(id,p);if(!r.it)r.it=id;server.addEventListener("message",ev=>{try{const m=JSON.parse(ev.data);if(m.type==="state"){const s=m.state||{};const pos=Array.isArray(s.pos)?s.pos:Array.isArray(s.p)?s.p:null;const rot=Array.isArray(s.rot)?s.rot:Array.isArray(s.r)?s.r:null;if(pos?.length>=3&&pos.slice(0,3).every(Number.isFinite)&&rot?.length>=3&&rot.slice(0,3).every(Number.isFinite)){p.pos=pos.slice(0,3).map(v=>Math.max(-1000,Math.min(1000,v)));p.rot=rot.slice(0,3).map(v=>Math.max(-1000,Math.min(1000,v)));checkTag(r);updateRoom(r);}}}catch{}});const leave=()=>{r.players.delete(id);if(r.it===id)r.it=r.players.keys().next().value||null;if(r.players.size){broadcast(r,{type:"left",id,it:r.it});updateRoom(r);}else cleanRoom(code);};server.addEventListener("close",leave);server.addEventListener("error",leave);send(server,{type:"welcome",id,room:code,players:snapshot(r),it:r.it});updateRoom(r);return new Response(null,{status:101,webSocket:client});}
if(u.pathname==="/"||u.pathname==="/health")return json({ok:true,service:"canopy-clash-relay",rooms:rooms.size,maxPlayers});return new Response("Not found",{status:404});}};
