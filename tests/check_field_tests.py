"""After npm run build:pages, run with Python Playwright and installed Chrome."""
import os
from zipfile import ZipFile
from pathlib import Path
import subprocess
from tempfile import TemporaryDirectory
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from threading import Thread
from urllib.parse import urlsplit

from playwright.sync_api import sync_playwright, expect

ROOT = Path(__file__).resolve().parents[1]
DIST = ROOT / "dist"
PAGE_CASES = ["fix-page-size","crop-pdf","rotate-pdf","sign-pdf","form-filler","add-watermark"] + ["pdf-to-text","pdf-to-png","extract-images","extract-pages","delete-pages","organize-pdf"]
CASES = {
    "remove-annotations": "review.pdf",
    "json-to-pdf": "mixed-paper.json",
    **dict.fromkeys(PAGE_CASES),
    "pdf-to-excel": "dispatch.xlsx",
    "pdf-to-csv": "dispatch.csv",
    "extract-tables": "dispatch_tables.zip",
    "sanitize-pdf": "review.pdf",
    "flatten-pdf": "flattened_review.pdf",
    "remove-metadata": "review.pdf",
}


class LocalFiles(SimpleHTTPRequestHandler):
    extensions_map = {**SimpleHTTPRequestHandler.extensions_map,
                      ".js": "application/javascript", ".mjs": "application/javascript",
                      ".wasm": "application/wasm"}

    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(DIST), **kwargs)

    def do_GET(self):
        if self.path.lstrip("/") in CASES:
            self.path += ".html"
        super().do_GET()

    def log_message(self, *args):
        pass


