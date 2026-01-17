<script setup>
const props = defineProps({
  stats: {
    type: Object,
    required: true,
  },
  layoutHealth: {
    type: String,
    required: true,
  },
  layoutError: {
    type: Object,
    default: null,
  },
  useLayoutEngine: {
    type: Boolean,
    default: false,
  },
});

const emit = defineEmits(['close', 'reset']);

const formatNumber = (value) => (Number.isFinite(value) ? value.toFixed(2) : '—');

const formatCount = (value) => (Number.isFinite(value) ? value.toLocaleString() : '—');

const formatTimestamp = (value) => {
  if (!value) return '—';
  const date = new Date(value);
  return date.toLocaleTimeString();
};
</script>

<template>
  <div class="dev-app__perf-panel">
    <div class="dev-app__perf-header">
      <div>
        <div class="dev-app__perf-title">Layout Performance</div>
        <div class="dev-app__perf-subtitle">Last update: {{ formatTimestamp(props.stats.lastUpdatedAt) }}</div>
      </div>
      <div class="dev-app__perf-actions">
        <button class="dev-app__perf-btn" @click="emit('reset')">Reset</button>
        <button class="dev-app__perf-btn" @click="emit('close')">Close</button>
      </div>
    </div>
    <div class="dev-app__perf-section">
      <div class="dev-app__perf-row">
        <span>Layout engine</span>
        <strong>{{ props.useLayoutEngine ? 'ON' : 'OFF' }}</strong>
      </div>
      <div class="dev-app__perf-row">
        <span>Layout health</span>
        <strong>{{ props.layoutHealth }}</strong>
      </div>
      <div v-if="props.layoutError?.error" class="dev-app__perf-row dev-app__perf-row--error">
        <span>Error</span>
        <strong>{{ props.layoutError.error.message }}</strong>
      </div>
    </div>
    <div v-if="props.useLayoutEngine" class="dev-app__perf-section">
      <div class="dev-app__perf-grid">
        <div class="dev-app__perf-card">
          <span>Last layout</span>
          <strong>{{ formatNumber(props.stats.lastDurationMs) }} ms</strong>
        </div>
        <div class="dev-app__perf-card">
          <span>Avg</span>
          <strong>{{ formatNumber(props.stats.avgDurationMs) }} ms</strong>
        </div>
        <div class="dev-app__perf-card">
          <span>P95</span>
          <strong>{{ formatNumber(props.stats.p95DurationMs) }} ms</strong>
        </div>
        <div class="dev-app__perf-card">
          <span>Max</span>
          <strong>{{ formatNumber(props.stats.maxDurationMs) }} ms</strong>
        </div>
        <div class="dev-app__perf-card">
          <span>Samples</span>
          <strong>{{ formatCount(props.stats.sampleCount) }}</strong>
        </div>
        <div class="dev-app__perf-card">
          <span>Blocks</span>
          <strong>{{ formatCount(props.stats.blockCount) }}</strong>
        </div>
        <div class="dev-app__perf-card">
          <span>Pages</span>
          <strong>{{ formatCount(props.stats.pageCount) }}</strong>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.dev-app__perf-panel {
  position: fixed;
  top: calc(var(--header-height) + 16px);
  right: 16px;
  width: 320px;
  max-height: calc(100vh - var(--header-height) - 32px);
  overflow: auto;
  background: rgba(15, 23, 42, 0.92);
  border: 1px solid rgba(148, 163, 184, 0.35);
  border-radius: 14px;
  padding: 16px;
  color: #e2e8f0;
  z-index: 210;
  box-shadow: 0 18px 40px rgba(15, 23, 42, 0.4);
  backdrop-filter: blur(8px);
}

.dev-app__perf-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 12px;
  margin-bottom: 12px;
}

.dev-app__perf-title {
  font-size: 16px;
  font-weight: 700;
  margin-bottom: 4px;
}

.dev-app__perf-subtitle {
  font-size: 12px;
  color: #94a3b8;
}

.dev-app__perf-actions {
  display: flex;
  gap: 6px;
  align-items: center;
}

.dev-app__perf-btn {
  border: 1px solid rgba(148, 163, 184, 0.35);
  background: rgba(148, 163, 184, 0.12);
  color: #e2e8f0;
  border-radius: 8px;
  padding: 4px 8px;
  font-size: 12px;
  font-weight: 600;
  cursor: pointer;
}

.dev-app__perf-btn:hover {
  background: rgba(148, 163, 184, 0.2);
}

.dev-app__perf-section {
  display: grid;
  gap: 8px;
  margin-bottom: 12px;
}

.dev-app__perf-row {
  display: flex;
  justify-content: space-between;
  font-size: 12px;
  gap: 8px;
}

.dev-app__perf-row--error strong {
  color: #f87171;
  font-weight: 700;
}

.dev-app__perf-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 8px;
}

.dev-app__perf-card {
  display: grid;
  gap: 4px;
  padding: 8px;
  border-radius: 10px;
  background: rgba(148, 163, 184, 0.08);
  border: 1px solid rgba(148, 163, 184, 0.15);
  font-size: 12px;
}

.dev-app__perf-card strong {
  font-size: 14px;
  font-weight: 700;
}
</style>
