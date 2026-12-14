<script>
  import { onMount } from 'svelte';
  import QrScanner from 'qr-scanner';
  import { navigate } from '../lib/router.svelte.js';
  import { parseTicket } from '../lib/ticket.js';
  import { t } from '../lib/i18n.svelte.js';
  import LangToggle from '../lib/LangToggle.svelte';

  let video;
  let scanner;
  let on = $state(false);
  let error = $state('');
  let multi = $state(false); // more than one camera: show the flip button
  let facing = 'environment';
  let quietUntil = 0; // debounce: ignore results while an "invalid" message shows
  let msgTimer;

  // stop + free the camera when leaving the screen
  $effect(() => () => {
    clearTimeout(msgTimer);
    scanner?.destroy();
  });

  function flash(key) {
    error = key;
    clearTimeout(msgTimer);
    msgTimer = setTimeout(() => (error = ''), 2500);
  }

  function onResult({ data }) {
    if (Date.now() < quietUntil) return;
    const hash = data.includes('#') ? data.slice(data.indexOf('#') + 1) : '';
    const [path, query = ''] = hash.split('?');
    const params = Object.fromEntries(new URLSearchParams(query));
    if (path === '/meter' && parseTicket(params)) {
      scanner.stop();
      on = false;
      navigate('/meter', params);
    } else {
      quietUntil = Date.now() + 2500;
      flash('invalidQr');
    }
  }

  // ask for the camera on open; the button stays as a retry (iOS may need the tap)
  onMount(toggle);

  function flip() {
    facing = facing === 'environment' ? 'user' : 'environment';
    scanner.setCamera(facing);
  }

  async function toggle() {
    if (on) {
      scanner.stop();
      on = false;
      return;
    }
    error = '';
    try {
      scanner ??= new QrScanner(video, onResult, {
        preferredCamera: 'environment',
        returnDetailedScanResult: true,
        highlightScanRegion: false,
      });
      await scanner.start(); // must run inside the tap handler for iOS
      on = true;
      multi = (await QrScanner.listCameras()).length > 1;
    } catch {
      error = 'cameraError'; // stays until retry, so the cause isn't missed
    }
  }
</script>

<main>
  <header>
    <h1>{t('title')}</h1>
    <LangToggle />
  </header>
  <div class="card">
    <div class="viewfinder">
      <!-- always mounted so the scanner can attach to it -->
      <video bind:this={video} class:live={on} muted playsinline aria-label={t('scanHint')}></video>
      {#if !on}
        <svg class="qr" viewBox="0 0 24 24" aria-hidden="true">
          <path fill="currentColor" fill-rule="evenodd" d="M3 3h7v7H3zm2 2v3h3V5zM14 3h7v7h-7zm2 2v3h3V5zM3 14h7v7H3zm2 2v3h3v-3zM14 14h3v3h-3zm4 0h3v3h-3zm-4 4h3v3h-3zm4 1h3v2h-3z" />
        </svg>
      {/if}
      <i class="c tl"></i><i class="c tr"></i><i class="c bl"></i><i class="c br"></i>
      <i class="m mt"></i><i class="m mb"></i><i class="m ml"></i><i class="m mr"></i>
    </div>
    <p class="hint">{t('scanHint')}</p>
    <p class="msg" role="alert">{error ? t(error) : ''}</p>
  </div>

  <p class="hint">{t('cameraWhy')}</p>

  {#if on && multi}
    <button class="flip" onclick={flip} aria-label={t('switchCamera')}>
      <svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <path d="M20 7H8a4 4 0 0 0-4 4v1M4 17h12a4 4 0 0 0 4-4v-1M17 4l3 3-3 3M7 14l-3 3 3 3" />
      </svg>
    </button>
  {/if}

  <button class="cam" class:on onclick={toggle} aria-label={on ? t('stopCamera') : t('startCamera')} aria-pressed={on}>
    <svg viewBox="0 0 24 24" width="30" height="30" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">
      {#if on}
        <path d="M6 6l12 12M18 6L6 18" />
      {:else}
        <path d="M4 8.5A1.5 1.5 0 0 1 5.5 7h2l1-1.5h7L16.5 7h2A1.5 1.5 0 0 1 20 8.5v9a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 17.5z" />
        <circle cx="12" cy="13" r="3" />
      {/if}
    </svg>
  </button>

  <nav>
    <button onclick={() => navigate('/meter', { start: 'now-30m', end: 'now+100m' })}>{t('demoTicket')}</button>
    <button onclick={() => navigate('/qr')}>{t('testQrs')}</button>
  </nav>
</main>

<style>
  main { flex: 1; display: flex; flex-direction: column; align-items: center; gap: 20px; padding: 0 24px 24px; }
  header { align-self: stretch; margin: 0 -24px; display: flex; justify-content: space-between; align-items: center; background: var(--navy); color: var(--white); padding: 20px 24px; border-radius: 0 0 var(--radius) var(--radius); }
  h1 { margin: 0; font-size: 1.15rem; font-weight: 800; }
  .card { width: 100%; background: var(--white); padding: 8px 8px 0; }
  .viewfinder { position: relative; aspect-ratio: 1; display: grid; place-items: center; color: var(--navy); }
  video { position: absolute; inset: 14%; width: 72%; height: 72%; object-fit: cover; } /* not visibility:hidden: suspected to stop frame rendering on Android */
  /* live: fullscreen camera; the round button below floats over it as "close" */
  video.live { position: fixed; inset: 0; width: 100%; height: 100%; z-index: 10; }
  .cam.on { position: relative; z-index: 11; background: var(--navy); color: var(--white); }
  .flip { position: fixed; top: calc(16px + env(safe-area-inset-top)); right: 16px; z-index: 11; width: 48px; height: 48px; border-radius: 50%; border: 0; background: var(--navy); color: var(--white); display: grid; place-items: center; padding: 0; } /* stays in flow, so no layout shift; just rises above the fullscreen video */
  .qr { width: 62%; position: relative; z-index: 1; }
  /* corner brackets and mid-edge ticks */
  .c, .m { position: absolute; border: 0 solid var(--orange); }
  .c { width: 26px; height: 26px; border-width: 3px; }
  .tl { top: 0; left: 0; border-right-width: 0; border-bottom-width: 0; }
  .tr { top: 0; right: 0; border-left-width: 0; border-bottom-width: 0; }
  .bl { bottom: 0; left: 0; border-right-width: 0; border-top-width: 0; }
  .br { bottom: 0; right: 0; border-left-width: 0; border-top-width: 0; }
  .m { border-width: 3px; }
  .mt, .mb { left: calc(50% - 25px); width: 50px; }
  .mt { top: 0; border-bottom-width: 0; }
  .mb { bottom: 0; border-top-width: 0; }
  .ml, .mr { top: calc(50% - 25px); height: 50px; }
  .ml { left: 0; border-right-width: 0; }
  .mr { right: 0; border-left-width: 0; }
  .hint { margin: 20px 0 0; text-align: center; font-size: 0.95rem; }
  .msg { margin: 8px 0 0; min-height: 1.3em; text-align: center; font-weight: 700; color: #b00020; }
  .cam { width: 68px; height: 68px; margin-top: auto; border-radius: 50%; border: 0; background: var(--orange); color: var(--navy); display: grid; place-items: center; padding: 0; }
  nav { display: flex; gap: 20px; }
  nav button { border: 0; background: none; padding: 8px; font-size: 0.85rem; color: #555; text-decoration: underline; }
</style>