def exercise(page, slug, folder):
    button = page.locator("#process-btn")

    def notice(text):
        modal = page.locator("#alert-modal")
        expect(modal).to_contain_text(text, timeout=60000)
        modal.get_by_role("button", name="OK").first.click()

    def save(name, action=button):
        with page.expect_download(timeout=60000) as event:
            action.click()
        event.value.save_as(folder / name)

    def expect_no_download(message):
        downloads = []

        def record(download):
            downloads.append(download)

        page.on("download", record)
        try:
            button.click()
            notice(message)
            assert not downloads
        finally:
            page.remove_listener("download", record)

    def reopen(sample):
        page.reload()
        page.locator("#file-input").set_input_files(DIST / "field-tests" / sample)

    if slug == "fix-page-size":
        size = page.locator("#target-size")
        size.select_option("Custom")
        page.locator("#custom-width").fill("0")
        expect_no_download("Invalid dimensions")
        size.select_option("A4")
        save("a4-fit.pdf")
        reopen("mixed-paper.pdf")
        size.select_option("A4")
        page.locator('[name="scaling-mode"][value="fill"]').check()
        save("a4-fill.pdf")
        for source in ("crop-box", "rotate-one"):
            reopen(source + ".pdf")
            size.select_option("A4")
            save("fit-" + source + ".pdf")
    elif slug == "crop-pdf":
        for flat, name in [(False, "crop-box.pdf"), (True, "raster-crop.pdf")]:
            if flat:
                reopen("mixed-paper.pdf")
            page.locator(".cropper-crop-box").wait_for()
            page.locator("#destructive-crop-toggle").set_checked(flat)
            save(name, page.locator("#crop-button"))
        reopen("mixed-paper.pdf")
        page.locator("#next-page").click()
        expect(page.locator("#page-info")).to_contain_text("Page 2")
        save("crop-second.pdf", page.locator("#crop-button"))
        reopen("mixed-paper.pdf")
        box = page.locator(".cropper-face")
        box.scroll_into_view_if_needed()
        bounds = box.bounding_box()
        x, y = bounds["x"] + bounds["width"]/2, bounds["y"] + bounds["height"]/2
        page.mouse.move(x, y)
        page.mouse.down()
        page.mouse.move(x+15, y, steps=5)
        page.mouse.up()
        page.locator("#next-page").click()
        expect(page.locator("#page-info")).to_contain_text("Page 2")
        save("crop-edited.pdf", page.locator("#crop-button"))
    elif slug == "rotate-pdf":
        page.get_by_role("button", name="Rotate page 2 right").press("Enter")
        save("rotate-one.pdf")
        reopen("mixed-paper.pdf")
        page.locator("#page-thumbnails button").nth(3).wait_for()
        page.locator("#rotate-all-right").click()
        save("rotate-all.pdf")
    elif slug == "sign-pdf":
        for flat, name in [(False, "signed-mark.pdf"), (True, "signed-flat.pdf")]:
            if flat:
                reopen("handoff.pdf")
            viewer = page.frame_locator("#canvas-container-sign iframe")
            viewer.locator(".page canvas").first.wait_for()
            page.locator("#flatten-signature-toggle").set_checked(flat)
            expect_no_download("Signature required")
            viewer.locator("#editorSignatureButton").click()
            viewer.locator("#editorSignatureAddSignature").click()
            viewer.locator("#addSignatureTypeInput").fill("Demo Alex")
            remember = viewer.locator("#addSignatureSaveCheckbox")
            if remember.is_checked():
                remember.press("Space")
            expect(remember).not_to_be_checked()
            viewer.locator("#addSignatureAddButton").press("Enter")
            viewer.locator(".signatureEditor").first.wait_for()
            page.locator("#flatten-signature-toggle").set_checked(flat)
            save(name)
    elif slug == "form-filler":
        viewer = page.frame_locator("#pdf-viewer-container iframe")
        field = viewer.locator(".annotationLayer input[type=text]")
        check = viewer.locator(".annotationLayer input[type=checkbox]")
        field.fill("Demo Alex")
        check.check()
        save("filled.pdf")
        page.reload()
        page.locator("#file-input").set_input_files(folder / "filled.pdf")
        expect(field).to_have_value("Demo Alex")
        expect(check).to_be_checked()
        reopen("handoff.pdf")
        viewer.locator(".page canvas").first.wait_for()
        expect(viewer.locator(".annotationLayer input")).to_have_count(0)
    elif slug == "add-watermark":
        field = page.locator("#page-range-input")
        field.fill("2-3")
        expect_no_download("Invalid page range")
        field.fill("2")
        page.locator("#watermark-text").fill("REVIEW")
        save("review-text.pdf")
        reopen("mixed-paper.pdf")
        field.fill("2")
        page.locator("#type-image-btn").click()
        page.locator("#image-watermark-input").set_input_files(DIST / "field-tests/demo-mark.png")
        expect(page.locator("#image-watermark-overlay")).to_be_visible()
        save("review-image.pdf")
        reopen("mixed-paper.pdf")
        field.fill("2")
        page.locator("#watermark-text").fill("REVIEW")
        page.locator("#flatten-watermark").check()
        save("review-flat.pdf")
        reopen("mixed-paper.pdf")
        page.locator("#watermark-text").fill("")
        page.locator("#apply-all-pages").uncheck()
        expect_no_download("Watermark required")
        page.locator("#next-page-btn").click()
        expect(page.locator("#next-page-btn")).to_be_disabled()
        page.locator("#watermark-text").fill("REVIEW")
        page.locator("#flatten-watermark").check()
        save("review-individual.pdf")
    elif slug == "pdf-to-text":
        save("bulletin.txt")
        page.reload()
        page.locator("#file-input").set_input_files(DIST / "field-tests/scan-only.pdf")
        expect_no_download("No selectable text")
        page.reload()
        page.locator("#file-input").set_input_files(
            [DIST / "field-tests/scan-only.pdf", DIST / "field-tests/bulletin.pdf"])
        save("mixed.zip")
        notice("Skipped 1")
        with ZipFile(folder / "mixed.zip") as archive:
            assert archive.namelist() == ["bulletin.txt"]
            assert archive.read("bulletin.txt") == (folder / "bulletin.txt").read_bytes()
    elif slug == "pdf-to-png":
        save("postcard-2x.png")
        page.reload()
        page.locator("#file-input").set_input_files(DIST / "field-tests/postcard.pdf")
        page.locator("#png-scale").press("Home")
        save("postcard-1x.png")
        page.reload()
        page.locator("#file-input").set_input_files(DIST / "field-tests/packet.pdf")
        # Simulate a browser failing to encode the second page only.
        page.evaluate("""() => {
            const encode = HTMLCanvasElement.prototype.toBlob;
            let count = 0;
            HTMLCanvasElement.prototype.toBlob = function(callback, ...args) {
                if (++count === 2) return callback(null);
                return encode.call(this, callback, ...args);
            };
        }""")
        expect_no_download("Failed to convert PDF to PNG")
    elif slug == "extract-images":
        button.click()
        notice("Found 1 image")
        preview = page.locator("#images-grid img")
        expect(preview).to_have_css("object-fit", "contain")
        save("image_1.png", page.get_by_role("button", name="Download image_1.png"))
        save("extract-images.zip", page.locator("#download-all-btn"))
        with ZipFile(folder / "extract-images.zip") as archive:
            assert archive.read("image_1.png") == (folder / "image_1.png").read_bytes()
        page.reload()
        page.locator("#file-input").set_input_files(DIST / "field-tests/bulletin.pdf")
        button.click()
        notice("No Images Found")
    elif slug == "extract-pages":
        field = page.locator("#pages-to-extract")
        field.fill("2, 6")
        button.click()
        notice("Invalid Pages")
        field.fill("5, 2-3, 2")
        save("extract-pages.zip")
    elif slug == "delete-pages":
        field = page.locator("#pages-to-delete")
        page.locator('#delete-pages-preview [data-page="5"]').wait_for()
        for value, expected in [("1,7","Invalid Pages"), ("1-5","Cannot delete all pages"), ("","No Pages")]:
            field.fill(value)
            button.click()
            notice(expected)
        field.fill("1, 3")
        save("delete-pages.pdf")
    elif slug == "organize-pdf":
        grid = page.locator("#page-grid > *")
        grid.nth(4).wait_for()
        grid.first.locator(".duplicate-btn").click()
        expect(grid).to_have_count(6)
        expect(page.locator("#page-order-input")).to_be_disabled()
        expect(page.locator("#apply-order-btn")).to_be_disabled()
        grid.nth(1).locator(".delete-btn").click()
        expect(grid).to_have_count(5)
        field = page.locator("#page-order-input")
        for order, expected in [("5,2x,4,1,3","Invalid Page Numbers"),
                                ("5,2,4,1,1","Duplicate Page Numbers"),
                                ("5,2,4,1,3","Pages have been reordered")]:
            field.fill(order)
            page.locator("#apply-order-btn").click()
            notice(expected)
        assert grid.locator(".page-number").all_text_contents() == ["5","2","4","1","3"]
        field.fill("5,2,4,1,3")
        save("organize-pdf.pdf")
        notice("PDF organized successfully")
        page.locator("#file-input").set_input_files(DIST / "field-tests/mixed-paper.pdf")
        expect(grid).to_have_count(2)
        expect(field).to_have_value("")


