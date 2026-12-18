import '../../../../commons/tokens/src/styles/tokens.css';
import {
  canvasToBlob,
  canvasToDataUrl,
  downloadBlob,
  downloadCanvas,
  imageToCanvas,
  loadImage,
  renderImage,
  renderImageToBlob,
  type ImageConfig,
  type ImageListNode,
} from '@uilo/kit-canvas';

const root = document.querySelector<HTMLElement>('#app');
if (!root) throw new Error('Missing #app');

root.innerHTML = `
  <section id="canvas-demo" class="demo">
    <h1>Canvas</h1>
    <p class="demo__hint">在真实浏览器中验证图片加载、JSON 绘制、导出与下载分支。</p>
    <button id="canvas-run" type="button">运行 Canvas 场景</button>
    <img id="canvas-preview" class="demo__preview" alt="Canvas 渲染结果预览" />
    <pre id="canvas-log" class="demo__log">ready</pre>
  </section>
`;

const log = document.querySelector<HTMLPreElement>('#canvas-log');
const preview = document.querySelector<HTMLImageElement>('#canvas-preview');
const runButton = document.querySelector<HTMLButtonElement>('#canvas-run');
if (!log || !preview || !runButton) throw new Error('Missing canvas demo nodes');

type Recorder = (key: string, value: string) => void;

interface CanvasFixtures {
  loadedImage: HTMLImageElement;
  sourceDataUrl: string;
}

const entries: string[] = [];
const record: Recorder = (key, value) => {
  entries.push(`${key}=${value}`);
  log.textContent = entries.join('\n');
};

class PendingImage {
  onload: (() => void) | null = null;
  onerror: (() => void) | null = null;
  crossOrigin = '';
}

const withProperty = async <T>(
  target: object,
  key: PropertyKey,
  value: unknown,
  work: () => T | Promise<T>,
): Promise<T> => {
  const descriptor = Object.getOwnPropertyDescriptor(target, key);
  Object.defineProperty(target, key, { configurable: true, value });
  try {
    return await work();
  } finally {
    if (descriptor) Object.defineProperty(target, key, descriptor);
    else Reflect.deleteProperty(target, key);
  }
};

const captureError = async (work: () => unknown): Promise<string> => {
  try {
    await work();
    return 'no-error';
  } catch (error) {
    return error instanceof Error ? error.message : String(error);
  }
};

const createSourceDataUrl = (width: number, height: number): string => {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext('2d');
  if (context) {
    context.fillStyle = '#22c55e';
    context.fillRect(0, 0, width, height);
  }
  return canvas.toDataURL('image/png');
};

const createImageNodes = (): ImageListNode[] => [
  { image: 'ok', position: [0, 0], size: [24, 16], borderRadius: 6, padding: 2 },
  { image: 'ok', position: [30, 0] },
  { image: 'empty', position: [60, 0], size: [8, 8] },
  { image: 'bad', position: [70, 0], size: [8, 8] },
  { image: 'ok', position: [80, 0], size: [8, 8], padding: 4 },
];

const createShapeNodes = (): ImageListNode[] => [
  { backgroundColor: '#f43f5e', position: [0, 30], size: [30, 30], borderRadius: 15 },
  { backgroundColor: '#ffffff', position: [40, 30], size: [40, 20], borderRadius: 4 },
  { backgroundColor: '#eeeeee' },
];

const createTextNodes = (): ImageListNode[] => [
  {
    text: '删除线文本',
    position: [0, 70],
    fontSize: 14,
    color: '#111111',
    lineThrough: true,
    baseLine: 'middle',
    textAlign: 'center',
  },
  {
    text: '一段很长的文本内容用于换行截断显示',
    position: [0, 95],
    size: [70, 44],
    maxWidth: 40,
    lineHeight: 20,
    line: 2,
    fontSize: 14,
    lineThrough: true,
    color: '#111111',
  },
];

const createButtonNode = (): ImageListNode => ({
  position: [0, 150],
  maxWidth: 60,
  line: 3,
  marginRight: 6,
  marginBottom: 4,
  button: [
    {
      text: '甲',
      size: [30, 22],
      backgroundColor: '#4f7cff',
      borderRadius: 5,
      color: '#ffffff',
      textAlign: 'center',
    },
    {
      text: '乙',
      size: [30, 22],
      backgroundColor: '#22c55e',
      borderRadius: 5,
      color: '#ffffff',
      textAlign: 'center',
    },
    {
      text: '长按钮',
      padding: 3,
      fontSize: 12,
      backgroundColor: '#eeeeee',
      color: '#111111',
    },
  ],
});

