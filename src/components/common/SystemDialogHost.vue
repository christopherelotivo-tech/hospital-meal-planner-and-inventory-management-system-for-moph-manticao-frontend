<template>
  <Teleport to="body">
    <transition
      enter-active-class="transition duration-200 ease-out"
      enter-from-class="opacity-0"
      enter-to-class="opacity-100"
      leave-active-class="transition duration-150 ease-in"
      leave-from-class="opacity-100"
      leave-to-class="opacity-0"
    >
      <div
        v-if="active"
        class="fixed inset-0 z-[10020] bg-black/40 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto font-sans"
        style="isolation: isolate;"
        @mousedown.self="handleBackdropClick"
      >
        <transition
          appear
          enter-active-class="transition duration-250 ease-out"
          enter-from-class="transform scale-95 opacity-0 translate-y-1"
          enter-to-class="transform scale-100 opacity-100 translate-y-0"
          leave-active-class="transition duration-150 ease-in"
          leave-from-class="transform scale-100 opacity-100 translate-y-0"
          leave-to-class="transform scale-95 opacity-0 translate-y-1"
        >
          <div
            :key="active.id"
            ref="dialogCardRef"
            class="bg-white rounded-[1.5rem] w-full shadow-[0_20px_60px_-15px_rgba(0,0,0,0.22)] border border-gray-100 flex flex-col relative max-h-[90vh] overflow-hidden my-auto"
            :class="active.maxWidth"
            :role="isAlertRole ? 'alertdialog' : 'dialog'"
            aria-modal="true"
            :aria-labelledby="titleId"
            :aria-describedby="descId"
            tabindex="-1"
            @keydown="handleKeydown"
          >
            <!-- Upper-Right Close (X) Button -->
            <button
              v-if="active.showClose"
              type="button"
              @click="dialog.cancelActive('close')"
              :disabled="active.loading"
              class="absolute top-4 right-4 p-1.5 rounded-full text-gray-400 hover:text-gray-600 hover:bg-gray-100 transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed focus:outline-none focus-visible:ring-2 focus-visible:ring-gray-400 focus-visible:ring-offset-2"
              aria-label="Close dialog"
            >
              <X :size="18" />
            </button>

            <!-- Scrollable Content -->
            <div class="px-6 pt-7 pb-4 overflow-y-auto flex-1">
              <!-- Icon + Heading + Main Message -->
              <div class="text-center">
                <div
                  class="w-14 h-14 rounded-2xl flex items-center justify-center mx-auto mb-4 border"
                  :class="iconContainerClass"
                >
                  <component :is="iconComponent" :size="26" :class="iconColorClass" />
                </div>

                <h3
                  :id="titleId"
                  class="text-lg sm:text-xl font-bold text-gray-900 mb-2 leading-snug"
                >
                  {{ active.title }}
                </h3>

                <p
                  :id="descId"
                  class="text-sm text-gray-600 font-medium leading-relaxed whitespace-pre-line"
                >
                  {{ active.message }}
                </p>

                <p
                  v-if="active.description"
                  class="text-xs text-gray-500 leading-relaxed mt-2 whitespace-pre-line"
                >
                  {{ active.description }}
                </p>
              </div>

              <!-- Optional Contextual Key-Value Details -->
              <div
                v-if="active.details && active.details.length > 0"
                class="mt-4 rounded-xl bg-gray-50 border border-gray-200/80 p-3.5 space-y-2 text-xs text-left"
              >
                <div
                  v-for="(row, idx) in active.details"
                  :key="idx"
                  class="flex items-start justify-between gap-3"
                  :class="{ 'border-t border-gray-200/60 pt-2': idx > 0 }"
                >
                  <span class="font-semibold text-gray-500 shrink-0">{{ row.label }}</span>
                  <span class="font-bold text-gray-800 text-right break-words">{{ row.value }}</span>
                </div>
              </div>

              <!-- Optional Blocking Issues / Warning List -->
              <div
                v-if="active.issues && active.issues.length > 0"
                class="mt-4 rounded-xl border p-3.5 text-left max-h-52 overflow-y-auto space-y-1.5"
                :class="active.variant === 'danger' || active.variant === 'error'
                  ? 'bg-red-50/80 border-red-200 text-red-900'
                  : 'bg-amber-50/80 border-amber-200 text-amber-900'"
              >
                <p class="text-[11px] font-bold uppercase tracking-wider opacity-80">
                  Details Requiring Attention
                </p>
                <ul class="space-y-1.5 text-xs leading-relaxed">
                  <li
                    v-for="(issue, idx) in active.issues"
                    :key="idx"
                    class="flex items-start gap-2"
                  >
                    <span
                      class="w-1.5 h-1.5 rounded-full mt-1.5 shrink-0"
                      :class="active.variant === 'danger' || active.variant === 'error' ? 'bg-red-500' : 'bg-amber-500'"
                    ></span>
                    <span class="break-words">{{ issue }}</span>
                  </li>
                </ul>
              </div>

              <!-- Optional Consequence Warning Callout -->
              <div
                v-if="active.warningNote"
                class="mt-4 flex items-start gap-2 p-3 rounded-xl bg-amber-50/80 border border-amber-200 text-amber-900 text-xs leading-relaxed text-left"
              >
                <AlertTriangle :size="15" class="text-amber-600 shrink-0 mt-0.5" />
                <span>{{ active.warningNote }}</span>
              </div>

              <!-- Prompt-Style Input Field -->
              <div v-if="active.type === 'prompt'" class="mt-4 text-left space-y-1.5">
                <label
                  v-if="active.inputLabel"
                  :for="inputId"
                  class="block text-xs font-bold text-gray-700"
                >
                  {{ active.inputLabel }}
                  <span v-if="active.required" class="text-red-500">*</span>
                </label>

                <textarea
                  v-if="active.inputType === 'textarea'"
                  :id="inputId"
                  ref="promptInputRef"
                  v-model="rawActive.inputValue"
                  rows="3"
                  :placeholder="active.placeholder"
                  :disabled="active.loading"
                  @input="rawActive.inputError = ''"
                  class="w-full px-3.5 py-2.5 text-sm border rounded-xl outline-none transition-all bg-white resize-none focus:border-[#00a67e] focus:ring-2 focus:ring-[#00a67e]/20"
                  :class="active.inputError ? 'border-red-300 bg-red-50/30' : 'border-gray-200'"
                />
                <input
                  v-else
                  :id="inputId"
                  ref="promptInputRef"
                  v-model="rawActive.inputValue"
                  :type="active.inputType || 'text'"
                  :placeholder="active.placeholder"
                  :disabled="active.loading"
                  @input="rawActive.inputError = ''"
                  @keydown.enter.prevent="dialog.submitActive()"
                  class="w-full px-3.5 py-2.5 text-sm border rounded-xl outline-none transition-all bg-white focus:border-[#00a67e] focus:ring-2 focus:ring-[#00a67e]/20"
                  :class="active.inputError ? 'border-red-300 bg-red-50/30' : 'border-gray-200'"
                />
              </div>

              <!-- Inline Validation / Submission Error -->
              <div
                v-if="active.inputError"
                class="mt-3 flex items-start gap-2 p-2.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-medium text-left"
                role="alert"
              >
                <AlertCircle :size="14" class="text-red-500 shrink-0 mt-0.5" />
                <span>{{ active.inputError }}</span>
              </div>
            </div>

            <!-- Action Buttons Footer -->
            <div
              class="px-6 pb-6 pt-3 flex gap-3 shrink-0"
              :class="active.showCancel ? 'flex-col-reverse sm:flex-row' : 'justify-center'"
            >
              <button
                v-if="active.showCancel"
                type="button"
                @click="dialog.cancelActive('cancel')"
                :disabled="active.loading"
                class="flex-1 px-4 py-2.5 bg-gray-100 hover:bg-gray-200 disabled:opacity-50 disabled:cursor-not-allowed text-gray-700 rounded-xl text-sm font-bold transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-gray-400 focus-visible:ring-offset-2"
              >
                {{ active.cancelText }}
              </button>

              <button
                ref="confirmBtnRef"
                type="button"
                @click="dialog.submitActive()"
                :disabled="active.loading"
                class="px-6 py-2.5 rounded-xl text-sm font-bold transition-all flex justify-center items-center gap-2 text-white shadow-sm cursor-pointer disabled:opacity-65 disabled:cursor-not-allowed focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2"
                :class="[active.showCancel ? 'flex-1' : 'min-w-[140px]', primaryButtonClass]"
              >
                <Loader2 v-if="active.loading" :size="16" class="animate-spin" />
                <Trash2
                  v-else-if="active.type === 'confirm' && active.showConfirmIcon && active.variant === 'danger'"
                  :size="15"
                />
                <span>{{ active.loading ? active.loadingText : active.confirmText }}</span>
              </button>
            </div>
          </div>
        </transition>
      </div>
    </transition>
  </Teleport>
