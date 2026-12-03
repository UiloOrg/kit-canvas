# Canvas @uilo/kit-canvas

English | [简体中文](https://github.com/UiloOrg/kit-canvas/blob/main/README.zh-CN.md)

> Auto-generated. Edit `content/zh-CN.md` in this package, then run `pnpm docs:gen`.

Generic canvas and image helpers: load images, render images from a JSON config, export data URLs / Blobs, trigger downloads and draw to canvas. Poster templates and other business drawing stay out of this package.

- Category：Functions
- Since：0.1.1
- Repository：[UiloOrg/kit-canvas](https://github.com/UiloOrg/kit-canvas)
- Documentation：[uilo.dev/components/kit-canvas](https://uilo.dev/components/kit-canvas)

## Install

```bash
pnpm add @uilo/kit-canvas
```

## Examples

### Basic usage

```vue
<script setup lang="ts">
import { onMounted, ref } from 'vue';

import { canvasToBlob, imageToCanvas, loadImage, renderImage } from '@uilo/kit-canvas';

const preview = ref('');
const meta = ref('');
const error = ref('');

onMounted(async () => {
  try {
    const dataUrl = await renderImage({
      width: 360,
      height: 180,
      canvasConfig: [
        { backgroundColor: '#eef0ff', position: [0, 0], size: [360, 180], borderRadius: 16 },
        {
          text: 'Uilo Canvas',
          position: [24, 28],
          size: [280, 32],
          fontSize: 22,
          fontWeight: 'bold',
        },
        {
          text: 'Render an image from JSON',
          position: [24, 76],
          size: [312, 24],
          fontSize: 14,
          color: '#5b6472',
        },
        {
          position: [24, 124],
          button: [
            {
              text: 'Export',
              size: [96, 32],
              backgroundColor: '#5e6ad2',
              color: '#fff',
              borderRadius: 8,
              textAlign: 'center',
            },
          ],
        },
      ],
    });
    preview.value = dataUrl;
    const canvas = imageToCanvas(await loadImage(dataUrl));
    const blob = await canvasToBlob(canvas);
    meta.value = `${canvas.width} × ${canvas.height} · ${Math.round(blob.size / 1024)} KB`;
  } catch (reason) {
    error.value = reason instanceof Error ? reason.message : String(reason);
  }
});
</script>

<template>
  <div class="canvas-demo">
    <img v-if="preview" class="canvas-demo__image" :src="preview" alt="Image rendered from JSON" />
    <p v-if="error" class="canvas-demo__error">{{ error }}</p>
    <p v-else-if="meta" class="canvas-demo__meta">Exported PNG: {{ meta }}</p>
    <p v-else class="canvas-demo__meta">Rendering…</p>
  </div>
</template>

<style scoped>
.canvas-demo {
  display: grid;
  justify-items: start;
  gap: var(--uilo-space-3);
}

.canvas-demo__image {
  display: block;
  max-width: 100%;
  height: auto;
  border-radius: var(--uilo-radius-lg);
  border: 1px solid var(--uilo-color-border-subtle);
}

.canvas-demo__meta {
  margin: 0;
  color: var(--uilo-color-text-secondary);
  font-size: var(--uilo-font-size-13);
}

.canvas-demo__error {
  margin: 0;
  color: var(--uilo-color-state-danger);
  font-size: var(--uilo-font-size-13);
}
</style>
```

### Features

```vue
<script setup lang="ts">
import { ref } from 'vue';

import {
  downloadBlob,
  downloadCanvas,
  imageToCanvas,
  loadImage,
  renderImage,
  renderImageToBlob,
  type ImageConfig,
} from '@uilo/kit-canvas';

const downloading = ref(false);

const config: ImageConfig = {
  width: 360,
  height: 180,
  canvasConfig: [
    { backgroundColor: '#eef0ff', position: [0, 0], size: [360, 180], borderRadius: 16 },
    {
      text: 'Uilo Canvas',
      position: [24, 28],
      size: [280, 32],
      fontSize: 22,
      fontWeight: 'bold',
    },
    {
      text: 'Export as a Blob or download from canvas',
      position: [24, 76],
      size: [312, 24],
      fontSize: 14,
      color: '#5b6472',
    },
    {
      position: [24, 124],
      button: [
        {
          text: 'Download',
          size: [96, 32],
          backgroundColor: '#5e6ad2',
          color: '#fff',
          borderRadius: 8,
          textAlign: 'center',
        },
      ],
    },
  ],
};

const exportBlob = async () => {
  if (downloading.value) return;
  downloading.value = true;
  try {
    downloadBlob(await renderImageToBlob(config), 'uilo-card.png');
  } finally {
    downloading.value = false;
  }
};

const exportCanvas = async () => {
  if (downloading.value) return;
  downloading.value = true;
  try {
    const canvas = imageToCanvas(await loadImage(await renderImage(config)), { width: 720 });
    await downloadCanvas(canvas, 'uilo-card@2x.png');
  } finally {
    downloading.value = false;
  }
};
</script>

<template>
  <div class="canvas-actions">
    <button
      type="button"
      class="canvas-actions__button"
      :disabled="downloading"
      @click="exportBlob"
    >
      Download as Blob
    </button>
    <button
      type="button"
      class="canvas-actions__button canvas-actions__button--ghost"
      :disabled="downloading"
      @click="exportCanvas"
    >
      Draw to canvas and download
    </button>
  </div>
</template>

<style scoped>
.canvas-actions {
  display: flex;
  flex-wrap: wrap;
  gap: var(--uilo-space-3);
}

.canvas-actions__button {
  padding: var(--uilo-space-2) var(--uilo-space-4);
  border: 1px solid transparent;
  border-radius: var(--uilo-radius-md);
  background: var(--uilo-color-brand-600);
  color: var(--uilo-color-text-inverse);
  font-size: var(--uilo-font-size-13);
  cursor: pointer;
}

.canvas-actions__button--ghost {
  border-color: var(--uilo-color-border-subtle);
  background: transparent;
  color: var(--uilo-color-text-primary);
}

.canvas-actions__button:disabled {
  cursor: progress;
  opacity: 0.6;
}
</style>
```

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

## API

### Functions

#### `loadImage`

```ts
loadImage(src: string, options?: LoadImageOptions): Promise<HTMLImageElement>
```

| Parameter  | Type               | Default | Description |
| ---------- | ------------------ | ------- | ----------- |
| `src`      | `string`           | —       | —           |
| `options?` | `LoadImageOptions` | `{}`    | —           |

**Returns**：`Promise<HTMLImageElement>`

#### `renderImage`

```ts
renderImage(config: ImageConfig, options?: ImageRenderOptions): Promise<string>
```

| Parameter  | Type                 | Default | Description |
| ---------- | -------------------- | ------- | ----------- |
| `config`   | `ImageConfig`        | —       | —           |
| `options?` | `ImageRenderOptions` | `{}`    | —           |

**Returns**：`Promise<string>`

#### `renderImageToBlob`

```ts
renderImageToBlob(config: ImageConfig, options?: Omit<ImageRenderOptions, 'exportImage'>): Promise<Blob>
```

| Parameter  | Type                                      | Default | Description |
| ---------- | ----------------------------------------- | ------- | ----------- |
| `config`   | `ImageConfig`                             | —       | —           |
| `options?` | `Omit<ImageRenderOptions, 'exportImage'>` | `{}`    | —           |

**Returns**：`Promise<Blob>`

#### `canvasToDataUrl`

```ts
canvasToDataUrl(canvas: HTMLCanvasElement, type?: string, quality?: number): string
```

| Parameter  | Type                | Default       | Description |
| ---------- | ------------------- | ------------- | ----------- |
| `canvas`   | `HTMLCanvasElement` | —             | —           |
| `type?`    | `string`            | `'image/png'` | —           |
| `quality?` | `number`            | —             | —           |

**Returns**：`string`

#### `canvasToBlob`

```ts
canvasToBlob(canvas: HTMLCanvasElement, type?: string, quality?: number): Promise<Blob>
```

| Parameter  | Type                | Default       | Description |
| ---------- | ------------------- | ------------- | ----------- |
| `canvas`   | `HTMLCanvasElement` | —             | —           |
| `type?`    | `string`            | `'image/png'` | —           |
| `quality?` | `number`            | —             | —           |

**Returns**：`Promise<Blob>`

#### `downloadBlob`

```ts
downloadBlob(blob: Blob, filename: string): void
```

| Parameter  | Type     | Default | Description |
| ---------- | -------- | ------- | ----------- |
| `blob`     | `Blob`   | —       | —           |
| `filename` | `string` | —       | —           |

**Returns**：`void`

#### `downloadCanvas`

```ts
downloadCanvas(canvas: HTMLCanvasElement, filename: string, type?: string, quality?: number): Promise<void>
```

| Parameter  | Type                | Default       | Description |
| ---------- | ------------------- | ------------- | ----------- |
| `canvas`   | `HTMLCanvasElement` | —             | —           |
| `filename` | `string`            | —             | —           |
| `type?`    | `string`            | `'image/png'` | —           |
| `quality?` | `number`            | —             | —           |

**Returns**：`Promise<void>`

#### `imageToCanvas`

```ts
imageToCanvas(image: HTMLImageElement, options?: ImageToCanvasOptions): HTMLCanvasElement
```

| Parameter  | Type                   | Default | Description |
| ---------- | ---------------------- | ------- | ----------- |
| `image`    | `HTMLImageElement`     | —       | —           |
| `options?` | `ImageToCanvasOptions` | `{}`    | —           |

**Returns**：`HTMLCanvasElement`

### Type definitions

#### `ImagePosition`

```ts
[x: number, y: number]
```

#### `ImageSize`

```ts
[width: number, height: number]
```

#### `ImageLayoutNode`

| Field              | Type            | Default | Description |
| ------------------ | --------------- | ------- | ----------- |
| `position?`        | `ImagePosition` | `—`     | —           |
| `size?`            | `ImageSize`     | `—`     | —           |
| `backgroundColor?` | `string`        | `—`     | —           |
| `borderRadius?`    | `number`        | `—`     | —           |
| `padding?`         | `number`        | `—`     | —           |

#### `ImageTextNode`

| Field          | Type                 | Default | Description |
| -------------- | -------------------- | ------- | ----------- |
| `text`         | `string`             | `—`     | —           |
| `line?`        | `number`             | `—`     | —           |
| `lineHeight?`  | `number`             | `—`     | —           |
| `maxWidth?`    | `number`             | `—`     | —           |
| `baseLine?`    | `CanvasTextBaseline` | `—`     | —           |
| `textAlign?`   | `CanvasTextAlign`    | `—`     | —           |
| `fontSize?`    | `number`             | `—`     | —           |
| `fontWeight?`  | `string \| number`   | `—`     | —           |
| `fontFamily?`  | `string`             | `—`     | —           |
| `color?`       | `string`             | `—`     | —           |
| `lineThrough?` | `boolean`            | `—`     | —           |

#### `ImageButtonListNode`

| Field           | Type              | Default | Description |
| --------------- | ----------------- | ------- | ----------- |
| `button`        | `ImageTextNode[]` | `—`     | —           |
| `maxWidth?`     | `number`          | `—`     | —           |
| `line?`         | `number`          | `—`     | —           |
| `marginRight?`  | `number`          | `—`     | —           |
| `marginBottom?` | `number`          | `—`     | —           |

#### `ImageTextListNode`

| Field        | Type              | Default | Description |
| ------------ | ----------------- | ------- | ----------- |
| `textList`   | `ImageTextNode[]` | `—`     | —           |
| `positionX?` | `number`          | `—`     | —           |
| `textAlign?` | `CanvasTextAlign` | `—`     | —           |

#### `ImageListNode`

| Field           | Type              | Default | Description |
| --------------- | ----------------- | ------- | ----------- |
| `image?`        | `string`          | `—`     | —           |
| `text?`         | `string`          | `—`     | —           |
| `textList?`     | `ImageTextNode[]` | `—`     | —           |
| `button?`       | `ImageTextNode[]` | `—`     | —           |
| `list?`         | `ImageListNode[]` | `—`     | —           |
| `positionX?`    | `number`          | `—`     | —           |
| `textAlign?`    | `CanvasTextAlign` | `—`     | —           |
| `maxWidth?`     | `number`          | `—`     | —           |
| `line?`         | `number`          | `—`     | —           |
| `marginRight?`  | `number`          | `—`     | —           |
| `marginBottom?` | `number`          | `—`     | —           |

#### `ImageCanvasItem`

```ts
ImageListNode | ImageListNode[]
```

#### `ImageConfig`

| Field          | Type                | Default | Description |
| -------------- | ------------------- | ------- | ----------- |
| `width`        | `number`            | `—`     | —           |
| `height`       | `number`            | `—`     | —           |
| `canvasConfig` | `ImageCanvasItem[]` | `—`     | —           |

#### `ImageRenderOptions`

| Field           | Type                                                       | Default | Description |
| --------------- | ---------------------------------------------------------- | ------- | ----------- |
| `dpr?`          | `number`                                                   | `3`     | —           |
| `fontSizeBase?` | `number`                                                   | `1`     | —           |
| `exportImage?`  | `(canvas: HTMLCanvasElement) => string \| Promise<string>` | `—`     | —           |
| `loadImage?`    | `(src: string) => Promise<HTMLImageElement \| null>`       | `—`     | —           |

#### `LoadImageOptions`

| Field          | Type             | Default       | Description |
| -------------- | ---------------- | ------------- | ----------- |
| `crossOrigin?` | `string \| null` | `'anonymous'` | —           |
| `timeout?`     | `number`         | `—`           | —           |

#### `ImageToCanvasOptions`

| Field     | Type     | Default | Description |
| --------- | -------- | ------- | ----------- |
| `width?`  | `number` | `—`     | —           |
| `height?` | `number` | `—`     | —           |
