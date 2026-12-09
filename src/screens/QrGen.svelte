<script>
  import QRCode from 'qrcode';
  import { navigate, appUrl } from '../lib/router.svelte.js';
  import { t } from '../lib/i18n.svelte.js';

  // local time as the value a datetime-local input expects: YYYY-MM-DDTHH:mm
  const toLocalInput = (d) => {
    const p = (n) => String(n).padStart(2, '0');
    return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}T${p(d.getHours())}:${p(d.getMinutes())}`;
  };

  const QR_OPTS = { width: 280, margin: 1 };

  // live code: every scan starts a fresh ticket from "now"
  const liveUrl = appUrl('/meter', { start: 'now', end: 'now+30m' });

  let startInput = $state(toLocalInput(new Date()));
  let endInput = $state(toLocalInput(new Date(Date.now() + 2 * 3600 * 1000)));

  const startDate = $derived(new Date(startInput));
  const endDate = $derived(new Date(endInput));
  const fixedOk = $derived(!isNaN(startDate) && !isNaN(endDate) && endDate > startDate);
  const fixedUrl = $derived(
    fixedOk
      ? appUrl('/meter', { start: startDate.toISOString(), end: endDate.toISOString() })
      : ''
  );

  let liveSrc = $state('');
  let fixedSrc = $state('');

  $effect(() => {
    let stale = false;
    QRCode.toDataURL(liveUrl, QR_OPTS).then((u) => !stale && (liveSrc = u)).catch(() => {});
    return () => (stale = true);
  });

  $effect(() => {
    const text = fixedUrl;
    let stale = false;
    if (!text) {
      fixedSrc = '';
      return;
    }
    QRCode.toDataURL(text, QR_OPTS).then((u) => !stale && (fixedSrc = u)).catch(() => {});
    return () => (stale = true);
  });
</script>

<header class="top">
  <button class="back" onclick={() => navigate('/')}>← {t('back')}</button>
  <h1>{t('genTitle')}</h1>
</header>

<main class="page">
  <section class="card">
    <h2>{t('genLive')}</h2>
    <p class="hint">{t('genLiveHint')}</p>
    {#if liveSrc}
      <img class="qr" src={liveSrc} alt={t('genLive')} width="280" height="280" />
    {/if}
    <p class="url">{liveUrl}</p>
    <a class="btn-secondary" href={liveUrl}>{t('openLink')}</a>
  </section>

  <section class="card">
    <h2>{t('genFixed')}</h2>
    <label>
      <span>{t('genStart')}</span>
      <input type="datetime-local" bind:value={startInput} />
    </label>
    <label>
      <span>{t('genEnd')}</span>
      <input type="datetime-local" bind:value={endInput} />
    </label>
    {#if fixedOk}
      <img class="qr" src={fixedSrc} alt={t('genFixed')} width="280" height="280" />
      <p class="url">{fixedUrl}</p>
      <a class="btn-secondary" href={fixedUrl}>{t('openLink')}</a>
    {/if}
  </section>
</main>

<style>
  .top {
    background: var(--navy);
    color: var(--white);
    padding: 16px 20px 20px;
  }
  .back {
    background: none;
    border: 0;
    color: var(--white);
    padding: 4px 0;
    font-size: 1rem;
  }
  h1 {
    margin: 8px 0 0;
    font-size: 1.4rem;
  }
  .page {
    width: 100%;
    max-width: 420px;
    margin: 0 auto;
    padding: 16px;
    display: flex;
    flex-direction: column;
    gap: 16px;
  }
  .card {
    background: var(--white);
    border: 2px solid var(--grey-2);
    border-radius: var(--radius);
    padding: 18px;
    display: flex;
    flex-direction: column;
    gap: 12px;
    align-items: stretch;
  }
  h2 {
    margin: 0;
    font-size: 1.1rem;
    color: var(--navy);
  }
  .hint {
    margin: 0;
    color: var(--navy-2);
    font-size: 0.95rem;
  }
  label {
    display: flex;
    flex-direction: column;
    gap: 4px;
    font-weight: 600;
    color: var(--navy);
  }
  input {
    font: inherit;
    padding: 12px;
    border: 2px solid var(--grey-2);
    border-radius: 12px;
    color: var(--black);
  }
  .qr {
    align-self: center;
    max-width: 100%;
    height: auto;
    image-rendering: pixelated;
  }
  .url {
    margin: 0;
    font-size: 0.8rem;
    color: var(--navy-2);
    word-break: break-all;
  }
  .btn-secondary {
    text-align: center;
    text-decoration: none;
    box-sizing: border-box;
  }
</style>
