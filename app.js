// Pedeefe: instalar como app y compartir la página. Se carga en todas las páginas.
(() => {
  const EN = document.documentElement.lang === 'en';
  const SITE = EN ? 'https://pedeefe.github.io/en/' : 'https://pedeefe.github.io/';
  const T = EN ? {
    msg: 'Check out Pedeefe: free PDF tools. Merge, compress, sign and turn photos into PDF without uploading your files.',
    install: 'Install app', iosT: 'Add Pedeefe to your Home Screen', iosSafari: 'Open it in <b>Safari</b> first: on iPhone only Safari can install it.',
    ios1: 'Tap the <b>Share</b> button', ios1b: 'at the bottom of the screen (top on iPad).', ios2: 'Scroll down and tap <b>Add to Home Screen</b>.', ios3: 'Tap <b>Add</b>. Done: Pedeefe sits with your other apps.',
    ok: 'Got it', shareQ: '<b>Was this useful?</b> Pass Pedeefe on to someone who also struggles with PDFs.', wa: 'Send on WhatsApp', more: 'More ways', copy: 'Copy link', copied: 'Link copied', close: 'Close',
    ideaBtn: 'What tool are you missing?', ideaT: 'What tool are you missing?', ideaP: 'Tell us what you would like to do with your PDFs or documents and we will try to add it.',
    ideaL: 'Your idea', ideaPh: 'e.g. convert Word to PDF, sign with my ID photo…', mailL: 'Your email (optional, if you want us to let you know)', send: 'Send idea', cancel: 'Cancel',
    sending: 'Sending…', thanks: 'Thanks! We got your idea.', fail: 'It could not be sent. Check your connection and try again.', empty: 'Write your idea first.', subj: 'New idea for Pedeefe (English)'
  } : {
    msg: 'Mira Pedeefe: herramientas PDF gratis y en español. Juntas, comprimes, firmas y conviertes fotos a PDF sin subir tus archivos.',
    install: 'Instalar app', iosT: 'Pon Pedeefe en tu inicio', iosSafari: 'Ábrela primero en <b>Safari</b>: en iPhone solo Safari deja instalarla.',
    ios1: 'Toca el botón <b>Compartir</b>', ios1b: 'abajo de la pantalla (o arriba en iPad).', ios2: 'Baja y toca <b>Agregar a inicio</b>.', ios3: 'Toca <b>Agregar</b>. Listo: Pedeefe queda como app junto a las demás.',
    ok: 'Entendido', shareQ: '<b>¿Te sirvió?</b> Pásale Pedeefe a alguien que también batalle con sus PDF.', wa: 'Mandar por WhatsApp', more: 'Otras formas', copy: 'Copiar link', copied: 'Link copiado', close: 'Cerrar',
    ideaBtn: '¿Qué herramienta te falta?', ideaT: '¿Qué herramienta te falta?', ideaP: 'Cuéntanos qué te gustaría hacer con tus PDF o documentos y tratamos de agregarlo.',
    ideaL: 'Tu idea', ideaPh: 'Ej. pasar de Word a PDF, firmar con foto de mi INE…', mailL: 'Tu correo (opcional, si quieres que te avisemos)', send: 'Mandar idea', cancel: 'Cancelar',
    sending: 'Mandando…', thanks: '¡Gracias! Ya nos llegó tu idea.', fail: 'No se pudo mandar. Revisa tu conexión e inténtalo otra vez.', empty: 'Primero escribe tu idea.', subj: 'Nueva idea para Pedeefe'
  };
  const MSG = T.msg;
  // Buzón de ideas: llegan por correo con FormSubmit (formsubmit.co), sin servidor propio.
  const IDEAS = 'https://formsubmit.co/5b8d0f62cb48c634b3415ce7857309da';
  const standalone = matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
  const ios = /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  const el = (tag, cls, html) => { const n = document.createElement(tag); if (cls) n.className = cls; if (html != null) n.innerHTML = html; return n; };

  if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) {
    try { navigator.serviceWorker.register(new URL('sw.js', document.currentScript.src).href).catch(() => {}); } catch (e) {}
  }

  /* ---------- Color detrás de la hora en iPhone (ver vidrio.css) ---------- */
  // Cambia a media página, lejos de las dos orillas, para que al llegar a cualquiera ya tenga su color.
  const raiz = document.documentElement;
  const lienzo = () => raiz.classList.toggle('abajo', scrollY > (raiz.scrollHeight - innerHeight) / 2 + 1);
  ['scroll', 'resize'].forEach(t => addEventListener(t, lienzo, { passive: true })); lienzo();

  /* ---------- Instalar ---------- */
  let deferred = null;
  const top = document.querySelector('header .top');
  const btn = el('button', 'install', '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v12M7 10l5 5 5-5M5 21h14"/></svg>' + T.install);
  btn.type = 'button'; btn.hidden = true;
  if (top) top.querySelector('.brand')?.after(btn);

  addEventListener('beforeinstallprompt', e => { e.preventDefault(); deferred = e; if (!standalone) btn.hidden = false; });
  addEventListener('appinstalled', () => { btn.hidden = true; deferred = null; });
  if (ios && !standalone) btn.hidden = false;

  function sheet(html) {
    const bg = el('div', 'pd-sheet-bg'), box = el('div', 'pd-sheet', html);
    box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true');
    const close = el('button', 'ghost pd-close', T.ok); close.type = 'button';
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
      sheet('<h2>' + T.iosT + '</h2>' + (safari ? '' : '<p class="note">' + T.iosSafari + '</p>') +
        '<ol><li>' + T.ios1 + ' <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3v13M7 8l5-5 5 5"/><path d="M5 12v8h14v-8"/></svg> ' + T.ios1b + '</li>' +
        '<li>' + T.ios2 + '</li><li>' + T.ios3 + '</li></ol>');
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
      '<p>' + T.shareQ + '</p>' +
      '<div class="pd-row"><a class="pd-wa" target="_blank" rel="noopener">' +
      '<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm0 18.2c-1.5 0-3-.4-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8s-.4-.1-.6.1-.7.8-.8 1-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.2-.4.2-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.8 11.9 11.9 0 0 0 4.6 4c1.7.7 2.4.8 3.2.7.5-.1 1.5-.6 1.7-1.2s.2-1.1.2-1.2-.2-.2-.4-.3z"/></svg>' +
      T.wa + '</a><button type="button" class="ghost pd-more">' + T.more + '</button><button type="button" class="ghost pd-x" aria-label="' + T.close + '">✕</button></div>');
    card.querySelector('.pd-wa').href = 'https://wa.me/?text=' + encodeURIComponent(MSG + ' ' + SITE);
    const more = card.querySelector('.pd-more');
    if (!navigator.share) {
      more.textContent = T.copy;
      more.onclick = async () => { try { await navigator.clipboard.writeText(SITE); more.textContent = T.copied; } catch (e) { more.textContent = SITE; } };
    } else more.onclick = shareSite;
    card.querySelector('.pd-x').onclick = () => { card.remove(); sessionStorage.setItem('pd-share-off', '1'); };
    after.after(card);
  }
  // Cuando una herramienta dice "Listo…", aparece la invitación a compartir debajo del mensaje.
  const watch = () => document.querySelectorAll('.msg, #resT, #saveInfo').forEach(m => {
    if (m.dataset.pdw) return; m.dataset.pdw = 1;
    new MutationObserver(() => { if (/^\s*(Listo|Done)/.test(m.textContent)) offer(m); }).observe(m, { childList: true, characterData: true, subtree: true });
  });
  watch();

  /* ---------- Buzón de ideas ---------- */
  function ideaBox() {
    const box = el('form', 'pd-sheet pd-idea',
      '<h2>' + T.ideaT + '</h2><p class="note" style="margin:0">' + T.ideaP + '</p>' +
      '<label class="pd-f">' + T.ideaL + '<textarea name="idea" rows="4" maxlength="1500" required></textarea></label>' +
      '<label class="pd-f">' + T.mailL + '<input type="email" name="email" autocomplete="email" maxlength="120"></label>' +
      '<input type="text" name="_honey" tabindex="-1" autocomplete="off" style="display:none">' +
      '<p class="msg pd-ideamsg" style="margin:0"></p>' +
      '<div class="pd-row"><button type="button" class="ghost pd-cancel">' + T.cancel + '</button><button type="submit" class="go red pd-send" style="margin-left:auto">' + T.send + '</button></div>');
    box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true');
    const bg = el('div', 'pd-sheet-bg'), done = () => { bg.remove(); box.remove(); };
    bg.onclick = done; box.querySelector('.pd-cancel').onclick = done;
    box.querySelector('textarea').placeholder = T.ideaPh;
    const msg = box.querySelector('.pd-ideamsg'), sendB = box.querySelector('.pd-send');
    box.onsubmit = async e => {
      e.preventDefault();
      const idea = box.idea.value.trim(), mail = box.email.value.trim();
      if (!idea) { msg.textContent = T.empty; return; }
      if (box._honey.value) { done(); return; }
      // Se manda como formulario normal a un marco oculto: no hay que esperar la respuesta del servicio.
      let fr = document.getElementById('pd-idea-frame');
      if (!fr) { fr = el('iframe'); fr.id = fr.name = 'pd-idea-frame'; fr.hidden = true; fr.title = 'envio'; document.body.append(fr); }
      const f = el('form'); f.method = 'POST'; f.action = IDEAS; f.target = 'pd-idea-frame'; f.hidden = true;
      const add = (k, v) => { const i = el('input'); i.type = 'hidden'; i.name = k; i.value = v; f.append(i); };
      add('idea', idea); add('email', mail || '-'); add('pagina', location.pathname); add('idioma', EN ? 'en' : 'es');
      add('_subject', T.subj); add('_template', 'table'); add('_captcha', 'false');
      document.body.append(f); f.submit(); setTimeout(() => f.remove(), 1000);
      box.querySelector('.pd-row').remove(); box.querySelectorAll('.pd-f').forEach(n => n.remove());
      msg.textContent = T.thanks; msg.style.color = 'var(--ink)';
      const c = el('button', 'go red', T.ok); c.type = 'button'; c.onclick = done; box.append(c); c.focus();
    };
    document.body.append(bg, box); box.querySelector('textarea').focus();
  }
  const foot = document.querySelector('footer .wrap');
  if (foot) {
    const b = el('button', 'pd-ideabtn', '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 18h6M10 22h4M12 2a7 7 0 0 0-4 12.7V17h8v-2.3A7 7 0 0 0 12 2z"/></svg>' + T.ideaBtn);
    b.type = 'button'; b.onclick = ideaBox; foot.prepend(b);
  }
  document.querySelectorAll('[data-idea]').forEach(b => b.onclick = ideaBox);
  window.Pedeefe = { share: shareSite, idea: ideaBox };
})();
