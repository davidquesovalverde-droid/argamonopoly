const socket=io("https://argamonopoly.onrender.com");const $=id=>document.getElementById(id);let room="",myId="",role="";const params=new URLSearchParams(location.search);const tvCode=params.get("tv");if(tvCode){$("lobby").hidden=true;socket.emit("watch",{code:tvCode.toUpperCase()});document.body.classList.add("tv")}
function msg(t){$("msg").textContent=t}function joinResult(data){room=data.code;myId=data.id;role=data.role;$("lobby").hidden=true;$("game").hidden=false;$("gamecode").textContent=room;if(role==="tv")document.body.classList.add("tv")}
socket.on("joined",joinResult);socket.on("errorMsg",msg);socket.on("state",render);
$("create").onclick=()=>socket.emit("create",{name:$("name").value||"Jugador 1",robots:$("robots").checked});
$("join").onclick=()=>socket.emit("join",{name:$("name").value||"Jugador",code:$("roomcode").value.toUpperCase()});
$("start").onclick=()=>socket.emit("start",{code:room});$("startGame").onclick=()=>socket.emit("start",{code:room});
$("roll").onclick=()=>socket.emit("roll",{code:room});
$("buy").onclick=()=>socket.emit("buy",{code:room});
$("pass").onclick=()=>socket.emit("pass",{code:room});
$("end").onclick=()=>socket.emit("endTurn",{code:room});
$("house").onclick=()=>socket.emit("build",{code:room,kind:"house"});
$("hotel").onclick=()=>socket.emit("build",{code:room,kind:"hotel"});
$("copytv").onclick=()=>{const u=location.origin+"/?tv="+room;navigator.clipboard?.writeText(u);alert("Enlace TV: "+u)};
function render(s){if(!room)room=s.code;$("gamecode").textContent=s.code;$("players").innerHTML=s.players.map((p,i)=>`<div class="player ${i===s.current?"active":""}" style="border-color:${p.color}"><div><b>${esc(p.name)} ${p.bot?"🤖":""}</b><small>${s.spaces[p.pos].name}</small></div><strong>${p.money} €</strong></div>`).join("");const current=s.players[s.current];$("turnlabel").textContent=current?"Turno: "+current.name:"";$("controls").hidden=role==="tv";const mine=s.turn===myId;$("startGame").hidden=!(role==="host"&&!s.started);$("roll").disabled=!mine||!s.started||!!pendingFor(s,myId);$("end").disabled=!mine||!s.started;$("buy").hidden=!(s.pending&&s.pending.player===myId);$("pass").hidden=!(s.pending&&s.pending.player===myId);$("board").innerHTML='<div class="center"><h2>MONOPOLY</h2><h3>ARGAMASILLA DE ALBA</h3><p>Castillo de Peñarroya · Cueva de Medrano</p><div id="dice">🎲 🎲</div><div id="feed">'+s.log.slice(-5).map(esc).join("<br>")+'</div></div>'+s.spaces.map((sp,i)=>`<div class="space ${s.owners[i]?"owner":""}" style="${posStyle(i)}"><span class="band" style="background:${sp.color||"#d9c99c"}"></span>${sp.cheese?'<img class="cheese-photo" src="/queso-valverde.jpg" alt="Quesos Valverde">':""}<span>${esc(sp.name)}</span><small>${sp.price?sp.price+" €":sp.type==="luck"?"SUERTE":""}</small><span class="tokens">${s.players.filter(p=>p.pos===i).map(p=>"●").join("")}</span></div>`).join("");}
function pendingFor(s,id){return !!(s.pending&&s.pending.player===id)}
function esc(x){return String(x).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
function posStyle(i){let r,c;if(i<=10){r=10;c=10-i}else if(i<=20){r=20-i;c=0}else if(i<=30){r=0;c=i-20}else{r=i-30;c=10}return `grid-row:${r+1};grid-column:${c+1}`}
