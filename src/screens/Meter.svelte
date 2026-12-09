<script>
  import { clock } from '../lib/clock.svelte.js';
  import { navigate } from '../lib/router.svelte.js';
  import { t } from '../lib/i18n.svelte.js';
  import LangToggle from '../lib/LangToggle.svelte';
  import Dial from './Dial.svelte';
  import {
    DEFAULT_EXT_MIN, effectiveEnd, ticketParams, priceCents, formatPrice, formatDuration,
    formatClock, minutesLeft, minutesAgo, isExpired, progress,
  } from '../lib/ticket.js';

  let { ticket } = $props();

  // localStorage only changes on other routes, so reading it once per ticket is enough
  const end = $derived(ticket ? effectiveEnd(ticket) : null);
  const expired = $derived(end && isExpired(end, clock.now));
  let minutes = $state(DEFAULT_EXT_MIN);

  const scanNew = () => navigate('/');
  const pay = () => navigate('/checkout', { ...ticketParams(ticket), ext: minutes });
</script>

{#if !ticket}
  <main class="invalid">
    <p>{t('invalidTicket')}</p>
    <button class="btn-secondary" onclick={scanNew}>{t('scanNew')}</button>
  </main>
{:else}
  <main>
    <header>
      <div class="top">
        <h1>{t('title')}</h1>
        <LangToggle />
      </div>
      {#if expired}
        <p class="expired">{t('expiredAgo', formatDuration(minutesAgo(end, clock.now)))}</p>
      {:else}
        <p class="label">{t('remaining')}</p>
        <p class="big">{formatDuration(minutesLeft(end, clock.now))}</p>
      {/if}
      <div class="bar"><div style="width:{progress(ticket.start, end, clock.now) * 100}%"></div></div>
      <div class="times">
        <span>{t('from')} <b>{formatClock(ticket.start)}</b></span>
        <span>{t('to')} <b>{formatClock(end)}</b></span>
      </div>
    </header>

    <section>
      {#if expired}
        <button class="btn-primary" onclick={scanNew}>{t('scanNew')}</button>
      {:else}
        <h2>{t('extendQ')}</h2>
        <Dial bind:value={minutes} {end} />
        <button class="btn-primary" disabled={minutes === 0} onclick={pay}>
          {t('pay', formatPrice(priceCents(minutes)))}
        </button>
      {/if}
    </section>
  </main>
{/if}

<style>
  main { flex: 1; display: flex; flex-direction: column; }
  .invalid { justify-content: center; gap: 16px; padding: 24px; text-align: center; }
  header { background: var(--navy); color: var(--white); padding: 20px 24px 22px; border-radius: 0 0 var(--radius) var(--radius); text-align: center; }
  .top { display: flex; justify-content: space-between; align-items: center; }
  h1 { margin: 0; font-size: 1.15rem; font-weight: 800; }
  .label { margin: 18px 0 0; font-size: 1.05rem; }
  .big { margin: 6px 0 18px; color: var(--orange); font-size: 3rem; font-weight: 800; line-height: 1.1; }
  .expired { margin: 22px 0 22px; color: var(--orange); font-size: 1.6rem; font-weight: 800; line-height: 1.2; }
  .bar { height: 12px; border-radius: 6px; background: var(--navy-2); overflow: hidden; }
  .bar div { height: 100%; background: var(--orange); border-radius: 6px; }
  .times { display: flex; justify-content: space-between; margin-top: 14px; }
  .times b { font-size: 1.15rem; }
  section { flex: 1; display: flex; flex-direction: column; align-items: center; justify-content: space-between; gap: 16px; padding: 22px 24px 28px; }
  h2 { margin: 0; font-size: 1.2rem; font-weight: 800; }
</style>
