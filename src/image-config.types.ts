/** 画布坐标。 */
export type ImagePosition = [x: number, y: number];

/** 画布尺寸。 */
export type ImageSize = [width: number, height: number];

/** 文本 / 图形节点的公共布局属性。 */
export interface ImageLayoutNode {
  /** 左上角坐标。 */
  position?: ImagePosition;
  /** 宽高。 */
  size?: ImageSize;
  /** 背景色；存在时先绘制圆角矩形。 */
  backgroundColor?: string;
  /** 圆角半径。 */
  borderRadius?: number;
  /** 内边距，会同时收缩图片与文本区域。 */
  padding?: number;
}

/** 文本节点。 */
export interface ImageTextNode extends ImageLayoutNode {
  /** 文本内容。 */
  text: string;
  /** 最大行数。 */
  line?: number;
  /** 行高。 */
  lineHeight?: number;
  /** 最大宽度，超出时按行截断并以 `...` 结尾。 */
  maxWidth?: number;
  /** 文本基线。 */
  baseLine?: CanvasTextBaseline;
  /** 水平对齐。 */
  textAlign?: CanvasTextAlign;
  /** 字号。 */
  fontSize?: number;
  /** 字重。 */
  fontWeight?: string | number;
  /** 字体族。 */
  fontFamily?: string;
  /** 文字颜色。 */
  color?: string;
  /** 是否绘制删除线。 */
  lineThrough?: boolean;
}

/** 按钮列表布局。 */
export interface ImageButtonListNode extends ImageLayoutNode {
  /** 按钮集合，按行排列。 */
  button: ImageTextNode[];
  /** 最大行宽。 */
  maxWidth?: number;
  /** 最多行数。 */
  line?: number;
  /** 按钮水平间距。 */
  marginRight?: number;
  /** 换行后的垂直间距。 */
  marginBottom?: number;
}

/** 行内文本列表。 */
export interface ImageTextListNode extends ImageLayoutNode {
  /** 依次横向排布的文本片段。 */
  textList: ImageTextNode[];
  /** 起始横坐标。 */
  positionX?: number;
  /** 整体水平对齐。 */
  textAlign?: CanvasTextAlign;
}

/** 混合列表：图片、文本、按钮按顺序横排。 */
export interface ImageListNode extends ImageLayoutNode {
  /** 图片地址。 */
  image?: string;
  /** 文本内容。 */
  text?: string;
  /** 行内文本片段。 */
  textList?: ImageTextNode[];
  /** 按钮集合。 */
  button?: ImageTextNode[];
  /** 嵌套列表。 */
  list?: ImageListNode[];
  /** 起始横坐标。 */
  positionX?: number;
  /** 整体水平对齐。 */
  textAlign?: CanvasTextAlign;
  /** 按钮换行宽度。 */
  maxWidth?: number;
  /** 按钮最多行数。 */
  line?: number;
  /** 按钮水平间距。 */
  marginRight?: number;
  /** 按钮换行垂直间距。 */
  marginBottom?: number;
}

/** 画布中的一个绘制单元；数组表示同一行的多个绘制单元。 */
export type ImageCanvasItem = ImageListNode | ImageListNode[];

/** 图片生成配置。 */
export interface ImageConfig {
  /** 逻辑宽度（不含 dpr）。 */
  width: number;
  /** 逻辑高度（不含 dpr）。 */
  height: number;
  /** 绘制单元列表。 */
  canvasConfig: ImageCanvasItem[];
}

/** 图片生成选项。 */
export interface ImageRenderOptions {
  /**
   * 像素比，越大越清晰。
   * @default 3
   */
  dpr?: number;
  /**
   * 字号基数，用于 rem 适配。
   * @default 1
   */
  fontSizeBase?: number;
  /** 自定义导出，默认 `canvas.toDataURL('image/png')`。 */
  exportImage?: (canvas: HTMLCanvasElement) => string | Promise<string>;
  /** 自定义图片加载，默认使用 `loadImage`。 */
  loadImage?: (src: string) => Promise<HTMLImageElement | null>;
}
