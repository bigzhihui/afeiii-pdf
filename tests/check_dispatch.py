"""After build:pages, exercise the dispatch examples in local Chrome."""
import os
import subprocess
from pathlib import Path
from zipfile import ZipFile
from tempfile import TemporaryDirectory
from threading import Thread
from http.server import ThreadingHTTPServer
from urllib.parse import urlsplit
from playwright.sync_api import sync_playwright, expect
from check_field_tests import LocalFiles, DIST, ROOT

CASES = {
    'compare-pdfs': ('bay-12.pdf','bay-comparison.pdf'),
    'remove-blank-pages': ('bay-scan.pdf','bay-kept.pdf'),
    'repair-pdf': ('bay-damaged.pdf','bay-repaired.pdf'),
    'form-creator': ('bay-12.pdf','bay-form.pdf'),
    'pdf-to-pdfa': ('bay-12.pdf','bay-archive.pdf'),
    'markdown-to-pdf': ('bay-notes.md','bay-notes.pdf'),
}


def exercise(page, slug, folder, src):
    l = page.locator
    sample, output = CASES[slug]
    target = folder / output

    def download(selector='#process-btn', destination=target):
        with page.expect_download(timeout=90000) as event:
            l(selector).click()
        event.value.save_as(destination)
        return event.value.suggested_filename

    bad = {'name':'broken.pdf','mimeType':'application/pdf','buffer':b'%PDF-1.4\n%%EOF'}
    if slug == 'compare-pdfs':
        l('#file-input-1').set_input_files(src/sample)
        expect(l('#file-display-1')).to_contain_text(sample)
        l('#file-input-2').set_input_files(src/'bay-18.pdf')
        expect(l('#summary-modified-count')).to_have_text('1',timeout=20000)
        expect(l('#compare-viewer')).to_contain_text('Replaced "12" with "18"')
        l('#export-dropdown-btn').click()
        name = download('[data-export-mode="split"]')
        l('#file-input-2').set_input_files(bad)
        expect(l('#alert-modal')).to_be_visible()
        expect(l('#file-display-2')).to_contain_text('bay-18.pdf')
        expect(l('#compare-panel-label-2')).to_contain_text('bay-18.pdf')
        assert name == 'comparison.pdf'
    elif slug == 'remove-blank-pages':
        l('#file-input').set_input_files(src/sample)
        expect(l('#options-panel')).to_contain_text('fewer dark pixels')
        l('#detect-btn').click()
        tiles = l('#blank-pages-preview [data-page-index]')
        expect(tiles).to_have_count(2)
        expect(tiles.nth(0)).to_have_attribute('data-selected','true')
        expect(tiles.nth(1)).to_have_attribute('data-selected','false')
        l('#sensitivity-slider').press('ArrowLeft')
        expect(l('#preview-panel')).to_be_hidden()
        l('#sensitivity-slider').press('ArrowRight')
        l('#detect-btn').click()
        expect(tiles).to_have_count(2)
        download()
        page.reload()
        blank = subprocess.check_output([
            'node', '--input-type=module', '-e',
            "import {PDFDocument} from 'pdf-lib'; const pdf=await PDFDocument.create();"
            "pdf.addPage();process.stdout.write(await pdf.save())"
        ], cwd=ROOT)
        l('#file-input').set_input_files({'name':'empty.pdf','mimeType':'application/pdf','buffer':blank})
        l('#detect-btn').click()
        expect(tiles).to_have_count(1)
        l('#process-btn').click()
        expect(l('#alert-modal')).to_contain_text('Leave at least one page')
    elif slug == 'repair-pdf':
        l('#file-input').set_input_files({'name':'x.png','mimeType':'image/png','buffer':b'image'})
        expect(l('#file-display-area')).not_to_contain_text('x.png')
        l('#file-input').set_input_files(src/sample)
        expect(l('#tool-uploader')).not_to_contain_text('PDFs or Images')
        download()
        expect(l('#alert-modal')).to_contain_text('Check the page count')
        page.reload()
        l('#file-input').set_input_files([bad,{'name':sample,'mimeType':'application/pdf','buffer':(src/sample).read_bytes()}])
        download(destination=folder/'partial.pdf')
        expect(l('#alert-modal')).to_contain_text('broken.pdf')
    elif slug == 'form-creator':
        l('#blankPdfBtn').click()
        l('#pageSizeSelect').select_option('custom')
        l('#customWidth').fill('0')
        l('#customHeight').fill('360')
        l('#confirmBlankBtn').click()
        expect(l('#errorModal')).to_be_visible()
        expect(l('#errorModal')).to_contain_text('14400')
        expect(l('#tool-container')).to_be_hidden()
        page.reload()
        l('#blankPdfBtn').click()
        l('#pageSizeSelect').select_option('custom')
        l('#customWidth').fill('1e3')
        l('#customHeight').fill('360')
        l('#confirmBlankBtn').click()
        expect(l('#pdfCanvas')).to_be_visible()
        size = l('#pdfCanvas').bounding_box()
        assert abs(size['width'] / size['height'] - 1000 / 360) < 0.01
        page.reload()
        l('#pdfFileInput').set_input_files(src/sample)
        expect(l('#pdfCanvas')).to_be_visible()
        canvas = l('#pdfCanvas')
        box = canvas.bounding_box()
        l('[data-type="text"]').first.drag_to(canvas,target_position={'x':box['width']*.3,'y':box['height']*.6})
        expect(l('#fieldCount')).to_have_text('1')
        download('#downloadBtn')
    elif slug == 'pdf-to-pdfa':
        l('#file-input').set_input_files(src/sample)
        expect(l('#pdfa-level')).to_be_visible()
        expect(l('#pdfa-level')).to_have_value('PDF/A-2b')
        expect(l('#pre-flatten')).not_to_be_checked()
        download()
        expect(l('#alert-modal')).to_contain_text('validator')
        page.reload()
        l('#file-input').set_input_files([src/sample,src/'bay-18.pdf'])
        l('#pre-flatten').check()
        download(destination=folder/'archive.zip')
        with ZipFile(folder/'archive.zip') as archive:
            for name in ['bay-12_pdfa.pdf','bay-18_pdfa.pdf']:
                data=archive.read(name)
                assert b'/Subtype/Image' in data.replace(b' ', b'') and b'pdfaid' in data, name
    else:
        l('#mdTextarea').fill(' ')
        page.evaluate('() => { window.printRequested=false; window.print=()=>window.printRequested=true }')
        l('#mdExport').click()
        assert not page.evaluate('window.printRequested')
        assert not l('#mdTextarea').evaluate('el=>el.checkValidity()')
        l('#mdFileInput').set_input_files(src/sample)
        expect(l('#mdPreview table tbody tr')).to_have_count(2)
        expect(l('#mdPreview')).to_contain_text('ND-042')
        assert l('#mdTextarea').evaluate('el=>el.checkValidity()')
        l('#mdExport').click()
        assert page.evaluate('window.printRequested')
        page.pdf(path=target,format='A4',print_background=True)


