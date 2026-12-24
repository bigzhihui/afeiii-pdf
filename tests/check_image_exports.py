"""Run with Python Playwright and Chrome after npm run build:pages."""
import base64
import os
import subprocess
from pathlib import Path
from tempfile import TemporaryDirectory
from threading import Thread
from http.server import ThreadingHTTPServer
from urllib.parse import urlsplit
from zipfile import ZipFile

from playwright.sync_api import sync_playwright, expect
from check_field_tests import LocalFiles, DIST, ROOT


class ImageFiles(LocalFiles):
    def end_headers(self):
        self.send_header('Cross-Origin-Opener-Policy', 'same-origin')
        self.send_header('Cross-Origin-Embedder-Policy', 'credentialless')
        super().end_headers()


CASES = {
    'jpg-to-pdf': ('pier.jpg', 'pier-photo.pdf'),
    'png-to-pdf': ('pier.png', 'pier-print.pdf'),
    'webp-to-pdf': ('pier.webp', 'pier-card.pdf'),
    'pdf-to-bmp': ('bay-12.pdf', 'dispatch.bmp'),
    'pdf-to-webp': ('bay-12.pdf', 'dispatch.webp'),
    'pdf-to-tiff': ('bay-12.pdf', 'dispatch.tiff'),
}


def exercise(page, slug, folder, src):
    source, output = CASES[slug]
    select = page.locator
    select('#file-input').set_input_files(src/source)
    if slug.endswith('-to-pdf'):
        select('#jpg-pdf-quality').select_option('medium' if slug == 'png-to-pdf' else 'high')
    if slug == 'pdf-to-tiff':
        select('#tiff-dpi').fill('144')
    expect(select('#process-btn')).to_be_visible()

    def download(dest):
        with page.expect_download(timeout=90000) as event:
            select('#process-btn').click()
        event.value.save_as(dest)
        return event.value.suggested_filename

    name = download(folder/output)
    data = (folder/output).read_bytes()
    print(slug, name, len(data), data[:12], flush=True)

    if slug == 'pdf-to-bmp':
        assert data[:2] == b'BM'
    if slug == 'png-to-pdf':
        assert name == 'from_pngs.pdf'
    if slug != 'pdf-to-bmp':
        page.reload()
        select('#file-input').set_input_files(src/source)
        if slug == 'pdf-to-webp':
            select('#webp-quality').fill('0.45')
            other = 'dispatch-45.webp'
        elif slug == 'pdf-to-tiff':
            select('#tiff-dpi').fill('72')
            other = 'dispatch-72.tiff'
        else:
            quality = 'high' if slug == 'png-to-pdf' else 'medium'
            select('#jpg-pdf-quality').select_option(quality)
            other = output[:-4] + '-' + quality + '.pdf'
        download(folder/other)
        print(other, (folder/other).stat().st_size, flush=True)

    if slug in ('png-to-pdf', 'webp-to-pdf'):
        # Check the corner of the actual JPEG embedded in the Medium PDF.
        medium = data if slug == 'png-to-pdf' else (folder/other).read_bytes()
        jpeg = medium[medium.index(b'\xff\xd8'):medium.rindex(b'\xff\xd9') + 2]
        corner = page.evaluate("""async url => {
            const image = new Image();
            image.src = url;
            await image.decode();
            const ctx = document.createElement('canvas').getContext('2d');
            ctx.drawImage(image, 0, 0);
            return Array.from(ctx.getImageData(4,4,1,1).data);
        }""", 'data:image/jpeg;base64,' + base64.b64encode(jpeg).decode())
        assert min(corner) >= 250, corner
        return

    if slug in ('pdf-to-webp', 'pdf-to-bmp'):
        page.reload()
        select('#file-input').set_input_files(src/'bay-scan.pdf')
        batch = folder/(slug + '.zip')
        download(batch)
        ext = slug.split('-')[-1]
        with ZipFile(batch) as archive:
            assert archive.namelist() == [f'page_{n}.{ext}' for n in range(1,5)]
            for item in archive.namelist():
                magic = archive.read(item)[:12]
                if ext == 'bmp':
                    assert magic[:2] == b'BM'
                else:
                    assert magic[:4] == b'RIFF' and magic[8:] == b'WEBP'
    page.reload()
    if slug == 'jpg-to-pdf':
        select('#file-input').set_input_files({'name':'renamed.jpg','mimeType':'image/jpeg','buffer':(src/'pier.png').read_bytes()})
        select('#jpg-pdf-quality').select_option('high')
        select('#process-btn').click()
        expect(select('#alert-modal')).to_be_visible(timeout=60000)
        expect(select('#alert-modal')).to_contain_text('renamed.jpg')
        return
    if slug == 'pdf-to-webp':
        page.evaluate("""() => {
            const encode = HTMLCanvasElement.prototype.toBlob;
            HTMLCanvasElement.prototype.toBlob = function(cb, type, quality) {
                return encode.call(this, cb, type === 'image/webp' ? 'image/png' : type, quality);
            };
        }""")
        select('#file-input').set_input_files(src/source)
        select('#process-btn').click()
        expect(select('#alert-modal')).to_be_visible()
        expect(select('#alert-modal')).to_contain_text('WebP encoding')
        return
    if slug == 'pdf-to-tiff':
        select('#file-input').set_input_files(src/source)
        select('#tiff-compression').select_option('ccittfax4')
        expect(select('#tiff-color-mode')).to_have_value('bw')
        expect(select('#tiff-color-mode')).to_be_disabled()
        select('#tiff-compression').select_option('lzw')
        expect(select('#tiff-color-mode')).to_be_enabled()
        select('#tiff-compression').select_option('jpeg')
        expect(select('#tiff-color-mode')).to_have_value('greyscale')
        expect(select('#tiff-color-mode option[value=bw]')).to_be_disabled()
        select('#tiff-compression').select_option('ccittfax4')
        select('#tiff-dpi').fill('144')
        fax = folder/'fax.tiff'
        download(fax)
        assert fax.read_bytes()[:4] in (b'II*\x00', b'MM\x00*')


def run():
    with TemporaryDirectory() as temp, sync_playwright() as pw, ThreadingHTTPServer(('127.0.0.1',0),ImageFiles) as server:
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
                page.set_default_timeout(20000)
                page.goto(base+'/'+slug+'.html')
                guide = page.locator('[data-field-test]')
                for width in (390, 1360):
                    page.set_viewport_size({'width': width, 'height': 960})
                    guide.scroll_into_view_if_needed()
                    guide.locator('img').evaluate('img => img.decode()')
                    assert guide.evaluate('el => el.scrollWidth <= el.clientWidth'), (slug, width)
                    expect(guide.locator('a[download]')).to_have_count(2 if slug == 'pdf-to-bmp' else 3)
                exercise(page,slug,folder,DIST/'field-tests')
                page.close()
            subprocess.run(['node', '--test', '--test-name-pattern=image exports',
                            'tests/field-tests.test.mjs'], cwd=ROOT,
                           env={**os.environ, 'IMAGE_RESULTS': temp}, check=True)
        finally:
            browser.close()
            server.shutdown()


if __name__ == '__main__':
    run()
