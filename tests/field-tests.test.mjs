import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { JSDOM } from 'jsdom';
import JSZip from 'jszip';
import XLSX from 'xlsx';
import {
  PDFDocument,
  PDFName,
  PDFDict,
  PDFArray,
  PDFRawStream,
  decodePDFRawStream,
} from 'pdf-lib';

const fixtures = (file) => readFileSync(join('dist/field-tests', file));
const result = (file) =>
  process.env.PDF_BROWSER_RESULTS
    ? readFileSync(join(process.env.PDF_BROWSER_RESULTS, file))
    : fixtures(file);

const pageCases = {
  'page-numbers': ['walk.pdf', 'walk-page-numbers.pdf'],
  'header-footer': ['walk.pdf', 'walk-header-footer.pdf'],
  'alternate-merge': [
    'walk-fronts.pdf',
    'walk-alternate-merge.pdf',
    'walk-backs.pdf',
  ],
  'divide-pages': ['walk-spreads.pdf', 'walk-divide-pages.pdf'],
  'n-up-pdf': ['walk.pdf', 'walk-n-up-pdf.pdf'],
  'pdf-booklet': ['walk.pdf', 'walk-pdf-booklet.pdf'],
  'jpg-to-pdf': ['pier.jpg', 'pier-photo.pdf', 'pier-photo-medium.pdf'],
  'png-to-pdf': ['pier.png', 'pier-print.pdf', 'pier-print-high.pdf'],
  'webp-to-pdf': ['pier.webp', 'pier-card.pdf', 'pier-card-medium.pdf'],
  'pdf-to-bmp': ['bay-12.pdf', 'dispatch.bmp'],
  'pdf-to-webp': ['bay-12.pdf', 'dispatch.webp', 'dispatch-45.webp'],
  'pdf-to-tiff': ['bay-12.pdf', 'dispatch.tiff', 'dispatch-72.tiff'],
  'compare-pdfs': ['bay-12.pdf', 'bay-comparison.pdf', 'bay-18.pdf'],
  'remove-blank-pages': ['bay-scan.pdf', 'bay-kept.pdf'],
  'repair-pdf': ['bay-damaged.pdf', 'bay-repaired.pdf', 'bay-12.pdf'],
  'form-creator': ['bay-12.pdf', 'bay-form.pdf'],
  'pdf-to-pdfa': ['bay-12.pdf', 'bay-archive.pdf'],
  'markdown-to-pdf': ['bay-notes.md', 'bay-notes.pdf'],
  'fix-page-size': ['mixed-paper.pdf', 'a4-fit.pdf', 'a4-fill.pdf'],
  'crop-pdf': ['mixed-paper.pdf', 'crop-box.pdf'],
  'rotate-pdf': ['mixed-paper.pdf', 'rotate-one.pdf', 'rotate-all.pdf'],
  'sign-pdf': ['handoff.pdf', 'signed-mark.pdf', 'signed-flat.pdf'],
  'form-filler': ['fillable.pdf', 'filled.pdf', 'handoff.pdf'],
  'add-watermark': [
    'mixed-paper.pdf',
    'review-text.pdf',
    'review-image.pdf',
    'demo-mark.png',
  ],
  'pdf-to-excel': ['dispatch.pdf', 'pdf-to-excel.xlsx'],
  'pdf-to-csv': ['dispatch.pdf', 'pdf-to-csv.csv'],
  'extract-tables': ['dispatch.pdf', 'extract-tables.zip', 'review.pdf'],
  'sanitize-pdf': ['review.pdf', 'sanitize-pdf.pdf'],
  'flatten-pdf': ['review.pdf', 'flatten-pdf.pdf'],
  'remove-metadata': ['review.pdf', 'remove-metadata.pdf'],
  'remove-annotations': ['review.pdf', 'remove-annotations.pdf'],
  'json-to-pdf': ['mixed-paper.json', 'restored-paper.pdf', 'mixed-paper.pdf'],

  'pdf-to-text': ['bulletin.pdf', 'bulletin.txt', 'scan-only.pdf'],
  'pdf-to-png': ['postcard.pdf', 'postcard-2x.png', 'postcard-1x.png'],
  'extract-images': ['postcard.pdf', 'extract-images.zip', 'bulletin.pdf'],
  'extract-pages': ['packet.pdf', 'extract-pages.zip'],
  'delete-pages': ['packet.pdf', 'delete-pages.pdf'],
  'organize-pdf': ['packet.pdf', 'organize-pdf.pdf'],
};

