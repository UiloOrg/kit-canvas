# @uilo/kit-canvas

[English](https://github.com/UiloOrg/kit-canvas/blob/main/README.md) | 简体中文

canvas 与图片的通用能力：加载图片、按 JSON 配置生成图片、导出 data URL / Blob、触发下载、绘制到 canvas。具体业务模板内容由调用方提供。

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
