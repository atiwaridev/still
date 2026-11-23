/**
 * STILL — Web Audio API Procedural Sound Engine
 * Generates continuous, seamless, pristine ambient soundscapes without external audio files.
 * Zero bandwidth, zero copyright, zero looping glitches.
 */

class SoundEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private soundNodes: Map<
    string,
    {
      gainNode: GainNode;
      stop: () => void;
    }
  > = new Map();

  private getContext(): AudioContext {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
    if (!this.masterGain) {
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.setValueAtTime(0.7, this.ctx.currentTime);
      this.masterGain.connect(this.ctx.destination);
    }
    return this.ctx;
  }

  public setMasterVolume(vol: number): void {
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(Math.max(0, Math.min(1, vol)), this.ctx.currentTime, 0.05);
    }
  }

  public setSoundVolume(soundId: string, volume: number): void {
    const active = this.soundNodes.get(soundId);
    if (active && this.ctx) {
      active.gainNode.gain.setTargetAtTime(Math.max(0, Math.min(1, volume)), this.ctx.currentTime, 0.05);
    }
  }

  public isPlaying(soundId: string): boolean {
    return this.soundNodes.has(soundId);
  }

  public stopSound(soundId: string): void {
    const active = this.soundNodes.get(soundId);
    if (active && this.ctx) {
      // Smooth fade out to avoid clicks
      active.gainNode.gain.setTargetAtTime(0.001, this.ctx.currentTime, 0.1);
      setTimeout(() => {
        active.stop();
        this.soundNodes.delete(soundId);
      }, 150);
    }
  }

  public stopAll(): void {
    for (const [id] of this.soundNodes) {
      this.stopSound(id);
    }
  }

  public startSound(soundId: string, initialVolume = 0.5): void {
    if (this.soundNodes.has(soundId)) {
      this.setSoundVolume(soundId, initialVolume);
      return;
    }

    const ctx = this.getContext();
    const soundGain = ctx.createGain();
    soundGain.gain.setValueAtTime(0.001, ctx.currentTime);
    soundGain.gain.setTargetAtTime(initialVolume, ctx.currentTime, 0.2);
    soundGain.connect(this.masterGain!);

    let stopFn: () => void = () => {};

    switch (soundId) {
      case 'rain':
        stopFn = this.createRain(ctx, soundGain);
        break;
      case 'ocean':
        stopFn = this.createOcean(ctx, soundGain);
        break;
      case 'white-noise':
        stopFn = this.createWhiteNoise(ctx, soundGain);
        break;
      case 'pink-noise':
        stopFn = this.createPinkNoise(ctx, soundGain);
        break;
      case 'brown-noise':
        stopFn = this.createBrownNoise(ctx, soundGain);
        break;
      case 'wind':
        stopFn = this.createWind(ctx, soundGain);
        break;
      case 'fireplace':
        stopFn = this.createFireplace(ctx, soundGain);
        break;
      case 'forest':
        stopFn = this.createForest(ctx, soundGain);
        break;
      default:
        stopFn = this.createBrownNoise(ctx, soundGain);
    }

    this.soundNodes.set(soundId, { gainNode: soundGain, stop: stopFn });
  }

  // --- Procedural Generators ---

  private createWhiteNoiseBuffer(ctx: AudioContext, seconds = 4): AudioBuffer {
    const bufferSize = ctx.sampleRate * seconds;
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    return buffer;
  }

  private createPinkNoiseBuffer(ctx: AudioContext, seconds = 4): AudioBuffer {
    const bufferSize = ctx.sampleRate * seconds;
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;

    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;
      b0 = 0.99886 * b0 + white * 0.0555179;
      b1 = 0.99332 * b1 + white * 0.0750759;
      b2 = 0.96900 * b2 + white * 0.1538520;
      b3 = 0.86650 * b3 + white * 0.3104856;
      b4 = 0.55000 * b4 + white * 0.5329522;
      b5 = -0.7616 * b5 - white * 0.0168980;
      data[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.11;
      b6 = white * 0.115926;
    }
    return buffer;
  }

  private createBrownNoiseBuffer(ctx: AudioContext, seconds = 4): AudioBuffer {
    const bufferSize = ctx.sampleRate * seconds;
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    let lastOut = 0.0;

    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;
      data[i] = (lastOut + 0.02 * white) / 1.02;
      lastOut = data[i];
      data[i] *= 3.5; // Gain boost
    }
    return buffer;
  }

  private createWhiteNoise(ctx: AudioContext, output: AudioNode): () => void {
    const src = ctx.createBufferSource();
    src.buffer = this.createWhiteNoiseBuffer(ctx);
    src.loop = true;

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 8000;

    src.connect(filter);
    filter.connect(output);
    src.start();

    return () => {
      try {
        src.stop();
        src.disconnect();
      } catch {
        // Ignore
      }
    };
  }

  private createPinkNoise(ctx: AudioContext, output: AudioNode): () => void {
    const src = ctx.createBufferSource();
    src.buffer = this.createPinkNoiseBuffer(ctx);
    src.loop = true;

    src.connect(output);
    src.start();

    return () => {
      try {
        src.stop();
        src.disconnect();
      } catch {
        // Ignore
      }
    };
  }

  private createBrownNoise(ctx: AudioContext, output: AudioNode): () => void {
    const src = ctx.createBufferSource();
    src.buffer = this.createBrownNoiseBuffer(ctx);
    src.loop = true;

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 1000;

    src.connect(filter);
    filter.connect(output);
    src.start();

    return () => {
      try {
        src.stop();
        src.disconnect();
      } catch {
        // Ignore
      }
    };
  }

  private createRain(ctx: AudioContext, output: AudioNode): () => void {
    const src = ctx.createBufferSource();
    src.buffer = this.createPinkNoiseBuffer(ctx, 5);
    src.loop = true;

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 1200;

    const highpass = ctx.createBiquadFilter();
    highpass.type = 'highpass';
    highpass.frequency.value = 250;

    src.connect(highpass);
    highpass.connect(filter);
    filter.connect(output);
    src.start();

    return () => {
      try {
        src.stop();
        src.disconnect();
      } catch {
        // Ignore
      }
    };
  }

  private createOcean(ctx: AudioContext, output: AudioNode): () => void {
    const src = ctx.createBufferSource();
    src.buffer = this.createPinkNoiseBuffer(ctx, 6);
    src.loop = true;

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 350;
    filter.Q.value = 2;

    // LFO to simulate rolling ocean swell
    const lfo = ctx.createOscillator();
    lfo.type = 'sine';
    lfo.frequency.value = 0.12; // 8-second wave cycle

    const lfoGain = ctx.createGain();
    lfoGain.gain.value = 280;

    lfo.connect(lfoGain);
    lfoGain.connect(filter.frequency);

    src.connect(filter);
    filter.connect(output);

    src.start();
    lfo.start();

    return () => {
      try {
        src.stop();
        lfo.stop();
        src.disconnect();
        lfo.disconnect();
      } catch {
        // Ignore
      }
    };
  }

  private createWind(ctx: AudioContext, output: AudioNode): () => void {
    const src = ctx.createBufferSource();
    src.buffer = this.createPinkNoiseBuffer(ctx, 5);
    src.loop = true;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 400;
    filter.Q.value = 3.5;

    // LFO for swirling wind gusts
    const lfo = ctx.createOscillator();
    lfo.type = 'sine';
    lfo.frequency.value = 0.18;

    const lfoGain = ctx.createGain();
    lfoGain.gain.value = 250;

    lfo.connect(lfoGain);
    lfoGain.connect(filter.frequency);

    src.connect(filter);
    filter.connect(output);

    src.start();
    lfo.start();

    return () => {
      try {
        src.stop();
        lfo.stop();
        src.disconnect();
      } catch {
        // Ignore
      }
    };
  }

  private createFireplace(ctx: AudioContext, output: AudioNode): () => void {
    // Low rumble
    const rumble = ctx.createBufferSource();
    rumble.buffer = this.createBrownNoiseBuffer(ctx, 4);
    rumble.loop = true;

    const lowpass = ctx.createBiquadFilter();
    lowpass.type = 'lowpass';
    lowpass.frequency.value = 350;

    const rumbleGain = ctx.createGain();
    rumbleGain.gain.value = 0.6;

    rumble.connect(lowpass);
    lowpass.connect(rumbleGain);
    rumbleGain.connect(output);
    rumble.start();

    // Crackle generator via periodic impulse bursts
    let crackleTimer: NodeJS.Timeout | null = null;
    const scheduleCrackles = () => {
      if (!this.soundNodes.has('fireplace')) return;
      const count = Math.floor(Math.random() * 4) + 1;
      for (let i = 0; i < count; i++) {
        const osc = ctx.createOscillator();
        const popGain = ctx.createGain();
        osc.type = 'square';
        osc.frequency.value = Math.random() * 1200 + 400;
        popGain.gain.setValueAtTime(0.08, ctx.currentTime);
        popGain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.04);

        osc.connect(popGain);
        popGain.connect(output);
        osc.start();
        osc.stop(ctx.currentTime + 0.05);
      }
      crackleTimer = setTimeout(scheduleCrackles, Math.random() * 800 + 200);
    };

    scheduleCrackles();

    return () => {
      try {
        rumble.stop();
        rumble.disconnect();
        if (crackleTimer) clearTimeout(crackleTimer);
      } catch {
        // Ignore
      }
    };
  }

  private createForest(ctx: AudioContext, output: AudioNode): () => void {
    // Soft wind in trees base
    const windStop = this.createWind(ctx, output);

    // Procedural gentle bird chirps
    let birdTimer: NodeJS.Timeout | null = null;
    const scheduleBird = () => {
      if (!this.soundNodes.has('forest')) return;

      const chirps = Math.floor(Math.random() * 3) + 2;
      let startOffset = 0;
      const baseFreq = Math.random() * 1000 + 2400;

      for (let i = 0; i < chirps; i++) {
        const osc = ctx.createOscillator();
        const chirpGain = ctx.createGain();
        osc.type = 'sine';

        const now = ctx.currentTime + startOffset;
        osc.frequency.setValueAtTime(baseFreq, now);
        osc.frequency.exponentialRampToValueAtTime(baseFreq + 600, now + 0.04);
        osc.frequency.exponentialRampToValueAtTime(baseFreq - 200, now + 0.09);

        chirpGain.gain.setValueAtTime(0.001, now);
        chirpGain.gain.linearRampToValueAtTime(0.06, now + 0.02);
        chirpGain.gain.exponentialRampToValueAtTime(0.001, now + 0.1);

        osc.connect(chirpGain);
        chirpGain.connect(output);

        osc.start(now);
        osc.stop(now + 0.11);
        startOffset += 0.14;
      }

      birdTimer = setTimeout(scheduleBird, Math.random() * 4000 + 2000);
    };

    birdTimer = setTimeout(scheduleBird, 1500);

    return () => {
      windStop();
      if (birdTimer) clearTimeout(birdTimer);
    };
  }

  /**
   * Play completion Zen singing bowl chime
   */
  public playZenChime(): void {
    try {
      const ctx = this.getContext();
      const frequencies = [528, 1056, 1584]; // Harmonic sacred 528Hz Solfeggio frequency
      const now = ctx.currentTime;

      frequencies.forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();

        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now);

        const initialGain = 0.25 / (idx + 1);
        gain.gain.setValueAtTime(initialGain, now);
        // Exponential decay over 4 seconds
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 4.5);

        osc.connect(gain);
        gain.connect(this.masterGain || ctx.destination);

        osc.start(now);
        osc.stop(now + 4.6);
      });
    } catch (e) {
      console.warn('Could not play chime:', e);
    }
  }
}

export const SoundEngineInstance = new SoundEngine();
