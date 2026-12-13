/* =========================================================
   EMAYABARATHI — PAPER JOURNAL MOTION SYSTEM
   Motion hierarchy:
   Hero       → layered depth + hand-drawn marks
   Work       → paper rise + photograph uncover
   Story      → physical photo settle
   Journey    → hand-drawn timeline
   Stack      → restrained stagger + technical blueprint
   Contact    → paper settle + ink reveal
   ========================================================= */

(() => {
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const coarsePointer = window.matchMedia('(pointer: coarse)').matches;
  const gsapReady = Boolean(window.gsap && window.ScrollTrigger);

  /* -------------------------------------------------------
     MOBILE NAV + TRAVELLING HAND-DRAWN ACTIVE LINE
     ------------------------------------------------------- */
  const nav = document.querySelector('.top-nav');
  const navToggle = document.querySelector('.nav-toggle');
  const navLinks = [...document.querySelectorAll('.nav-link')];
  const navInkLine = document.querySelector('.nav-ink-line');

  const closeNav = () => {
    if (!nav || !navToggle) return;
    nav.classList.remove('open');
    navToggle.setAttribute('aria-expanded', 'false');
    navToggle.setAttribute('aria-label', 'Open navigation');
    document.body.classList.remove('nav-open');
  };

  navToggle?.addEventListener('click', () => {
    const opening = !nav.classList.contains('open');
    nav.classList.toggle('open', opening);
    navToggle.setAttribute('aria-expanded', String(opening));
    navToggle.setAttribute('aria-label', opening ? 'Close navigation' : 'Open navigation');
    document.body.classList.toggle('nav-open', opening);
  });

  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && nav?.classList.contains('open')) {
      closeNav();
      navToggle?.focus();
    }
  });

  const moveNavInk = (link) => {
    if (!link || !nav || !navInkLine || window.innerWidth <= 840) return;
    const navRect = nav.getBoundingClientRect();
    const linkRect = link.getBoundingClientRect();
    navInkLine.style.width = `${Math.max(30, linkRect.width)}px`;
    navInkLine.style.transform = `translateX(${linkRect.left - navRect.left}px)`;
  };

  const setActiveLink = (id) => {
    navLinks.forEach(link => {
      const active = link.getAttribute('href') === `#${id}`;
      link.classList.toggle('active', active);
      if (active) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
      if (active) moveNavInk(link);
    });
  };

  const trackedSections = [...document.querySelectorAll('[data-section]')];
  const updateScrollSpy = () => {
    const probe = window.scrollY + Math.min(window.innerHeight * .36, 300);
    let current = trackedSections[0]?.id || 'home';
    trackedSections.forEach(section => {
      if (section.offsetTop <= probe) current = section.id;
    });
    const navTarget = current;
    setActiveLink(navTarget);
  };

  window.addEventListener('scroll', updateScrollSpy, { passive: true });
  window.addEventListener('resize', () => {
    const active = document.querySelector('.nav-link.active');
    moveNavInk(active);
    if (window.innerWidth > 840) closeNav();
  });

  /* -------------------------------------------------------
     LENIS SMOOTH SCROLL — progressive enhancement
     ------------------------------------------------------- */
  let lenis = null;
  if (!reducedMotion && window.Lenis) {
    lenis = new Lenis({
      duration: 1.05,
      smoothWheel: true,
      wheelMultiplier: .9,
      touchMultiplier: 1,
      anchors: false
    });

    if (!gsapReady) {
      const raf = (time) => {
        lenis.raf(time);
        requestAnimationFrame(raf);
      };
      requestAnimationFrame(raf);
    }
  }

  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', event => {
      const href = anchor.getAttribute('href');
      if (!href || href === '#') return;
      const target = document.querySelector(href);
      if (!target) return;
      event.preventDefault();
      closeNav();
      if (lenis) {
        lenis.scrollTo(target, { offset: -68, duration: 1.05 });
      } else {
        target.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth', block: 'start' });
      }
    });
  });

  /* -------------------------------------------------------
     HERO ROLE ROTATOR — repeating paper-label transition
     Backend Developer → Full-Stack Developer → Software Engineer
     Uses GSAP when available, with a native Web Animations fallback.
     ------------------------------------------------------- */
  const setupRoleRotator = () => {
    const roleElement = document.querySelector('.role-current');
    if (!roleElement || roleElement.dataset.rotatorBound === 'true') return;

    roleElement.dataset.rotatorBound = 'true';

    const roles = [
      'Backend Developer',
      'Full-Stack Developer',
      'Software Engineer'
    ];

    const currentText = roleElement.textContent.trim();
    let roleIndex = Math.max(0, roles.findIndex(role => role.toLowerCase() === currentText.toLowerCase()));
    let roleTimer = null;
    let firstTimer = null;
    let animating = false;

    if (reducedMotion) {
      roleElement.textContent = roles[roleIndex];
      return;
    }

    const rolePaper = roleElement.closest('.role-paper');

    const nativeSwap = async (nextText) => {
      if (!roleElement.animate) {
        roleElement.textContent = nextText;
        return;
      }

      const out = roleElement.animate(
        [
          { transform: 'translateY(0) rotate(0deg)', opacity: 1 },
          { transform: 'translateY(-10px) rotate(-1deg)', opacity: 0 }
        ],
        { duration: 260, easing: 'cubic-bezier(.4,0,1,1)', fill: 'forwards' }
      );
      await out.finished.catch(() => {});

      roleElement.textContent = nextText;

      const incoming = roleElement.animate(
        [
          { transform: 'translateY(12px) rotate(1deg)', opacity: 0 },
          { transform: 'translateY(0) rotate(0deg)', opacity: 1 }
        ],
        { duration: 420, easing: 'cubic-bezier(.22,1,.36,1)', fill: 'forwards' }
      );

      rolePaper?.animate?.(
        [
          { transform: 'rotate(-.6deg) translateY(0)' },
          { transform: 'rotate(0deg) translateY(-1px)' },
          { transform: 'rotate(-.6deg) translateY(0)' }
        ],
        { duration: 360, easing: 'cubic-bezier(.22,1,.36,1)' }
      );

      await incoming.finished.catch(() => {});
    };

    const rotateRole = async () => {
      if (animating || document.hidden) return;
      animating = true;
      const nextIndex = (roleIndex + 1) % roles.length;

      if (window.gsap) {
        await new Promise(resolve => {
          const tl = window.gsap.timeline({ onComplete: resolve });
          tl.to(roleElement, {
            y: -10,
            opacity: 0,
            rotate: -1,
            duration: .26,
            ease: 'power2.in'
          })
          .set(roleElement, { textContent: roles[nextIndex] })
          .fromTo(roleElement,
            { y: 12, opacity: 0, rotate: 1 },
            { y: 0, opacity: 1, rotate: 0, duration: .42, ease: 'power3.out' }
          );

          if (rolePaper) {
            tl.fromTo(rolePaper,
              { rotate: -.6, y: 0 },
              { rotate: 0, y: -1, duration: .18, ease: 'power2.out', yoyo: true, repeat: 1 },
              0
            );
          }
        });
      } else {
        await nativeSwap(roles[nextIndex]);
      }

      roleIndex = nextIndex;
      animating = false;
    };

    const stopRoleRotation = () => {
      if (firstTimer) {
        window.clearTimeout(firstTimer);
        firstTimer = null;
      }
      if (roleTimer) {
        window.clearInterval(roleTimer);
        roleTimer = null;
      }
    };

    const startRoleRotation = () => {
      stopRoleRotation();
      if (document.hidden) return;

      /* Let the hero settle, then repeat continuously. */
      firstTimer = window.setTimeout(() => {
        rotateRole();
        roleTimer = window.setInterval(rotateRole, 2800);
      }, 2200);
    };

    document.addEventListener('visibilitychange', () => {
      if (document.hidden) stopRoleRotation();
      else startRoleRotation();
    });

    startRoleRotation();
  };

  if (!gsapReady || reducedMotion) {
    setupRoleRotator();
    updateScrollSpy();
    moveNavInk(document.querySelector('.nav-link.active'));
    return setupNonMotionFeatures();
  }

  document.body.classList.add('motion-enabled');
  const { gsap, ScrollTrigger } = window;
  gsap.registerPlugin(ScrollTrigger);

  if (lenis) {
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add(time => lenis.raf(time * 1000));
    gsap.ticker.lagSmoothing(0);
  }

  /* -------------------------------------------------------
     INITIAL LOAD — signature, nav, hero
     ------------------------------------------------------- */
  const signaturePath = document.querySelector('.signature-stroke');
  if (signaturePath) {
    gsap.set(signaturePath, { strokeDasharray: 1, strokeDashoffset: 1 });
  }

  const heroTl = gsap.timeline({ defaults: { ease: 'power3.out' } });
  heroTl
    .to(signaturePath, { strokeDashoffset: 0, duration: 1.05 }, 0)
    .from('.brand-text', { opacity: 0, x: -10, duration: .65 }, .12)
    .from('.nav-link', { opacity: 0, y: 8, stagger: .06, duration: .45 }, .18)
    .from('.hello-note', { opacity: 0, y: 8, rotate: -5, duration: .55 }, .28)
    .from('.hero-name', { opacity: 0, y: 24, duration: .72 }, .33)
    .from('.hero-role-block, .hero-role', { opacity: 0, y: 18, duration: .62 }, .43)
    .from('.hero-lede', { opacity: 0, y: 12, duration: .55 }, .52)
    .from('.hero-actions > *', { opacity: 0, y: 10, stagger: .08, duration: .45 }, .6)
    .from('.portrait-paper', { opacity: 0, y: 24, rotate: -2.2, duration: .95 }, .34)
    .from('.code-fragment', { opacity: 0, x: -16, y: 16, duration: .72 }, .68)
    .from('.chart-fragment', { opacity: 0, x: 14, y: 12, duration: .72 }, .74)
    .from('.developer-note', { opacity: 0, y: 12, rotate: -3, duration: .55 }, .76);

  const arrowPaths = document.querySelectorAll('.hand-arrow path');
  arrowPaths.forEach(path => gsap.set(path, { strokeDasharray: 1, strokeDashoffset: 1 }));
  heroTl.to(arrowPaths, { strokeDashoffset: 0, stagger: .14, duration: .72, ease: 'power1.inOut' }, .72);

  const chartLine = document.querySelector('.chart-line');
  if (chartLine) {
    gsap.set(chartLine, { strokeDasharray: 1, strokeDashoffset: 1 });
    heroTl.to(chartLine, { strokeDashoffset: 0, duration: .9, ease: 'power2.inOut' }, .88);
  }

  setupRoleRotator();

  /* -------------------------------------------------------
     INK REVEALS — handwritten words only
     ------------------------------------------------------- */
  document.querySelectorAll('[data-ink]').forEach(el => {
    gsap.fromTo(el,
      { clipPath: 'inset(0 100% 0 0)' },
      {
        clipPath: 'inset(0 0% 0 0)',
        duration: .92,
        ease: 'power2.inOut',
        scrollTrigger: {
          trigger: el,
          start: 'top 88%',
          once: true
        }
      }
    );
  });

  /* -------------------------------------------------------
     HERO COLLAGE POINTER DEPTH — desktop only
     ------------------------------------------------------- */
  if (!coarsePointer && window.innerWidth > 840) {
    const scene = document.querySelector('.parallax-scene');
    const layers = [...document.querySelectorAll('.hero-collage .parallax-layer')];

    if (scene && layers.length) {
      const quick = layers.map(layer => ({
        layer,
        depth: Number(layer.dataset.depth || 4),
        x: gsap.quickTo(layer, 'x', { duration: .55, ease: 'power3.out' }),
        y: gsap.quickTo(layer, 'y', { duration: .55, ease: 'power3.out' })
      }));

      scene.addEventListener('pointermove', event => {
        const rect = scene.getBoundingClientRect();
        const nx = (event.clientX - rect.left) / rect.width - .5;
        const ny = (event.clientY - rect.top) / rect.height - .5;
        quick.forEach(item => {
          item.x(nx * item.depth * 1.9);
          item.y(ny * item.depth * 1.35);
        });
      });

      scene.addEventListener('pointerleave', () => {
        quick.forEach(item => { item.x(0); item.y(0); });
      });
    }
  }

  /* -------------------------------------------------------
     TORN SECTION ARRIVAL — refined 20–40px layer movement
     ------------------------------------------------------- */
  gsap.utils.toArray('.paper-section:not(.hero)').forEach(section => {
    gsap.from(section, {
      y: 28,
      duration: .85,
      ease: 'power3.out',
      scrollTrigger: {
        trigger: section,
        start: 'top 96%',
        once: true
      }
    });
  });

  /* -------------------------------------------------------
     SELECTED WORK — sticky intro + paper reveals
     ------------------------------------------------------- */
  gsap.from('.paper-mask-heading span', {
    yPercent: 110,
    duration: .86,
    ease: 'power3.out',
    scrollTrigger: { trigger: '.work-intro', start: 'top 78%', once: true }
  });

  gsap.utils.toArray('.project-paper-card').forEach((card, index) => {
    const mask = card.querySelector('.project-paper-mask');
    const image = card.querySelector('img');

    gsap.from(card, {
      y: 36,
      opacity: 0,
      duration: .78,
      delay: Math.min(index * .035, .12),
      ease: 'power3.out',
      scrollTrigger: { trigger: card, start: 'top 88%', once: true }
    });

    if (mask) {
      gsap.to(mask, {
        xPercent: 108,
        duration: 1,
        ease: 'power3.inOut',
        scrollTrigger: { trigger: card, start: 'top 82%', once: true }
      });
    }

    if (image) {
      gsap.fromTo(image, { scale: 1.045 }, {
        scale: 1,
        duration: 1.15,
        ease: 'power3.out',
        scrollTrigger: { trigger: card, start: 'top 82%', once: true }
      });
    }
  });

  /* -------------------------------------------------------
     STORY — taped photo settles physically
     ------------------------------------------------------- */
  gsap.fromTo('.story-photo',
    { y: 28, rotate: -3.4 },
    {
      y: 0,
      rotate: -1.05,
      duration: 1.05,
      ease: 'power3.out',
      scrollTrigger: { trigger: '.story-photo-stage', start: 'top 80%', once: true }
    }
  );

  gsap.fromTo('.paperclip', { y: -8, rotate: 8 }, {
    y: 0,
    rotate: 4,
    duration: .9,
    ease: 'power3.out',
    scrollTrigger: { trigger: '.story-photo-stage', start: 'top 82%', once: true }
  });

  gsap.from('.story-copy > *:not(.script-kicker), .fact-row', {
    y: 16,
    opacity: 0,
    stagger: .08,
    duration: .6,
    ease: 'power2.out',
    scrollTrigger: { trigger: '.story-section', start: 'top 72%', once: true }
  });

  /* subtle scroll parallax only on physical paper pieces */
  const motionMedia = gsap.matchMedia();
  motionMedia.add('(min-width: 841px)', () => {
    gsap.to('.story-grid-paper', {
      y: -18,
      ease: 'none',
      scrollTrigger: { trigger: '.story-section', start: 'top bottom', end: 'bottom top', scrub: .7 }
    });
    gsap.to('.hand-note', {
      y: -28,
      ease: 'none',
      scrollTrigger: { trigger: '.story-section', start: 'top bottom', end: 'bottom top', scrub: .7 }
    });
  });

  /* -------------------------------------------------------
     JOURNEY — draw line then release milestones
     ------------------------------------------------------- */
  const journeyPath = document.querySelector('.journey-path');
  if (journeyPath && window.innerWidth > 840) {
    gsap.set(journeyPath, { strokeDasharray: 1, strokeDashoffset: 1 });
    gsap.to(journeyPath, {
      strokeDashoffset: 0,
      ease: 'none',
      scrollTrigger: {
        trigger: '.journey-board',
        start: 'top 78%',
        end: 'bottom 55%',
        scrub: .7
      }
    });

    gsap.utils.toArray('.milestone').forEach((milestone, index) => {
      gsap.from(milestone, {
        opacity: 0,
        y: 12,
        duration: .45,
        ease: 'power2.out',
        scrollTrigger: {
          trigger: '.journey-board',
          start: `${68 - index * 9}% 78%`,
          once: true
        }
      });
    });
  } else {
    gsap.from('.milestone', {
      opacity: 0,
      x: 12,
      stagger: .09,
      duration: .5,
      scrollTrigger: { trigger: '.journey-board', start: 'top 82%', once: true }
    });
  }

  /* -------------------------------------------------------
     CORE STACK — stable stagger + blueprint draw
     ------------------------------------------------------- */
  gsap.from('.stack-group', {
    y: 16,
    opacity: 0,
    stagger: .08,
    duration: .58,
    ease: 'power2.out',
    scrollTrigger: { trigger: '.stack-groups', start: 'top 82%', once: true }
  });

  const blueprintPaper = document.querySelector('.blueprint-paper');
  if (blueprintPaper) {
    const desktopBlueprint = window.innerWidth > 680;

    if (desktopBlueprint) {
      const connector = (id) => document.querySelector(id);
      const primaryPaths = ['#bp-user-web', '#bp-web-api', '#bp-api-db'].map(connector).filter(Boolean);
      const secondaryPaths = ['#bp-api-worker', '#bp-worker-data', '#bp-data-ml'].map(connector).filter(Boolean);
      const allPaths = [...primaryPaths, ...secondaryPaths];

      allPaths.forEach(path => gsap.set(path, { strokeDasharray: 1, strokeDashoffset: 1 }));
      gsap.set('.bp-node:not(.bp-user)', { opacity: 0, y: 5 });
      gsap.set('.bp-gold-mark, .bp-gold-star, .bp-port-gold', { opacity: 0 });
      gsap.set('.bp-hand-notes, .bp-connector-labels, .bp-legend, .bp-tech-marks, .bp-group-bracket, .bp-group-label', { opacity: 0 });

      const bpTl = gsap.timeline({
        scrollTrigger: { trigger: blueprintPaper, start: 'top 82%', once: true }
      });

      bpTl
        .to('#bp-user-web', { strokeDashoffset: 0, duration: .18, ease: 'power1.inOut' })
        .to('.bp-web', { opacity: 1, y: 0, duration: .16, ease: 'power2.out' }, '-=.02')
        .to('#bp-web-api', { strokeDashoffset: 0, duration: .18, ease: 'power1.inOut' })
        .to('.bp-fastapi', { opacity: 1, y: 0, duration: .18, ease: 'power2.out' }, '-=.03')
        .to('#bp-api-db', { strokeDashoffset: 0, duration: .19, ease: 'power1.inOut' })
        .to('.bp-db', { opacity: 1, y: 0, duration: .16, ease: 'power2.out' }, '-=.03')
        .to('#bp-api-worker', { strokeDashoffset: 0, duration: .16, ease: 'power1.inOut' })
        .to('.bp-worker', { opacity: 1, y: 0, duration: .15, ease: 'power2.out' }, '-=.02')
        .to('#bp-worker-data', { strokeDashoffset: 0, duration: .12, ease: 'none' })
        .to('.bp-data', { opacity: 1, y: 0, duration: .12 }, '-=.02')
        .to('#bp-data-ml', { strokeDashoffset: 0, duration: .12, ease: 'none' })
        .to('.bp-ml', { opacity: 1, y: 0, duration: .12 }, '-=.02')
        .to('.bp-group-bracket, .bp-group-label', { opacity: .58, duration: .12 }, '-=.05')
        .to('.bp-tech-marks, .bp-connector-labels, .bp-hand-notes, .bp-legend', { opacity: 1, duration: .18 }, '-=.04')
        .to('.bp-gold-mark, .bp-gold-star, .bp-port-gold', { opacity: 1, duration: .18 }, '-=.12');

      /*
       * After the first architecture draw, keep the diagram readable and
       * replay only the request/data flow. A small gold point travels through
       * the primary request path, pauses, then follows the async Python path.
       * The replay is intentionally slow and pauses whenever the sketch is
       * outside the viewport.
       */
      const flowDot = document.querySelector('#bp-flow-dot');
      let flowReplay = null;
      let replayStartCall = null;
      let blueprintVisible = false;

      const positionFlowDot = (path, progress) => {
        if (!flowDot || !path) return;
        const length = path.getTotalLength();
        const point = path.getPointAtLength(length * progress);
        gsap.set(flowDot, { attr: { cx: point.x, cy: point.y } });
      };

      const addFlowSegment = (timeline, path, duration, position) => {
        if (!path) return;
        const state = { progress: 0 };
        timeline.to(state, {
          progress: 1,
          duration,
          ease: 'power1.inOut',
          onStart: () => {
            state.progress = 0;
            positionFlowDot(path, 0);
            gsap.set(flowDot, { opacity: 1 });
          },
          onUpdate: () => positionFlowDot(path, state.progress)
        }, position);
      };

      const buildFlowReplay = () => {
        if (!flowDot) return null;
        const replay = gsap.timeline({ paused: true, repeat: -1, repeatDelay: 6.8 });

        addFlowSegment(replay, primaryPaths[0], .72, 0);
        addFlowSegment(replay, primaryPaths[1], .82, '>-.04');
        addFlowSegment(replay, primaryPaths[2], .9, '>-.04');
        replay.to(flowDot, { opacity: 0, duration: .22 }, '>.14');

        addFlowSegment(replay, secondaryPaths[0], .62, '>.65');
        addFlowSegment(replay, secondaryPaths[1], .72, '>-.02');
        addFlowSegment(replay, secondaryPaths[2], .76, '>-.02');
        replay.to(flowDot, { opacity: 0, duration: .28 }, '>.12');

        return replay;
      };

      flowReplay = buildFlowReplay();

      if (flowReplay) {
        const visibilityObserver = new IntersectionObserver(([entry]) => {
          blueprintVisible = Boolean(entry?.isIntersecting);
          if (!blueprintVisible) {
            flowReplay.pause();
            gsap.set(flowDot, { opacity: 0 });
            return;
          }
          if (bpTl.progress() === 1 && !replayStartCall) {
            replayStartCall = gsap.delayedCall(3.8, () => {
              replayStartCall = null;
              if (blueprintVisible) flowReplay.restart(true);
            });
          } else if (bpTl.progress() === 1 && flowReplay.progress() > 0) {
            flowReplay.resume();
          }
        }, { threshold: .28 });

        visibilityObserver.observe(blueprintPaper);

        bpTl.eventCallback('onComplete', () => {
          if (!blueprintVisible || replayStartCall) return;
          replayStartCall = gsap.delayedCall(3.8, () => {
            replayStartCall = null;
            if (blueprintVisible) flowReplay.restart(true);
          });
        });
      }
    } else {
      gsap.from('.blueprint-mobile > *', {
        opacity: 0,
        y: 8,
        stagger: .055,
        duration: .28,
        ease: 'power2.out',
        scrollTrigger: { trigger: blueprintPaper, start: 'top 84%', once: true }
      });
    }
  }

  /* -------------------------------------------------------
     CONTACT — final scrapbook page
     ------------------------------------------------------- */
  gsap.from('.connect-note', {
    y: 24,
    rotate: -5,
    opacity: 0,
    duration: .8,
    ease: 'power3.out',
    scrollTrigger: { trigger: '.contact-shell', start: 'top 82%', once: true }
  });
  gsap.from('.contact-copy > *', {
    y: 12,
    opacity: 0,
    stagger: .08,
    duration: .55,
    scrollTrigger: { trigger: '.contact-shell', start: 'top 80%', once: true }
  });
  gsap.from('.paper-cta', {
    y: 16,
    rotate: 3,
    opacity: 0,
    duration: .68,
    scrollTrigger: { trigger: '.contact-shell', start: 'top 76%', once: true }
  });

  setupNonMotionFeatures();
  updateScrollSpy();
  requestAnimationFrame(() => moveNavInk(document.querySelector('.nav-link.active')));

  function setupNonMotionFeatures() {
    /* Contact delivery:
       1) Render custom backend -> branded HTML email
       2) Direct email link -> final fallback
    */
    const form = document.querySelector('.contact-form-modern');
    const formStatus = document.getElementById('formStatus');
    const submitButton = document.getElementById('contactSubmit') || form?.querySelector('button[type="submit"]');
    const submitLabel = submitButton?.querySelector('.contact-submit-label');

    const PRIMARY_CONTACT_ENDPOINT = 'https://my-portfolio-backend-4v85.onrender.com/send_email';

    const setContactState = (state, message = '') => {
      if (!formStatus) return;

      const sending = state === 'sending';

      if (submitButton) {
        submitButton.disabled = sending;
        submitButton.classList.toggle('is-sending', sending);
      }

      if (submitLabel) {
        submitLabel.textContent = sending ? 'Sending…' : 'Send Message';
      } else if (submitButton) {
        submitButton.dataset.originalHtml ||= submitButton.innerHTML;
        submitButton.innerHTML = sending
          ? 'Sending…'
          : submitButton.dataset.originalHtml;
      }

      formStatus.style.color =
        state === 'success'
          ? 'var(--navy)'
          : state === 'error'
            ? 'var(--gold)'
            : 'var(--ink-blue)';

      if (state === 'error') {
        formStatus.innerHTML = `${message || 'The message service is temporarily unavailable.'} <a href="mailto:emayab08@gmail.com">Email me directly ↗</a>`;
      } else {
        formStatus.textContent = message;
      }
    };

    const sendViaRender = async (formData) => {
      console.info('[Contact] Sending via Render backend...');

      const response = await fetch(PRIMARY_CONTACT_ENDPOINT, {
        method: 'POST',
        body: formData
      });

      let data = {};
      try {
        data = await response.json();
      } catch {
        data = {};
      }

      console.info('[Contact] Render response:', response.status, data);

      if (!response.ok || data.status !== 'success') {
        throw new Error(data.msg || `Render returned ${response.status}`);
      }

      return data;
    };

    if (form && formStatus && !form.dataset.bound) {
      form.dataset.bound = 'true';

      form.addEventListener('submit', async event => {
        event.preventDefault();

        if (!form.reportValidity()) return;

        const initialFormData = new FormData(form);

        // Honeypot: silently ignore bot submissions.
        if (String(initialFormData.get('_honey') || initialFormData.get('_gotcha') || '').trim()) {
          form.reset();
          return;
        }

        setContactState('sending', 'Sending your message…');

        try {
          // -------------------------------------------------
          // 1. PRIMARY — RENDER CUSTOM BACKEND
          // -------------------------------------------------
          await sendViaRender(initialFormData);

          setContactState(
            'success',
            'Message sent successfully. I’ll get back to you soon.'
          );

          form.reset();

          window.setTimeout(() => {
            if (contactModal?.open) closeContactModal();
            formStatus.textContent = '';
          }, 1500);

          return;

        } catch (renderError) {
          console.error('[Contact] Render delivery failed:', renderError);

          // -------------------------------------------------
          // 2. FINAL FALLBACK — DIRECT EMAIL
          // -------------------------------------------------
          setContactState(
            'error',
            'I couldn’t send the message automatically.'
          );
        } finally {
          if (submitButton) {
            submitButton.disabled = false;
            submitButton.classList.remove('is-sending');
          }

          if (submitLabel) {
            submitLabel.textContent = 'Send Message';
          } else if (submitButton?.dataset.originalHtml) {
            submitButton.innerHTML = submitButton.dataset.originalHtml;
          }
        }
      });
    }

    /* Contact form now opens in a paper-style modal instead of expanding inline. */
    const contactModal = document.getElementById('contactModal');
    const openContactButton = document.querySelector('.contact-open');
    const closeContactButtons = document.querySelectorAll('[data-close-modal]');

    const openContactModal = () => {
      if (!contactModal) return;
      if (typeof contactModal.showModal === 'function') {
        contactModal.showModal();
      } else {
        contactModal.setAttribute('open', 'open');
      }
      document.documentElement.classList.add('modal-open');
      document.body.classList.add('modal-open');
      window.setTimeout(() => {
        document.getElementById('name')?.focus();
        if (lenis) lenis.resize();
        if (gsapReady) window.ScrollTrigger?.refresh();
      }, 40);
    };

    const closeContactModal = () => {
      if (!contactModal) return;
      if (typeof contactModal.close === 'function') {
        contactModal.close();
      } else {
        contactModal.removeAttribute('open');
      }
      document.documentElement.classList.remove('modal-open');
      document.body.classList.remove('modal-open');
      openContactButton?.focus();
    };

    openContactButton?.addEventListener('click', openContactModal);
    closeContactButtons.forEach(button => button.addEventListener('click', closeContactModal));
    contactModal?.addEventListener('cancel', (event) => {
      event.preventDefault();
      closeContactModal();
    });
  }
})();