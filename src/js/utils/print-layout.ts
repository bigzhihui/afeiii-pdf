import { degrees, type PDFPage } from 'pdf-lib';

// Work from the lower left of the visible, upright page. PDF coordinates
// are relative to the original media, before the viewer applies /Rotate.
export function printFrame(page: PDFPage) {
  const m = page.getMediaBox();
  const c = page.getCropBox();
  const left = Math.max(m.x, c.x);
  const bottom = Math.max(m.y, c.y);
  const right = Math.min(m.x + m.width, c.x + c.width);
  const top = Math.min(m.y + m.height, c.y + c.height);
  const angle = ((page.getRotation().angle % 360) + 360) % 360;
  if (right <= left || top <= bottom) throw new Error('Empty page crop.');
  const sideways = angle === 90 || angle === 270;
  const width = sideways ? top - bottom : right - left;
  const height = sideways ? right - left : top - bottom;
  function point(x: number, y: number) {
    switch (angle) {
      case 90:
        return { x: right - y, y: bottom + x };
      case 180:
        return { x: right - x, y: top - y };
      case 270:
        return { x: left + y, y: top - x };
      default:
        return { x: left + x, y: bottom + y };
    }
  }
  return { width, height, angle, point, box: { left, bottom, right, top } };
}

export function splitVisiblePage(
  source: PDFPage,
  halves: PDFPage[],
  vertical: boolean
) {
  const { width, height, point } = printFrame(source);
  const w = vertical ? width / 2 : width;
  const h = vertical ? height : height / 2;
  halves.forEach((page, i) => {
    const x = vertical ? i * w : 0;
    const y = vertical ? 0 : (1 - i) * h;
    const a = point(x, y),
      b = point(x + w, y + h);
    page.setCropBox(
      Math.min(a.x, b.x),
      Math.min(a.y, b.y),
      Math.abs(a.x - b.x),
      Math.abs(a.y - b.y)
    );
  });
}

export async function placePrintPage(
  source: PDFPage,
  output: PDFPage,
  cell: { x: number; y: number; width: number; height: number }
) {
  const frame = printFrame(source);
  const scale = Math.min(cell.width / frame.width, cell.height / frame.height);
  const width = frame.width * scale,
    height = frame.height * scale;
  const x = cell.x + (cell.width - width) / 2,
    y = cell.y + (cell.height - height) / 2;
  if (source.node.Contents()) {
    const image = await output.doc.embedPage(source, frame.box);
    // The embedded crop starts at its unrotated lower left.
    output.drawPage(image, {
      x: x + ([180, 270].includes(frame.angle) ? width : 0),
      y: y + ([90, 180].includes(frame.angle) ? height : 0),
      xScale: scale,
      yScale: scale,
      rotate: degrees(-frame.angle),
    });
  }
  return { x, y, width, height };
}

export function bookletPage(side: number, column: number, padded: number) {
  const first = 2 * Math.floor(side / 2) + 1;
  return side % 2 === 0
    ? column === 0
      ? padded - first + 1
      : first
    : column === 0
      ? first + 1
      : padded - first;
}
