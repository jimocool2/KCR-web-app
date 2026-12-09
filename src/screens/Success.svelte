<script>
  import { t } from '../lib/i18n.svelte.js';
  import { navigate } from '../lib/router.svelte.js';
  import { effectiveEnd, formatClock, ticketParams } from '../lib/ticket.js';

  let { ticket } = $props();
</script>

<main class="screen">
  {#if !ticket}
    <div class="body">
      <p class="msg">{t('invalidTicket')}</p>
      <button class="btn-secondary" onclick={() => navigate('/')}>{t('scanNew')}</button>
    </div>
  {:else}
    <div class="body">
      <svg class="check" viewBox="0 0 120 120" aria-hidden="true">
        <circle cx="60" cy="60" r="60" fill="var(--orange)" />
        <path d="M34 62l18 18 36-40" fill="none" stroke="var(--black)" stroke-width="12" stroke-linecap="round" stroke-linejoin="round" />
      </svg>
      <h1>{t('successTitle')}</h1>
      <p class="msg">{t('successBody', formatClock(effectiveEnd(ticket)))}</p>
      <button class="btn-primary" onclick={() => navigate('/meter', ticketParams(ticket))}>{t('backToMeter')}</button>
    </div>
  {/if}
</main>

<style>
  .screen { max-width: 420px; margin: 0 auto; width: 100%; display: flex; flex-direction: column; flex: 1; }
  .body { flex: 1; display: flex; flex-direction: column; justify-content: center; gap: 20px; padding: 24px; text-align: center; }
  .check { width: 160px; height: 160px; align-self: center; }
  h1 { margin: 0; font-size: 1.7rem; font-weight: 800; color: var(--navy); }
  .msg { margin: 0; font-size: 1.1rem; color: var(--black); }
</style>
