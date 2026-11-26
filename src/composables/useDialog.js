import { reactive, readonly } from 'vue';

/**
 * Pure controller factory so the centralized dialog queue and all 4 dialog modes
 * (alert, warning, confirm, prompt) can also be unit-tested cleanly in Node.
 */
export function createDialogController() {
  let seq = 0;

  const state = reactive({
    active: null,
    queue: []
  });

  function showNext() {
    if (state.active || state.queue.length === 0) return;
    state.active = state.queue.shift();
  }

  function enqueue(config) {
    return new Promise((resolve) => {
      const id = ++seq;
      const entry = {
        id,
        type: config.type || 'alert', // 'alert' | 'warning' | 'confirm' | 'prompt'
        title: config.title || 'Notice',
        message: config.message || '',
        description: config.description || '',
        warningNote: config.warningNote || '',
        details: Array.isArray(config.details) ? config.details : [],
        issues: Array.isArray(config.issues) ? config.issues.filter(Boolean) : [],
        variant: config.destructive ? 'danger' : (config.variant || 'info'), // 'info' | 'success' | 'warning' | 'danger' | 'error' | 'primary'
        confirmText: config.confirmText || 'OK',
        cancelText: config.cancelText || 'Cancel',
        loadingText: config.loadingText || 'Processing...',
        showCancel: Boolean(config.showCancel),
        showClose: config.showClose !== undefined ? Boolean(config.showClose) : !config.blocking,
        showConfirmIcon: config.showConfirmIcon !== undefined ? Boolean(config.showConfirmIcon) : Boolean(config.destructive || config.variant === 'danger'),
        blocking: Boolean(config.blocking),
        dismissible: config.dismissible !== undefined ? Boolean(config.dismissible) : !config.blocking,
        closeOnBackdrop: config.closeOnBackdrop !== undefined ? Boolean(config.closeOnBackdrop) : (!config.blocking && config.type === 'alert'),
        maxWidth: config.maxWidth || (config.issues && config.issues.length > 0 ? 'max-w-lg' : 'max-w-md'),
        // Prompt-specific fields
        inputLabel: config.inputLabel || '',
        placeholder: config.placeholder || '',
        inputType: config.inputType || 'text',
        inputValue: config.defaultValue !== undefined && config.defaultValue !== null ? String(config.defaultValue) : '',
        required: config.required !== undefined ? Boolean(config.required) : true,
        validator: typeof config.validator === 'function' ? config.validator : null,
        inputError: '',
        // Async loading support
        loading: false,
        onConfirm: typeof config.onConfirm === 'function' ? config.onConfirm : null,
        _resolve: resolve
      };

      state.queue.push(entry);
      showNext();
    });
  }

  function normalizeOptions(input, defaults) {
    if (typeof input === 'string') {
      return { ...defaults, message: input };
    }
    return { ...defaults, ...(input || {}) };
  }

  function alert(options) {
    const opts = normalizeOptions(options, {
      type: 'alert',
      title: 'Notice',
      variant: 'info',
      confirmText: 'OK',
      showCancel: false,
      blocking: false,
      showClose: true,
      closeOnBackdrop: true
    });
    return enqueue({ ...opts, type: 'alert', showCancel: false });
  }

  function warning(options) {
    const opts = normalizeOptions(options, {
      type: 'warning',
      title: 'Action Cannot Proceed',
      variant: 'warning',
      confirmText: 'OK',
      showCancel: false,
      blocking: true,
      dismissible: false,
      showClose: false,
      closeOnBackdrop: false
    });
    return enqueue({ ...opts, type: 'warning', showCancel: false });
  }

  function confirm(options) {
    const opts = normalizeOptions(options, {
      type: 'confirm',
      title: 'Confirm Action',
      variant: 'primary',
      confirmText: 'Confirm',
      cancelText: 'Cancel',
      loadingText: 'Processing...',
      showCancel: true,
      blocking: false,
      dismissible: true,
      showClose: true,
      closeOnBackdrop: false
    });
    return enqueue({ ...opts, type: 'confirm', showCancel: true });
  }

  function prompt(options) {
    const opts = normalizeOptions(options, {
      type: 'prompt',
      title: 'Input Required',
      variant: 'primary',
      confirmText: 'Confirm',
      cancelText: 'Cancel',
      loadingText: 'Submitting...',
      showCancel: true,
      blocking: false,
      dismissible: true,
      showClose: true,
      closeOnBackdrop: false,
      required: true,
      defaultValue: ''
    });
    return enqueue({ ...opts, type: 'prompt', showCancel: true });
  }

  function closeActive(result) {
    const current = state.active;
    if (!current) return;
    state.active = null;
    current._resolve(result);
    showNext();
  }

  async function submitActive() {
    const current = state.active;
    if (!current || current.loading) return;

    if (current.type === 'prompt') {
      const value = String(current.inputValue ?? '').trim();
      if (current.required && value === '') {
        current.inputError = 'This field is required.';
        return;
      }
      if (current.validator) {
        const err = current.validator(value);
        if (err) {
          current.inputError = String(err);
          return;
        }
      }
      current.inputError = '';

      if (current.onConfirm) {
        current.loading = true;
        try {
          await current.onConfirm(value);
          closeActive(value);
        } catch (err) {
          current.inputError = err?.response?.data?.message || err?.message || 'Unable to complete action. Please try again.';
        } finally {
          if (state.active === current) current.loading = false;
        }
        return;
      }

      closeActive(value);
      return;
    }

    if (current.onConfirm) {
      current.loading = true;
      try {
        await current.onConfirm();
        closeActive(true);
      } catch (err) {
        current.inputError = err?.response?.data?.message || err?.message || 'Unable to complete action. Please try again.';
      } finally {
        if (state.active === current) current.loading = false;
      }
      return;
    }

    closeActive(true);
  }

  function cancelActive(reason = 'cancel') {
    const current = state.active;
    if (!current || current.loading) return;

    if (reason === 'escape' && (current.blocking || !current.dismissible)) {
      return;
    }
    if (reason === 'backdrop' && (current.blocking || !current.closeOnBackdrop)) {
      return;
    }

    if (current.type === 'prompt') {
      closeActive(null);
    } else if (current.type === 'confirm') {
      closeActive(false);
    } else {
      closeActive(true);
    }
  }

  function clearAll() {
    if (state.active) {
      const cur = state.active;
      state.active = null;
      cur._resolve(cur.type === 'prompt' ? null : false);
    }
    while (state.queue.length > 0) {
      const item = state.queue.shift();
      item._resolve(item.type === 'prompt' ? null : false);
    }
  }

  return {
    state: readonly(state),
    _rawState: state,
    alert,
    warning,
    confirm,
    prompt,
    submitActive,
    cancelActive,
    clearAll
  };
}

export const dialogService = createDialogController();

export function useDialog() {
  return dialogService;
}
