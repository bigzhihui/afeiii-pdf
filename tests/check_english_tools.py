"""Run after build:pages with Python Playwright and Chrome. All requests stay local."""
import base64
import json
import subprocess
from http.server import ThreadingHTTPServer
from threading import Thread
from playwright.sync_api import sync_playwright, expect
from check_field_tests import LocalFiles, ROOT


def check_exports(page,base):
    page.goto(base+'/form-creator.html')
    page.locator('#blankPdfBtn').click()
    page.locator('#confirmBlankBtn').click()
    page.locator('[data-type="text"]').first.drag_to(page.locator('#pdfCanvas'),target_position={"x":80,"y":120})
    expect(page.locator("#fieldCount")).to_have_text("1")
    with page.expect_download() as event:
        page.locator("#downloadBtn").click()
    subprocess.run(['node','--input-type=module','-e',"""
    import {PDFDocument} from 'pdf-lib';
    import fs from 'node:fs';
    import assert from 'node:assert/strict';
    const d=await PDFDocument.load(fs.readFileSync(0),{updateMetadata:false});
    assert.notEqual(d.getAuthor(),'BentoPDF');
    assert.equal(d.getForm().getFields().length,1);
    """],input=event.value.path().read_bytes(),check=True)
    print('form export OK',flush=True)
    for fmt in ('png','webp'):
        page.goto(base+'/'+fmt+'-to-pdf.html')
        data=page.evaluate("""fmt=>{
          const canvas=document.createElement('canvas');
          canvas.width=96; canvas.height=72;
          canvas.getContext('2d').fillRect(5,7,30,40);
          return canvas.toDataURL('image/'+fmt).split(',')[1];
        }""",fmt)
        page.locator('#file-input').set_input_files({'name':'demo.'+fmt,'mimeType':'image/'+fmt,'buffer':base64.b64decode(data)})
        with page.expect_download() as event:
            page.locator('#process-btn').click()
        assert event.value.path().read_bytes().startswith(b'%PDF-')
        print(fmt,'export OK',flush=True)


def check_guides(page, base):
    guides = json.loads(subprocess.check_output([
        'node', '--input-type=module', '-e', """
        import {englishHelp} from './scripts/en-tool-help.mjs';
        console.log(JSON.stringify(Object.entries(englishHelp).filter(([,g])=>g.related)));
        """
    ], cwd=ROOT))
    assert len(guides) == 58
    for slug, guide in guides:
        page.goto(base + '/' + slug + '.html')
        steps = page.locator('[data-i18n="howItWorks.title"]').locator('..')
        links = page.locator('[data-i18n="relatedTools.title"] + div a')
        for width in (390,1280):
            page.set_viewport_size({'width':width,'height':900})
            steps.scroll_into_view_if_needed()
            expect(steps).to_be_visible()
            expect(steps.locator('h3')).to_have_text([h for h,_ in guide['steps']])
            expect(steps.locator('h3 + p')).to_have_text([p for _,p in guide['steps']])
            assert steps.evaluate('el=>el.scrollWidth<=el.clientWidth'),(slug,width)
            expect(links).to_have_count(2)
            for index, target in enumerate(guide['related']):
                link = links.nth(index)
                expect(link).to_be_visible()
                expect(link).to_have_attribute('href','/'+target)
                assert link.evaluate('el=>el.getBoundingClientRect().right<=innerWidth+1'),(slug,width)
        print(slug,'OK',flush=True)


if __name__ == '__main__':
    with sync_playwright() as pw, ThreadingHTTPServer(('127.0.0.1',0),LocalFiles) as server:
        Thread(target=server.serve_forever,daemon=True).start()
        base=f'http://127.0.0.1:{server.server_port}'
        browser=pw.chromium.launch(channel='chrome')
        try:
            page=browser.new_page(locale='en-US',service_workers='block')
            page.route('**/*',lambda r:r.continue_() if r.request.url.startswith(base+'/') else r.abort())
            page.set_default_timeout(15000)
            check_exports(page,base)
            check_guides(page,base)
        finally:
            browser.close()
            server.shutdown()
