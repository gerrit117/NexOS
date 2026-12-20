/** Externe Links werden nur zerlegt. Der Server spricht ausschließlich mit Docker Hub. */
export function imageRef(value: string) {
  let ref = value.trim().replace(/^docker pull\s+/, '');
  if (/^(?:https?:\/\/)?hub\.docker\.com\//i.test(ref)) {
    const url = new URL(ref.includes('://') ? ref : 'https://' + ref);
    const parts = url.pathname.split('/').filter(Boolean);
    if (url.host !== 'hub.docker.com' || !['_', 'r'].includes(parts[0])) throw new Error('Ungültiger Docker-Hub-Link.');
    const n = parts[0] === '_' ? 2 : 3;
    ref = parts[0] === '_' ? 'library/' + parts[1] : parts.slice(1, 3).join('/');
    if (parts.length < n || (parts.length > n && !['tags', 'about'].includes(parts[n]))) throw new Error('Bitte den Link zur Image-Seite verwenden.');
    if (parts[n] === 'tags' && parts[n + 1]) ref += ':' + parts[n + 1];
  }
  ref = ref.replace(/^docker\.io\//, '');
  const match = /^([a-z0-9][a-z0-9_-]*\/)?([a-z0-9][a-z0-9_.-]*)(?::([a-zA-Z0-9_][a-zA-Z0-9_.-]{0,127}))?$/.exec(ref);
  if (!match) throw new Error('Bitte einen Docker-Hub-Link oder einen Namen wie nginx:alpine eingeben.');
  return { repo: (match[1] || 'library/') + match[2], tag: match[3] || 'latest' };
}
