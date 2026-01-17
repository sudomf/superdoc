import { onBeforeUnmount, type Ref, ref, watch } from 'vue';

type LayoutMetrics = {
  durationMs?: number;
  blockCount?: number;
  pageCount?: number;
};

type LayoutUpdatePayload = {
  metrics?: LayoutMetrics;
  blocks?: Array<unknown>;
  layout?: { pages?: Array<unknown> };
};

type LayoutError = { error?: Error } | null;

type PresentationEditor = {
  onLayoutUpdated: (handler: (payload: LayoutUpdatePayload) => void) => () => void;
  onLayoutError?: (handler: (error: LayoutError) => void) => () => void;
  isLayoutHealthy?: () => boolean;
};

type DocumentEntry = {
  getPresentationEditor?: () => PresentationEditor | null | undefined;
};

type UseLayoutPerformanceParams = {
  getActiveDocumentEntry: () => DocumentEntry | null;
  useLayoutEngine: Ref<boolean>;
};

type LayoutStats = {
  lastUpdatedAt: number | null;
  lastDurationMs: number | null;
  avgDurationMs: number | null;
  p95DurationMs: number | null;
  maxDurationMs: number | null;
  sampleCount: number;
  blockCount: number | null;
  pageCount: number | null;
};

export const useLayoutPerformance = ({ getActiveDocumentEntry, useLayoutEngine }: UseLayoutPerformanceParams) => {
  const performancePanelOpen = ref(document.location.search.includes('perf=1'));
  const layoutStats = ref<LayoutStats>({
    lastUpdatedAt: null,
    lastDurationMs: null,
    avgDurationMs: null,
    p95DurationMs: null,
    maxDurationMs: null,
    sampleCount: 0,
    blockCount: 0,
    pageCount: 0,
  });
  const layoutHealth = ref('unknown');
  const layoutError = ref<LayoutError>(null);
  const layoutDurations: number[] = [];

  let layoutUpdatedUnsubscribe: (() => void) | null = null;
  let layoutErrorUnsubscribe: (() => void) | null = null;
  let performanceAttachTimer: number | null = null;

  const updateLayoutStats = ({ durationMs, blockCount, pageCount }: LayoutMetrics) => {
    if (Number.isFinite(durationMs)) {
      layoutDurations.push(durationMs as number);
      if (layoutDurations.length > 200) {
        layoutDurations.shift();
      }
    }

    const values = layoutDurations.slice().sort((a, b) => a - b);
    const count = values.length;
    const sum = values.reduce((acc, value) => acc + value, 0);
    const avg = count > 0 ? sum / count : null;
    const max = count > 0 ? values[count - 1] : null;
    const p95Index = count > 1 ? Math.floor((count - 1) * 0.95) : 0;
    const p95 = count > 0 ? values[p95Index] : null;

    layoutStats.value = {
      lastUpdatedAt: Date.now(),
      lastDurationMs: Number.isFinite(durationMs) ? (durationMs as number) : null,
      avgDurationMs: avg,
      p95DurationMs: p95,
      maxDurationMs: max,
      sampleCount: count,
      blockCount: Number.isFinite(blockCount) ? (blockCount as number) : null,
      pageCount: Number.isFinite(pageCount) ? (pageCount as number) : null,
    };
  };

  const clearLayoutStats = () => {
    layoutDurations.length = 0;
    layoutStats.value = {
      lastUpdatedAt: null,
      lastDurationMs: null,
      avgDurationMs: null,
      p95DurationMs: null,
      maxDurationMs: null,
      sampleCount: 0,
      blockCount: 0,
      pageCount: 0,
    };
    layoutError.value = null;
    layoutHealth.value = 'unknown';
  };

  const detachPerformanceListeners = () => {
    if (layoutUpdatedUnsubscribe) {
      layoutUpdatedUnsubscribe();
      layoutUpdatedUnsubscribe = null;
    }
    if (layoutErrorUnsubscribe) {
      layoutErrorUnsubscribe();
      layoutErrorUnsubscribe = null;
    }
    if (performanceAttachTimer) {
      window.clearTimeout(performanceAttachTimer);
      performanceAttachTimer = null;
    }
  };

  const attachPerformanceListeners = () => {
    const activeDoc = getActiveDocumentEntry();
    const presentationEditor = activeDoc?.getPresentationEditor?.();
    if (!presentationEditor) return false;

    detachPerformanceListeners();

    layoutUpdatedUnsubscribe = presentationEditor.onLayoutUpdated((payload) => {
      const metrics = payload?.metrics;
      updateLayoutStats({
        durationMs: metrics?.durationMs,
        blockCount: metrics?.blockCount ?? payload?.blocks?.length,
        pageCount: metrics?.pageCount ?? payload?.layout?.pages?.length,
      });
      if (typeof presentationEditor.isLayoutHealthy === 'function') {
        layoutHealth.value = presentationEditor.isLayoutHealthy() ? 'healthy' : 'degraded';
      }
    });

    if (typeof presentationEditor.onLayoutError === 'function') {
      layoutErrorUnsubscribe = presentationEditor.onLayoutError((error) => {
        layoutError.value = error;
        layoutHealth.value = 'failed';
      });
    }

    return true;
  };

  const schedulePerformanceAttach = () => {
    let attempts = 0;
    const tryAttach = () => {
      if (attachPerformanceListeners()) return;
      attempts += 1;
      if (attempts < 25) {
        performanceAttachTimer = window.setTimeout(tryAttach, 200);
      }
    };
    tryAttach();
  };

  const setPerformancePanelOpen = (nextValue: boolean) => {
    performancePanelOpen.value = nextValue;
    const url = new URL(window.location.href);
    if (nextValue) {
      url.searchParams.set('perf', '1');
    } else {
      url.searchParams.delete('perf');
    }
    window.history.replaceState({}, '', url.toString());
  };

  watch(
    () => useLayoutEngine.value,
    () => {
      if (useLayoutEngine.value) {
        schedulePerformanceAttach();
      } else {
        detachPerformanceListeners();
        clearLayoutStats();
      }
    },
  );

  onBeforeUnmount(() => {
    detachPerformanceListeners();
  });

  return {
    performancePanelOpen,
    layoutStats,
    layoutHealth,
    layoutError,
    clearLayoutStats,
    setPerformancePanelOpen,
    schedulePerformanceAttach,
    detachPerformanceListeners,
  };
};
