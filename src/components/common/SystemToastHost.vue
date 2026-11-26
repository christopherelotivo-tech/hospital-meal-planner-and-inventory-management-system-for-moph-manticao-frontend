<template>
  <Teleport to="body">
    <div
      class="fixed top-4 right-4 z-[10050] w-[calc(100vw-2rem)] sm:w-full max-w-sm flex flex-col gap-2.5 pointer-events-none"
      aria-label="Notifications"
    >
      <TransitionGroup
        enter-active-class="transform transition duration-300 ease-out"
        enter-from-class="translate-x-6 opacity-0 scale-95"
        enter-to-class="translate-x-0 opacity-100 scale-100"
        leave-active-class="transform transition duration-200 ease-in"
        leave-from-class="translate-x-0 opacity-100 scale-100"
        leave-to-class="translate-x-6 opacity-0 scale-95"
        move-class="transition duration-200 ease-out"
      >
        <div
          v-for="item in items"
          :key="item.id"
          :role="item.variant === 'error' || item.variant === 'warning' ? 'alert' : 'status'"
          :aria-live="item.variant === 'error' || item.variant === 'warning' ? 'assertive' : 'polite'"
          class="pointer-events-auto bg-white rounded-2xl shadow-xl border overflow-hidden flex flex-col"
          :class="containerBorderClass(item.variant)"
        >
          <div class="flex items-stretch">
            <!-- Left Accent Indicator -->
            <div class="w-1.5 shrink-0" :class="accentBarClass(item.variant)"></div>

            <!-- Content -->
            <div class="flex-1 p-4 flex items-start gap-3 min-w-0">
              <div
                class="w-9 h-9 rounded-xl flex items-center justify-center shrink-0 mt-0.5"
                :class="iconBoxClass(item.variant)"
              >
                <AlertCircle v-if="item.variant === 'error'" :size="20" />
                <AlertTriangle v-else-if="item.variant === 'warning'" :size="20" />
                <Info v-else-if="item.variant === 'info'" :size="20" />
                <CheckCircle2 v-else :size="20" />
              </div>

              <div class="flex-1 min-w-0">
                <h4
                  class="text-sm font-bold leading-snug"
                  :class="titleTextClass(item.variant)"
                >
                  {{ item.title }}
                </h4>
                <p
                  v-if="item.message"
                  class="text-xs text-gray-600 mt-1 leading-relaxed break-words"
                >
                  {{ item.message }}
                </p>
              </div>

              <button
                type="button"
                @click="toast.dismiss(item.id)"
                class="p-1 rounded-lg text-gray-400 hover:text-gray-600 hover:bg-gray-100 transition-colors shrink-0 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-gray-300"
                aria-label="Close notification"
              >
                <X :size="16" />
              </button>
            </div>
          </div>

          <!-- Auto-dismiss Duration Indicator -->
          <div v-if="item.duration > 0" class="h-0.5 w-full bg-gray-100 overflow-hidden">
            <div
              :key="item.updatedAt"
              class="h-full origin-left toast-progress-bar"
              :class="accentBarClass(item.variant)"
              :style="{ animationDuration: `${item.duration}ms` }"
            ></div>
          </div>
        </div>
      </TransitionGroup>
    </div>
  </Teleport>
</template>

<script setup>
import { computed } from 'vue';
import { CheckCircle2, AlertTriangle, AlertCircle, Info, X } from 'lucide-vue-next';
import { useToast } from '@/composables/useToast';

const toast = useToast();
const items = computed(() => toast.state.items);

function containerBorderClass(variant) {
  if (variant === 'error') return 'border-red-200';
  if (variant === 'warning') return 'border-amber-200';
  if (variant === 'info') return 'border-blue-200';
  return 'border-emerald-200';
}

function accentBarClass(variant) {
  if (variant === 'error') return 'bg-red-500';
  if (variant === 'warning') return 'bg-amber-500';
  if (variant === 'info') return 'bg-blue-500';
  return 'bg-[#00a67e]';
}

function iconBoxClass(variant) {
  if (variant === 'error') return 'bg-red-50 text-red-600';
  if (variant === 'warning') return 'bg-amber-50 text-amber-600';
  if (variant === 'info') return 'bg-blue-50 text-blue-600';
  return 'bg-[#e6f4f1] text-[#00a67e]';
}

function titleTextClass(variant) {
  if (variant === 'error') return 'text-red-800';
  if (variant === 'warning') return 'text-amber-900';
  if (variant === 'info') return 'text-blue-900';
  return 'text-gray-900';
}
</script>

<style scoped>
@keyframes toast-shrink {
  from {
    transform: scaleX(1);
  }
  to {
    transform: scaleX(0);
  }
}

.toast-progress-bar {
  animation-name: toast-shrink;
  animation-timing-function: linear;
  animation-fill-mode: forwards;
}
</style>
