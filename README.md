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
