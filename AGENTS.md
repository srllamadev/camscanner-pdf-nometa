# Repository guidance

## Project

PDF Scanner is a TypeScript/Vite browser app. It processes images on the device and creates a new PDF with `pdf-lib`.

## Commands

- `npm ci` installs the locked dependencies. Use Node.js 22.14 or newer.
- `npm run dev` starts the development server.
- `npm test` checks JPEG sanitization and PDF structure.
- `npm run build` type-checks and builds the static site.
- `npm run preview` serves the production build locally.

## Implementation guidance

- Keep document processing on the client. Avoid document uploads, persistent storage, and logging file contents or names.
- Preserve the image re-encoding and JPEG filtering path in `src/scan-image.ts` and `src/jpeg.ts`. Keep automatic PDF metadata disabled in `src/pdf.ts`.
- Release camera tracks, object URLs, and canvas resources when sessions end. Retain pages if PDF generation fails.
- Keep all language dictionaries complete against `Message` in `src/i18n.ts`. Arabic uses right-to-left layout.
- Keep user-facing README translations aligned with the English `README.md` and use relative links to `assets/img/`.
- Run `npm test` and `npm run build` after code changes. Review exported PDF and embedded images when changing the export pipeline.
