import { EngineType } from '../types';

class ProceduralAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private muted = false;

  // Continuous engine nodes
  private running = false;
  private oscMain: OscillatorNode | null = null;
  private oscSub: OscillatorNode | null = null;
  private oscHarm: OscillatorNode | null = null;
  private oscTurbo: OscillatorNode | null = null;
  private engineFilter: BiquadFilterNode | null = null;
  private engineGain: GainNode | null = null;
  private turboGain: GainNode | null = null;

  // Tire screech nodes
  private screechSource: AudioBufferSourceNode | null = null;
  private screechFilter: BiquadFilterNode | null = null;
  private screechGain: GainNode | null = null;

  private noiseBuffer: AudioBuffer | null = null;
  private currentEngineType: EngineType = 'i4';
  private currentExhaustInches = 2.0;

  public unlock() {
    if (typeof window === 'undefined') return;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return;
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.muted ? 0 : 0.42;
      this.masterGain.connect(this.ctx.destination);
      this.noiseBuffer = this.createNoiseBuffer(this.ctx);
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
  }

  public setMuted(muted: boolean) {
    this.muted = muted;
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(muted ? 0 : 0.42, this.ctx.currentTime, 0.03);
    }
  }

  private createNoiseBuffer(ctx: AudioContext): AudioBuffer {
    const length = ctx.sampleRate * 2;
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    return buffer;
  }

  public startEngine(engineType: EngineType, exhaustInches: number) {
    this.unlock();
    this.stopEngine();
    if (!this.ctx || !this.masterGain) return;

    this.currentEngineType = engineType;
    this.currentExhaustInches = exhaustInches;
    const now = this.ctx.currentTime;

    this.engineFilter = this.ctx.createBiquadFilter();
    this.engineFilter.type = 'lowpass';
    // Bigger exhaust pipe = deeper, lower resonant filter + meatier sub
    const baseCutoff = Math.max(240, 620 - (exhaustInches - 2.0) * 110);
    this.engineFilter.frequency.setValueAtTime(baseCutoff, now);
    this.engineFilter.Q.value = engineType === 'topfuel' ? 3.5 : engineType === 'v8' ? 2.4 : 1.5;

    this.engineGain = this.ctx.createGain();
    this.engineGain.gain.setValueAtTime(0.001, now);
    this.engineGain.gain.linearRampToValueAtTime(0.28, now + 0.15);

    this.oscMain = this.ctx.createOscillator();
    this.oscSub = this.ctx.createOscillator();
    this.oscHarm = this.ctx.createOscillator();

    if (engineType === 'electric') {
      this.oscMain.type = 'sine';
      this.oscSub.type = 'triangle';
      this.oscHarm.type = 'sine';
    } else if (engineType === 'v8') {
      this.oscMain.type = 'sawtooth';
      this.oscSub.type = 'triangle';
      this.oscHarm.type = 'square';
    } else if (engineType === 'topfuel') {
      this.oscMain.type = 'sawtooth';
      this.oscSub.type = 'sawtooth';
      this.oscHarm.type = 'square';
    } else if (engineType === 'i6') {
      this.oscMain.type = 'sawtooth';
      this.oscSub.type = 'sine';
      this.oscHarm.type = 'triangle';
    } else {
      this.oscMain.type = 'sawtooth';
      this.oscSub.type = 'triangle';
      this.oscHarm.type = 'sine';
    }

    const subGain = this.ctx.createGain();
    subGain.gain.value = 0.45 + (exhaustInches - 2.0) * 0.18;

    const harmGain = this.ctx.createGain();
    harmGain.gain.value = engineType === 'topfuel' ? 0.35 : 0.18;

    this.oscMain.connect(this.engineFilter);
    this.oscSub.connect(subGain);
    subGain.connect(this.engineFilter);
    this.oscHarm.connect(harmGain);
    harmGain.connect(this.engineFilter);

    this.engineFilter.connect(this.engineGain);
    this.engineGain.connect(this.masterGain);

    // Turbo / Supercharger whistle
    this.oscTurbo = this.ctx.createOscillator();
    this.oscTurbo.type = 'sine';
    this.turboGain = this.ctx.createGain();
    this.turboGain.gain.value = 0;
    this.oscTurbo.connect(this.turboGain);
    this.turboGain.connect(this.masterGain);

    // Tire screech loop
    if (this.noiseBuffer) {
      this.screechSource = this.ctx.createBufferSource();
      this.screechSource.buffer = this.noiseBuffer;
      this.screechSource.loop = true;

      this.screechFilter = this.ctx.createBiquadFilter();
      this.screechFilter.type = 'bandpass';
      this.screechFilter.frequency.value = 1450;
      this.screechFilter.Q.value = 5.5;

      this.screechGain = this.ctx.createGain();
      this.screechGain.gain.value = 0;

      this.screechSource.connect(this.screechFilter);
      this.screechFilter.connect(this.screechGain);
      this.screechGain.connect(this.masterGain);
      this.screechSource.start(now);
    }

    this.oscMain.start(now);
    this.oscSub.start(now);
    this.oscHarm.start(now);
    this.oscTurbo.start(now);
    this.running = true;
  }

  public updateEngine(params: {
    rpm: number;
    redline: number;
    throttle: boolean;
    boostLevel: number; // 0..1
    hasTurbo: boolean;
    hasSupercharger: boolean;
    wheelspin: number; // 0..1
    nosActive: boolean;
    failed: boolean;
  }) {
    if (!this.running || !this.ctx || !this.oscMain || !this.oscSub || !this.oscHarm) return;
    const now = this.ctx.currentTime;

    if (params.failed) {
      this.engineGain?.gain.setTargetAtTime(0.01, now, 0.12);
      this.turboGain?.gain.setTargetAtTime(0, now, 0.05);
      this.screechGain?.gain.setTargetAtTime(0, now, 0.05);
      return;
    }

    const rpmNorm = Math.max(0.08, params.rpm / Math.max(4000, params.redline));
    // Firing frequency multiplier by engine layout
    const pitchMult =
      this.currentEngineType === 'electric'
        ? 0.085
        : this.currentEngineType === 'topfuel'
          ? 0.019
          : this.currentEngineType === 'v8'
            ? 0.022
            : this.currentEngineType === 'boxer'
              ? 0.0235
              : this.currentEngineType === 'v6'
                ? 0.0265
                : this.currentEngineType === 'i5'
                  ? 0.0275
                  : this.currentEngineType === 'i6'
                    ? 0.029
                    : this.currentEngineType === 'v10'
                      ? 0.0325
                      : this.currentEngineType === 'v12'
                        ? 0.0345
                        : this.currentEngineType === 'rotary'
                          ? 0.037
                          : 0.026;

    // Larger exhaust lowers fundamental rumble slightly
    const exhaustDrop = 1 - (this.currentExhaustInches - 2.0) * 0.065;
    const baseFreq = Math.max(24, params.rpm * pitchMult * exhaustDrop);

    this.oscMain.frequency.setTargetAtTime(baseFreq, now, 0.025);
    this.oscSub.frequency.setTargetAtTime(baseFreq * 0.5, now, 0.025);
    this.oscHarm.frequency.setTargetAtTime(
      baseFreq * (this.currentEngineType === 'v8' ? 1.5 : 2.0),
      now,
      0.025
    );

    // Filter opens up with throttle and RPM
    const filterFreq =
      (params.throttle ? 420 : 210) +
      rpmNorm * (params.nosActive ? 1900 : 1250) -
      (this.currentExhaustInches - 2.0) * 75;
    this.engineFilter?.frequency.setTargetAtTime(Math.max(160, filterFreq), now, 0.03);

    const targetGain =
      (params.throttle ? 0.34 : 0.16) +
      rpmNorm * 0.14 +
      (params.nosActive ? 0.08 : 0);
    this.engineGain?.gain.setTargetAtTime(Math.min(0.55, targetGain), now, 0.04);

    // Turbo whistle or supercharger whine
    if (this.oscTurbo && this.turboGain) {
      if (params.hasSupercharger) {
        const scFreq = 650 + rpmNorm * 2400;
        this.oscTurbo.frequency.setTargetAtTime(scFreq, now, 0.03);
        this.turboGain.gain.setTargetAtTime(params.throttle ? 0.075 : 0.02, now, 0.05);
      } else if (params.hasTurbo) {
        const turboFreq = 1100 + params.boostLevel * 2200;
        this.oscTurbo.frequency.setTargetAtTime(turboFreq, now, 0.04);
        this.turboGain.gain.setTargetAtTime(params.boostLevel * 0.065, now, 0.05);
      } else {
        this.turboGain.gain.setTargetAtTime(0, now, 0.05);
      }
    }

    // Tire screech
    if (this.screechGain && this.screechFilter) {
      const spin = Math.max(0, Math.min(1, params.wheelspin));
      this.screechGain.gain.setTargetAtTime(spin * 0.16, now, 0.04);
      this.screechFilter.frequency.setTargetAtTime(1250 + spin * 650, now, 0.05);
    }
  }

  public stopEngine() {
    this.running = false;
    try {
      this.oscMain?.stop();
      this.oscSub?.stop();
      this.oscHarm?.stop();
      this.oscTurbo?.stop();
      this.screechSource?.stop();
    } catch {
      // ignore already stopped
    }
    this.oscMain = null;
    this.oscSub = null;
    this.oscHarm = null;
    this.oscTurbo = null;
    this.screechSource = null;
  }

  public playTreeBeep(kind: 'amber' | 'green' | 'red') {
    this.unlock();
    if (!this.ctx || !this.masterGain || this.muted) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = kind === 'red' ? 'sawtooth' : 'sine';
    osc.frequency.setValueAtTime(kind === 'green' ? 1046 : kind === 'amber' ? 587 : 185, now);
    gain.gain.setValueAtTime(0.24, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + (kind === 'green' ? 0.28 : 0.16));
    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.3);
  }

  public playShiftClunk(hasTurboBov: boolean) {
    this.unlock();
    if (!this.ctx || !this.masterGain || this.muted) return;
    const now = this.ctx.currentTime;

    // Mechanical clunk
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(170, now);
    osc.frequency.exponentialRampToValueAtTime(52, now + 0.075);
    gain.gain.setValueAtTime(0.32, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.085);
    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.09);

    // Turbo blow-off valve flutter ("psshhh-tututu")
    if (hasTurboBov && this.noiseBuffer) {
      const src = this.ctx.createBufferSource();
      src.buffer = this.noiseBuffer;
      const filter = this.ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(2800, now);
      filter.frequency.exponentialRampToValueAtTime(1100, now + 0.22);
      filter.Q.value = 3.2;

      const bovGain = this.ctx.createGain();
      bovGain.gain.setValueAtTime(0.18, now);
      bovGain.gain.exponentialRampToValueAtTime(0.001, now + 0.24);

      src.connect(filter);
      filter.connect(bovGain);
      bovGain.connect(this.masterGain);
      src.start(now);
      src.stop(now + 0.25);
    }
  }

  public playFailureBang() {
    this.unlock();
    if (!this.ctx || !this.masterGain || this.muted) return;
    const now = this.ctx.currentTime;

    // Low boom
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(125, now);
    osc.frequency.exponentialRampToValueAtTime(24, now + 0.45);
    gain.gain.setValueAtTime(0.5, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.5);
    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.52);

    // Metallic crunch burst
    if (this.noiseBuffer) {
      const src = this.ctx.createBufferSource();
      src.buffer = this.noiseBuffer;
      const filter = this.ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(1800, now);
      filter.frequency.exponentialRampToValueAtTime(260, now + 0.4);
      const nGain = this.ctx.createGain();
      nGain.gain.setValueAtTime(0.45, now);
      nGain.gain.exponentialRampToValueAtTime(0.001, now + 0.45);
      src.connect(filter);
      filter.connect(nGain);
      nGain.connect(this.masterGain);
      src.start(now);
      src.stop(now + 0.46);
    }
  }

  /** Classic cartoon rooster crow ("Kuk-ko-kie-kuuuu!") for waking up to morning */
  public playRoosterCrow() {
    this.unlock();
    if (!this.ctx || !this.masterGain || this.muted) return;
    const ctx = this.ctx;
    const master = this.masterGain;

    const scheduleCrow = () => {
      const now = ctx.currentTime + 0.02;

      const osc = ctx.createOscillator();
      const vibrato = ctx.createOscillator();
      const vibGain = ctx.createGain();
      const filter = ctx.createBiquadFilter();
      const gain = ctx.createGain();

      osc.type = 'sawtooth';
      filter.type = 'bandpass';
      filter.Q.value = 3.0;
      filter.frequency.setValueAtTime(1400, now);
      filter.frequency.linearRampToValueAtTime(2200, now + 0.48);
      filter.frequency.linearRampToValueAtTime(1150, now + 1.2);

      // Subtle throat warble
      vibrato.type = 'sine';
      vibrato.frequency.value = 26;
      vibGain.gain.value = 24;
      vibrato.connect(vibGain);
      vibGain.connect(osc.frequency);

      // 4-syllable pitch contour: Kuk - ko - kie - KUUUUU!
      osc.frequency.setValueAtTime(620, now);
      osc.frequency.exponentialRampToValueAtTime(880, now + 0.11);
      osc.frequency.setValueAtTime(590, now + 0.15);
      osc.frequency.exponentialRampToValueAtTime(1000, now + 0.28);
      osc.frequency.setValueAtTime(840, now + 0.34);
      osc.frequency.exponentialRampToValueAtTime(1350, now + 0.55);
      osc.frequency.exponentialRampToValueAtTime(1200, now + 0.85);
      osc.frequency.exponentialRampToValueAtTime(540, now + 1.22);

      // Amplitude envelope with brief syllable dips
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.36, now + 0.03);
      gain.gain.linearRampToValueAtTime(0.05, now + 0.13);
      gain.gain.linearRampToValueAtTime(0.38, now + 0.18);
      gain.gain.linearRampToValueAtTime(0.06, now + 0.31);
      gain.gain.linearRampToValueAtTime(0.42, now + 0.38);
      gain.gain.setValueAtTime(0.38, now + 0.82);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 1.25);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(master);

      osc.start(now);
      vibrato.start(now);
      osc.stop(now + 1.28);
      vibrato.stop(now + 1.28);
    };

    if (ctx.state === 'suspended') {
      ctx.resume().then(scheduleCrow).catch(() => {});
    } else {
      scheduleCrow();
    }
  }

  /** Crunchy 3-bite eating sound ("Nom nom nom!") */
  public playEatSfx() {
    this.unlock();
    if (!this.ctx || !this.masterGain || this.muted) return;
    const now = this.ctx.currentTime;
    const biteOffsets = [0, 0.15, 0.31];

    for (const offset of biteOffsets) {
      const t = now + offset;
      // Soft mouth pop
      const osc = this.ctx.createOscillator();
      const oGain = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(240, t);
      osc.frequency.exponentialRampToValueAtTime(110, t + 0.065);
      oGain.gain.setValueAtTime(0.22, t);
      oGain.gain.exponentialRampToValueAtTime(0.001, t + 0.07);
      osc.connect(oGain);
      oGain.connect(this.masterGain);
      osc.start(t);
      osc.stop(t + 0.08);

      // Crisp crunch noise
      if (this.noiseBuffer) {
        const src = this.ctx.createBufferSource();
        src.buffer = this.noiseBuffer;
        const filt = this.ctx.createBiquadFilter();
        filt.type = 'bandpass';
        filt.frequency.setValueAtTime(1900 + offset * 900, t);
        filt.Q.value = 1.8;
        const nGain = this.ctx.createGain();
        nGain.gain.setValueAtTime(0.28, t);
        nGain.gain.exponentialRampToValueAtTime(0.001, t + 0.09);
        src.connect(filt);
        filt.connect(nGain);
        nGain.connect(this.masterGain);
        src.start(t);
        src.stop(t + 0.1);
      }
    }
  }

  /** Refreshing drinking sound: fizz + glug-glug for beer, warm slurp for coffee */
  public playDrinkSfx(kind: 'beer' | 'coffee' = 'beer') {
    this.unlock();
    if (!this.ctx || !this.masterGain || this.muted) return;
    const now = this.ctx.currentTime;

    if (kind === 'beer' && this.noiseBuffer) {
      // Crisp can-open / foam fizz ("Pssht!")
      const fizz = this.ctx.createBufferSource();
      fizz.buffer = this.noiseBuffer;
      const hp = this.ctx.createBiquadFilter();
      hp.type = 'highpass';
      hp.frequency.value = 3200;
      const fGain = this.ctx.createGain();
      fGain.gain.setValueAtTime(0.18, now);
      fGain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
      fizz.connect(hp);
      hp.connect(fGain);
      fGain.connect(this.masterGain);
      fizz.start(now);
      fizz.stop(now + 0.2);
    }

    // Bubbly glug-glug pitch sweeps
    const glugs = kind === 'beer' ? [0.14, 0.29, 0.44] : [0.02, 0.18];
    for (let i = 0; i < glugs.length; i++) {
      const t = now + glugs[i];
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      const base = kind === 'beer' ? 240 + i * 35 : 340 + i * 50;
      osc.frequency.setValueAtTime(base, t);
      osc.frequency.exponentialRampToValueAtTime(base * 1.95, t + 0.11);
      gain.gain.setValueAtTime(0.001, t);
      gain.gain.linearRampToValueAtTime(0.24, t + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.12);
      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start(t);
      osc.stop(t + 0.13);
    }
  }

  /** Hot Finnish sauna stones steam hiss ("TSIHHHHH!") */
  public playSaunaSizzle() {
    this.unlock();
    if (!this.ctx || !this.masterGain || this.muted || !this.noiseBuffer) return;
    const now = this.ctx.currentTime;

    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    const filt = this.ctx.createBiquadFilter();
    filt.type = 'bandpass';
    filt.frequency.setValueAtTime(4200, now);
    filt.frequency.exponentialRampToValueAtTime(1400, now + 0.95);
    filt.Q.value = 0.9;

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.01, now);
    gain.gain.linearRampToValueAtTime(0.32, now + 0.06);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 1.0);

    src.connect(filt);
    filt.connect(gain);
    gain.connect(this.masterGain);
    src.start(now);
    src.stop(now + 1.05);
  }

  /** Air impact wrench / ratchet ("ZRRRT-ZRRRT!") */
  public playWrenchSfx() {
    this.unlock();
    if (!this.ctx || !this.masterGain || this.muted) return;
    const now = this.ctx.currentTime;

    const bursts = [0, 0.18];
    for (const offset of bursts) {
      const t = now + offset;
      const osc = this.ctx.createOscillator();
      const lfo = this.ctx.createOscillator();
      const lfoGain = this.ctx.createGain();
      const gain = this.ctx.createGain();

      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(520, t);
      osc.frequency.exponentialRampToValueAtTime(880, t + 0.11);

      lfo.type = 'square';
      lfo.frequency.value = 38;
      lfoGain.gain.value = 140;
      lfo.connect(lfoGain);
      lfoGain.connect(osc.frequency);

      gain.gain.setValueAtTime(0.22, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.13);

      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start(t);
      lfo.start(t);
      osc.stop(t + 0.14);
      lfo.stop(t + 0.14);
    }
  }

  /** Spray paint can aerosol hiss ("PSSSSHH!") */
  public playSprayPaintSfx() {
    this.unlock();
    if (!this.ctx || !this.masterGain || this.muted || !this.noiseBuffer) return;
    const now = this.ctx.currentTime;

    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    const filt = this.ctx.createBiquadFilter();
    filt.type = 'highpass';
    filt.frequency.setValueAtTime(2600, now);

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.01, now);
    gain.gain.linearRampToValueAtTime(0.22, now + 0.04);
    gain.gain.setValueAtTime(0.2, now + 0.36);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.55);

    src.connect(filt);
    filt.connect(gain);
    gain.connect(this.masterGain);
    src.start(now);
    src.stop(now + 0.58);
  }

  /** Fuel pump glug & nozzle click */
  public playFuelPumpSfx() {
    this.unlock();
    if (!this.ctx || !this.masterGain || this.muted) return;
    const now = this.ctx.currentTime;

    for (let i = 0; i < 4; i++) {
      const t = now + i * 0.085;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(280 + i * 65, t);
      osc.frequency.exponentialRampToValueAtTime(420 + i * 85, t + 0.07);
      gain.gain.setValueAtTime(0.2, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.08);
      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start(t);
      osc.stop(t + 0.085);
    }
  }

  /** Cash register "KA-CHING!" for buying/selling cars, parts & garages */
  public playCashRegisterSfx() {
    this.unlock();
    if (!this.ctx || !this.masterGain || this.muted) return;
    const now = this.ctx.currentTime;

    const notes = [
      { freq: 1318.5, t: 0, dur: 0.12 },
      { freq: 1760, t: 0.075, dur: 0.34 },
      { freq: 2637, t: 0.085, dur: 0.32 },
    ];
    for (const n of notes) {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(n.freq, now + n.t);
      gain.gain.setValueAtTime(0.22, now + n.t);
      gain.gain.exponentialRampToValueAtTime(0.001, now + n.t + n.dur);
      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start(now + n.t);
      osc.stop(now + n.t + n.dur + 0.02);
    }
  }

  /** Crisp paper page flip + discovery chime for reading weekly magazine */
  public playPageFlipSfx() {
    this.unlock();
    if (!this.ctx || !this.masterGain || this.muted) return;
    const now = this.ctx.currentTime;

    if (this.noiseBuffer) {
      const src = this.ctx.createBufferSource();
      src.buffer = this.noiseBuffer;
      const filt = this.ctx.createBiquadFilter();
      filt.type = 'bandpass';
      filt.frequency.setValueAtTime(1600, now);
      filt.frequency.exponentialRampToValueAtTime(3400, now + 0.14);
      const nGain = this.ctx.createGain();
      nGain.gain.setValueAtTime(0.24, now);
      nGain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
      src.connect(filt);
      filt.connect(nGain);
      nGain.connect(this.masterGain);
      src.start(now);
      src.stop(now + 0.18);
    }

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(880, now + 0.12);
    osc.frequency.setValueAtTime(1174.6, now + 0.21);
    gain.gain.setValueAtTime(0.2, now + 0.12);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.45);
    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now + 0.12);
    osc.stop(now + 0.48);
  }

  /** Classic retro Finnish mobile SMS double-beep ("piip-piip... piip-piip!") */
  public playSmsBeep() {
    this.unlock();
    if (!this.ctx || !this.masterGain || this.muted) return;
    const now = this.ctx.currentTime;
    const beeps = [0, 0.11, 0.32, 0.43];
    for (const offset of beeps) {
      const t = now + offset;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'square';
      osc.frequency.setValueAtTime(1980, t);
      gain.gain.setValueAtTime(0.12, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.08);
      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start(t);
      osc.stop(t + 0.085);
    }
  }
}

export const audioEngine = new ProceduralAudioEngine();
