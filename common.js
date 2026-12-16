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
  P.save = async (data, name, type) => {
    const blob = data instanceof Blob ? data : new Blob([data], { type: type || 'application/pdf' });
    if (P.inClaude) {
      if (!dl) throw { code: 'unavailable' };
      await dl.save({ filename: name, data: blob });
      return;
    }
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob); a.download = name;
    document.body.append(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 60000);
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
