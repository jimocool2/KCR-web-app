<script>
  import { STEP_MIN, MAX_EXT_MIN, formatDuration, formatClock, addMinutes } from '../lib/ticket.js';
  import { t } from '../lib/i18n.svelte.js';

  let { value = $bindable(0), end } = $props();
  const C = 150; // viewBox centre
  const R = 125; // ring radius
  let dial;
  let shown = $state(value); // what the knob and arc draw (minutes, unsnapped); value is the snapped result
  let dragging = $state(false);
  let inBand = false; // was the finger on the ring at the last move?
  let target = value; // where the knob is heading
  let settling = false; // easing towards target instead of following the finger 1:1
  let raf = 0;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');

  const frac = $derived(shown / MAX_EXT_MIN);
  const rad = $derived(frac * 2 * Math.PI);
  const knobX = $derived(C + R * Math.sin(rad));
  const knobY = $derived(C - R * Math.cos(rad));
  const newEnd = $derived(formatClock(addMinutes(end, value)));
  const label = $derived(`+${formatDuration(value)}`);

  const clamp = (v) => Math.min(MAX_EXT_MIN, Math.max(0, v));
  const snap = (v) => Math.round(v / STEP_MIN) * STEP_MIN;

  // frame-rate independent exponential ease (~70ms time constant): quick, no overshoot, interruptible
  function settle() {
    cancelAnimationFrame(raf);
    if (reduced.matches) { shown = target; settling = false; value = snap(shown); return; }
    settling = true;
    let last = performance.now();
    const step = (now) => {
      const k = 1 - Math.exp(-(now - last) / 70);
      last = now;
      shown += (target - shown) * k;
      if (Math.abs(target - shown) < 0.2) { shown = target; settling = false; }
      value = snap(shown);
      if (settling) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
  }
  $effect(() => () => cancelAnimationFrame(raf));

  function down(e) {
    e.currentTarget.setPointerCapture(e.pointerId);
    dragging = true;
    inBand = true;
    cancelAnimationFrame(raf);
    settling = false;
    target = shown;
  }

  function move(e) {
    if (!dragging) return;
    const r = dial.getBoundingClientRect();
    const dx = e.clientX - (r.left + r.width / 2);
    const dy = e.clientY - (r.top + r.height / 2);
    const ring = (R / 300) * r.width;
    // off the ring (middle with the text, or far outside): hold still, resync on return
    if (Math.abs(Math.hypot(dx, dy) - ring) > ring * 0.3) { inBand = false; return; }
    const abs = (((Math.atan2(dx, -dy) * 180) / Math.PI + 360) % 360 / 360) * MAX_EXT_MIN;
    // a jump of more than half the circle means the finger crossed 12 o'clock: stick to the end it came from
    let next = abs;
    if (abs - target > MAX_EXT_MIN / 2) next = 0;
    else if (target - abs > MAX_EXT_MIN / 2) next = MAX_EXT_MIN;
    const reentered = !inBand;
    inBand = true;
    const gap = Math.abs(next - shown);
    target = clamp(next);
    // follow 1:1 while in sync; ease the knob back to the finger after a desync or a big jump
    if (reentered || gap > STEP_MIN * 4 || settling) settle();
    else { shown = target; value = snap(shown); }
  }

  function up() {
    dragging = false;
    target = snap(target); // finish the glide, landing on a step
    settle();
  }

  function key(e) {
    const d = { ArrowUp: STEP_MIN, ArrowRight: STEP_MIN, ArrowDown: -STEP_MIN, ArrowLeft: -STEP_MIN, PageUp: 30, PageDown: -30 }[e.key];
    if (d !== undefined) target = clamp(value + d);
    else if (e.key === 'Home') target = 0;
    else if (e.key === 'End') target = MAX_EXT_MIN;
    else return;
    settle();
    e.preventDefault();
  }
</script>

<div class="dial" bind:this={dial}>
  <svg viewBox="0 0 300 300" aria-hidden="true">
    <circle cx={C} cy={C} r="96" fill="#f0f0f0" />
    <circle cx={C} cy={C} r={R} fill="none" stroke="var(--grey-2)" stroke-width="20" />
    <circle
      cx={C} cy={C} r={R} fill="none" stroke="var(--orange)" stroke-width="20"
      pathLength="100" stroke-dasharray="{frac * 100} 100" transform="rotate(-90 {C} {C})"
    />
  </svg>
  <!-- only the knob is draggable, so scrolling over the dial still scrolls the page -->
  <div
    class="knob"
    class:grab={dragging}
    role="slider"
    tabindex="0"
    aria-label={t('extendQ')}
    aria-valuemin="0"
    aria-valuemax={MAX_EXT_MIN}
    aria-valuenow={value}
    aria-valuetext={`${label}, ${t('to')} ${newEnd}`}
    style="left:{(knobX / 300) * 100}%; top:{(knobY / 300) * 100}%"
    onpointerdown={down}
    onpointermove={move}
    onpointerup={up}
    onpointercancel={up}
    onkeydown={key}
  ></div>
  <div class="label">
    <strong>{label}</strong>
    <span>{t('to')} {newEnd}</span>
  </div>
</div>

<style>
  .dial { position: relative; width: min(100%, 300px); aspect-ratio: 1; border-radius: 50%; user-select: none; }
  .knob { position: absolute; width: 14%; aspect-ratio: 1; transform: translate(-50%, -50%) scale(1); border-radius: 50%; background: var(--navy); box-shadow: 0 2px 6px #0003; touch-action: none; cursor: grab; transition: transform 0.15s cubic-bezier(0.2, 0, 0, 1), box-shadow 0.15s; }
  .knob.grab { transform: translate(-50%, -50%) scale(1.15); box-shadow: 0 4px 12px #0004; cursor: grabbing; }
  @media (prefers-reduced-motion: reduce) { .knob { transition: none; } }
  .knob::after { content: ''; position: absolute; inset: -12px; } /* bigger touch target */
  svg { width: 100%; height: 100%; display: block; }
  .label { position: absolute; inset: 0; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 6px; pointer-events: none; }
  strong { font-size: 2.1rem; font-weight: 800; line-height: 1; }
  span { font-size: 0.9rem; }
</style>
