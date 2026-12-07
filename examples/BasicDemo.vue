<script setup lang="ts">
import { UImage } from '@uilo/kit-image';
import { onMounted, ref } from 'vue';

import { canvasToBlob, imageToCanvas, loadImage, renderImage } from '@uilo/kit-canvas';

const preview = ref('');
const meta = ref('');
const error = ref('');

onMounted(async () => {
  try {
    const dataUrl = await renderImage({
      width: 480,
      height: 270,
      canvasConfig: [
        { backgroundColor: '#111827', position: [0, 0], size: [480, 270] },
        { backgroundColor: '#38bdf8', position: [0, 0], size: [8, 270] },
        {
          text: 'Canvas 图片',
          position: [40, 56],
          size: [320, 40],
          fontSize: 32,
          fontWeight: 'bold',
          color: '#f8fafc',
        },
        {
          text: '用 JSON 描述图层与文本',
          position: [40, 112],
          size: [360, 24],
          fontSize: 16,
          color: '#94a3b8',
        },
        { backgroundColor: '#1f2937', position: [40, 178], size: [400, 1] },
        {
          text: 'renderImage · imageToCanvas · canvasToBlob',
          position: [40, 202],
          size: [400, 20],
          fontSize: 12,
          color: '#64748b',
        },
      ],
    });
    preview.value = dataUrl;
    const canvas = imageToCanvas(await loadImage(dataUrl));
    const blob = await canvasToBlob(canvas);
    meta.value = `${canvas.width} × ${canvas.height} · ${Math.round(blob.size / 1024)} KB`;
  } catch (reason) {
    error.value = reason instanceof Error ? reason.message : String(reason);
  }
});
</script>

<template>
  <div class="canvas-demo">
    <UImage
      v-if="preview"
      class="canvas-demo__image"
      :src="preview"
      fit="cover"
      alt="按 JSON 配置生成的图片"
    />
    <p v-if="error" class="canvas-demo__error">{{ error }}</p>
    <p v-else-if="meta" class="canvas-demo__meta">导出的 PNG：{{ meta }}</p>
    <p v-else class="canvas-demo__meta">正在渲染…</p>
  </div>
</template>

<style scoped>
.canvas-demo {
  display: grid;
  justify-items: start;
  gap: var(--uilo-space-3);
}

.canvas-demo__image {
  width: min(var(--uilo-size-480), 100%);
  aspect-ratio: 16 / 9;
  border: var(--uilo-size-1) solid var(--uilo-color-border-subtle);
}

.canvas-demo__meta {
  margin: 0;
  color: var(--uilo-color-text-secondary);
  font-size: var(--uilo-font-size-13);
}

.canvas-demo__error {
  margin: 0;
  color: var(--uilo-color-state-danger);
  font-size: var(--uilo-font-size-13);
}
</style>
