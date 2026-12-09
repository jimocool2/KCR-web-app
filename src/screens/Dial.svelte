<script>
  import { STEP_MIN, MAX_EXT_MIN, formatDuration, formatClock, addMinutes } from '../lib/ticket.js';
  import { t } from '../lib/i18n.svelte.js';

  let { value = $bindable(0), end } = $props();

  const C = 150; // viewBox centre
  const R = 125; // ring radius
  const frac = $derived(value / MAX_EXT_MIN);
  const rad = $derived(frac * 2 * Math.PI);
  const knobX = $derived(C + R * Math.sin(rad));
  const knobY = $derived(C - R * Math.cos(rad));
  const newEnd = $derived(formatClock(addMinutes(end, value)));
  const label = $derived(`+${formatDuration(value)}`);

  const clamp = (v) => Math.min(MAX_EXT_MIN, Math.max(0, v));

  function setFromPointer(e, dragging) {
    const r = e.currentTarget.getBoundingClientRect();
    const dx = e.clientX - (r.left + r.width / 2);
    const dy = e.clientY - (r.top + r.height / 2);
    const deg = ((Math.atan2(dx, -dy) * 180) / Math.PI + 360) % 360; // 0 = 12 o'clock, clockwise
    const next = Math.round(((deg / 360) * MAX_EXT_MIN) / STEP_MIN) * STEP_MIN;
    // a jump of more than half the circle means the pointer crossed 12 o'clock: stick to the end it came from
    if (!dragging) value = clamp(next);
    else if (next - value > MAX_EXT_MIN / 2) value = 0;
    else if (value - next > MAX_EXT_MIN / 2) value = MAX_EXT_MIN;
    else value = clamp(next);
  }

  function down(e) {
    e.currentTarget.setPointerCapture(e.pointerId);
    setFromPointer(e, false);
  }
  const move = (e) => e.currentTarget.hasPointerCapture(e.pointerId) && setFromPointer(e, true);

  function key(e) {
    const d = { ArrowUp: STEP_MIN, ArrowRight: STEP_MIN, ArrowDown: -STEP_MIN, ArrowLeft: -STEP_MIN, PageUp: 30, PageDown: -30 }[e.key];
    if (d !== undefined) value = clamp(value + d);
    else if (e.key === 'Home') value = 0;
    else if (e.key === 'End') value = MAX_EXT_MIN;
    else return;
    e.preventDefault();
  }
</script>

<div
  class="dial"
  role="slider"
  tabindex="0"
  aria-label={t('extendQ')}
  aria-valuemin="0"
  aria-valuemax={MAX_EXT_MIN}
  aria-valuenow={value}
  aria-valuetext={`${label}, ${t('to')} ${newEnd}`}
  onpointerdown={down}
  onpointermove={move}
  onkeydown={key}
>
  <svg viewBox="0 0 300 300" aria-hidden="true">
    <circle cx={C} cy={C} r="96" fill="#f0f0f0" />
    <circle cx={C} cy={C} r={R} fill="none" stroke="var(--grey-2)" stroke-width="20" />
    <circle
      cx={C} cy={C} r={R} fill="none" stroke="var(--orange)" stroke-width="20"
      pathLength="100" stroke-dasharray="{frac * 100} 100" transform="rotate(-90 {C} {C})"
    />
    <circle cx={knobX} cy={knobY} r="21" fill="var(--navy)" />
  </svg>
  <div class="label">
    <strong>{label}</strong>
    <span>{t('to')} {newEnd}</span>
  </div>
</div>

<style>
  .dial { position: relative; width: min(100%, 300px); aspect-ratio: 1; border-radius: 50%; touch-action: none; user-select: none; cursor: pointer; }
  svg { width: 100%; height: 100%; display: block; }
  .label { position: absolute; inset: 0; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 6px; pointer-events: none; }
  strong { font-size: 2.1rem; font-weight: 800; line-height: 1; }
  span { font-size: 0.9rem; }
</style>
