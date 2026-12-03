<script setup lang="ts">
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
  width: 360,
  height: 180,
  canvasConfig: [
    { backgroundColor: '#eef0ff', position: [0, 0], size: [360, 180], borderRadius: 16 },
    {
      text: 'Uilo Canvas',
      position: [24, 28],
      size: [280, 32],
      fontSize: 22,
      fontWeight: 'bold',
    },
    {
      text: 'Export as a Blob or download from canvas',
      position: [24, 76],
      size: [312, 24],
      fontSize: 14,
      color: '#5b6472',
    },
    {
      position: [24, 124],
      button: [
        {
          text: 'Download',
          size: [96, 32],
          backgroundColor: '#5e6ad2',
          color: '#fff',
          borderRadius: 8,
          textAlign: 'center',
        },
      ],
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
    const canvas = imageToCanvas(await loadImage(await renderImage(config)), { width: 720 });
    await downloadCanvas(canvas, 'uilo-card@2x.png');
  } finally {
    downloading.value = false;
  }
};
</script>

<template>
  <div class="canvas-actions">
    <button
      type="button"
      class="canvas-actions__button"
      :disabled="downloading"
      @click="exportBlob"
    >
      Download as Blob
    </button>
    <button
      type="button"
      class="canvas-actions__button canvas-actions__button--ghost"
      :disabled="downloading"
      @click="exportCanvas"
    >
      Draw to canvas and download
    </button>
  </div>
</template>

<style scoped>
.canvas-actions {
  display: flex;
  flex-wrap: wrap;
  gap: var(--uilo-space-3);
}

.canvas-actions__button {
  padding: var(--uilo-space-2) var(--uilo-space-4);
  border: 1px solid transparent;
  border-radius: var(--uilo-radius-md);
  background: var(--uilo-color-brand-600);
  color: var(--uilo-color-text-inverse);
  font-size: var(--uilo-font-size-13);
  cursor: pointer;
}

.canvas-actions__button--ghost {
  border-color: var(--uilo-color-border-subtle);
  background: transparent;
  color: var(--uilo-color-text-primary);
}

.canvas-actions__button:disabled {
  cursor: progress;
  opacity: 0.6;
}
</style>
