/**
 * 3D Opening Experience Controller
 * - Postcard rotates into 3D view over the Venetian canal
 * - Pointer-driven 3D perspective tilt + specular sheen
 * - Realistic 3D postcard flip (front <-> back)
 * - Silk ribbon unwrapping & wax seal release
 * - 3D Bifold card opening in perspective + SVG handwriting reveal
 * - Cinematic architectural transition into the main editorial invitation
 */
(function () {
  function runHandwriting(svgEl, onComplete) {
    if (!svgEl || !window.gsap) return;
    const paths = svgEl.querySelectorAll('.hw-stroke');
    const fillLabel = svgEl.querySelector('.hw-text-reveal');

    paths.forEach((p) => {
      const len = typeof p.getTotalLength === 'function' ? p.getTotalLength() : 220;
      p.style.strokeDasharray = len;
      p.style.strokeDashoffset = len;
      p.style.opacity = '1';
    });

    if (fillLabel) {
      window.gsap.set(fillLabel, {
        opacity: 1,
        clipPath: 'inset(0 100% 0 0)',
        webkitClipPath: 'inset(0 100% 0 0)'
      });
    }

    const tl = window.gsap.timeline({
      onComplete: () => {
        if (fillLabel) {
          fillLabel.style.clipPath = 'none';
          fillLabel.style.webkitClipPath = 'none';
        }
        if (onComplete) onComplete();
      }
    });
    if (fillLabel) {
      tl.to(fillLabel, {
        clipPath: 'inset(0 0% 0 0)',
        webkitClipPath: 'inset(0 0% 0 0)',
        duration: 0.78,
        ease: 'power2.inOut'
      }, 0);
    }
    tl.to(paths, {
      strokeDashoffset: 0,
      duration: 0.72,
      stagger: 0.14,
      ease: 'power2.inOut'
    }, 0.08);
    return tl;
  }

  window.animateHandwriting = runHandwriting;

  document.addEventListener('DOMContentLoaded', () => {
    const gsap = window.gsap;
    const openingStage = document.getElementById('opening-stage');
    const postcardRig = document.getElementById('postcard-rig');
    const postcardCard = document.getElementById('postcard-card');
    const ribbonAssembly = document.getElementById('ribbon-assembly');
    const bifold = document.getElementById('bifold-invitation');
    const bifoldHinge = document.getElementById('bifold-cover-hinge');
    const bifoldSvg = document.getElementById('bifold-handwriting');
    const flipBtn = document.getElementById('btn-flip-postcard');
    const unwrapBtn = document.getElementById('btn-unwrap-card');
    const waxSealBtn = document.getElementById('wax-seal-btn');
    const enterBtn = document.getElementById('btn-enter-celebration');
    const skipBtn = document.getElementById('btn-skip-opening');
    const replayBtns = document.querySelectorAll('[data-replay-opening]');
    const nav = document.getElementById('editorial-nav');
    const veil = document.getElementById('cinematic-veil');

    if (!openingStage || !postcardRig || !gsap) return;

    let isFlipped = false;
    let isUnsealed = false;
    let isTransitioning = false;

    // 1. Initial 3D Entrance: Postcard rotates into view smoothly
    function playEntranceAnimation() {
      isFlipped = false;
      isUnsealed = false;
      isTransitioning = false;

      gsap.set(postcardRig, {
        rotationY: -28,
        rotationX: 10,
        z: 24,
        scale: 0.9,
        opacity: 0.05
      });
      gsap.set(postcardCard, { rotationY: 0, opacity: 1, scale: 1 });
      gsap.set(ribbonAssembly, { opacity: 1, scale: 1, pointerEvents: 'auto' });
      gsap.set('.ribbon-band-h', { scaleX: 1, x: 0, opacity: 1 });
      gsap.set('.ribbon-band-v', { scaleY: 1, y: 0, opacity: 1 });
      gsap.set('.bow-loop--left', { rotation: -18, x: 0, scale: 1, opacity: 1 });
      gsap.set('.bow-loop--right', { rotation: 18, x: 0, scale: 1, opacity: 1 });
      gsap.set('.bow-tail--left', { rotation: 24, y: 0, opacity: 1 });
      gsap.set('.bow-tail--right', { rotation: -24, y: 0, opacity: 1 });
      gsap.set(waxSealBtn, { scale: 1, rotation: 0, opacity: 1, y: 0 });
      gsap.set(bifold, { opacity: 0, scale: 0.96 });
      bifold.classList.remove('is-active');
      gsap.set(bifoldHinge, { rotationY: 0 });

      if (flipBtn) {
        flipBtn.style.display = 'inline-flex';
        flipBtn.textContent = 'Flip Postcard';
      }
      if (unwrapBtn) unwrapBtn.style.display = 'inline-flex';

      gsap.to(postcardRig, {
        rotationY: 0,
        rotationX: 2,
        z: 24,
        scale: 1,
        opacity: 1,
        duration: 1.15,
        delay: 0.1,
        ease: 'power3.out'
      });
    }

    playEntranceAnimation();

    // 2. Pointer-driven 3D perspective tilt + specular sheen + canal camera sync
    openingStage.addEventListener('pointermove', (e) => {
      const rect = openingStage.getBoundingClientRect();
      const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      const ny = ((e.clientY - rect.top) / rect.height) * 2 - 1;

      if (window.VenetianCanal) {
        window.VenetianCanal.setHoverTilt(nx, ny);
      }

      if (!isTransitioning) {
        gsap.to(postcardRig, {
          rotationY: nx * 9,
          rotationX: -ny * 6.5,
          duration: 0.65,
          ease: 'power2.out',
          overwrite: 'auto'
        });
      }

      postcardRig.style.setProperty('--mx', `${((nx + 1) * 50).toFixed(1)}%`);
      postcardRig.style.setProperty('--my', `${((ny + 1) * 50).toFixed(1)}%`);
    });

    openingStage.addEventListener('pointerleave', () => {
      if (window.VenetianCanal) window.VenetianCanal.setHoverTilt(0, 0);
      gsap.to(postcardRig, { rotationY: 0, rotationX: 2, duration: 0.9, ease: 'power2.out' });
    });

    // 3. Realistic 3D Postcard Flip
    function togglePostcardFlip() {
      if (isUnsealed || isTransitioning) return;
      isFlipped = !isFlipped;

      const tl = gsap.timeline();
      tl.to(ribbonAssembly, {
        opacity: isFlipped ? 0 : 1,
        duration: 0.28,
        delay: isFlipped ? 0.05 : 0.48,
        onComplete: () => {
          ribbonAssembly.style.pointerEvents = isFlipped ? 'none' : 'auto';
        }
      }, 0)
      .to(postcardCard, {
        z: 70,
        duration: 0.35,
        ease: 'power2.out'
      }, 0)
      .to(postcardCard, {
        rotationY: isFlipped ? 180 : 0,
        duration: 0.9,
        ease: 'power3.inOut'
      }, 0)
      .to(postcardCard, {
        z: 0,
        duration: 0.4,
        ease: 'power2.inOut'
      }, 0.48);

      if (flipBtn) {
        flipBtn.textContent = isFlipped ? 'View Front Illustration' : 'Flip Postcard';
      }
    }

    if (flipBtn) flipBtn.addEventListener('click', togglePostcardFlip);

    // Allow clicking card body directly to flip before unsealing
    postcardCard.addEventListener('click', (e) => {
      if (e.target.closest('#wax-seal-btn') || e.target.closest('#ribbon-bow-knot')) return;
      togglePostcardFlip();
    });

    // 4. Unwrap Decorative Silk Ribbon & Open 3D Bifold Card in Perspective
    function unwrapAndOpenCard() {
      if (isUnsealed || isTransitioning) return;
      isUnsealed = true;
      isTransitioning = true;

      const master = gsap.timeline({
        onComplete: () => {
          isTransitioning = false;
        }
      });

      // Ensure card faces front if flipped
      if (isFlipped) {
        isFlipped = false;
        master.to(postcardCard, { rotationY: 0, duration: 0.7, ease: 'power2.inOut' });
      }

      // Lift & dissolve wax seal
      master.to(waxSealBtn, {
        scale: 1.24,
        rotation: 22,
        y: -18,
        opacity: 0,
        duration: 0.4,
        ease: 'back.in(1.4)'
      })
      // Unwrap bow loops & tails outward
      .to('.bow-loop--left', { x: -75, rotation: -58, scale: 0.7, opacity: 0, duration: 0.45, ease: 'power2.out' }, '-=0.22')
      .to('.bow-loop--right', { x: 75, rotation: 58, scale: 0.7, opacity: 0, duration: 0.45, ease: 'power2.out' }, '<')
      .to('.bow-tail--left', { y: 65, rotation: 48, opacity: 0, duration: 0.45, ease: 'power2.out' }, '<')
      .to('.bow-tail--right', { y: 65, rotation: -48, opacity: 0, duration: 0.45, ease: 'power2.out' }, '<')
      // Unwrap horizontal & vertical silk bands
      .to('.ribbon-band-h', { scaleX: 1.35, opacity: 0, duration: 0.45, ease: 'power2.inOut' }, '-=0.35')
      .to('.ribbon-band-v', { scaleY: 1.35, opacity: 0, duration: 0.45, ease: 'power2.inOut' }, '<')
      .set(ribbonAssembly, { pointerEvents: 'none' })
      // Transition postcard envelope into openable 3D bifold invitation
      .to(postcardCard, {
        opacity: 0,
        scale: 0.96,
        duration: 0.35,
        ease: 'power2.inOut'
      }, '-=0.2')
      .set(bifold, { opacity: 1, scale: 1 })
      .add(() => bifold.classList.add('is-active'))
      // Open left leaf in true 3D perspective around center spine
      .to(bifoldHinge, {
        rotationY: -178,
        duration: 0.95,
        ease: 'power3.inOut'
      }, '-=0.1')
      // Subtle celebratory canal travel surge + animated handwriting
      .add(() => {
        if (window.VenetianCanal) window.VenetianCanal.cruiseForward();
        if (flipBtn) flipBtn.style.display = 'none';
        if (unwrapBtn) unwrapBtn.style.display = 'none';
        runHandwriting(bifoldSvg);
      }, '-=0.45');
    }

    if (waxSealBtn) waxSealBtn.addEventListener('click', unwrapAndOpenCard);
    if (unwrapBtn) unwrapBtn.addEventListener('click', unwrapAndOpenCard);
    const bowKnot = document.getElementById('ribbon-bow-knot');
    if (bowKnot) bowKnot.addEventListener('click', unwrapAndOpenCard);

    // 5. Cinematic Transition into Main Editorial Invitation
    function enterInvitation(targetSelector = '#invitation') {
      if (nav) nav.classList.add('is-visible');

      const tl = gsap.timeline();
      tl.to(veil, {
        opacity: 0.88,
        duration: 0.55,
        ease: 'power2.inOut'
      })
      .add(() => {
        const target = document.querySelector(targetSelector);
        if (target) target.scrollIntoView({ behavior: 'instant' });
      })
      .to(veil, {
        opacity: 0,
        duration: 0.85,
        ease: 'power2.out'
      })
      .add(() => {
        const mainHw = document.getElementById('invitation-handwriting');
        if (mainHw && !mainHw.dataset.played) {
          mainHw.dataset.played = 'true';
          runHandwriting(mainHw);
        }
      }, '-=0.45');
    }

    if (enterBtn) {
      enterBtn.addEventListener('click', () => enterInvitation('#invitation'));
    }
    if (skipBtn) {
      skipBtn.addEventListener('click', () => enterInvitation('#invitation'));
    }

    // 6. Replay 3D Postcard Opening from Nav or Closing Section
    replayBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        gsap.timeline()
          .to(veil, { opacity: 0.9, duration: 0.45, ease: 'power2.in' })
          .add(() => {
            window.scrollTo({ top: 0, behavior: 'instant' });
            if (window.VenetianCanal) window.VenetianCanal.resetCamera();
            playEntranceAnimation();
          })
          .to(veil, { opacity: 0, duration: 0.7, ease: 'power2.out' });
      });
    });

    // Show navbar automatically once guest scrolls past the 3D opening
    window.addEventListener('scroll', () => {
      if (!nav) return;
      const threshold = openingStage.offsetHeight * 0.72;
      if (window.scrollY > threshold) {
        nav.classList.add('is-visible');
      }
    }, { passive: true });
  });
})();