const clean = (node) => node.textContent.replace(/\s+/g, ' ').trim();

for (const [slug, files] of Object.entries(pageCases)) {
  test(slug + ' has matching downloads, instructions and FAQ', () => {
    const dom = new JSDOM(readFileSync('dist/' + slug + '.html', 'utf8'));
    const doc = dom.window.document;
    assert.equal(doc.querySelectorAll('[data-field-test]').length, 1);
    const section = doc.querySelector('[data-field-test]');
    const canonical = 'https://pdf.afeiii.com/' + slug;
    assert.equal(doc.querySelector('link[rel="canonical"]').href, canonical);
    assert.doesNotMatch(
      doc.querySelector('meta[name="robots"]').content,
      /noindex/
    );
    assert.ok(
      readFileSync('dist/sitemap.xml', 'utf8').includes(
        '<loc>' + canonical + '</loc>'
      )
    );
    assert.equal(
      doc.querySelector('script[src*="adsbygoogle"], ins.adsbygoogle'),
      null
    );
    const downloads = [...section.querySelectorAll('a[download]')].map((a) =>
      a.getAttribute('href')
    );
    assert.deepEqual(
      downloads,
      files.map((name) => '/field-tests/' + name)
    );
    for (const path of downloads) assert.ok(readFileSync('dist' + path).length);
    const img = section.querySelector('img');
    assert.equal(img.src, '/field-tests/' + slug + '.png');
    const image = fixtures(slug + '.png');
    assert.equal(image.readUInt32BE(16), img.width);
    assert.equal(image.readUInt32BE(20), img.height);
    assert.ok(img.alt && clean(section.querySelector('h3 + p')).length > 80);
    const related = doc.querySelector(
      '[data-i18n="relatedTools.title"]'
    ).nextElementSibling;
    const targets = [...related.querySelectorAll('a')];
    assert.equal(targets.length, 2);
    for (const link of targets)
      assert.ok(
        clean(link) && readFileSync('dist' + link.href + '.html').length
      );
    const faq = [...doc.querySelectorAll('.faq-list .faq-d-a')];
    assert.equal(
      faq.length,
      ['pdf-to-excel', 'json-to-pdf', 'pdf-to-webp'].includes(slug) ? 7 : 8
    );
    const schema = [
      ...doc.querySelectorAll('script[type="application/ld+json"]'),
    ].map((s) => JSON.parse(s.textContent));
    for (const item of schema.filter((s) => s['@type'] === 'FAQPage')) {
      assert.deepEqual(
        item.mainEntity.map((q) => q.acceptedAnswer.text),
        faq.map(clean)
      );
    }
    assert.ok(schema.some((s) => s['@type'] === 'FAQPage'));
    const steps = doc
      .querySelector('[data-i18n="howItWorks.title"]')
      .parentElement.querySelectorAll('h3');
    assert.equal(steps.length, 3);
    assert.deepEqual(
      schema.find((s) => s['@type'] === 'HowTo').step.map((s) => s.name),
      [...steps].map(clean)
    );
    dom.window.close();
  });
}

test('three table formats preserve the same rows, punctuation and IDs', async () => {
  const book = XLSX.read(result('pdf-to-excel.xlsx'));
  const zip = await JSZip.loadAsync(result('extract-tables.zip'));
  assert.deepEqual(book.SheetNames, ['Table 1 (Page 1)', 'Table 2 (Page 2)']);
  assert.equal(Object.keys(zip.files).length, 2);
  const header = ['ID', 'City', 'Qty', 'Note'];
  const rows = [
    [
      header,
      ['00127', '杭州', '3', 'Box, blue'],
      ['00384', '苏州', '8', 'Label "B"'],
    ],
    [
      header,
      ['00516', '宁波', '6', 'Box, grey'],
      ['00602', '上海', '4', 'Pickup'],
    ],
  ];
  for (const [i, name] of book.SheetNames.entries()) {
    assert.deepEqual(
      XLSX.utils.sheet_to_json(book.Sheets[name], { header: 1 }),
      rows[i]
    );
    const table = zip.file('table_' + (i + 1) + '_page' + (i + 1) + '.json');
    assert.deepEqual(JSON.parse(await table.async('string')), rows[i]);
  }
  const csv = result('pdf-to-csv.csv');
  assert.equal(csv.length, 138);
  assert.deepEqual(
    XLSX.utils.sheet_to_json(
      XLSX.read(csv.toString(), { type: 'string', raw: true }).Sheets.Sheet1,
      { header: 1 }
    ),
    rows.flat()
  );
});

