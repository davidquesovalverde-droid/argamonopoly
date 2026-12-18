const express = require("express");
const http = require("http");
const { Server } = require("socket.io");
const { randomInt } = require("crypto");

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: "https://davidquesovalverde-droid.github.io",
    methods: ["GET", "POST"]
  }
});
app.use(express.static("public"));
const rooms = new Map();

const spaces = [
  {name:"Salida",type:"start"},
  {name:"Calle Pasos",price:60,rent:2,color:"#8b5a2b"},
  {name:"Suerte",type:"luck"},
  {name:"La Solana",price:60,rent:4,color:"#8b5a2b"},
  {name:"Impuesto municipal",type:"tax",amount:100},
  {name:"Estación de Argamasilla",price:200,rent:25,color:"#555"},
  {name:"Cervantes",price:100,rent:6,color:"#9bc7e8"},
  {name:"Suerte",type:"luck"},
  {name:"Calle Ancha",price:100,rent:6,color:"#9bc7e8"},
  {name:"Duque de Alba",price:120,rent:8,color:"#9bc7e8"},
  {name:"Cárcel / visita",type:"jail"},
  {name:"Plaza de España",price:140,rent:10,color:"#d84a9b"},
  {name:"Compañía eléctrica",price:150,rent:0,color:"#555"},
  {name:"Plaza Alonso Quijano",price:140,rent:10,color:"#d84a9b"},
  {name:"Iglesia de San Juan Bautista",price:160,rent:12,color:"#d84a9b"},
  {name:"Estación del Castillo",price:200,rent:25,color:"#555"},
  {name:"Botica de los Académicos",price:180,rent:14,color:"#ed7d31"},
  {name:"Suerte",type:"luck"},
  {name:"Quesos Valverde",price:200,rent:16,color:"#ed7d31",cheese:true},
  {name:"El chalet Capricho de la Tierra",price:220,rent:18,color:"#ed7d31"},
  {name:"Parking gratuito",type:"free"},
  {name:"Lagunas de Ruidera",price:240,rent:20,color:"#e5c52c"},
  {name:"Suerte",type:"luck"},
  {name:"Castillo de Peñarroya",price:260,rent:22,color:"#e5c52c"},
  {name:"Calle del pueblo",price:260,rent:22,color:"#e5c52c"},
  {name:"Estación de las Lagunas",price:200,rent:25,color:"#555"},
  {name:"Plaza Cervantes",price:280,rent:24,color:"#e5c52c"},
  {name:"Agua municipal",price:150,rent:0,color:"#555"},
  {name:"Paseo del municipio",price:300,rent:26,color:"#4aa66a"},
  {name:"Avenida de los Académicos",price:320,rent:28,color:"#4aa66a"},
  {name:"Ve a la cárcel",type:"gotojail"},
  {name:"Parque municipal",price:350,rent:35,color:"#4aa66a"},
  {name:"Suerte",type:"luck"},
  {name:"Cueva de Medrano",price:500,rent:50,color:"#3157a4"},
  {name:"Camino del Quijote",price:400,rent:40,color:"#3157a4"},
  {name:"Estación de la Cueva",price:200,rent:25,color:"#555"},
  {name:"Museo / Casa del Medrano",price:380,rent:38,color:"#3157a4"},
  {name:"Impuesto de lujo",type:"tax",amount:100},
  {name:"Plaza de la Constitución",price:360,rent:35,color:"#4aa66a"},
  {name:"Gran final",type:"free"}
];

