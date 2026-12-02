Generic canvas and image helpers: load images, render images from a JSON config, export data URLs / Blobs, trigger downloads and draw to canvas. Poster templates and other business drawing stay out of this package.

## Usage

```ts
import { canvasToBlob, downloadBlob, loadImage, imageToCanvas } from '@uilo/kit-canvas';

const image = await loadImage('/cover.png');
const canvas = imageToCanvas(image, { width: 320 });
downloadBlob(await canvasToBlob(canvas), 'cover.png');
```

- `loadImage` defaults to `crossOrigin='anonymous'`; pass `null` to disable; an optional timeout is supported.
- Downloads use a Blob URL that is revoked afterwards.

## Render from JSON

Describe the canvas size and drawing units as JSON and let `renderImage` return a data URL (`dpr=3` by default):

```ts
import { renderImage, renderImageToBlob } from '@uilo/kit-canvas';

const dataUrl = await renderImage({
  width: 360,
  height: 200,
  canvasConfig: [
    { backgroundColor: '#eef0ff', position: [0, 0], size: [360, 200], borderRadius: 16 },
    { text: 'Uilo App', position: [24, 32], size: [200, 28], fontSize: 20, fontWeight: 'bold' },
    {
      position: [24, 80],
      maxWidth: 300,
      marginRight: 8,
      button: [
        {
          text: 'Install',
          size: [72, 32],
          backgroundColor: '#5e6ad2',
          borderRadius: 8,
          color: '#fff',
          textAlign: 'center',
        },
      ],
    },
  ],
});

const blob = await renderImageToBlob({ width: 360, height: 200, canvasConfig: [] });
```

- Drawing units support `backgroundColor`/`borderRadius`, `image`, `text` (multi-line, truncation, strikethrough, alignment), `button` (wrapping per row), `textList` (inline join) and `list` (mixed image/text/button rows).
- `position`/`size` use logical pixels; `dpr` controls sharpness and `fontSizeBase` adapts rem units.
- A failed image load never aborts the whole image; replace the loading strategy through `loadImage` options.
