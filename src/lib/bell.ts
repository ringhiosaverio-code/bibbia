/** Rintocco morbido alla fine di un silenzio: generato dal browser, nessun file da scaricare. */
let ctx: AudioContext | null = null;

/** Da chiamare dentro un tocco: senza, i telefoni non permettono di suonare più tardi. */
export function prepareBell() {
  const Ctx = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctx) return;
  ctx ??= new Ctx();
  void ctx.resume();
}

export function ringBell(volume = 0.16) {
  if (!ctx) return;
  const t = ctx.currentTime + 0.02;
  // parziali di una campana (non armonici) con decadimenti diversi
  for (const [ratio, gain, decay] of [
    [1, 1, 3.8],
    [2.01, 0.45, 2.6],
    [2.76, 0.28, 1.7],
    [5.4, 0.1, 0.9],
  ] as const) {
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.frequency.value = 392 * ratio;
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(volume * gain, t + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, t + decay);
    o.connect(g).connect(ctx.destination);
    o.start(t);
    o.stop(t + decay + 0.1);
  }
}
