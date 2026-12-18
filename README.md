# PDF Scanner

Scan and export a PDF without embedded document or image metadata. PDF Scanner is a browser-based tool that processes pages on your device and downloads them as a single PDF.

**Documentation:** [English](README.md) · [Español](docs/README.es.md) · [Русский](docs/README.ru.md) · [简体中文](docs/README.zh-Hans.md) · [हिन्दी](docs/README.hi.md) · [العربية](docs/README.ar.md) · [Français](docs/README.fr.md) · [বাংলা](docs/README.bn.md) · [Português](docs/README.pt-BR.md)

## What can you use it for?

- Turn photos of receipts, notes, forms, or paper documents into a multipage PDF.
- Remove embedded photo metadata such as camera details and GPS coordinates when creating the PDF.
- Crop, rotate, reorder, and remove pages before downloading. The app runs locally and requires no account or document database.

## Quick start

Install [Node.js](https://nodejs.org/) 22.14 or newer, which includes npm. Git is needed to clone the repository.

```sh
git clone https://github.com/srllamadev/camscanner-pdf-nometa.git
cd camscanner-pdf-nometa
npm ci
npm run dev
```

On Windows, after cloning or extracting the repository, double-click **Start-Scanner.bat**. It installs dependencies on first use and opens the scanner in your browser. Keep the window open while using the app. Press `Ctrl+C` to stop it.

Open the local URL printed by Vite in your browser. For live camera access, use `localhost` on the same device or serve the app over HTTPS. You can also import images if camera access is unavailable.

## Using the scanner

1. Open the app. Use the language selector in the header if needed.
2. Choose **Open camera** to capture a page or **Import images** to select JPG, PNG, or WebP files.
3. Drag the four corners to crop each page, rotate if needed, and select **Add page**.
4. Edit, reorder, or delete pages in the **Pages** panel. Select **Download PDF** when ready.

### Screenshots

**1. Start in the scan panel**

![Scan panel with camera and import controls](assets/img/1_Panel.png)

**2. Select an image to import**

![File picker for importing an image](assets/img/2-Import-Image.png)

**3. Adjust the crop and add the page**

![Crop editor with four corner handles](assets/img/3-Add-Page.png)

**4. Review pages and download the PDF**

![Pages panel with the download button](assets/img/4-export.png)

## Privacy and limits

Images are decoded, cropped, and re-encoded in the browser. The app strips optional JPEG metadata blocks and creates a new PDF with automatic document metadata disabled. It does not upload documents or store a document history. The session clears when the download starts.

The app accepts up to 12 pages, 24 MiB per imported image, and 32 MiB of processed page images per session. Visible text and markings remain in the page pixels. The browser controls the final save location and may use temporary storage internally.

## Build and verify

```sh
npm test
npm run build
npm run preview
```

The tests check JPEG metadata removal and the generated PDF structure. Serve `dist/` from a static HTTPS host for deployment.

## Project structure

```text
assets/img/        Screenshots used in the documentation
docs/              Translated READMEs
src/main.ts        Camera, editor, and session flow
src/scan-image.ts  Image decoding, cropping, and encoding
src/jpeg.ts        JPEG metadata filtering
src/pdf.ts         PDF generation
src/i18n.ts        Interface messages and language selection
src/locales/       Additional translations
tests/             Metadata tests
AGENTS.md          Instructions for coding agents
```

Coding agents can use [AGENTS.md](AGENTS.md) for project commands, privacy requirements, and implementation guidance.