test('form, author and annotation changes are independent', async () => {
  for (const [file, fields, author, types] of [
    ['review.pdf', 1, 'North Desk Demo', ['/Widget', '/Link', '/Highlight']],
    ['sanitize-pdf.pdf', 0, '', ['/Link']],
    ['flatten-pdf.pdf', 0, 'North Desk Demo', ['/Link', '/Highlight']],
    ['remove-metadata.pdf', 1, '', ['/Widget', '/Link', '/Highlight']],
  ]) {
    const pdf = await PDFDocument.load(
      file === 'review.pdf' ? fixtures(file) : result(file),
      { updateMetadata: false }
    );
    assert.equal(pdf.getPageCount(), 1);
    assert.equal(pdf.getAuthor() || '', author);
    assert.equal(pdf.getForm().getFields().length, fields);
    if (fields)
      assert.equal(pdf.getForm().getTextField('reviewer').getText(), 'Alex');
    const annotations = pdf
      .getPage(0)
      .node.Annots()
      .asArray()
      .map((ref) => pdf.context.lookup(ref, PDFDict));
    const subtype = (obj) => obj.get(PDFName.of('Subtype')).toString();
    assert.deepEqual(annotations.map(subtype).sort(), types.sort());
    const action = annotations
      .find((obj) => subtype(obj) === '/Link')
      .lookup(PDFName.of('A'), PDFDict);
    assert.equal(
      action.lookup(PDFName.of('URI')).decodeText(),
      'https://example.org/'
    );
  }
});

function dimensions(png) {
  assert.equal(png.slice(1, 4).toString(), 'PNG');
  return [png.readUInt32BE(16), png.readUInt32BE(20)];
}

test('station text and page rendering differ from bitmap extraction', async () => {
  const txt = result('bulletin.txt');
  assert.equal(txt.length, 105);
  assert.match(
    txt.toString(),
    /L1 +Arrival\nL2 +Gate 8\nR1 +Return\nR2 +Gate 3\n杭州东站 +上海虹桥/
  );
  assert.deepEqual(dimensions(result('postcard-1x.png')), [420, 300]);
  assert.deepEqual(dimensions(result('postcard-2x.png')), [840, 600]);
  const zip = await JSZip.loadAsync(result('extract-images.zip'));
  assert.deepEqual(Object.keys(zip.files), ['image_1.png']);
  assert.deepEqual(
    dimensions(await zip.file('image_1.png').async('nodebuffer')),
    [320, 160]
  );
});

async function sheetContents(bytes) {
  const pdf = await PDFDocument.load(bytes);
  return pdf
    .getPages()
    .map((p) =>
      Buffer.from(decodePDFRawStream(p.node.Contents()).decode()).toString()
    );
}

test('packet operations preserve original page streams, including blank page 3', async () => {
  const source = await sheetContents(fixtures('packet.pdf'));
  assert.equal(source.length, 5);
  assert.doesNotMatch(source[2], /Tj/);
  assert.deepEqual(await sheetContents(result('delete-pages.pdf')), [
    source[1],
    source[3],
    source[4],
  ]);
  assert.deepEqual(await sheetContents(result('organize-pdf.pdf')), [
    source[4],
    source[1],
    source[3],
    source[0],
    source[2],
  ]);
  const zip = await JSZip.loadAsync(result('extract-pages.zip'));
  assert.deepEqual(
    Object.keys(zip.files),
    [2, 3, 5].map((n) => 'packet_page_' + n + '.pdf')
  );
  for (const n of [2, 3, 5]) {
    const bytes = await zip
      .file('packet_page_' + n + '.pdf')
      .async('nodebuffer');
    assert.deepEqual(await sheetContents(bytes), [source[n - 1]]);
  }
});

function operators(page) {
  const stream = page.node.Contents();
  const parts = stream instanceof PDFArray ? stream.asArray() : [stream];
  return parts
    .map((part) =>
      Buffer.from(
        decodePDFRawStream(page.doc.context.lookup(part)).decode()
      ).toString()
    )
    .join('\n');
}

