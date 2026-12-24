// The photos on my public site are locked: each one is a scrambled .bin file. The right four words make the key that opens them,
// and this phone keeps that key, so the words are typed once. The few private words in guide.js are locked inside LOCK.check. tools/lock.mjs fills in LOCK and makes the .bin files.
{
  const LOCK = {"salt":"nrmrVagQjTSnSeB9zGXU5A==","rounds":2000000,"check":"/EP86LyJUPflPrR9CJGGpae5YlbxNBsl7uRMKzD7a1Nco9nkum6bpdtlhIkxPDHdOaDjKsKrgZz+NAR8drq8hpbJ1g==","v":"564b5aaa"};
  const KEEP = 'haircut.key', bytes = s => Uint8Array.from(atob(s), c => c.charCodeAt(0)), pause = ms => new Promise(r => setTimeout(r, ms));
  const files = new Map(), urls = new Map(), ready = new Map(), held = [];
  let key = null;
  const use = raw => crypto.subtle.importKey('raw', raw, 'AES-GCM', false, ['decrypt']);
  const open = (data, k = key) => crypto.subtle.decrypt({ name: 'AES-GCM', iv: data.slice(0, 12) }, k, data.slice(12));
  const fits = k => open(bytes(LOCK.check), k).then(b => !!Object.assign(PRIVATE, JSON.parse(new TextDecoder().decode(b))), () => false);
  // a weak signal gets a few more tries
  async function get(file, tries = 0) {
    const poster = file.startsWith('poster');
    try { const r = await fetch((poster ? '' : 'img/') + file + '.bin?v=' + LOCK.v); if (!r.ok) throw new Error(r.status); return new Blob([await open(await r.arrayBuffer())], { type: poster ? 'image/jpeg' : 'image/webp' }); }
    catch (e) { if (tries > 5) { files.delete(file); urls.delete(file); throw e; } await pause(500 * (tries + 1)); return get(file, tries + 1); }
  }
  window.vault = {
    get open() { return !!key; },
    async wake() { try { const k = await use(bytes(localStorage.getItem(KEEP))); if (await fits(k)) key = k; } catch {} },
    async unlock(words) {
      const text = (words.toLowerCase().match(/[a-z]+/g) || []).join(' '), from = await crypto.subtle.importKey('raw', new TextEncoder().encode(text), 'PBKDF2', false, ['deriveBits']);
      const raw = new Uint8Array(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: bytes(LOCK.salt), iterations: LOCK.rounds }, from, 256)), k = await use(raw);
      if (!await fits(k)) return false;
      key = k; try { localStorage.setItem(KEEP, btoa(String.fromCharCode(...raw))); } catch {}
      return true;
    },
    now: file => ready.get(file) || '',
    file(name) { if (!files.has(name)) files.set(name, get(name)); return files.get(name); },
    load(name) {
      if (!urls.has(name)) urls.set(name, vault.file(name).then(async blob => { const i = new Image(); i.src = URL.createObjectURL(blob); await i.decode().catch(() => {}); held.push(i); ready.set(name, i.src); return i.src; }));
      return urls.get(name);
    },
  };
}
