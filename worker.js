const PRICES = [
  ["Tomato", 30], ["Onion", 28], ["Potato", 35], ["Brinjal", 40],
  ["Ladies finger", 45], ["Carrot", 50], ["Beans", 60], ["Cabbage", 25],
  ["Cauliflower", 38], ["Drumstick", 80], ["Pumpkin", 22], ["Ridge gourd", 42],
  ["Bottle gourd", 20], ["Raw banana", 32], ["Spinach", 18]
];

const MODELS = [
  "@cf/meta/llama-3.3-70b-instruct-fp8-fast",
  "@cf/ibm-granite/granite-4.0-h-micro",
  "@cf/openai/gpt-oss-20b"
];

function getText(out) {
  if (!out) return "";
  if (typeof out === "string") return out;
  if (out.response) return typeof out.response === "string" ? out.response : JSON.stringify(out.response);
  if (out.choices && out.choices[0]) {
    const c = out.choices[0];
    if (c.message && c.message.content) return c.message.content;
    if (c.text) return c.text;
  }
  return JSON.stringify(out);
}

function parseDishes(text) {
  try {
    const a = text.indexOf("[");
    const b = text.lastIndexOf("]");
    if (a === -1 || b === -1) return null;
    const arr = JSON.parse(text.slice(a, b + 1));
    return Array.isArray(arr) ? arr.slice(0, 3) : null;
  } catch (e) { return null; }
}

