/* Order Up, Buttercup — Procedural Web Audio SFX Module (v1.1.0)
 * Zero external audio files. Single shared AudioContext + pre-baked 2s noise buffer.
 */
(() => {
  'use strict';

  const SFX = (() => {
    let ctx = null;
    let noiseBuffer = null;
    let muted = false;
    let activeNodes = [];

    function ensureContext() {
      if (muted) return null;
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      if (!ctx) {
        ctx = new AudioCtx();
        const len = Math.floor(ctx.sampleRate * 2);
        noiseBuffer = ctx.createBuffer(1, len, ctx.sampleRate);
        const data = noiseBuffer.getChannelData(0);
        for (let i = 0; i < len; i++) {
          data[i] = Math.random() * 2 - 1;
        }
      }
      if (ctx.state === 'suspended') {
        ctx.resume().catch(() => {});
      }
      return ctx;
    }

    function trackNode(node, stopTime) {
      activeNodes.push(node);
      node.onended = () => {
        activeNodes = activeNodes.filter((n) => n !== node);
      };
      if (stopTime !== undefined) {
        try { node.stop(stopTime); } catch (_) {}
      }
    }

    function stopAll() {
      const list = activeNodes.slice();
      activeNodes = [];
      for (const n of list) {
        try { n.stop(); } catch (_) {}
      }
    }

    function setMuted(v) {
      muted = !!v;
      if (muted) stopAll();
    }

    function tone(freq, startOffset, dur, type = 'triangle', vol = 0.16, endFreq = null) {
      const c = ensureContext();
      if (!c) return;
      const now = c.currentTime + startOffset;
      const osc = c.createOscillator();
      const gain = c.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);
      if (endFreq !== null) {
        osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), now + dur);
      }
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(vol, now + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);
      osc.connect(gain);
      gain.connect(c.destination);
      osc.start(now);
      trackNode(osc, now + dur + 0.02);
    }

    function noise(startOffset, dur, filterFreq = 1800, q = 1.2, vol = 0.12, filterType = 'bandpass') {
      const c = ensureContext();
      if (!c || !noiseBuffer) return;
      const now = c.currentTime + startOffset;
      const src = c.createBufferSource();
      src.buffer = noiseBuffer;
      const filter = c.createBiquadFilter();
      filter.type = filterType;
      filter.frequency.setValueAtTime(filterFreq, now);
      filter.Q.setValueAtTime(q, now);
      const gain = c.createGain();
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(vol, now + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);
      src.connect(filter);
      filter.connect(gain);
      gain.connect(c.destination);
      src.start(now, Math.random() * 0.8, dur + 0.02);
      trackNode(src, now + dur + 0.03);
    }

    return {
      unlock() { ensureContext(); },
      setMuted,
      isMuted() { return muted; },
      stopAll,
      uiClick() {
        tone(520, 0, 0.05, 'triangle', 0.08, 360);
      },
      chop() {
        tone(175, 0, 0.07, 'triangle', 0.2, 65);
        noise(0, 0.045, 2200, 1.5, 0.12, 'bandpass');
      },
      pop(step = 0) {
        const base = 390 + Math.min(step, 8) * 52;
        tone(base, 0, 0.08, 'sine', 0.14, base * 1.35);
      },
      iceClink() {
        // Crisp ice-cube glass clink for drink ice-level selection
        tone(2280, 0, 0.055, 'sine', 0.11, 2650);
        tone(3120, 0.038, 0.07, 'sine', 0.09, 2840);
        noise(0, 0.028, 5200, 2.4, 0.05, 'bandpass');
      },
      sizzle() {
        noise(0, 0.22, 3400, 0.9, 0.11, 'highpass');
        tone(220, 0, 0.09, 'sawtooth', 0.05, 140);
      },
      sizzleRamp(pct = 0.5) {
        // Dynamic rising sear sizzle for 5-band Temp Gauge
        const clamped = Math.max(0, Math.min(1, pct));
        const filterHz = 2100 + clamped * 2800;
        const humHz = 135 + clamped * 165;
        noise(0, 0.11, filterHz, 1.0, 0.065 + clamped * 0.05, 'highpass');
        tone(humHz, 0, 0.09, 'sawtooth', 0.038 + clamped * 0.022, humHz + 28);
      },
      pourTick(pct = 0.5) {
        const f = 320 + pct * 420;
        tone(f, 0, 0.06, 'sine', 0.07, f + 90);
        noise(0, 0.06, 1400 + pct * 1800, 2.0, 0.045, 'bandpass');
      },
      sweetPerfect(streak = 0) {
        const mult = Math.pow(1.045, Math.min(streak, 10));
        tone(523.25 * mult, 0, 0.14, 'triangle', 0.15);
        tone(659.25 * mult, 0.055, 0.16, 'triangle', 0.15);
        tone(783.99 * mult, 0.11, 0.22, 'sine', 0.16);
      },
      sweetGood() {
        tone(440, 0, 0.11, 'triangle', 0.13);
        tone(554.37, 0.07, 0.15, 'triangle', 0.13);
      },
      sloppy() {
        tone(195, 0, 0.18, 'sawtooth', 0.12, 110);
        tone(145, 0.11, 0.22, 'sawtooth', 0.12, 78);
        noise(0.03, 0.16, 750, 1.0, 0.11, 'lowpass');
      },
      bell() {
        tone(1568, 0, 0.65, 'sine', 0.2);
        tone(2349, 0, 0.45, 'sine', 0.11);
        tone(3520, 0, 0.28, 'sine', 0.07);
        noise(0, 0.025, 4200, 2, 0.09, 'highpass');
      },
      cash(streak = 0) {
        const mult = Math.pow(1.035, Math.min(streak, 10));
        tone(987.77 * mult, 0.06, 0.1, 'triangle', 0.14);
        tone(1318.5 * mult, 0.14, 0.26, 'sine', 0.16);
      },
      secretChime() {
        // Playful off-menu sparkle chime
        const notes = [587.33, 739.99, 880.0, 1174.66, 1479.98];
        notes.forEach((f, idx) => {
          tone(f, idx * 0.055, 0.22, idx % 2 === 0 ? 'sine' : 'triangle', 0.12);
        });
      },
      critic() {
        tone(392.0, 0, 0.14, 'sawtooth', 0.11);
        tone(493.88, 0.12, 0.14, 'sawtooth', 0.11);
        tone(587.33, 0.24, 0.16, 'sawtooth', 0.12);
        tone(783.99, 0.38, 0.42, 'triangle', 0.16);
      },
      upgrade() {
        [523.25, 659.25, 783.99, 1046.5].forEach((f, idx) => {
          tone(f, idx * 0.08, 0.24, 'triangle', 0.14);
        });
      }
    };
  })();

  window.SFX = SFX;
})();