const createTextListNodes = (): ImageListNode[] => [
  {
    position: [0, 205],
    textAlign: 'center',
    positionX: 10,
    textList: [
      { text: '标签：', fontSize: 12, color: '#333333' },
      {
        text: '值',
        fontSize: 12,
        color: '#5e6ad2',
        backgroundColor: '#eeeeff',
        size: [24, 16],
      },
    ],
  },
  {
    position: [100, 205],
    textAlign: 'right',
    textList: [{ text: '右对齐片段', fontSize: 12, color: '#333333' }],
  },
];

const createListNodes = (): ImageListNode => ({
  position: [200, 30],
  list: [
    { text: 'A', position: [0, 0], size: [20, 16], fontSize: 12 },
    { text: 'B', position: [4, 20], size: [20, 16], fontSize: 12 },
  ],
});

const createInlineRow = (): ImageListNode[] => [
  {
    text: '行内',
    position: [0, 0],
    size: [40, 18],
    backgroundColor: '#ffffff',
    fontSize: 12,
  },
  { text: '片段', position: [0, 0], fontSize: 12, color: '#555555' },
];

const buildRichConfig = (): ImageConfig => ({
  width: 320,
  height: 240,
  canvasConfig: [
    ...createImageNodes(),
    ...createShapeNodes(),
    ...createTextNodes(),
    createButtonNode(),
    ...createTextListNodes(),
    createListNodes(),
    createInlineRow(),
    { position: [220, 150], text: '普通文字', fontSize: 12, color: '#111111' },
  ],
});

const createCustomLoader = (image: HTMLImageElement) => {
  return async (src: string): Promise<HTMLImageElement | null> => {
    if (src === 'empty') return null;
    if (src === 'bad') throw new Error('load failed');
    return image;
  };
};

const loadFixtures = async (write: Recorder): Promise<CanvasFixtures> => {
  write('emptySrc', await captureError(() => loadImage('')));
  write('invalidSrc', await captureError(() => loadImage('data:image/png;base64,AAAA')));
  write(
    'loadTimeout',
    await withProperty(window, 'Image', PendingImage, () =>
      captureError(() => loadImage('slow.png', { timeout: 10 })),
    ),
  );
  const sourceDataUrl = createSourceDataUrl(12, 8);
  const loadedImage = await loadImage(sourceDataUrl, { crossOrigin: null, timeout: 2000 });
  write('loadedImage', `${loadedImage.naturalWidth}x${loadedImage.naturalHeight}`);
  return { loadedImage, sourceDataUrl };
};

const runGuardScenarios = async (write: Recorder): Promise<void> => {
  write('configMissing', await captureError(() => renderImage(null as unknown as ImageConfig)));
  write(
    'badWidth',
    await captureError(() => renderImage({ width: 0, height: 10, canvasConfig: [] })),
  );
  write(
    'badHeight',
    await captureError(() => renderImage({ width: 10, height: 0, canvasConfig: [] })),
  );
  write(
    'badCanvas',
    await captureError(() =>
      renderImage({
        width: 10,
        height: 10,
        canvasConfig: null as unknown as ImageConfig['canvasConfig'],
      }),
    ),
  );
};

const runRichRenderScenario = async (write: Recorder, fixtures: CanvasFixtures): Promise<void> => {
  const config = buildRichConfig();
  const dataUrl = await renderImage(config, {
    loadImage: createCustomLoader(fixtures.loadedImage),
    fontSizeBase: 2,
  });
  preview.src = dataUrl;
  preview.classList.add('is-visible');
  await preview.decode().catch(() => undefined);
  write('richRender', dataUrl.startsWith('data:image/png;base64,') ? 'ok' : 'bad');
};

const runRenderExportScenarios = async (
  write: Recorder,
  fixtures: CanvasFixtures,
): Promise<void> => {
  const customExport = await renderImage(
    { width: 10, height: 20, canvasConfig: [] },
    { dpr: 1, exportImage: (canvas) => `${canvas.width}x${canvas.height}` },
  );
  write('customExport', customExport);
  const defaultLoaderData = await renderImage({
    width: 24,
    height: 16,
    canvasConfig: [{ image: fixtures.sourceDataUrl, position: [0, 0], size: [24, 16] }],
  });
  write('defaultLoader', defaultLoaderData.startsWith('data:image/png;base64,') ? 'ok' : 'bad');
  const renderedBlob = await renderImageToBlob({
    width: 20,
    height: 20,
    canvasConfig: [{ backgroundColor: '#22c55e', position: [0, 0], size: [20, 20] }],
  });
  write('renderToBlob', `${renderedBlob.type}|${renderedBlob.size > 0}`);
};

const createExportCanvas = (): HTMLCanvasElement => {
  const canvas = document.createElement('canvas');
  canvas.width = 6;
  canvas.height = 4;
  const context = canvas.getContext('2d');
  context?.fillRect(0, 0, 6, 4);
  return canvas;
};

