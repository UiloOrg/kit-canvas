import { afterEach, describe, expect, it, vi } from 'vitest';

import {
  canvasToBlob,
  canvasToDataUrl,
  downloadBlob,
  downloadCanvas,
  imageToCanvas,
  loadImage,
} from '../src';

const createCanvas = (width = 2, height = 2): HTMLCanvasElement => {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext('2d');
  context?.fillRect(0, 0, width, height);
  return canvas;
};

afterEach(() => {
  vi.restoreAllMocks();
  document.querySelectorAll('a').forEach((element) => element.remove());
});

describe('canvas 导出', () => {
  it('导出 data URL', () => {
    expect(canvasToDataUrl(createCanvas())).toMatch(/^data:image\/png;base64,/);
  });

  it('导出 Blob', async () => {
    const blob = await canvasToBlob(createCanvas());
    expect(blob.type).toBe('image/png');
    expect(blob.size).toBeGreaterThan(0);
  });

  it('下载 Blob 并回收 URL', async () => {
    const createObjectURL = vi.spyOn(URL, 'createObjectURL').mockReturnValue('blob:mock');
    const revokeObjectURL = vi.spyOn(URL, 'revokeObjectURL').mockImplementation(() => undefined);
    const click = vi
      .spyOn(HTMLAnchorElement.prototype, 'click')
      .mockImplementation(() => undefined);

    downloadBlob(new Blob(['x']), 'demo.png');

    expect(createObjectURL).toHaveBeenCalled();
    expect(click).toHaveBeenCalled();
    await vi.waitFor(() => expect(revokeObjectURL).toHaveBeenCalledWith('blob:mock'));
  });

  it('下载 canvas', async () => {
    vi.spyOn(URL, 'createObjectURL').mockReturnValue('blob:mock');
    vi.spyOn(URL, 'revokeObjectURL').mockImplementation(() => undefined);
    const click = vi
      .spyOn(HTMLAnchorElement.prototype, 'click')
      .mockImplementation(() => undefined);
    await downloadCanvas(createCanvas(), 'canvas.png');
    expect(click).toHaveBeenCalled();
  });
});

describe('图片处理', () => {
  it('加载图片并绘制到 canvas', async () => {
    const source = createCanvas(4, 3);
    const image = await loadImage(source.toDataURL(), { crossOrigin: null });
    const canvas = imageToCanvas(image);
    expect(canvas.width).toBe(4);
    expect(canvas.height).toBe(3);
  });

  it('按指定尺寸绘制', async () => {
    const image = await loadImage(createCanvas(4, 3).toDataURL(), { crossOrigin: null });
    const canvas = imageToCanvas(image, { width: 8, height: 6 });
    expect(canvas.width).toBe(8);
    expect(canvas.height).toBe(6);
  });

  it('空地址直接拒绝', async () => {
    await expect(loadImage('')).rejects.toThrow('Image source is required');
  });

  it('加载失败时拒绝', async () => {
    await expect(loadImage('http://127.0.0.1:1/missing.png', { timeout: 50 })).rejects.toThrow();
  });
});
