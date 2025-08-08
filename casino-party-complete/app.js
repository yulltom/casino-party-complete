// === FIREBASE CONFIG ===
// Replace the firebaseConfig object below with the config from your Firebase project settings.
// Example (do NOT keep literal YOUR_* values):
// const firebaseConfig = {
//   apiKey: "AIzaSy...",
//   authDomain: "your-project-id.firebaseapp.com",
//   databaseURL: "https://your-project-id-default-rtdb.firebaseio.com",
//   projectId: "your-project-id",
//   storageBucket: "your-project-id.appspot.com",
//   messagingSenderId: "1234567890",
//   appId: "1:1234567890:web:abcdef"
// };

const firebaseConfig = {
  // YOUR_FIREBASE_CONFIG
};

// -----------------------------
// If you don't fill firebaseConfig, the app will stay offline and show instructions.

// Initialize Firebase
let app, database;
try {
  if (!firebaseConfig || Object.keys(firebaseConfig).length === 0) throw new Error('no-config');
  app = firebase.initializeApp(firebaseConfig);
  database = firebase.database();
  document.getElementById('status').textContent = '온라인 — Firebase 연결됨';
} catch (e) {
  console.warn('Firebase not configured yet');
  document.getElementById('status').textContent = '오프라인 — Firebase 설정 필요';
}

// --- Utilities ---
const uid = () => 'u_' + Math.random().toString(36).slice(2,9);
let myId = uid();
let currentRoom = null;

function $(id){return document.getElementById(id)}

// --- Lobby ---
async function listRooms(){
  const roomsDiv = $('rooms');
  roomsDiv.innerHTML = '로딩...';
  if(!database){ roomsDiv.innerHTML = '<div class="muted">Firebase 설정 필요</div>'; return; }
  const snap = await database.ref('rooms').once('value');
  const val = snap.val() || {};
  roomsDiv.innerHTML = '';
  const keys = Object.keys(val);
  if(keys.length===0) roomsDiv.innerHTML = '<div class="muted">생성된 방이 없습니다.</div>';
  keys.forEach(k=>{
    const r = val[k];
    const el = document.createElement('div');
    el.className = 'roomItem';
    el.innerHTML = `<div style="display:flex;justify-content:space-between;align-items:center;padding:8px 0;border-bottom:1px solid #f1f5f9"><div><strong>${r.name || k}</strong><div class="muted">ID: ${k}</div></div><div><button data-id="${k}" class="joinBtn">입장</button></div></div>`;
    roomsDiv.appendChild(el);
  });
  // attach join handlers
  document.querySelectorAll('.joinBtn').forEach(b=>b.onclick = ()=> joinRoom(b.dataset.id));
}

async function createRoom(){
  if(!database) return alert('Firebase 설정 필요');
  const nick = $('nick').value || 'Guest';
  const id = Math.random().toString(36).slice(2,9);
  const roomRef = database.ref('rooms/' + id);
  await roomRef.set({ name: nick + "'s room", createdAt: Date.now() });
  await joinRoom(id);
}

async function joinRoom(roomId){
  if(!database) return alert('Firebase 설정 필요');
  const nick = $('nick').value || 'Guest';
  currentRoom = roomId;
  $('lobby').classList.add('hidden');
  $('roomArea').classList.remove('hidden');
  $('roomName').textContent = 'Room: ' + roomId;
  // write player
  const pRef = database.ref(`rooms/${roomId}/players/${myId}`);
  await pRef.set({ nick, chips: 1000 });
  // listen players
  database.ref(`rooms/${roomId}/players`).on('value', snap=>{
    const v = snap.val() || {};
    const arr = Object.keys(v).map(k=>({ id:k, ...v[k]}));
    arr.sort((a,b)=>b.chips - a.chips);
    const ul = $('playerList'); ul.innerHTML = '';
    arr.forEach(p=>{ const li = document.createElement('li'); li.innerHTML = `<div><strong>${p.nick}</strong><div class="muted">${p.id}</div></div><div>${p.chips} 칩</div>`; ul.appendChild(li); });
  });
  // listen chat
  database.ref(`rooms/${roomId}/chat`).on('value', snap=>{
    const v = snap.val() || {}; const arr = Object.keys(v).map(k=>v[k]);
    const box = $('chatBox'); box.innerHTML = '';
    arr.forEach(c=>{ const d = document.createElement('div'); d.innerHTML = `<strong>${c.from}:</strong> ${c.msg}`; box.appendChild(d); });
    box.scrollTop = box.scrollHeight;
  });
  // listen log
  database.ref(`rooms/${roomId}/log`).on('value', snap=>{
    const v = snap.val() || {}; const arr = Object.keys(v).map(k=>v[k]).reverse();
    const box = $('log'); box.innerHTML = '';
    arr.forEach(l=>{ const d = document.createElement('div'); const t = new Date(l.at).toLocaleTimeString(); d.textContent = `[${t}] ${l.who} — ${l.type} ${l.result ? `: ${l.result}` : ''} ${l.diff ? `(${l.diff >=0 ? '+'+l.diff : l.diff})` : ''}`; box.appendChild(d); });
  });
}

