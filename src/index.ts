export { loadImage } from './image-loader';
export type { LoadImageOptions } from './image-loader';
export { renderImage, renderImageToBlob } from './image-renderer';
export type {
  ImageButtonListNode,
  ImageCanvasItem,
  ImageConfig,
  ImageLayoutNode,
  ImageListNode,
  ImagePosition,
  ImageRenderOptions,
  ImageSize,
  ImageTextListNode,
  ImageTextNode,
} from './image-config.types';

/**
 * canvas 导出为 data URL。
 * @param canvas 画布。
 * @param type MIME 类型。
 * @param quality 有损格式质量（0–1）。
 */
export const canvasToDataUrl = (
  canvas: HTMLCanvasElement,
  type = 'image/png',
  quality?: number,
): string => canvas.toDataURL(type, quality);

/**
 * canvas 导出为 Blob。
 * @param canvas 画布。
 * @param type MIME 类型。
 * @param quality 有损格式质量（0–1）。
 */
export const canvasToBlob = (
  canvas: HTMLCanvasElement,
  type = 'image/png',
  quality?: number,
): Promise<Blob> =>
  new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => (blob ? resolve(blob) : reject(new Error('Failed to export canvas'))),
      type,
      quality,
    );
  });

/**
 * 触发浏览器下载。
 * @param blob 文件内容。
 * @param filename 文件名。
 */
export const downloadBlob = (blob: Blob, filename: string): void => {
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  anchor.rel = 'noopener';
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  setTimeout(() => URL.revokeObjectURL(url), 0);
};

/**
 * canvas 导出并下载。
 * @param canvas 画布。
 * @param filename 文件名。
 * @param type MIME 类型。
 * @param quality 有损格式质量（0–1）。
 */
export const downloadCanvas = async (
  canvas: HTMLCanvasElement,
  filename: string,
  type = 'image/png',
  quality?: number,
): Promise<void> => {
  downloadBlob(await canvasToBlob(canvas, type, quality), filename);
};

/** 图片绘制到 canvas 的选项。 */
export interface ImageToCanvasOptions {
  /** 目标宽度，默认取图片自然宽度。 */
  width?: number;
  /** 目标高度，默认取图片自然高度。 */
  height?: number;
}

/**
 * 把图片绘制到新的 canvas。
 * @param image 已加载的图片。
 * @param options 目标尺寸。
 */
export const imageToCanvas = (
  image: HTMLImageElement,
  options: ImageToCanvasOptions = {},
): HTMLCanvasElement => {
  const width = options.width ?? image.naturalWidth;
  const height = options.height ?? image.naturalHeight;
  if (!width || !height) throw new Error('Image has no intrinsic size');
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext('2d');
  if (!context) throw new Error('Canvas 2D context is unavailable');
  context.drawImage(image, 0, 0, width, height);
  return canvas;
};
