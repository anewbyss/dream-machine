// Room grains: granular resynthesis of the microphone for Dream Machine.
// Keeps the last 10 seconds of room sound in a ring buffer and replays it as many short,
// overlapping "grains" that can be slowed, pitched, reversed, frozen or pulsed.
class RoomGrains extends AudioWorkletProcessor {
  constructor() {
    super();
    this.sr = sampleRate;
    this.N = Math.floor(this.sr * 10);
    this.buf = new Float32Array(this.N);
    this.w = 0;          // write head
    this.cnt = 0;        // samples since last grain
    this.grains = [];
    this.ph = 0;         // pulse phase
    this.fz = 0;         // write head position when frozen
    this.p = { rates: [0.5], size: 0.3, density: 0, jitter: 0.3, delay: 0.15, reverse: 0, freeze: false, pulse: 0, spread: 0.8 };
    this.port.onmessage = (e) => {
      const d = e.data || {};
      if (d.p) Object.assign(this.p, d.p);
      if (d.freezeNow) { this.fz = this.w; this.p.freeze = true; }
      if (d.unfreeze) this.p.freeze = false;
    };
  }

  spawn() {
    const p = this.p, sr = this.sr, N = this.N;
    const len = Math.max(64, Math.floor(p.size * sr * (0.75 + Math.random() * 0.5)));
    const rate = p.rates[Math.floor(Math.random() * p.rates.length)] || 1;
    const rev = Math.random() < p.reverse;
    const head = p.freeze ? this.fz : this.w;
    let pos;
    if (p.freeze) {
      pos = head - (64 + len * rate + Math.random() * Math.min(N * 0.5, sr * 1.5));
    } else if (rev) {
      pos = head - (64 + p.delay * sr + Math.random() * p.jitter * sr);
    } else {
      // start far enough back that a fast grain never overtakes the write head
      pos = head - (64 + len * rate + p.delay * sr + Math.random() * p.jitter * sr);
    }
    pos = ((pos % N) + N) % N;
    if (this.grains.length < 64) {
      this.grains.push({ pos, rate: rev ? -rate : rate, len, age: 0, pan: 0.5 + (Math.random() - 0.5) * p.spread });
    }
  }

  process(inputs, outputs) {
    const inp = inputs[0] && inputs[0][0];
    const out = outputs[0], L = out[0], R = out[1] || out[0], n = L.length;
    const p = this.p, N = this.N, b = this.buf;

    if (!p.freeze) {
      for (let i = 0; i < n; i++) { b[this.w] = inp ? inp[i] : 0; this.w = (this.w + 1) % N; }
    }
    L.fill(0); if (R !== L) R.fill(0);

    if (p.density > 0) {
      this.cnt += n;
      const per = this.sr / p.density;
      while (this.cnt >= per) { this.cnt -= per; this.spawn(); }
    }

    const norm = 1 / Math.sqrt(Math.max(1, p.density * p.size));
    for (let k = this.grains.length - 1; k >= 0; k--) {
      const g = this.grains[k];
      const m = Math.min(n, g.len - g.age);
      const lg = Math.cos(g.pan * Math.PI / 2) * norm, rg = Math.sin(g.pan * Math.PI / 2) * norm;
      for (let i = 0; i < m; i++) {
        const x = (g.age + i) / g.len, win = 0.5 - 0.5 * Math.cos(2 * Math.PI * x);
        let ip = Math.floor(g.pos); const fr = g.pos - ip; ip = ((ip % N) + N) % N;
        const s = (b[ip] + (b[(ip + 1) % N] - b[ip]) * fr) * win;
        L[i] += s * lg; if (R !== L) R[i] += s * rg;
        g.pos += g.rate; if (g.pos >= N) g.pos -= N; else if (g.pos < 0) g.pos += N;
      }
      g.age += m;
      if (g.age >= g.len) this.grains.splice(k, 1);
    }

    if (p.pulse > 0) {
      for (let i = 0; i < n; i++) {
        this.ph += p.pulse / this.sr; if (this.ph >= 1) this.ph -= 1;
        const gt = Math.pow(Math.sin(Math.PI * this.ph), 4);
        L[i] *= gt; if (R !== L) R[i] *= gt;
      }
    }
    return true;
  }
}
registerProcessor('room-grains', RoomGrains);
