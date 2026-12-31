// Render hiz testi: sadece gecikme ve indirme hizi olcer. Proxy/VPN degildir.
const http = require("http");
const crypto = require("crypto");
const PORT = process.env.PORT || 3000;
const VERI = crypto.randomBytes(2 * 1024 * 1024); // 2 MB
const GUNLUK_SINIR = 50; // en fazla 100 MB/gun, trafik hakkini korur
let gun = "", sayac = 0;

const SAYFA = `<!doctype html><html lang="tr"><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Render hız testi</title>
<style>body{font:18px system-ui;max-width:30rem;margin:3rem auto;padding:0 1rem}
button{font:inherit;padding:.7rem 1.2rem}</style>
<h1>Render hız testi</h1><button id="b">Testi başlat</button><p id="s"></p>
<script>
const s=document.getElementById("s"),b=document.getElementById("b");
b.onclick=async()=>{b.disabled=true;s.textContent="Ölçülüyor...";
try{await fetch("/ping",{cache:"no-store"});const p=[];
for(let i=0;i<5;i++){const t=performance.now();await fetch("/ping",{cache:"no-store"});p.push(performance.now()-t)}
p.sort((x,y)=>x-y);
const t=performance.now(),r=await fetch("/veri",{cache:"no-store"});
if(!r.ok)throw new Error(await r.text());
const n=(await r.arrayBuffer()).byteLength,sn=(performance.now()-t)/1000;
s.textContent="Gecikme: "+Math.round(p[2])+" ms, indirme: "+(n*8/sn/1e6).toFixed(1)+" Mbit/sn";
}catch(e){s.textContent="Hata: "+e.message}b.disabled=false};
</script></html>`;

http.createServer((req, res) => {
  const yaz = (kod, tur, govde) => {
    res.writeHead(kod, { "Content-Type": tur, "Cache-Control": "no-store" });
    res.end(govde);
  };
  if (req.url === "/") return yaz(200, "text/html; charset=utf-8", SAYFA);
  if (req.url === "/ping") return yaz(200, "text/plain", "ok");
  if (req.url === "/veri") {
    const bugun = new Date().toISOString().slice(0, 10);
    if (bugun !== gun) { gun = bugun; sayac = 0; }
    if (++sayac > GUNLUK_SINIR) return yaz(429, "text/plain; charset=utf-8", "Günlük test sınırı doldu");
    return yaz(200, "application/octet-stream", VERI);
  }
  yaz(404, "text/plain; charset=utf-8", "Bulunamadı");
}).listen(PORT, "0.0.0.0", () => console.log("Hazir, port " + PORT));
