const PUBLIC = 'https://parabank.parasoft.com/parabank/';
function target(raw = PUBLIC, allow = false) {
  const url = new URL(raw);
  if (url.username || url.password || url.search || url.hash) throw new Error('Use a plain base URL');
  if (!url.pathname.endsWith('/')) url.pathname += '/';
  const loopback = ['localhost', '127.0.0.1', '[::1]'].includes(url.hostname);
  if (!['http:', 'https:'].includes(url.protocol)) throw new Error('HTTP(S) required');
  if (url.href !== PUBLIC && !loopback) throw new Error('Only the official demo or a loopback instance is permitted');
  if (allow && !loopback) throw new Error('Local-only tests require a loopback URL');
  return { baseURL: url.href, localEnabled: allow && loopback };
}
module.exports = { target, PUBLIC };
