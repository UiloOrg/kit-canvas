# 画布 @uilo/kit-canvas

[English](https://github.com/UiloOrg/kit-canvas/blob/main/README.md) | 简体中文

> 自动生成，请修改包内 `content/zh-CN.md` 后运行 `pnpm docs:gen`。

canvas 与图片的通用能力：加载图片、按 JSON 配置生成图片、导出 data URL / Blob、触发下载、绘制到 canvas。具体业务模板内容由调用方提供。

- 分类：前端函数
- 起始版本：0.1.1
- 仓库：[UiloOrg/kit-canvas](https://github.com/UiloOrg/kit-canvas)
- 文档：[uilo.dev/zh-CN/components/kit-canvas](https://uilo.dev/zh-CN/components/kit-canvas)

## 安装

```bash
pnpm add @uilo/kit-canvas
```

## 使用

```ts
import { canvasToBlob, downloadBlob, loadImage, imageToCanvas } from '@uilo/kit-canvas';

const image = await loadImage('/cover.png');
const canvas = imageToCanvas(image, { width: 320 });
downloadBlob(await canvasToBlob(canvas), 'cover.png');
```

- `loadImage` 默认 `crossOrigin='anonymous'`，传 `null` 关闭；可选超时。
- 下载通过 Blob URL 触发，结束后自动回收。

## 按 JSON 生成图片

把画布尺寸与绘制单元写成 JSON，交给 `renderImage` 输出 data URL（默认 dpr=3）：

```ts
import { renderImage, renderImageToBlob } from '@uilo/kit-canvas';

const dataUrl = await renderImage({
  width: 360,
  height: 200,
  canvasConfig: [
    { backgroundColor: '#eef0ff', position: [0, 0], size: [360, 200], borderRadius: 16 },
    { text: 'Uilo 应用', position: [24, 32], size: [200, 28], fontSize: 20, fontWeight: 'bold' },
    {
      position: [24, 80],
      maxWidth: 300,
      marginRight: 8,
      button: [
        {
          text: '安装',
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

- 绘制单元支持 `backgroundColor`/`borderRadius`、`image`、`text`（多行、截断、删除线、对齐）、`button`（按行换行）、`textList`（行内拼接）、`list`（图片/文本/按钮混合横排）。
- `position`/`size` 使用逻辑像素；`dpr` 控制清晰度，`fontSizeBase` 用于 rem 适配。
- 图片加载失败不会中断整图；可通过 `loadImage` 选项替换加载策略。

## API

### 函数

#### `loadImage`

```ts
loadImage(src: string, options?: LoadImageOptions): Promise<HTMLImageElement>
```

加载图片，返回可绘制的 `HTMLImageElement`。

| 参数       | 类型               | 默认值 | 说明              |
| ---------- | ------------------ | ------ | ----------------- |
| `src`      | `string`           | —      | 图片地址。        |
| `options?` | `LoadImageOptions` | `{}`   | CORS 与超时选项。 |

**返回值**：`Promise<HTMLImageElement>`

#### `renderImage`

```ts
renderImage(config: ImageConfig, options?: ImageRenderOptions): Promise<string>
```

按 JSON 配置生成图片。

| 参数       | 类型                 | 默认值 | 说明                             |
| ---------- | -------------------- | ------ | -------------------------------- |
| `config`   | `ImageConfig`        | —      | 画布尺寸与绘制单元。             |
| `options?` | `ImageRenderOptions` | `{}`   | dpr、字号基数与自定义导出/加载。 |

**返回值**：`Promise<string>` — data URL（或自定义 exportImage 的返回值）。

#### `renderImageToBlob`

```ts
renderImageToBlob(config: ImageConfig, options?: Omit<ImageRenderOptions, 'exportImage'>): Promise<Blob>
```

按 JSON 配置生成图片 Blob。

| 参数       | 类型                                      | 默认值 | 说明                        |
| ---------- | ----------------------------------------- | ------ | --------------------------- |
| `config`   | `ImageConfig`                             | —      | 画布尺寸与绘制单元。        |
| `options?` | `Omit<ImageRenderOptions, 'exportImage'>` | `{}`   | dpr、字号基数与自定义加载。 |

**返回值**：`Promise<Blob>`

#### `canvasToDataUrl`

```ts
canvasToDataUrl(canvas: HTMLCanvasElement, type?: string, quality?: number): string
```

canvas 导出为 data URL。

| 参数       | 类型                | 默认值        | 说明                  |
| ---------- | ------------------- | ------------- | --------------------- |
| `canvas`   | `HTMLCanvasElement` | —             | 画布。                |
| `type?`    | `string`            | `'image/png'` | MIME 类型。           |
| `quality?` | `number`            | —             | 有损格式质量（0–1）。 |

**返回值**：`string`

#### `canvasToBlob`

```ts
canvasToBlob(canvas: HTMLCanvasElement, type?: string, quality?: number): Promise<Blob>
```

canvas 导出为 Blob。

| 参数       | 类型                | 默认值        | 说明                  |
| ---------- | ------------------- | ------------- | --------------------- |
| `canvas`   | `HTMLCanvasElement` | —             | 画布。                |
| `type?`    | `string`            | `'image/png'` | MIME 类型。           |
| `quality?` | `number`            | —             | 有损格式质量（0–1）。 |

**返回值**：`Promise<Blob>`

#### `downloadBlob`

```ts
downloadBlob(blob: Blob, filename: string): void
```

触发浏览器下载。

| 参数       | 类型     | 默认值 | 说明       |
| ---------- | -------- | ------ | ---------- |
| `blob`     | `Blob`   | —      | 文件内容。 |
| `filename` | `string` | —      | 文件名。   |

**返回值**：`void`

#### `downloadCanvas`

```ts
downloadCanvas(canvas: HTMLCanvasElement, filename: string, type?: string, quality?: number): Promise<void>
```

canvas 导出并下载。

| 参数       | 类型                | 默认值        | 说明                  |
| ---------- | ------------------- | ------------- | --------------------- |
| `canvas`   | `HTMLCanvasElement` | —             | 画布。                |
| `filename` | `string`            | —             | 文件名。              |
| `type?`    | `string`            | `'image/png'` | MIME 类型。           |
| `quality?` | `number`            | —             | 有损格式质量（0–1）。 |

**返回值**：`Promise<void>`

#### `imageToCanvas`

```ts
imageToCanvas(image: HTMLImageElement, options?: ImageToCanvasOptions): HTMLCanvasElement
```

把图片绘制到新的 canvas。

| 参数       | 类型                   | 默认值 | 说明           |
| ---------- | ---------------------- | ------ | -------------- |
| `image`    | `HTMLImageElement`     | —      | 已加载的图片。 |
| `options?` | `ImageToCanvasOptions` | `{}`   | 目标尺寸。     |

**返回值**：`HTMLCanvasElement`

### 类型定义

#### `ImagePosition`

画布坐标。

```ts
[x: number, y: number]
```

#### `ImageSize`

画布尺寸。

```ts
[width: number, height: number]
```

#### `ImageLayoutNode`

文本 / 图形节点的公共布局属性。

| 字段               | 类型            | 默认值 | 说明                               |
| ------------------ | --------------- | ------ | ---------------------------------- |
| `position?`        | `ImagePosition` | `—`    | 左上角坐标。                       |
| `size?`            | `ImageSize`     | `—`    | 宽高。                             |
| `backgroundColor?` | `string`        | `—`    | 背景色；存在时先绘制圆角矩形。     |
| `borderRadius?`    | `number`        | `—`    | 圆角半径。                         |
| `padding?`         | `number`        | `—`    | 内边距，会同时收缩图片与文本区域。 |

#### `ImageTextNode`

文本节点。

| 字段           | 类型                 | 默认值 | 说明                                      |
| -------------- | -------------------- | ------ | ----------------------------------------- |
| `text`         | `string`             | `—`    | 文本内容。                                |
| `line?`        | `number`             | `—`    | 最大行数。                                |
| `lineHeight?`  | `number`             | `—`    | 行高。                                    |
| `maxWidth?`    | `number`             | `—`    | 最大宽度，超出时按行截断并以 `...` 结尾。 |
| `baseLine?`    | `CanvasTextBaseline` | `—`    | 文本基线。                                |
| `textAlign?`   | `CanvasTextAlign`    | `—`    | 水平对齐。                                |
| `fontSize?`    | `number`             | `—`    | 字号。                                    |
| `fontWeight?`  | `string \| number`   | `—`    | 字重。                                    |
| `fontFamily?`  | `string`             | `—`    | 字体族。                                  |
| `color?`       | `string`             | `—`    | 文字颜色。                                |
| `lineThrough?` | `boolean`            | `—`    | 是否绘制删除线。                          |

#### `ImageButtonListNode`

按钮列表布局。

| 字段            | 类型              | 默认值 | 说明                 |
| --------------- | ----------------- | ------ | -------------------- |
| `button`        | `ImageTextNode[]` | `—`    | 按钮集合，按行排列。 |
| `maxWidth?`     | `number`          | `—`    | 最大行宽。           |
| `line?`         | `number`          | `—`    | 最多行数。           |
| `marginRight?`  | `number`          | `—`    | 按钮水平间距。       |
| `marginBottom?` | `number`          | `—`    | 换行后的垂直间距。   |

#### `ImageTextListNode`

行内文本列表。

| 字段         | 类型              | 默认值 | 说明                     |
| ------------ | ----------------- | ------ | ------------------------ |
| `textList`   | `ImageTextNode[]` | `—`    | 依次横向排布的文本片段。 |
| `positionX?` | `number`          | `—`    | 起始横坐标。             |
| `textAlign?` | `CanvasTextAlign` | `—`    | 整体水平对齐。           |

#### `ImageListNode`

混合列表：图片、文本、按钮按顺序横排。

| 字段            | 类型              | 默认值 | 说明               |
| --------------- | ----------------- | ------ | ------------------ |
| `image?`        | `string`          | `—`    | 图片地址。         |
| `text?`         | `string`          | `—`    | 文本内容。         |
| `textList?`     | `ImageTextNode[]` | `—`    | 行内文本片段。     |
| `button?`       | `ImageTextNode[]` | `—`    | 按钮集合。         |
| `list?`         | `ImageListNode[]` | `—`    | 嵌套列表。         |
| `positionX?`    | `number`          | `—`    | 起始横坐标。       |
| `textAlign?`    | `CanvasTextAlign` | `—`    | 整体水平对齐。     |
| `maxWidth?`     | `number`          | `—`    | 按钮换行宽度。     |
| `line?`         | `number`          | `—`    | 按钮最多行数。     |
| `marginRight?`  | `number`          | `—`    | 按钮水平间距。     |
| `marginBottom?` | `number`          | `—`    | 按钮换行垂直间距。 |

#### `ImageCanvasItem`

画布中的一个绘制单元；数组表示同一行的多个绘制单元。

```ts
ImageListNode | ImageListNode[]
```

#### `ImageConfig`

图片生成配置。

| 字段           | 类型                | 默认值 | 说明                   |
| -------------- | ------------------- | ------ | ---------------------- |
| `width`        | `number`            | `—`    | 逻辑宽度（不含 dpr）。 |
| `height`       | `number`            | `—`    | 逻辑高度（不含 dpr）。 |
| `canvasConfig` | `ImageCanvasItem[]` | `—`    | 绘制单元列表。         |

#### `ImageRenderOptions`

图片生成选项。

| 字段            | 类型                                                       | 默认值 | 说明                                               |
| --------------- | ---------------------------------------------------------- | ------ | -------------------------------------------------- |
| `dpr?`          | `number`                                                   | `3`    | 像素比，越大越清晰。                               |
| `fontSizeBase?` | `number`                                                   | `1`    | 字号基数，用于 rem 适配。                          |
| `exportImage?`  | `(canvas: HTMLCanvasElement) => string \| Promise<string>` | `—`    | 自定义导出，默认 `canvas.toDataURL('image/png')`。 |
| `loadImage?`    | `(src: string) => Promise<HTMLImageElement \| null>`       | `—`    | 自定义图片加载，默认使用 `loadImage`。             |

#### `LoadImageOptions`

图片加载选项。

| 字段           | 类型             | 默认值        | 说明                           |
| -------------- | ---------------- | ------------- | ------------------------------ |
| `crossOrigin?` | `string \| null` | `'anonymous'` | CORS 模式；`null` 表示不设置。 |
| `timeout?`     | `number`         | `—`           | 超时毫秒数；`0` 表示不限制。   |

#### `ImageToCanvasOptions`

图片绘制到 canvas 的选项。

| 字段      | 类型     | 默认值 | 说明                           |
| --------- | -------- | ------ | ------------------------------ |
| `width?`  | `number` | `—`    | 目标宽度，默认取图片自然宽度。 |
| `height?` | `number` | `—`    | 目标高度，默认取图片自然高度。 |
