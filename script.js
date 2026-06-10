/*
  script.js — Countdown logic + animated particles
  Target event: June 12, 2026 23:00 Asia/Riyadh (UTC+3)
  We use the equivalent UTC time: 2026-06-12T20:00:00Z
*/

// === Configuration ===
const TARGET_UTC = Date.UTC(2026, 5, 12, 20, 0, 0); // months are 0-based: 5 = June
const REFRESH_INTERVAL_MS = 1000;

// DOM refs
const daysEl = document.getElementById('days');
const hoursEl = document.getElementById('hours');
const minutesEl = document.getElementById('minutes');
const secondsEl = document.getElementById('seconds');
const countdownSection = document.getElementById('countdown');
const canvas = document.getElementById('bg-canvas');
const ctx = canvas.getContext('2d');

// State
let intervalId = null;
let particles = [];
let particleFrame = null;

// Utility: pad numbers
function pad(n, len = 2){ return n.toString().padStart(len, '0'); }

// Update countdown values
function updateCountdown(){
  const now = Date.now();
  let diff = TARGET_UTC - now;
  if (diff <= 0){
    onLaunch();
    return;
  }

  const sec = Math.floor(diff/1000) % 60;
  const min = Math.floor(diff/1000/60) % 60;
  const hr = Math.floor(diff/1000/60/60) % 24;
  const days = Math.floor(diff/1000/60/60/24);

  daysEl.textContent = pad(days, 3);
  hoursEl.textContent = pad(hr);
  minutesEl.textContent = pad(min);
  secondsEl.textContent = pad(sec);
}

// When countdown finishes
function onLaunch(){
  // stop interval
  if (intervalId) { clearInterval(intervalId); intervalId = null; }

  // replace countdown with live message
  countdownSection.innerHTML = `<div class="celebrate">🚀 OVERPOWER RP IS NOW LIVE! 🚀</div>`;

  // trigger celebration particle burst
  burstConfetti();
}

// === Particles background ===
function resizeCanvas(){
  canvas.width = innerWidth * devicePixelRatio;
  canvas.height = innerHeight * devicePixelRatio;
  canvas.style.width = innerWidth + 'px';
  canvas.style.height = innerHeight + 'px';
  ctx.setTransform(devicePixelRatio,0,0,devicePixelRatio,0,0);
}

class Particle{
  constructor(x,y,dx,dy,r,color,ttl){
    this.x = x; this.y = y; this.dx = dx; this.dy = dy; this.r = r; this.color = color; this.ttl = ttl; this.age = 0;
  }
  update(dt){
    this.x += this.dx*dt; this.y += this.dy*dt; this.age += dt;
  }
  draw(ctx){
    ctx.beginPath(); ctx.fillStyle = this.color;
    ctx.shadowColor = this.color; ctx.shadowBlur = 18;
    ctx.arc(this.x, this.y, this.r, 0, Math.PI*2); ctx.fill();
  }
}

function rand(min,max){return Math.random()*(max-min)+min}

function initParticles(count = 60){
  particles = [];
  for(let i=0;i<count;i++){
    const x = rand(0, innerWidth);
    const y = rand(0, innerHeight);
    const angle = rand(0, Math.PI*2);
    const speed = rand(6, 55);
    const dx = Math.cos(angle)*speed;
    const dy = Math.sin(angle)*speed;
    const r = rand(0.8, 3.5);
    const color = Math.random()>0.5 ? `rgba(255,20,20,${rand(0.06,0.18)})` : `rgba(106,0,255,${rand(0.06,0.18)})`;
    particles.push(new Particle(x,y,dx,dy,r,color,rand(5,20)));
  }
}

let last = performance.now();
function animate(now){
  const dt = Math.min((now-last)/1000, 0.06);
  last = now;

  // clear with subtle trail
  ctx.clearRect(0,0,innerWidth,innerHeight);

  // draw a subtle vignette
  const g = ctx.createLinearGradient(0,0,innerWidth,innerHeight);
  g.addColorStop(0, 'rgba(10,10,10,0.12)');
  g.addColorStop(1, 'rgba(0,0,0,0.6)');
  ctx.fillStyle = g; ctx.fillRect(0,0,innerWidth,innerHeight);

  for(let i = particles.length-1; i>=0; i--){
    const p = particles[i];
    p.update(dt);
    p.draw(ctx);
    // wrap-around for long-lived particles
    if (p.x < -50 || p.x > innerWidth+50 || p.y < -50 || p.y > innerHeight+50) {
      p.x = rand(0,innerWidth); p.y = rand(0,innerHeight); p.age = 0;
    }
  }

  particleFrame = requestAnimationFrame(animate);
}

// Confetti burst used on launch
function burstConfetti(){
  // create many particles with stronger velocity
  const count = 140;
  for (let i=0;i<count;i++){
    const x = innerWidth/2 + rand(-80,80);
    const y = innerHeight/2 + rand(-40,40);
    const angle = rand(0, Math.PI*2);
    const speed = rand(80, 420);
    const dx = Math.cos(angle)*speed/40;
    const dy = Math.sin(angle)*speed/40 - rand(0,3);
    const r = rand(2,6);
    const color = Math.random()>0.5 ? `rgba(255,40,40,1)` : `rgba(106,0,255,1)`;
    particles.push(new Particle(x,y,dx,dy,r,color,rand(2,6)));
  }
  // keep the confetti animation for a while then fade
  setTimeout(()=>{
    // slowly reduce particles
    particles = particles.slice(0,80);
  }, 5000);
}

// Start everything
function start(){
  // start countdown
  updateCountdown();
  intervalId = setInterval(updateCountdown, REFRESH_INTERVAL_MS);

  // canvas setup and particles
  resizeCanvas();
  initParticles(80);
  particleFrame = requestAnimationFrame(animate);
}

// Handle resize
addEventListener('resize', ()=>{ resizeCanvas(); });

// Parallax cursor effect on cards
document.addEventListener('mousemove', (e)=>{
  const cards = document.querySelectorAll('.card');
  const cx = innerWidth/2, cy = innerHeight/2;
  const dx = (e.clientX - cx)/cx; const dy = (e.clientY - cy)/cy;
  cards.forEach((c,i)=>{
    const depth = (i%2===0) ? 6 : 10;
    c.style.transform = `translateY(${ -8 + dy*depth }px) translateX(${ dx*depth }px)`;
  });
});

// Safety: stop animations when tab hidden
document.addEventListener('visibilitychange', ()=>{
  if (document.hidden){ if (particleFrame) cancelAnimationFrame(particleFrame); }
  else { last = performance.now(); particleFrame = requestAnimationFrame(animate); }
});

// Kick off
start();
