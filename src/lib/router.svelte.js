// Tiny hash router: "#/meter?start=..&end=.." → { path: '/meter', params: { start, end } }

function read() {
  const [path, query = ''] = location.hash.slice(1).split('?');
  return { path: path || '/', params: Object.fromEntries(new URLSearchParams(query)) };
}

export const route = $state(read());

addEventListener('hashchange', () => Object.assign(route, read()));

const hashFor = (path, params = {}) => {
  const q = new URLSearchParams(params).toString();
  return `#${path}${q ? `?${q}` : ''}`;
};

export function navigate(path, params) {
  location.hash = hashFor(path, params);
}

/** Change the URL without adding a history entry (used to pin relative ticket times). */
export function replace(path, params) {
  history.replaceState(null, '', hashFor(path, params));
  Object.assign(route, read());
}

/** Full URL to a route in this app, e.g. for QR codes. Works in dev and under the Pages repo path. */
export const appUrl = (path, params) => `${location.origin}${location.pathname}${hashFor(path, params)}`;