test('A4 Fit and Fill use different scales on Letter', async () => {
  for (const [name, scale] of [
    ['a4-fit.pdf', 0.97268],
    ['a4-fill.pdf', 1.06299],
  ]) {
    const doc = await PDFDocument.load(result(name));
    assert.equal(doc.getPageCount(), 2);
    for (const p of doc.getPages())
      assert.deepEqual(p.getSize(), { width: 595.28, height: 841.89 });
    const match = operators(doc.getPage(1)).match(
      /(\d+\.\d+) 0 0 \d+\.\d+ 0 0 cm/
    );
    assert.ok(Math.abs(Number(match[1]) - scale) < 0.0001);
  }
});

test('crop box hides the note and keeps Letter untouched', async () => {
  const doc = await PDFDocument.load(result('crop-box.pdf'));
  const first = doc.getPage(0);
  const box = first.getCropBox();
  assert.ok(
    box.y > 30 &&
      Math.abs(box.width - 476) < 2 &&
      Math.abs(box.height - 674) < 2
  );
  assert.match(operators(first), /ND-042/);
  assert.deepEqual(doc.getPage(1).getSize(), { width: 612, height: 792 });
  if (process.env.PDF_BROWSER_RESULTS) {
    const flat = await PDFDocument.load(result('raster-crop.pdf'));
    const page = flat.getPage(0);
    assert.ok(
      Math.abs(page.getWidth() - box.width) < 1 &&
        Math.abs(page.getHeight() - box.height) < 1
    );
    assert.doesNotMatch(operators(page), /ND-042/);
    assert.match(operators(page), /\/Image-\d+ Do/);
    assert.match(operators(flat.getPage(1)), /ND-042/);
  }
});

test('batch and single turns change the intended pages', async () => {
  for (const [name, angles] of [
    ['rotate-one.pdf', [0, 90]],
    ['rotate-all.pdf', [90, 90]],
  ]) {
    const doc = await PDFDocument.load(result(name));
    assert.deepEqual(
      doc.getPages().map((p) => p.getRotation().angle),
      angles
    );
    assert.equal(doc.getPage(1).getWidth(), 612);
  }
});

test('visible mark is a stamp before flattening and painted content afterwards', async () => {
  const marked = await PDFDocument.load(result('signed-mark.pdf'));
  const annotations = marked.getPage(0).node.Annots();
  assert.equal(annotations.size(), 1);
  assert.equal(
    annotations.lookup(0, PDFDict).get(PDFName.of('Subtype')).toString(),
    '/Stamp'
  );
  const flat = await PDFDocument.load(result('signed-flat.pdf'));
  assert.equal(flat.getPage(0).node.Annots()?.size() ?? 0, 0);
  assert.match(operators(flat.getPage(0)), /\/FlatAnnot-\d+ Do/);
});

test('both saved form values survive and the plain copy has no fields', async () => {
  const fields = (await PDFDocument.load(result('filled.pdf'))).getForm();
  assert.equal(fields.getFields().length, 2);
  assert.equal(fields.getTextField('recipient').getText(), 'Demo Alex');
  assert.ok(fields.getCheckBox('demo').isChecked());
  assert.equal(
    (await PDFDocument.load(fixtures('handoff.pdf'))).getForm().getFields()
      .length,
    0
  );
});

test('both watermark modes leave the cover clear', async () => {
  for (const file of ['review-image.pdf', 'review-text.pdf']) {
    const doc = await PDFDocument.load(result(file));
    assert.equal(doc.getPageCount(), 2);
    assert.doesNotMatch(operators(doc.getPage(0)), /\/Image-/);
    assert.match(operators(doc.getPage(1)), /\/Image-\d+ Do/);
    assert.match(operators(doc.getPage(1)), /Route 27/);
  }
});

