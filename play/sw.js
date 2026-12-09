const VERSION="304e33636f361e82";
const ASSETS={"index.html": "2b90428603c47461356bd6f5d8ca120ec2de99e4a4f8307c43005fcf2aa468ff", "manifest.webmanifest": "b1d1593c85f921983b683ca5daaff68a2098b2f485ac878ffad62ab3c9394d95", "icon-180.png": "3d89bd72c5d3752228305152a1e6b023cd5edb86874bc0240fe115617b6fad81", "icon-192.png": "04b013886a1c5496113ee3e65928a49eaf07d88b3de857fb23e372a45798dfc9", "icon-512.png": "9115f2fda73ea5108f29b20ff8d3c0cf098c271c6264b3127a16f26c5411a870"};
'use strict';
const ROOT=new URL(self.registration.scope);
const PREFIX='life-pwa:'+ROOT.pathname+':';
const CACHE=PREFIX+VERSION;
const url=n=>new URL(n,ROOT).href;
async function validated(n){const r=await fetch(url(n),{cache:'reload',credentials:'same-origin',redirect:'error'});if(!r.ok)throw Error('HTTP '+r.status+' '+n);const digest=await crypto.subtle.digest('SHA-256',await r.clone().arrayBuffer());const hex=Array.from(new Uint8Array(digest),b=>b.toString(16).padStart(2,'0')).join('');if(hex!==ASSETS[n])throw Error('Integrity '+n);return r}
self.addEventListener('install',e=>e.waitUntil((async()=>{const c=await caches.open(CACHE);try{for(const n of Object.keys(ASSETS))await c.put(url(n),await validated(n))}catch(err){await caches.delete(CACHE);throw err}})()));
// No unconditional skipWaiting: existing game can finish a save before applying a version.
self.addEventListener('message',e=>{if(e.data?.type==='LIFE_ACTIVATE'&&e.source?.url&&new URL(e.source.url).href.startsWith(ROOT.href))e.waitUntil(self.skipWaiting())});
self.addEventListener('activate',e=>e.waitUntil((async()=>{for(const k of await caches.keys())if(k.startsWith(PREFIX)&&k!==CACHE)await caches.delete(k);await self.clients.claim()})()));
self.addEventListener('fetch',e=>{const r=e.request,u=new URL(r.url);if(r.method!=='GET'||u.origin!==ROOT.origin||!u.pathname.startsWith(ROOT.pathname))return;let n=u.pathname.slice(ROOT.pathname.length);if(r.mode==='navigate'&&(n===''||n==='index.html'))n='index.html';if(!Object.hasOwn(ASSETS,n))return;e.respondWith((async()=>{const c=await caches.open(CACHE);const found=await c.match(url(n));if(found)return found;try{const response=await validated(n);await c.put(url(n),response.clone());return response}catch{return new Response('LIFE çevrim dışı dosyası bulunamadı. İnternet bağlantısı ile tekrar aç.',{status:503,headers:{'Content-Type':'text/plain; charset=utf-8'}})}})())});
