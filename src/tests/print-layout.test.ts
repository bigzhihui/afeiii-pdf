import {
  bookletPage,
  printFrame,
  splitVisiblePage,
  placePrintPage,
} from '../js/utils/print-layout';
import { expect, it } from 'vitest';
import { PDFDocument, degrees } from 'pdf-lib';
import { fixPageSize, rotatePdfPages } from '../js/utils/pdf-operations';

it.each([0, -1, NaN])('rejects invalid custom dimensions %s', async (width) => {
  const doc = await PDFDocument.create();
  doc.addPage().drawText('Sheet');
  await expect(
    fixPageSize(await doc.save(), {
      targetSize: 'Custom',
      orientation: 'auto',
      scalingMode: 'fit',
      backgroundColor: { r: 1, g: 1, b: 1 },
      customWidth: width,
      customHeight: 11,
      customUnits: 'in',
    })
  ).rejects.toThrow(/positive/);
});

it('quarter turns preserve form fields and compose with existing rotation', async () => {
  const doc = await PDFDocument.create();
  const page = doc.addPage();
  page.setRotation(degrees(270));
  const field = doc.getForm().createTextField('recipient');
  field.addToPage(page);
  field.setText('Demo Alex');
  doc.addPage();
  const output = await PDFDocument.load(
    await rotatePdfPages(await doc.save(), [90, -90])
  );
  expect(output.getForm().getTextField('recipient').getText()).toBe(
    'Demo Alex'
  );
  expect(output.getPages().map((p) => p.getRotation().angle)).toEqual([0, 270]);
});

it.each([0, 90, 180, 270])(
  'fits only the visible box with rotation %i',
  async (angle) => {
    const doc = await PDFDocument.create();
    const page = doc.addPage([400, 600]);
    page.drawText('outside', { x: 10, y: 10 });
    page.setCropBox(40, 60, 300, 440);
    page.setRotation(degrees(angle));
    const out = await PDFDocument.load(
      await fixPageSize(await doc.save(), {
        targetSize: 'A4',
        orientation: 'auto',
        scalingMode: 'fit',
        backgroundColor: { r: 1, g: 1, b: 1 },
      })
    );
    expect(out.getPage(0).getRotation().angle).toBe(angle);
    expect(
      out.context
        .enumerateIndirectObjects()
        .some(([, obj]) => obj.toString().includes('/BBox [ 40 60 340 500 ]'))
    ).toBe(true);
  }
);

it.each([0, 90, 180, 270])(
  'keeps visible left and top halves first at %i degrees',
  async (angle) => {
    const doc = await PDFDocument.create();
    const p = doc.addPage([400, 600]);
    p.setCropBox(40, 60, 300, 440);
    p.setRotation(degrees(angle));
    const frame = printFrame(p);
    expect([frame.width, frame.height]).toEqual(
      angle % 180 ? [440, 300] : [300, 440]
    );
    for (const vertical of [true, false]) {
      const halves = [doc.addPage([400, 600]), doc.addPage([400, 600])];
      splitVisiblePage(p, halves, vertical);
      const boxes = halves.map((h) => h.getCropBox());
      const axis = (vertical ? angle % 180 === 0 : angle % 180 !== 0)
        ? 'x'
        : 'y';
      const reversed = vertical ? angle >= 180 : angle === 0 || angle === 270;
      const limits = axis === 'x' ? [40, 190] : [60, 280];
      expect(boxes.map((r) => r[axis])).toEqual(
        reversed ? limits.reverse() : limits
      );
      expect(boxes[0].width * boxes[0].height).toBe(66000);
    }
  }
);
it('leaves a content-free page in its assigned slot', async () => {
  const source = await PDFDocument.create(),
    out = await PDFDocument.create();
  await placePrintPage(source.addPage([200, 300]), out.addPage(), {
    x: 0,
    y: 0,
    width: 200,
    height: 300,
  });
  expect((await PDFDocument.load(await out.save())).getPageCount()).toBe(1);
});
it('pairs outer and inner booklet sides before six-page padding is hidden', () => {
  expect(
    [0, 1, 2, 3].map((side) => [0, 1].map((col) => bookletPage(side, col, 8)))
  ).toEqual([
    [8, 1],
    [2, 7],
    [6, 3],
    [4, 5],
  ]);
});