</template>

<script setup>
import { computed, nextTick, onBeforeUnmount, ref, watch } from 'vue';
import {
  AlertCircle,
  AlertTriangle,
  CheckCircle2,
  Info,
  Loader2,
  ShieldAlert,
  Trash2,
  X
} from 'lucide-vue-next';
import { useDialog } from '@/composables/useDialog';

const dialog = useDialog();
const active = computed(() => dialog.state.active);
const rawActive = computed(() => dialog._rawState.active);

const dialogCardRef = ref(null);
const confirmBtnRef = ref(null);
const promptInputRef = ref(null);

let previouslyFocusedElement = null;

const titleId = computed(() => (active.value ? `system-dialog-title-${active.value.id}` : 'system-dialog-title'));
const descId = computed(() => (active.value ? `system-dialog-desc-${active.value.id}` : 'system-dialog-desc'));
const inputId = computed(() => (active.value ? `system-dialog-input-${active.value.id}` : 'system-dialog-input'));

const isAlertRole = computed(() => {
  if (!active.value) return false;
  return ['warning', 'confirm'].includes(active.value.type) || ['warning', 'danger', 'error'].includes(active.value.variant);
});

const iconComponent = computed(() => {
  const cur = active.value;
  if (!cur) return Info;
  if (cur.variant === 'success') return CheckCircle2;
  if (cur.variant === 'warning') return AlertTriangle;
  if (cur.variant === 'danger') {
    return cur.type === 'confirm' && cur.showConfirmIcon ? Trash2 : ShieldAlert;
  }
  if (cur.variant === 'error') return AlertCircle;
  return Info;
});

