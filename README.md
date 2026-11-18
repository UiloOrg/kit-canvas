# @uilo/kit-canvas

canvas 与图片的通用导出能力：加载图片、导出 data URL / Blob、触发下载、绘制到 canvas。海报模板等业务绘制不在此包。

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
- 只负责导出与绘制基础操作；模板、水印、二维码等业务逻辑由调用方实现。
- 下载通过 Blob URL 触发，结束后自动回收。
