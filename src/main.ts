import './style.css';
import { icon, type IconName } from './icons.ts';
import { ScanError, translate, type Language, type Message } from './i18n.ts';
import { buildPdf } from './pdf.ts';
import {
  decodePhoto, drawSource, fullCorners, preparePage, releaseCanvas, rotatePhoto, validCorners,
  type Corners, type Point,
} from './scan-image.ts';

const MAX_PAGES = 12;
const MAX_PAGE_BYTES = 32 * 1024 * 1024;

function element<T extends HTMLElement>(id: string): T {
  const node = document.getElementById(id);
  if (!node) throw new Error(`Missing element ${id}`);
  return node as T;
}

const views = { start: element('start-view'), camera: element('camera-view'), editor: element('editor-view') };
const languageToggle = element<HTMLButtonElement>('language-toggle');
const status = element('status');
const openCamera = element<HTMLButtonElement>('open-camera');
const openFiles = element<HTMLButtonElement>('open-files');
const files = element<HTMLInputElement>('file-input');
const capture = element<HTMLInputElement>('capture-input');
const deviceCamera = element<HTMLButtonElement>('device-camera');
const takePhoto = element<HTMLButtonElement>('take-photo');
const closeCamera = element<HTMLButtonElement>('close-camera');
const video = element<HTMLVideoElement>('camera-video');
const cameraGuide = element('camera-guide');
const cameraMessage = element('camera-message');
const cropCanvas = element<HTMLCanvasElement>('editor-canvas');
const cropStage = element('crop-stage');
const cropOutline = document.querySelector('#crop-outline')!;
const cropShade = document.querySelector('#crop-shade')!;
const handles = [...document.querySelectorAll<HTMLButtonElement>('.handle')];
const confirmEdit = element<HTMLButtonElement>('confirm-edit');
const cancelEdit = element<HTMLButtonElement>('cancel-edit');
const rotate = element<HTMLButtonElement>('rotate');
const resetCrop = element<HTMLButtonElement>('reset-crop');
const pageList = element<HTMLOListElement>('page-list');
const download = element<HTMLButtonElement>('download');
const clear = element<HTMLButtonElement>('clear');
const clearDialog = element<HTMLDialogElement>('clear-dialog');

interface Page { image: Blob; previewUrl: string }
const pages: Page[] = [];
let language: Language = 'en';
let statusMessage: { key: Message; number?: number } | null = null;
let cameraNotice: Message = 'openingCamera';
let queuedFiles: File[] = [];
let mode: keyof typeof views = 'start';
let busy = false;
let downloading = false;
let cameraStream: MediaStream | null = null;
let cameraRequest = 0;
let session = new AbortController();
let editIndex: number | null = null;
let corners = fullCorners();

for (const node of document.querySelectorAll<HTMLElement>('[data-icon]')) {
  node.innerHTML = icon(node.dataset.icon as IconName);
}

function t(message: Message, number?: number) {
  return translate(language, message, number);
}

function renderStatus() {
  status.textContent = statusMessage ? t(statusMessage.key, statusMessage.number) : '';
}

function announce(key: Message | null = null, number?: number, error = false) {
  statusMessage = key ? { key, number } : null;
  renderStatus();
  status.toggleAttribute('data-error', error);
}

function showError(error: unknown) {
  announce(error instanceof ScanError ? error.code : 'genericError', undefined, true);
}

function applyLanguage() {
  document.documentElement.lang = language;
  document.title = t('appTitle');
  document.querySelector('meta[name="description"]')?.setAttribute('content', t('description'));
  for (const node of document.querySelectorAll<HTMLElement>('[data-copy]')) {
    node.textContent = t(node.dataset.copy as Message);
  }
  for (const node of document.querySelectorAll<HTMLElement>('[data-copy-label]')) {
    const label = t(node.dataset.copyLabel as Message);
    node.setAttribute('aria-label', label);
    if (node.hasAttribute('title')) node.title = label;
  }

  const target = language === 'en' ? 'es' : 'en';
  const label = target === 'es' ? 'Cambiar a español' : 'Switch to English';
  languageToggle.lang = target;
  languageToggle.setAttribute('aria-label', label);
  languageToggle.title = label;
  element('language-code').textContent = target.toUpperCase();
  renderStatus();
  renderPages();
}

