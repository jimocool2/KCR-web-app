<script>
  import { onDestroy } from 'svelte';
  import { t } from '../lib/i18n.svelte.js';
  import { navigate } from '../lib/router.svelte.js';
  import {
    MAX_EXT_MIN, priceCents, formatPrice, formatDuration, formatClock,
    addMinutes, effectiveEnd, addExtension, isExpired, ticketParams,
  } from '../lib/ticket.js';

  let { ticket, minutes } = $props();

  const valid = $derived(!!ticket && minutes > 0 && minutes <= MAX_EXT_MIN);
  const price = $derived(priceCents(minutes));
  const newEnd = $derived(valid ? formatClock(addMinutes(effectiveEnd(ticket), minutes)) : '');

  // Card data lives only in this component state: it is never sent or stored anywhere (demo).
  let holder = $state('');
  let number = $state('');
  let expiry = $state('');
  let cvc = $state('');
  let error = $state('');
  let processing = $state(false);
  let expired = $state(false);
  let timer;

  onDestroy(() => clearTimeout(timer));

  const fmtNumber = (v) => v.replace(/\D/g, '').slice(0, 19).replace(/(\d{4})(?=\d)/g, '$1 ');
  const fmtExpiry = (v) => {
    const d = v.replace(/\D/g, '').slice(0, 4);
    return d.length > 2 ? `${d.slice(0, 2)}/${d.slice(2)}` : d;
  };
  const fmtCvc = (v) => v.replace(/\D/g, '').slice(0, 4);

  // Light demo validation only.
  const cardOk = () =>
    holder.trim() !== '' &&
    /^\d{13,19}$/.test(number.replace(/\s/g, '')) &&
    /^(0[1-9]|1[0-2])\/\d{2}$/.test(expiry) &&
    /^\d{3,4}$/.test(cvc);

  function pay(e) {
    e.preventDefault();
    if (!cardOk()) {
      error = t('cardInvalid');
      return;
    }
    error = '';
    processing = true;
    timer = setTimeout(() => {
      // Re-check: the ticket may have expired while the user was typing.
      if (isExpired(effectiveEnd(ticket), new Date())) {
        processing = false;
        expired = true;
        return;
      }
      addExtension(ticket, minutes);
      navigate('/success', ticketParams(ticket));
    }, 1200);
  }
</script>

<main class="screen">
  {#if !valid}
    <header class="head"><h1>{t('invalidTicket')}</h1></header>
    <div class="body">
      <button class="btn-secondary" onclick={() => navigate('/')}>{t('scanNew')}</button>
    </div>
  {:else}
    <header class="head">
      <h1>{t('checkoutTitle')}</h1>
    </header>


    <section class="summary" aria-label={t('checkoutTitle')}>
      <div class="row"><span>{t('extension')}</span><strong>+{formatDuration(minutes)}</strong></div>
      <div class="row"><span>{t('newEnd')}</span><strong>{newEnd}</strong></div>
      <div class="row total"><span>{t('total')}</span><strong>{formatPrice(price)}</strong></div>
    </section>

    {#if expired}
      <div class="body">
        <p class="error" role="alert">{t('expiredDuringCheckout')}</p>
        <button class="btn-secondary" onclick={() => navigate('/')}>{t('scanNew')}</button>
      </div>
    {:else}
      <form class="body" onsubmit={pay} novalidate>
        <label>
          {t('cardHolder')}
          <input type="text" autocomplete="cc-name" bind:value={holder} />
        </label>
        <label>
          {t('cardNumber')}
          <input
            type="text"
            inputmode="numeric"
            autocomplete="cc-number"
            placeholder="4242 4242 4242 4242"
            value={number}
            oninput={(e) => (number = fmtNumber(e.currentTarget.value))}
          />
        </label>
        <div class="pair">
          <label>
            {t('expiry')}
            <input
              type="text"
              inputmode="numeric"
              autocomplete="cc-exp"
              placeholder="MM/YY"
              value={expiry}
              oninput={(e) => (expiry = fmtExpiry(e.currentTarget.value))}
            />
          </label>
          <label>
            {t('cvc')}
            <input
              type="text"
              inputmode="numeric"
              autocomplete="cc-csc"
              value={cvc}
              oninput={(e) => (cvc = fmtCvc(e.currentTarget.value))}
            />
          </label>
        </div>

        {#if error}<p class="error" role="alert">{error}</p>{/if}

        <button class="btn-primary" type="submit" disabled={processing}>
          {processing ? t('processing') : t('payNow', formatPrice(price))}
        </button>
        <button class="btn-secondary" type="button" onclick={() => history.back()}>{t('cancel')}</button>
      </form>
    {/if}
  {/if}
</main>

<style>
  .screen { max-width: 420px; margin: 0 auto; width: 100%; display: flex; flex-direction: column; flex: 1; }
  .head { background: var(--navy); color: var(--white); padding: 24px 20px; border-radius: 0 0 var(--radius) var(--radius); }
  h1 { margin: 0; font-size: 1.4rem; text-align: center; }
  .summary { margin: 16px 20px 0; padding: 4px 16px; border-radius: 18px; background: var(--grey); }
  .row { display: flex; justify-content: space-between; padding: 10px 0; font-size: 1rem; }
  .row + .row { border-top: 1px solid var(--grey-2); }
  .row.total { border-top-color: var(--orange); border-top-width: 2px; }
  .total { font-size: 1.15rem; }
  .body { display: flex; flex-direction: column; gap: 14px; padding: 20px; }
  label { display: flex; flex-direction: column; gap: 6px; font-weight: 700; font-size: 0.95rem; flex: 1; min-width: 0; }
  input { font: inherit; font-size: 1.1rem; padding: 14px; border: 2px solid var(--grey-2); border-radius: 14px; color: var(--black); width: 100%; }
  input:focus-visible { outline: 3px solid var(--orange); outline-offset: 1px; border-color: var(--navy); }
  .pair { display: flex; gap: 12px; }
  .error { margin: 0; color: #b00020; font-weight: 700; text-align: center; }
</style>
