/* Order Up — Procedural Web Audio SFX Module (v1.2.1)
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
      },
      pizzaSlice() {
        // Crisp rolling pizza-cutter metallic zip
        noise(0, 0.12, 3600, 2.2, 0.11, 'bandpass');
        tone(1180, 0, 0.09, 'triangle', 0.09, 2450);
        tone(1720, 0.03, 0.08, 'sine', 0.06, 2900);
      },
      ovenCrackle(pct = 0.5) {
        // Brick-oven wood-fire crackle
        const clamped = Math.max(0, Math.min(1, pct));
        noise(0, 0.09, 1900 + clamped * 2200, 1.4, 0.075 + clamped * 0.04, 'highpass');
        tone(115 + clamped * 90, 0, 0.08, 'sawtooth', 0.032, 95);
      },
      cheeseGrate() {
        // Raspy rhythmic Parmesan grater scrape
        noise(0, 0.075, 4200, 1.9, 0.085, 'bandpass');
        noise(0.035, 0.055, 5600, 2.4, 0.055, 'highpass');
        tone(820, 0, 0.05, 'triangle', 0.035, 620);
      },
      whenDing() {
        // Bright playful "WHEN!" customer callout chime
        tone(880, 0, 0.12, 'triangle', 0.16, 920);
        tone(1318.5, 0.05, 0.26, 'sine', 0.18);
        tone(1760, 0.09, 0.22, 'sine', 0.1);
      },
      salsaSplash() {
        // Wet salsa ladle splash with subtle chili sizzle
        noise(0, 0.14, 1350, 1.1, 0.13, 'bandpass');
        tone(310, 0, 0.09, 'sine', 0.12, 145);
        tone(520, 0.04, 0.08, 'sine', 0.07, 260);
      },
      knifeShing() {
        // Crisp sushi blade metallic shing
        tone(2200, 0, 0.13, 'sine', 0.11, 3950);
        tone(3300, 0.02, 0.15, 'triangle', 0.07, 4600);
        noise(0, 0.09, 6200, 3.0, 0.08, 'highpass');
      },
      scoopPop(step = 0) {
        // Bouncy creamy ice cream scoop pop
        const base = 310 + Math.min(step, 6) * 65;
        tone(base, 0, 0.09, 'sine', 0.16, base * 1.65);
        tone(base * 1.4, 0.045, 0.07, 'triangle', 0.08, base * 1.9);
      },
      meltDrip() {
        // Subtle watery melt-drip warning tick
        tone(760, 0, 0.07, 'sine', 0.08, 420);
        tone(1120, 0.05, 0.06, 'sine', 0.05, 1380);
      },
      stirSwirl() {
        // Wooden spoon pot stir swish
        noise(0, 0.09, 1100, 1.3, 0.08, 'bandpass');
        tone(240, 0, 0.07, 'sine', 0.06, 330);
      },
      tortillaFold() {
        // Crisp tortilla fold / plancha press
        noise(0, 0.08, 2400, 1.3, 0.09, 'bandpass');
        tone(260, 0, 0.06, 'triangle', 0.1, 180);
      },
      gridPlace() {
        // Tactile counter snap-place thump + crisp lock click
        tone(210, 0, 0.075, 'triangle', 0.16, 115);
        tone(640, 0.032, 0.065, 'sine', 0.11, 880);
        noise(0, 0.035, 1900, 1.4, 0.07, 'bandpass');
      },
      gridRotate() {
        // Crisp mechanical 90-degree blueprint rotation click
        tone(560, 0, 0.045, 'triangle', 0.1, 740);
        tone(820, 0.03, 0.045, 'sine', 0.08, 980);
      },
      gridConflict() {
        // Short low double-buzz for invalid placement or Feng Shui conflict
        tone(175, 0, 0.09, 'sawtooth', 0.1, 130);
        tone(145, 0.085, 0.11, 'sawtooth', 0.1, 105);
      },
      weedsGroan() {
        // Soft descending comedic groan when In the Weeds knocks off a bonus walk-in
        tone(310, 0, 0.22, 'triangle', 0.13, 185);
        tone(230, 0.13, 0.26, 'sine', 0.11, 135);
      },
      crateBuy() {
        // Crisp wholesale register cha-ching + crate thump
        tone(260, 0, 0.055, 'triangle', 0.14, 150);
        tone(1046.5, 0.045, 0.09, 'triangle', 0.14);
        tone(1568.0, 0.11, 0.22, 'sine', 0.15);
        noise(0.045, 0.03, 4600, 2.2, 0.06, 'highpass');
      },
      eightySix() {
        // Snappy double kitchen bell / chef shout "86'd!" alert
        tone(932.3, 0, 0.11, 'triangle', 0.16, 880);
        tone(698.5, 0.095, 0.18, 'triangle', 0.16, 622);
        tone(1864.6, 0, 0.14, 'sine', 0.08);
        noise(0, 0.03, 3800, 2.0, 0.07, 'bandpass');
      },
      spoilThud() {
        // Soft low waste-bin thud when cold stock spoils overnight
        tone(145, 0, 0.16, 'triangle', 0.13, 62);
        noise(0.02, 0.12, 540, 1.0, 0.08, 'lowpass');
      },
      tableDeliver() {
        // Snappy Table X! hot-plate drop pop + crisp service bell ping
        tone(520, 0, 0.07, 'sine', 0.14, 780);
        tone(1396.9, 0.045, 0.34, 'sine', 0.16);
        tone(2093.0, 0.055, 0.22, 'sine', 0.08);
      },
      wrongTable() {
        // Comical descending slide-whistle + low bump for wrong table drop
        tone(680, 0, 0.24, 'triangle', 0.14, 210);
        tone(220, 0.16, 0.18, 'sawtooth', 0.09, 105);
        noise(0.15, 0.11, 700, 1.1, 0.08, 'lowpass');
      },
      spongeScrub() {
        // Bubbly soapy sponge rub
        noise(0, 0.07, 2600, 1.8, 0.065, 'bandpass');
        const f = 520 + Math.random() * 260;
        tone(f, 0.02, 0.055, 'sine', 0.07, f * 1.45);
      },
      spraySpritz() {
        // Fizzy spray bottle spritz
        noise(0, 0.11, 4800, 1.4, 0.12, 'highpass');
        noise(0.03, 0.08, 3200, 2.0, 0.08, 'bandpass');
      },
      squeegeeSwipe() {
        // Rubber squeegee across wet stainless steel
        tone(920, 0, 0.16, 'sine', 0.09, 1680);
        tone(1420, 0.07, 0.14, 'triangle', 0.06, 2120);
        noise(0, 0.18, 2800, 2.4, 0.05, 'bandpass');
      },
      dumpsterThump() {
        // Heavy trash-bag landing *thump!* + metallic dumpster lid clank
        tone(128, 0, 0.18, 'triangle', 0.2, 48);
        noise(0, 0.12, 480, 1.1, 0.14, 'lowpass');
        tone(340, 0.06, 0.1, 'square', 0.05, 190);
      },
      busClatter() {
        // Ceramic plate + cup clatter into bus tub
        tone(1840, 0, 0.055, 'triangle', 0.11, 1420);
        tone(2480, 0.035, 0.07, 'sine', 0.09, 2150);
        noise(0, 0.05, 3600, 2.0, 0.07, 'bandpass');
      },
      plungerPop() {
        // Tactile suction *shlurp-pop!*
        tone(140, 0, 0.09, 'sine', 0.16, 420);
        tone(460, 0.075, 0.08, 'sine', 0.17, 790);
        noise(0.02, 0.075, 1200, 1.6, 0.1, 'bandpass');
      },
      flushChime() {
        // Crisp water whoosh + clean sparkle chime
        noise(0, 0.22, 1600, 1.0, 0.09, 'bandpass');
        tone(783.99, 0.08, 0.14, 'triangle', 0.13);
        tone(1046.5, 0.15, 0.22, 'sine', 0.15);
      },
      spotlessSparkle() {
        // Sparkling arpeggio for spotless closeout
        [659.25, 880.0, 1174.66, 1567.98].forEach((f, idx) => {
          tone(f, idx * 0.055, 0.22, idx % 2 === 0 ? 'sine' : 'triangle', 0.12);
        });
      }
    };
  })();

  window.SFX = SFX;
})();