def check_private_data(page, folder, base):
    data = subprocess.check_output(['node','--input-type=module','-e',"""
     import {PDFDocument,PDFName} from 'pdf-lib';import fs from 'fs';
     const d=await PDFDocument.load(fs.readFileSync('dist/field-tests/review.pdf'));
     const xml='<x:xmpmeta xmlns:x="adobe:ns:meta/"><rdf:RDF xmlns:rdf="http://www.w3.org/1999/02/22-rdf-syntax-ns#"><rdf:Description xmlns:dc="http://purl.org/dc/elements/1.1/"><dc:title>AuditMetadataExample</dc:title></rdf:Description></rdf:RDF></x:xmpmeta>';
     d.catalog.set(PDFName.of('Metadata'),d.context.register(d.context.stream(xml,{Type:'Metadata',Subtype:'XML'})));
     await d.attach(Buffer.from('AuditAttachmentExample'),'memo.txt',{mimeType:'text/plain'});
     process.stdout.write(Buffer.from(await d.save()));
     """])
    for slug in ("sanitize-pdf", "remove-metadata"):
        page.goto(base + "/" + slug)
        page.locator("#file-input").set_input_files({
            "name": "notes.pdf", "mimeType": "application/pdf", "buffer": data})
        with page.expect_download() as event:
            page.locator("#process-btn").click()
        event.value.save_as(folder / ("private-" + slug + ".pdf"))