function render() {
  for (const [name, view] of Object.entries(views)) view.hidden = name !== mode;
  const locked = busy || mode !== 'start';
  const atLimit = pages.length === MAX_PAGES;
  openCamera.disabled = openFiles.disabled = locked || atLimit;
  element('start-title').textContent = t(atLimit ? 'readyToExport' : 'addPage');
  element('start-description').textContent = atLimit ? t('pageLimit', MAX_PAGES) : t('startDescription');
  cameraMessage.textContent = t(cameraNotice);
  element('editor-title').textContent = editIndex === null ? t('adjustCrop') : t('editPage', editIndex + 1);
  element('confirm-label').textContent = t(editIndex === null ? 'addPageAction' : 'saveChanges');
  cancelEdit.textContent = t(queuedFiles.length ? 'cancelImport' : 'cancel');
  element('page-count').textContent = String(pages.length);
  element('empty-pages').hidden = pages.length > 0;
  pageList.hidden = pages.length === 0;
  for (const button of pageList.querySelectorAll('button')) {
    button.disabled = locked || button.dataset.boundary === 'true';
  }
  download.disabled = locked || pages.length === 0;
  clear.hidden = pages.length === 0;
  clear.disabled = locked;
  element('download-label').textContent = t(downloading ? 'generatingPdf' : 'download');
  for (const control of [...handles, confirmEdit, cancelEdit, rotate, resetCrop]) control.disabled = busy;
}

function pageControl(name: IconName, message: Message, index: number, action: () => void, boundary = false) {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = name === 'trash' ? 'icon-button delete-page' : 'icon-button';
  button.dataset.action = name;
  button.dataset.boundary = String(boundary);
  button.title = t(message, index + 1);
  button.setAttribute('aria-label', button.title);
  button.innerHTML = icon(name);
  button.addEventListener('click', action);
  return button;
}

function renderPages() {
  const items = pages.map((page, index) => {
    const item = document.createElement('li');
    const image = document.createElement('img');
    image.className = 'page-thumb';
    image.src = page.previewUrl;
    image.alt = '';
    const label = document.createElement('span');
    label.className = 'page-label';
    label.textContent = t('page', index + 1);
    const actions = document.createElement('div');
    actions.className = 'page-actions';
    actions.append(
      pageControl('edit', 'editPage', index, () => void editPage(index)),
      pageControl('up', 'moveUp', index, () => movePage(index, -1), index === 0),
      pageControl('down', 'moveDown', index, () => movePage(index, 1), index === pages.length - 1),
      pageControl('trash', 'removePage', index, () => removePage(index)),
    );
    item.append(image, label, actions);
    return item;
  });
  pageList.replaceChildren(...items);
  render();
}

function focusPage(index: number, action: IconName = 'edit') {
  const item = pageList.children[index];
  const preferred = item?.querySelector<HTMLButtonElement>(`[data-action="${action}"]:not(:disabled)`);
  (preferred ?? item?.querySelector<HTMLButtonElement>('button:not(:disabled)') ?? openFiles).focus();
}

function movePage(index: number, direction: number) {
  const destination = index + direction;
  [pages[index], pages[destination]] = [pages[destination], pages[index]];
  renderPages();
  focusPage(destination, direction < 0 ? 'up' : 'down');
  announce('pageMoved', destination + 1);
}

function removePage(index: number) {
  const [removed] = pages.splice(index, 1);
  URL.revokeObjectURL(removed.previewUrl);
  renderPages();
  focusPage(Math.min(index, pages.length - 1), 'trash');
  announce('pageRemoved', index + 1);
}

function stopCamera() {
  cameraRequest++;
  cameraStream?.getTracks().forEach((track) => track.stop());
  cameraStream = null;
  video.srcObject = null;
}

function resetSession() {
  session.abort();
  session = new AbortController();
  stopCamera();
  queuedFiles = [];
  editIndex = null;
  releaseCanvas(cropCanvas);
  pages.splice(0).forEach((page) => URL.revokeObjectURL(page.previewUrl));
  files.value = capture.value = '';
  if (clearDialog.open) clearDialog.close('cancel');
  mode = 'start';
  busy = downloading = false;
  renderPages();
}

async function startCamera() {
  if (mode !== 'start' || busy || pages.length >= MAX_PAGES) return;
  const request = ++cameraRequest;
  mode = 'camera';
  announce();
  cameraNotice = 'openingCamera';
  cameraMessage.hidden = false;
  cameraGuide.hidden = deviceCamera.hidden = true;
  takePhoto.disabled = true;
  render();
  closeCamera.focus();
  try {
    if (!navigator.mediaDevices?.getUserMedia) throw new ScanError('cameraHttps');
    const stream = await navigator.mediaDevices.getUserMedia({
      video: { facingMode: { ideal: 'environment' }, width: { ideal: 2560 }, height: { ideal: 1920 } },
      audio: false,
    });
    if (request !== cameraRequest) {
      stream.getTracks().forEach((track) => track.stop());
      return;
    }
    cameraStream = stream;
    video.srcObject = stream;
    await video.play();
  } catch (error) {
    if (request !== cameraRequest) return;
    stopCamera();
    cameraNotice = error instanceof ScanError ? error.code : 'cameraUnavailable';
    cameraMessage.textContent = t(cameraNotice);
    cameraMessage.hidden = deviceCamera.hidden = false;
    takePhoto.hidden = true;
  }
}

