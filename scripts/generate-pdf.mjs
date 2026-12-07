import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { chromium } from "playwright";

const [htmlArgument, pdfArgument] = process.argv.slice(2);
if (!htmlArgument || !pdfArgument) {
  throw new Error("Usage: node scripts/generate-pdf.mjs <html-file> <pdf-file>");
}

const browser = await chromium.launch({ headless: true });
try {
  const page = await browser.newPage();
  await page.goto(pathToFileURL(resolve(htmlArgument)).href, { waitUntil: "load" });
  await page.emulateMedia({ media: "print" });
  await page.evaluate(async () => {
    await document.fonts.ready;
    await Promise.all(Array.from(document.images, image => image.decode()));
  });
  await page.pdf({
    path: resolve(pdfArgument),
    format: "A4",
    printBackground: true,
    preferCSSPageSize: true
  });
} finally {
  await browser.close();
}
