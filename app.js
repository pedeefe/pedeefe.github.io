// Pedeefe: instalar como app y compartir la página. Se carga en todas las páginas.
(() => {
  const SITE = 'https://pedeefe.github.io/';
  const MSG = 'Mira Pedeefe: herramientas PDF gratis y en español. Juntas, comprimes, firmas y conviertes fotos a PDF sin subir tus archivos.';
  const standalone = matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
  const ios = /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  const el = (tag, cls, html) => { const n = document.createElement(tag); if (cls) n.className = cls; if (html != null) n.innerHTML = html; return n; };

  if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) {
    try { navigator.serviceWorker.register('sw.js').catch(() => {}); } catch (e) {}
  }

  /* ---------- Instalar ---------- */
  let deferred = null;
  const top = document.querySelector('header .top');
  const btn = el('button', 'install', '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v12M7 10l5 5 5-5M5 21h14"/></svg>Instalar app');
  btn.type = 'button'; btn.hidden = true;
  if (top) top.querySelector('.brand')?.after(btn);

  addEventListener('beforeinstallprompt', e => { e.preventDefault(); deferred = e; if (!standalone) btn.hidden = false; });
  addEventListener('appinstalled', () => { btn.hidden = true; deferred = null; });
  if (ios && !standalone) btn.hidden = false;

  function sheet(html) {
    const bg = el('div', 'pd-sheet-bg'), box = el('div', 'pd-sheet', html);
    box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true');
    const close = el('button', 'ghost pd-close', 'Entendido'); close.type = 'button';
    const done = () => { bg.remove(); box.remove(); };
    close.onclick = done; bg.onclick = done;
    box.append(close); document.body.append(bg, box); close.focus();
  }
  btn.onclick = async () => {
    if (deferred) {
      deferred.prompt();
      const r = await deferred.userChoice.catch(() => null);
      if (r && r.outcome === 'accepted') btn.hidden = true;
      deferred = null;
      return;
    }
    if (ios) {
      const safari = !/crios|fxios|edgios/i.test(navigator.userAgent);
      sheet('<h2>Pon Pedeefe en tu inicio</h2>' + (safari ? '' : '<p class="note">Ábrela primero en <b>Safari</b>: en iPhone solo Safari deja instalarla.</p>') +
        '<ol><li>Toca el botón <b>Compartir</b> <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-label="Compartir"><path d="M12 3v13M7 8l5-5 5 5"/><path d="M5 12v8h14v-8"/></svg> abajo de la pantalla (o arriba en iPad).</li>' +
        '<li>Baja y toca <b>Agregar a inicio</b>.</li><li>Toca <b>Agregar</b>. Listo: Pedeefe queda como app junto a las demás.</li></ol>');
    }
  };

  /* ---------- Compartir al terminar ---------- */
  let shown = false;
  async function shareSite() {
    if (navigator.share) {
      try { await navigator.share({ title: 'Pedeefe', text: MSG, url: SITE }); return; } catch (e) { if (e && e.name === 'AbortError') return; }
    }
    open('https://wa.me/?text=' + encodeURIComponent(MSG + ' ' + SITE), '_blank', 'noopener');
  }
  function offer(after) {
    if (shown || sessionStorage.getItem('pd-share-off')) return;
    shown = true;
    const card = el('div', 'pd-share',
      '<p><b>¿Te sirvió?</b> Pásale Pedeefe a alguien que también batalle con sus PDF.</p>' +
      '<div class="pd-row"><a class="pd-wa" target="_blank" rel="noopener">' +
      '<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm0 18.2c-1.5 0-3-.4-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8s-.4-.1-.6.1-.7.8-.8 1-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.2-.4.2-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.8 11.9 11.9 0 0 0 4.6 4c1.7.7 2.4.8 3.2.7.5-.1 1.5-.6 1.7-1.2s.2-1.1.2-1.2-.2-.2-.4-.3z"/></svg>' +
      'Mandar por WhatsApp</a><button type="button" class="ghost pd-more">Otras formas</button><button type="button" class="ghost pd-x" aria-label="Cerrar">✕</button></div>');
    card.querySelector('.pd-wa').href = 'https://wa.me/?text=' + encodeURIComponent(MSG + ' ' + SITE);
    const more = card.querySelector('.pd-more');
    if (!navigator.share) {
      more.textContent = 'Copiar link';
      more.onclick = async () => { try { await navigator.clipboard.writeText(SITE); more.textContent = 'Link copiado'; } catch (e) { more.textContent = SITE; } };
    } else more.onclick = shareSite;
    card.querySelector('.pd-x').onclick = () => { card.remove(); sessionStorage.setItem('pd-share-off', '1'); };
    after.after(card);
  }
  // Cuando una herramienta dice "Listo…", aparece la invitación a compartir debajo del mensaje.
  const watch = () => document.querySelectorAll('.msg, #resT, #saveInfo').forEach(m => {
    if (m.dataset.pdw) return; m.dataset.pdw = 1;
    new MutationObserver(() => { if (/^\s*Listo/.test(m.textContent)) offer(m); }).observe(m, { childList: true, characterData: true, subtree: true });
  });
  watch();
  window.Pedeefe = { share: shareSite };
})();
