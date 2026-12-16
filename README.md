# Pedeefe

Herramientas PDF gratis, en español y privadas: todo se procesa en el navegador, ningún archivo se sube a internet.

- **Juntar y comprimir** (`juntar.html`): une PDF y fotos en un solo archivo y hazlo más ligero.
- **Organizar** (`organizar.html`): gira, quita y reordena páginas.
- **Separar** (`separar.html`): saca algunas páginas o divide cada página en su propio PDF (.zip).
- **Editar y firmar** (`editar.html`): escribe texto, pon tu firma y tapa con corrector.
- **Foto a PDF** (`foto-a-pdf.html`): toma foto a un documento, ajusta las esquinas y queda como escaneado. Las credenciales (INE) van a tamaño real.
- **PDF a JPG** (`pdf-a-jpg.html`): cada página como imagen; descarga, comparte o baja todas en .zip.
- **Numerar y marca de agua** (`numerar.html`): números de página y texto de marca de agua con vista previa.
- **Poner o quitar contraseña** (`contrasena.html`): cifrado AES-256 o quitar la clave conociéndola (qpdf en WebAssembly, en `lib/`).
- **Llenar formulario** (`formulario.html`): escribe en los campos de un formulario PDF.
- **Extraer texto** (`texto.html`): copia o descarga el texto del PDF.
- **Word a PDF** (`word-a-pdf.html`): .docx a PDF con [mammoth.js](https://github.com/mwilliamson/mammoth.js) (en `lib/`, licencia BSD-2) y pdf-lib.
- **PDF a Excel** (`pdf-a-excel.html`): detecta filas y columnas del texto del PDF y arma un .xlsx con vista previa.
- **PDF a PDF/A** (`pdf-a-pdfa.html`): convierte a PDF/A-2b con pdf-lib: perfil sRGB (`lib/srgb.icc`), XMP, ID, quita JavaScript/adjuntos, pasa CMYK a RGB e incrusta Liberation (`lib/fonts/`, OFL) en lugar de Helvetica/Times/Courier no incrustadas. Probado con veraPDF.
- **PDF a Word** (`pdf-a-word.html`): .docx con texto editable o con cada página como imagen.

Página: https://pedeefe.github.io

Hecho con [pdf-lib](https://pdf-lib.js.org), [pdf.js](https://mozilla.github.io/pdf.js/) , [JSZip](https://stuk.github.io/jszip/) y [qpdf](https://qpdf.sourceforge.io) compilado a WebAssembly ([qpdf-wasm](https://github.com/neslinesli93/qpdf-wasm), licencias Apache-2.0 e ISC).

**App instalable:** `manifest.webmanifest`, `sw.js` (guarda la página para abrir rápido y sin internet; nunca guarda los PDF) y `app.js` (botón "Instalar app", instrucciones para iPhone y la invitación a compartir por WhatsApp al terminar). Íconos en `icons/`. Si cambias archivos que guarda el service worker, sube `CACHE` en `sw.js`.

**Inglés:** la versión en inglés vive en `en/` con nombres de archivo en inglés (por ejemplo `en/merge-compress.html`). Cada página enlaza a su versión en el otro idioma (selector arriba y `hreflang`).

**Buzón de ideas:** el botón "¿Qué herramienta te falta?" (en `app.js`) manda las ideas por correo (a la cuenta de Pedeefe) con [FormSubmit](https://formsubmit.co). La primera vez FormSubmit pide confirmar el correo con un clic.