const iconContainerClass = computed(() => {
  const v = active.value?.variant;
  if (v === 'success') return 'bg-emerald-50 border-emerald-200';
  if (v === 'warning') return 'bg-amber-50 border-amber-200';
  if (v === 'danger' || v === 'error') return 'bg-red-50 border-red-200';
  return 'bg-blue-50 border-blue-200';
});

const iconColorClass = computed(() => {
  const v = active.value?.variant;
  if (v === 'success') return 'text-[#00a67e]';
  if (v === 'warning') return 'text-amber-600';
  if (v === 'danger' || v === 'error') return 'text-red-500';
  return 'text-blue-600';
});

const primaryButtonClass = computed(() => {
  const v = active.value?.variant;
  if (v === 'danger' || v === 'error') {
    return 'bg-red-500 hover:bg-red-600 shadow-red-500/25 focus-visible:ring-red-500';
  }
  if (v === 'warning') {
    return 'bg-amber-500 hover:bg-amber-600 shadow-amber-500/25 focus-visible:ring-amber-500';
  }
  return 'bg-[#00a67e] hover:bg-[#008a61] shadow-[#00a67e]/25 focus-visible:ring-[#00a67e]';
});

function getFocusableElements() {
  const root = dialogCardRef.value;
  if (!root) return [];
  return Array.from(
    root.querySelectorAll(
      'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
    )
  ).filter((el) => el.offsetParent !== null);
}

function handleKeydown(event) {
  if (!active.value) return;

  if (event.key === 'Escape') {
    event.preventDefault();
    dialog.cancelActive('escape');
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
      if (document.activeElement === first || !dialogCardRef.value?.contains(document.activeElement)) {
        event.preventDefault();
        last.focus();
      }
    } else if (document.activeElement === last || !dialogCardRef.value?.contains(document.activeElement)) {
      event.preventDefault();
      first.focus();
    }
  }
}

function handleBackdropClick() {
  dialog.cancelActive('backdrop');
}

watch(
  () => active.value?.id,
  async (newId, oldId) => {
    if (newId && !oldId) {
      previouslyFocusedElement = document.activeElement instanceof HTMLElement ? document.activeElement : null;
      document.body.style.overflow = 'hidden';
    }
    if (newId) {
      await nextTick();
      if (active.value?.type === 'prompt' && promptInputRef.value) {
        promptInputRef.value.focus();
      } else if (confirmBtnRef.value) {
        confirmBtnRef.value.focus();
      } else if (dialogCardRef.value) {
        dialogCardRef.value.focus();
      }
    } else if (!newId && oldId) {
      document.body.style.overflow = '';
      if (previouslyFocusedElement && typeof previouslyFocusedElement.focus === 'function') {
        previouslyFocusedElement.focus();
      }
      previouslyFocusedElement = null;
    }
  }
);

onBeforeUnmount(() => {
  document.body.style.overflow = '';
});
</script>
