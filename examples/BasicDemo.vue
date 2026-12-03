<script setup lang="ts">
import { onMounted, ref } from 'vue';

import { canvasToBlob, imageToCanvas, loadImage, renderImage } from '@uilo/kit-canvas';

const preview = ref('');
const meta = ref('');
const error = ref('');

onMounted(async () => {
  try {
    const dataUrl = await renderImage({
      width: 360,
      height: 180,
      canvasConfig: [
        { backgroundColor: '#eef0ff', position: [0, 0], size: [360, 180], borderRadius: 16 },
        {
          text: 'Uilo 画布',
          position: [24, 28],
          size: [280, 32],
          fontSize: 22,
          fontWeight: 'bold',
        },
        {
          text: '按 JSON 配置生成图片',
          position: [24, 76],
          size: [312, 24],
          fontSize: 14,
          color: '#5b6472',
        },
        {
          position: [24, 124],
          button: [
            {
              text: '导出图片',
              size: [96, 32],
              backgroundColor: '#5e6ad2',
              color: '#fff',
              borderRadius: 8,
              textAlign: 'center',
            },
          ],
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
    <img v-if="preview" class="canvas-demo__image" :src="preview" alt="按 JSON 配置生成的图片" />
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
  display: block;
  max-width: 100%;
  height: auto;
  border-radius: var(--uilo-radius-lg);
  border: 1px solid var(--uilo-color-border-subtle);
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
