<script setup lang="ts">
import { UButton } from '@uilo/kit-button';
import { ref } from 'vue';

import {
  downloadBlob,
  downloadCanvas,
  imageToCanvas,
  loadImage,
  renderImage,
  renderImageToBlob,
  type ImageConfig,
} from '@uilo/kit-canvas';

const downloading = ref(false);

const config: ImageConfig = {
  width: 480,
  height: 270,
  canvasConfig: [
    { backgroundColor: '#0b1220', position: [0, 0], size: [480, 270] },
    { backgroundColor: '#f59e0b', position: [0, 0], size: [480, 6] },
    {
      text: 'Export image',
      position: [40, 64],
      size: [360, 40],
      fontSize: 30,
      fontWeight: 'bold',
      color: '#f8fafc',
    },
    {
      text: 'Download as Blob or draw to canvas first',
      position: [40, 120],
      size: [400, 24],
      fontSize: 16,
      color: '#94a3b8',
    },
    {
      text: 'PNG · DPR 3',
      position: [40, 202],
      size: [240, 20],
      fontSize: 12,
      color: '#64748b',
    },
  ],
};

const exportBlob = async () => {
  if (downloading.value) return;
  downloading.value = true;
  try {
    downloadBlob(await renderImageToBlob(config), 'uilo-card.png');
  } finally {
    downloading.value = false;
  }
};

const exportCanvas = async () => {
  if (downloading.value) return;
  downloading.value = true;
  try {
    const canvas = imageToCanvas(await loadImage(await renderImage(config)));
    await downloadCanvas(canvas, 'uilo-card-full.png');
  } finally {
    downloading.value = false;
  }
};
</script>

<template>
  <div class="canvas-actions">
    <UButton :loading="downloading" @click="exportBlob">Download as Blob</UButton>
    <UButton variant="secondary" :disabled="downloading" @click="exportCanvas">
      Draw to canvas and download
    </UButton>
  </div>
</template>

<style scoped>
.canvas-actions {
  display: flex;
  flex-wrap: wrap;
  gap: var(--uilo-space-3);
}
</style>