def run():
    with TemporaryDirectory() as temp, sync_playwright() as pw, ThreadingHTTPServer(('127.0.0.1',0),LocalFiles) as server:
        Thread(target=server.serve_forever,daemon=True).start()
        base=f'http://127.0.0.1:{server.server_port}'
        browser=pw.chromium.launch(channel='chrome')
        folder=Path(temp)
        try:
            def local(route):
                url=urlsplit(route.request.url)
                if route.request.url.startswith(base+'/'):
                    return route.continue_()
                if url.netloc=='pdf.afeiii.com' and url.path.startswith('/wasm/'):
                    path=(DIST/url.path.lstrip('/')).resolve()
                    if path.is_relative_to(DIST/'wasm') and path.is_file():
                        return route.fulfill(path=path,headers={'Access-Control-Allow-Origin':base})
                return route.abort()
            for slug in CASES:
                page=browser.new_page(locale='en-US',service_workers='block',viewport={'width':1360,'height':960})
                page.route('**/*',local)
                page.set_default_timeout(15000)
                page.goto(base+'/'+slug+'.html')
                guide = page.locator('[data-field-test]')
                for width in (390,1360):
                    page.set_viewport_size({'width':width,'height':960})
                    guide.scroll_into_view_if_needed()
                    expect(guide.locator('img')).to_be_visible()
                    guide.locator('img').evaluate('img=>img.decode()')
                    assert guide.evaluate('el=>el.scrollWidth<=el.clientWidth'), (slug,width)
                page.evaluate('window.scrollTo(0,0)')
                exercise(page,slug,folder,DIST/'field-tests')
                print(slug, (folder/CASES[slug][1]).stat().st_size,flush=True)
                page.close()
            subprocess.run(['node','--test','--test-name-pattern=dispatch outputs','tests/field-tests.test.mjs'],
                           cwd=ROOT, env={**os.environ,'DISPATCH_RESULTS':temp},check=True)
        finally:
            browser.close()
            server.shutdown()


if __name__ == '__main__':
    run()
