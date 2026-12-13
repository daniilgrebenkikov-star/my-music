const tg=window.Telegram?.WebApp; tg?.ready(); tg?.expand();
const initData=tg?.initData||"";
const audio=document.getElementById("audio"), list=document.getElementById("tracks");
let tracks=[], index=-1, shuffled=false, repeating=false;
const headers={"X-Telegram-Init-Data":initData};
function toast(s){const t=document.getElementById("toast");t.textContent=s;t.classList.add("show");setTimeout(()=>t.classList.remove("show"),2400)}
function time(s){if(!isFinite(s))return"0:00";return Math.floor(s/60)+":"+String(Math.floor(s%60)).padStart(2,"0")}
async function load(){try{const r=await fetch("/api/tracks",{headers});if(!r.ok)throw Error("Открой приложение через Telegram");tracks=await r.json();render()}catch(e){toast(e.message)}}
function render(){const q=document.getElementById("search").value.toLowerCase();list.innerHTML="";document.getElementById("count").textContent=tracks.length+" треков";const filtered=tracks.filter(t=>(t.title+" "+t.artist).toLowerCase().includes(q));if(!filtered.length){list.innerHTML='<div class="empty glass">Здесь пока пусто.<br>Добавь первый трек.</div>';return}filtered.forEach(t=>{const el=document.createElement("div");el.className="track glass";el.innerHTML=`<div class="cover">♫</div><div class="meta"><b></b><small></small></div><button class="playTrack">▶</button><button class="delete">×</button>`;el.querySelector("b").textContent=t.title;el.querySelector("small").textContent=t.artist||"Неизвестный исполнитель";el.querySelector(".playTrack").onclick=()=>play(tracks.findIndex(x=>x.id===t.id));el.querySelector(".delete").onclick=()=>del(t.id);list.append(el)})}
function play(i){if(i<0||i>=tracks.length)return;index=i;const t=tracks[index];audio.src=t.url;audio.play().catch(()=>toast("Не удалось воспроизвести трек"));document.getElementById("nowTitle").textContent=t.title;document.getElementById("nowArtist").textContent=t.artist||"Неизвестный исполнитель";document.getElementById("play").textContent="Ⅱ"}
async function del(id){if(!confirm("Удалить трек из медиатеки?"))return;const r=await fetch("/api/tracks/"+id,{method:"DELETE",headers});if(r.ok){tracks=tracks.filter(t=>t.id!==id);render();toast("Трек удалён")}else toast("Не удалось удалить")}
document.getElementById("uploadBtn").onclick=()=>document.getElementById("file").click();
document.getElementById("file").onchange=async e=>{const f=e.target.files[0];if(!f)return;const fd=new FormData();fd.append("audio",f);toast("Загружаю…");try{const r=await fetch("/api/upload",{method:"POST",headers,body:fd});const d=await r.json();if(!r.ok)throw Error(d.error||"Ошибка загрузки");await load();toast("Трек добавлен")}catch(err){toast(err.message)}e.target.value=""};
document.getElementById("refresh").onclick=load;document.getElementById("search").oninput=render;
document.getElementById("play").onclick=()=>{if(audio.paused){if(index<0&&tracks.length)play(0);else audio.play();document.getElementById("play").textContent="Ⅱ"}else{audio.pause();document.getElementById("play").textContent="▶"}};
document.getElementById("next").onclick=()=>{if(tracks.length)play(shuffled?Math.floor(Math.random()*tracks.length):(index+1)%tracks.length)};
document.getElementById("prev").onclick=()=>{if(tracks.length)play((index-1+tracks.length)%tracks.length)};
document.getElementById("shuffle").onclick=()=>{shuffled=!shuffled;toast(shuffled?"Перемешивание включено":"Перемешивание выключено")};
document.getElementById("repeat").onclick=()=>{repeating=!repeating;audio.loop=repeating;toast(repeating?"Повтор включён":"Повтор выключен")};
audio.ontimeupdate=()=>{document.getElementById("seek").value=audio.duration?audio.currentTime/audio.duration*100:0;document.getElementById("current").textContent=time(audio.currentTime);document.getElementById("duration").textContent=time(audio.duration)};
document.getElementById("seek").oninput=e=>{if(audio.duration)audio.currentTime=audio.duration*e.target.value/100};
audio.onended=()=>{if(!repeating&&tracks.length)document.getElementById("next").click()};
load();