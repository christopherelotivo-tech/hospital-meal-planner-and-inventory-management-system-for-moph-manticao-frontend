<template>
  <Teleport to="body">
  <div v-if="show" class="fixed inset-0 z-50 bg-[#000000]/40 backdrop-blur-sm flex justify-center items-center overflow-y-auto font-sans p-4" style="isolation: isolate;">
    <div class="bg-white rounded-[1.5rem] w-full max-w-sm shadow-[0_20px_60px_-15px_rgba(0,0,0,0.1)] overflow-hidden border border-gray-100 flex flex-col transform transition-all relative">
      
      <!-- Header -->
      <div class="px-6 pt-8 pb-4 text-center">
        <div class="w-14 h-14 bg-amber-50 rounded-2xl flex items-center justify-center mx-auto mb-4 border border-amber-100">
          <KeyRound :size="24" class="text-amber-500" />
        </div>
        <h3 class="text-xl font-bold text-gray-800 mb-1 font-caprasimo">Reset Password</h3>
        <p class="text-[13px] text-gray-500 font-medium">
          Set a new temporary password for <span class="font-bold text-gray-700">{{ user?.name }}</span>.
        </p>
      </div>

      <!-- Main Content -->
      <div class="px-6 pb-6">
        <form @submit.prevent="handleSubmit" class="space-y-4">
          <div>
            <div class="relative group">
              <div class="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-gray-400 group-focus-within:text-amber-500 transition-colors">
                <Lock :size="16" />
              </div>
              <input
                v-model="password"
                :type="showPassword ? 'text' : 'password'"
                required
                minlength="6"
                class="w-full pl-10 pr-10 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:border-amber-400 focus:bg-white focus:ring-4 focus:ring-amber-500/10 outline-none text-sm transition-all text-gray-800 placeholder-gray-400 font-medium"
                placeholder="New temporary password"
              />
              <button
                type="button"
                @click="showPassword = !showPassword"
                class="absolute inset-y-0 right-0 pr-3.5 flex items-center text-gray-400 hover:text-amber-500 focus:outline-none transition-colors"
              >
                <Eye v-if="!showPassword" :size="16" />
                <EyeOff v-else :size="16" />
              </button>
            </div>
            <p class="text-[10px] text-gray-500 mt-1.5 ml-1">Must be at least 6 characters long.</p>
          </div>

          <transition enter-active-class="transition duration-200 ease-out" enter-from-class="transform -translate-y-1 opacity-0" enter-to-class="transform translate-y-0 opacity-100" leave-active-class="transition duration-150 ease-in" leave-from-class="transform translate-y-0 opacity-100" leave-to-class="transform -translate-y-1 opacity-0">
            <div v-if="errorMessage" class="bg-red-50 text-red-600 px-3 py-2 rounded-lg text-xs font-medium flex items-center gap-2">
              <AlertCircle :size="14" />
              <span>{{ errorMessage }}</span>
            </div>
          </transition>

          <div class="flex space-x-3 pt-2">
            <button
              type="button"
              @click="$emit('close')"
              class="flex-1 px-4 py-2.5 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-xl text-sm font-bold transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              :disabled="loading || !password || password.length < 6"
              class="flex-1 px-4 py-2.5 bg-amber-500 hover:bg-amber-600 disabled:bg-amber-300 disabled:cursor-not-allowed text-white rounded-xl text-sm font-bold transition-colors flex justify-center items-center gap-2 shadow-sm shadow-amber-500/30"
            >
              <Loader2 v-if="loading" :size="16" class="animate-spin" />
              <span>{{ loading ? 'Saving...' : 'Reset Password' }}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  </div>
  </Teleport>
</template>

<script setup>
import { ref, watch } from 'vue';
import { Lock, Eye, EyeOff, KeyRound, AlertCircle, Loader2 } from 'lucide-vue-next';

const props = defineProps({
  show: Boolean,
  user: Object,
  loading: Boolean,
  errorMessage: String
});

const emit = defineEmits(['close', 'confirm']);

const password = ref('');
const showPassword = ref(false);

// Reset password field when modal opens
watch(() => props.show, (newVal) => {
  if (newVal) {
    password.value = '';
    showPassword.value = false;
  }
});

function handleSubmit() {
  if (password.value.length < 6) return;
  emit('confirm', password.value);
}
</script>
