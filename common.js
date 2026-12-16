// Funciones compartidas por todas las herramientas de Pedeefe.
(() => {
  const P = {};
  P.en = document.documentElement.lang === 'en';
  P.$ = id => document.getElementById(id);
  P.fmt = b => b < 1048576 ? (b / 1024).toFixed(0) + ' KB' : (b / 1048576).toFixed(2) + ' MB';
  P.isPdf = f => f.type === 'application/pdf' || /\.pdf$/i.test(f.name);
  P.base = n => (n || (document.documentElement.lang === 'en' ? 'document' : 'documento')).replace(/\.pdf$/i, '');

  try { pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js'; } catch (e) {}

  // Descargas: dentro de Claude se usa su sistema; en la web, un enlace normal.
  let dl = null;
  P.inClaude = !!window.claude;
  try { if (window.claude) window.claude.use('downloads').then(d => { dl = d; }).catch(() => {}); } catch (e) {}
  // Antes de descargar, pregunta el nombre del archivo (ya viene uno sugerido). Devuelve el nombre final.
  const clean = t => t.replace(/[\\/:*?"<>|\u0000-\u001f]+/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 120);
  P.askName = name => new Promise((ok, no) => {
    const m = /(\.[a-z0-9]{2,5})$/i.exec(name), ext = m ? m[1] : '', base = ext ? name.slice(0, -ext.length) : name;
    const bg = document.createElement('div'), box = document.createElement('form');
    bg.className = 'pd-sheet-bg'; box.className = 'pd-sheet pd-name';
    box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true');
    box.innerHTML = '<h2></h2><label class="pd-fn"><input type="text" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="done"><span></span></label><div class="pd-row"><button type="button" class="ghost"></button><button type="submit" class="go red"></button></div>';
    box.querySelector('h2').textContent = P.en ? 'Name your file' : 'Ponle nombre a tu archivo';
    const inp = box.querySelector('input'), [cancel, go] = box.querySelectorAll('button');
    inp.value = base; inp.setAttribute('aria-label', P.en ? 'File name' : 'Nombre del archivo');
    box.querySelector('span').textContent = ext;
    cancel.textContent = P.en ? 'Cancel' : 'Cancelar'; go.textContent = P.en ? 'Download' : 'Descargar';
    const done = () => { bg.remove(); box.remove(); removeEventListener('keydown', esc); };
    const esc = e => { if (e.key === 'Escape') { done(); no({ code: 'declined' }); } };
    cancel.onclick = bg.onclick = () => { done(); no({ code: 'declined' }); };
    box.onsubmit = e => { e.preventDefault(); const b = clean(inp.value) || base; done(); ok(b + ext); };
    addEventListener('keydown', esc);
    document.body.append(bg, box); inp.focus(); inp.select();
  });
  P.save = async (data, name, type, opt) => {
    if (!opt || opt.ask !== false) name = await P.askName(name);
    const blob = data instanceof Blob ? data : new Blob([data], { type: type || 'application/pdf' });
    if (P.inClaude) {
      if (!dl) throw { code: 'unavailable' };
      await dl.save({ filename: name, data: blob });
      return name;
    }
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob); a.download = name;
    document.body.append(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 60000);
    return name;
  };
  P.saveError = e => e && e.code === 'declined' ? (P.en ? 'Download canceled.' : 'Descarga cancelada.') : (P.en ? 'Could not download here. Open the page at pedeefe.github.io.' : 'No se pudo descargar aquí. Abre la página en pedeefe.github.io.');

  P.openPdf = buf => pdfjsLib.getDocument({ data: new Uint8Array(buf.slice(0)) }).promise;
  P.loadLib = async buf => {
    try { return await PDFLib.PDFDocument.load(buf.slice(0), { ignoreEncryption: true }); }
    catch (e) { throw new Error(P.en ? 'I couldn\'t open the PDF. It may be damaged or password-protected.' : 'No pude abrir el PDF. Puede estar dañado o protegido con contraseña.'); }
  };

  // Dibuja una página en un canvas a la escala indicada (nítido en pantallas de alta densidad).
  P.render = async (page, scale, canvas, rotation) => {
    const v = page.getViewport({ scale, rotation: rotation == null ? page.rotate : rotation });
    const r = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.ceil(v.width * r); canvas.height = Math.ceil(v.height * r);
    canvas.style.width = v.width + 'px'; canvas.style.height = v.height + 'px';
    const x = canvas.getContext('2d');
    x.setTransform(r, 0, 0, r, 0, 0);
    x.fillStyle = '#fff'; x.fillRect(0, 0, v.width, v.height);
    await page.render({ canvasContext: x, viewport: v }).promise;
    return v;
  };

  // Zona de arrastrar y soltar + selector de archivos.
  P.dropzone = (zone, input, onFiles) => {
    input.addEventListener('change', e => { const f = Array.from(e.target.files || []); e.target.value = ''; if (f.length) onFiles(f); });
    ['dragenter', 'dragover'].forEach(t => zone.addEventListener(t, e => { e.preventDefault(); zone.classList.add('on'); }));
    ['dragleave', 'drop'].forEach(t => zone.addEventListener(t, e => { e.preventDefault(); zone.classList.remove('on'); }));
    zone.addEventListener('drop', e => { const f = Array.from(e.dataTransfer.files || []); if (f.length) onFiles(f); });
  };

  window.P = P;
})();
