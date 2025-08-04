class AudioLevelProcessor extends AudioWorkletProcessor {
  constructor({ processorOptions: o = {} } = {}) {
    super();
    this.fftSize       = o.fftSize       || 256;
    this._delta        = o.delta         || 0.002;
    this._postInterval = o.postInterval  || 50;
    this._nextPost     = 0;
    this._lastRms      = 0;

    this._buf   = new Float32Array(this.fftSize);
    this._write = 0;

    this.port.onmessage = e => {
      if (e.data && e.data.cmd === "calibrate")
        this._lastRms = 0;
    };
  }

  process(inputs) {
    const ch0 = inputs[0]?.[0];
    if (!ch0) return true;

    for (let i = 0; i < ch0.length; ++i) {
      this._buf[this._write++] = ch0[i];
      if (this._write === this.fftSize) {
        let sum = 0;
        for (const v of this._buf) sum += v * v;
        const rms = Math.sqrt(sum / this.fftSize);

        const now = currentTime * 1000;
        if (now >= this._nextPost &&
            Math.abs(rms - this._lastRms) > this._delta)
        {
          this.port.postMessage({ rms });
          this._lastRms  = rms;
          this._nextPost = now + this._postInterval;
        }
        this._write = 0;
      }
    }
    return true;
  }
}

registerProcessor("audio-level-processor", AudioLevelProcessor);