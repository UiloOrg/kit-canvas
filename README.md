# @uilo/kit-canvas

English | [简体中文](https://github.com/UiloOrg/kit-canvas/blob/main/README.zh-CN.md)

Generic canvas and image export helpers: load images, export data URLs / Blobs, trigger downloads and draw to canvas. Poster templates and other business drawing stay out of this package.

- Documentation: [uilo.dev/components/kit-canvas](https://uilo.dev/components/kit-canvas)

## Install

```bash
pnpm add @uilo/kit-canvas
```

## Usage

```ts
import { canvasToBlob, downloadBlob, loadImage, imageToCanvas } from '@uilo/kit-canvas';

const image = await loadImage('/cover.png');
const canvas = imageToCanvas(image, { width: 320 });
downloadBlob(await canvasToBlob(canvas), 'cover.png');
```

- `loadImage` defaults to `crossOrigin='anonymous'`; pass `null` to disable; an optional timeout is supported.
- Only generic export and drawing primitives; templates, watermarks and QR codes belong to the caller.
- Downloads use a Blob URL that is revoked afterwards.
