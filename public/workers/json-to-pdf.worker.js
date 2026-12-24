let cpdfLoaded = false;

function loadCpdf(cpdfUrl) {
  if (cpdfLoaded) return Promise.resolve();

  return new Promise((resolve, reject) => {
    if (typeof coherentpdf !== 'undefined') {
      cpdfLoaded = true;
      resolve();
      return;
    }

    try {
      self.importScripts(cpdfUrl);
      cpdfLoaded = true;
      resolve();
    } catch (error) {
      reject(new Error('Failed to load CoherentPDF: ' + error.message));
    }
  });
}

function convertJSONsToPDFInWorker(fileBuffers, fileNames) {
  try {
    const pdfFiles = [];
    const transferBuffers = [];

    for (let i = 0; i < fileBuffers.length; i++) {
      const buffer = fileBuffers[i];
      const fileName = fileNames[i];
      const uint8Array = new Uint8Array(buffer);

      let pdf;
      try {
        pdf = coherentpdf.fromJSONMemory(uint8Array);
        const bytes = coherentpdf.toMemory(pdf, false, false);
        const pdfBuffer = new Uint8Array(bytes).buffer;
        pdfFiles.push({ name: fileName, data: pdfBuffer });
        transferBuffers.push(pdfBuffer);
      } catch {
        self.postMessage({ status: 'invalid', index: i });
        return;
      } finally {
        if (pdf !== undefined) coherentpdf.deletePdf(pdf);
      }
    }

    self.postMessage(
      {
        status: 'success',
        pdfFiles: pdfFiles,
      },
      transferBuffers
    );
  } catch (error) {
    self.postMessage({
      status: 'error',
      message:
        error instanceof Error
          ? error.message
          : 'Unknown error during JSON to PDF conversion.',
    });
    return;
  }
}

self.onmessage = async function (e) {
  const { cpdfUrl } = e.data;

  if (!cpdfUrl) {
    self.postMessage({
      status: 'error',
      message:
        'CoherentPDF URL not provided. Please configure it in WASM Settings.',
    });
    return;
  }

  // Check the export header before loading the engine. CPDF streams can
  // contain binary data, so never reserialize the full document as text.
  const index = e.data.fileBuffers.findIndex((buffer) => {
    const header = new TextDecoder().decode(
      new Uint8Array(buffer, 0, Math.min(buffer.byteLength, 4096))
    );
    return (
      !/^\s*\[\s*\[\s*-1\s*,\s*\{/.test(header) ||
      !header.includes('"/CPDFJSONformatversion"')
    );
  });
  if (index !== -1) {
    self.postMessage({ status: 'invalid', index });
    return;
  }
  try {
    await loadCpdf(cpdfUrl);
  } catch (error) {
    self.postMessage({
      status: 'error',
      message: error.message,
    });
    return;
  }

  if (e.data.command === 'convert') {
    convertJSONsToPDFInWorker(e.data.fileBuffers, e.data.fileNames);
  }
};
