const CANDIDATES = [
  {id:"c1", name:"President", party:"Unity Front",  color:"#1f4fd8"},
  {id:"c2", name:"Vice president",   party:"Green Campus", color:"#17794a"},
  {id:"c3", name:"Casher",  party:"Student Voice",color:"#b3261e"},
  {id:"c4", name:"Advisor",     party:"New Wave",     color:"#8a5a00"}
];
const ADMIN_PIN = "1234";
const KEY = "voting-demo-v1";

let state = {votes:{}, voters:{}};
try { const s = localStorage.getItem(KEY); if (s) state = JSON.parse(s); } catch(e) {}
if (!state.votes) state.votes = {}; if (!state.voters) state.voters = {};
CANDIDATES.forEach(c => { if (typeof state.votes[c.id] !== "number") state.votes[c.id] = 0; });

function save(){ try { localStorage.setItem(KEY, JSON.stringify(state)); } catch(e) {} }
function $(id){ return document.getElementById(id); }
function say(t, cls){ const m=$("msg"); m.textContent=t; m.className="msg "+(cls||""); }

function renderCands(){
  $("cands").innerHTML = CANDIDATES.map(c => `
    <label class="cand">
      <input type="radio" name="cand" value="${c.id}">
      <span class="sym" style="background:${c.color}">${c.name[0]}</span>
      <span><span class="cname">${c.name}</span><br><span class="cparty">${c.party}</span></span>
    </label>`).join("");
}

function renderResults(){
  const total = CANDIDATES.reduce((a,c)=>a+state.votes[c.id],0);
  const max = Math.max(...CANDIDATES.map(c=>state.votes[c.id]));
  $("results").innerHTML = CANDIDATES.map(c => {
    const v = state.votes[c.id], p = total ? Math.round(v*100/total) : 0;
    const lead = total && v===max ? ' <span class="leader">leading</span>' : '';
    return `<div class="res"><div class="top"><span>${c.name}${lead}</span><span>${v} votes (${p}%)</span></div>
      <div class="bar"><div class="fill" style="width:${p}%;background:${c.color}"></div></div></div>`;
  }).join("");
  $("total").textContent = total ? `Total votes: ${total}` : "No votes yet. Be the first to vote.";
}

$("castBtn").addEventListener("click", () => {
  const name = $("vname").value.trim();
  const vid = $("vid").value.trim().toUpperCase();
  const pick = document.querySelector('input[name="cand"]:checked');
  if (!name) return say("Enter your full name.", "err");
  if (!/^[A-Z0-9]{4,12}$/.test(vid)) return say("Voter ID must be 4 to 12 letters or numbers.", "err");
  if (!pick) return say("Select a candidate before submitting.", "err");
  if (state.voters[vid]) return say("This voter ID has already voted.", "err");
  state.votes[pick.value]++;
  state.voters[vid] = true;
  save(); renderResults();
  $("vname").value = ""; $("vid").value = ""; pick.checked = false;
  say("Vote recorded. Thank you, " + name + ".", "ok");
});

$("resetBtn").addEventListener("click", () => {
  if ($("pin").value !== ADMIN_PIN) return say("Wrong admin PIN.", "err");
  state = {votes:{}, voters:{}};
  CANDIDATES.forEach(c => state.votes[c.id] = 0);
  save(); renderResults(); $("pin").value = "";
  say("All votes cleared.", "ok");
});

renderCands(); renderResults();