async function leaveRoom(){
  if(!currentRoom || !database) return;
  await database.ref(`rooms/${currentRoom}/players/${myId}`).remove();
  // detach listeners
  database.ref(`rooms/${currentRoom}/players`).off();
  database.ref(`rooms/${currentRoom}/chat`).off();
  database.ref(`rooms/${currentRoom}/log`).off();
  currentRoom = null;
  $('roomArea').classList.add('hidden');
  $('lobby').classList.remove('hidden');
  listRooms();
}

// --- Chat ---
async function sendMessage(){
  if(!currentRoom) return alert('방에 입장하세요');
  const txt = $('msg').value.trim(); if(!txt) return;
  const p = $('nick').value || 'Guest';
  await database.ref(`rooms/${currentRoom}/chat`).push({ from: p, msg: txt, at: Date.now() });
  $('msg').value = '';
}

// --- Baccarat (simple) ---
function cardValue(n){ if(n>=10) return 0; return n; }
function drawCard(){ return Math.floor(Math.random()*13); }

async function playBaccarat(){
  if(!currentRoom) return alert('방에 입장하세요');
  const bet = Number($('bet').value || 0); if(bet<=0) return alert('배팅을 입력하세요');
  const betOn = $('betOn').value;
  const pRef = database.ref(`rooms/${currentRoom}/players/${myId}`);
  const snap = await pRef.once('value'); if(!snap.exists()) return alert('플레이어 없음');
  const player = snap.val(); if(player.chips < bet) return alert('칩 부족');

  const p1 = cardValue(drawCard()); const p2 = cardValue(drawCard()); const b1 = cardValue(drawCard()); const b2 = cardValue(drawCard());
  const pSum = (p1+p2)%10; const bSum = (b1+b2)%10;
  let result = 'tie'; if(pSum>bSum) result='player'; else if(bSum>pSum) result='banker';
  let diff = 0;
  if(result==='tie') diff = 0;
  else if(result===betOn) diff = Math.floor(bet * (betOn==='banker'?0.95:1.0));
  else diff = -bet;
  // update chips
  await pRef.update({ chips: player.chips + diff });
  // push log
  await database.ref(`rooms/${currentRoom}/log`).push({ type:'baccarat', who: player.nick, bet, betOn, result, diff, at: Date.now() });
  $('latestResult').textContent = `결과: ${result} (P:${pSum} B:${bSum}) ${diff>=0? '+':''}${diff} 칩`;
}

// --- Events ---
window.onload = ()=>{
  $('createBtn').onclick = createRoom;
  $('refreshRooms').onclick = listRooms;
  $('sendMsg').onclick = sendMessage;
  $('leaveBtn').onclick = leaveRoom;
  $('playBaccarat').onclick = playBaccarat;
  listRooms();
};

// For users who want help: expose a function to set firebase config programmatically
window.__setFirebaseConfig = function(cfg){
  try{
    firebase.initializeApp(cfg);
    database = firebase.database();
    document.getElementById('status').textContent = '온라인 — Firebase 연결됨';
    listRooms();
    alert('Firebase 설정 적용 완료');
  }catch(e){ alert('설정 실패: '+e.message); }
}
