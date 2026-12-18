import { loadImage } from './image-loader';

import type {
  ImageCanvasItem,
  ImageConfig,
  ImageListNode,
  ImageRenderOptions,
  ImageTextListNode,
  ImageTextNode,
} from './image-config.types';

const DEFAULT_DPR = 3;
const ELLIPSIS = '...';

interface Rect {
  x: number;
  y: number;
  width: number;
  height: number;
  radius?: number;
}

interface TextLine {
  x: number;
  y: number;
  maxWidth?: number;
  lineHeight: number;
  lineCount: number;
}

const assertConfig = (config: ImageConfig): void => {
  if (!config || typeof config !== 'object') throw new Error('Image config is required');
  if (!Number.isFinite(config.width) || config.width <= 0) throw new Error('width must be > 0');
  if (!Number.isFinite(config.height) || config.height <= 0) throw new Error('height must be > 0');
  if (!Array.isArray(config.canvasConfig)) throw new Error('canvasConfig must be an array');
};

const collectImages = (items: ImageCanvasItem[], result: Set<string>): void => {
  for (const item of items) {
    if (Array.isArray(item)) {
      collectImages(item, result);
      continue;
    }
    if (item.image) result.add(item.image);
    if (item.list) collectImages(item.list, result);
  }
};

class ImageRenderer {
  private readonly canvas: HTMLCanvasElement;
  private readonly ctx: CanvasRenderingContext2D;
  private readonly dpr: number;
  private readonly fontSizeBase: number;

  constructor(
    canvas: HTMLCanvasElement,
    ctx: CanvasRenderingContext2D,
    options: ImageRenderOptions,
  ) {
    this.canvas = canvas;
    this.ctx = ctx;
    this.dpr = options.dpr ?? DEFAULT_DPR;
    this.fontSizeBase = options.fontSizeBase ?? 1;
  }

  private setFont(item: ImageTextNode): void {
    if (!item.fontSize) return;
    const scaled = Math.trunc(item.fontSize * (this.fontSizeBase || 1));
    const weight = item.fontWeight ? `${item.fontWeight} ` : '';
    const family = item.fontFamily ? `${item.fontFamily},` : '';
    this.ctx.font = `${weight}${scaled}px ${family}sans-serif`;
  }

  private roundedRect({ x, y, width, height, radius = 0 }: Rect): void {
    const r = Math.max(0, Math.min(radius, width / 2, height / 2));
    this.ctx.beginPath();
    if (width === height && r === width / 2) {
      this.ctx.arc(x + width / 2, y + height / 2, width / 2, 0, 2 * Math.PI);
    } else {
      this.ctx.moveTo(x + r, y);
      this.ctx.lineTo(x + width - r, y);
      this.ctx.quadraticCurveTo(x + width, y, x + width, y + r);
      this.ctx.lineTo(x + width, y + height - r);
      this.ctx.quadraticCurveTo(x + width, y + height, x + width - r, y + height);
      this.ctx.lineTo(x + r, y + height);
      this.ctx.quadraticCurveTo(x, y + height, x, y + height - r);
      this.ctx.lineTo(x, y + r);
      this.ctx.quadraticCurveTo(x, y, x + r, y);
    }
    this.ctx.closePath();
  }

  private fillBackground(
    item: ImageTextNode | ImageListNode,
    x: number,
    y: number,
    size?: [number, number],
  ): void {
    if (!item.backgroundColor) return;
    const [width, height] = size ?? item.size ?? [0, 0];
    if (!width || !height) return;
    this.ctx.save();
    this.roundedRect({ x, y, width, height, radius: item.borderRadius });
    this.ctx.fillStyle = item.backgroundColor;
    this.ctx.fill();
    this.ctx.restore();
  }

  private measure(item: ImageTextNode): number {
    this.ctx.save();
    this.setFont(item);
    const width = this.ctx.measureText(item.text).width;
    this.ctx.restore();
    return width;
  }

  private lineThrough(item: ImageTextNode, text: string, x: number, y: number): void {
    this.ctx.strokeStyle = item.color ?? '#000';
    this.ctx.lineWidth = (item.fontSize ?? 10) / 10;
    this.ctx.beginPath();
    this.ctx.moveTo(x, y);
    this.ctx.lineTo(x + this.ctx.measureText(text).width, y);
    this.ctx.stroke();
  }

  private applyTextStyle(item: ImageTextNode, lineHeight: number): void {
    this.ctx.textBaseline = item.baseLine ?? (lineHeight ? 'middle' : 'top');
    this.ctx.textAlign = item.textAlign ?? 'left';
    this.setFont(item);
    if (item.color) this.ctx.fillStyle = item.color;
  }

