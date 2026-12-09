// Shared ticking clock. Read clock.now inside components; it updates every second.
export const clock = $state({ now: new Date() });

setInterval(() => (clock.now = new Date()), 1000);
