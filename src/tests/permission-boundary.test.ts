import { expect, it, vi } from 'vitest';
import { PDFDocument } from 'pdf-lib';
import { showAlert } from '../js/ui.js';
import { initializeQpdf, downloadFile } from '../js/utils/helpers.js';
import '../js/logic/change-permissions-page.js';

vi.mock('../js/ui.js', () => ({ showAlert: vi.fn() }));
vi.mock('../js/utils/helpers.js', () => ({
  downloadFile: vi.fn(),
  initializeQpdf: vi.fn(),
  readFileAsArrayBuffer: async () => new ArrayBuffer(8),
  formatBytes: () => '8 B',
}));

it('requires an owner password and rejects protected input before starting the PDF engine', async () => {
  document.body.innerHTML = `
    <input type="file" id="file-input"><div id="drop-zone"></div>
    <div id="file-display-area"></div><input id="new-owner-password">
    <button id="process-btn">Apply</button>`;
  document.dispatchEvent(new Event('DOMContentLoaded'));
  const file = document.querySelector<HTMLInputElement>('#file-input')!;
  Object.defineProperty(file, 'files', {
    value: [new File(['sample'], 'sample.pdf', { type: 'application/pdf' })],
  });
  file.dispatchEvent(new Event('change'));
  const apply = document.querySelector<HTMLButtonElement>('#process-btn')!;
  apply.click();
  expect(showAlert).toHaveBeenCalledWith(
    'Owner Password Required',
    expect.any(String)
  );
  expect(initializeQpdf).not.toHaveBeenCalled();
  const input = await PDFDocument.create();
  Object.defineProperty(input, 'isEncrypted', { value: true });
  vi.spyOn(PDFDocument, 'load').mockResolvedValueOnce(input);
  document.querySelector<HTMLInputElement>('#new-owner-password')!.value =
    'test-only';
  apply.click();
  await vi.waitFor(() =>
    expect(showAlert).toHaveBeenCalledWith('Protected PDF', expect.any(String))
  );
  expect(initializeQpdf).not.toHaveBeenCalled();
  expect(downloadFile).not.toHaveBeenCalled();
  vi.restoreAllMocks();
});