function updateCorners() {
  const points = corners.map(({ x, y }) => `${x * 100},${y * 100}`);
  cropOutline.setAttribute('points', points.join(' '));
  cropShade.setAttribute('d', `M0,0 H100 V100 H0 Z M${points.join(' L')} Z`);
  handles.forEach((handle, index) => {
    handle.style.left = `${corners[index].x * 100}%`;
    handle.style.top = `${corners[index].y * 100}%`;
  });
}

function setCorner(index: number, point: Point) {
  const updated = [...corners] as Corners;
  updated[index] = { x: Math.max(0, Math.min(1, point.x)), y: Math.max(0, Math.min(1, point.y)) };
  if (!validCorners(updated)) return;
  corners = updated;
  updateCorners();
}

function openEditor(index: number | null) {
  editIndex = index;
  corners = fullCorners();
  cropStage.style.setProperty('--image-ratio', String(cropCanvas.width / cropCanvas.height));
  mode = 'editor';
  updateCorners();
}

async function drawFile(file: Blob, signal: AbortSignal) {
  const bitmap = await decodePhoto(file);
  try {
    signal.throwIfAborted();
    drawSource(cropCanvas, bitmap, bitmap.width, bitmap.height);
  } finally {
    bitmap.close();
  }
}

async function nextFile() {
  busy = true;
  mode = 'start';
  render();
  const { signal } = session;
  try {
    let file = queuedFiles.shift();
    while (file) {
      try {
        await drawFile(file, signal);
        openEditor(null);
        return;
      } catch (error) {
        if (signal.aborted) return;
        showError(error);
      }
      file = queuedFiles.shift();
    }
  } finally {
    if (!signal.aborted) {
      busy = false;
      render();
      if (views.editor.hidden) openFiles.focus();
      else confirmEdit.focus();
    }
  }
}

function importFiles(selected: File[]) {
  if ((mode !== 'start' && mode !== 'camera') || busy || selected.length === 0) return;
  stopCamera();
  const available = MAX_PAGES - pages.length;
  queuedFiles = selected.slice(0, available);
  announce(selected.length > available ? 'pagesRemaining' : null, available);
  if (queuedFiles.length) void nextFile();
}

async function editPage(index: number) {
  const { signal } = session;
  busy = true;
  announce();
  render();
  try {
    await drawFile(pages[index].image, signal);
    openEditor(index);
  } catch (error) {
    if (!signal.aborted) showError(error);
  } finally {
    if (!signal.aborted) {
      busy = false;
      render();
      if (views.editor.hidden) focusPage(index);
      else confirmEdit.focus();
    }
  }
}

async function savePage() {
  if (mode !== 'editor' || busy) return;
  const { signal } = session;
  const index = editIndex;
  busy = true;
  render();
  announce('preparingPage');
  try {
    const { image, thumbnail } = await preparePage(cropCanvas, corners, signal);
    signal.throwIfAborted();
    const total = pages.reduce((size, page, position) => size + (position === index ? 0 : page.image.size), image.size);
    if (total > MAX_PAGE_BYTES) throw new ScanError('documentTooLarge');
    const page = { image, previewUrl: URL.createObjectURL(thumbnail) };
    if (index === null) pages.push(page);
    else {
      URL.revokeObjectURL(pages[index].previewUrl);
      pages[index] = page;
    }
  } catch (error) {
    if (!signal.aborted) {
      busy = false;
      render();
      confirmEdit.focus();
      showError(error);
    }
    return;
  }

  releaseCanvas(cropCanvas);
  editIndex = null;
  mode = 'start';
  busy = false;
  renderPages();
  if (index === null) announce('pageAdded', pages.length);
  else announce('pageUpdated', index + 1);
  if (queuedFiles.length) void nextFile();
  else if (index === null) (download.disabled ? openFiles : download).focus();
  else focusPage(index);
}

