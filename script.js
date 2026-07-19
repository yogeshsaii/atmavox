(() => {
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const header = document.querySelector('[data-header]');
  const cursorGlow = document.querySelector('.cursor-glow');
  const revealItems = document.querySelectorAll('.reveal');
  const year = document.querySelector('#year');
  const interestForm = document.querySelector('#interest-form');
  const formSuccess = document.querySelector('#form-success');

  year.textContent = new Date().getFullYear();

  const handleScroll = () => header.classList.toggle('is-scrolled', window.scrollY > 20);
  handleScroll();
  window.addEventListener('scroll', handleScroll, { passive: true });

  if (!reduceMotion) {
    const revealObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          revealObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.13 });
    revealItems.forEach((item) => revealObserver.observe(item));
  } else {
    revealItems.forEach((item) => item.classList.add('is-visible'));
  }

  if (window.matchMedia('(pointer: fine)').matches && !reduceMotion) {
    document.body.classList.add('has-pointer');
    window.addEventListener('pointermove', (event) => {
      cursorGlow.style.transform = `translate(${event.clientX}px, ${event.clientY}px)`;
    }, { passive: true });

    document.querySelectorAll('[data-tilt-area]').forEach((area) => {
      const interactive = area.querySelectorAll('[data-depth]');
      area.addEventListener('pointermove', (event) => {
        const rect = area.getBoundingClientRect();
        const x = (event.clientX - rect.left) / rect.width - .5;
        const y = (event.clientY - rect.top) / rect.height - .5;
        interactive.forEach((element) => {
          const depth = Number(element.dataset.depth || 10);
          const base = element.classList.contains('device-front') ? 'rotateZ(-7deg) rotateY(10deg)' : element.classList.contains('device-back') ? 'rotateZ(7deg) rotateY(-12deg)' : '';
          element.style.transform = `translate(${x * depth}px, ${y * depth}px) translateZ(${depth}px) ${base}`;
        });
      });
      area.addEventListener('pointerleave', () => interactive.forEach((element) => element.style.transform = ''));
    });

    const stage = document.querySelector('[data-rubin-stage]');
    const windowCard = document.querySelector('[data-rubin-window]');
    if (stage && windowCard) {
      stage.addEventListener('pointermove', (event) => {
        const rect = stage.getBoundingClientRect();
        const x = (event.clientX - rect.left) / rect.width - .5;
        const y = (event.clientY - rect.top) / rect.height - .5;
        windowCard.style.transform = `translate(calc(-50% + ${x * 18}px), calc(-50% + ${y * 10}px)) rotateX(${5 - y * 4}deg) rotateY(${-10 + x * 8}deg) rotateZ(${-2 + x * 1.2}deg)`;
      });
      stage.addEventListener('pointerleave', () => { windowCard.style.transform = ''; });
    }
  }

  interestForm.addEventListener('submit', (event) => {
    event.preventDefault();
    const email = new FormData(interestForm).get('email');
    const subject = encodeURIComponent('AtmaVox / Rubin — I’m interested');
    const body = encodeURIComponent(`Hi AtmaVox,\n\nPlease keep me in the loop about Rubin.\n\nMy email: ${email}`);
    window.location.href = `mailto:yogeshsai02345@gmail.com?subject=${subject}&body=${body}`;
    formSuccess.hidden = false;
    interestForm.reset();
  });

  if (reduceMotion) return;

  const canvas = document.querySelector('#atmosphere');
  const ctx = canvas.getContext('2d');
  let particles = [];
  let width = 0;
  let height = 0;
  let animationFrame;

  const createParticles = () => {
    const density = Math.min(80, Math.max(35, Math.floor(window.innerWidth / 19)));
    particles = Array.from({ length: density }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      radius: Math.random() * 1.25 + .18,
      velocity: Math.random() * .12 + .025,
      drift: (Math.random() - .5) * .08,
      alpha: Math.random() * .42 + .08,
      phase: Math.random() * Math.PI * 2,
      violet: Math.random() > .27,
    }));
  };

  const resize = () => {
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = width * ratio;
    canvas.height = height * ratio;
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    createParticles();
  };

  const draw = (time) => {
    ctx.clearRect(0, 0, width, height);
    particles.forEach((particle) => {
      particle.y -= particle.velocity;
      particle.x += Math.sin(time / 1700 + particle.phase) * particle.drift;
      if (particle.y < -5) { particle.y = height + 5; particle.x = Math.random() * width; }
      const glow = .5 + Math.sin(time / 1300 + particle.phase) * .5;
      ctx.beginPath();
      ctx.fillStyle = particle.violet
        ? `rgba(184, 144, 255, ${particle.alpha * glow})`
        : `rgba(244, 182, 110, ${particle.alpha * glow})`;
      ctx.arc(particle.x, particle.y, particle.radius, 0, Math.PI * 2);
      ctx.fill();
    });
    animationFrame = requestAnimationFrame(draw);
  };

  resize();
  window.addEventListener('resize', resize, { passive: true });
  animationFrame = requestAnimationFrame(draw);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) cancelAnimationFrame(animationFrame);
    else animationFrame = requestAnimationFrame(draw);
  });
})();
