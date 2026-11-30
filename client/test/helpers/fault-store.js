'use strict';
// Stocare de test (înlocuiește localStorage) cu injectare de defecte, pentru P1.4:
// - jurnal al tuturor operațiilor (ops), ca să dovedim că cheia v3 nu e scrisă niciodată;
// - fail / trunc pe o cheie (sau failPrefix / truncPrefix pe un prefix): scriere refuzată (ex. spațiu plin)
//   sau scriere incompletă; length/key(i) ca localStorage;
// - crashAt {n, when:'before'|'after'}: simulează închiderea browserului înainte sau după a n-a
//   operație de scriere/ștergere. De acolo stocarea „îngheață”: nimic din ce urmează nu mai persistă,
//   exact ca la oprirea procesului. Repornirea = un FaultStore nou din snapshot().
// - hooks: funcții rulate o dată după următoarea scriere (o „altă filă” care scrie în același timp).
class FaultStore {
  constructor(init = {}) { this.data = new Map(Object.entries(init)); this.ops = []; this.mut = 0; this.fail = {}; this.trunc = {}; this.failPrefix = []; this.truncPrefix = []; this.crashAt = null; this.frozen = false; this.hooks = []; }
  get length() { return this.data.size; }
  key(i) { return [...this.data.keys()][i] ?? null; }
  getItem(k) {
    this.ops.push(['get', k]); const v = this.data.has(k) ? this.data.get(k) : null;
    // afterGet: rulează o singură dată după o citire (valoarea e deja întoarsă): permite intercalarea controlată a
    // unei alte file exact între verificarea și scrierea acestei file.
    if (this.afterGet && this.afterGet.key === k) { const h = this.afterGet; if (!h.when || h.when(this)) { this.afterGet = null; h.fn(); } }
    return v;
  }
  // O „filă” cu propria copie în memorie a stocării (ca în Chromium, unde fiecare proces de filă are un cache
  // actualizat asincron). Citirile vin din cache; scrierile merg în stocarea comună și în cache-ul propriu.
  // sync() aduce cache-ul la zi (livrarea notificărilor de la celelalte file).
  view() { const backend = this; const cache = new Map(this.data);
    return { getItem: k => (cache.has(k) ? cache.get(k) : null), setItem: (k, v) => { backend.setItem(k, v); cache.set(k, String(v)); },
      removeItem: k => { backend.removeItem(k); cache.delete(k); }, get length() { return cache.size; }, key: i => [...cache.keys()][i] ?? null,
      sync: () => { cache.clear(); for (const [k, v] of backend.data) cache.set(k, v); } }; }
  _mutate(kind, k, apply) {
    const n = this.mut++;
    this.ops.push([kind, k]);
    if (this.frozen) return;
    if (this.crashAt && this.crashAt.n === n && this.crashAt.when === 'before') { this.frozen = true; return; }
    apply();
    if (this.crashAt && this.crashAt.n === n && this.crashAt.when === 'after') { this.frozen = true; return; }
    for (const h of this.hooks.splice(0)) h(kind, k);
  }
  setItem(k, v) {
    if (this.fail[k] || this.failPrefix.some(p => k.startsWith(p))) { this.ops.push(['set-refused', k]); throw new Error('QuotaExceededError'); }
    const s = String(v);
    this._mutate('set', k, () => this.data.set(k, (this.trunc[k] || this.truncPrefix.some(p => k.startsWith(p))) ? s.slice(0, Math.floor(s.length / 2)) : s));
  }
  removeItem(k) { this._mutate('remove', k, () => this.data.delete(k)); }
  snapshot() { return Object.fromEntries(this.data); }
  restart() { return new FaultStore(this.snapshot()); }
  touched(k) { return this.ops.filter(([op, key]) => key === k && op !== 'get'); }
}
module.exports = { FaultStore };