const runCanvasExportScenarios = async (
  write: Recorder,
  exportCanvas: HTMLCanvasElement,
): Promise<void> => {
  write(
    'dataUrl',
    canvasToDataUrl(exportCanvas).startsWith('data:image/png;base64,') ? 'ok' : 'bad',
  );
  const exportedBlob = await canvasToBlob(exportCanvas);
  write('canvasBlob', `${exportedBlob.type}|${exportedBlob.size > 0}`);

  const failingCanvas = document.createElement('canvas');
  Object.defineProperty(failingCanvas, 'toBlob', {
    configurable: true,
    value: (callback: BlobCallback) => {
      callback(null);
    },
  });
  write('blobError', await captureError(() => canvasToBlob(failingCanvas)));
};

const runImageToCanvasScenarios = async (
  write: Recorder,
  fixtures: CanvasFixtures,
): Promise<void> => {
  const imageCanvas = imageToCanvas(fixtures.loadedImage);
  write('imageCanvas', `${imageCanvas.width}x${imageCanvas.height}`);
  const resizedCanvas = imageToCanvas(fixtures.loadedImage, { width: 24, height: 16 });
  write('imageResize', `${resizedCanvas.width}x${resizedCanvas.height}`);
  const emptyImage = new Image();
  write('imageEmpty', await captureError(() => imageToCanvas(emptyImage)));

  await withProperty(
    HTMLCanvasElement.prototype,
    'getContext',
    () => null,
    async () => {
      write('contextImage', await captureError(() => imageToCanvas(fixtures.loadedImage)));
      write(
        'contextRender',
        await captureError(() =>
          renderImage({ width: 2, height: 2, canvasConfig: [] }, { dpr: 1 }),
        ),
      );
    },
  );
};

const patchAnchorClick = (clicks: string[]): (() => void) => {
  const original = HTMLAnchorElement.prototype.click;
  Object.defineProperty(HTMLAnchorElement.prototype, 'click', {
    configurable: true,
    writable: true,
    value(this: HTMLAnchorElement) {
      clicks.push(
        [
          this.download,
          this.rel,
          this.href.startsWith('blob:') ? 'blob' : 'other',
          this.parentElement?.tagName ?? 'none',
        ].join('|'),
      );
    },
  });
  return () => {
    Object.defineProperty(HTMLAnchorElement.prototype, 'click', {
      configurable: true,
      writable: true,
      value: original,
    });
  };
};

const trackRevoke = (original: (url: string) => void, revokedUrls: string[]): Promise<void> =>
  new Promise((resolve, reject) => {
    const timer = window.setTimeout(() => reject(new Error('revokeObjectURL timeout')), 2000);
    Object.defineProperty(URL, 'revokeObjectURL', {
      configurable: true,
      writable: true,
      value: (url: string) => {
        window.clearTimeout(timer);
        revokedUrls.push(url);
        original.call(URL, url);
        resolve();
      },
    });
  });

const runDownloadScenarios = async (
  write: Recorder,
  exportCanvas: HTMLCanvasElement,
): Promise<void> => {
  const clicks: string[] = [];
  const revokedUrls: string[] = [];
  const restoreClick = patchAnchorClick(clicks);
  const originalRevoke = URL.revokeObjectURL;
  try {
    const blobRevoked = trackRevoke(originalRevoke, revokedUrls);
    downloadBlob(new Blob(['canvas-download'], { type: 'text/plain' }), 'canvas-demo.txt');
    await blobRevoked;
    write('anchorBlob', clicks[clicks.length - 1] ?? 'none');
    write('anchorsAfterRemove', String(document.querySelectorAll('a').length));

    const canvasRevoked = trackRevoke(originalRevoke, revokedUrls);
    await downloadCanvas(exportCanvas, 'canvas-image.png');
    await canvasRevoked;
    write('anchorCanvas', clicks[clicks.length - 1] ?? 'none');
    write('revokedCount', String(revokedUrls.length));
  } finally {
    restoreClick();
    Object.defineProperty(URL, 'revokeObjectURL', {
      configurable: true,
      writable: true,
      value: originalRevoke,
    });
  }
};

const runScenarios = async (): Promise<void> => {
  const fixtures = await loadFixtures(record);
  await runGuardScenarios(record);
  await runRichRenderScenario(record, fixtures);
  await runRenderExportScenarios(record, fixtures);
  const exportCanvas = createExportCanvas();
  await runCanvasExportScenarios(record, exportCanvas);
  await runImageToCanvasScenarios(record, fixtures);
  await runDownloadScenarios(record, exportCanvas);
};

const runAll = async (): Promise<void> => {
  runButton.disabled = true;
  log.dataset.done = 'false';
  try {
    await runScenarios();
    log.dataset.done = 'true';
  } catch (error) {
    record('fatal', error instanceof Error ? error.message : String(error));
  } finally {
    runButton.disabled = false;
  }
};

runButton.addEventListener('click', () => {
  void runAll();
});
