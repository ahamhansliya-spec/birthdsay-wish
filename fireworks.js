/**
 * =============================================================================
 * NEUROCEN — Physics Fireworks Engine + Gentle Web Audio Synthesizer
 * =============================================================================
 * Features:
 * - requestAnimationFrame with clamped delta time (consistent across refresh rates)
 * - Object-pooled particles with strict caps (smaller caps on phones)
 * - Gravity, exponential air drag, rocket trails, flickering cooling sparks
 * - Burst shapes: sphere, ring, willow, heart, crackle
 * - Color palettes: gold, pink, red, white, purple
 * - Soft full-page illumination glow on each burst
 * - Pauses cleanly when tab is hidden; handles resize & orientationchange
 * - Respects prefers-reduced-motion without removing visuals
 * - Web Audio API sound effects + gentle built-in music-box melody
 */

(function () {
  "use strict";

  // Color palettes: gold, pink, red, white, purple
  const PALETTES = [
    { name: "gold", colors: ["#FFF3C4", "#FFD972", "#F5B942", "#FFAE33"], glow: "rgba(255, 210, 105, 0.26)" },
    { name: "pink", colors: ["#FFE0EC", "#FF9EBB", "#FF5C8D", "#F472B6"], glow: "rgba(255, 128, 175, 0.25)" },
    { name: "red", colors: ["#FFD1DC", "#FF6B81", "#F23557", "#FF9AA2"], glow: "rgba(255, 84, 112, 0.24)" },
    { name: "white", colors: ["#FFFFFF", "#FFF7EB", "#FBE4EC", "#FFEFC7"], glow: "rgba(255, 244, 232, 0.24)" },
    { name: "purple", colors: ["#F3E0FF", "#D8A4FF", "#B56BFF", "#FF9CEE"], glow: "rgba(196, 125, 255, 0.24)" },
  ];

  const BURST_SHAPES = ["sphere", "ring", "willow", "heart", "crackle"];

  /** Lightweight Web Audio synthesizer (zero external files required) */
  class NeurocenAudio {
    constructor(config) {
      this.config = config || {};
      this.ctx = null;
      this.masterGain = null;
      this.muted = false;
      this.unlocked = false;
      this.melodyTimer = null;
      this.melodyStep = 0;
      this.customAudio = null;
      this.customAudioFailed = false;
      this.isPlayingMusic = false;
      this.volume = typeof this.config.volume === "number" ? this.config.volume : 0.28;
      this.sfxEnabled = this.config.soundEffects !== false;
    }

    unlock() {
      if (this.config.enabled === false) return;
      if (!this.ctx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtx) return;
        try {
          this.ctx = new AudioCtx();
          this.masterGain = this.ctx.createGain();
          this.masterGain.gain.value = this.muted ? 0 : this.volume;
          this.masterGain.connect(this.ctx.destination);
        } catch (err) {
          return;
        }
      }
      if (this.ctx.state === "suspended") {
        this.ctx.resume().catch(() => {});
      }
      this.unlocked = true;
      if (!this.isPlayingMusic && !this.muted) {
        this.startMusic();
      } else if (this.customAudio && this.customAudio.paused && !this.muted && !this.customAudioFailed) {
        this.customAudio.play().catch(() => {});
      }
    }

    setMuted(mute) {
      this.muted = !!mute;
      if (this.masterGain && this.ctx) {
        const now = this.ctx.currentTime;
        this.masterGain.gain.cancelScheduledValues(now);
        this.masterGain.gain.setTargetAtTime(this.muted ? 0 : this.volume, now, 0.04);
      }
      if (this.customAudio) {
        this.customAudio.muted = this.muted;
        if (this.muted) {
          this.customAudio.pause();
        } else if (this.unlocked && !this.customAudioFailed) {
          this.customAudio.play().catch(() => {});
        }
      }
      if (this.muted) {
        this.stopMelodyLoop();
      } else if (this.unlocked && (!this.customAudio || this.customAudioFailed)) {
        this.startMelodyLoop();
      }
    }

    toggleMute() {
      if (!this.unlocked) {
        this.muted = false;
        this.unlock();
        return false;
      }
      this.setMuted(!this.muted);
      return this.muted;
    }

    startMusic() {
      if (this.config.enabled === false || this.isPlayingMusic) return;
      this.isPlayingMusic = true;

      // Use custom file if provided in content.js
      if (this.config.file && this.config.file.trim() && !this.customAudioFailed) {
        const audio = new Audio(this.config.file.trim());
        audio.loop = true;
        audio.volume = Math.min(1, Math.max(0, this.volume));
        audio.muted = this.muted;
        audio.addEventListener("error", () => {
          this.customAudioFailed = true;
          this.customAudio = null;
          if (!this.muted) this.startMelodyLoop();
        });
        this.customAudio = audio;
        audio.play().catch(() => {
          // Will retry on the next user tap if playback was interrupted
        });
        return;
      }

      if (!this.muted) this.startMelodyLoop();
    }

    startMelodyLoop() {
      if (this.melodyTimer || !this.ctx || this.muted) return;
      // Gentle music-box "Happy Birthday" melody (MIDI frequencies, soft pace)
      const notes = [
        // Hap-py birth-day to you
        [261.63, 0.35], [261.63, 0.25], [293.66, 0.6], [261.63, 0.6], [349.23, 0.6], [329.63, 1.1],
        [0, 0.35],
        // Hap-py birth-day to you
        [261.63, 0.35], [261.63, 0.25], [293.66, 0.6], [261.63, 0.6], [392.0, 0.6], [349.23, 1.1],
        [0, 0.35],
        // Hap-py birth-day dear friend
        [261.63, 0.35], [261.63, 0.25], [523.25, 0.6], [440.0, 0.6], [349.23, 0.6], [329.63, 0.6], [293.66, 1.0],
        [0, 0.35],
        // Hap-py birth-day to you
        [466.16, 0.35], [466.16, 0.25], [440.0, 0.6], [349.23, 0.6], [392.0, 0.6], [349.23, 1.25],
        [0, 1.4],
      ];

      const scheduleNext = () => {
        if (this.muted || !this.ctx || document.hidden) {
          this.melodyTimer = setTimeout(scheduleNext, 500);
          return;
        }
        const [freq, dur] = notes[this.melodyStep % notes.length];
        this.melodyStep = (this.melodyStep + 1) % notes.length;
        if (freq > 0) {
          this.playMusicBoxNote(freq, dur * 1.4);
          // Occasional soft octave sparkle
          if (freq >= 392) {
            this.playMusicBoxNote(freq * 2, dur * 0.9, 0.08);
          }
        }
        this.melodyTimer = setTimeout(scheduleNext, dur * 680);
      };

      scheduleNext();
    }

    stopMelodyLoop() {
      if (this.melodyTimer) {
        clearTimeout(this.melodyTimer);
        this.melodyTimer = null;
      }
    }

    playMusicBoxNote(freq, dur, gainScale = 0.22) {
      if (!this.ctx || !this.masterGain || this.muted) return;
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(freq, now);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(gainScale, now + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);
      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start(now);
      osc.stop(now + dur + 0.05);
    }

    playKeyTap(index = 0) {
      if (!this.ctx || !this.masterGain || this.muted || !this.sfxEnabled) return;
      const now = this.ctx.currentTime;
      const freqs = [523, 554, 587, 622, 659, 698, 740, 784, 830, 880, 440, 415];
      const freq = freqs[index % freqs.length];
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, now);
      osc.frequency.exponentialRampToValueAtTime(freq * 1.04, now + 0.06);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(0.18, now + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.12);
      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start(now);
      osc.stop(now + 0.14);
    }

    playWrong() {
      if (!this.ctx || !this.masterGain || this.muted || !this.sfxEnabled) return;
      const now = this.ctx.currentTime;
      [310, 230].forEach((freq, i) => {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = "triangle";
        const t = now + i * 0.14;
        osc.frequency.setValueAtTime(freq, t);
        osc.frequency.linearRampToValueAtTime(freq * 0.88, t + 0.18);
        gain.gain.setValueAtTime(0.0001, t);
        gain.gain.linearRampToValueAtTime(0.28, t + 0.015);
        gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.22);
        osc.connect(gain);
        gain.connect(this.masterGain);
        osc.start(t);
        osc.stop(t + 0.24);
      });
    }

    playSparkleChime() {
      if (!this.ctx || !this.masterGain || this.muted || !this.sfxEnabled) return;
      const now = this.ctx.currentTime;
      [523.25, 659.25, 783.99, 1046.5].forEach((freq, i) => {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = "sine";
        const t = now + i * 0.08;
        osc.frequency.setValueAtTime(freq, t);
        gain.gain.setValueAtTime(0.0001, t);
        gain.gain.linearRampToValueAtTime(0.24, t + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.55);
        osc.connect(gain);
        gain.connect(this.masterGain);
        osc.start(t);
        osc.stop(t + 0.6);
      });
    }

    playLaunch(soft = false) {
      if (!this.ctx || !this.masterGain || this.muted || !this.sfxEnabled) return;
      const now = this.ctx.currentTime;
      const dur = 0.35;
      const bufSize = Math.floor(this.ctx.sampleRate * dur);
      const buffer = this.ctx.createBuffer(1, bufSize, this.ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufSize; i++) {
        data[i] = (Math.random() * 2 - 1) * (1 - i / bufSize);
      }
      const noise = this.ctx.createBufferSource();
      noise.buffer = buffer;

      const filter = this.ctx.createBiquadFilter();
      filter.type = "bandpass";
      filter.frequency.setValueAtTime(900, now);
      filter.frequency.exponentialRampToValueAtTime(2200, now + dur);
      filter.Q.value = 1.8;

      const gain = this.ctx.createGain();
      const peak = soft ? 0.05 : 0.14;
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(peak, now + 0.04);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);

      noise.connect(filter);
      filter.connect(gain);
      gain.connect(this.masterGain);
      noise.start(now);
      noise.stop(now + dur);
    }

    playBurst(soft = false, crackle = false) {
      if (!this.ctx || !this.masterGain || this.muted || !this.sfxEnabled) return;
      const now = this.ctx.currentTime;
      // Soft distant boom
      const osc = this.ctx.createOscillator();
      const boomGain = this.ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(soft ? 105 : 135, now);
      osc.frequency.exponentialRampToValueAtTime(34, now + 0.28);
      const peak = soft ? 0.16 : 0.38;
      boomGain.gain.setValueAtTime(0.0001, now);
      boomGain.gain.linearRampToValueAtTime(peak, now + 0.01);
      boomGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.34);
      osc.connect(boomGain);
      boomGain.connect(this.masterGain);
      osc.start(now);
      osc.stop(now + 0.36);

      // Filtered noise burst for airy sparkle tail
      const dur = crackle ? 0.65 : 0.42;
      const bufSize = Math.floor(this.ctx.sampleRate * dur);
      const buffer = this.ctx.createBuffer(1, bufSize, this.ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufSize; i++) {
        const env = Math.pow(1 - i / bufSize, 1.8);
        data[i] = (Math.random() * 2 - 1) * env;
      }
      const noise = this.ctx.createBufferSource();
      noise.buffer = buffer;

      const filter = this.ctx.createBiquadFilter();
      filter.type = "highpass";
      filter.frequency.value = crackle ? 1600 : 750;

      const nGain = this.ctx.createGain();
      nGain.gain.setValueAtTime(soft ? 0.07 : 0.2, now);
      nGain.gain.exponentialRampToValueAtTime(0.0001, now + dur);

      noise.connect(filter);
      filter.connect(nGain);
      nGain.connect(this.masterGain);
      noise.start(now);
      noise.stop(now + dur);
    }

    playPopConfetti() {
      if (!this.ctx || !this.masterGain || this.muted || !this.sfxEnabled) return;
      this.playBurst(true, true);
      this.playSparkleChime();
    }

    getCurrentTime() {
      if (this.customAudio && !this.customAudioFailed && Number.isFinite(this.customAudio.currentTime)) {
        return this.customAudio.currentTime;
      }
      return 0;
    }

    isMusicPlaying() {
      if (this.muted || !this.unlocked) return false;
      if (this.customAudio && !this.customAudioFailed) {
        return !this.customAudio.paused;
      }
      return !!this.isPlayingMusic;
    }
  }

  /** Pooled Particle & Rocket Fireworks Canvas Engine */
  class FireworksEngine {
    constructor(canvas, glowElement, audio) {
      this.canvas = canvas;
      this.ctx = canvas.getContext("2d", { alpha: true });
      this.glowEl = glowElement || null;
      this.audio = audio;

      this.width = window.innerWidth;
      this.height = window.innerHeight;
      this.dpr = 1;
      this.isMobile = this.width < 640;

      this.reducedMotionQuery = window.matchMedia
        ? window.matchMedia("(prefers-reduced-motion: reduce)")
        : null;
      this.reducedMotion = !!(this.reducedMotionQuery && this.reducedMotionQuery.matches);

      // Modes: "idle" | "blackout" | "hero" | "finale" | "ambient"
      this.mode = "idle";
      this.running = false;
      this.rafId = null;
      this.lastTime = 0;
      this.modeElapsed = 0;
      this.launchCooldown = 0;
      this.heroRocketFired = false;
      this.heroRocketBursted = false;
      this.onFinaleComplete = null;
      this.ambientIntensity = 1;
      this.flashAlpha = 0;
      this.flashColor = "rgba(255, 210, 120, 0.25)";

      // Pre-allocate pooled particles so GC stays flat
      this.maxParticles = this.getMaxParticles();
      this.particles = [];
      for (let i = 0; i < 1100; i++) {
        this.particles.push(this.createEmptyParticle());
      }
      this.activeParticleCount = 0;

      // Rockets pool
      this.rockets = [];
      for (let i = 0; i < 24; i++) {
        this.rockets.push(this.createEmptyRocket());
      }

      // Bindings
      this._tick = this.tick.bind(this);
      this._onResize = this.handleResize.bind(this);
      this._onVisibility = this.handleVisibility.bind(this);

      this.handleResize();
      window.addEventListener("resize", this._onResize, { passive: true });
      window.addEventListener("orientationchange", this._onResize, { passive: true });
      document.addEventListener("visibilitychange", this._onVisibility);
      if (this.reducedMotionQuery && this.reducedMotionQuery.addEventListener) {
        this.reducedMotionQuery.addEventListener("change", (e) => {
          this.reducedMotion = e.matches;
          this.maxParticles = this.getMaxParticles();
        });
      }
    }

    getMaxParticles() {
      if (this.reducedMotion) return 180;
      return this.isMobile ? 420 : 950;
    }

    createEmptyParticle() {
      return {
        active: false,
        x: 0,
        y: 0,
        px: 0,
        py: 0,
        vx: 0,
        vy: 0,
        life: 0,
        maxLife: 1,
        size: 2,
        drag: 0.96,
        gravity: 110,
        color: "#FFD972",
        alpha: 1,
        flickerPhase: 0,
        flickerSpeed: 14,
        willCrackle: false,
        crackled: false,
        isSecondary: false,
        isConfetti: false,
        rotation: 0,
        rotSpeed: 0,
        shape: 0, // 0=circle, 1=rect confetti, 2=star/spark
      };
    }

    createEmptyRocket() {
      return {
        active: false,
        x: 0,
        y: 0,
        vx: 0,
        vy: 0,
        targetY: 200,
        palette: PALETTES[0],
        shape: "sphere",
        isHero: false,
        soft: false,
        scale: 1,
        trail: [],
      };
    }

    acquireParticle() {
      if (this.activeParticleCount >= this.maxParticles) return null;
      for (let i = 0; i < this.particles.length; i++) {
        if (!this.particles[i].active) {
          this.particles[i].active = true;
          this.activeParticleCount++;
          return this.particles[i];
        }
      }
      return null;
    }

    acquireRocket() {
      for (let i = 0; i < this.rockets.length; i++) {
        if (!this.rockets[i].active) {
          this.rockets[i].active = true;
          this.rockets[i].trail.length = 0;
          return this.rockets[i];
        }
      }
      return null;
    }

    handleResize() {
      this.width = Math.max(1, window.innerWidth);
      this.height = Math.max(1, window.innerHeight);
      this.isMobile = this.width < 640;
      this.dpr = Math.min(window.devicePixelRatio || 1, this.isMobile ? 1.5 : 2);
      this.maxParticles = this.getMaxParticles();

      this.canvas.width = Math.floor(this.width * this.dpr);
      this.canvas.height = Math.floor(this.height * this.dpr);
      this.canvas.style.width = `${this.width}px`;
      this.canvas.style.height = `${this.height}px`;
      this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    }

    handleVisibility() {
      if (document.hidden) {
        if (this.rafId) {
          cancelAnimationFrame(this.rafId);
          this.rafId = null;
        }
      } else if (this.running) {
        this.lastTime = performance.now();
        this.rafId = requestAnimationFrame(this._tick);
      }
    }

    start() {
      if (this.running) return;
      this.running = true;
      this.lastTime = performance.now();
      if (!document.hidden) {
        this.rafId = requestAnimationFrame(this._tick);
      }
    }

    clearAll() {
      for (let i = 0; i < this.particles.length; i++) this.particles[i].active = false;
      for (let i = 0; i < this.rockets.length; i++) this.rockets[i].active = false;
      this.activeParticleCount = 0;
      this.flashAlpha = 0;
      this.ctx.clearRect(0, 0, this.width, this.height);
      this.updateGlow();
    }

    startRevealSequence(options) {
      const opts = options || {};
      this.blackoutDuration = (opts.blackoutMs || 1500) / 1000;
      this.finaleDuration = (opts.finaleMs || 8000) / 1000;
      this.onHeroBurst = opts.onHeroBurst || null;
      this.onFinaleComplete = opts.onFinaleComplete || null;

      this.clearAll();
      this.mode = "blackout";
      this.modeElapsed = 0;
      this.heroRocketFired = false;
      this.heroRocketBursted = false;
      this.launchCooldown = 0;
      this.start();
    }

    setAmbientMode(intensity = 1) {
      this.mode = "ambient";
      this.modeElapsed = 0;
      this.ambientIntensity = intensity;
      this.launchCooldown = 0.6;
      this.start();
    }

    setIdleMode() {
      this.mode = "idle";
      this.modeElapsed = 0;
    }

    /** Celebrate with a localized burst of confetti & sparkles (used for Gift unwrap!) */
    triggerConfettiBurst(originX, originY, countOverride) {
      this.start();
      const baseCount = countOverride || (this.reducedMotion ? 36 : this.isMobile ? 75 : 120);
      const colors = ["#FFD972", "#FFE8A3", "#FF9EBB", "#FF5C8D", "#FFF5EA", "#D8A4FF", "#F23557"];

      for (let i = 0; i < baseCount; i++) {
        const p = this.acquireParticle();
        if (!p) break;
        const angle = -Math.PI / 2 + (Math.random() - 0.5) * 1.9;
        const speed = (this.isMobile ? 210 : 280) + Math.random() * (this.isMobile ? 260 : 380);
        p.x = originX + (Math.random() - 0.5) * 24;
        p.y = originY + (Math.random() - 0.5) * 12;
        p.px = p.x;
        p.py = p.y;
        p.vx = Math.cos(angle) * speed;
        p.vy = Math.sin(angle) * speed - 80;
        p.life = 0;
        p.maxLife = 1.9 + Math.random() * 1.3;
        p.size = 4 + Math.random() * 5;
        p.drag = 0.968;
        p.gravity = 290 + Math.random() * 80;
        p.color = colors[i % colors.length];
        p.alpha = 1;
        p.flickerPhase = Math.random() * Math.PI * 2;
        p.flickerSpeed = 6 + Math.random() * 8;
        p.willCrackle = false;
        p.crackled = false;
        p.isSecondary = false;
        p.isConfetti = true;
        p.rotation = Math.random() * Math.PI * 2;
        p.rotSpeed = (Math.random() - 0.5) * 12;
        p.shape = i % 3 === 0 ? 0 : 1;
      }

      // Soft golden flash behind the gift
      this.flashColor = "rgba(255, 224, 150, 0.22)";
      this.flashAlpha = Math.max(this.flashAlpha, 0.65);
      if (this.audio) this.audio.playPopConfetti();
    }

    launchRocket(opts = {}) {
      const r = this.acquireRocket();
      if (!r) return;

      const marginX = this.width * 0.12;
      const startX = opts.x !== undefined ? opts.x : marginX + Math.random() * (this.width - marginX * 2);
      const startY = this.height + 10;
      const targetY =
        opts.targetY !== undefined
          ? opts.targetY
          : this.height * (opts.soft ? 0.14 + Math.random() * 0.34 : 0.14 + Math.random() * 0.36);

      const flightTime = opts.isHero ? 1.18 : 0.72 + Math.random() * 0.38;
      const gravity = 280;
      const vy = -((startY - targetY) / flightTime + 0.5 * gravity * flightTime);
      const vx = opts.isHero ? (this.width * 0.5 - startX) * 0.5 : (Math.random() - 0.5) * 65;

      r.x = startX;
      r.y = startY;
      r.vx = vx;
      r.vy = vy;
      r.targetY = targetY;
      r.palette = opts.palette || PALETTES[Math.floor(Math.random() * PALETTES.length)];
      r.shape = opts.shape || BURST_SHAPES[Math.floor(Math.random() * BURST_SHAPES.length)];
      r.isHero = !!opts.isHero;
      r.soft = !!opts.soft;
      r.scale = opts.scale || (opts.soft ? 0.7 : 1);
      r.trail.length = 0;

      if (this.audio && !this.reducedMotion) {
        this.audio.playLaunch(!!opts.soft);
      }
    }

    spawnBurst(x, y, palette, shape, scale = 1, soft = false, isHero = false) {
      const mobileScale = this.isMobile ? 0.65 : 1;
      const motionScale = this.reducedMotion ? 0.42 : 1;
      const baseSpeed = (isHero ? 300 : 235) * scale * (this.isMobile ? 0.78 : 1);

      let count = 64;
      if (shape === "heart") count = isHero ? 88 : 56;
      else if (shape === "ring") count = 52;
      else if (shape === "willow") count = 58;
      else if (shape === "crackle") count = 48;
      else count = isHero ? 96 : 68;

      count = Math.max(18, Math.round(count * mobileScale * motionScale * (soft ? 0.68 : 1)));

      const pickColor = (idx) => palette.colors[idx % palette.colors.length];

      for (let i = 0; i < count; i++) {
        const p = this.acquireParticle();
        if (!p) break;

        p.x = x;
        p.y = y;
        p.px = x;
        p.py = y;
        p.life = 0;
        p.crackled = false;
        p.isSecondary = false;
        p.isConfetti = false;
        p.flickerPhase = Math.random() * Math.PI * 2;
        p.flickerSpeed = 12 + Math.random() * 14;
        p.willCrackle = false;
        p.shape = 0;

        if (shape === "heart") {
          const t = (i / count) * Math.PI * 2;
          const hx = 16 * Math.pow(Math.sin(t), 3);
          const hy = -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t));
          const mag = baseSpeed * 0.056 * (0.94 + Math.random() * 0.14);
          p.vx = hx * mag;
          p.vy = hy * mag;
          p.drag = 0.945;
          p.gravity = 72;
          p.maxLife = (soft ? 1.35 : 1.75) + Math.random() * 0.45;
          p.size = isHero ? 3.2 : 2.5;
          p.color = pickColor(i);
        } else if (shape === "ring") {
          const angle = (i / count) * Math.PI * 2;
          const spd = baseSpeed * (0.86 + Math.random() * 0.08);
          // Slight oval tilt for 3D illusion
          p.vx = Math.cos(angle) * spd;
          p.vy = Math.sin(angle) * spd * 0.62;
          p.drag = 0.95;
          p.gravity = 88;
          p.maxLife = (soft ? 1.25 : 1.65) + Math.random() * 0.35;
          p.size = 2.6;
          p.color = pickColor(i);
        } else if (shape === "willow") {
          const angle = Math.random() * Math.PI * 2;
          const spd = baseSpeed * (0.28 + Math.random() * 0.72);
          p.vx = Math.cos(angle) * spd;
          p.vy = Math.sin(angle) * spd;
          p.drag = 0.928;
          p.gravity = 148;
          p.maxLife = (soft ? 1.7 : 2.35) + Math.random() * 0.65;
          p.size = 2.2;
          p.color = i % 4 === 0 ? "#FFFFFF" : "#FFD972";
        } else if (shape === "crackle") {
          const angle = Math.random() * Math.PI * 2;
          const spd = baseSpeed * (0.35 + Math.random() * 0.72);
          p.vx = Math.cos(angle) * spd;
          p.vy = Math.sin(angle) * spd;
          p.drag = 0.946;
          p.gravity = 105;
          p.maxLife = 0.85 + Math.random() * 0.35;
          p.size = 2.7;
          p.color = pickColor(i);
          p.willCrackle = !this.reducedMotion && Math.random() < (soft ? 0.25 : 0.45);
        } else {
          // 3D-feel sphere burst
          const u = Math.random();
          const v = Math.random();
          const angle = 2 * Math.PI * u;
          const spread = Math.sin(Math.acos(2 * v - 1));
          const spd = baseSpeed * (0.3 + spread * 0.75);
          p.vx = Math.cos(angle) * spd;
          p.vy = Math.sin(angle) * spd;
          p.drag = 0.948;
          p.gravity = 108;
          p.maxLife = (soft ? 1.2 : 1.55) + Math.random() * 0.55;
          p.size = isHero ? 3.1 : 2.4;
          p.color = pickColor(i);
        }
        p.alpha = soft ? 0.72 : 1;
      }

      // Soft core sparkle ring on hero burst
      if (isHero) {
        const innerCount = this.isMobile ? 22 : 36;
        for (let i = 0; i < innerCount; i++) {
          const p = this.acquireParticle();
          if (!p) break;
          const angle = (i / innerCount) * Math.PI * 2;
          const spd = baseSpeed * 0.36;
          p.x = x;
          p.y = y;
          p.px = x;
          p.py = y;
          p.vx = Math.cos(angle) * spd;
          p.vy = Math.sin(angle) * spd;
          p.life = 0;
          p.maxLife = 1.2;
          p.size = 2.8;
          p.drag = 0.94;
          p.gravity = 55;
          p.color = "#FFFFFF";
          p.alpha = 1;
          p.flickerPhase = i;
          p.flickerSpeed = 16;
          p.willCrackle = false;
          p.crackled = false;
          p.isSecondary = true;
          p.isConfetti = false;
          p.shape = 0;
        }
      }

      // Softly illuminate the entire page on each burst
      const flashStrength = isHero ? 1.0 : soft ? 0.34 : 0.78;
      this.flashColor = palette.glow;
      this.flashAlpha = Math.max(this.flashAlpha, flashStrength);

      if (this.audio) {
        this.audio.playBurst(soft, shape === "crackle");
      }
    }

    spawnCrackleSparks(x, y, color) {
      const n = this.isMobile ? 3 : 5;
      for (let i = 0; i < n; i++) {
        const p = this.acquireParticle();
        if (!p) break;
        const angle = Math.random() * Math.PI * 2;
        const spd = 45 + Math.random() * 85;
        p.x = x;
        p.y = y;
        p.px = x;
        p.py = y;
        p.vx = Math.cos(angle) * spd;
        p.vy = Math.sin(angle) * spd;
        p.life = 0;
        p.maxLife = 0.28 + Math.random() * 0.18;
        p.size = 1.6;
        p.drag = 0.91;
        p.gravity = 90;
        p.color = i === 0 ? "#FFFFFF" : color;
        p.alpha = 1;
        p.flickerPhase = Math.random() * 6;
        p.flickerSpeed = 24;
        p.willCrackle = false;
        p.crackled = true;
        p.isSecondary = true;
        p.isConfetti = false;
        p.shape = 0;
      }
    }

    updateSequence(dt) {
      this.modeElapsed += dt;

      if (this.mode === "blackout") {
        if (this.modeElapsed >= this.blackoutDuration) {
          this.mode = "hero";
          this.modeElapsed = 0;
          this.heroRocketFired = true;
          this.launchRocket({
            x: this.width * 0.5,
            targetY: this.height * 0.34,
            palette: PALETTES[1], // romantic rose-pink hero burst
            shape: "heart",
            isHero: true,
            scale: 1.28,
          });
        }
      } else if (this.mode === "hero") {
        if (this.heroRocketBursted && this.modeElapsed >= 1.25) {
          this.mode = "finale";
          this.modeElapsed = 0;
          this.launchCooldown = 0.12;
          // Launch an opening pair immediately
          this.launchRocket({ x: this.width * 0.26, palette: PALETTES[0], shape: "ring", scale: 1.05 });
          this.launchRocket({ x: this.width * 0.74, palette: PALETTES[4], shape: "willow", scale: 1.05 });
        } else if (this.modeElapsed >= 3.2) {
          // Safety fallback so sequence always progresses
          this.mode = "finale";
          this.modeElapsed = 0;
        }
      } else if (this.mode === "finale") {
        this.launchCooldown -= dt;
        const density = this.reducedMotion ? 1.15 : this.isMobile ? 0.36 : 0.25;
        if (this.launchCooldown <= 0 && this.modeElapsed < this.finaleDuration - 0.7) {
          this.launchRocket({ scale: 0.98 + Math.random() * 0.36 });
          // Occasional double volley during peak finale
          if (!this.reducedMotion && Math.random() < (this.isMobile ? 0.28 : 0.52)) {
            this.launchRocket({ scale: 0.88 + Math.random() * 0.3 });
          }
          this.launchCooldown = density + Math.random() * 0.28;
        }
        if (this.modeElapsed >= this.finaleDuration) {
          this.mode = "ambient";
          this.modeElapsed = 0;
          this.launchCooldown = 1.6;
          if (typeof this.onFinaleComplete === "function") {
            const cb = this.onFinaleComplete;
            this.onFinaleComplete = null;
            cb();
          }
        }
      } else if (this.mode === "ambient") {
        this.launchCooldown -= dt;
        if (this.launchCooldown <= 0) {
          this.launchRocket({ soft: true, scale: 0.65 + Math.random() * 0.28 });
          const baseWait = this.reducedMotion ? 5.2 : this.isMobile ? 3.2 : 2.3;
          this.launchCooldown = (baseWait + Math.random() * 2.2) / Math.max(0.4, this.ambientIntensity);
        }
      }
    }

    updateGlow() {
      if (!this.glowEl) return;
      if (this.flashAlpha <= 0.01) {
        this.glowEl.style.opacity = "0";
      } else {
        this.glowEl.style.background = `radial-gradient(circle at 50% 35%, ${this.flashColor}, transparent 70%)`;
        this.glowEl.style.opacity = this.flashAlpha.toFixed(3);
      }
    }

    tick(now) {
      if (!this.running || document.hidden) {
        this.rafId = null;
        return;
      }

      // Clamped delta time (max 50ms) so tab lag never explodes physics
      const dt = Math.min(Math.max((now - this.lastTime) / 1000, 0.001), 0.05);
      this.lastTime = now;

      this.updateSequence(dt);

      const ctx = this.ctx;
      // Clear canvas with crisp alpha trail during active fireworks
      const isShow = this.mode === "hero" || this.mode === "finale";
      ctx.globalCompositeOperation = "destination-out";
      ctx.fillStyle = isShow ? `rgba(0, 0, 0, ${Math.min(0.28, dt * 6.5)})` : `rgba(0, 0, 0, ${Math.min(0.55, dt * 15)})`;
      ctx.fillRect(0, 0, this.width, this.height);
      ctx.globalCompositeOperation = "lighter";

      // Update & draw rockets
      for (let i = 0; i < this.rockets.length; i++) {
        const r = this.rockets[i];
        if (!r.active) continue;

        r.trail.push({ x: r.x, y: r.y });
        const maxTrail = r.isHero ? 16 : 10;
        if (r.trail.length > maxTrail) r.trail.shift();

        r.vy += 280 * dt;
        r.x += r.vx * dt;
        r.y += r.vy * dt;

        // Draw glowing tapered rocket trail
        if (r.trail.length > 1) {
          for (let j = 1; j < r.trail.length; j++) {
            const p0 = r.trail[j - 1];
            const p1 = r.trail[j];
            const frac = j / r.trail.length;
            ctx.beginPath();
            ctx.moveTo(p0.x, p0.y);
            ctx.lineTo(p1.x, p1.y);
            ctx.strokeStyle = r.isHero
              ? `rgba(255, 224, 150, ${frac * 0.9})`
              : `rgba(255, 210, 145, ${frac * (r.soft ? 0.38 : 0.7)})`;
            ctx.lineWidth = r.isHero ? frac * 3.5 : frac * 2.2;
            ctx.stroke();
          }
        }

        // Rocket head spark
        ctx.beginPath();
        ctx.arc(r.x, r.y, r.isHero ? 3.6 : 2.3, 0, Math.PI * 2);
        ctx.fillStyle = "#FFF8E1";
        ctx.fill();

        // Trailing ember drop
        if (!this.reducedMotion && Math.random() < 0.6) {
          const ep = this.acquireParticle();
          if (ep) {
            ep.x = r.x + (Math.random() - 0.5) * 2;
            ep.y = r.y + 2;
            ep.px = ep.x;
            ep.py = ep.y;
            ep.vx = (Math.random() - 0.5) * 28;
            ep.vy = 20 + Math.random() * 40;
            ep.life = 0;
            ep.maxLife = 0.25 + Math.random() * 0.2;
            ep.size = r.isHero ? 1.8 : 1.2;
            ep.drag = 0.94;
            ep.gravity = 90;
            ep.color = "#FFE0A3";
            ep.alpha = 0.8;
            ep.flickerPhase = 0;
            ep.flickerSpeed = 18;
            ep.willCrackle = false;
            ep.crackled = false;
            ep.isSecondary = true;
            ep.isConfetti = false;
            ep.shape = 0;
          }
        }

        // Detonate near apex or targetY
        if (r.y <= r.targetY || r.vy >= -25) {
          r.active = false;
          this.spawnBurst(r.x, r.y, r.palette, r.shape, r.scale, r.soft, r.isHero);
          if (r.isHero && !this.heroRocketBursted) {
            this.heroRocketBursted = true;
            this.modeElapsed = 0;
            if (typeof this.onHeroBurst === "function") {
              const cb = this.onHeroBurst;
              this.onHeroBurst = null;
              cb();
            }
          }
        }
      }

      // Frame-rate independent air drag factor reference
      const dragPow = dt * 60;

      // Update & draw particles
      for (let i = 0; i < this.particles.length; i++) {
        const p = this.particles[i];
        if (!p.active) continue;

        p.life += dt;
        if (p.life >= p.maxLife) {
          if (p.willCrackle && !p.crackled) {
            p.crackled = true;
            this.spawnCrackleSparks(p.x, p.y, p.color);
          }
          p.active = false;
          this.activeParticleCount--;
          continue;
        }

        p.px = p.x;
        p.py = p.y;

        const dragFactor = Math.pow(p.drag, dragPow);
        p.vx *= dragFactor;
        p.vy = p.vy * dragFactor + p.gravity * dt;

        // Flutter for confetti
        if (p.isConfetti) {
          p.vx += Math.sin(p.life * 6 + p.flickerPhase) * 28 * dt;
          p.rotation += p.rotSpeed * dt;
        }

        p.x += p.vx * dt;
        p.y += p.vy * dt;

        const progress = p.life / p.maxLife;
        const fade = Math.pow(1 - progress, p.isConfetti ? 1.1 : 1.45);
        const flicker = p.isConfetti
          ? 0.9
          : progress > 0.35
            ? 0.65 + 0.35 * Math.sin(p.life * p.flickerSpeed + p.flickerPhase)
            : 1;
        const alpha = Math.max(0, Math.min(1, p.alpha * fade * flicker));

        if (p.isConfetti) {
          ctx.save();
          ctx.globalCompositeOperation = "source-over";
          ctx.globalAlpha = alpha;
          ctx.translate(p.x, p.y);
          ctx.rotate(p.rotation);
          ctx.fillStyle = p.color;
          if (p.shape === 1) {
            ctx.fillRect(-p.size, -p.size * 0.48, p.size * 2, p.size * 0.96);
          } else {
            ctx.beginPath();
            ctx.arc(0, 0, p.size * 0.55, 0, Math.PI * 2);
            ctx.fill();
          }
          ctx.restore();
        } else {
          // Draw spark velocity streak for realism
          ctx.globalAlpha = alpha * 0.72;
          ctx.beginPath();
          ctx.moveTo(p.px, p.py);
          ctx.lineTo(p.x, p.y);
          ctx.strokeStyle = p.color;
          ctx.lineWidth = Math.max(0.9, p.size * (1 - progress * 0.55));
          ctx.lineCap = "round";
          ctx.stroke();

          // Glowing spark core
          ctx.globalAlpha = alpha;
          ctx.beginPath();
          ctx.arc(p.x, p.y, Math.max(0.7, p.size * 0.65 * (1 - progress * 0.45)), 0, Math.PI * 2);
          ctx.fillStyle = progress < 0.18 ? "#FFFFFF" : p.color;
          ctx.fill();
        }
      }

      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = "source-over";

      // Decay full-page ambient burst flash
      if (this.flashAlpha > 0) {
        this.flashAlpha = Math.max(0, this.flashAlpha - dt * 1.45);
        this.updateGlow();
      }

      this.rafId = requestAnimationFrame(this._tick);
    }

    destroy() {
      this.running = false;
      if (this.rafId) cancelAnimationFrame(this.rafId);
      window.removeEventListener("resize", this._onResize);
      window.removeEventListener("orientationchange", this._onResize);
      document.removeEventListener("visibilitychange", this._onVisibility);
    }
  }

  window.NeurocenAudio = NeurocenAudio;
  window.FireworksEngine = FireworksEngine;
})();