  private textLayout(item: ImageTextNode, x: number, y: number): TextLine {
    const padding = item.padding ?? 0;
    const lineHeight = item.lineHeight ?? item.size?.[1] ?? 0;
    return {
      x: x + padding,
      y: y + padding,
      maxWidth: item.maxWidth ?? item.size?.[0],
      lineHeight,
      lineCount: Math.max(1, item.line ?? 1),
    };
  }

  private drawText(item: ImageTextNode, x: number, y: number): number {
    const line = this.textLayout(item, x, y);
    this.ctx.save();
    this.applyTextStyle(item, line.lineHeight);
    const width = this.drawTextLines(item, line);
    this.ctx.restore();
    return Math.min(width, line.maxWidth ?? width);
  }

  private drawTextLines(item: ImageTextNode, line: TextLine): number {
    if (!line.maxWidth || line.maxWidth <= 0) {
      const baselineY = line.lineHeight ? line.y + line.lineHeight / 2 : line.y;
      this.ctx.fillText(item.text, line.x, baselineY);
      if (item.lineThrough) this.lineThrough(item, item.text, line.x, baselineY);
      return this.ctx.measureText(item.text).width;
    }
    return this.drawWrappedLines(item, line, line.maxWidth);
  }

  private drawWrappedLines(item: ImageTextNode, line: TextLine, maxWidth: number): number {
    let remaining = item.text;
    let width = 0;
    for (let index = 0; index < line.lineCount; index += 1) {
      const baselineY = line.y + index * line.lineHeight + line.lineHeight / 2;
      const suffix = index === line.lineCount - 1 ? ELLIPSIS : '';
      const { visible, rest } = this.fitLine(remaining, suffix, maxWidth);
      this.ctx.fillText(visible, line.x, baselineY);
      width = Math.max(width, this.ctx.measureText(visible).width);
      if (item.lineThrough) this.lineThrough(item, visible, line.x, baselineY);
      remaining = rest;
      if (!remaining) break;
    }
    return width;
  }

  private fitLine(
    text: string,
    suffix: string,
    maxWidth: number,
  ): { visible: string; rest: string } {
    let visible = text;
    let rest = '';
    while (this.ctx.measureText(visible + suffix).width > maxWidth && visible.length > 0) {
      rest = visible.slice(-1) + rest;
      visible = visible.slice(0, -1);
    }
    return { visible: visible + suffix, rest };
  }

  private drawImageNode(img: HTMLImageElement, item: ImageListNode, x: number, y: number): void {
    const padding = item.padding ?? 0;
    const width = (item.size?.[0] ?? img.naturalWidth) - padding * 2;
    const height = (item.size?.[1] ?? img.naturalHeight) - padding * 2;
    const radius = Math.max(0, (item.borderRadius ?? 0) - padding);
    if (!width || !height) return;
    const left = x + padding;
    const top = y + padding;
    if (!radius) {
      this.ctx.drawImage(img, left, top, width, height);
      return;
    }
    this.ctx.save();
    this.roundedRect({ x: left, y: top, width, height, radius });
    this.ctx.clip();
    this.ctx.drawImage(img, left, top, width, height);
    this.ctx.restore();
  }

  private buttonWidth(button: ImageTextNode): number {
    if (button.size?.[0]) return button.size[0];
    return (button.maxWidth ?? this.measure(button)) + (button.padding ?? 0) * 2;
  }

  private drawButton(button: ImageTextNode, x: number, y: number, size: [number, number]): void {
    this.fillBackground(button, x, y, size);
    if (button.text) this.drawText(button, x, y);
  }

  private needsWrap(input: {
    cursorX: number;
    width: number;
    originX: number;
    maxWidth: number;
    line: number;
    maxLines: number;
  }): boolean {
    if (input.maxWidth <= 0) return false;
    if (input.cursorX + input.width <= input.originX + input.maxWidth) return false;
    return input.line < input.maxLines;
  }

  private buttonHeight(button: ImageTextNode): number {
    return button.size?.[1] ?? button.lineHeight ?? button.fontSize ?? 14;
  }

  private drawButtonList(item: ImageListNode, x: number, y: number): number {
    const gap = item.marginRight ?? 0;
    const maxWidth = item.maxWidth ?? 0;
    const maxLines = item.line ?? 1;
    let cursor = { x, y };
    let line = 0;
    for (const button of item.button ?? []) {
      const width = this.buttonWidth(button);
      const height = this.buttonHeight(button);
      if (
        this.needsWrap({
          cursorX: cursor.x,
          width,
          originX: x,
          maxWidth,
          line,
          maxLines,
        })
      ) {
        line += 1;
        cursor = { x, y: cursor.y + height + (item.marginBottom ?? 0) };
      }
      this.drawButton(button, cursor.x, cursor.y, [width, height]);
      cursor = { x: cursor.x + width + gap, y: cursor.y };
    }
    return maxWidth > 0 && line > 0 ? maxWidth : cursor.x - x;
  }