async function storedData(file) {
  const pdf = await PDFDocument.load(result(file), { updateMetadata: false });
  return pdf.context
    .enumerateIndirectObjects()
    .map(([, obj]) =>
      obj instanceof PDFRawStream
        ? Buffer.from(decodePDFRawStream(obj).decode()).toString()
        : obj.toString()
    )
    .join(' ');
}
test('cleaned copy contains no detached review note', async () => {
  assert.match(await storedData('remove-metadata.pdf'), /Check the reference/);
  assert.doesNotMatch(
    await storedData('sanitize-pdf.pdf'),
    /Check the reference|\/Highlight/
  );
});
if (process.env.PDF_BROWSER_RESULTS) {
  test('document properties and binary attachments follow separate settings', async () => {
    for (const slug of ['sanitize-pdf', 'remove-metadata']) {
      const data = await storedData('private-' + slug + '.pdf');
      assert.doesNotMatch(data, /AuditMetadataExample/);
      for (const marker of ['AuditAttachmentExample', 'Check the reference']) {
        assert.equal(data.includes(marker), slug === 'remove-metadata', marker);
      }
    }
  });
  test('page navigation and A4 export preserve visible bounds', async () => {
    const edited = await PDFDocument.load(result('crop-edited.pdf'));
    assert.ok(edited.getPage(0).getCropBox().x > 60);
    assert.deepEqual(
      edited.getPage(1).getCropBox(),
      edited.getPage(1).getMediaBox()
    );
    const cropped = await PDFDocument.load(result('crop-second.pdf'));
    assert.deepEqual(
      cropped.getPage(0).getCropBox(),
      cropped.getPage(0).getMediaBox()
    );
    assert.ok(cropped.getPage(1).getCropBox().width < 500);
    const fit = await PDFDocument.load(result('fit-crop-box.pdf'));
    const box = (await PDFDocument.load(fixtures('crop-box.pdf')))
      .getPage(0)
      .getCropBox();
    const forms = fit.context
      .enumerateIndirectObjects()
      .map(([, obj]) => obj)
      .filter(
        (obj) =>
          obj instanceof PDFRawStream &&
          obj.dict.get(PDFName.of('Subtype')) === PDFName.of('Form')
      );
    assert.ok(
      forms.some((form) =>
        form.dict
          .lookup(PDFName.of('BBox'), PDFArray)
          .asArray()
          .every(
            (n, i) =>
              Math.abs(
                n.asNumber() -
                  [box.x, box.y, box.x + box.width, box.y + box.height][i]
              ) < 0.01
          )
      )
    );
    const rotated = await PDFDocument.load(result('fit-rotate-one.pdf'));
    assert.equal(rotated.getPage(1).getRotation().angle, 90);
    assert.ok(rotated.getPage(1).getWidth() < rotated.getPage(1).getHeight());
  });
  test('flattening only page 2 retains selectable cover text', async () => {
    for (const file of ['review-flat.pdf', 'review-individual.pdf']) {
      const doc = await PDFDocument.load(result(file));
      assert.match(operators(doc.getPage(0)), /ND-042/);
      assert.doesNotMatch(operators(doc.getPage(1)), /Route 27/, file);
      assert.match(operators(doc.getPage(1)), /\/Image-\d+ Do/);
    }
  });
}

test('review copy drops the field, link and comment while keeping printed text', async () => {
  const doc = await PDFDocument.load(result('remove-annotations.pdf'));
  assert.equal(doc.getPage(0).node.Annots()?.size() ?? 0, 0);
  assert.equal(doc.catalog.has(PDFName.of('AcroForm')), false);
  assert.match(operators(doc.getPage(0)), /ND-042/);
  assert.match(operators(doc.getPage(0)), /Open example\.org/);
  assert.doesNotMatch(
    await storedData('remove-annotations.pdf'),
    /Check the reference|https:\/\/example\.org|\/URI|\/Link|\/Widget|Alex|0041006c00650078/i
  );
});
test('CPDF round trip retains both page boxes and reference text', async () => {
  const sample = fixtures('mixed-paper.json');
  assert.ok(sample.includes('/CPDFJSONformatversion'));
  const original = await PDFDocument.load(fixtures('mixed-paper.pdf'));
  const outputs = ['restored-paper.pdf'];
  if (process.env.PDF_BROWSER_RESULTS) outputs.push('fresh-paper.pdf');
  for (const name of outputs) {
    const doc = await PDFDocument.load(result(name));
    assert.deepEqual(
      doc.getPages().map((p) => p.getSize()),
      original.getPages().map((p) => p.getSize())
    );
    assert.match(operators(doc.getPage(0)), /ND-042/);
    assert.match(operators(doc.getPage(1)), /Route 27/);
  }
});

