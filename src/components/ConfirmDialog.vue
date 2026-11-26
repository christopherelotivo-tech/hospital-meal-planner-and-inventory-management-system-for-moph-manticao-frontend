<template>
  <Teleport to="body">
  <transition enter-active-class="transition duration-300 ease-out" enter-from-class="transform scale-95 opacity-0" enter-to-class="transform scale-100 opacity-100" leave-active-class="transition duration-200 ease-in" leave-from-class="transform scale-100 opacity-100" leave-to-class="transform scale-95 opacity-0">
    <div v-if="show" class="fixed inset-0 z-[10000] bg-[#000000]/30 backdrop-blur-sm flex justify-center items-center overflow-y-auto font-sans p-4" style="isolation: isolate;">
      <div
        ref="dialogRef"
        class="bg-white rounded-[1.5rem] w-full shadow-[0_20px_60px_-15px_rgba(0,0,0,0.15)] overflow-hidden border border-gray-100 flex flex-col transform transition-all relative my-6 max-h-[90vh]"
        :class="maxWidth"
        role="alertdialog"
        aria-modal="true"
        :aria-labelledby="titleId"
        :aria-describedby="descId"
        tabindex="-1"
        @keydown="handleKeydown"
      >
        <!-- Optional Upper-Right Close (X) Button -->
        <button
          v-if="showClose"
          type="button"
          @click="handleCancel"
          :disabled="loading"
          class="absolute top-4 right-4 p-1.5 rounded-full text-gray-400 hover:text-gray-600 hover:bg-gray-100 transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed focus:outline-none focus-visible:ring-2 focus-visible:ring-gray-400 focus-visible:ring-offset-2"
          aria-label="Close confirmation dialog"
        >
          <X :size="18" />
        </button>

        <!-- Header -->
        <div class="px-6 pt-8 pb-4 text-center overflow-y-auto">
          <div class="w-14 h-14 rounded-2xl flex items-center justify-center mx-auto mb-4 border" :class="iconBgClass">
            <component :is="iconComponent" :size="24" :class="iconTextClass" />
          </div>
          <h3 :id="titleId" class="text-xl font-bold text-gray-800 mb-2 font-caprasimo">{{ title }}</h3>
          <p :id="descId" class="text-[13px] text-gray-500 font-medium leading-relaxed">
            {{ message }}
          </p>
        </div>

        <!-- Optional Details Slot -->
        <div v-if="$slots.details" class="px-6 pb-4 overflow-y-auto">
          <slot name="details" />
        </div>

        <!-- Actions -->
        <div class="px-6 pb-6 pt-2 flex space-x-3 shrink-0">
          <button
            ref="cancelBtnRef"
            type="button"
            @click="handleCancel"
            :disabled="loading"
            class="flex-1 px-4 py-2.5 bg-gray-100 hover:bg-gray-200 disabled:opacity-50 disabled:cursor-not-allowed text-gray-700 rounded-xl text-sm font-bold transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-gray-400 focus-visible:ring-offset-2"
          >
            {{ cancelText }}
          </button>
          <button
            ref="confirmBtnRef"
            type="button"
            @click="handleConfirm"
            :disabled="loading"
            class="flex-1 px-4 py-2.5 rounded-xl text-sm font-bold transition-all flex justify-center items-center gap-2 text-white shadow-sm cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2"
            :class="[buttonClass, {'opacity-70 cursor-not-allowed': loading}]"
          >
            <Loader2 v-if="loading" :size="16" class="animate-spin" />
            <Trash2 v-else-if="showConfirmIcon && variant === 'danger'" :size="15" />
            <span>{{ loading ? loadingText : confirmText }}</span>
          </button>
        </div>
      </div>
    </div>
  </transition>
</Teleport>
</template>

<script setup>
import { computed, nextTick, ref, watch } from 'vue';
import { AlertTriangle, Trash2, ShieldAlert, Loader2, X } from 'lucide-vue-next';

