"""Run with Python Playwright and Chrome after npm run build:pages."""
import os
import subprocess
from pathlib import Path
from tempfile import TemporaryDirectory
from threading import Thread
from http.server import ThreadingHTTPServer
from urllib.parse import urlsplit

from playwright.sync_api import sync_playwright, expect
from check_field_tests import LocalFiles, DIST, ROOT



CASES = ["page-numbers","header-footer","alternate-merge","divide-pages","n-up-pdf","pdf-booklet"]


def exercise(page, slug, folder, src):
    l = page.locator
    pick = l('#file-input')
    button = '#process-btn'
    if slug == 'alternate-merge':
        pick.set_input_files(src/'walk-fronts.pdf')
        expect(l('#file-list li')).to_have_count(1)
        pick.set_input_files(src/'walk-backs.pdf')
        expect(l('#file-list li')).to_have_count(2)
    else:
        pick.set_input_files(src/('walk-spreads.pdf' if slug == 'divide-pages' else 'walk.pdf'))
    if slug == 'page-numbers':
        l('#number-format').select_option('page_x_of_y')
    elif slug == 'header-footer':
        l('#page-range').fill('2-5')
        l('#header-left').fill('Tide Walk')
        l('#footer-right').fill('Sheet {page} of {total}')
    elif slug == 'n-up-pdf':
        l('#pages-per-sheet').select_option('4')
        l('#output-orientation').select_option('portrait')
        l('#add-margins').check()
        l('#add-border').check()
    elif slug == 'pdf-booklet':
        button = '#download-btn'
        l('#preview-btn').click()
        expect(l('#booklet-preview canvas')).to_have_count(4, timeout=20000)
    expect(l(button)).to_be_visible()
    with page.expect_download(timeout=45000) as event:
        l(button).click()
    event.value.save_as(folder/('walk-'+slug+'.pdf'))
    if slug == 'pdf-booklet':
        expect(l('#booklet-preview')).to_contain_text('4 output sides on 2 duplex sheets')
        page.reload()
        pick.set_input_files(src/'walk.pdf')
        l('#preview-btn').click()
        expect(l('#booklet-preview canvas')).to_have_count(4)
        l('input[name="rotation"][value="90cw"]').check()
        expect(l('#download-btn')).to_be_disabled()
        expect(l('#booklet-preview canvas')).to_have_count(0)
        l('#preview-btn').click()
        expect(l('#booklet-preview canvas')).to_have_count(4)
        with page.expect_download() as event:
            l('#download-btn').click()
        event.value.save_as(folder/'rotated-proof.pdf')
    elif slug == 'page-numbers':
        page.reload()
        pick.set_input_files(src/'walk.pdf')
        l('#font-size').fill('0')
        l(button).click()
        expect(l('#alert-modal')).to_contain_text('6 to 72')
    elif slug in ('header-footer','divide-pages'):
        page.reload()
        pick.set_input_files(src/'walk.pdf')
        if slug == 'header-footer':
            l('#header-left').fill('Tide Walk')
        l('#page-range').fill('1,8')
        l(button).click()
        expect(l('#alert-modal')).to_contain_text('range', ignore_case=True)
        page.reload()
        pick.set_input_files(src/'walk.pdf')
        if slug == 'header-footer':
            l('#header-left').fill('Tide Walk ' * 10)
            l(button).click()
            expect(l('#alert-modal')).to_contain_text('does not fit')
        else:
            l('#page-range').fill('2,4')
            l('#split-type').select_option('horizontal')
            with page.expect_download() as event:
                l(button).click()
            event.value.save_as(folder/'top-first.pdf')
    elif slug == 'n-up-pdf':
        page.reload()
        pick.set_input_files(src/'walk.pdf')
        l('#pages-per-sheet').select_option('2')
        l('#output-orientation').select_option('auto')
        with page.expect_download() as event:
            l(button).click()
        event.value.save_as(folder/'auto-proof.pdf')
    elif slug == 'alternate-merge':
        page.reload()
        pick.set_input_files([src/'walk-backs.pdf',src/'walk-fronts.pdf'])
        rows = l('#file-list li')
        expect(rows).to_have_count(2)
        handle = rows.nth(1).locator('.drag-handle')
        handle.scroll_into_view_if_needed()
        start = handle.bounding_box()
        end = rows.first.bounding_box()
        page.mouse.move(start['x']+8,start['y']+8)
        page.mouse.down()
        page.mouse.move(start['x']+8,end['y']+4,steps=15)
        page.mouse.up()
        expect(rows.first).to_contain_text('walk-fronts.pdf')
        pick.set_input_files(src/'walk-backs.pdf')
        expect(rows).to_have_count(3)
        expect(rows.first).to_contain_text('walk-fronts.pdf')
        with page.expect_download() as event:
            l(button).click()
        event.value.save_as(folder/'three-stacks.pdf')
    print(slug, 'OK', flush=True)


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
                page=browser.new_page(locale='en-US',service_workers='block',viewport={'width':1100,'height':1520})
                page.route('**/*',local)
                page.set_default_timeout(20000)
                page.goto(base+'/'+slug+'.html')
                guide = page.locator('[data-field-test]')
                for width in (390,1100):
                    page.set_viewport_size({'width':width,'height':1520})
                    guide.scroll_into_view_if_needed()
                    guide.locator('img').evaluate('img=>img.decode()')
                    assert guide.evaluate('el=>el.scrollWidth<=el.clientWidth'), (slug,width)
                exercise(page,slug,folder,DIST/'field-tests')
                page.close()
            subprocess.run(['node','--test','--test-name-pattern=print layout','tests/field-tests.test.mjs'],
                           cwd=ROOT, env={**os.environ,'PRINT_RESULTS':temp},check=True)
        finally:
            browser.close()
            server.shutdown()


if __name__ == '__main__':
    run()
