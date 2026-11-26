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
              <div class="bg-blue-50 border border-blue-100 rounded-xl p-4 flex flex-col space-y-3">
                <p class="text-xs font-semibold text-blue-800 flex items-center gap-2">
                  <KeyRound :size="14" />
                  Auto-Generated Secure Password
                </p>
                <div class="flex items-center justify-between bg-white px-4 py-2.5 rounded-lg border border-blue-100 opacity-70">
                  <span class="font-mono text-sm tracking-wider font-bold text-gray-800">••••••••••••</span>
                </div>
                <p class="text-[10px] text-blue-600">A new temporary password will be generated and printed. The user will be signed out of active sessions and asked to set a private password and log in again on their next sign-in.</p>
              </div>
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
                class="flex-1 px-4 py-2.5 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-xl text-sm font-bold transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                :disabled="loading"
                class="flex-1 px-4 py-2.5 bg-amber-500 hover:bg-amber-600 disabled:bg-amber-300 disabled:cursor-not-allowed text-white rounded-xl text-sm font-bold transition-colors flex justify-center items-center gap-2 shadow-sm shadow-amber-500/30 cursor-pointer"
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
import { KeyRound, AlertCircle, Loader2 } from 'lucide-vue-next';

const props = defineProps({
  show: Boolean,
  user: Object,
  loading: Boolean,
  errorMessage: String
});

const emit = defineEmits(['close', 'confirm']);

function generatePassword(length = 12) {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghjkmnpqrstuvwxyz23456789";
  let pass = "";
  for(let i = 0; i < length; i++) {
    pass += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return pass;
}

function handleSubmit() {
  const newPassword = generatePassword();
  emit('confirm', {
    password: newPassword,
    forcePasswordChange: true
  });
}
</script>