async function exportPdf() {
  if (mode !== 'start' || busy || !pages.length) return;
  const { signal } = session;
  const filename = t('filename');
  busy = downloading = true;
  render();
  announce('generatingPdf');
  try {
    const pdf = await buildPdf(pages.map((page) => page.image));
    signal.throwIfAborted();
    const url = URL.createObjectURL(pdf);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.append(link);
    try {
      link.click();
    } finally {
      link.remove();
      // Give the browser time to obtain the blob for the download.
      window.setTimeout(() => URL.revokeObjectURL(url), 10_000);
    }
    resetSession();
    announce('downloadStarted');
    openFiles.focus();
  } catch (error) {
    if (!signal.aborted) {
      busy = downloading = false;
      render();
      download.focus();
      showError(error);
    }
  }
}

languageToggle.addEventListener('click', () => {
  language = language === 'en' ? 'es' : 'en';
  applyLanguage();
});
openCamera.addEventListener('click', () => {
  takePhoto.hidden = false;
  void startCamera();
});
openFiles.addEventListener('click', () => files.click());
deviceCamera.addEventListener('click', () => capture.click());
for (const input of [files, capture]) {
  input.addEventListener('change', () => {
    const selected = [...(input.files ?? [])];
    input.value = '';
    importFiles(selected);
  });
}

views.start.addEventListener('dragover', (event) => {
  if (!event.dataTransfer?.types.includes('Files')) return;
  event.preventDefault();
  event.dataTransfer.dropEffect = openFiles.disabled ? 'none' : 'copy';
  views.start.classList.toggle('is-dragging', !openFiles.disabled);
});
views.start.addEventListener('dragleave', (event) => {
  if (!(event.relatedTarget instanceof Node) || !views.start.contains(event.relatedTarget)) {
    views.start.classList.remove('is-dragging');
  }
});
views.start.addEventListener('drop', (event) => {
  event.preventDefault();
  views.start.classList.remove('is-dragging');
  if (!openFiles.disabled && event.dataTransfer) importFiles([...event.dataTransfer.files]);
});

closeCamera.addEventListener('click', () => {
  stopCamera();
  mode = 'start';
  render();
  openCamera.focus();
});
video.addEventListener('playing', () => {
  if (mode !== 'camera' || !cameraStream) return;
  cameraMessage.hidden = true;
  cameraGuide.hidden = false;
  takePhoto.disabled = false;
});
takePhoto.addEventListener('click', () => {
  try {
    drawSource(cropCanvas, video, video.videoWidth, video.videoHeight);
    stopCamera();
    openEditor(null);
    render();
    confirmEdit.focus();
  } catch (error) {
    showError(error);
  }
});

handles.forEach((handle, index) => {
  handle.addEventListener('pointerdown', (event) => {
    if (event.button === 0) handle.setPointerCapture(event.pointerId);
  });
  handle.addEventListener('pointermove', (event) => {
    if (busy || !handle.hasPointerCapture(event.pointerId)) return;
    const rect = cropStage.getBoundingClientRect();
    setCorner(index, { x: (event.clientX - rect.left) / rect.width, y: (event.clientY - rect.top) / rect.height });
  });
  handle.addEventListener('keydown', (event) => {
    const moves: Record<string, [number, number]> = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };
    const move = moves[event.key];
    if (!move) return;
    event.preventDefault();
    const step = event.shiftKey ? 0.04 : 0.01;
    setCorner(index, { x: corners[index].x + move[0] * step, y: corners[index].y + move[1] * step });
  });
});

resetCrop.addEventListener('click', () => {
  corners = fullCorners();
  updateCorners();
});
rotate.addEventListener('click', () => {
  rotatePhoto(cropCanvas);
  const [tl, tr, br, bl] = corners;
  const clockwise = ({ x, y }: Point) => ({ x: 1 - y, y: x });
  corners = [clockwise(bl), clockwise(tl), clockwise(tr), clockwise(br)];
  cropStage.style.setProperty('--image-ratio', String(cropCanvas.width / cropCanvas.height));
  updateCorners();
});
confirmEdit.addEventListener('click', () => void savePage());
cancelEdit.addEventListener('click', () => {
  const index = editIndex;
  queuedFiles = [];
  editIndex = null;
  releaseCanvas(cropCanvas);
  mode = 'start';
  render();
  if (index === null) openFiles.focus();
  else focusPage(index);
  announce('editCanceled');
});

download.addEventListener('click', () => void exportPdf());
clear.addEventListener('click', () => {
  clearDialog.returnValue = '';
  clearDialog.showModal();
});
clearDialog.addEventListener('close', () => {
  if (clearDialog.returnValue !== 'clear') return;
  resetSession();
  announce('documentCleared');
  openFiles.focus();
});
window.addEventListener('pagehide', () => {
  resetSession();
  announce();
});
applyLanguage();
