// index.js — SkyGlide 3‑D Worker (must be at repo root!)
import { handleOraAx } from "./oraAx.js";

const html = `<!DOCTYPE html><html lang="en"><head>
<meta charset="utf-8"><title>SkyGlide 🕊️</title>
<meta name="viewport" content="width=device-width,initial-scale=1">
<style>
html,body{margin:0;height:100%;overflow:hidden;background:#bde0fe;font-family:sans-serif}
#score{position:fixed;top:1rem;left:1rem;font-size:1.2rem;color:#fff;text-shadow:0 0 4px #000}
.hint{position:fixed;bottom:2rem;left:50%;transform:translateX(-50%);
      font-size:.9rem;color:#fff9;text-shadow:0 0 3px #000}
canvas{display:block}
.about{position:fixed;top:1rem;right:1rem;max-width:22rem;padding:.75rem 1rem;border-radius:.5rem;background:#0008;color:#fff;font-size:.85rem;line-height:1.4;pointer-events:none}
.about h1{margin:0 0 .35rem;font-size:1.05rem}
.about p{margin:0}
</style></head><body>
<main class="about"><h1>SkyGlide — fly a 3D bird in your browser</h1><p>Steer a glider bird through an open sky with the arrow keys, press space to flap for a speed boost, and collect the glowing golden orbs to raise your score. SkyGlide runs entirely in your browser using WebGL on a desktop keyboard, with nothing to install.</p></main>
<div id="score">Score 0</div><div class="hint">arrow keys = steer | space = flap</div>
<script type="module">
import * as THREE from "https://unpkg.com/three@0.160.0/build/three.module.js";
const scene=new THREE.Scene();scene.fog=new THREE.Fog(0xbde0fe,50,600);
const camera=new THREE.PerspectiveCamera(75,innerWidth/innerHeight,.1,1000);
camera.position.set(0,2,5);
const renderer=new THREE.WebGLRenderer({antialias:true});
renderer.setSize(innerWidth,innerHeight);document.body.appendChild(renderer.domElement);
addEventListener('resize',()=>renderer.setSize(innerWidth,innerHeight));
scene.add(new THREE.Mesh(new THREE.SphereGeometry(500,32,32),
  new THREE.MeshBasicMaterial({color:0xbde0fe,side:THREE.BackSide})));
const grid=new THREE.GridHelper(1000,100,0x88ddff,0x88ddff);grid.position.y=-2;scene.add(grid);
const bird=new THREE.Mesh(new THREE.ConeGeometry(.5,1.5,8),
  new THREE.MeshStandardMaterial({color:0xffafcc,flatShading:true}));
bird.rotation.z=Math.PI/2;scene.add(bird);scene.add(new THREE.HemisphereLight(0xffffff,0x444444,1));
const goodies=[],goodMat=new THREE.MeshBasicMaterial({color:0xffff66,emissive:0xffffaa});
for(let i=0;i<20;i++){const m=new THREE.Mesh(new THREE.SphereGeometry(.3,16,16),goodMat);
 resetGoodie(m,true);goodies.push(m);scene.add(m);}
function resetGoodie(m,first){m.position.set((Math.random()-.5)*20,1+Math.random()*6,-(first?Math.random()*100:100+Math.random()*50));}
const wind=new Audio("https://cdn.jsdelivr.net/gh/anars/blank-audio@master/250-milliseconds-of-silence.mp3");wind.loop=true;wind.volume=.3;wind.play();
const chirp=new Audio("https://freesound.org/data/previews/415/415209_5121236-lq.mp3");
const keys={};addEventListener('keydown',e=>keys[e.code]=true);addEventListener('keyup',e=>keys[e.code]=false);
let pitch=0,yaw=0,vel=1,score=0;
function animate(){requestAnimationFrame(animate);
 if(keys.ArrowUp)pitch=Math.min(pitch+.02,.6);
 if(keys.ArrowDown)pitch=Math.max(pitch-.02,-.6);
 if(keys.ArrowLeft)yaw+=.04;if(keys.ArrowRight)yaw-=.04;
 if(keys.Space){vel=Math.min(vel+.2,2.5);if(chirp.paused){chirp.currentTime=0;chirp.play();}}
 vel=Math.max(vel-.01,1);
 bird.rotation.set(0,pitch,yaw,"ZXY");
 const dir=new THREE.Vector3(-Math.cos(yaw),pitch,Math.sin(yaw)).normalize();
 bird.position.addScaledVector(dir,vel*.16);
 camera.position.copy(bird.position).add(new THREE.Vector3(0,2,6).applyAxisAngle(new THREE.Vector3(0,1,0),yaw));
 camera.lookAt(bird.position);if(bird.position.length()>480)bird.position.set(0,2,0);
 goodies.forEach(g=>{g.position.z+=vel*.16;if(g.position.distanceTo(bird.position)<1){
  score++;document.getElementById('score').textContent='Score '+score;resetGoodie(g);}
  if(g.position.z>bird.position.z+10)resetGoodie(g);});
 renderer.render(scene,camera);}
animate();
</script></body></html>`;

export default {
  fetch(req) {
    const ax = handleOraAx(req);
    if (ax) return ax;
    const path=new URL(req.url).pathname;
    if(path==='/'||path==='/index.html')
      return new Response(html,{headers:{'content-type':'text/html;charset=utf-8'}});
    return new Response('Not Found',{status:404});
  }
};