function code(){let s="";for(let i=0;i<4;i++)s+="ABCDEFGHJKLMNPQRSTUVWXYZ"[randomInt(24)];return s}
function pub(room){return {code:room.code,players:room.players.map(({id,name,money,pos,color,bot,connected})=>({id,name,money,pos,color,bot,connected})),current:room.current,spaces,owners:room.owners,houses:room.houses,hotels:room.hotels,pending:room.pending,log:room.log.slice(-12),started:room.started,turn:room.players[room.current]?.id||null};}
function send(room){io.to(room.code).emit("state",pub(room))}
function note(room,msg){room.log.push(msg); if(room.log.length>30)room.log.shift()}
function next(room){if(!room.players.length)return; let tries=0; do{room.current=(room.current+1)%room.players.length;tries++}while(room.players[room.current].money<0&&tries<=room.players.length); send(room); if(room.players[room.current]?.bot)setTimeout(()=>botTurn(room),900)}
function land(room,p){
 const s=spaces[p.pos], owner=room.owners[p.pos];
 if(s.type==="tax"){p.money-=s.amount;note(room,`${p.name} paga ${s.amount} € de impuestos.`)}
 else if(s.type==="gotojail"){p.pos=10;p.jailed=2;note(room,`${p.name} va a la cárcel.`)}
 else if(s.type==="luck"){const cards=[{t:"Premio local: cobras 100 €.",v:100},{t:"Reparaciones: pagas 50 €.",v:-50},{t:"Avanza a Salida y cobra 200 €.",v:200,go:0},{t:"Día de suerte: cobras 50 €.",v:50}];const c=cards[randomInt(cards.length)];p.money+=c.v;if(c.go!==undefined){p.pos=c.go;p.money+=200}note(room,`${p.name}: ${c.t}`)}
 else if(owner!==undefined&&owner!==p.id){const amount=s.rent||25;p.money-=amount;const other=room.players.find(x=>x.id===owner);if(other){other.money+=amount;note(room,`${p.name} paga ${amount} € de alquiler a ${other.name}.`)}}
 else if(s.price&&owner===undefined){room.pending={player:p.id,pos:p.pos};note(room,`${p.name} puede comprar ${s.name} por ${s.price} €.`)}
}
function roll(room,p){if(room.players[room.current]?.id!==p.id)return;const a=randomInt(1,7),b=randomInt(1,7),n=a+b;p.pos=(p.pos+n)%spaces.length;if(p.pos<n)p.money+=200;note(room,`${p.name} saca ${a} + ${b} y avanza ${n}.`);land(room,p);send(room)}
function botTurn(room){if(!room.started)return;const p=room.players[room.current];if(!p?.bot)return;roll(room,p);if(room.pending?.player===p.id){const s=spaces[room.pending.pos];if(p.money>=s.price){p.money-=s.price;room.owners[room.pending.pos]=p.id;note(room,`${p.name} compra ${s.name}.`)}room.pending=null;send(room)}setTimeout(()=>next(room),700)}
io.on("connection",socket=>{
 socket.on("create",({name,robots})=>{let c;do{c=code()}while(rooms.has(c));const room={code:c,players:[],current:0,owners:{},houses:{},hotels:{},log:[],started:false,pending:null};rooms.set(c,room);socket.join(c);room.players.push({id:socket.id,name:(name||"Jugador 1").slice(0,18),money:1500,pos:0,color:"#e53935",bot:false,connected:true});room.host=socket.id;room.robots=!!robots;socket.emit("joined",{code:c,id:socket.id,role:"host"});send(room)});
 socket.on("join",({code,name})=>{const room=rooms.get((code||"").toUpperCase());if(!room)return socket.emit("errorMsg","No existe esa sala.");if(room.started)return socket.emit("errorMsg","La partida ya ha comenzado.");if(room.players.filter(p=>!p.bot).length>=6)return socket.emit("errorMsg","La sala está completa.");socket.join(room.code);room.players.push({id:socket.id,name:(name||"Jugador").slice(0,18),money:1500,pos:0,color:["#1976d2","#43a047","#f9a825","#8e24aa","#00acc1"][room.players.length%5],bot:false,connected:true});socket.emit("joined",{code:room.code,id:socket.id,role:"player"});note(room,`${name} se une a la partida.`);send(room)});
 socket.on("watch",({code})=>{const room=rooms.get((code||"").toUpperCase());if(!room)return socket.emit("errorMsg","No existe esa sala.");socket.join(room.code);socket.emit("joined",{code:room.code,id:socket.id,role:"tv"});send(room)});
 socket.on("start",({code})=>{const r=rooms.get(code);if(!r||r.host!==socket.id)return;r.started=true;if(r.robots){while(r.players.length<6)r.players.push({id:"bot"+r.players.length,name:"Robot "+r.players.length,money:1500,pos:0,color:["#1976d2","#43a047","#f9a825","#8e24aa","#00acc1"][r.players.length%5],bot:true,connected:true})}note(r,"¡Comienza la partida!");send(r)});
 socket.on("roll",({code})=>{const r=rooms.get(code),p=r?.players.find(x=>x.id===socket.id);if(!r||!p)return;if(!r.started)return;if(r.pending)return;roll(r,p)});
 socket.on("buy",({code})=>{const r=rooms.get(code),p=r?.players.find(x=>x.id===socket.id);if(!r||!p||r.pending?.player!==socket.id)return;const pos=r.pending.pos,s=spaces[pos];if(p.money>=s.price){p.money-=s.price;r.owners[pos]=p.id;note(r,`${p.name} compra ${s.name} por ${s.price} €.`)}else note(r,`${p.name} no tiene dinero suficiente.`);r.pending=null;send(r)});
 socket.on("pass",({code})=>{const r=rooms.get(code);if(!r||r.players[r.current]?.id!==socket.id)return;r.pending=null;next(r)});
 socket.on("endTurn",({code})=>{const r=rooms.get(code);if(!r||r.players[r.current]?.id!==socket.id)return;next(r)});
 socket.on("build",({code,kind})=>{const r=rooms.get(code),p=r?.players.find(x=>x.id===socket.id);if(!r||!p)return;const owned=Object.keys(r.owners).find(k=>r.owners[k]===p.id);if(owned===undefined)return;const cost=kind==="hotel"?250:100;if(p.money<cost)return socket.emit("errorMsg","No tienes dinero suficiente.");p.money-=cost;if(kind==="hotel")r.hotels[owned]=1;else r.houses[owned]=(r.houses[owned]||0)+1;note(r,`${p.name} construye ${kind==="hotel"?"un hotel":"una casa"}.`);send(r)});
 socket.on("disconnect",()=>{for(const r of rooms.values()){const p=r.players.find(x=>x.id===socket.id);if(p){p.connected=false;note(r,`${p.name} se desconecta.`);send(r)}}});
});
const port=process.env.PORT||3000;server.listen(port,()=>console.log(`Argamonopoly en http://localhost:${port}`));
