import { expect, it, vi } from 'vitest';
import { PDFDocument, PDFDict, PDFName } from 'pdf-lib';
import { flattenAnnotations } from '../js/utils/flatten-annotations';
import {
  defaultSanitizeOptions,
  sanitizePdf,
  removeAllAnnotations,
} from '../js/utils/sanitize';

vi.mock('../js/utils/load-pdf-document.js', () => ({
  loadPdfDocument: (bytes: Uint8Array) => PDFDocument.load(bytes),
}));

async function example() {
  const doc = await PDFDocument.create();
  const page = doc.addPage([300, 200]);
  for (const subtype of ['Link', 'Highlight']) {
    const annot = doc.context.obj({
      Type: 'Annot',
      Subtype: subtype,
      Rect: [10, 20, 155, 50],
      ...(subtype === 'Link'
        ? { Dest: [page.ref, 'Fit'] }
        : { QuadPoints: [10, 50, 155, 50, 10, 20, 155, 20], C: [1, 1, 0] }),
    });
    page.node.addAnnot(doc.context.register(annot));
  }
  return doc;
}

async function types(bytes: Uint8Array) {
  const doc = await PDFDocument.load(bytes);
  return (
    doc
      .getPage(0)
      .node.Annots()
      ?.asArray()
      .map((ref) =>
        doc.context.lookup(ref, PDFDict).get(PDFName.of('Subtype'))?.toString()
      ) ?? []
  );
}

it.each([
  { removeAnnotations: true, removeLinks: false, expected: ['/Link'] },
  { removeAnnotations: false, removeLinks: true, expected: ['/Highlight'] },
  { removeAnnotations: true, removeLinks: true, expected: [] },
  {
    removeAnnotations: false,
    removeLinks: false,
    expected: ['/Link', '/Highlight'],
  },
])(
  'independent cleanup $removeAnnotations / $removeLinks',
  async ({ removeAnnotations, removeLinks, expected }) => {
    const { bytes } = await sanitizePdf(await (await example()).save(), {
      ...defaultSanitizeOptions,
      removeAnnotations,
      removeLinks,
    });
    expect(await types(bytes)).toEqual(expected);
  }
);

it('standalone flatten keeps annotations it cannot paint and reports them', async () => {
  const doc = await example();
  const count = flattenAnnotations(doc, { preserveUnsupported: true });
  expect(await types(await doc.save())).toEqual(['/Link', '/Highlight']);
  expect(count).toBe(2);
});

it('cleanup keeps the field widget usable when Flatten Forms is off', async () => {
  const doc = await example();
  const field = doc.getForm().createTextField('reviewer');
  field.setText('Alex');
  field.addToPage(doc.getPage(0), { x: 5, y: 90, width: 100, height: 25 });
  const { bytes } = await sanitizePdf(await doc.save(), {
    ...defaultSanitizeOptions,
    flattenForms: false,
  });
  expect(await types(bytes)).toEqual(['/Widget']);
  const saved = await PDFDocument.load(bytes);
  expect(saved.getForm().getTextField('reviewer').getText()).toBe('Alex');
});

it.each([true, false])(
  'purges detached streams and respects attachment choices (%s)',
  async (clean) => {
    const doc = await example();
    doc.catalog.set(
      PDFName.of('Metadata'),
      doc.context.register(
        doc.context.stream('PrivateXMP', { Type: 'Metadata', Subtype: 'XML' })
      )
    );
    await doc.attach(
      Uint8Array.from(new TextEncoder().encode('PrivateMemo')),
      'memo.txt'
    );
    const { bytes } = await sanitizePdf(await doc.save(), {
      ...defaultSanitizeOptions,
      removeEmbeddedFiles: clean,
      removeAnnotations: clean,
      removeLinks: false,
    });
    const saved = await PDFDocument.load(bytes);
    const { PDFRawStream, decodePDFRawStream } = await import('pdf-lib');
    const objects = saved.context
      .enumerateIndirectObjects()
      .map(([, obj]) =>
        obj instanceof PDFRawStream
          ? new TextDecoder().decode(decodePDFRawStream(obj).decode())
          : obj.toString()
      )
      .join(' ');
    expect(objects).not.toContain('PrivateXMP');
    expect(objects.includes('PrivateMemo')).toBe(!clean);
    expect(objects.includes('/Highlight')).toBe(!clean);
    expect(objects).toContain('/Link');
  }
);

it('removes annotation objects and form data without losing page content or attachments', async () => {
  const doc = await example();
  const page = doc.getPage(0);
  page.drawText('Visible reference');
  const field = doc.getForm().createTextField('reviewer');
  field.setText('Alex');
  field.addToPage(page);
  await doc.attach(Uint8Array.of(1, 2, 3), 'report.txt');
  const original = await PDFDocument.load(await doc.save());
  const highlight = original.getPage(0).node.Annots()!.get(1);
  original.catalog.set(
    PDFName.of('StructTreeRoot'),
    original.context.obj({ K: [{ Type: 'OBJR', Obj: highlight }] })
  );
  const saved = await PDFDocument.load(await removeAllAnnotations(original));
  expect(saved.getPage(0).node.Annots()).toBeUndefined();
  expect(saved.catalog.has(PDFName.of('AcroForm'))).toBe(false);
  expect(saved.getPage(0).node.Contents()).toBeDefined();
  const objects = saved.context
    .enumerateIndirectObjects()
    .map(([, obj]) => obj.toString())
    .join(' ');
  expect(objects).not.toMatch(
    /\/(Widget|Highlight|Link)|reviewer|0041006c00650078/i
  );
  expect(objects).toContain('/EmbeddedFiles');
});
