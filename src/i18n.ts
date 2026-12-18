import { ar } from './locales/ar.ts';
import { bn } from './locales/bn.ts';
import { fr } from './locales/fr.ts';
import { hi } from './locales/hi.ts';
import { pt } from './locales/pt.ts';
import { ru } from './locales/ru.ts';
import { zh } from './locales/zh.ts';

const en = {
  appTitle: 'PDF Scanner',
  description: 'Scan documents and download a PDF without uploading your images.',
  localProcessing: 'Local processing',
  languageLabel: 'Language',
  heading: 'Scan and export a PDF without metadata',
  intro: 'Capture or import pages and download them as a single PDF.',
  scanArea: 'Scan area',
  addPage: 'Add a page',
  startDescription: 'Use your camera or select images from your device.',
  readyToExport: 'Document ready to export',
  pageLimit: 'You reached the {n}-page limit.',
  openCamera: 'Open camera',
  importImages: 'Import images',
  cameraPreview: 'Camera preview',
  openingCamera: 'Opening camera…',
  closeCamera: 'Close camera',
  deviceCamera: 'Use device camera',
  takePhoto: 'Capture page',
  cameraHttps: 'The live camera requires an HTTPS connection.',
  cameraUnavailable: 'Could not open the camera. Check permissions or use the device camera.',
  adjustCrop: 'Adjust crop',
  cropHelp: 'Drag the corners or move them with the arrow keys.',
  rotate: 'Rotate 90 degrees',
  resetCrop: 'Reset crop',
  cropImage: 'Page image to crop',
  topLeft: 'Top-left corner',
  topRight: 'Top-right corner',
  bottomRight: 'Bottom-right corner',
  bottomLeft: 'Bottom-left corner',
  addPageAction: 'Add page',
  saveChanges: 'Save changes',
  cancel: 'Cancel',
  cancelImport: 'Cancel import',
  pages: 'Pages',
  emptyDocument: 'Empty document',
  emptyPages: 'Your pages will appear here.',
  pageOrder: 'Page order',
  page: 'Page {n}',
  editPage: 'Edit page {n}',
  moveUp: 'Move page {n} up',
  moveDown: 'Move page {n} down',
  removePage: 'Delete page {n}',
  download: 'Download PDF',
  generatingPdf: 'Generating PDF…',
  filename: 'scan.pdf',
  clearDocument: 'Clear document',
  clearTitle: 'Clear the document?',
  clearDescription: 'This will remove all pages from this session.',
  goBack: 'Go back',
  privacyNote: 'Your images stay on your device. The session clears when you export.',
  pageMoved: 'Page moved to position {n}.',
  pageRemoved: 'Page {n} deleted.',
  pagesRemaining: 'You can add up to {n} more pages to this document.',
  preparingPage: 'Preparing page…',
  pageAdded: 'Page {n} added.',
  pageUpdated: 'Page {n} updated.',
  downloadStarted: 'Download started. Session cleared.',
  editCanceled: 'Edit canceled.',
  documentCleared: 'Document cleared.',
  genericError: 'Something went wrong. Please try again.',
  documentTooLarge: 'The document exceeds 32 MiB. Split the scan into multiple PDFs.',
  editingUnavailable: 'This browser could not start the image editor.',
  emptyImage: 'The image is empty.',
  imageTooLarge: 'The image exceeds the 24 MiB limit.',
  cannotOpenImage: 'Could not open the image. Try a JPG, PNG, or WebP file.',
  cannotPrepareImage: 'Could not prepare the image.',
  cannotReadImage: 'Could not read the image.',
  invalidJpeg: 'The browser did not produce a valid JPEG image.',
  noPages: 'Add at least one page.',
};

export type Message = keyof typeof en;

