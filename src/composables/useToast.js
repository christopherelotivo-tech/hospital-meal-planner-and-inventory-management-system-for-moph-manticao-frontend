import { reactive, readonly } from 'vue';

const MAX_VISIBLE_TOASTS = 4;
const DEDUP_WINDOW_MS = 1500;
const DEFAULT_DURATION_MS = 5000;

/**
 * Pure factory for centralized toast notification state with stacking,
 * auto-dismiss timers, manual dismissal, and duplicate prevention.
 */
export function createToastController() {
  let seq = 0;
  const timers = new Map();
  const recentKeys = new Map();

  const state = reactive({
    items: []
  });

  function clearTimer(id) {
    const t = timers.get(id);
    if (t) {
      clearTimeout(t);
      timers.delete(id);
    }
  }

  function scheduleDismiss(item) {
    clearTimer(item.id);
    if (item.duration > 0) {
      const handle = setTimeout(() => {
        dismiss(item.id);
      }, item.duration);
      timers.set(item.id, handle);
    }
  }

  function dismiss(id) {
    clearTimer(id);
    const idx = state.items.findIndex((item) => item.id === id);
    if (idx !== -1) {
      state.items.splice(idx, 1);
    }
  }

  function clearAll() {
    for (const id of Array.from(timers.keys())) {
      clearTimer(id);
    }
    state.items.splice(0, state.items.length);
    recentKeys.clear();
  }

  function buildDedupKey(variant, title, message) {
    return `${String(variant || 'success').toLowerCase()}|${String(title || '').trim().toLowerCase()}|${String(message || '').trim().toLowerCase()}`;
  }

  function show(options) {
    const opts = typeof options === 'string'
      ? { title: 'Notification', message: options, variant: 'info' }
      : (options || {});

    const variant = ['success', 'error', 'warning', 'info'].includes(opts.variant)
      ? opts.variant
      : 'success';
    const title = String(opts.title || '').trim();
    const message = String(opts.message || '').trim();
    const duration = typeof opts.duration === 'number' ? opts.duration : DEFAULT_DURATION_MS;

    if (!title && !message) return null;

    const now = Date.now();
    const key = buildDedupKey(variant, title, message);

    // Duplicate prevention: if an identical toast is already visible or fired within DEDUP_WINDOW_MS, refresh it instead of duplicating
    const existing = state.items.find((item) => item._dedupKey === key);
    if (existing) {
      existing.updatedAt = now;
      existing.duration = duration;
      recentKeys.set(key, now);
      scheduleDismiss(existing);
      return existing.id;
    }

    const lastShownAt = recentKeys.get(key);
    if (lastShownAt && now - lastShownAt < DEDUP_WINDOW_MS) {
      return null;
    }
    recentKeys.set(key, now);

    // Evict oldest toast if stack exceeds max visible limit
    while (state.items.length >= MAX_VISIBLE_TOASTS) {
      const oldest = state.items[0];
      if (oldest) dismiss(oldest.id);
      else break;
    }

    const id = ++seq;
    const toastItem = {
      id,
      variant,
      title,
      message,
      duration,
      createdAt: now,
      updatedAt: now,
      _dedupKey: key
    };

    state.items.push(toastItem);
    scheduleDismiss(toastItem);
    return id;
  }

  function success(title, message, duration = DEFAULT_DURATION_MS) {
    return show({ variant: 'success', title, message, duration });
  }

  function error(title, message, duration = DEFAULT_DURATION_MS) {
    return show({ variant: 'error', title, message, duration });
  }

  function warning(title, message, duration = DEFAULT_DURATION_MS) {
    return show({ variant: 'warning', title, message, duration });
  }

  function info(title, message, duration = DEFAULT_DURATION_MS) {
    return show({ variant: 'info', title, message, duration });
  }

  return {
    state: readonly(state),
    show,
    showToast: show,
    success,
    error,
    warning,
    info,
    dismiss,
    clearAll
  };
}

export const toastService = createToastController();

export function useToast() {
  return toastService;
}