def check_json_restore(page, folder, source, base):
    chooser = page.locator("#jsonFiles")
    convert = page.locator("#convertBtn")
    status = page.locator("#status-message")
    downloads = []

    def select(inputs):
        chooser.set_input_files(inputs)
        expect(convert).to_be_enabled()

    def restore(expected):
        with page.expect_download(timeout=60000) as event:
            convert.click()
        assert event.value.suggested_filename == "jsons-to-pdf.zip"
        with ZipFile(event.value.path()) as archive:
            assert archive.namelist() == expected
            return [archive.read(name) for name in expected]

    select(source)
    output, = restore(["mixed-paper.pdf"])
    (folder / "restored-paper.pdf").write_bytes(output)
    def record(download):
        downloads.append(download)

    page.on("download", record)
    try:
        for payload, position in [(b'{"order":42}', 2), (source.read_bytes()[:215], 1)]:
            bad = folder / "invalid.json"
            bad.write_bytes(payload)
            select([source, bad] if position == 2 else [bad])
            convert.click()
            expect(status).to_contain_text(f"File {position} cannot be restored", timeout=30000)
            expect(status).to_contain_text("PDF to JSON")
            expect(chooser).to_be_enabled()
            assert not downloads
    finally:
        page.remove_listener("download", record)
    # The same name can occur when choosing files from separate folders.
    duplicate = {"name": "mixed-paper.json", "mimeType": "application/json", "buffer": source.read_bytes()}
    select([duplicate, duplicate])
    members = restore(["mixed-paper.pdf", "mixed-paper (1).pdf"])
    assert all(data.startswith(b"%PDF-") for data in members)

    # Check that a fresh export from the companion tool can be restored too.
    page.goto(base + "/pdf-to-json.html")
    page.locator("#pdfFiles").set_input_files(DIST / "field-tests/mixed-paper.pdf")
    with page.expect_download(timeout=60000) as event:
        convert.click()
    with ZipFile(event.value.path()) as archive:
        source.write_bytes(archive.read("mixed-paper.json"))
    page.goto(base + "/json-to-pdf")
    select(source)
    fresh, = restore(["mixed-paper.pdf"])
    (folder / "fresh-paper.pdf").write_bytes(fresh)


def run(page, folder, base):
    def serve_local(route):
        url = urlsplit(route.request.url)
        if url.netloc == urlsplit(base).netloc:
            return route.continue_()
        # Pages embeds the production origin for the table engine.
        if url.netloc == "pdf.afeiii.com" and url.path.startswith("/wasm/"):
            path = (DIST / url.path.lstrip("/")).resolve()
            if path.is_relative_to(DIST / "wasm") and path.is_file():
                return route.fulfill(path=path, headers={"Access-Control-Allow-Origin": base})
        return route.abort()

    page.route("**/*", serve_local)
    page.set_default_timeout(15000)
    check_private_data(page, folder, base)
    for slug, name in CASES.items():
        page.goto(base + "/" + slug)
        section = page.locator("[data-field-test]")
        for width in (390, 1280):
            page.set_viewport_size({"width": width, "height": 900})
            section.scroll_into_view_if_needed()
            expect(section).to_be_visible()
            image = section.locator("img")
            image.scroll_into_view_if_needed()
            page.wait_for_function("document.querySelector('[data-field-test] img').naturalWidth > 0")
            assert page.evaluate("document.documentElement.scrollWidth <= innerWidth"), slug
            assert section.evaluate("el => el.scrollWidth <= el.clientWidth"), slug
        sample = section.locator("a[download]").first
        with page.expect_download() as event:
            sample.click()
        source = folder / event.value.suggested_filename
        event.value.save_as(source)
        assert source.read_bytes() == (DIST / "field-tests" / source.name).read_bytes()
        if slug == "json-to-pdf":
            check_json_restore(page, folder, source, base)
            print(slug, "OK", flush=True)
            continue
        page.locator("#file-input").set_input_files(source)
        if slug in PAGE_CASES:
            exercise(page, slug, folder)
            print(slug, "OK", flush=True)
            continue
        if slug == "extract-tables":
            page.locator("input[value=json]").check()
        if slug == "sanitize-pdf":
            page.locator("#remove-links").uncheck()
        page.locator("#process-btn").wait_for()
        with page.expect_download(timeout=60000) as event:
            page.locator("#process-btn").click()
        assert event.value.suggested_filename == name, event.value.suggested_filename
        event.value.save_as(folder / (slug + Path(name).suffix))
        if slug == "flatten-pdf":
            expect(page.locator("#alert-modal")).to_contain_text("2 annotations or links")
        if source.name == "dispatch.pdf":
            page.reload()
            page.locator("#file-input").set_input_files(DIST / "field-tests/review.pdf")
            page.locator("#process-btn").click()
            expect(page.locator("#alert-modal")).to_contain_text("No Tables Found", timeout=60000)
        print(slug, "OK", flush=True)


if __name__ == "__main__":
    with TemporaryDirectory() as temp, sync_playwright() as pw:
        browser = pw.chromium.launch(channel="chrome")
        with ThreadingHTTPServer(("127.0.0.1", 0), LocalFiles) as server:
            Thread(target=server.serve_forever, daemon=True).start()
            try:
                run(browser.new_page(locale="en-US", service_workers="block"),
                    Path(temp), f"http://127.0.0.1:{server.server_port}")
            finally:
                server.shutdown()
        browser.close()
        subprocess.run(["node", "--test", "tests/field-tests.test.mjs"], cwd=ROOT,
                       env={**os.environ, "PDF_BROWSER_RESULTS": temp}, check=True)
