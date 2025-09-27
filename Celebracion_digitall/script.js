/* script.js */
document.addEventListener('DOMContentLoaded', () => {
  // 1) Typewriter: "Feliz cumpleaños Belén"
  const message = "✨Feliz cumpleaños Belén✨";
  const target = document.getElementById('type-text');
  let i = 0;
  const speed = 60;
  (function type(){
    if(i < message.length){
      target.textContent += message.charAt(i);
      i++;
      setTimeout(type, speed);
    } else {
      // remove cursor after typing pause
      setTimeout(() => {
        const c = document.querySelector('.cursor');
        if(c) c.style.opacity = '0';
      }, 800);
    }
  })();

  // Canvas confetti setup
  const canvas = document.getElementById('confetti-canvas');
  const ctx = canvas.getContext('2d');
  function resizeCanvas(){
    canvas.width = canvas.clientWidth;
    canvas.height = canvas.clientHeight;
  }
  window.addEventListener('resize', resizeCanvas);
  resizeCanvas();

  // Simple confetti particle system
  function explodeConfetti(x, y, count = 160){
    const colors = ['#ff4d6d','#ffd166','#8bd3c7','#7cc0ff','#d08bff','#ffe08a','#ff9fb1','#c0ffee','#ffb3ff','#ffffb3','#b3ffff','#b3ffb3','#d3b3ff','#ffb3d9','#b3d9ff','#b3ffec'];
    const particles = [];
    for(let i=0;i<count;i++){
      const angle = Math.random() * Math.PI * 2;
      const speed = Math.random()*6 + 2;
      particles.push({
        x, y,
        vx: Math.cos(angle)*speed,
        vy: Math.sin(angle)*speed - (Math.random()*2),
        size: Math.random()*6 + 7,
        color: colors[Math.floor(Math.random()*colors.length)],
        rot: Math.random()*360,
        vr: (Math.random()-0.5)*12,
        life: Math.random()*90 + 60
      });
    }

    let frame = 0;
    function anim(){
      frame++;
      ctx.clearRect(0,0,canvas.width,canvas.height);
      particles.forEach(p => {
        p.vy += 0.12; // gravity
        p.x += p.vx;
        p.y += p.vy;
        p.rot += p.vr;
        p.life--;
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot * Math.PI / 180);
        ctx.fillStyle = p.color;
        ctx.fillRect(-p.size/2, -p.size/2, p.size, p.size*0.6);
        ctx.restore();
      });
      // remove dead
      for(let i=particles.length-1;i>=0;i--){
        if(particles[i].life <= 0) particles.splice(i,1);
      }
      if(particles.length > 0) requestAnimationFrame(anim);
      else ctx.clearRect(0,0,canvas.width,canvas.height);
    }
    anim();
  }

  // Candles behavior
  const candle1 = document.getElementById('candle-1');
  const candle9 = document.getElementById('candle-9');
  let extinguished = { '1':false, '9':false };

  function handleCandleClick(candleEl){
    if(!candleEl) return;
    const num = candleEl.dataset.number;
    if(extinguished[num]) return;
    // hide flame and add smoke
    candleEl.classList.add('extinguished');
    extinguished[num] = true;

    // small smoke puff
    const smoke = document.createElement('div');
    smoke.className = 'smoke';
    smoke.style.position = 'absolute';
    smoke.style.top = '-22px';
    smoke.style.left = '50%';
    smoke.style.transform = 'translateX(-50%)';
    smoke.style.opacity = '0.9';
    smoke.style.pointerEvents = 'none';
    candleEl.appendChild(smoke);

    // animate smoke with tiny canvas-ish effect using CSS
    smoke.animate([
      { transform: 'translate(-50%, 0) scale(0.6)', opacity: 0.9 },
      { transform: 'translate(-50%, -40px) scale(1.6)', opacity: 0.0 }
    ], { duration: 900, easing: 'cubic-bezier(.2,.9,.3,1)' })
    setTimeout(()=> smoke.remove(), 950);

    // check both
    if(extinguished['1'] && extinguished['9']){
      triggerCakeExplosion();
    }
  }

  candle1.addEventListener('click', ()=> handleCandleClick(candle1));
  candle9.addEventListener('click', ()=> handleCandleClick(candle9));
  // keyboard accessibility
  [candle1, candle9].forEach(el=>{
    el.addEventListener('keydown', (ev)=>{
      if(ev.key === 'Enter' || ev.key === ' ') {
        ev.preventDefault();
        handleCandleClick(el);
      }
    });
  });

  // Explosion sequence
  const cakeWrap = document.getElementById('cake-wrap');
  const envelope = document.getElementById('envelope');

  function triggerCakeExplosion(){
    // position for explosion: center of cakeWrap
    const rect = cakeWrap.getBoundingClientRect();
    const cx = rect.left + rect.width/2 - canvas.getBoundingClientRect().left;
    const cy = rect.top + rect.height/2 - canvas.getBoundingClientRect().top;

    // small delay before explode
    setTimeout(()=>{
      explodeConfetti(cx, cy, 3000);
      // animate cake scale & fade
      cakeWrap.animate([
        { transform: 'scale(1)', opacity: 1, filter: 'blur(0px)' },
        { transform: 'scale(0.3) rotate(-8deg)', opacity: 0, filter: 'blur(6px)' }
      ], { duration: 700, easing: 'cubic-bezier(.2,.9,.3,1)', fill:'forwards' });

      // after short timeout, hide cake and reveal envelope
      setTimeout(()=>{
        cakeWrap.classList.add('hidden');
        envelope.classList.remove('hidden');
        envelope.setAttribute('aria-hidden', 'false');
        // envelope float/entrance animation
        envelope.animate([
          { transform: 'translate(-50%, 20px) scale(0.9)', opacity:0 },
          { transform: 'translate(-50%, 0) scale(1)', opacity:1 }
        ], { duration:600, easing:'cubic-bezier(.2,.9,.3,1)' });
      }, 750);
    }, 220);
  }

  // Envelope click -> reveal card
  const cardModal = document.getElementById('card-modal');
  const closeCard = document.getElementById('close-card');
  envelope.addEventListener('click', ()=>{
    envelope.animate([{ transform: 'translate(-50%, 0) scale(1)' }, { transform: 'translate(-50%, -10px) scale(0.98)' }, { transform:'translate(-50%, 0) scale(1)' }], { duration:420 });
    setTimeout(()=>{
      cardModal.classList.remove('hidden');
    }, 180);
  });

  closeCard.addEventListener('click', ()=> cardModal.classList.add('hidden'));
  cardModal.addEventListener('click', (e)=> {
    if(e.target === cardModal) cardModal.classList.add('hidden');
  });

  // Balloons generator
  const balloonArea = document.getElementById('balloon-area');
  const balloonColors = ['#ff6b6b','#ffd166','#7bd389','#7cc0ff','#d08bff','#ff9fb1','#c0ffee','#ffb3ff','#ffffb3','#b3ffff','#b3ffb3','#d3b3ff','#ffb3d9','#b3d9ff','#b3ffec'];

  function spawnBalloon(i){
    const b = document.createElement('div');
    b.className = 'balloon';
    const left = Math.random() * 92 + 2; // percent
    const size = (Math.random()*18)+44; // px
    const color = balloonColors[Math.floor(Math.random()*balloonColors.length)];
    b.style.left = left + 'vw';
    b.style.width = size + 'px';
    b.style.height = Math.round(size*1.22) + 'px';
    b.style.background = `radial-gradient(circle at 30% 25%, rgba(255,255,255,0.6), rgba(255,255,255,0.08)), ${color}`;
    const dur = Math.random()*12 + 8; // 8s - 20s
    const delay = Math.random()*6;
    b.style.animationDuration = dur + 's';
    b.style.animationDelay = delay + 's';
    b.style.zIndex = 1;
    balloonArea.appendChild(b);
    // remove after full duration to keep DOM tidy
    setTimeout(()=> b.remove(), (dur + delay + 1) * 1000);
  }

  // spawn many balloons over time
  (function balloonLoop(){
    // spawn 1-3 at a time
    const batch = Math.floor(Math.random()*3) + 1;
    for(let i=0;i<batch;i++) spawnBalloon(i);
    setTimeout(balloonLoop, Math.random()*2200 + 1200);
  })();

  // ensure canvas sized right at start (some browsers need delay)
  setTimeout(resizeCanvas, 100);

});
