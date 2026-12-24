import { t } from '../i18n/index.js';
import { PDFDocument } from 'pdf-lib';
import { showAlert } from '../ui.js';
import {
  downloadFile,
  formatBytes,
  initializeQpdf,
  readFileAsArrayBuffer,
} from '../utils/helpers.js';
import { icons, createIcons } from 'lucide';
import { ChangePermissionsState, QpdfInstanceExtended } from '@/types';

function message(key: string, fallback: string) {
  return (
    t('tools:changePermissions.' + key, { defaultValue: fallback }) || fallback
  );
}

const pageState: ChangePermissionsState = {
  file: null,
};

function resetState() {
  pageState.file = null;

  const fileDisplayArea = document.getElementById('file-display-area');
  if (fileDisplayArea) fileDisplayArea.innerHTML = '';

  const toolOptions = document.getElementById('tool-options');
  if (toolOptions) toolOptions.classList.add('hidden');

  const fileInput = document.getElementById('file-input') as HTMLInputElement;
  if (fileInput) fileInput.value = '';

  const newUserPassword = document.getElementById(
    'new-user-password'
  ) as HTMLInputElement;
  if (newUserPassword) newUserPassword.value = '';

  const newOwnerPassword = document.getElementById(
    'new-owner-password'
  ) as HTMLInputElement;
  if (newOwnerPassword) newOwnerPassword.value = '';
}

async function updateUI() {
  const fileDisplayArea = document.getElementById('file-display-area');
  const toolOptions = document.getElementById('tool-options');

  if (!fileDisplayArea) return;

  fileDisplayArea.innerHTML = '';

  if (pageState.file) {
    const fileDiv = document.createElement('div');
    fileDiv.className =
      'flex items-center justify-between bg-gray-700 p-3 rounded-lg text-sm';

    const infoContainer = document.createElement('div');
    infoContainer.className = 'flex flex-col overflow-hidden';

    const nameSpan = document.createElement('div');
    nameSpan.className = 'truncate font-medium text-gray-200 text-sm mb-1';
    nameSpan.textContent = pageState.file.name;

    const metaSpan = document.createElement('div');
    metaSpan.className = 'text-xs text-gray-400';
    metaSpan.textContent = formatBytes(pageState.file.size);

    infoContainer.append(nameSpan, metaSpan);

    const removeBtn = document.createElement('button');
    removeBtn.className = 'ml-4 text-red-400 hover:text-red-300 flex-shrink-0';
    removeBtn.innerHTML = '<i data-lucide="trash-2" class="w-4 h-4"></i>';
    removeBtn.onclick = function () {
      resetState();
    };

    fileDiv.append(infoContainer, removeBtn);
    fileDisplayArea.appendChild(fileDiv);
    createIcons({ icons });

    if (toolOptions) toolOptions.classList.remove('hidden');
  } else {
    if (toolOptions) toolOptions.classList.add('hidden');
  }
}

function handleFileSelect(files: FileList | null) {
  if (files && files.length > 0) {
    const file = files[0];
    if (
      file.type === 'application/pdf' ||
      file.name.toLowerCase().endsWith('.pdf')
    ) {
      pageState.file = file;
      updateUI();
    }
  }
}

