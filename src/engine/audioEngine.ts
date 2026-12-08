import { EngineType } from '../types';

class ProceduralAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private muted = false;
  private volume = 0.85; // 0..1 user SFX volume multiplier

  // Continuous engine nodes (overhauled multi-layer synthesis)
  private running = false;
  private oscMain: OscillatorNode | null = null;
  private oscSub: OscillatorNode | null = null;
  private oscHarm: OscillatorNode | null = null;
  private oscHarm2: OscillatorNode | null = null;
  private lfoChop: OscillatorNode | null = null;
  private lfoChopGain: GainNode | null = null;
  private exhaustNoise: AudioBufferSourceNode | null = null;
  private exhaustNoiseFilter: BiquadFilterNode | null = null;
  private exhaustNoiseGain: GainNode | null = null;
  private engineShaper: WaveShaperNode | null = null;
  private engineFilter: BiquadFilterNode | null = null;
  private engineGain: GainNode | null = null;

  // Turbo / Supercharger nodes
  private oscTurbo: OscillatorNode | null = null;
  private turboAirSource: AudioBufferSourceNode | null = null;
  private turboAirFilter: BiquadFilterNode | null = null;
  private turboAirGain: GainNode | null = null;
  private turboGain: GainNode | null = null;

  // Dual-layer Tire Screech nodes
  private screechSource: AudioBufferSourceNode | null = null;
  private screechFilter: BiquadFilterNode | null = null;
  private screechFilter2: BiquadFilterNode | null = null;
  private screechLfo: OscillatorNode | null = null;
  private screechGain: GainNode | null = null;

  // Launch Crowd Ambience nodes (fades out with distance from start line)
  private crowdRunning = false;
  private crowdSource: AudioBufferSourceNode | null = null;
  private crowdLfo: OscillatorNode | null = null;
  private crowdDistanceFilter: BiquadFilterNode | null = null;
  private crowdGain: GainNode | null = null;

  private noiseBuffer: AudioBuffer | null = null;
  private distortionCurve: Float32Array<ArrayBuffer> | null = null;
  private currentEngineType: EngineType = 'i4';
  private currentExhaustInches = 2.0;
  private currentIsDiesel = false;

  public unlock() {
    if (typeof window === 'undefined') return;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return;
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.muted ? 0 : 0.42 * this.volume;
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
      this.masterGain.gain.setTargetAtTime(
        muted ? 0 : 0.42 * this.volume,
        this.ctx.currentTime,
        0.03
      );
    }
  }

  public setVolume(vol: number) {
    this.volume = Math.max(0, Math.min(1, vol));
    if (this.masterGain && this.ctx && !this.muted) {
      this.masterGain.gain.setTargetAtTime(0.42 * this.volume, this.ctx.currentTime, 0.03);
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

  private getDistortionCurve(amount = 22): Float32Array<ArrayBuffer> {
    if (this.distortionCurve) return this.distortionCurve;
    const samples = 1024;
    const buf = new ArrayBuffer(samples * 4);
    const curve = new Float32Array(buf);
    for (let i = 0; i < samples; i++) {
      const x = (i * 2) / samples - 1;
      curve[i] = ((3 + amount) * x * 20 * (Math.PI / 180)) / (Math.PI + amount * Math.abs(x));
    }
    this.distortionCurve = curve;
    return curve;
  }

  public startEngine(engineType: EngineType, exhaustInches: number, isDiesel = false) {
    this.unlock();
    this.stopEngine();
    if (!this.ctx || !this.masterGain) return;

    this.currentEngineType = engineType;
    this.currentExhaustInches = exhaustInches;
    this.currentIsDiesel = isDiesel;
    const now = this.ctx.currentTime;

    // Warm analog saturation shaper for realistic combustion exhaust grit
    this.engineShaper = this.ctx.createWaveShaper();
    if (engineType !== 'electric') {
      this.engineShaper.curve = this.getDistortionCurve(
        engineType === 'topfuel' ? 42 : engineType === 'v8' ? 30 : engineType === 'rotary' ? 28 : 18
      );
      this.engineShaper.oversample = '2x';
    }

    this.engineFilter = this.ctx.createBiquadFilter();
    this.engineFilter.type = engineType === 'rotary' ? 'peaking' : 'lowpass';
    const baseCutoff = Math.max(220, 660 - (exhaustInches - 2.0) * 95);
    this.engineFilter.frequency.setValueAtTime(
      engineType === 'rotary' ? 1400 : baseCutoff,
      now
    );
    this.engineFilter.Q.value =
      engineType === 'topfuel'
        ? 3.8
        : engineType === 'v8'
          ? 2.8
          : engineType === 'rotary'
            ? 2.6
            : 1.7;
    if (engineType === 'rotary') {
      this.engineFilter.gain.value = 8;
    }

    this.engineGain = this.ctx.createGain();
    this.engineGain.gain.setValueAtTime(0.001, now);
    this.engineGain.gain.linearRampToValueAtTime(0.3, now + 0.14);

    // 4-oscillator engine core (fundamental, deep sub-rumble, 2nd & 3rd harmonics)
    this.oscMain = this.ctx.createOscillator();
    this.oscSub = this.ctx.createOscillator();
    this.oscHarm = this.ctx.createOscillator();
    this.oscHarm2 = this.ctx.createOscillator();

    if (engineType === 'electric') {
      this.oscMain.type = 'sine';
      this.oscSub.type = 'triangle';
      this.oscHarm.type = 'sine';
      this.oscHarm2.type = 'sine';
    } else if (engineType === 'v8' || engineType === 'topfuel') {
      this.oscMain.type = 'sawtooth';
      this.oscSub.type = 'sawtooth';
      this.oscHarm.type = 'square';
      this.oscHarm2.type = 'triangle';
    } else if (engineType === 'rotary') {
      this.oscMain.type = 'sawtooth';
      this.oscSub.type = 'square';
      this.oscHarm.type = 'sawtooth';
      this.oscHarm2.type = 'square';
    } else if (engineType === 'boxer') {
      this.oscMain.type = 'sawtooth';
      this.oscSub.type = 'triangle';
      this.oscHarm.type = 'square';
      this.oscHarm2.type = 'sine';
    } else if (engineType === 'v10' || engineType === 'v12') {
      this.oscMain.type = 'sawtooth';
      this.oscSub.type = 'triangle';
      this.oscHarm.type = 'sawtooth';
      this.oscHarm2.type = 'sine';
    } else {
      this.oscMain.type = 'sawtooth';
      this.oscSub.type = 'triangle';
      this.oscHarm.type = 'sawtooth';
      this.oscHarm2.type = 'sine';
    }

    const subGain = this.ctx.createGain();
    subGain.gain.value =
      engineType === 'v8' || engineType === 'topfuel'
        ? 0.78 + (exhaustInches - 2.0) * 0.2
        : isDiesel
          ? 0.65
          : engineType === 'rotary'
            ? 0.22
            : 0.44 + (exhaustInches - 2.0) * 0.14;

    const harmGain = this.ctx.createGain();
    harmGain.gain.value =
      engineType === 'rotary'
        ? 0.55
        : engineType === 'v10' || engineType === 'v12'
          ? 0.42
          : engineType === 'topfuel'
            ? 0.45
            : engineType === 'v8'
              ? 0.34
              : 0.22;

    const harm2Gain = this.ctx.createGain();
    harm2Gain.gain.value =
      engineType === 'rotary'
        ? 0.36
        : engineType === 'v10' || engineType === 'v12'
          ? 0.32
          : engineType === 'electric'
            ? 0.16
            : 0.12;

    // Cylinder firing chop / V8 lope / Rotary brap-brap / Diesel clatter LFO
    this.lfoChop = this.ctx.createOscillator();
    this.lfoChop.type = engineType === 'v8' || engineType === 'boxer' ? 'triangle' : 'sine';
    this.lfoChop.frequency.setValueAtTime(
      engineType === 'v8' || engineType === 'topfuel' ? 11 : engineType === 'rotary' ? 14 : 9,
      now
    );
    this.lfoChopGain = this.ctx.createGain();
    this.lfoChopGain.gain.setValueAtTime(
      engineType === 'v8' || engineType === 'topfuel'
        ? 0.11
        : engineType === 'rotary' || engineType === 'boxer' || isDiesel
          ? 0.08
          : 0.025,
      now
    );

    const mixBus = this.ctx.createGain();
    mixBus.gain.value = 0.65;

    this.oscMain.connect(mixBus);
    this.oscSub.connect(subGain);
    subGain.connect(mixBus);
    this.oscHarm.connect(harmGain);
    harmGain.connect(mixBus);
    this.oscHarm2.connect(harm2Gain);
    harm2Gain.connect(mixBus);

    // Exhaust mechanical roar / diesel knock noise layer
    if (this.noiseBuffer && engineType !== 'electric') {
      this.exhaustNoise = this.ctx.createBufferSource();
      this.exhaustNoise.buffer = this.noiseBuffer;
      this.exhaustNoise.loop = true;

      this.exhaustNoiseFilter = this.ctx.createBiquadFilter();
      this.exhaustNoiseFilter.type = 'bandpass';
      this.exhaustNoiseFilter.frequency.setValueAtTime(
        isDiesel ? 420 : engineType === 'v8' || engineType === 'topfuel' ? 190 : 340,
        now
      );
      this.exhaustNoiseFilter.Q.value = isDiesel ? 2.4 : 1.3;

      this.exhaustNoiseGain = this.ctx.createGain();
      this.exhaustNoiseGain.gain.setValueAtTime(
        engineType === 'topfuel' ? 0.34 : engineType === 'v8' ? 0.24 : isDiesel ? 0.22 : 0.14,
        now
      );

      this.exhaustNoise.connect(this.exhaustNoiseFilter);
      this.exhaustNoiseFilter.connect(this.exhaustNoiseGain);
      this.exhaustNoiseGain.connect(mixBus);
      this.exhaustNoise.start(now);
    }

    mixBus.connect(this.engineShaper);
    this.engineShaper.connect(this.engineFilter);
    this.engineFilter.connect(this.engineGain);
    this.lfoChop.connect(this.lfoChopGain);
    this.lfoChopGain.connect(this.engineGain.gain);
    this.engineGain.connect(this.masterGain);

    // Rich Turbo spool (whistle + compressed intake air whoosh) / Supercharger whine
    this.oscTurbo = this.ctx.createOscillator();
    this.oscTurbo.type = 'sine';
    this.turboGain = this.ctx.createGain();
    this.turboGain.gain.value = 0;
    this.oscTurbo.connect(this.turboGain);
    this.turboGain.connect(this.masterGain);

    if (this.noiseBuffer) {
      this.turboAirSource = this.ctx.createBufferSource();
      this.turboAirSource.buffer = this.noiseBuffer;
      this.turboAirSource.loop = true;
      this.turboAirFilter = this.ctx.createBiquadFilter();
      this.turboAirFilter.type = 'bandpass';
      this.turboAirFilter.frequency.value = 2600;
      this.turboAirFilter.Q.value = 3.2;
      this.turboAirGain = this.ctx.createGain();
      this.turboAirGain.gain.value = 0;
      this.turboAirSource.connect(this.turboAirFilter);
      this.turboAirFilter.connect(this.turboAirGain);
      this.turboAirGain.connect(this.masterGain);
      this.turboAirSource.start(now);
    }

    // Dual-layer realistic tire screech & rubber burnout howl
    if (this.noiseBuffer) {
      this.screechSource = this.ctx.createBufferSource();
      this.screechSource.buffer = this.noiseBuffer;
      this.screechSource.loop = true;

      this.screechFilter = this.ctx.createBiquadFilter();
      this.screechFilter.type = 'bandpass';
      this.screechFilter.frequency.value = 1050;
      this.screechFilter.Q.value = 7.5;

      this.screechFilter2 = this.ctx.createBiquadFilter();
      this.screechFilter2.type = 'bandpass';
      this.screechFilter2.frequency.value = 2150;
      this.screechFilter2.Q.value = 6.0;

      // Subtle pitch wobble so tire howl sounds organic, not static!
      this.screechLfo = this.ctx.createOscillator();
      this.screechLfo.type = 'sine';
      this.screechLfo.frequency.value = 6.5;
      const screechLfoGain = this.ctx.createGain();
      screechLfoGain.gain.value = 85;
      this.screechLfo.connect(screechLfoGain);
      screechLfoGain.connect(this.screechFilter.frequency);
      screechLfoGain.connect(this.screechFilter2.frequency);

      this.screechGain = this.ctx.createGain();
      this.screechGain.gain.value = 0;

      this.screechSource.connect(this.screechFilter);
      this.screechSource.connect(this.screechFilter2);
      this.screechFilter.connect(this.screechGain);
      this.screechFilter2.connect(this.screechGain);
      this.screechGain.connect(this.masterGain);
      this.screechSource.start(now);
      this.screechLfo.start(now);
    }

    this.oscMain.start(now);
    this.oscSub.start(now);
    this.oscHarm.start(now);
    this.oscHarm2.start(now);
    this.lfoChop.start(now);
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
      this.turboAirGain?.gain.setTargetAtTime(0, now, 0.05);
      this.screechGain?.gain.setTargetAtTime(0, now, 0.05);
      return;
    }

    const rpmNorm = Math.max(0.08, params.rpm / Math.max(4000, params.redline));
    const pitchMult =
      this.currentEngineType === 'electric'
        ? 0.095
        : this.currentEngineType === 'topfuel'
          ? 0.0165
          : this.currentEngineType === 'v8'
            ? 0.0195
            : this.currentEngineType === 'boxer'
              ? 0.022
              : this.currentEngineType === 'v6'
                ? 0.0255
                : this.currentEngineType === 'i5'
                  ? 0.0275
                  : this.currentEngineType === 'i6'
                    ? 0.0295
                    : this.currentEngineType === 'v10'
                      ? 0.034
                      : this.currentEngineType === 'v12'
                        ? 0.0365
                        : this.currentEngineType === 'rotary'
                          ? 0.044
                          : 0.0255;

    const exhaustDrop = 1 - (this.currentExhaustInches - 2.0) * 0.07;
    const baseFreq = Math.max(22, params.rpm * pitchMult * exhaustDrop);

    this.oscMain.frequency.setTargetAtTime(baseFreq, now, 0.02);
    this.oscSub.frequency.setTargetAtTime(
      baseFreq * (this.currentEngineType === 'boxer' ? 0.52 : 0.5),
      now,
      0.02
    );
    this.oscHarm.frequency.setTargetAtTime(
      baseFreq *
        (this.currentEngineType === 'v8' || this.currentEngineType === 'topfuel'
          ? 1.5
          : this.currentEngineType === 'i5'
            ? 1.25
            : this.currentEngineType === 'rotary'
              ? 2.0
              : this.currentEngineType === 'v10' || this.currentEngineType === 'v12'
                ? 2.0
                : 1.99),
      now,
      0.02
    );
    this.oscHarm2?.frequency.setTargetAtTime(
      baseFreq *
        (this.currentEngineType === 'rotary'
          ? 3.01
          : this.currentEngineType === 'v10' || this.currentEngineType === 'v12'
            ? 2.5
            : this.currentEngineType === 'electric'
              ? 4.0
              : 2.98),
      now,
      0.02
    );

    // Lope / firing chop tracks RPM (dramatic V8 & rotary idle brap, smooths into roar at high RPM)
    if (this.lfoChop && this.lfoChopGain) {
      const chopHz =
        this.currentEngineType === 'v8' || this.currentEngineType === 'topfuel'
          ? 8 + rpmNorm * 24
          : this.currentEngineType === 'rotary'
            ? 12 + rpmNorm * 38
            : 7 + rpmNorm * 18;
      this.lfoChop.frequency.setTargetAtTime(chopHz, now, 0.03);
      const chopAmt =
        this.currentEngineType === 'v8' || this.currentEngineType === 'topfuel'
          ? params.throttle
            ? 0.07
            : 0.13
          : this.currentEngineType === 'rotary'
            ? params.throttle
              ? 0.05
              : 0.1
            : this.currentIsDiesel
              ? 0.08
              : 0.02;
      this.lfoChopGain.gain.setTargetAtTime(chopAmt, now, 0.04);
    }

    // Exhaust mechanical roar filter & level
    if (this.exhaustNoiseFilter && this.exhaustNoiseGain) {
      const noiseFreq =
        (this.currentIsDiesel ? 360 : this.currentEngineType === 'rotary' ? 950 : 210) +
        rpmNorm * (params.throttle ? 1150 : 420);
      this.exhaustNoiseFilter.frequency.setTargetAtTime(noiseFreq, now, 0.03);
      const noiseLvl =
        (params.throttle ? 0.24 : 0.08) *
        (this.currentEngineType === 'topfuel'
          ? 1.5
          : this.currentEngineType === 'v8'
            ? 1.25
            : 1.0);
      this.exhaustNoiseGain.gain.setTargetAtTime(noiseLvl, now, 0.04);
    }

    // Main filter opens dramatically under load & NOS
    if (this.engineFilter) {
      const filterFreq =
        this.currentEngineType === 'rotary'
          ? 900 + rpmNorm * 2600
          : (params.throttle ? 460 : 200) +
            rpmNorm * (params.nosActive ? 2400 : 1650) -
            (this.currentExhaustInches - 2.0) * 65;
      this.engineFilter.frequency.setTargetAtTime(Math.max(150, filterFreq), now, 0.025);
    }

    const targetGain =
      (params.throttle ? 0.36 : 0.17) + rpmNorm * 0.16 + (params.nosActive ? 0.09 : 0);
    this.engineGain?.gain.setTargetAtTime(Math.min(0.58, targetGain), now, 0.035);

    // Rich Turbo Whistle + Intake Air Whoosh OR Supercharger Roots-Blower Whine
    if (this.oscTurbo && this.turboGain) {
      if (params.hasSupercharger) {
        if (this.oscTurbo.type !== 'sawtooth') this.oscTurbo.type = 'sawtooth';
        const scFreq = 720 + rpmNorm * 2900;
        this.oscTurbo.frequency.setTargetAtTime(scFreq, now, 0.025);
        this.turboGain.gain.setTargetAtTime(params.throttle ? 0.085 : 0.025, now, 0.04);
        this.turboAirGain?.gain.setTargetAtTime(params.throttle ? 0.04 : 0, now, 0.05);
      } else if (params.hasTurbo) {
        if (this.oscTurbo.type !== 'sine') this.oscTurbo.type = 'sine';
        const boost = Math.max(0, Math.min(1, params.boostLevel));
        const turboFreq = 1350 + boost * 3200;
        this.oscTurbo.frequency.setTargetAtTime(turboFreq, now, 0.035);
        this.turboGain.gain.setTargetAtTime(boost * 0.095, now, 0.04);
        if (this.turboAirFilter && this.turboAirGain) {
          this.turboAirFilter.frequency.setTargetAtTime(1800 + boost * 2800, now, 0.04);
          this.turboAirGain.gain.setTargetAtTime(boost * 0.075, now, 0.05);
        }
      } else {
        this.turboGain.gain.setTargetAtTime(0, now, 0.05);
        this.turboAirGain?.gain.setTargetAtTime(0, now, 0.05);
      }
    }

    // Dual-layer realistic tire screech & burnout howl
    if (this.screechGain && this.screechFilter && this.screechFilter2) {
      const spin = Math.max(0, Math.min(1, params.wheelspin));
      this.screechGain.gain.setTargetAtTime(spin * 0.24, now, 0.035);
      this.screechFilter.frequency.setTargetAtTime(920 + spin * 540, now, 0.04);
      this.screechFilter2.frequency.setTargetAtTime(1880 + spin * 920, now, 0.04);
    }
  }

  public stopEngine() {
    this.running = false;
    try {
      this.oscMain?.stop();
      this.oscSub?.stop();
      this.oscHarm?.stop();
      this.oscHarm2?.stop();
      this.lfoChop?.stop();
      this.exhaustNoise?.stop();
      this.oscTurbo?.stop();
      this.turboAirSource?.stop();
      this.screechSource?.stop();
      this.screechLfo?.stop();
    } catch {
      // ignore already stopped
    }
    this.oscMain = null;
    this.oscSub = null;
    this.oscHarm = null;
    this.oscHarm2 = null;
    this.lfoChop = null;
    this.lfoChopGain = null;
    this.exhaustNoise = null;
    this.exhaustNoiseFilter = null;
    this.exhaustNoiseGain = null;
    this.engineShaper = null;
    this.oscTurbo = null;
    this.turboAirSource = null;
    this.turboAirFilter = null;
    this.turboAirGain = null;
    this.screechSource = null;
    this.screechFilter2 = null;
    this.screechLfo = null;
  }

  /**
   * Launch crowd cheering & racetrack ambience!
   * Call updateCrowdDistance(distanceMeters) during the run so the crowd fades away
   * smoothly as the cars rocket down the 402m strip.
   */
  public startCrowdAmbience() {
    this.unlock();
    this.stopCrowdAmbience();
    if (!this.ctx || !this.masterGain || !this.noiseBuffer) return;
    const now = this.ctx.currentTime;

    this.crowdSource = this.ctx.createBufferSource();
    this.crowdSource.buffer = this.noiseBuffer;
    this.crowdSource.loop = true;

    // 3 parallel vocal-formant filters (580 Hz, 1180 Hz, 2350 Hz) -> rich cheering crowd texture
    const f1 = this.ctx.createBiquadFilter();
    f1.type = 'bandpass';
    f1.frequency.value = 580;
    f1.Q.value = 2.1;

    const f2 = this.ctx.createBiquadFilter();
    f2.type = 'bandpass';
    f2.frequency.value = 1180;
    f2.Q.value = 2.6;

    const f3 = this.ctx.createBiquadFilter();
    f3.type = 'bandpass';
    f3.frequency.value = 2350;
    f3.Q.value = 3.2;

    this.crowdDistanceFilter = this.ctx.createBiquadFilter();
    this.crowdDistanceFilter.type = 'lowpass';
    this.crowdDistanceFilter.frequency.setValueAtTime(3400, now);

    this.crowdGain = this.ctx.createGain();
    this.crowdGain.gain.setValueAtTime(0.001, now);
    this.crowdGain.gain.linearRampToValueAtTime(0.18, now + 0.5);

    // Gentle organic cheering swell LFO
    this.crowdLfo = this.ctx.createOscillator();
    this.crowdLfo.type = 'sine';
    this.crowdLfo.frequency.value = 0.65;
    const lfoGain = this.ctx.createGain();
    lfoGain.gain.value = 0.045;
    this.crowdLfo.connect(lfoGain);
    lfoGain.connect(this.crowdGain.gain);

    this.crowdSource.connect(f1);
    this.crowdSource.connect(f2);
    this.crowdSource.connect(f3);
    f1.connect(this.crowdDistanceFilter);
    f2.connect(this.crowdDistanceFilter);
    f3.connect(this.crowdDistanceFilter);
    this.crowdDistanceFilter.connect(this.crowdGain);
    this.crowdGain.connect(this.masterGain);

    this.crowdSource.start(now);
    this.crowdLfo.start(now);
    this.crowdRunning = true;
  }

  /** Smoothly fades crowd cheering & rolls off high frequencies as cars leave the start line */
  public updateCrowdDistance(distanceMeters: number, isLaunchBurst = false) {
    if (!this.crowdRunning || !this.ctx || !this.crowdGain || !this.crowdDistanceFilter) return;
    const now = this.ctx.currentTime;
    const d = Math.max(0, distanceMeters);
    // Inverse-distance fadeout: loud near 0..25m, fades cleanly to ~0 by ~190m
    const atten = 1 / (1 + Math.pow(d / 34, 1.75));
    const baseLevel = isLaunchBurst ? 0.28 : 0.16;
    const targetGain = d > 220 ? 0.0005 : baseLevel * atten;
    const targetCutoff = Math.max(320, 3600 * Math.pow(atten, 0.7));
    this.crowdGain.gain.setTargetAtTime(targetGain, now, 0.09);
    this.crowdDistanceFilter.frequency.setTargetAtTime(targetCutoff, now, 0.1);
  }

  public stopCrowdAmbience() {
    this.crowdRunning = false;
    try {
      this.crowdSource?.stop();
      this.crowdLfo?.stop();
    } catch {
      // ignore
    }
    this.crowdSource = null;
    this.crowdLfo = null;
    this.crowdDistanceFilter = null;
    this.crowdGain = null;
  }

  /** Satisfying crisp tactile pop-click for Lahti map pins & main menu icons */
  public playUiClick(variant: 'pin' | 'button' = 'pin') {
    this.unlock();
    if (!this.ctx || !this.masterGain || this.muted) return;
    const now = this.ctx.currentTime;

    // Warm tactile pop oscillator
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'triangle';
    const startFreq = variant === 'pin' ? 680 : 520;
    const endFreq = variant === 'pin' ? 290 : 240;
    osc.frequency.setValueAtTime(startFreq, now);
    osc.frequency.exponentialRampToValueAtTime(endFreq, now + 0.045);

    gain.gain.setValueAtTime(0.22, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.055);
    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.06);

    // Crisp mechanical click transient
    if (this.noiseBuffer) {
      const src = this.ctx.createBufferSource();
      src.buffer = this.noiseBuffer;
      const filt = this.ctx.createBiquadFilter();
      filt.type = 'bandpass';
      filt.frequency.value = variant === 'pin' ? 2800 : 2100;
      filt.Q.value = 2.0;
      const nGain = this.ctx.createGain();
      nGain.gain.setValueAtTime(0.16, now);
      nGain.gain.exponentialRampToValueAtTime(0.001, now + 0.022);
      src.connect(filt);
      filt.connect(nGain);
      nGain.connect(this.masterGain);
      src.start(now);
      src.stop(now + 0.028);
    }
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

    // Turbo blow-off valve / compressor surge flutter ("STU-TU-TU-TU!")
    if (hasTurboBov && this.noiseBuffer) {
      const pulses = [0, 0.055, 0.115, 0.18];
      pulses.forEach((offset, idx) => {
        if (!this.ctx || !this.masterGain || !this.noiseBuffer) return;
        const t = now + offset;
        const src = this.ctx.createBufferSource();
        src.buffer = this.noiseBuffer;
        const filter = this.ctx.createBiquadFilter();
        filter.type = 'bandpass';
        filter.frequency.setValueAtTime(3400 - idx * 450, t);
        filter.frequency.exponentialRampToValueAtTime(1400 - idx * 180, t + 0.055);
        filter.Q.value = 5.2;

        const bovGain = this.ctx.createGain();
        bovGain.gain.setValueAtTime(0.22 * (1 - idx * 0.2), t);
        bovGain.gain.exponentialRampToValueAtTime(0.001, t + 0.06);

        src.connect(filter);
        filter.connect(bovGain);
        bovGain.connect(this.masterGain);
        src.start(t);
        src.stop(t + 0.065);
      });
    }
  }

  /** Sharp explosive tire blowout pop + flapping rubber rumble */
  public playTireBlowout() {
    this.unlock();
    if (!this.ctx || !this.masterGain || this.muted) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(260, now);
    osc.frequency.exponentialRampToValueAtTime(32, now + 0.16);
    g.gain.setValueAtTime(0.65, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.19);
    osc.connect(g);
    g.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.2);

    if (this.noiseBuffer) {
      const src = this.ctx.createBufferSource();
      src.buffer = this.noiseBuffer;
      const bp = this.ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(1200, now);
      bp.frequency.exponentialRampToValueAtTime(280, now + 0.25);
      bp.Q.value = 1.4;
      const ng = this.ctx.createGain();
      ng.gain.setValueAtTime(0.6, now);
      ng.gain.exponentialRampToValueAtTime(0.001, now + 0.28);
      src.connect(bp);
      bp.connect(ng);
      ng.connect(this.masterGain);
      src.start(now);
      src.stop(now + 0.3);
    }
  }

  /** Heavy metallic rear-axle / differential snap & clunk */
  public playDiffSnap() {
    this.unlock();
    if (!this.ctx || !this.masterGain || this.muted) return;
    const now = this.ctx.currentTime;
    [0, 0.08].forEach((offset, i) => {
      if (!this.ctx || !this.masterGain) return;
      const t = now + offset;
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'square';
      osc.frequency.setValueAtTime(i === 0 ? 190 : 110, t);
      osc.frequency.exponentialRampToValueAtTime(28, t + 0.22);
      g.gain.setValueAtTime(0.42, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.25);
      osc.connect(g);
      g.connect(this.masterGain);
      osc.start(t);
      osc.stop(t + 0.26);
    });
  }

  /** Heavy gear-stripping grind + metallic rattle */
  public playGearboxCrunch() {
    this.unlock();
    if (!this.ctx || !this.masterGain || this.muted) return;
    const now = this.ctx.currentTime;
    for (let i = 0; i < 4; i++) {
      const t = now + i * 0.07;
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(310 - i * 45, t);
      osc.frequency.exponentialRampToValueAtTime(65, t + 0.065);
      g.gain.setValueAtTime(0.28, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.07);
      osc.connect(g);
      g.connect(this.masterGain);
      osc.start(t);
      osc.stop(t + 0.075);
    }
  }

  /** High-voltage EV inverter arc zap / thermal pop */
  public playEvZap() {
    this.unlock();
    if (!this.ctx || !this.masterGain || this.muted) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(1450, now);
    osc.frequency.exponentialRampToValueAtTime(95, now + 0.28);
    g.gain.setValueAtTime(0.4, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.32);
    osc.connect(g);
    g.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.34);
  }

  /** Plays the right procedural failure audio for any MechanicalFailureType */
  public playFailureForType(type: string) {
    if (type === 'tires') this.playTireBlowout();
    else if (type === 'diff') this.playDiffSnap();
    else if (type === 'gearbox') this.playGearboxCrunch();
    else if (type === 'ev_inverter' || type === 'ev_battery' || type === 'ev_motor') this.playEvZap();
    else this.playFailureBang();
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