const es: Record<Message, string> = {
  appTitle: 'Escáner PDF',
  description: 'Escanea documentos y descarga un PDF sin enviar tus imágenes.',
  localProcessing: 'Procesamiento local',
  languageLabel: 'Idioma',
  heading: 'Escanea y exporta un PDF sin metadatos',
  intro: 'Captura o importa páginas y descárgalas en un solo PDF.',
  scanArea: 'Área de escaneo',
  addPage: 'Añade una página',
  startDescription: 'Usa la cámara o selecciona imágenes de tu dispositivo.',
  readyToExport: 'Documento listo para exportar',
  pageLimit: 'Alcanzaste el límite de {n} páginas.',
  openCamera: 'Abrir cámara',
  importImages: 'Importar imágenes',
  cameraPreview: 'Vista previa de la cámara',
  openingCamera: 'Abriendo cámara…',
  closeCamera: 'Cerrar cámara',
  deviceCamera: 'Usar cámara del dispositivo',
  takePhoto: 'Capturar página',
  cameraHttps: 'La cámara en vivo requiere una conexión HTTPS.',
  cameraUnavailable: 'No se pudo abrir la cámara. Revisa el permiso o usa la cámara del dispositivo.',
  adjustCrop: 'Ajusta el recorte',
  cropHelp: 'Arrastra las esquinas o muévelas con las flechas del teclado.',
  rotate: 'Girar 90 grados',
  resetCrop: 'Restaurar recorte completo',
  cropImage: 'Imagen de la página que se va a recortar',
  topLeft: 'Esquina superior izquierda',
  topRight: 'Esquina superior derecha',
  bottomRight: 'Esquina inferior derecha',
  bottomLeft: 'Esquina inferior izquierda',
  addPageAction: 'Añadir página',
  saveChanges: 'Guardar cambios',
  cancel: 'Cancelar',
  cancelImport: 'Cancelar importación',
  pages: 'Páginas',
  emptyDocument: 'Documento vacío',
  emptyPages: 'Tus páginas aparecerán aquí.',
  pageOrder: 'Orden de las páginas',
  page: 'Página {n}',
  editPage: 'Editar página {n}',
  moveUp: 'Subir página {n}',
  moveDown: 'Bajar página {n}',
  removePage: 'Eliminar página {n}',
  download: 'Descargar PDF',
  generatingPdf: 'Generando PDF…',
  filename: 'escaneo.pdf',
  clearDocument: 'Vaciar documento',
  clearTitle: '¿Vaciar el documento?',
  clearDescription: 'Se quitarán todas las páginas de esta sesión.',
  goBack: 'Volver',
  privacyNote: 'Tus imágenes no se suben. La sesión se vacía al exportar.',
  pageMoved: 'Página movida a la posición {n}.',
  pageRemoved: 'Página {n} eliminada.',
  pagesRemaining: 'Puedes añadir hasta {n} páginas más a este documento.',
  preparingPage: 'Preparando página…',
  pageAdded: 'Página {n} añadida.',
  pageUpdated: 'Página {n} actualizada.',
  downloadStarted: 'Descarga iniciada. Sesión vacía.',
  editCanceled: 'Edición cancelada.',
  documentCleared: 'Documento vacío.',
  genericError: 'Ocurrió un error. Intenta de nuevo.',
  documentTooLarge: 'El documento supera los 32 MiB. Divide el escaneo en varios PDF.',
  editingUnavailable: 'Este navegador no pudo preparar la edición de imágenes.',
  emptyImage: 'La imagen está vacía.',
  imageTooLarge: 'La imagen supera el límite de 24 MiB.',
  cannotOpenImage: 'No se pudo abrir la imagen. Prueba con JPG, PNG o WebP.',
  cannotPrepareImage: 'No se pudo preparar la imagen.',
  cannotReadImage: 'No se pudo leer la imagen.',
  invalidJpeg: 'El navegador no produjo una imagen JPEG válida.',
  noPages: 'Añade al menos una página.',
};

const copy = { en, es, ru, 'zh-Hans': zh, hi, ar, fr, bn, 'pt-BR': pt };

export type Language = keyof typeof copy;

export function isLanguage(value: string): value is Language {
  return Object.hasOwn(copy, value);
}

export function translate(language: Language, message: Message, number?: number) {
  const text = copy[language][message];
  return number === undefined ? text : text.replace('{n}', String(number));
}

export class ScanError extends Error {
  readonly code: Message;

  constructor(code: Message) {
    super(en[code]);
    this.code = code;
  }
}
