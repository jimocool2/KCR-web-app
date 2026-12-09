# KCR web app

Frontend-only prototype of a parking-meter flow.

Live: https://jimocool2.github.io/KCR-web-app/ · Repo: https://github.com/jimocool2/KCR-web-app

## What it is

Scan the QR code on a parking ticket → parking meter screen with a countdown → extend parking with a dial (5-minute steps, up to 4 h, 1.60 €/h) → mock card checkout → success.

There is no backend. The payment is a demo: nothing is charged and nothing is sent anywhere. The UI is available in Slovenian (default) and English (toggle in the header).

## Requirements

- [bun](https://bun.sh)

## Run locally

```sh
bun install
bun run dev        # served with --host, so a phone on the same Wi-Fi can open it
bun test
bun run build
bun run preview
```

The camera only works over HTTPS or on `localhost`. For camera testing on a phone, use the deployed GitHub Pages URL instead of the dev server.

## Testing with QR codes

Open the QR generator at `#/qr`, e.g. https://jimocool2.github.io/KCR-web-app/#/qr, and scan the live code. It encodes `start=now` and `end=now+30m`, and every scan creates a fresh ticket that starts now. The scan screen also has a "Demo ticket" link.

URL format:

```
#/meter?start=<ISO or now[+-]Nm|Nh>&end=<ISO or now[+-]Nm|Nh>
```

Relative times are pinned to absolute times when the page opens, so a refresh keeps the same ticket. Extensions are stored in `localStorage` per ticket.

Demo card: any valid-looking number, e.g. `4242 4242 4242 4242`, any MM/YY, and any 3-digit CVC.

## Deploy to GitHub Pages

1. In the repo, go to Settings → Pages → Source and choose "GitHub Actions".
2. Push to `main`. The workflow in `.github/workflows/deploy.yml` runs the tests, builds, and deploys.

## Project structure

- `src/App.svelte` - hash-route switch between screens
- `src/main.js` - mounts the app
- `src/app.css` - palette variables and shared button styles
- `src/lib/router.svelte.js` - tiny hash router (`navigate`, `replace`, `appUrl`)
- `src/lib/i18n.svelte.js` - SL/EN strings and `t()`
- `src/lib/ticket.js` - ticket parsing, pricing, time helpers, extension storage (with `ticket.test.js`)
- `src/lib/clock.svelte.js` - shared clock that ticks every second
- `src/lib/LangToggle.svelte` - language switch button
- `src/screens/Scan.svelte` - camera QR scanner and demo ticket link
- `src/screens/Meter.svelte` - countdown and extension
- `src/screens/Dial.svelte` - circular extension dial (drag or arrow keys)
- `src/screens/Checkout.svelte` - mock card payment
- `src/screens/Success.svelte` - payment confirmation
- `src/screens/QrGen.svelte` - test QR code generator (`#/qr`)