const uid = Math.random().toString(36).slice(2, 9);
const titleId = `confirm-dialog-title-${uid}`;
const descId = `confirm-dialog-desc-${uid}`;

const dialogRef = ref(null);
const cancelBtnRef = ref(null);
const confirmBtnRef = ref(null);
let previouslyFocused = null;

const props = defineProps({
  show: Boolean,
  title: {
    type: String,
    default: 'Confirm Action'
  },
  message: {
    type: String,
    default: 'Are you sure you want to proceed?'
  },
  confirmText: {
    type: String,
    default: 'Confirm'
  },
  cancelText: {
    type: String,
    default: 'Cancel'
  },
  loadingText: {
    type: String,
    default: 'Processing...'
  },
  variant: {
    type: String,
    default: 'danger', // 'danger' | 'warning' | 'primary'
    validator: (value) => ['danger', 'warning', 'primary'].includes(value)
  },
  loading: Boolean,
  showClose: {
    type: Boolean,
    default: false
  },
  showConfirmIcon: {
    type: Boolean,
    default: false
  },
  maxWidth: {
    type: String,
    default: 'max-w-sm'
  }
});

const emit = defineEmits(['cancel', 'confirm']);

function handleConfirm() {
  if (!props.loading) {
    emit('confirm');
  }
}

function handleCancel() {
  if (!props.loading) {
    emit('cancel');
  }
}

function getFocusableElements() {
  if (!dialogRef.value) return [];
  return Array.from(
    dialogRef.value.querySelectorAll(
      'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
    )
  ).filter((el) => el.offsetParent !== null);
}

function handleKeydown(event) {
  if (event.key === 'Escape') {
    event.preventDefault();
    handleCancel();
    return;
  }
  if (event.key === 'Tab') {
    const focusables = getFocusableElements();
    if (focusables.length === 0) {
      event.preventDefault();
      return;
    }
    const first = focusables[0];
    const last = focusables[focusables.length - 1];
    if (event.shiftKey) {
      if (document.activeElement === first || !dialogRef.value?.contains(document.activeElement)) {
        event.preventDefault();
        last.focus();
      }
    } else if (document.activeElement === last || !dialogRef.value?.contains(document.activeElement)) {
      event.preventDefault();
      first.focus();
    }
  }
}

watch(
  () => props.show,
  async (visible) => {
    if (visible) {
      previouslyFocused = document.activeElement instanceof HTMLElement ? document.activeElement : null;
      await nextTick();
      if (props.variant === 'danger' && cancelBtnRef.value) {
        cancelBtnRef.value.focus();
      } else if (confirmBtnRef.value) {
        confirmBtnRef.value.focus();
      } else if (dialogRef.value) {
        dialogRef.value.focus();
      }
    } else if (previouslyFocused && typeof previouslyFocused.focus === 'function') {
      previouslyFocused.focus();
      previouslyFocused = null;
    }
  }
);

const iconComponent = computed(() => {
  if (props.variant === 'danger') return Trash2;
  if (props.variant === 'warning') return AlertTriangle;
  return ShieldAlert;
});

const iconBgClass = computed(() => {
  if (props.variant === 'danger') return 'bg-red-50 border-red-100';
  if (props.variant === 'warning') return 'bg-amber-50 border-amber-100';
  return 'bg-blue-50 border-blue-100';
});

const iconTextClass = computed(() => {
  if (props.variant === 'danger') return 'text-red-500';
  if (props.variant === 'warning') return 'text-amber-500';
  return 'text-blue-500';
});

const buttonClass = computed(() => {
  if (props.variant === 'danger') return 'bg-red-500 hover:bg-red-600 shadow-red-500/30 focus-visible:ring-red-500';
  if (props.variant === 'warning') return 'bg-amber-500 hover:bg-amber-600 shadow-amber-500/30 focus-visible:ring-amber-500';
  return 'bg-[#00a67e] hover:bg-[#008a61] shadow-[#00a67e]/30 focus-visible:ring-[#00a67e]';
});
</script>
