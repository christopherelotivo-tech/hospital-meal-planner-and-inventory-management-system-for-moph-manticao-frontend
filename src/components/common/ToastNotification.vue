<template>
  <Teleport to="body">
    <div
      class="fixed top-4 right-4 z-[10050] w-[calc(100vw-2rem)] sm:w-full max-w-sm pointer-events-none"
      role="status"
      aria-live="polite"
    >
      <transition
        enter-active-class="transform transition duration-300 ease-out"
        enter-from-class="translate-x-6 opacity-0 scale-95"
        enter-to-class="translate-x-0 opacity-100 scale-100"
        leave-active-class="transform transition duration-200 ease-in"
        leave-from-class="translate-x-0 opacity-100 scale-100"
        leave-to-class="translate-x-6 opacity-0 scale-95"
      >
        <div
          v-if="show"
          class="pointer-events-auto bg-white rounded-2xl shadow-xl border overflow-hidden flex items-stretch"
          :class="containerBorderClass"
        >
          <!-- Left Accent Indicator -->
          <div
            class="w-1.5 shrink-0"
            :class="accentBarClass"
          ></div>

          <!-- Content -->
          <div class="flex-1 p-4 flex items-start gap-3 min-w-0">
            <div
              class="w-9 h-9 rounded-xl flex items-center justify-center shrink-0 mt-0.5"
              :class="iconBoxClass"
            >
              <AlertCircle v-if="variant === 'error'" :size="20" />
              <AlertTriangle v-else-if="variant === 'warning'" :size="20" />
              <Info v-else-if="variant === 'info'" :size="20" />
              <CheckCircle2 v-else :size="20" />
            </div>

            <div class="flex-1 min-w-0">
              <h4
                class="text-sm font-bold leading-snug"
                :class="titleTextClass"
              >
                {{ title }}
              </h4>
              <p class="text-xs text-gray-600 mt-1 leading-relaxed break-words">
                {{ message }}
              </p>
            </div>

            <button
              type="button"
              @click="handleClose"
              class="p-1 rounded-lg text-gray-400 hover:text-gray-600 hover:bg-gray-100 transition-colors shrink-0 cursor-pointer focus:outline-none"
              aria-label="Close notification"
            >
              <X :size="16" />
            </button>
          </div>
        </div>
      </transition>
    </div>
  </Teleport>
</template>

<script setup>
import { computed, watch, onBeforeUnmount } from 'vue';
import { CheckCircle2, AlertTriangle, AlertCircle, Info, X } from 'lucide-vue-next';

const props = defineProps({
  show: {
    type: Boolean,
    default: false
  },
  title: {
    type: String,
    default: ''
  },
  message: {
    type: String,
    default: ''
  },
  variant: {
    type: String,
    default: 'success',
    validator: (v) => ['success', 'warning', 'info', 'error'].includes(v)
  },
  duration: {
    type: Number,
    default: 5000
  },
  toastKey: {
    type: Number,
    default: 0
  }
});

const containerBorderClass = computed(() => {
  if (props.variant === 'error') return 'border-red-200';
  if (props.variant === 'warning') return 'border-amber-200';
  if (props.variant === 'info') return 'border-blue-200';
  return 'border-emerald-200';
});

const accentBarClass = computed(() => {
  if (props.variant === 'error') return 'bg-red-500';
  if (props.variant === 'warning') return 'bg-amber-500';
  if (props.variant === 'info') return 'bg-blue-500';
  return 'bg-[#00a67e]';
});

const iconBoxClass = computed(() => {
  if (props.variant === 'error') return 'bg-red-50 text-red-600';
  if (props.variant === 'warning') return 'bg-amber-50 text-amber-600';
  if (props.variant === 'info') return 'bg-blue-50 text-blue-600';
  return 'bg-[#e6f4f1] text-[#00a67e]';
});

const titleTextClass = computed(() => {
  if (props.variant === 'error') return 'text-red-800';
  if (props.variant === 'warning') return 'text-amber-900';
  if (props.variant === 'info') return 'text-blue-900';
  return 'text-gray-900';
});

const emit = defineEmits(['close']);

let autoDismissTimer = null;

function clearTimer() {
  if (autoDismissTimer) {
    clearTimeout(autoDismissTimer);
    autoDismissTimer = null;
  }
}

function startTimer() {
  clearTimer();
  if (props.duration > 0) {
    autoDismissTimer = setTimeout(() => {
      emit('close');
    }, props.duration);
  }
}

function handleClose() {
  clearTimer();
  emit('close');
}

watch(
  () => [props.show, props.toastKey, props.title, props.message, props.variant],
  ([isVisible]) => {
    if (isVisible) {
      startTimer();
    } else {
      clearTimer();
    }
  },
  { immediate: true }
);

onBeforeUnmount(() => {
  clearTimer();
});
</script>