test('dispatch outputs preserve the expected content, fields and profile', async () => {
  const { getDocument } = await import('pdfjs-dist/legacy/build/pdf.mjs');
  const folder = process.env.DISPATCH_RESULTS;
  const read = (file) =>
    folder ? readFileSync(join(folder, file)) : fixtures(file);
  async function pages(file) {
    const doc = await getDocument({
      data: new Uint8Array(read(file)),
      verbosity: 0,
    }).promise;
    try {
      const rows = [];
      for (let n = 1; n <= doc.numPages; n++) {
        const page = await doc.getPage(n);
        const content = await page.getTextContent();
        rows.push(
          content.items
            .map((t) => t.str)
            .join(' ')
            .replace(/\s+/g, ' ')
            .trim()
        );
      }
      return rows;
    } finally {
      await doc.destroy();
    }
  }

  const original = fixtures('bay-12.pdf');
  const damaged = fixtures('bay-damaged.pdf');
  assert.equal(original.length, 1871);
  assert.equal(damaged.length, 1865);
  assert.deepEqual(original.subarray(0, damaged.length), damaged);
  assert.equal(original.subarray(damaged.length).toString().trim(), '%%EOF');
  if (!folder) {
    assert.equal(read('bay-repaired.pdf').length, 1643);
    assert.equal(read('bay-archive.pdf').length, 15381);
  }
  assert.match(read('bay-repaired.pdf').toString('latin1'), /%%EOF\s*$/);
  if (folder)
    assert.deepEqual(
      await pages('partial.pdf'),
      await pages('bay-repaired.pdf')
    );
  const comparison = await pages('bay-comparison.pdf');
  assert.equal(comparison.length, 1);
  assert.match(comparison[0], /B4 12 .*B4 18/);
  const kept = await pages('bay-kept.pdf');
  assert.equal(kept.length, 3);
  assert.match(kept[0], /ND-042/);
  assert.equal(kept[1], 'KEEP: signed by Alex');
  assert.match(kept[2], /Delivery receipt/);
  for (const file of ['bay-form.pdf', 'bay-repaired.pdf', 'bay-archive.pdf']) {
    const text = await pages(file);
    assert.equal(text.length, 1);
    assert.match(text[0], /ND-042.*27 B4 12/);
  }
  const form = await PDFDocument.load(read('bay-form.pdf'));
  assert.deepEqual(form.getPage(0).getSize(), { width: 540, height: 360 });
  assert.equal(form.getForm().getFields().length, 1);
  form.getForm().getTextField('Text_1').setText('Rae');
  const saved = await PDFDocument.load(await form.save());
  assert.equal(saved.getForm().getTextField('Text_1').getText(), 'Rae');
  const archive = read('bay-archive.pdf').toString('latin1');
  assert.match(archive, /pdfaid:part=['"]2['"]/);
  assert.match(archive, /pdfaid:conformance=['"]B['"]/);
  assert.match(archive, /\/OutputIntents/);
  const notes = await pages('bay-notes.pdf');
  assert.equal(notes.length, 1);
  assert.match(
    notes[0],
    /Blue labels 8 Green labels 4.*12 cartons.*Reference: ND-042/
  );
});

test('image exports use the advertised encoding, page sizes and density', async () => {
  const { decode } = await import('tiff');
  const folder = process.env.IMAGE_RESULTS;
  const read = (file) =>
    folder ? readFileSync(join(folder, file)) : fixtures(file);
  if (!folder) {
    for (const [file, size] of Object.entries({
      'pier.jpg': 26845,
      'pier.png': 14400,
      'pier.webp': 6054,
      'pier-photo.pdf': 30100,
      'pier-photo-medium.pdf': 17193,
      'pier-print.pdf': 16868,
      'pier-print-high.pdf': 14819,
      'pier-card.pdf': 14769,
      'pier-card-medium.pdf': 16869,
      'dispatch.tiff': 40788,
      'dispatch-72.tiff': 15934,
      'dispatch.webp': 16208,
      'dispatch-45.webp': 10474,
    }))
      assert.equal(fixtures(file).length, size, file);
  }
  for (const [file, width, height, alpha] of [
    ['pier-photo.pdf', 300, 180, false],
    ['pier-photo-medium.pdf', 450, 270, false],
    ['pier-print.pdf', 600, 360, false],
    ['pier-print-high.pdf', 600, 360, true],
    ['pier-card.pdf', 600, 360, true],
    ['pier-card-medium.pdf', 600, 360, false],
  ]) {
    const doc = await PDFDocument.load(read(file));
    assert.equal(doc.getPageCount(), 1);
    const page = doc.getPage(0);
    assert.deepEqual(page.getSize(), { width, height }, file);
    const objects = page.node
      .Resources()
      .lookup(PDFName.of('XObject'), PDFDict);
    const pictures = objects
      .values()
      .map((ref) => doc.context.lookup(ref, PDFRawStream))
      .filter(
        (obj) => obj.dict.get(PDFName.of('Subtype')) === PDFName.of('Image')
      );
    assert.equal(pictures.length, 1, file);
    const picture = pictures[0];
    assert.equal(picture.dict.has(PDFName.of('SMask')), alpha, file);
    if (alpha) {
      const mask = picture.dict.lookup(PDFName.of('SMask'), PDFRawStream);
      const opacity = decodePDFRawStream(mask).decode();
      assert.equal(opacity[0], 0);
      assert.equal(opacity[180 * 600 + 300], 255);
    } else {
      assert.equal(
        picture.dict.get(PDFName.of('Filter')),
        PDFName.of('DCTDecode')
      );
      if (file === 'pier-photo.pdf')
        assert.deepEqual(
          Buffer.from(picture.getContents()),
          fixtures('pier.jpg')
        );
    }
  }
  if (folder) {
    const [fax] = decode(read('fax.tiff'), { ignoreImageData: true });
    assert.deepEqual([fax.bitsPerSample, fax.compression], [1, 4]);
    assert.deepEqual([fax.width, fax.height], [1080, 720]);
  }
  const bmp = read('dispatch.bmp');
  assert.equal(bmp.toString('ascii', 0, 2), 'BM');
  assert.equal(bmp.readUInt32LE(2), bmp.length);
  assert.equal(bmp.length, 2332854);
  assert.equal(bmp.readUInt32LE(10), 54);
  assert.equal(bmp.readUInt32LE(18), 1080);
  assert.equal(bmp.readUInt32LE(22), 720);
  assert.equal(bmp.readUInt16LE(28), 24);
  assert.equal(bmp.readUInt32LE(30), 0);
  // Bottom-up BGR rows. The navy heading and paper must not swap ends.
  assert.deepEqual([...bmp.subarray(54, 57)], [255, 255, 255]);
  assert.deepEqual([...bmp.subarray(-3240, -3237)], [74, 48, 24]);
  for (const [file, dpi] of [
    ['dispatch.tiff', 144],
    ['dispatch-72.tiff', 72],
  ]) {
    const frames = decode(read(file));
    assert.equal(frames.length, 1);
    const image = frames[0];
    assert.deepEqual([image.width, image.height], [7.5 * dpi, 5 * dpi]);
    assert.deepEqual([image.xResolution, image.yResolution], [dpi, dpi]);
    assert.equal(image.compression, 5);
    assert.deepEqual([...image.data.slice(0, 3)], [24, 48, 74]);
  }
  for (const file of ['dispatch.webp', 'dispatch-45.webp']) {
    const bytes = read(file);
    assert.equal(bytes.toString('ascii', 0, 4), 'RIFF');
    assert.equal(bytes.readUInt32LE(4) + 8, bytes.length);
    assert.equal(bytes.toString('ascii', 8, 12), 'WEBP');
    const extended = bytes.toString('ascii', 12, 16) === 'VP8X';
    if (!extended) assert.equal(bytes.toString('ascii', 12, 16), 'VP8 ');
    assert.equal(
      extended ? bytes.readUIntLE(24, 3) + 1 : bytes.readUInt16LE(26) & 0x3fff,
      1080
    );
    assert.equal(
      extended ? bytes.readUIntLE(27, 3) + 1 : bytes.readUInt16LE(28) & 0x3fff,
      720
    );
  }
});

const layouts = {
  'page-numbers': [[1], [2], [3], [4], [5], [6]],
  'header-footer': [[1], [2], [3], [4], [5], [6]],
  'alternate-merge': [[1], [2], [3], [4], [5]],
  'divide-pages': [[1], [2], [3], [4]],
  'n-up-pdf': [
    [1, 2, 3, 4],
    [5, 6, 0, 0],
  ],
  'pdf-booklet': [
    [0, 1],
    [2, 0],
    [6, 3],
    [4, 5],
  ],
};
for (const [slug, sheets] of Object.entries(layouts)) {
  test('print layout ' + slug, async () => {
    const { getDocument, Util } =
      await import('pdfjs-dist/legacy/build/pdf.mjs');
    const file = 'walk-' + slug + '.pdf';
    const data = readFileSync(
      join(process.env.PRINT_RESULTS || 'dist/field-tests', file)
    );
    const doc = await getDocument({ data: new Uint8Array(data), verbosity: 0 })
      .promise;
    try {
      assert.equal(doc.numPages, sheets.length);
      for (const [i, slots] of sheets.entries()) {
        const page = await doc.getPage(i + 1);
        const v = page.getViewport({ scale: 1 });
        assert.deepEqual(
          [v.width, v.height],
          slots.length === 4
            ? [612, 792]
            : slots.length === 2
              ? [792, 612]
              : [300, 420]
        );
        const items = (await page.getTextContent()).items
          .filter((t) => t.str?.trim())
          .map((t) => {
            const [a, b, , , x, y] = Util.transform(v.transform, t.transform);
            return { str: t.str, a, b, x, y, w: t.width };
          });
        const actual = slots.map(() => 0);
        for (const t of items.filter((t) => /^STOP /.test(t.str))) {
          assert.ok(t.a > 0 && Math.abs(t.b) < 0.01, JSON.stringify(t));
          const cell =
            (slots.length > 1 && t.x > v.width / 2 ? 1 : 0) +
            (slots.length === 4 && t.y > v.height / 2 ? 2 : 0);
          assert.equal(actual[cell], 0);
          actual[cell] = Number(t.str.slice(5));
        }
        assert.deepEqual(actual, slots, file + ' side ' + (i + 1));
        function mark(text, x, y) {
          const matches = items.filter((t) => t.str === text);
          assert.equal(matches.length, 1, text);
          const t = matches[0];
          assert.ok(
            t.a > 0 &&
              Math.abs(t.b) < 0.01 &&
              Math.abs(x(t)) < 1 &&
              Math.abs(t.y - y) < 1,
            JSON.stringify(t)
          );
        }
        if (slug === 'page-numbers')
          mark(i + 1 + ' / 6', (t) => t.x + t.w / 2 - 150, 403.2);
        if (slug === 'header-footer') {
          if (i >= 1 && i <= 4) {
            mark('Tide Walk', (t) => t.x - 40, 40);
            mark('Sheet ' + (i + 1) + ' of 6', (t) => t.x + t.w - 260, 380);
          } else
            assert.ok(
              !items.some(
                (t) => t.str === 'Tide Walk' || t.str.startsWith('Sheet ')
              )
            );
        }
      }
    } finally {
      await doc.destroy();
    }
  });
}

if (process.env.PRINT_RESULTS) {
  test('print layout additional settings and repeated filenames', async () => {
    const { getDocument, Util } =
      await import('pdfjs-dist/legacy/build/pdf.mjs');
    for (const [file, expected] of [
      ['three-stacks', [[1], [2], [2], [3], [4], [4], [5]]],
      ['top-first', [[1], [2], [], [3], [4], [], [5], [6]]],
      ['rotated-proof', [[1], [2], [6, 3], [4, 5]]],
      [
        'auto-proof',
        [
          [1, 2],
          [3, 4],
          [5, 6],
        ],
      ],
    ]) {
      const doc = await getDocument({
        data: new Uint8Array(
          readFileSync(join(process.env.PRINT_RESULTS, file + '.pdf'))
        ),
        verbosity: 0,
      }).promise;
      try {
        assert.equal(doc.numPages, expected.length);
        for (const [i, ids] of expected.entries()) {
          const page = await doc.getPage(i + 1);
          const view = page.getViewport({ scale: 1 });
          // PDF.js can return text just beyond a crop, including a baseline at y=-4.
          const words = (await page.getTextContent()).items.filter((t) => {
            if (!t.str?.trim()) return false;
            const [, , , , x, y] = Util.transform(view.transform, t.transform);
            return x >= 0 && x < view.width && y >= 0 && y < view.height;
          });
          const stops = words.filter((t) => /^STOP /.test(t.str));
          assert.deepEqual(
            stops.map((t) => Number(t.str.slice(5))),
            ids,
            file + ' side ' + (i + 1)
          );
          if (file === 'auto-proof') assert.ok(view.width > view.height);
          if (file === 'rotated-proof')
            for (const t of stops)
              assert.ok(Util.transform(view.transform, t.transform)[1] > 0);
          if (file === 'top-first') {
            const half = [1, 2, 4, 5].includes(i);
            assert.equal(view.height, half ? 210 : 420);
            if (half) {
              assert.equal(
                words.some((t) => t.str.includes('TOP')),
                i === 1 || i === 4
              );
              assert.equal(
                words.some((t) => t.str.includes('FIELD GUIDE')),
                i === 2 || i === 5
              );
            }
          }
        }
      } finally {
        await doc.destroy();
      }
    }
  });
}