async function changePermissions() {
  if (!pageState.file) {
    showAlert(
      message('noFile', 'No File'),
      message('choose', 'Please upload a PDF file first.')
    );
    return;
  }

  const newUserPassword =
    (document.getElementById('new-user-password') as HTMLInputElement)?.value ||
    '';
  const newOwnerPassword =
    (document.getElementById('new-owner-password') as HTMLInputElement)
      ?.value || '';

  if (!newOwnerPassword) {
    showAlert(
      message('required', 'Owner Password Required'),
      message(
        'requiredText',
        'An owner password is required when setting permissions'
      )
    );
    return;
  }

  const inputPath = '/input.pdf';
  const outputPath = '/output.pdf';
  let qpdf: QpdfInstanceExtended;

  const loaderModal = document.getElementById('loader-modal');
  const loaderText = document.getElementById('loader-text');

  try {
    if (loaderModal) loaderModal.classList.remove('hidden');
    if (loaderText)
      loaderText.textContent = message('reading', 'Reading PDF...');
    const fileBuffer = await readFileAsArrayBuffer(pageState.file);
    const uint8Array = new Uint8Array(fileBuffer as ArrayBuffer);
    // Inspect the original bytes before any repair or permissions operation.
    const input = await PDFDocument.load(uint8Array, {
      ignoreEncryption: true,
    });
    if (input.isEncrypted) {
      showAlert(
        message('protected', 'Protected PDF'),
        message(
          'protectedText',
          'Use an unencrypted original you are authorized to manage.'
        )
      );
      return;
    }
    qpdf = await initializeQpdf();
    qpdf.FS.writeFile(inputPath, uint8Array);
    const args = [
      inputPath,
      '--encrypt',
      newUserPassword,
      newOwnerPassword,
      '256',
    ];

    const allowPrinting = (
      document.getElementById('allow-printing') as HTMLInputElement
    )?.checked;
    const allowCopying = (
      document.getElementById('allow-copying') as HTMLInputElement
    )?.checked;
    const allowModifying = (
      document.getElementById('allow-modifying') as HTMLInputElement
    )?.checked;
    const allowAnnotating = (
      document.getElementById('allow-annotating') as HTMLInputElement
    )?.checked;
    const allowFillingForms = (
      document.getElementById('allow-filling-forms') as HTMLInputElement
    )?.checked;
    const allowDocumentAssembly = (
      document.getElementById('allow-document-assembly') as HTMLInputElement
    )?.checked;

    if (!allowCopying) args.push('--extract=n');
    if (!allowPrinting) args.push('--print=none');
    if (!allowAnnotating) args.push('--annotate=n');
    if (!allowDocumentAssembly) args.push('--assemble=n');
    if (!allowFillingForms) args.push('--form=n');
    if (!allowModifying) args.push('--modify-other=n');

    args.push('--', outputPath);
    const status = qpdf.callMain(args);
    if (status && status !== 3) throw new Error('Permission settings failed');

    if (loaderText)
      loaderText.textContent = message('preparing', 'Preparing download...');
    const outputFile = qpdf.FS.readFile(outputPath, { encoding: 'binary' });

    if (!outputFile || outputFile.length === 0) {
      throw new Error('Processing resulted in an empty file.');
    }

    const blob = new Blob([new Uint8Array(outputFile)], {
      type: 'application/pdf',
    });
    downloadFile(blob, pageState.file.name);

    if (loaderModal) loaderModal.classList.add('hidden');

    showAlert(
      message('success', 'Success'),
      message('done', 'PDF permissions changed successfully!'),
      'success',
      () => {
        resetState();
      }
    );
  } catch {
    showAlert(
      message('failed', 'Processing Failed'),
      message(
        'retry',
        'Choose a valid, unencrypted PDF you are authorized to manage.'
      )
    );
  } finally {
    if (loaderModal) loaderModal.classList.add('hidden');
    try {
      if (qpdf?.FS) {
        try {
          qpdf.FS.unlink(inputPath);
        } catch (e) {
          console.warn('Failed to unlink input file from WASM FS', e);
        }
        try {
          qpdf.FS.unlink(outputPath);
        } catch (e) {
          console.warn('Failed to unlink output file from WASM FS', e);
        }
      }
    } catch (cleanupError) {
      console.warn('Failed to cleanup WASM FS:', cleanupError);
    }
  }
}

document.addEventListener('DOMContentLoaded', function () {
  const fileInput = document.getElementById('file-input') as HTMLInputElement;
  const dropZone = document.getElementById('drop-zone');
  const processBtn = document.getElementById('process-btn');
  const backBtn = document.getElementById('back-to-tools');

  if (backBtn) {
    backBtn.addEventListener('click', function () {
      window.location.href = import.meta.env.BASE_URL;
    });
  }

  if (fileInput && dropZone) {
    fileInput.addEventListener('change', function (e) {
      handleFileSelect((e.target as HTMLInputElement).files);
    });

    dropZone.addEventListener('dragover', function (e) {
      e.preventDefault();
      dropZone.classList.add('bg-gray-700');
    });

    dropZone.addEventListener('dragleave', function (e) {
      e.preventDefault();
      dropZone.classList.remove('bg-gray-700');
    });

    dropZone.addEventListener('drop', function (e) {
      e.preventDefault();
      dropZone.classList.remove('bg-gray-700');
      const files = e.dataTransfer?.files;
      if (files && files.length > 0) {
        const pdfFiles = Array.from(files).filter(function (f) {
          return (
            f.type === 'application/pdf' ||
            f.name.toLowerCase().endsWith('.pdf')
          );
        });
        if (pdfFiles.length > 0) {
          const dataTransfer = new DataTransfer();
          dataTransfer.items.add(pdfFiles[0]);
          handleFileSelect(dataTransfer.files);
        }
      }
    });

    fileInput.addEventListener('click', function () {
      fileInput.value = '';
    });
  }

  if (processBtn) {
    processBtn.addEventListener('click', changePermissions);
  }
});
