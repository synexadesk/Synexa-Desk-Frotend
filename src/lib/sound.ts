// Short alert sounds made in the browser (no sound files needed)

function beep(ctx: AudioContext, frequency: number, start: number, length: number, volume = 0.2) {
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.frequency.value = frequency;
  gain.gain.setValueAtTime(volume, ctx.currentTime + start);
  gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + start + length);
  osc.connect(gain).connect(ctx.destination);
  osc.start(ctx.currentTime + start);
  osc.stop(ctx.currentTime + start + length);
}

/** Profile → Notifications → Audio alerts: the sound the person picked */
export function playTone(tone: "ding" | "bell" | "none") {
  if (tone === "none") return;
  beep(new AudioContext(), tone === "ding" ? 880 : 520, 0, 0.6);
}

/** Settings → Account settings → "Audio alert for urgent tickets": three quick high beeps, easy to tell apart */
export function playUrgentAlert() {
  const ctx = new AudioContext();
  [0, 0.22, 0.44].forEach((start) => beep(ctx, 1320, start, 0.18, 0.25));
}