  private drawTextList(item: ImageTextListNode, x: number, y: number): number {
    const widths = item.textList.map((segment) => this.measure(segment));
    const total = widths.reduce((sum, width) => sum + width, 0);
    const align = item.textAlign ?? 'left';
    let cursor = x + (item.positionX ?? 0);
    if (align === 'center') cursor -= total / 2;
    if (align === 'right') cursor -= total;
    item.textList.forEach((segment, index) => {
      this.fillBackground(segment, cursor, y);
      this.drawText(segment, cursor, y);
      cursor += widths[index] ?? 0;
    });
    return total;
  }

  private drawList(
    item: ImageListNode,
    x: number,
    y: number,
    images: Map<string, HTMLImageElement>,
  ): void {
    let cursor = x + (item.positionX ?? 0);
    for (const child of item.list ?? []) {
      const childX = cursor + (child.position?.[0] ?? 0);
      const childY = y + (child.position?.[1] ?? 0);
      this.drawNode(child, childX, childY, images);
      cursor = childX + (child.size?.[0] ?? 0);
    }
  }

  private drawInlineRow(children: ImageListNode[]): void {
    let cursor = 0;
    for (const child of children) {
      const x = (child.position?.[0] ?? 0) + cursor;
      const y = child.position?.[1] ?? 0;
      this.fillBackground(child, x, y);
      if (child.text) cursor += this.drawText({ ...child, text: child.text }, x, y);
    }
  }

  private drawNode(
    item: ImageListNode,
    x: number,
    y: number,
    images: Map<string, HTMLImageElement>,
  ): void {
    this.fillBackground(item, x, y);
    const img = item.image ? images.get(item.image) : undefined;
    if (img) this.drawImageNode(img, item, x, y);
    if (item.text) this.drawText({ ...item, text: item.text }, x, y);
    if (item.button) this.drawButtonList(item, x, y);
    if (item.textList) this.drawTextList({ ...item, textList: item.textList }, x, y);
    if (item.list) this.drawList(item, x, y, images);
  }

  async draw(items: ImageCanvasItem[], images: Map<string, HTMLImageElement>): Promise<void> {
    for (const item of items) {
      if (Array.isArray(item)) {
        this.drawInlineRow(item);
        continue;
      }
      this.drawNode(item, item.position?.[0] ?? 0, item.position?.[1] ?? 0, images);
    }
  }

  // 私有类未对外导出，以下 getter 在浏览器测试中无可达调用路径。
  /* c8 ignore start */
  get canvasElement(): HTMLCanvasElement {
    return this.canvas;
  }

  get pixelRatio(): number {
    return this.dpr;
  }
  /* c8 ignore stop */
}

const loadImages = async (
  config: ImageConfig,
  loader: (src: string) => Promise<HTMLImageElement | null>,
): Promise<Map<string, HTMLImageElement>> => {
  const sources = new Set<string>();
  collectImages(config.canvasConfig, sources);
  const result = new Map<string, HTMLImageElement>();
  await Promise.all(
    [...sources].map(async (src) => {
      try {
        const image = await loader(src);
        if (image) result.set(src, image);
      } catch {
        // 单张图片失败不阻断整图生成
      }
    }),
  );
  return result;
};

/**
 * 按 JSON 配置生成图片。
 * @param config 画布尺寸与绘制单元。
 * @param options dpr、字号基数与自定义导出/加载。
 * @returns data URL（或自定义 exportImage 的返回值）。
 */
export const renderImage = async (
  config: ImageConfig,
  options: ImageRenderOptions = {},
): Promise<string> => {
  assertConfig(config);
  if (typeof document === 'undefined') throw new Error('renderImage requires a DOM environment');
  const dpr = options.dpr ?? DEFAULT_DPR;
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(config.width * dpr);
  canvas.height = Math.round(config.height * dpr);
  canvas.style.width = `${config.width}px`;
  canvas.style.height = `${config.height}px`;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas 2D context is unavailable');
  if (dpr !== 1) ctx.scale(dpr, dpr);
  const renderer = new ImageRenderer(canvas, ctx, options);
  const images = await loadImages(config, options.loadImage ?? ((src) => loadImage(src)));
  await renderer.draw(config.canvasConfig, images);
  if (options.exportImage) return options.exportImage(canvas);
  return canvas.toDataURL('image/png');
};

/**
 * 按 JSON 配置生成图片 Blob。
 * @param config 画布尺寸与绘制单元。
 * @param options dpr、字号基数与自定义加载。
 */
export const renderImageToBlob = async (
  config: ImageConfig,
  options: Omit<ImageRenderOptions, 'exportImage'> = {},
): Promise<Blob> => {
  const dataUrl = await renderImage(config, options);
  const response = await fetch(dataUrl);
  return response.blob();
};
