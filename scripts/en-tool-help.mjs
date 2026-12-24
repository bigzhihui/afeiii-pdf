// English task instructions and troubleshooting for the public PDF pages.
import { englishSteps } from './en-tool-steps.mjs';

export const englishHelp = {
  ...englishSteps,
  'remove-annotations': {
    steps: [
      [
        'Check what you need to keep',
        'Open review.pdf in a form viewer. Find the yellow highlight, the link to example.org and the name Alex. Save a separate original before proceeding.',
      ],
      [
        'Remove the whole annotation layer',
        'Select review.pdf here and click Remove Annotations. This applies to every page, including links, signature fields and form answers. There is no page range.',
      ],
      [
        'Check the new file',
        'Open the download in a fresh tab. Look for ND-042, try the old link and press Tab. The printed reference should remain and the reviewer box should no longer take focus.',
      ],
    ],
    example: {
      heading: 'What happened to Alex on the review sheet?',
      description:
        'Remove PDF comments, highlights, links and form fields. Compare a one-page review sheet before and after cleanup, including what remains in the saved file.',
      sample: 'review.pdf',
      output: 'remove-annotations.pdf',
      width: 1248,
      height: 668,
      caption:
        'The one-page review sheet loaded with the warning about filled fields',
      result:
        'We counted three items on the original page. One held the name Alex, another opened a link and the third carried the comment “Check the reference”. The new copy had zero annotations and zero fields. We also checked the saved objects for that comment. It was gone. The printed label Reviewer and the reference ND-042 were still on the page.',
      error: 'I need the answer to stay visible',
      solution:
        'Go back to the original. Use Flatten PDF first and check that Alex now appears as page text or artwork. Remove any remaining annotations from that copy. Flattening can also preserve the appearance of a highlight, so inspect the page before sharing.',
      related: ['flatten-pdf', 'sanitize-pdf'],
    },
    faq: [
      [
        'Will this erase words underneath a highlight?',
        'The highlight sits above the page. Its removal exposes the same text underneath. Use a dedicated redaction workflow to remove confidential text.',
      ],
      [
        'Why is Reviewer still visible?',
        'Reviewer is printed on the sample page. Alex is a value stored in an interactive field. Only the field and its answer disappear in this example.',
      ],
      [
        'Can I keep links and lose comments?',
        'Use Sanitize PDF instead. Clear Remove Links and review the other checkboxes, especially Flatten Forms, before saving.',
      ],
      [
        'Can I remove one comment on page three?',
        'This action clears the document. Use a PDF editor for individual marks or work on a separate extract of the affected pages.',
      ],
      [
        'What happens to an existing signature?',
        'The signature field is removed and the rewritten file cannot stand in for a signed original. Keep the original for verification.',
      ],
      [
        'Why can I still see a stamp?',
        'A stamp embedded in a scan or painted onto the page has no separate annotation to remove. Zoom in and compare the original page with its comments panel.',
      ],
      [
        'Are attachments removed too?',
        'Page attachment icons disappear along with the other annotations. Files embedded at document level can remain. Check the attachments panel separately.',
      ],
      [
        'Is the downloaded copy anonymous?',
        'Author properties, printed names and other document data may remain. Inspect metadata and review each page before sharing a sensitive file.',
      ],
    ],
  },
  'json-to-pdf': {
    steps: [
      [
        'Start with a PDF export',
        'Use mixed-paper.json below or open PDF to JSON and export mixed-paper.pdf. Extract the .json member from the downloaded ZIP. Leave its contents unchanged.',
      ],
      [
        'Rebuild the pages',
        'Select the extracted .json file and click Convert to PDF. The download is jsons-to-pdf.zip even when you select only one file.',
      ],
      [
        'Compare the two sheets',
        'Unzip mixed-paper.pdf into a separate folder. Check the first sheet for ND-042 and the second for Route 27. Compare their paper sizes with the original.',
      ],
    ],
    example: {
      heading: 'A round trip with two paper sizes',
      description:
        'Restore a PDF from its CPDF JSON export. Try a two-page file, compare A4 and Letter dimensions and learn why ordinary JSON data cannot be restored.',
      sample: 'mixed-paper.json',
      output: 'restored-paper.pdf',
      extra: 'mixed-paper.pdf',
      width: 1248,
      height: 672,
      caption: 'The extracted mixed-paper.json selected for conversion',
      result:
        'Our original PDF was 2,375 bytes. Its JSON export took 8,106 bytes. We extracted it and rebuilt a 2,367-byte PDF. Both files opened with an A4 page of about 595 × 842 points followed by a Letter page of 612 × 792 points. The comparison download is the original. The result is the rebuilt PDF taken out of its ZIP.',
      error: 'My JSON opens in a text editor but the converter rejects it',
      solution:
        'An order record like {"order":42} contains data but no PDF page tree. For a readable listing, paste it into Text to PDF. If you started from a PDF, extract the export again. Saving it in a text editor can change bytes used by the document.',
      related: ['pdf-to-json', 'txt-to-pdf'],
    },
    faq: [
      [
        'Can I print an API response with this tool?',
        'Use Text to PDF for a readable copy. This tool expects PDF objects from the companion exporter, including a catalog and page references.',
      ],
      [
        'Where do I get the sample input?',
        'Choose Sample to download mixed-paper.json directly. To make your own, select the comparison PDF in PDF to JSON and unzip the result.',
      ],
      [
        'Why does one PDF arrive in a ZIP?',
        'Single and multiple exports follow the same download path. Extract the archive and open the .pdf inside it.',
      ],
      [
        'What happens if one input fails?',
        'The message identifies its position in the selection. Remove the wrong file or replace it with a fresh export, then convert the group again. No partial ZIP is delivered.',
      ],
      [
        'What if two inputs have the same name?',
        'The second copy gets a number before its extension. For example, two inputs named sheet.json yield sheet.pdf and sheet (1).pdf.',
      ],
      [
        'Can I discard my original after conversion?',
        'Keep it. PDF objects can be rewritten during the round trip. Matching page sizes and text do not guarantee identical bytes or a valid digital signature.',
      ],
      [
        'Can I share the JSON instead of the PDF to hide information?',
        'The export carries document content and can include metadata. Treat it as a copy of the source and apply the same access rules.',
      ],
    ],
  },
  'fix-page-size': {
    steps: [
      [
        'Find the orange guides',
        'Open mixed-paper.pdf. The first sheet is A4. The second is US Letter, with a thin orange bar near each side. Both are portrait.',
      ],
      [
        'Make a Fit copy',
        'Choose A4, Auto and Fit. Leave the background white. Click Fix Page Size and save the download under a new name.',
      ],
      [
        'Compare with Fill',
        'Start again with the original and choose Fill (Crop). Look at page 2 in both copies at the same zoom, especially the bars and the space above the heading.',
      ],
    ],
    example: {
      heading: 'Fit a Letter insert into an A4 packet',
      description:
        'Compare Fit and Fill on mixed A4 and Letter sheets. Check the printed margins and see which option keeps the edge marks.',
      sample: 'mixed-paper.pdf',
      output: 'a4-fit.pdf',
      extra: 'a4-fill.pdf',
      width: 1102,
      height: 434,
      caption: 'A4 target with Auto orientation and Fit selected',
      result:
        'Both output pages measured 595.28 × 841.89 points. Fit scaled the 612 × 792 point Letter sheet to about 97.3%, leaving roughly 36 points above and below. Fill enlarged it to 106.3%. About 28 points on each side fell outside the page, including both orange bars.',
      error: 'If an edge disappears',
      solution:
        'Go back to the source and choose Fit for invoices with totals or stamps near the edge. For custom paper, check the unit before entering both dimensions. A width of 8.5 millimeters gives a very different result from 8.5 inches.',
      related: ['crop-pdf', 'rotate-pdf'],
    },
  },
  'crop-pdf': {
    steps: [
      [
        'Locate ND-042',
        'Open mixed-paper.pdf and look for EDGE NOTE at the foot of page 1. Page 2 is a different paper size. Leave Apply to all pages off.',
      ],
      [
        'Test the centered box',
        'For this comparison leave the starting box in place and Flattening Crop off. Click Crop & Download. Save a copy and compare both pages.',
      ],
      [
        'Inspect the hidden margin',
        'Check that the footer is outside the visible area. Open the copy in an editor that can reset the crop box. Restore the full page to see what remains.',
      ],
    ],
    example: {
      heading: 'What happened to the footer after cropping?',
      description:
        'Crop the first page of a PDF and check the hidden footer, selectable text and visible page size in the saved file.',
      sample: 'mixed-paper.pdf',
      output: 'crop-box.pdf',
      width: 768,
      height: 1237,
      caption: 'The starting crop on page 1 leaves the footer outside the box',
      result:
        'The visible part of page 1 measured about 476 × 674 points. The full page was still 595 × 842 points and its text still contained ND-042. Page 2 kept its 612 × 792 point size. The starting box also clipped the first letters on the left.',
      error: 'If the crop hides important text',
      solution:
        'Drag the left edge out before saving. Flattening Crop converts the selected region into a picture and loses the text layer on that page. For confidential material, use a redaction workflow and verify every page separately. A smaller viewing area does not remove underlying text.',
      related: ['fix-page-size', 'pdf-to-png'],
    },
  },
  'rotate-pdf': {
    steps: [
      [
        'Identify the second sheet',
        'Choose mixed-paper.pdf. Use the A4 cover as a reference and locate the Letter page by its printed Original 2 label.',
      ],
      [
        'Turn only page 2',
        'Click the right arrow under the second thumbnail once. Leave Batch Actions alone. Click Apply Rotations and keep the output separate.',
      ],
      [
        'Check the whole-file control',
        'Reload the original, use Right in Batch Actions once and save another copy. Reopen each file without touching the viewer rotation controls.',
      ],
    ],
    example: {
      heading: 'Turn one sheet without turning the cover',
      description:
        'Rotate a single PDF page or the entire packet. Verify saved angles and displayed dimensions independently of viewer rotation.',
      sample: 'mixed-paper.pdf',
      output: 'rotate-one.pdf',
      extra: 'rotate-all.pdf',
      width: 1102,
      height: 390,
      caption: 'Only the second sheet turned clockwise in the thumbnail grid',
      result:
        'The single-page result stored angles of 0° and 90°. The second sheet displayed as 792 × 612 points, while its underlying 612 × 792 point paper size stayed intact. The batch result stored 90° on both sheets.',
      error: 'If the cover also turned',
      solution:
        'Start from the original or use the cover’s left arrow once to undo a clockwise batch turn. A viewer’s temporary rotation can hide a saved change. Reopen the download in a fresh tab before deciding whether to turn it again.',
      related: ['organize-pdf', 'fix-page-size'],
    },
  },
  'sign-pdf': {
    steps: [
      [
        'Use the practice handoff',
        'Open handoff.pdf. In the viewer toolbar choose Add signature, then Add new signature. Use Demo Alex for this exercise. Leave Save signature off.',
      ],
      [
        'Choose the mark',
        'Type uses a font. Draw follows your pointer. Image traces a supplied mark. Choose Add and move the mark to the intended line. Check the position at full size.',
      ],
      [
        'Save and reopen',
        'Use Save & Download Signed PDF. For a second copy, repeat from the original with Flatten PDF checked. Inspect the page and the annotations panel in each file.',
      ],
    ],
    example: {
      heading: 'Check what a visible signature saves',
      description:
        'Try typing, drawing or importing a visible signature and compare an editable annotation with a flattened PDF copy.',
      sample: 'handoff.pdf',
      output: 'signed-mark.pdf',
      extra: 'signed-flat.pdf',
      width: 572,
      height: 473,
      caption: 'Type tab with Demo Alex entered and Save signature unchecked',
      result:
        'The typed copy contained one annotation. Its flattened counterpart showed the name on the page with zero annotations. We also exported a drawn stroke and an imported DEMO image. The image outline changed during tracing, so compare small details before sharing.',
      error: 'If the recipient asks for a certificate',
      solution:
        'Typing, drawing and importing create visible marks. None of the three tests produced a certificate signature. Confirm the required signing method with the recipient. If they need a digital signature, finish the layout first and use the certificate signing tool.',
      related: ['digital-sign-pdf', 'form-filler'],
    },
  },
  'form-filler': {
    steps: [
      [
        'Find the two controls',
        'Choose fillable.pdf. Click Received by, then press Tab to find the checkbox. The blank handoff comparison has the same labels drawn on the page.',
      ],
      [
        'Enter the test values',
        'Type Demo Alex and tick Demo copy only. Click outside the field so you can check for clipped letters before saving.',
      ],
      [
        'Verify a fresh download',
        'Click Save & Download Filled Form. Open the downloaded file again, click the name and confirm that the checkbox is still selected.',
      ],
    ],
    example: {
      heading: 'Reopen a handoff form and verify both answers',
      description:
        'Fill an interactive PDF, save the answers and compare its fields with a plain document that looks almost identical.',
      sample: 'fillable.pdf',
      output: 'filled.pdf',
      extra: 'handoff.pdf',
      width: 702,
      height: 1116,
      caption:
        'Completed handoff with a typed recipient and a selected checkbox',
      result:
        'The output retained two interactive fields. The recipient field stored Demo Alex and the demo checkbox stored Yes. The plain comparison had zero fields. A printed line by itself did not provide a place to type a form answer.',
      error: 'If Tab skips the printed line',
      solution:
        'Check whether the PDF has any fields. For a plain sheet, add a text annotation or create fields first. If a filled value looks blank in a preview, open the downloaded copy in another form viewer and verify the field before sending it.',
      related: ['form-creator', 'flatten-pdf'],
    },
  },
  'add-watermark': {
    steps: [
      [
        'Use one shared setting',
        'Open mixed-paper.pdf. Keep Apply to all pages checked to show Page Range. Replace all with 2. Use the preview arrows to inspect the second sheet.',
      ],
      [
        'Set a light diagonal mark',
        'Choose Text and Single. Enter REVIEW, set opacity to 0.3 and angle to -45°. Leave Flatten watermark off and click Add Watermark.',
      ],
      [
        'Compare a logo',
        'Start from the original, enter the same range and choose Image. Use the DEMO graphic below. Check the first sheet and then the second in each download.',
      ],
    ],
    example: {
      heading: 'Mark only the second sheet for review',
      description:
        'Watermark a selected PDF page with text or an image. Compare opacity, angle and the untouched cover in the saved file.',
      sample: 'mixed-paper.pdf',
      output: 'review-text.pdf',
      extra: 'review-image.pdf',
      graphic: 'demo-mark.png',
      width: 1080,
      height: 1107,
      caption: 'Page 2 selected for a diagonal REVIEW watermark',
      result:
        'Both copies had two pages. The cover stayed clear. On page 2 the text ran diagonally and the image version showed a framed DEMO mark. The original Route 27 text was still extractable in both results.',
      error: 'If the cover is marked too',
      solution:
        'Use the original and check the range before exporting. Enter 2 for the insert alone. A range of 2-3 is invalid for this two-page file. To use different marks on different sheets, switch off the shared setting and configure the pages separately.',
      related: ['page-numbers', 'fix-page-size'],
    },
  },

  'pdf-to-text': {
    steps: [
      [
        'Check the text layer',
        'Open bulletin.pdf and try selecting Gate 8. The scan-only version looks similar but contains a single picture.',
      ],
      [
        'Extract Text',
        'Select the original here and click Extract Text. Open bulletin.txt in a UTF-8 editor with line wrapping turned off.',
      ],
      [
        'Follow the column markers',
        'Find L1 and L2 before R1 and R2. Compare both Chinese station names with the bottom of the notice before pasting the text elsewhere.',
      ],
    ],
    example: {
      heading: 'Read a two-column station notice',
      description:
        'Extract selectable PDF text, check the reading order of two columns and compare a Chinese station notice with its scanned copy.',
      sample: 'bulletin.pdf',
      output: 'bulletin.txt',
      extra: 'scan-only.pdf',
      width: 1248,
      height: 708,
      caption: 'Station notice ready for text extraction',
      result:
        'The 105-byte TXT put both left entries before the right entries. Arrival stayed with Gate 8 and Return with Gate 3. The last line kept 杭州东站 and 上海虹桥. The scan had zero extractable characters.',
      error: 'If a scan produces no text',
      solution:
        'Use the image-only copy to check the warning. Run OCR with the appropriate language and check the station names again. For a mixed document, compare every page. A nonempty TXT can still omit scanned sections.',
      related: ['ocr-pdf', 'extract-pages'],
    },
  },
  'pdf-to-png': {
    steps: [
      [
        'Start at 1.0x',
        'Select postcard.pdf. Move the scale slider to its minimum and click Convert. Save the PNG as postcard-1x.png.',
      ],
      [
        'Repeat at 2.0x',
        'Select the same PDF again and use 2.0x. Give this download a different name so both renders survive.',
      ],
      [
        'Compare the edges',
        'Open each PNG at actual size. Inspect the orange circle and caption, then zoom into the mountain ridge inside the picture.',
      ],
    ],
    example: {
      heading: 'Choose a size for a postcard preview',
      description:
        'Compare 1x and 2x PNG exports of a single PDF page and check which details improve when you increase the scale.',
      sample: 'postcard.pdf',
      output: 'postcard-2x.png',
      extra: 'postcard-1x.png',
      width: 1248,
      height: 698,
      caption: 'Postcard selected with the scale set to 2.0x',
      result:
        'Our 420 × 300 point page produced a 420 × 300 PNG at 1.0x (12,854 bytes) and an 840 × 600 PNG at 2.0x (34,385 bytes). Pixel count quadrupled. File size grew about 2.7 times in this Chrome run.',
      error: 'If the mountains still look soft',
      solution:
        'The drawing on the left starts with 320 × 160 pixels. A larger page render cannot recover missing image detail. Extract that bitmap directly if you only need the landscape. Keep the page render for captions and vector shapes.',
      related: ['extract-images', 'pdf-to-jpg'],
    },
  },
  'extract-images': {
    steps: [
      [
        'Identify the artwork',
        'Open postcard.pdf. Look for the sun over the mountains and a separate orange circle to the right.',
      ],
      [
        'Inspect the preview',
        'Choose the PDF and click Extract Images. Dismiss the count message and compare the thumbnail with the source page.',
      ],
      [
        'Download All (ZIP)',
        'Unzip the archive and inspect image_1.png. Check the dimensions in your image viewer before reusing the picture.',
      ],
    ],
    example: {
      heading: 'Separate the landscape from the page artwork',
      description:
        'Extract the embedded bitmap from a PDF postcard and see why its vector circle and caption are absent from the archive.',
      sample: 'postcard.pdf',
      output: 'extract-images.zip',
      extra: 'bulletin.pdf',
      width: 1248,
      height: 718,
      caption: 'Postcard ready to extract the embedded landscape',
      result:
        'The archive contained one 320 × 160 PNG. It included the small sun because it was part of the bitmap. The large circle was drawn with PDF commands. Neither the circle nor the caption was in the image.',
      error: 'If you see No Images Found',
      solution:
        'We also tried bulletin.pdf. It has text and a drawn header but no embedded bitmap. To capture that design, render the whole page with PDF to PNG. For a photograph within a scan, crop a copy of the scanned page.',
      related: ['pdf-to-png', 'extract-pages'],
    },
  },
  'extract-pages': {
    steps: [
      [
        'Read the source positions',
        'Choose packet.pdf. Page 2 is Route, page 3 is deliberately blank and page 5 is Appendix. Count from the cover.',
      ],
      [
        'Enter overlapping ranges',
        'Type 5, 2-3, 2 and click Extract & Download ZIP. This asks for page 2 twice.',
      ],
      [
        'Inspect the archive',
        'Open each PDF separately. Compare the number in its filename with the source sheet and check that each file contains one page.',
      ],
    ],
    example: {
      heading: 'Extract three sheets from a five-page packet',
      description:
        'Export a PDF page range as separate files and verify how overlaps, out-of-order numbers and blank pages are handled.',
      sample: 'packet.pdf',
      output: 'extract-pages.zip',
      width: 1248,
      height: 740,
      caption: 'Page selection with overlapping entries for the travel packet',
      result:
        'The ZIP contained packet_page_2.pdf, packet_page_3.pdf and packet_page_5.pdf in source order. Page 2 appeared once. Page 3 was still a valid one-page PDF despite having no visible text.',
      error: 'If a requested page is missing',
      solution:
        'A list such as 2, 6 exceeds this packet. Correct the entire selection before retrying. To put the appendix first in a single file, arrange the pages in Organize PDF instead of relying on ZIP order.',
      related: ['organize-pdf', 'delete-pages'],
    },
  },
  'delete-pages': {
    steps: [
      [
        'Locate both unwanted sheets',
        'Choose packet.pdf. Confirm that page 1 is the cover and page 3 is the blank insert. Inspect the thumbnails before selecting.',
      ],
      [
        'Mark 1 and 3',
        'Type 1, 3 or click those thumbnails. Only the cover and blank sheet should show the red overlay. Clear the box to start again.',
      ],
      [
        'Save a separate copy',
        'Click Delete Pages & Download. The suggested filename matches the input. Save under a new name and reopen it.',
      ],
    ],
    example: {
      heading: 'Remove the cover and a blank insert',
      description:
        'Delete selected pages from a five-sheet PDF, keep the remaining pages in order and avoid deleting the whole document.',
      sample: 'packet.pdf',
      output: 'delete-pages.pdf',
      width: 1248,
      height: 892,
      caption: 'Cover and blank insert marked for removal',
      result:
        'The result shrank from five pages to three. Original sheets 2, 4 and 5 now occupy positions 1, 2 and 3. Their printed labels still read Route, Return and Appendix in that order.',
      error: 'If you see Cannot delete all pages',
      solution:
        'Entering 1-5 would leave no document. To keep only Route, delete 1, 3-5 or extract page 2. If the preview is empty after a typo such as 1, 7, correct the invalid number first.',
      related: ['extract-pages', 'organize-pdf'],
    },
  },
  'organize-pdf': {
    steps: [
      [
        'Find the original numbers',
        'Choose packet.pdf. Drag Appendix ahead of Cover for a quick preview. The numbers on the thumbnails identify the source sheets.',
      ],
      [
        'Apply a full order',
        'For the worked result, enter 5,2,4,1,3 and click Apply Order. Check that the blank insert is last before saving.',
      ],
      [
        'Verify the new first page',
        'Click Save Changes and keep a separate copy. Reopen it and compare the printed titles with the sequence below.',
      ],
    ],
    example: {
      heading: 'Move the appendix to the front',
      description:
        'Reorder a travel packet by original page number, compare the thumbnail order and handle duplicate or missing entries.',
      sample: 'packet.pdf',
      output: 'organize-pdf.pdf',
      width: 1248,
      height: 975,
      caption: 'Travel packet after applying the custom page order',
      result:
        'The saved PDF had five pages. Appendix was first, followed by Route, Return, Cover and the blank sheet. The printed 5 on Appendix survived its move to position 1.',
      error: 'If Apply Order rejects a duplicate',
      solution:
        'The list 5,2,4,1,1 repeats the cover and omits page 3. Replace the last 1 with 3. If you actually need two covers, apply a unique order first, then duplicate the cover with the green button and drag the copy.',
      related: ['extract-pages', 'delete-pages'],
    },
  },
  'pdf-to-excel': {
    steps: [
      [
        'Start with selectable text',
        'Open dispatch.pdf and try selecting one city. Choose the file here. Both pages will be scanned for tables.',
      ],
      [
        'Convert to Excel',
        'Click Convert to Excel and open the downloaded workbook. Match each sheet name to the source page before combining rows.',
      ],
      [
        'Check cell types',
        'Keep column A as text. Convert only the quantities in C2 and C3 on each sheet to numbers before adding them.',
      ],
    ],
    example: {
      heading: 'Check the total across two worksheets',
      description:
        'Convert a PDF table to Excel, keep leading zeros in IDs and check why a quantity column may not add up.',
      sample: 'dispatch.pdf',
      output: 'pdf-to-excel.xlsx',
      width: 1068,
      height: 610,
      caption: 'Dispatch PDF ready for conversion to an Excel workbook',
      result:
        'The 17,625-byte XLSX had two sheets, Table 1 (Page 1) and Table 2 (Page 2). Each had three rows and four columns. The first row of data began with 00127 and 杭州. Both the ID and the quantity came through as text.',
      error: 'If SUM skips the quantities',
      solution:
        'In a spare column enter =VALUE(C2) and fill down on each sheet. The subtotals should be 11 and 10, giving 21 units. Converting the whole sheet would turn 00127 into 127.',
      related: ['pdf-to-csv', 'extract-tables'],
    },
  },
  'pdf-to-csv': {
    steps: [
      [
        'Choose the source',
        'Select dispatch.pdf and click Convert to CSV. Open the download in a text editor first so you can see the original delimiters.',
      ],
      [
        'Import with a text qualifier',
        'In your spreadsheet import dialog select UTF-8, comma as delimiter and double quote as text qualifier. Set ID to text before loading.',
      ],
      [
        'Check the second header',
        'Compare line 4 with line 1. Remove the repeated header in your working copy only after checking the column order.',
      ],
    ],
    example: {
      heading: 'Import four shipments without splitting a note',
      description:
        'Export PDF tables to UTF-8 CSV and verify repeated headers, quoted commas and IDs with leading zeros.',
      sample: 'dispatch.pdf',
      output: 'pdf-to-csv.csv',
      width: 1068,
      height: 610,
      caption: 'Two-page dispatch list selected for CSV export',
      result:
        'The 138-byte UTF-8 file contained six lines. Lines 1 and 4 both read ID,City,Qty,Note. Line 2 was 00127,杭州,3,"Box, blue". The comma inside the note belongs to the fourth field.',
      error: 'If the preview shows five columns',
      solution:
        'Return to the untouched CSV and enable quoted fields. A correct import shows Box, blue in one cell and Label "B" in the next row. If 杭州 looks garbled, choose UTF-8 explicitly. This sample has no byte order mark.',
      related: ['pdf-to-excel', 'extract-tables'],
    },
  },
  'extract-tables': {
    steps: [
      [
        'Inspect the grid',
        'Select dispatch.pdf. Its two pages use the same headings, so a heading alone cannot identify the source.',
      ],
      [
        'Pick JSON',
        'Choose JSON and click Extract Tables. Unzip the result before passing files to a JSON reader.',
      ],
      [
        'Read one table at a time',
        'Use the first array as column names. Check that each following array has four values and retain the page number from the filename.',
      ],
    ],
    example: {
      heading: 'Trace a JSON record back to page 2',
      description:
        'Extract PDF tables into separate JSON files and match each row to the page it came from.',
      sample: 'dispatch.pdf',
      output: 'extract-tables.zip',
      width: 1068,
      height: 674,
      caption: 'JSON selected for extracting the two dispatch tables',
      result:
        'The 599-byte archive held table_1_page1.json and table_2_page2.json. Each contained one header and two data rows. The first record on page 2 began with the string 00516 and the city 宁波. Keep that ID as a string when joining records.',
      error: 'If you get No Tables Found',
      solution:
        'Try the review form below as a negative check. It contains text but no table and gave that message in all three export tools. For a scan, recognize the text first and retry on one page. If columns still merge, check the row boundaries manually.',
      related: ['pdf-to-excel', 'pdf-to-csv'],
    },
  },
  'sanitize-pdf': {
    steps: [
      [
        'Decide what should survive',
        'Open review.pdf. Find the highlight, the link to example.org and the reviewer field containing Alex. Keep this original for comparison.',
      ],
      [
        'Keep just the link setting off',
        'Clear Remove Links. Leave the other defaults in place, including Remove Annotations and Flatten Forms. Click Sanitize PDF.',
      ],
      [
        'Compare the saved copy',
        'Save under a new name if prompted. Check the link destination, try tabbing into the former field and inspect the author in document properties.',
      ],
    ],
    example: {
      heading: 'Remove a highlight but keep a working link',
      description:
        'Sanitize a PDF selectively and check how the link, form answer and author change in a sample review form.',
      sample: 'review.pdf',
      output: 'sanitize-pdf.pdf',
      width: 968,
      height: 272,
      caption: 'Sanitization choices with Remove Links unchecked',
      result:
        'In our copy the author was blank. Of the original field widget, link and highlight, only the link remained interactive. The field count fell from one to zero, yet Alex and ND-042 were still visible.',
      error: 'If the name is still readable',
      solution:
        'Flattening preserves the displayed answer. Clear the field in the original before processing if the name should be omitted. For text already printed on a page, use a dedicated redaction workflow and verify the result separately.',
      related: ['flatten-pdf', 'remove-metadata'],
    },
  },
  'flatten-pdf': {
    steps: [
      [
        'Start from the filled form',
        'Choose review.pdf. Check that Alex appears in the reviewer field and save an editable backup.',
      ],
      [
        'Flatten the copy',
        'Click Flatten PDF(s). Save flattened_review.pdf and read any Review PDF message before closing the tab.',
      ],
      [
        'Test the result',
        'Reopen the download. Try to edit Alex with the form tool, then check the link and select the highlight in the comments panel.',
      ],
    ],
    example: {
      heading: 'Check the two marks left after flattening',
      description:
        'Flatten a filled PDF and check the difference between a fixed answer and a link or highlight that remains interactive.',
      sample: 'review.pdf',
      output: 'flatten-pdf.pdf',
      width: 384,
      height: 222,
      caption: 'Review PDF notice reporting two retained annotations',
      result:
        'One form field became zero and Alex was still visible. Two marks lacked their own drawing instructions, so the link and highlight stayed as annotations. The author was still North Desk Demo.',
      error: 'If a mark is still selectable',
      solution:
        'To preserve the mark visually, return to its editor and save with an appearance before retrying. To discard review notes instead, sanitize a copy and check the link separately. Flattening alone does not prevent later edits.',
      related: ['sanitize-pdf', 'remove-metadata'],
    },
  },
  'remove-metadata': {
    steps: [
      [
        'Record the original values',
        'Open review.pdf in a viewer. Its author is North Desk Demo and the reviewer field says Alex. These values live in different parts of the PDF.',
      ],
      [
        'Clear document properties',
        'Choose the file and click Remove All Metadata. Save the download as a separate copy so you can compare it with the original.',
      ],
      [
        'Check both locations',
        'Reopen document properties in the saved copy. Then click the reviewer field and check whether its value can still be edited.',
      ],
    ],
    example: {
      heading: 'Clear the author without freezing the form',
      description:
        'Remove PDF document properties while keeping an editable field, then check which details remain in the file.',
      sample: 'review.pdf',
      output: 'remove-metadata.pdf',
      width: 1068,
      height: 804,
      caption: 'Review form loaded before clearing its document properties',
      result:
        'The author became blank. The reviewer field still held Alex, and all three annotations remained, including the field widget, link and highlight. The page still displayed ND-042.',
      error: 'If a personal name remains',
      solution:
        'Check where it appears. A name in a comment belongs to the markup. A typed answer belongs to the form. Edit those items in the original, export again and recheck properties after the last save.',
      related: ['sanitize-pdf', 'flatten-pdf'],
    },
  },
  'change-permissions': {
    description:
      'Set printing, copying and editing permissions on an unencrypted PDF you are authorized to manage. Check access in a reader before sharing.',
    related: ['protect-pdf', 'view-metadata'],
    steps: [
      [
        'Choose the original',
        'Select an unencrypted PDF you are authorized to manage. Keep a separate copy before changing any settings.',
      ],
      [
        'Set passwords and permissions',
        'Enter a new owner password. Add a different opening password if readers must sign in with a password. Clear the boxes for actions you want to restrict.',
      ],
      [
        'Test the saved copy',
        'Click Change Permissions. Reopen the downloaded copy as a reader and check the document properties, page count and allowed actions.',
      ],
    ],
    faq: [
      [
        'Which PDF can I use?',
        'Choose an unencrypted original. If the file is protected, request an authorized unencrypted copy from its owner.',
      ],
      [
        'Who needs the owner password?',
        'Keep it with the person managing the document. Share only the opening password with readers who need access.',
      ],
      [
        'Why does the file open without asking?',
        'An empty user password lets readers open the file. To require a password on opening, set both passwords on the original.',
      ],
      [
        'Can I separate copying from content extraction?',
        'These actions share one PDF permission in this tool. Clear Allow Copying and Content Extraction to restrict both in compatible readers.',
      ],
      [
        'Will all readers enforce these choices?',
        'Viewer support varies. Check the result in the software your recipients use. Do not rely on these settings to conceal sensitive material.',
      ],
      [
        'Can I still allow form filling?',
        'Keep Allow Filling Forms selected and test the saved copy with a sample field. Check annotation permissions separately.',
      ],
      [
        'Where is the file processed?',
        'The browser processes the document locally. Keep your passwords separate from the downloaded copy and retain the original.',
      ],
    ],
  },
  'merge-pdf': {
    steps: [
      [
        'Label the originals',
        'For an application packet, name the form, evidence and cover note before adding them. The final page order follows the list.',
      ],
      [
        'Pick a range per file',
        'Leave the form blank in the range column to keep every page. For a five-page exhibit, 1-2, 5 keeps just three pages.',
      ],
      [
        'Check the join',
        'Use File Mode for complete documents. In Page Mode you can slide one exhibit between two pages of the form.',
      ],
      [
        'Inspect the saved copy',
        'Open the merge and look at the page on each side of every join. Count the pages again before sending.',
      ],
    ],
    faq: [
      [
        'Why did twelve pages become ten?',
        'A range of 1-2, 5 excludes two pages from a five-page source. Clear that range to include the whole document.',
      ],
      [
        'Where should I put a one-page cover?',
        'Move its thumbnail before the first page and inspect the saved opening spread. A sorted filename alone does not establish order.',
      ],
      [
        'Should I always compress the result?',
        'No. In our two-page text example, the merge took 1,145 bytes and a balanced Photon export took 26,798. Check your size limit first.',
      ],
    ],
  },
  'compress-pdf': {
    steps: [
      [
        'Note the upload limit',
        'Save the original size and the portal limit in the same unit. Keep a copy before trying any preset.',
      ],
      [
        'Choose what must survive',
        'Try Condense first for selectable text and links. Consider Photon for a scan where preserving the appearance matters most.',
      ],
      [
        'Start with Balanced',
        'Save one output and check a signature, a small label and the lightest line on the scan.',
      ],
      [
        'Compare with the same input',
        'If the file is still too big, return to the original before testing a stronger preset. Avoid compressing a copy twice.',
      ],
      [
        'Test the download',
        'Compare byte counts, search for a name and follow a known link. Keep the smallest copy that passes all three checks.',
      ],
    ],
    faq: [
      [
        'Why did a tiny PDF grow?',
        'Our two pages of text occupied 1,145 bytes. Photon rendered whole pages as images, producing 26,798 bytes on Balanced and 17,249 on Strong.',
      ],
      [
        'Why can I see the words but no longer select them?',
        'The image export lost the text layer in our test. Return to the searchable original when the recipient needs to copy text.',
      ],
      [
        'What if Condense asks for setup?',
        'Check the engine settings for PyMuPDF and Ghostscript. If text must remain searchable, do not silently switch to a raster export.',
      ],
    ],
  },
  'split-pdf': {
    steps: [
      [
        'Identify the first page',
        'Open a copy and count from the cover. Write down the actual page positions of the chapter you need.',
      ],
      [
        'Select a method',
        'Use a range for known positions or thumbnails when you only remember the page layout.',
      ],
      [
        'Pick the output',
        'For one attachment, keep the chapter together. Choose separate files only if the recipient needs individual pages.',
      ],
      [
        'Check both boundaries',
        'Open the output at its first and last page. Verify that no page of the next chapter slipped in.',
      ],
    ],
    faq: [
      [
        'Why is the chapter off by one?',
        'A cover sheet can move printed page 1 to position 2. Check thumbnails and use the position in the file.',
      ],
      [
        'How do I check a range of pages 4 to 9?',
        'Expect six pages when both endpoints are included. Verify the headings at each end before sharing.',
      ],
      [
        'Will removing a page hide every copy of its information?',
        'No. Review repeated headers, appendices and the remaining pages for the same details before sharing.',
      ],
    ],
  },
  'pdf-to-word': {
    steps: [
      [
        'Try selecting a sentence',
        'If you can only select the whole image, run OCR on a copy before expecting editable text.',
      ],
      [
        'Convert a test copy',
        'Choose the PDF and start DOCX conversion. Leave this tab open during the first engine load.',
      ],
      [
        'Proofread the DOCX',
        'Compare headings, paragraph breaks and the last cell of each table against the source before editing.',
      ],
    ],
    faq: [
      [
        'Why does a two-column page read out of order?',
        'PDFs can store words by position. Compare the final line of the first column with the start of the next one.',
      ],
      [
        'What if I only need one chapter?',
        'Extract those pages first. A smaller trial makes it easier to find missing captions or misplaced rows.',
      ],
      [
        'Can I discard the PDF after conversion?',
        'Keep it as a visual reference until you have checked page breaks, embedded images and important figures.',
      ],
    ],
  },
  'image-to-pdf': {
    steps: [
      [
        'Arrange the photos',
        'For a bundle of receipts, check the dates and rotate sideways photos before adding them.',
      ],
      [
        'Choose a quality level',
        'Start high for small invoice numbers. For ordinary photos, compare a medium setting with the original.',
      ],
      [
        'Read the last page',
        'Open the saved PDF and zoom in on the faintest amount. Verify the number of pages and their order.',
      ],
    ],
    faq: [
      [
        'Why are the totals blurry?',
        'Check the source photo at full size. A higher export quality cannot restore digits that were out of focus.',
      ],
      [
        'Can I search for text inside the photos?',
        'Image pages may look like text while containing only pixels. Run OCR on a copy and test a known receipt number.',
      ],
      [
        'How do I make a smaller attachment?',
        'Remove duplicate shots first. Then compare two quality settings using the same photos and inspect the smallest print.',
      ],
    ],
  },
  'pdf-to-jpg': {
    steps: [
      [
        'List the pages you need',
        'For a slide deck, note which pages contain the charts and how many images you expect.',
      ],
      [
        'Check orientation',
        'Open one PDF and check whether landscape pages need rotation before export.',
      ],
      [
        'Set image quality',
        'Try a single chart first. Enlarge the axis labels and inspect thin lines before exporting the rest.',
      ],
      [
        'Verify the sequence',
        'Open the first and last images and sort by page number before placing them in slides.',
      ],
    ],
    faq: [
      [
        'Why can I no longer click a link?',
        'A JPG contains pixels. Send the original PDF as well if readers need its links or searchable captions.',
      ],
      [
        'Why do small labels look fuzzy?',
        'Compare an enlarged label with the PDF at the same scale. Try a higher quality or a lossless export for line art.',
      ],
      [
        'Can a JPG preserve a transparent background?',
        'JPEG has no alpha channel. If transparency matters, choose an output that supports it and check the result on a dark slide.',
      ],
    ],
  },
  'edit-pdf': {
    steps: [
      [
        'Mark up a working copy',
        'Keep the signed or final original untouched. Open a separate copy for review.',
      ],
      [
        'Match the mark to the task',
        'Highlight a sentence for attention, add a comment for context or draw a box around a figure.',
      ],
      [
        'Reopen the export',
        'Check the annotations in the viewer your recipient uses. Inspect margins and page rotation.',
      ],
    ],
    faq: [
      [
        'Will a rectangle permanently hide a name?',
        'A shape can sit over selectable text. Use a dedicated redaction process and verify the exported copy before disclosure.',
      ],
      [
        'How do I ask for a wording change?',
        'Highlight the source sentence and put the replacement in a comment so the author can compare both versions.',
      ],
      [
        'Why is a note cut off in print?',
        'Review print preview with annotations enabled. Move notes away from the edge and repeat the check in the receiving viewer.',
      ],
    ],
  },
  'ocr-pdf': {
    steps: [
      [
        'Choose a clear scan',
        'Turn a sideways page upright. Pick one page with small numbers as a test before processing a long file.',
      ],
      [
        'Match the printed language',
        'Choose the languages present on the page. For a bilingual invoice include both the item descriptions and the header language.',
      ],
      [
        'Check the text output',
        'Look up a known invoice number and compare the amount and decimal point with the image. Keep the scan for reference.',
      ],
    ],
    faq: [
      [
        'Why is an invoice number wrong?',
        'A faint zero can look like a letter O. Check identifiers character by character even when ordinary sentences read well.',
      ],
      [
        'What if copied table rows run together?',
        'Compare each amount with its row label. Recognized text may not preserve the original table grid.',
      ],
      [
        'Do I need OCR for an exported report?',
        'Try selecting and copying a sentence first. If it pastes in the right order, keep the original text layer.',
      ],
    ],
  },
  'protect-pdf': {
    steps: [
      [
        'Prepare a sharing copy',
        'Confirm the file is yours to protect and keep a separate original in a safe location.',
      ],
      [
        'Set the opening password',
        'Use a unique password and store it securely. Do not put it in the filename.',
      ],
      [
        'Verify before sending',
        'Close the file, reopen the downloaded copy and confirm it asks for the password. Send the password separately.',
      ],
    ],
    faq: [
      [
        'Why does my copy still open immediately?',
        'Confirm you opened the protected download rather than the original. Check again in a fresh viewer session.',
      ],
      [
        'Can I recover a forgotten password here?',
        'No recovery service is provided. Keep a secure copy of the password and retain your original document.',
      ],
      [
        'Does a password remove private details?',
        'Anyone who can open the document may see those details. Review pages and metadata before protecting the sharing copy.',
      ],
    ],
  },
  'unlock-pdf': {
    steps: [
      [
        'Confirm permission',
        'Only make an unprotected copy if you have permission and know the current opening password.',
      ],
      [
        'Enter the known password',
        'Select the file and enter its current password. Test one document first if a batch contains different passwords.',
      ],
      [
        'Store the copy safely',
        'Open the export in a fresh viewer. A copy that opens without a prompt needs a private storage location.',
      ],
    ],
    faq: [
      [
        'What if I do not know the password?',
        'Ask the owner for access or an authorized copy. This tool cannot recover a missing password.',
      ],
      [
        'Why does one document in a batch fail?',
        'Verify that document independently in your reader. A shared password may not apply to every file in the batch.',
      ],
      [
        'Is this appropriate for a signed agreement?',
        'Keep the signed original for verification. Ask the issuer for an approved working copy before making changes.',
      ],
    ],
  },
};
