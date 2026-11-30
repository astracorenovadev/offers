// Views beacon for offer pages: tells the office who opened / unlocked / read a presentation.
// usage: node track.mjs <page.html> [...]   — adds the beacon to locked pages (idempotent). lock.mjs calls addTrack().
import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

export const SNIPPET = `<script id="acnt">var ACNT=(function(){var E='https://188-34-164-202.sslip.io/v',S=(location.pathname.split('/')[1]||'root').toLowerCase(),V,t0=Date.now(),m=0;
try{V=localStorage.acnv||(localStorage.acnv=Math.random().toString(36).slice(2,10))}catch(_){V='x'+Math.random().toString(36).slice(2,9)}
function b(e){try{navigator.sendBeacon(E,JSON.stringify({s:S,e:e,v:V,y:m,t:Math.round((Date.now()-t0)/1000),w:innerWidth}))}catch(_){}}
function sc(){var h=document.documentElement,p=Math.round((scrollY+innerHeight)/Math.max(h.scrollHeight,1)*100);if(p>m)m=Math.min(p,100)}
b('open');
return{u:function(){t0=Date.now();b('unlock')},a:function(){sc();addEventListener('scroll',sc,{passive:true});
document.addEventListener('visibilitychange',function(){if(document.visibilityState==='hidden')b('leave')});
setInterval(function(){if(document.visibilityState==='visible')b('ping')},30000)}}})();</script>`;

const OPEN = "document.open();document.write(html);document.close();";
const HOOKED = "ACNT.u();" + OPEN + "ACNT.a();";

export function addTrack(page) {
  if (page.includes('id="acnt"')) return page;
  if (!page.includes(OPEN)) throw new Error("unlock line not found");
  return page.replace("</head>", SNIPPET + "\n</head>").replace(OPEN, HOOKED);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  for (const f of process.argv.slice(2)) {
    writeFileSync(f, addTrack(readFileSync(f, "utf8")));
    console.log("tracked", f);
  }
}
