<script>
  import { route, replace } from './lib/router.svelte.js';
  import { parseTicket, ticketParams } from './lib/ticket.js';
  import Scan from './screens/Scan.svelte';
  import Meter from './screens/Meter.svelte';
  import Checkout from './screens/Checkout.svelte';
  import Success from './screens/Success.svelte';
  import QrGen from './screens/QrGen.svelte';

  // ticket from the URL (start/end); null when missing or invalid
  const ticket = $derived(parseTicket(route.params));

  // pin relative times ("now+30m") to absolute ones so a refresh keeps the same ticket
  $effect.pre(() => {
    if (ticket?.relative) replace(route.path, { ...route.params, ...ticketParams(ticket) });
  });
</script>

{#if route.path === '/meter'}
  <Meter {ticket} />
{:else if route.path === '/checkout'}
  <Checkout {ticket} minutes={Number(route.params.ext) || 0} />
{:else if route.path === '/success'}
  <Success {ticket} />
{:else if route.path === '/qr'}
  <QrGen />
{:else}
  <Scan />
{/if}