const HTML = `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>GRABBI // Mandi Price to Dish Engine</title>
<style>
:root{--bg:#070b10;--panel:#0d141c;--line:#1c2a38;--txt:#c9d6e2;--dim:#6b7f93;--acc:#f6821f;--grn:#22d3a0;--blu:#4cc9f0}
*{box-sizing:border-box}
body{margin:0;background:var(--bg);color:var(--txt);font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;
background-image:linear-gradient(var(--line) 1px,transparent 1px),linear-gradient(90deg,var(--line) 1px,transparent 1px);background-size:40px 40px;background-position:-1px -1px}
.wrap{max-width:860px;margin:0 auto;padding:22px 16px 60px}
.top{display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;color:var(--dim);font-size:12px}
.dot{display:inline-block;width:8px;height:8px;border-radius:50%;background:var(--grn);box-shadow:0 0 10px var(--grn);margin-right:6px;animation:p 1.6s infinite}
@keyframes p{50%{opacity:.3}}
h1{font-size:40px;margin:18px 0 4px;letter-spacing:2px;color:#fff}
h1 span{color:var(--acc)}
.sub{color:var(--dim);margin:0 0 18px;font-size:14px;line-height:1.6}
.badges{display:flex;flex-wrap:wrap;gap:8px;margin-bottom:18px}
.badge{border:1px solid var(--line);background:var(--panel);padding:5px 10px;border-radius:4px;font-size:11px;color:var(--blu)}
.panel{background:var(--panel);border:1px solid var(--line);border-radius:8px;padding:16px;margin-bottom:16px}
.ph{font-size:12px;color:var(--dim);margin-bottom:12px;text-transform:uppercase;letter-spacing:1px}
.ph b{color:var(--acc)}
.row{display:grid;grid-template-columns:110px 1fr 70px;gap:10px;align-items:center;margin:6px 0;font-size:13px}
.bar{height:8px;background:#122030;border-radius:4px;overflow:hidden}
.bar i{display:block;height:100%;background:#2b4258;border-radius:4px}
.row.low .bar i{background:linear-gradient(90deg,var(--grn),var(--blu))}
.row.low .n{color:var(--grn)}
.pr{text-align:right;color:var(--dim)}
.row.low .pr{color:var(--grn)}
button{width:100%;padding:15px;font-family:inherit;font-size:15px;font-weight:700;letter-spacing:1px;background:var(--acc);color:#0b0f14;border:0;border-radius:6px;cursor:pointer}
button:hover{filter:brightness(1.1)}
button:disabled{opacity:.5;cursor:wait}
.status{font-size:12px;color:var(--grn);margin-top:10px;min-height:16px}
.cards{display:grid;gap:12px;margin-top:6px}
.card{border:1px solid var(--line);border-left:3px solid var(--acc);background:#0a1118;border-radius:6px;padding:14px}
.card h3{margin:0 0 8px;color:#fff;font-size:17px}
.card p{margin:4px 0;font-size:13px;line-height:1.6;color:var(--txt)}
.card em{color:var(--blu);font-style:normal}
.card .idx{color:var(--acc);font-size:11px}
pre{white-space:pre-wrap;color:var(--txt);font-size:13px;line-height:1.6;margin:0}
.foot{color:var(--dim);font-size:11px;text-align:center;margin-top:24px;line-height:1.8}
</style></head><body><div class="wrap">
<div class="top"><div><span class="dot"></span>LIVE ON CLOUDFLARE EDGE</div><div>REGION: COIMBATORE / TN</div></div>
<h1>GRAB<span>BI</span></h1>
<p class="sub">Mandi price intelligence to dish engine. Finds today's cheapest vegetables and asks an LLM for budget-friendly South Indian dishes.</p>
<div class="badges"><span class="badge">WORKERS</span><span class="badge">WORKERS AI</span><span class="badge">EDGE INFERENCE</span><span class="badge">ZERO EXTERNAL APIS</span></div>

<div class="panel"><div class="ph">// <b>price feed</b> (Rs per kg, sample mandi data)</div><div id="prices">loading feed...</div></div>

<div class="panel"><button id="go">&gt; RUN ENGINE : SUGGEST DISHES</button>
<div class="status" id="st"></div>
<div class="cards" id="out"></div></div>

<div class="foot">Browser &rarr; Cloudflare Worker &rarr; Workers AI<br>Built for MLH Gemini Grind Chennai 2.0 | Best Use of Cloudflare</div>
</div>
<script>
function esc(s){return String(s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;");}
fetch("/api/prices").then(function(r){return r.json();}).then(function(j){
  var max=Math.max.apply(null,j.all.map(function(x){return x[1];}));
  var low=j.all.slice(0,5).map(function(x){return x[0];});
  document.getElementById("prices").innerHTML=j.all.map(function(x){
    var cls=low.indexOf(x[0])>-1?"row low":"row";
    return '<div class="'+cls+'"><div class="n">'+esc(x[0])+'</div><div class="bar"><i style="width:'+Math.round(x[1]/max*100)+'%"></i></div><div class="pr">Rs '+x[1]+'</div></div>';
  }).join("");
}).catch(function(){document.getElementById("prices").textContent="feed error";});

document.getElementById("go").onclick=function(){
  var b=this,st=document.getElementById("st"),out=document.getElementById("out");
  b.disabled=true;out.innerHTML="";st.textContent="> querying edge, calling Workers AI...";
  fetch("/api/dishes").then(function(r){return r.json();}).then(function(j){
    if(j.dishes){
      out.innerHTML=j.dishes.map(function(d,i){
        return '<div class="card"><div class="idx">DISH_0'+(i+1)+'</div><h3>'+esc(d.dish||"")+'</h3><p><em>ingredients:</em> '+esc(d.ingredients||"")+'</p><p><em>method:</em> '+esc(d.method||"")+'</p></div>';
      }).join("");
    } else if(j.raw){
      out.innerHTML='<div class="card"><pre>'+esc(j.raw)+'</pre></div>';
    } else {
      out.innerHTML='<div class="card"><pre>'+esc(j.error||"no response")+'</pre></div>';
    }
    st.textContent="> done | model: "+(j.model||"n/a")+" | "+(j.ms||0)+" ms | based on: "+j.cheap.map(function(x){return x[0];}).join(", ");
    b.disabled=false;
  }).catch(function(e){st.textContent="> error: "+e.message;b.disabled=false;});
};
</script></body></html>`;

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (url.pathname === "/api/prices") {
      const all = PRICES.slice().sort((a, b) => a[1] - b[1]);
      return Response.json({ all });
    }

    if (url.pathname === "/api/dishes") {
      const cheap = PRICES.slice().sort((a, b) => a[1] - b[1]).slice(0, 5);
      const list = cheap.map(x => x[0] + " (Rs " + x[1] + "/kg)").join(", ");
      const messages = [
        { role: "system", content: "You are a South Indian home-cooking expert. You reply only with valid JSON." },
        { role: "user", content: "Cheapest vegetables today in Coimbatore: " + list + ". Suggest 3 simple, cheap Tamil Nadu dishes using them. Reply ONLY with a JSON array of exactly 3 objects with keys dish, ingredients, method (method in one short line). No markdown, no extra text." }
      ];
      const t0 = Date.now();
      let lastErr = "";
      for (const model of MODELS) {
        try {
          const out = await env.AI.run(model, { messages, max_tokens: 600 });
          const text = getText(out);
          return Response.json({ cheap, model, ms: Date.now() - t0, dishes: parseDishes(text), raw: text });
        } catch (e) {
          lastErr = model + " -> " + e.message;
        }
      }
      return Response.json({ cheap, ms: Date.now() - t0, error: "All models failed. Last: " + lastErr });
    }

    return new Response(HTML, { headers: { "content-type": "text/html;charset=UTF-8" } });
  }
};
