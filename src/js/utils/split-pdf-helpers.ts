import type { QpdfInstanceExtended } from '@/types';

export function parseRangeGroups(
  input: string,
  totalPages: number
): { groups: number[][]; indices: number[]; invalidPart?: number } {
  const groups: number[][] = [];
  const indices: number[] = [];

  for (const [index, part] of input.split(',').entries()) {
    const match = /^(\d+)(?:\s*-\s*(\d+))?$/.exec(part.trim());
    const start = Number(match?.[1]);
    const end = Number(match?.[2] ?? start);
    if (!match || start < 1 || end > totalPages || start > end) {
      // Reject the entire selection before any partial output is written.
      return { groups: [], indices: [], invalidPart: index + 1 };
    }
    const group: number[] = [];
    for (let i = start; i <= end; i++) {
      group.push(i - 1);
      indices.push(i - 1);
    }
    groups.push(group);
  }

  return { groups, indices };
}

export function evenOddIndices(
  choice: 'even' | 'odd',
  totalPages: number
): number[] {
  const indices: number[] = [];
  for (let i = 0; i < totalPages; i++) {
    if (choice === 'even' && (i + 1) % 2 === 0) indices.push(i);
    if (choice === 'odd' && (i + 1) % 2 !== 0) indices.push(i);
  }
  return indices;
}

export function allPagesIndices(totalPages: number): number[] {
  return Array.from({ length: totalPages }, (_, i) => i);
}

export function nTimesGroups(nValue: number, totalPages: number): number[][] {
  const groups: number[][] = [];
  const numSplits = Math.ceil(totalPages / nValue);
  for (let i = 0; i < numSplits; i++) {
    const startPage = i * nValue;
    const endPage = Math.min(startPage + nValue - 1, totalPages - 1);
    groups.push(
      Array.from(
        { length: endPage - startPage + 1 },
        (_, idx) => startPage + idx
      )
    );
  }
  return groups;
}

export function bookmarkSplitGroups(
  splitPages: number[],
  totalPages: number
): number[][] {
  const sorted = [...splitPages].sort((a, b) => a - b);
  const groups: number[][] = [];
  for (let i = 0; i < sorted.length; i++) {
    const startPage = i === 0 ? 0 : sorted[i];
    const endPage = i < sorted.length - 1 ? sorted[i + 1] - 1 : totalPages - 1;
    groups.push(
      Array.from(
        { length: endPage - startPage + 1 },
        (_, idx) => startPage + idx
      )
    );
  }
  return groups;
}

export function groupFilename(group: number[]): string {
  const minPage = Math.min(...group) + 1;
  const maxPage = Math.max(...group) + 1;
  return minPage === maxPage
    ? `page-${minPage}.pdf`
    : `pages-${minPage}-${maxPage}.pdf`;
}

export function uniqueZipName(
  name: string,
  usedNames: Map<string, number>
): string {
  const seen = usedNames.get(name);
  if (seen !== undefined) {
    usedNames.set(name, seen + 1);
    return name.replace(/\.pdf$/, `-${seen + 1}.pdf`);
  }
  usedNames.set(name, 0);
  return name;
}

export function pagesToSpec(indices: number[]): string {
  return indices.map((index) => index + 1).join(',');
}

export function extractPagesWithQpdf(
  qpdf: QpdfInstanceExtended,
  inputPath: string,
  indices: number[],
  outputPath = '/split-output.pdf'
): Uint8Array {
  const exitCode = qpdf.callMain([
    inputPath,
    '--remove-unreferenced-resources=yes',
    '--pages',
    '.',
    pagesToSpec(indices),
    '--',
    outputPath,
  ]);
  try {
    if (exitCode !== 0 && exitCode !== 3) {
      throw new Error(`Failed to extract pages (qpdf exit code ${exitCode}).`);
    }
    const bytes = qpdf.FS.readFile(outputPath, { encoding: 'binary' });
    if (!bytes || bytes.length === 0) {
      throw new Error('Page extraction produced an empty PDF.');
    }
    return bytes;
  } finally {
    try {
      qpdf.FS.unlink(outputPath);
    } catch (cleanupError) {
      console.warn('Failed to clean up qpdf output file:', cleanupError);
    }
  }
}
