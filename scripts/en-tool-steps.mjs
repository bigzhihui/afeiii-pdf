// English-only task copy for static pages. Step text also feeds HowTo.
export const englishSteps = {
  'add-attachments': {
    description:
      'Attach a spreadsheet to a PDF or pin supporting files to selected pages, then check where a reader can find them.',
    related: ['edit-attachments', 'extract-attachments'],
    steps: [
      [
        'Choose the host document',
        'Open the report first. Add the supporting files separately so the report stays the document people open.',
      ],
      [
        'Pick the attachment location',
        'Choose Document Level for the whole report or Page Level for selected sheets. Enter 2,4 for pages two and four.',
      ],
      [
        'Check the attachment panel',
        'Click Add Attachments and open the saved report in a reader with an attachments panel. Check each file name and size.',
      ],
    ],
  },
  'add-blank-page': {
    description:
      'Insert blank sheets before a cover or between sections of a PDF and verify the page count for duplex printing.',
    related: ['organize-pdf', 'page-numbers'],
    steps: [
      [
        'Locate the section break',
        'Find the physical page just before the new sheet. A printed chapter number can differ from its PDF position.',
      ],
      [
        'Set the insertion point',
        'Enter 0 before the cover or 3 after the third page. Set Number of blank pages to 1 for a single spacer.',
      ],
      [
        'Check the next spread',
        'Click Add Blank Pages. An eight-page file with one spacer should have nine pages. Check which side the next chapter starts on.',
      ],
    ],
  },
  'add-stamps': {
    description:
      'Place a PNG or JPG review stamp on a PDF, set its author and check the mark before circulating the document.',
    related: ['add-watermark', 'flatten-pdf'],
    steps: [
      [
        'Identify the reviewer',
        'Open a review copy and set Stamp Username to the name you want associated with your marks.',
      ],
      [
        'Place the stamp image',
        'Choose the stamp tool in the annotation toolbar, select your image and position it beside the decision or date.',
      ],
      [
        'Inspect the saved mark',
        'Click Save Stamped PDF and reopen the marked page. Check the size and author. An image stamp provides no certificate verification.',
      ],
    ],
  },
  'alternate-merge': {
    description:
      'Interleave two single-sided scans into reading order and catch reversed backs before printing the full PDF.',
    related: ['duplex-collate', 'reverse-pages'],
    example: {
      heading: 'Three fronts, two backs and no final blank',
      sample: 'walk-fronts.pdf',
      output: 'walk-alternate-merge.pdf',
      width: 1002,
      height: 318,
      caption:
        'The three-page fronts file above the two-page backs file with original labels off',
      result:
        'The first scan contains stops 01, 03 and 05. The second contains 02 and 04. We picked the files in two separate visits to the file chooser. Mix Pages returned five pages in order from 01 through 05. Once the backs ran out, stop 05 followed stop 04 without a blank placeholder.',
      error: 'The first pair is 01 and 04',
      solution:
        'Open the backs file on its own. If 04 comes before 02, reverse that file first. Dragging an entire file changes which stack contributes first in each round. It leaves the order inside each stack intact.',
      extra: 'walk-backs.pdf',
      extraLabel: 'Backs input',
    },
    steps: [
      [
        'Build the two stacks',
        'Choose walk-fronts.pdf and then add walk-backs.pdf. Check that the three-page row is above the two-page row. Drag by the dotted handle if the rows are reversed.',
      ],
      [
        'Check the scan direction',
        'If the last back appears first, reverse that file before mixing. Check that the backs file starts with 02 and ends with 04.',
      ],
      [
        'Verify the first pair',
        'Click Mix Pages. Look for 01, 02, 03, 04 and 05. Confirm the unpaired last page is the tide pool.',
      ],
    ],
  },
  'background-color': {
    description:
      'Change the paper color behind PDF content and check whether opaque scans or images hide the new background.',
    related: ['text-color', 'invert-colors'],
    steps: [
      [
        'Look for a clear margin',
        'Choose a page with ordinary text and a blank margin. A full-page scan can cover the background completely.',
      ],
      [
        'Choose a low-contrast tint',
        'Use Background Color to pick a light shade. Check that small labels and pale chart lines will still be readable.',
      ],
      [
        'Compare the margins',
        'Click Change Background Color. Inspect the margin and a photo separately. An opaque white image can still look white.',
      ],
    ],
  },
  'bmp-to-pdf': {
    description:
      'Turn a sequence of BMP captures into one PDF and check the page order, pixel detail and resulting paper sizes.',
    related: ['image-to-pdf', 'fix-page-size'],
    steps: [
      [
        'Collect the bitmap captures',
        'Choose the BMP files in reading order. Use Add More Files for another capture and check the list before conversion.',
      ],
      [
        'Build the capture set',
        'Click Convert to PDF. Each bitmap occupies a separate page, so four captures should make a four-page document.',
      ],
      [
        'Check size before printing',
        'Zoom into a thin line and check the paper dimensions. A large bitmap can produce a page wider than your printer paper.',
      ],
    ],
  },
  bookmark: {
    description:
      'Create a navigable PDF outline, keep existing bookmarks and check that chapter links land on the right pages.',
    related: ['table-of-contents', 'page-numbers'],
    steps: [
      [
        'Load the current outline',
        'Enable Auto-extract existing bookmarks before choosing the PDF if you want to keep its chapter entries.',
      ],
      [
        'Add a chapter destination',
        'Go to the opening page, enter the chapter title and choose Add to Page. Nest subsections under the matching chapter.',
      ],
      [
        'Test the saved outline',
        'Use Save PDF with Bookmarks. Reopen the navigation panel and try a chapter near the end as well as the first entry.',
      ],
    ],
  },
  'cbz-to-pdf': {
    description:
      'Convert CBZ or CBR comic archives into PDF pages and check the cover, page sequence and double-page artwork.',
    related: ['image-to-pdf', 'page-dimensions'],
    steps: [
      [
        'Inspect the archive order',
        'Check the image names in your archive. Numeric sorting puts page2 before page10. Give the cover a name that sorts first.',
      ],
      [
        'Select the comic archives',
        'Choose the CBZ or CBR files you can open locally. Use Add More Files for a second volume and click Convert to PDF.',
      ],
      [
        'Read across a spread',
        'Check the cover and the transition from page 9 to 10. Inspect a wide illustration before choosing a print size.',
      ],
    ],
  },
  'combine-single-page': {
    description:
      'Join PDF pages into one continuous sheet for scrolling or a wide diagram and control the gaps between sections.',
    related: ['n-up-pdf', 'page-dimensions'],
    steps: [
      [
        'Decide how to read the sheet',
        'Choose a PDF in final reading order. Use a vertical layout for a long report or horizontal for adjoining panels.',
      ],
      [
        'Set the join between pages',
        'Adjust Spacing and Background Color. For a continuous diagram start with zero spacing and leave separator lines off.',
      ],
      [
        'Inspect the seams',
        'Click Combine Pages. Open the single sheet and zoom into each join to check that grid lines and labels line up.',
      ],
    ],
  },
  'compare-pdfs': {
    description:
      'Compare two PDF revisions with synchronized views, isolate changed content and review insertions before exporting.',
    related: ['extract-pages', 'edit-pdf'],
    example: {
      heading: 'Can you spot six extra cartons?',
      sample: 'bay-12.pdf',
      output: 'bay-comparison.pdf',
      width: 1262,
      height: 750,
      caption: 'Side-by-side comparison of ND-042 with one modified text item',
      result:
        'Both dispatch slips say route 27, bay B4. We changed just the carton count. The text panel recorded one replacement, 12 to 18. The split export puts both slips on one PDF page. Look under CARTONS on the right before approving the shipment.',
      error: 'The change reads backwards',
      solution:
        'Check the two names above the panels. The left file is the starting point. Put bay-12.pdf first and bay-18.pdf second. If a replacement fails to open, the last readable file stays in that slot.',
      extra: 'bay-18.pdf',
      extraLabel: 'Revised input',
    },
    steps: [
      [
        'Choose the two revisions',
        'Place the earlier copy in the first input and the updated copy in the second. Confirm the file names before reviewing changes.',
      ],
      [
        'Read the differences',
        'Use Side-by-Side with Sync scroll for wording. Switch to Overlay to spot moved labels or a shifted table.',
      ],
      [
        'Save the two versions together',
        'Select Export and choose the split view. Open the downloaded page and compare the two carton counts with the change listed on screen.',
      ],
    ],
  },
  'csv-to-pdf': {
    description:
      'Lay out CSV rows as a PDF table and check column headings, quoted commas and long values across page breaks.',
    related: ['pdf-to-csv', 'txt-to-pdf'],
    steps: [
      [
        'Inspect the header row',
        'Put column names in the first row. Include a test value with a quoted comma if names or addresses contain punctuation.',
      ],
      [
        'Convert the table',
        'Choose the CSV file and click Convert to PDF. For a batch, extract the individual tables from the downloaded ZIP.',
      ],
      [
        'Read the widest row',
        'Check the rightmost column and a row with a long address. If a value spans two columns, check the source delimiter and quotes.',
      ],
    ],
  },
  'divide-pages': {
    description:
      'Separate facing pages from a book scan or divide a stacked PDF sheet at its midpoint and check reading order.',
    related: ['crop-pdf', 'organize-pdf'],
    example: {
      heading: 'Separate two sideways spreads into four stops',
      sample: 'walk-spreads.pdf',
      output: 'walk-divide-pages.pdf',
      width: 1002,
      height: 401,
      caption: 'Vertical split selected with the page range left empty',
      result:
        'Both spreads have a 90-degree rotation and a cropped border. The reader shows each as 600 × 420 points. A vertical cut produced four 300 × 420 point pages. The first pair reads Harbor gate then Mooring posts. The second pair reads Ferry slip then Old pier.',
      error: 'I got the top of both cards on one page',
      solution:
        'Choose Vertical for a left and right pair, even if the scanner stored the sheet sideways. Choose Horizontal for one item above another. The split changes the visible crop. Content outside it can still be recovered, so never use this to conceal private information.',
    },
    steps: [
      [
        'Find the fold',
        'Open a spread and check whether the binding falls halfway across the page. A wide outer margin can shift the split.',
      ],
      [
        'Cut along the visible seam',
        'Open walk-spreads.pdf. Leave Pages to Divide empty and select Vertical (Left & Right). Click Divide Pages. To keep the second spread intact, repeat with only 1 in the range.',
      ],
      [
        'Check both halves',
        'Inspect the inner edges of the new pair. If letters are cut, balance the margins before dividing again.',
      ],
    ],
  },
  'edit-attachments': {
    description:
      'Review embedded PDF files and remove selected attachments while keeping the supporting documents you still need.',
    related: ['extract-attachments', 'add-attachments'],
    steps: [
      [
        'Inventory the attachments',
        'Open the PDF and compare the listed names with the files you intend to share. Extract a backup before removing anything.',
      ],
      [
        'Mark files for removal',
        'Click the trash icon beside an obsolete attachment. Click again to undo a selection and confirm the remaining names.',
      ],
      [
        'Check the new list',
        'Click Save Changes and open the saved copy again. Verify that the old file is absent and the current attachment still opens.',
      ],
    ],
  },
  'edit-metadata': {
    description:
      'Edit PDF title, author, keywords and custom properties, then compare the saved values with the visible cover.',
    related: ['view-metadata', 'remove-metadata'],
    steps: [
      [
        'Read the existing properties',
        'Choose the PDF and check Title and Author. The title in a reader tab can differ from the file name and cover text.',
      ],
      [
        'Update the catalog details',
        'Enter the corrected values, separate keywords with commas and use Add Custom Field for an internal reference if needed.',
      ],
      [
        'Verify the saved properties',
        'Click Save Metadata. Reopen the copy in View Metadata and check the author and title. Printed names require a separate edit.',
      ],
    ],
  },
  'epub-to-pdf': {
    description:
      'Convert a DRM-free EPUB to fixed PDF pages and check where chapter headings, illustrations and tables break.',
    related: ['mobi-to-pdf', 'page-dimensions'],
    steps: [
      [
        'Choose a readable edition',
        'Use an EPUB you have permission to convert and can open without DRM. Note a chapter with an illustration or wide table.',
      ],
      [
        'Create fixed pages',
        'Select the EPUB and click Convert to PDF. Extract each book from the ZIP if you selected several titles.',
      ],
      [
        'Follow a chapter break',
        'Compare the heading and first paragraph with the reader view. Reflow can move a table or caption to another page.',
      ],
    ],
  },
  'extract-attachments': {
    description:
      'Save files embedded in PDFs to a ZIP and distinguish attached originals from pictures drawn on a page.',
    related: ['edit-attachments', 'extract-images'],
    steps: [
      [
        'Check for embedded files',
        'Look in the attachments panel of a PDF reader. A photo visible on a page may be page content with no separate attachment.',
      ],
      [
        'Collect the files',
        'Select the source PDFs and click Extract Attachments. Keep the archive separate from the original reports.',
      ],
      [
        'Inspect the ZIP first',
        'Compare names and file sizes with the attachment list before opening trusted files. Use Extract Images for pictures on the page.',
      ],
    ],
  },
  'fb2-to-pdf': {
    description:
      'Convert FictionBook FB2 files to PDF and inspect chapter breaks, embedded illustrations and non-Latin characters.',
    related: ['epub-to-pdf', 'bookmark'],
    steps: [
      [
        'Unpack the book',
        'If the book arrives as an FB2 ZIP, extract the .fb2 file first. Check the title and one chapter in your reader.',
      ],
      [
        'Convert the FictionBook file',
        'Choose the plain FB2 file and click Convert to PDF. Add multiple books only if you want separate converted editions.',
      ],
      [
        'Check the chapter text',
        'Look at accented letters or Cyrillic text and compare an illustration with the source. Check for missing glyphs before printing.',
      ],
    ],
  },
  'form-creator': {
    description:
      'Build a fillable PDF on an existing page or a blank sheet and verify that separate fields accept independent answers.',
    related: ['form-filler', 'flatten-pdf'],
    example: {
      heading: 'Turn the Reviewer line into a field',
      sample: 'bay-12.pdf',
      output: 'bay-form.pdf',
      width: 1328,
      height: 920,
      caption: 'A text field beside Reviewer on the one-page dispatch slip',
      result:
        'The original slip has a printed Reviewer label and zero form fields. We dragged one text box onto the line and downloaded the form. Reopening the file showed one text field named Text_1 on the same 540 × 360 point page. Try typing a name, saving a copy and opening it again.',
      error: 'The cursor skips the answer line',
      solution:
        'Open the downloaded form in a viewer that supports PDF forms. If the field count was zero, drag Text onto the page itself. Download the form directly. Printing a copy can turn the field into ordinary page content.',
    },
    steps: [
      [
        'Start with the right page',
        'Open an existing form or choose Create Blank PDF and set the paper size. Add another page if the answers need more room.',
      ],
      [
        'Place the answer fields',
        'Drag a text field next to its label. Give independent answers distinct field names and leave room for the longest expected value.',
      ],
      [
        'Try a completed copy',
        'Click Download PDF Form. In Form Filler, enter a reviewer name, save a copy and reopen it. If starting from a custom blank page, use whole numbers from 72 to 14400 points for both sides.',
      ],
    ],
  },
  'header-footer': {
    description:
      'Add section names and running page counts to PDF headers or footers without covering the existing document text.',
    related: ['page-numbers', 'add-watermark'],
    example: {
      heading: 'Leave the two covers clean',
      sample: 'walk.pdf',
      output: 'walk-header-footer.pdf',
      width: 1002,
      height: 464,
      caption:
        'Pages 2 to 5 with Tide Walk at top left and Sheet {page} of {total} at bottom right',
      result:
        'We marked only the four inside pages of a six-page guide. The first footer reads Sheet 2 of 6 and the last reads Sheet 5 of 6. Both covers stayed clear. The top-left text starts 40 points from the visible left edge even on the rotated pages.',
      error: 'The first footer starts at 2',
      solution:
        'The page token uses the original position. Restricting the range does not restart the count. To number the inside pages from 1, extract them first, mark the shorter file and put the covers back. Shorten long lines if the left and center fields would overlap.',
    },
    steps: [
      [
        'Find space around the text',
        'Check a page with a large table or footnote. Pick a header or footer position with enough clear space for the new line.',
      ],
      [
        'Mark just the inside pages',
        'Enter 2-5 in Page Range, Tide Walk in Header Left and Sheet {page} of {total} in Footer Right. Leave the other four boxes empty and click Add Header & Footer.',
      ],
      [
        'Review the last number',
        'Open the exported file. Check the cover, the first numbered sheet and the last footer for overlaps or clipped digits.',
      ],
    ],
  },
  'heic-to-pdf': {
    description:
      'Collect iPhone HEIC or HEIF photos in one PDF and check portrait orientation, order and file size before sharing.',
    related: ['image-to-pdf', 'compress-pdf'],
    steps: [
      [
        'Line up the photos',
        'Choose the HEIC or HEIF originals. Check the order in the file list, especially when portrait and landscape shots alternate.',
      ],
      [
        'Create the photo document',
        'Click Convert to PDF. Allow time for full-resolution photos to decode and try a smaller group if memory runs low.',
      ],
      [
        'Inspect a portrait shot',
        'Open the PDF on the receiving device. Check orientation and compare its size with the mail limit before sending.',
      ],
    ],
  },
  'invert-colors': {
    description:
      'Invert a bright PDF for reading on a dark background and check how photos, diagrams and fine type change.',
    related: ['adjust-colors', 'pdf-to-greyscale'],
    steps: [
      [
        'Find a representative sheet',
        'Pick a text-heavy PDF. Look for a page that also has a photograph or chart so you can judge the color change.',
      ],
      [
        'Reverse the colors',
        'Click Invert Colors to render light areas dark and dark areas light. Keep the source for searching or copying text.',
      ],
      [
        'Read the chart legend',
        'Compare the colored keys with the original. For a photo-heavy document, a smaller brightness adjustment may be easier to read.',
      ],
    ],
  },
  'jpg-to-pdf': {
    description:
      'Build a PDF from JPEG photos and compare quality settings for small print, image detail and attachment size.',
    related: ['image-to-pdf', 'compress-pdf'],
    example: {
      heading: 'Why did the smaller attachment print larger?',
      sample: 'pier.jpg',
      output: 'pier-photo.pdf',
      width: 1068,
      height: 779,
      caption: 'West Pier JPEG selected at High Quality before conversion',
      result:
        'The West Pier card is 600 × 360 pixels with a 144 dpi density tag. At High, the PDF measured 300 × 180 points and took 30,100 bytes. At Medium, Chrome produced a 17,193-byte file with a 450 × 270 point page. Re-encoding changed the physical size even though the lettering still fit.',
      error: 'My badge no longer fits the paper slot',
      solution:
        'Use High when the original density matters. Check page properties in the saved PDF and print at actual size. If the source has no reliable density tag, set the paper size separately. A JPEG header error means you should check the original format instead of renaming a PNG.',
      extra: 'pier-photo-medium.pdf',
      extraLabel: 'Medium quality',
    },
    steps: [
      [
        'Choose a detail to protect',
        'Select the JPG files in order. Find a receipt number or small caption that must remain legible after conversion.',
      ],
      [
        'Choose PDF Quality',
        'Try High Quality for the original JPEG detail or Medium for a smaller copy. Click Convert to PDF with the same photos each time.',
      ],
      [
        'Compare physical dimensions',
        'Read the width and height under PDF properties. With pier.jpg, check the High copy against the Medium copy before printing a sheet of labels.',
      ],
    ],
  },
  'linearize-pdf': {
    description:
      'Prepare a PDF for fast web viewing and check whether the first page can open before the whole file transfers.',
    related: ['compress-pdf', 'page-dimensions'],
    steps: [
      [
        'Choose a long document',
        'Select a large report with a recognizable cover. Save a baseline copy so you can compare the first page and final page.',
      ],
      [
        'Reorder the PDF data',
        'Click Linearize PDF(s) and extract the processed document from linearized-pdfs.zip. Keep its page order unchanged.',
      ],
      [
        'Check delivery in a viewer',
        'Check Fast Web View in document properties. Early display also depends on a reader and host that support byte-range requests.',
      ],
    ],
  },
  'markdown-to-pdf': {
    description:
      'Print Markdown as a PDF from the live preview and adjust margins or scale when code and tables exceed the page.',
    related: ['txt-to-pdf', 'pdf-to-markdown'],
    example: {
      heading: 'Check the last column and the last line',
      sample: 'bay-notes.md',
      output: 'bay-notes.pdf',
      width: 1230,
      height: 655,
      caption:
        'Markdown source and preview showing two carton counts and a handoff checklist',
      result:
        'We printed the dispatch notes on A4 using Chrome. The saved page contains two table rows, Blue labels 8 and Green labels 4. Their sum matches the 12 cartons in the second checklist item. The final code block still reads “Reference: ND-042”. Other print settings can change the page count.',
      error: 'The quantities disappear at the right edge',
      solution:
        'If the table is missing in Preview, check the separator row beneath Item and Cartons. If it looks right there, lower the print scale or switch to landscape. Check both numbers and the final reference in the saved copy.',
    },
    steps: [
      [
        'Load the Markdown source',
        'Use Upload to open bay-notes.md or paste your own notes. Check that Preview shows a table with two rows. An empty editor will ask for text before opening Print.',
      ],
      [
        'Inspect the print preview',
        'Click Export PDF and select Save as PDF in the print dialog. Set the paper size before adjusting margins or scale.',
      ],
      [
        'Check the longest line',
        'Open the saved file and inspect wide table rows and code blocks. Reduce the print scale if the last column is missing.',
      ],
    ],
  },
  'mobi-to-pdf': {
    description:
      'Create fixed PDF pages from a DRM-free MOBI book and check the chapter order and the placement of illustrations.',
    related: ['epub-to-pdf', 'fb2-to-pdf'],
    steps: [
      [
        'Check the book format',
        'Choose a .mobi file you have permission to convert. Protected purchases and other Kindle formats need a compatible authorized edition.',
      ],
      [
        'Convert the selected book',
        'Click Convert to PDF and allow the reading engine to load. Try a single volume first if you have a large collection.',
      ],
      [
        'Compare a chapter opening',
        'Check the first heading and a page with an illustration. The fixed page breaks can differ from those in an ebook reader.',
      ],
    ],
  },
  'n-up-pdf': {
    description:
      'Print two or more PDF pages per sheet in reading order and balance paper savings against the size of the text.',
    related: ['pdf-booklet', 'fix-page-size'],
    example: {
      heading: 'Six stops on two Letter pages',
      sample: 'walk.pdf',
      output: 'walk-n-up-pdf.pdf',
      width: 1002,
      height: 453,
      caption:
        'Four pages per sheet on portrait Letter with margins and borders enabled',
      result:
        'We used a 612 × 792 point sheet with 36-point margins and a 10-point gap. Each of the four cells is 265 × 355 points. Stops 01 and 02 sit above 03 and 04. On the second page, only the top row is occupied. The colored frame around each card stays inside the black border.',
      error: 'The handout printed much smaller than the preview',
      solution:
        'Check the printer setting for pages per sheet. Choose one because the PDF already contains the grid. If the small captions still look cramped, export two per sheet instead. Use booklet mode only when the stack will be folded.',
    },
    steps: [
      [
        'Count the handout pages',
        'Open walk.pdf and count six stop cards. At four per sheet, expect two output pages with two unused cells on the second.',
      ],
      [
        'Set up the handout',
        'Choose 4-up, Letter and Portrait. Check Add Margins and Add Border, then click Create N-Up PDF. Read across each row before moving down.',
      ],
      [
        'Read the smallest labels',
        'Print one sheet at actual size. Reduce the number of pages per sheet if figure labels are too small. Check the last empty cell.',
      ],
    ],
  },
  'page-dimensions': {
    description:
      'Find mixed A4 and Letter pages, compare physical dimensions in different units and export a page inventory as CSV.',
    related: ['fix-page-size', 'crop-pdf'],
    steps: [
      [
        'Read the size summary',
        'Open the PDF and compare the number of distinct sizes with the page count. Look for an insert that differs from the main report.',
      ],
      [
        'Compare width and height',
        'Choose the units used by your print shop. Check whether an outlier is a different paper size or simply a landscape page.',
      ],
      [
        'Save the page inventory',
        'Click Export to CSV. Use the page numbers in the table to locate the sheets that need resizing before printing.',
      ],
    ],
  },
  'page-numbers': {
    description:
      'Place visible page numbers on PDF sheets and check that the first, last and widest numbers clear the existing footer.',
    related: ['header-footer', 'add-page-labels'],
    example: {
      heading: 'Do all six numbers land on the same edge?',
      sample: 'walk.pdf',
      output: 'walk-page-numbers.pdf',
      width: 1002,
      height: 243,
      caption: 'Bottom Center with the current page and total at 12 points',
      result:
        'The six Tide Walk cards look upright in a reader. Underneath, the file uses four different page rotations and an offset crop. We measured the center of each number at 150 points across the visible 300-point page. All six baselines sat 16.8 points above the bottom, including 2 / 6 on the quarter-turn page.',
      error: 'The digits sit on top of a caption',
      solution:
        'Check the busiest page before printing. Move the number to a clear corner or reduce the font. If you see two sets of numbers, start again from the unnumbered source. Adding a number does not remove existing artwork.',
    },
    steps: [
      [
        'Inspect the bottom margin',
        'Choose a document and look for an empty corner or a clear strip above the header. Include the cover when counting pages.',
      ],
      [
        'Match the proof',
        'Open walk.pdf, select Bottom Center and the slash format with a total. Set 12 points and click Add Page Numbers. Compare the lower edges on pages 2, 3 and 4.',
      ],
      [
        'Check the final digits',
        'Open the saved copy. Inspect page 1 and the last page for overlap. Use page labels separately for viewer navigation.',
      ],
    ],
  },
  'pdf-booklet': {
    description:
      'Arrange a PDF for folded booklet printing, preview the outer sheet and test the duplex direction before printing a full run.',
    related: ['n-up-pdf', 'page-dimensions'],
    example: {
      heading: 'Where do two blanks go in a six-page booklet?',
      sample: 'walk.pdf',
      output: 'walk-pdf-booklet.pdf',
      width: 970,
      height: 750,
      caption:
        'Front of the second sheet with stop 06 on the left and stop 03 on the right',
      result:
        'The download has four landscape Letter sides for two duplex sheets. The outer sheet reads blank | 01 on the front and 02 | blank on the back. The inner sheet reads 06 | 03 and 04 | 05. Nesting the inner sheet inside the outer one places both blanks after stop 06.',
      error: 'The reverse side is upside down',
      solution:
        'Print only the first two output pages on one sheet. Start with short-edge flipping for landscape Letter and fold the sheet. If 02 is inverted behind 01, change the duplex edge. Use one PDF page per side and turn off any second booklet arrangement in the printer.',
    },
    steps: [
      [
        'Count groups of four',
        'Choose a document in reading order. A folded sheet holds four pages, so allow for blank positions when the total is uneven.',
      ],
      [
        'Check the outer sheet',
        'Choose the 1 × 2 booklet grid, Letter paper and automatic orientation. Click Generate Preview. On the first side the cover belongs on the right. Regenerate the preview after changing rotation.',
      ],
      [
        'Fold a test sheet',
        'Click Create Booklet and print a duplex test. Fold it and check that the back is upright before printing the remaining copies.',
      ],
    ],
  },
  'pdf-layers': {
    description:
      'Inspect optional content groups in a layered PDF and check which map labels or drawing overlays are visible on opening.',
    related: ['view-metadata', 'rasterize-pdf'],
    steps: [
      [
        'Load the drawing layers',
        'Select a layered drawing and click Load Layers. An empty list can mean the artwork was exported as a single flat page.',
      ],
      [
        'Test one group at a time',
        'Toggle a named group such as dimensions or labels. Check the preview for other objects that share that layer.',
      ],
      [
        'Confirm the opening view',
        'Click Download Modified PDF and reopen it in a layer-aware reader. Hidden groups can be switched back on, so keep confidential data out.',
      ],
    ],
  },
  'pdf-to-bmp': {
    description:
      'Render PDF sheets as BMP bitmaps for older software and verify image dimensions and page order after extraction.',
    related: ['pdf-to-png', 'pdf-to-tiff'],
    example: {
      heading: 'Budget space for a legacy import',
      sample: 'bay-12.pdf',
      output: 'dispatch.bmp',
      width: 1068,
      height: 610,
      caption: 'One dispatch sheet loaded for conversion to BMP',
      result:
        'Our 540 × 360 point slip produced a 1080 × 720 bitmap. Each row holds 3,240 bytes of color. Multiply by 720 rows and add the 54-byte header to get the exact 2,332,854-byte download. We reopened it as a 24-bit BMP and checked the blue header was at the top.',
      error: 'The receiving program refuses a .bmp file',
      solution:
        'Inspect the file type in an image viewer. A BMP starts with the letters BM. An older export may contain PNG data behind a BMP extension. Convert again from the PDF and check the dimensions and color depth against the importer requirements.',
    },
    steps: [
      [
        'Check the target application',
        'Confirm that the receiving software accepts BMP. Use a short sample first because bitmap pages can occupy substantial disk space.',
      ],
      [
        'Check a known row',
        'Convert bay-12.pdf and open the result at 100%. Look for the navy heading at the top and the number 12 under CARTONS. A multi-page input gives a ZIP with one bitmap per page.',
      ],
      [
        'Verify bitmap dimensions',
        'Check the image properties. At twice the page dimensions a 612 by 792 point Letter sheet should measure 1224 by 1584 pixels.',
      ],
    ],
  },
  'pdf-to-greyscale': {
    description:
      'Convert colored PDF pages to grayscale images and check whether chart categories remain distinct in monochrome prints.',
    related: ['rasterize-pdf', 'invert-colors'],
    steps: [
      [
        'Choose a color-dependent page',
        'Identify a chart that relies on red and green or another color pair. Keep the source for selectable text and color reference.',
      ],
      [
        'Render in shades of gray',
        'Click Convert to Greyscale. The output uses page images, so retain the original if readers need to search the text.',
      ],
      [
        'Check the printed contrast',
        'Compare the legend with the graph and print a test sheet. Add labels in the original if two colors become the same shade.',
      ],
    ],
  },
  'pdf-to-json': {
    description:
      'Export a PDF as CPDF object data, keep the raw JSON intact for restoration or choose a text-oriented format for analysis.',
    related: ['json-to-pdf', 'prepare-pdf-for-ai'],
    steps: [
      [
        'Choose the source document',
        'Select a PDF whose internal structure you need to inspect. For readable paragraphs or search indexing, use the text or AI export instead.',
      ],
      [
        'Extract the object data',
        'Click Convert to JSON. Unzip the download and keep the original .json member unchanged. Its streams may contain binary data.',
      ],
      [
        'Try restoring the export',
        'Open the extracted file in JSON to PDF. Compare the rebuilt page count and a distinctive line of text with your original.',
      ],
    ],
  },
  'pdf-to-markdown': {
    description:
      'Convert selectable PDF text to Markdown and review inferred headings, reading order and embedded image data.',
    related: ['pdf-to-text', 'markdown-to-pdf'],
    steps: [
      [
        'Check for selectable text',
        'Try selecting a paragraph in the source. Run OCR on an image-only scan before expecting editable Markdown.',
      ],
      [
        'Decide how to handle images',
        'Enable Include images as base64 for an embedded copy or leave it off for easier text editing. Click Convert to Markdown.',
      ],
      [
        'Review the document structure',
        'Open the .md file in a previewer. Check heading levels, two-column passages and table rows against the printed layout.',
      ],
    ],
  },
  'pdf-to-pdfa': {
    description:
      'Choose a PDF/A archive profile, decide whether to pre-flatten difficult pages and check the result with a validator.',
    related: ['view-metadata', 'validate-signature-pdf'],
    example: {
      heading: 'Did the dispatch reference stay searchable?',
      sample: 'bay-12.pdf',
      output: 'bay-archive.pdf',
      width: 1182,
      height: 263,
      caption: 'PDF/A-2b selected with Pre-flatten PDF turned off',
      result:
        'With pre-flattening off, our 1,871-byte slip became a 15,381-byte file. We extracted ND-042 and all three dispatch values from its single page. We also found an output intent and the PDF/A identification values 2 and B. These checks do not establish conformance.',
      error: 'The archive rejects a file marked 2b',
      solution:
        'Read the exact failure in the archive validator. For a font issue, first export again with embedded fonts. If an image-only copy is acceptable, try Pre-flatten PDF and validate again. In a two-file batch this setting rasterized both slips, so keep the editable originals.',
    },
    steps: [
      [
        'Read the archive requirement',
        'Check which PDF/A version the recipient requires. Select that profile under PDF/A Version and keep the signed or editable original.',
      ],
      [
        'Try the ordinary conversion',
        'Leave Pre-flatten PDF off and click Convert to PDF/A. Try finding ND-042 in the result before deciding whether to turn every page into a 300 DPI image.',
      ],
      [
        'Validate the archive copy',
        'Run the saved file through the validator required by the archive. A successful download alone cannot confirm conformance.',
      ],
    ],
  },
  'pdf-to-svg': {
    description:
      'Export individual PDF pages as SVG artwork and check which elements stay sharp at large sizes and which are embedded pixels.',
    related: ['pdf-to-png', 'svg-to-pdf'],
    steps: [
      [
        'Select the artwork pages',
        'Choose a PDF with line art or diagrams. Extract a short range first if you only need a few figures from a large manual.',
      ],
      [
        'Open the SVG output',
        'Click Convert to SVG. Open the single graphic or unzip the individual page files before importing them into a drawing application.',
      ],
      [
        'Zoom into a label',
        'Check fine lines and photographs separately. Outlined letters scale as shapes and embedded photos still have their original pixel limits.',
      ],
    ],
  },
  'pdf-to-tiff': {
    description:
      'Export PDF pages as separate TIFF images or one multi-page file with the resolution and color mode your archive needs.',
    related: ['tiff-to-pdf', 'pdf-to-png'],
    example: {
      heading: 'Double the resolution of a dispatch slip',
      sample: 'bay-12.pdf',
      output: 'dispatch.tiff',
      width: 1068,
      height: 924,
      caption:
        '144 DPI with LZW compression and RGB color, multi-page mode off',
      result:
        'We kept RGB and LZW fixed. At 72 DPI one sheet was 540 × 360 pixels and 15,934 bytes. At 144 DPI it was 1080 × 720 pixels and 40,788 bytes. The pixel count quadrupled. We read both resolution tags back from each file and confirmed that the print width was still 7.5 inches.',
      error: 'Color Mode is locked to black and white',
      solution:
        'CCITT Group 4 requires one-bit pages. Switch compression to LZW before choosing RGB for a color stamp. For JPEG compression use grayscale or RGB. If a reader shows one sheet of a multi-page file, inspect its frame list or export separate TIFFs.',
      extra: 'dispatch-72.tiff',
      extraLabel: '72 DPI',
    },
    steps: [
      [
        'Match the receiving system',
        'Check the required DPI, color mode and compression before selecting the PDF. Test with a page containing both fine text and a photograph.',
      ],
      [
        'Set a controlled comparison',
        'Open bay-12.pdf. Choose LZW and Color (RGB), then compare 72 and 144 DPI. Leave Save as multi-page TIFF off for separate images or enable it to keep sheets together.',
      ],
      [
        'Count the image frames',
        'Open the output in a TIFF viewer that supports multiple frames. Check the page count before assuming that only the first page was saved.',
      ],
    ],
  },
  'pdf-to-webp': {
    description:
      'Create WebP previews of PDF pages and choose image quality by comparing small text, sharp edges and download size.',
    related: ['pdf-to-jpg', 'pdf-to-png'],
    example: {
      heading: 'How much space did a lower setting save?',
      sample: 'bay-12.pdf',
      output: 'dispatch.webp',
      width: 1068,
      height: 698,
      caption: 'WebP quality set to 85% for the dispatch preview',
      result:
        'At 85% the preview used 16,208 bytes. At 45% the same dispatch slip took 10,474 bytes. Both images measured 1080 × 720 pixels. That saved 5,734 bytes without changing the display width. Open the small line below Reviewer at full size to judge whether the saving is worth it.',
      error: 'The browser cannot encode WebP',
      solution:
        'If the converter reports a WebP encoding failure, try a different browser or export PNG for small text. Changing a PNG filename to .webp leaves the original format in place. For a multi-page export, unpack the ZIP before uploading individual images.',
      extra: 'dispatch-45.webp',
      extraLabel: '45% quality',
    },
    steps: [
      [
        'Pick a representative preview',
        'Choose a PDF with a page that includes fine print and a photograph. Use the same page for each quality comparison.',
      ],
      [
        'Measure two quality settings',
        'Convert bay-12.pdf at 85%, save the image under a new name and repeat at 45%. Compare the reference ND-042 and the small footer in both files.',
      ],
      [
        'Inspect the web image',
        'Extract the page images if needed and open one at its intended display width. Watch for halos around letters and blurred small numbers.',
      ],
    ],
  },
  'pdf-to-zip': {
    description:
      'Bundle separate PDFs in a ZIP for delivery and verify file names and document counts without merging the pages.',
    related: ['merge-pdf', 'compress-pdf'],
    steps: [
      [
        'Collect the delivery set',
        'Select the reports and their appendices. Count the documents and check for repeated file names from different folders.',
      ],
      [
        'Build the archive',
        'Click Create ZIP Archive. The PDFs remain separate files, so reduce large documents individually if you have a size limit.',
      ],
      [
        'Check the recipient view',
        'Open the ZIP and compare the entry count with your list. Inspect any numbered duplicates to confirm both versions are included.',
      ],
    ],
  },
  'png-to-pdf': {
    description:
      'Turn PNG screenshots into PDF pages and check transparency, text sharpness and the dimensions of each sheet.',
    related: ['image-to-pdf', 'fix-page-size'],
    example: {
      heading: 'When a screenshot gets bigger at Medium',
      sample: 'pier.png',
      output: 'pier-print.pdf',
      width: 1068,
      height: 779,
      caption: 'Transparent PNG ready to convert at Medium Quality',
      result:
        'We drew a 600 × 360 label with transparent corners. The 14,400-byte PNG became a 16,868-byte PDF at Medium. High came to 14,819 bytes and kept the transparency mask. On the dark strip above WATER LEVEL, zoom in on the thin mint rule to compare JPEG edges with the original.',
      error: 'A dark rectangle surrounds the label',
      solution:
        'Check the source over a checkerboard. If the corners are already dark, export a transparent PNG from the drawing app. For a transparent source, High keeps the mask. Medium and Low put white behind the artwork before JPEG compression.',
      extra: 'pier-print-high.pdf',
      extraLabel: 'High quality',
    },
    steps: [
      [
        'Arrange the screenshots',
        'Choose the PNG files in reading order. Include a capture with small type or a transparent logo when testing quality.',
      ],
      [
        'Compare two exports',
        'Choose Medium and save from_pngs.pdf. Rename that copy before repeating with High. Compare both the size in bytes and the fine rule above WATER LEVEL.',
      ],
      [
        'Inspect transparent areas',
        'Zoom into the logo and compare thin strokes with the source. A white viewer background can make transparent areas look solid.',
      ],
    ],
  },
  'posterize-pdf': {
    description:
      'Tile a large PDF drawing across several sheets, set an overlap for trimming and check the joins before assembly.',
    related: ['page-dimensions', 'crop-pdf'],
    steps: [
      [
        'Plan the tile grid',
        'Choose the poster and set Rows and Columns. A grid of two rows by two columns produces four tiles for each source page.',
      ],
      [
        'Allow for trimming',
        'Choose Page Size and Orientation, then add overlap so neighboring sheets share a strip of artwork. Check the preview before clicking Posterize PDF.',
      ],
      [
        'Align a test pair',
        'Print two adjacent tiles at actual size. Match a line across the overlap before trimming the rest of the sheets.',
      ],
    ],
  },
  'prepare-pdf-for-ai': {
    description:
      'Prepare page-level text and metadata for a retrieval pipeline and check whether scanned sheets need OCR before extraction.',
    related: ['pdf-to-markdown', 'pdf-to-text'],
    steps: [
      [
        'Check the source text',
        'Select a paragraph in the PDF. If the page is only a scan, create a searchable copy with OCR before extracting records.',
      ],
      [
        'Build the page records',
        'Click Extract for AI and open the resulting JSON. For several documents, extract the individual JSON files from the ZIP.',
      ],
      [
        'Trace a quoted sentence',
        'Pick a sentence near the end and locate its page record. Verify the page metadata before using it for citations in your index.',
      ],
    ],
  },
  'psd-to-pdf': {
    description:
      'Make a PDF proof from the composite preview in a Photoshop document and check layer visibility and cropping.',
    related: ['png-to-pdf', 'image-to-pdf'],
    steps: [
      [
        'Prepare the visible composite',
        'Save a PSD with the intended layers visible and a compatibility composite included. Keep the layered source for future edits.',
      ],
      [
        'Convert the proof',
        'Select the PSD and click Convert to PDF. If the file cannot be read, export a fresh composite from the design application.',
      ],
      [
        'Compare the proof at full size',
        'Inspect blend effects, text edges and the outer canvas against the original preview. The PDF carries the rendered design without editable PSD layers.',
      ],
    ],
  },
  'rasterize-pdf': {
    description:
      'Render PDF pages as images inside a new PDF and choose a resolution that keeps small text readable on screen or paper.',
    related: ['pdf-to-png', 'ocr-pdf'],
    steps: [
      [
        'Keep a searchable original',
        'Choose a copy of the PDF. Rendering changes selectable text and interactive elements into pixels, so finish form edits first.',
      ],
      [
        'Balance resolution and size',
        'Select DPI and Image Format. Try 150 DPI for a screen copy or 300 for small print. Click Rasterize PDF.',
      ],
      [
        'Inspect a fine detail',
        'Zoom into a footnote or diagram and compare the file size. Use OCR on a separate copy if the image pages need searchable text.',
      ],
    ],
  },
  'remove-blank-pages': {
    description:
      'Detect likely blank sheets in a scanned PDF and review faint marks and intentional spacers before deleting pages.',
    related: ['delete-pages', 'organize-pdf'],
    example: {
      heading: 'One empty sheet and one short signature',
      sample: 'bay-scan.pdf',
      output: 'bay-kept.pdf',
      width: 1182,
      height: 353,
      caption:
        'At 80% sensitivity, page 2 is checked for removal and page 3 is left unchecked',
      result:
        'Our four-page test packet has a completely white second sheet. The third has just one line, “KEEP: signed by Alex”. At 80%, both fell below the ink threshold. Text detection protected page 3 from automatic selection. The saved file has three pages, with the signature between the dispatch slip and the receipt.',
      error: 'A handwritten mark is still checked',
      solution:
        'A photograph of a signature may contain no selectable text. Open the thumbnail, uncheck that sheet and inspect every other candidate. Raising Sensitivity narrows the search. Run detection again and review the new selections.',
    },
    steps: [
      [
        'Find a borderline page',
        'Choose a scan and note any sheet with a faint signature, pencil mark or small page number. These need a manual check.',
      ],
      [
        'Review detection candidates',
        'Click Detect Blank Pages. Compare pages 2 and 3 in bay-scan.pdf. Only checked thumbnails will be removed. Text found on a candidate leaves it unchecked.',
      ],
      [
        'Confirm the page count',
        'Deselect any intentional spacers. Click Remove Selected Blank Pages and check the sheets on both sides of each deletion.',
      ],
    ],
  },
  'repair-pdf': {
    description:
      'Try rebuilding a damaged PDF structure and check the last page, illustrations and text before relying on the recovered copy.',
    related: ['extract-pages', 'view-metadata'],
    example: {
      heading: 'What can a missing end marker tell you?',
      sample: 'bay-damaged.pdf',
      output: 'bay-repaired.pdf',
      width: 1328,
      height: 646,
      caption: 'The shortened dispatch file selected for Repair PDF',
      result:
        'We cut the final %%EOF line from a 1,871-byte slip, leaving 1,865 bytes. Some readers still open it. Repair produced a 1,643-byte PDF with an end marker and one readable page. We checked ND-042, bay B4 and the count of 12 against the intact copy. The smaller size alone says little about recovery.',
      error: 'Only one file comes back from a batch',
      solution:
        'We paired this sample with a file containing only a PDF header and an end marker. The tool named the failed file and downloaded the readable result by itself. If a page is missing, ask for the original export. Rewriting the structure cannot recreate the lost text.',
      extra: 'bay-12.pdf',
      extraLabel: 'Undamaged original',
    },
    steps: [
      [
        'Keep the damaged original',
        'Make a separate copy. If a download stopped early, try getting the complete source first. Missing bytes may contain whole pages.',
      ],
      [
        'Attempt a structural repair',
        'Choose the damaged PDF and click Repair PDF. Try a single file first to isolate failures when several documents are affected.',
      ],
      [
        'Check what survived',
        'Open the recovered copy alongside bay-12.pdf. Compare the page count, the three dispatch values and the last line. Check the failure notice before discarding any batch inputs.',
      ],
    ],
  },
  'reverse-pages': {
    description:
      'Reverse a scan that starts with the last page and check the corrected order before combining fronts and backs.',
    related: ['alternate-merge', 'organize-pdf'],
    steps: [
      [
        'Read the first and last sheets',
        'Check that the entire PDF runs backwards. If only a few sheets are misplaced, arrange those pages individually instead.',
      ],
      [
        'Reverse the sequence',
        'Click Reverse Pages. A scan in the order 4,3,2,1 should now begin with page 1 without turning any page upside down.',
      ],
      [
        'Check the middle pair',
        'Open the copy and inspect pages 2 and 3 as well as the cover. For duplex scans, interleave the corrected backs with the fronts next.',
      ],
    ],
  },
  'rotate-custom': {
    description:
      'Straighten individual PDF sheets by a fractional angle and inspect the edges for clipped text after rotation.',
    related: ['rotate-pdf', 'deskew-pdf'],
    steps: [
      [
        'Use a line as a guide',
        'Find a tilted baseline or table rule in the thumbnail. Check a second page to see whether the tilt is consistent.',
      ],
      [
        'Try a small correction',
        'Enter a small angle such as 1.5 or -1.5 under the page. Use Apply to All only if the other sheets lean the same way.',
      ],
      [
        'Inspect the corners',
        'Click Apply Rotations and inspect the outermost lines. Use quarter turns instead for pages that are completely sideways.',
      ],
    ],
  },
  'svg-to-pdf': {
    description:
      'Render SVG drawings into PDF pages and check pixel dimensions, linked assets and label clarity before printing.',
    related: ['pdf-to-svg', 'png-to-pdf'],
    steps: [
      [
        'Prepare a self-contained SVG',
        'Check the width and height in the SVG. Include the images and fonts the drawing needs so the preview can render without linked files.',
      ],
      [
        'Render the drawing',
        'Choose the SVG files and select PDF Quality. Click Convert to PDF to place a rendered image of each drawing on a page.',
      ],
      [
        'Check fine strokes',
        'Zoom into curves and small labels. If edges look coarse, increase the SVG render dimensions before conversion or use a vector export from your editor.',
      ],
    ],
  },
  'table-of-contents': {
    description:
      'Generate a printed table of contents from PDF bookmarks and verify where the first and last chapter entries lead.',
    related: ['bookmark', 'page-numbers'],
    steps: [
      [
        'Check the bookmark outline',
        'Open the source in a reader and review the outline. Add chapter bookmarks first if the PDF only has printed headings.',
      ],
      [
        'Choose the contents layout',
        'Set TOC Title, Font Family and Font Size. Choose whether the contents page needs its own bookmark and click Generate Table of Contents.',
      ],
      [
        'Check chapter destinations',
        'Compare the first and last entries with their chapter pages. Check a long title for wrapping and shorten the source bookmark if necessary.',
      ],
    ],
  },
  'text-color': {
    description:
      'Recolor dark pixels on PDF pages and check how the change affects table borders, lettering, signatures and logos.',
    related: ['background-color', 'adjust-colors'],
    steps: [
      [
        'Identify other dark elements',
        'Pick a page with text and a logo or grid. The tool works on dark pixels and can change rules and illustrations as well as letters.',
      ],
      [
        'Choose a readable color',
        'Set New Text Color to a shade that contrasts with the paper. Click Change Text Color and keep the original editable copy.',
      ],
      [
        'Compare the non-text details',
        'Inspect thin borders and the logo at high zoom. If only one word should change, edit that text in the source file instead.',
      ],
    ],
  },
  'tiff-to-pdf': {
    description:
      'Convert multi-frame TIFF scans into PDF pages and verify the frame count, file sequence and legibility of small type.',
    related: ['pdf-to-tiff', 'page-dimensions'],
    steps: [
      [
        'Count the TIFF frames',
        'Open the source in a multi-page TIFF viewer. Note the number of frames in each file before selecting the scans in order.',
      ],
      [
        'Choose the scan quality',
        'Set PDF Quality and click Convert to PDF. Each frame should become a page, including later frames that a basic image viewer may hide.',
      ],
      [
        'Verify the last frame',
        'Check the last page of each scan and compare the total with your frame count. Inspect any small serial numbers at reading size.',
      ],
    ],
  },
  'txt-to-pdf': {
    description:
      'Lay out typed notes or TXT files as a PDF with a chosen font and paper size and check wrapping on the longest lines.',
    related: ['markdown-to-pdf', 'csv-to-pdf'],
    steps: [
      [
        'Choose a text source',
        'Select Type Text to paste a note or Upload Files for saved TXT documents. Include a line with any special characters you need.',
      ],
      [
        'Set the page layout',
        'Choose Font Family, Font Size, Text Color and Page Size. For fixed-width columns, check their alignment before clicking Create PDF.',
      ],
      [
        'Check the longest line',
        'Inspect page breaks, punctuation and any characters shown as empty boxes. Try another font or reduce the size if a line wraps unexpectedly.',
      ],
    ],
  },
  'view-metadata': {
    description:
      'Inspect author details, software names and dates stored in a PDF and copy the property values as JSON for comparison.',
    related: ['edit-metadata', 'remove-metadata'],
    steps: [
      [
        'Inspect the file before sharing',
        'Choose the PDF and look for a personal author name, a working title or an application name that should stay internal.',
      ],
      [
        'Compare property sources',
        'Check the document information and any XMP entries. If titles or dates differ, record both values before making changes.',
      ],
      [
        'Save a comparison record',
        'Click Copy Metadata as JSON and paste it into a private note. Inspect the revised PDF again after editing or removing properties.',
      ],
    ],
  },
  'webp-to-pdf': {
    description:
      'Combine WebP images into a PDF and check how image dimensions affect the resulting page sizes and print layout.',
    related: ['image-to-pdf', 'fix-page-size'],
    example: {
      heading: 'Does a transparent WebP stay transparent on paper?',
      sample: 'pier.webp',
      output: 'pier-card.pdf',
      width: 1068,
      height: 779,
      caption: 'High Quality selected for the WebP field card',
      result:
        'The WebP source took 6,054 bytes. Our High export decoded the still frame and stored a separate transparency mask in a 14,769-byte PDF. Medium used JPEG on white and took 16,869 bytes. Both pages measured 600 × 360 points. The two white corners look alike in a viewer, but only the High copy can show a color placed behind it.',
      error: 'Only one frame of an animation appears',
      solution:
        'This tool makes one still page per file. Export the frames you need as separate images first. For artwork that will sit on a colored sheet, choose High and check a corner over the intended background.',
      extra: 'pier-card-medium.pdf',
      extraLabel: 'Medium quality',
    },
    steps: [
      [
        'Check the source dimensions',
        'Choose the WebP images and review their order. A wide banner and a square icon can produce very different paper sizes.',
      ],
      [
        'Keep a cutout on the page',
        'Choose High under PDF Quality for the rounded corners in pier.webp. Use Medium only if a white background is acceptable, then click Convert to PDF.',
      ],
      [
        'Measure the output',
        'Inspect the page dimensions before printing. A 1600-pixel banner can become a 1600-point sheet. Resize the PDF if standard paper is required.',
      ],
    ],
  },
  'xml-to-pdf': {
    description:
      'Render repeating XML records as PDF tables and verify column names, optional elements and the last row of each group.',
    related: ['csv-to-pdf', 'txt-to-pdf'],
    steps: [
      [
        'Find the repeated elements',
        'Choose an XML file with sibling records such as orders. Note the first and last identifiers and a record with a missing optional field.',
      ],
      [
        'Generate the table pages',
        'Select the XML and click Convert to PDF. For multiple files, extract each document from the resulting archive.',
      ],
      [
        'Compare the columns',
        'Match headings to child element names and check that missing values did not shift the next column. For literal markup, print the XML as text.',
      ],
    ],
  },
  'xps-to-pdf': {
    description:
      'Convert XPS and OXPS documents to PDF and inspect the fixed page layout, font spacing and print margins.',
    related: ['page-dimensions', 'compare-pdfs'],
    steps: [
      [
        'Choose the fixed-layout file',
        'Select an .xps or .oxps document. If the original viewer is available, note the number of pages and a line close to the right margin.',
      ],
      [
        'Convert the print document',
        'Click Convert to PDF. Extract the individual PDFs from the ZIP if you selected more than one source document.',
      ],
      [
        'Compare the printed layout',
        'Check the final page, the recorded line and any embedded symbols. Compare paper dimensions before sending the PDF to a printer.',
      ],
    ],
  },
};
