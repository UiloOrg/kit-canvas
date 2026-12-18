import { describe, expect, it } from 'vitest';

import { loadImage, renderImage, renderImageToBlob } from '../src';

const pixel = (canvas: HTMLCanvasElement, x: number, y: number): string => {
  const ctx = canvas.getContext('2d');
  if (!ctx) return '';
  const [r, g, b, a] = ctx.getImageData(x, y, 1, 1).data;
  return `${r},${g},${b},${a}`;
};

const createImage = async (width = 12, height = 8): Promise<HTMLImageElement> => {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  ctx?.fillRect(0, 0, width, height);
  return loadImage(canvas.toDataURL(), { crossOrigin: null });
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

  it('绘制圆形背景、删除线、长文本截断与按钮换行', async () => {
    const result = await renderImage(
      {
        width: 160,
        height: 160,
        canvasConfig: [
          {
            backgroundColor: '#ff0000',
            position: [0, 0],
            size: [20, 20],
            borderRadius: 10,
          },
          { backgroundColor: '#ffffff' },
          {
            text: '删除线文本',
            position: [0, 24],
            fontSize: 12,
            color: '#111111',
            lineThrough: true,
          },
          {
            text: '一段很长的文本内容用于截断显示',
            position: [0, 44],
            size: [60, 40],
            maxWidth: 24,
            lineHeight: 18,
            line: 2,
            fontSize: 12,
            lineThrough: true,
            color: '#111111',
          },
          {
            position: [0, 94],
            maxWidth: 50,
            line: 3,
            marginRight: 4,
            marginBottom: 4,
            button: [
              {
                text: '甲',
                size: [30, 20],
                backgroundColor: '#4f7cff',
                borderRadius: 4,
                color: '#ffffff',
                textAlign: 'center',
              },
              {
                text: '乙',
                size: [30, 20],
                backgroundColor: '#22c55e',
                borderRadius: 4,
                color: '#ffffff',
              },
              {
                text: '长按钮',
                padding: 2,
                fontSize: 10,
                backgroundColor: '#eeeeee',
                color: '#111111',
              },
            ],
          },
          {
            position: [0, 140],
            positionX: 8,
            textAlign: 'right',
            textList: [
              { text: '标签：', fontSize: 12, color: '#333333' },
              {
                text: '值',
                fontSize: 12,
                color: '#5e6ad2',
                backgroundColor: '#eeeeff',
                size: [20, 14],
              },
            ],
          },
        ],
      },
      { dpr: 1 },
    );
    expect(result).toMatch(/^data:image\/png;base64,/);
  });

  it('绘制图片节点、嵌套列表与行内行，并隔离单张加载失败', async () => {
    const image = await createImage();
    const result = await renderImage(
      {
        width: 120,
        height: 120,
        canvasConfig: [
          {
            image: 'ok',
            position: [0, 0],
            size: [24, 16],
            borderRadius: 6,
            padding: 2,
          },
          { image: 'ok', position: [30, 0] },
          { image: 'empty', position: [60, 0], size: [8, 8] },
          { image: 'bad', position: [70, 0], size: [8, 8] },
          { image: 'ok', position: [80, 0], size: [8, 8], padding: 4 },
          [
            {
              text: '行内',
              position: [0, 0],
              size: [30, 16],
              backgroundColor: '#eeeeee',
              fontSize: 12,
            },
            { text: '片段', position: [0, 0], fontSize: 12, color: '#555555' },
          ],
          {
            position: [0, 60],
            textList: [
              { text: '标签', fontSize: 12 },
              { text: '值', fontSize: 12, color: '#111111' },
            ],
            button: [
              {
                text: '按钮',
                position: [0, 0],
                size: [40, 18],
                backgroundColor: '#4f7cff',
                color: '#ffffff',
              },
            ],
            list: [
              { text: 'A', position: [0, 0], size: [16, 12], fontSize: 10 },
              { text: 'B', position: [2, 16], size: [16, 12], fontSize: 10 },
            ],
          },
        ],
      },
      {
        dpr: 1,
        loadImage: async (src) => {
          if (src === 'empty') return null;
          if (src === 'bad') throw new Error('load failed');
          return image;
        },
      },
    );
    expect(result).toMatch(/^data:image\/png;base64,/);
  });
});
