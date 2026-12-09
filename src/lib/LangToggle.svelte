<script>
  import { i18n, toggleLang, t } from './i18n.svelte.js';
</script>

<!-- shows the flag of the current language -->
<button class="flag" onclick={toggleLang} aria-label={t('switchLang')} title={t('switchLang')}>
  {#if i18n.lang === 'en'}
    <svg viewBox="0 0 60 60" aria-hidden="true">
      <clipPath id="c"><circle cx="30" cy="30" r="30" /></clipPath>
      <g clip-path="url(#c)">
        <rect width="60" height="60" fill="#012169" />
        <path d="M0 0L60 60M60 0L0 60" stroke="#fff" stroke-width="12" />
        <path d="M0 0L60 60M60 0L0 60" stroke="#c8102e" stroke-width="4" />
        <path d="M30 0V60M0 30H60" stroke="#fff" stroke-width="18" />
        <path d="M30 0V60M0 30H60" stroke="#c8102e" stroke-width="10" />
      </g>
    </svg>
  {:else}
    <svg viewBox="0 0 60 60" aria-hidden="true">
      <clipPath id="c2"><circle cx="30" cy="30" r="30" /></clipPath>
      <g clip-path="url(#c2)">
        <rect width="60" height="20" fill="#fff" />
        <rect y="20" width="60" height="20" fill="#0057b8" />
        <rect y="40" width="60" height="20" fill="#ed1c24" />
        <path d="M12 12h16v14c0 6-4 9-8 11-4-2-8-5-8-11z" fill="#0057b8" stroke="#ed1c24" stroke-width="1.5" />
        <path d="M14 28l4-7 2 3 2-3 4 7z" fill="#fff" />
      </g>
    </svg>
  {/if}
</button>

<style>
  .flag { width: 48px; height: 48px; padding: 0; border: 0; border-radius: 50%; background: none; }
  svg { width: 100%; height: 100%; display: block; }
</style>
