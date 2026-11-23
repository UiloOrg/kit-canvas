import { describe, expect, it } from 'vitest';

import { renderImage, renderImageToBlob } from '../src';

const pixel = (canvas: HTMLCanvasElement, x: number, y: number): string => {
  const ctx = canvas.getContext('2d');
  if (!ctx) return '';
  const [r, g, b, a] = ctx.getImageData(x, y, 1, 1).data;
  return `${r},${g},${b},${a}`;
};

describe('renderImage', () => {
  it('按配置绘制背景色', async () => {
    const result = await renderImage(
      {
        width: 40,
        height: 24,
        canvasConfig: [
          { backgroundColor: '#ff0000', position: [0, 0], size: [40, 24], borderRadius: 0 },
        ],
      },
      {
        dpr: 1,
        exportImage: (canvas) => pixel(canvas, 10, 10),
      },
    );
    expect(result).toBe('255,0,0,255');
  });

  it('按 dpr 放大画布', async () => {
    const result = await renderImage(
      { width: 50, height: 20, canvasConfig: [] },
      { dpr: 2, exportImage: (canvas) => `${canvas.width}x${canvas.height}` },
    );
    expect(result).toBe('100x40');
  });

  it('绘制文本、按钮、行内文本与列表', async () => {
    const result = await renderImage(
      {
        width: 240,
        height: 120,
        canvasConfig: [
          {
            text: '标题文本',
            position: [12, 12],
            size: [200, 24],
            fontSize: 16,
            color: '#111111',
            lineHeight: 24,
            line: 2,
            maxWidth: 160,
            lineThrough: false,
          },
          {
            position: [12, 48],
            maxWidth: 200,
            marginRight: 8,
            marginBottom: 6,
            button: [
              {
                text: '主按钮',
                size: [64, 24],
                backgroundColor: '#5e6ad2',
                borderRadius: 6,
                color: '#ffffff',
                textAlign: 'center',
              },
              {
                text: '次按钮',
                size: [64, 24],
                backgroundColor: '#eef0ff',
                borderRadius: 6,
                color: '#414ba6',
                textAlign: 'center',
              },
            ],
          },
          {
            position: [12, 84],
            textAlign: 'left',
            textList: [
              { text: '标签：', fontSize: 12, color: '#333333' },
              { text: '值', fontSize: 12, color: '#5e6ad2' },
            ],
          },
          {
            position: [120, 84],
            list: [
              { text: 'A', size: [20, 16], fontSize: 12, color: '#333333' },
              { text: 'B', size: [20, 16], fontSize: 12, color: '#333333' },
            ],
          },
        ],
      },
      { dpr: 1 },
    );
    expect(result).toMatch(/^data:image\/png;base64,/);
  });

  it('宽高非法时抛错', async () => {
    await expect(renderImage({ width: 0, height: 20, canvasConfig: [] })).rejects.toThrow(
      'width must be > 0',
    );
    await expect(renderImage({ width: 20, height: -1, canvasConfig: [] })).rejects.toThrow(
      'height must be > 0',
    );
  });

  it('生成 Blob', async () => {
    const blob = await renderImageToBlob(
      {
        width: 20,
        height: 20,
        canvasConfig: [{ backgroundColor: '#00ff00', position: [0, 0], size: [20, 20] }],
      },
      { dpr: 1 },
    );
    expect(blob.type).toBe('image/png');
    expect(blob.size).toBeGreaterThan(0);
  });
});
