<template>
  <div class="fixed inset-0 z-[9999] bg-[#000000]/40 backdrop-blur-xl flex justify-center items-center overflow-y-auto font-sans" style="isolation: isolate;">
    <!-- Animated background glowing orbs -->
    <div class="absolute inset-0 overflow-hidden pointer-events-none">
      <div class="absolute top-1/4 left-1/4 w-96 h-96 bg-emerald-400/20 rounded-full mix-blend-multiply filter blur-3xl opacity-70 animate-blob"></div>
      <div class="absolute top-1/3 right-1/4 w-96 h-96 bg-teal-400/20 rounded-full mix-blend-multiply filter blur-3xl opacity-70 animate-blob animation-delay-2000"></div>
    </div>

    <div class="bg-white/90 backdrop-blur-2xl rounded-[2.5rem] w-full max-w-[480px] shadow-[0_20px_60px_-15px_rgba(0,166,126,0.2)] overflow-hidden border border-white/50 flex flex-col transform transition-all relative mt-10 mb-10 mx-4">
      
      <!-- Premium Top Accent -->
      <div class="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-[#00a67e] via-[#34d399] to-[#00a67e] background-animate"></div>
      
      <!-- Header -->
      <div class="px-10 pt-12 pb-6 text-center relative">
        <div class="w-20 h-20 bg-gradient-to-br from-emerald-100 to-teal-50 rounded-[2rem] flex items-center justify-center mx-auto mb-6 shadow-inner border border-white relative group">
          <div class="absolute inset-0 bg-[#00a67e] rounded-[2rem] opacity-0 group-hover:opacity-10 transition-opacity duration-500"></div>
          <CheckCircle2 v-if="passwordChanged" :size="38" class="text-[#00a67e] drop-shadow-sm" />
          <ShieldCheck v-else :size="36" class="text-[#00a67e] drop-shadow-sm" />
          <div v-if="!passwordChanged" class="absolute -top-1 -right-1 w-4 h-4 bg-red-500 rounded-full border-2 border-white animate-pulse"></div>
        </div>
        <h3 class="text-[28px] font-black text-gray-800 tracking-tight mb-3 leading-tight font-caprasimo">
          {{ passwordChanged ? 'Password Changed!' : 'Secure Your Account' }}
        </h3>
        <p class="text-[15px] text-gray-500 font-medium leading-relaxed max-w-[340px] mx-auto">
          <template v-if="passwordChanged">
            Your password has been changed successfully. For your security, you are being signed out so you can log in with your new password.
          </template>
          <template v-else>
            Welcome! Before you access the hospital system, please set a private password. You will be signed out afterward to log in with your new password.
          </template>
        </p>
      </div>

      <!-- Main Content -->
      <div class="px-10 pb-10">
        <!-- Password Changed Confirmation State -->
        <div v-if="passwordChanged" class="space-y-5">
          <div class="bg-emerald-50 border border-emerald-200 text-emerald-800 px-4 py-3.5 rounded-2xl flex items-start gap-3 text-sm">
            <CheckCircle2 :size="20" class="shrink-0 text-[#00a67e] mt-0.5" />
            <div>
              <p class="font-bold">Your password was updated.</p>
              <p class="text-xs text-emerald-700 mt-1">
                Redirecting to the login page in <span class="font-bold">{{ countdown }}</span> second{{ countdown === 1 ? '' : 's' }}...
              </p>
            </div>
          </div>

          <button
            type="button"
            @click="completeLogoutToLogin"
            class="w-full bg-[#00a67e] hover:bg-[#008a61] text-white py-4 rounded-2xl font-bold text-[15px] shadow-[0_8px_20px_-6px_rgba(0,166,126,0.5)] hover:shadow-[0_12px_25px_-6px_rgba(0,166,126,0.6)] hover:-translate-y-0.5 transition-all duration-300 flex items-center justify-center gap-2 cursor-pointer"
          >
            <LogOut :size="18" />
            <span>Log In with New Password</span>
          </button>
        </div>

        <form v-else @submit.prevent="handleSubmit" class="space-y-6">
          <div class="space-y-4">
            <!-- Password Input -->
            <div class="relative group">
              <div class="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-gray-400 group-focus-within:text-[#00a67e] transition-colors">
                <Lock :size="18" />
              </div>
              <input
                v-model="password"
                :type="showPassword ? 'text' : 'password'"
                required
                minlength="6"
                class="w-full pl-12 pr-12 py-4 bg-white/50 border-2 border-gray-100 rounded-2xl focus:border-[#00a67e] focus:bg-white focus:ring-4 focus:ring-[#00a67e]/10 outline-none text-[15px] transition-all text-gray-800 placeholder-gray-400 font-medium"
                placeholder="New Password"
              />
              <button
                type="button"
                @click="showPassword = !showPassword"
                class="absolute inset-y-0 right-0 pr-4 flex items-center text-gray-400 hover:text-[#00a67e] focus:outline-none transition-colors"
              >
                <Eye v-if="!showPassword" :size="18" />
                <EyeOff v-else :size="18" />
              </button>
            </div>

            <!-- Confirm Password Input -->
            <div class="relative group">
              <div class="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-gray-400 group-focus-within:text-[#00a67e] transition-colors">
                <ShieldCheck :size="18" />
              </div>
              <input
                v-model="confirmPassword"
                :type="showPassword ? 'text' : 'password'"
                required
                class="w-full pl-12 pr-12 py-4 bg-white/50 border-2 border-gray-100 rounded-2xl focus:border-[#00a67e] focus:bg-white focus:ring-4 focus:ring-[#00a67e]/10 outline-none text-[15px] transition-all text-gray-800 placeholder-gray-400 font-medium"
                placeholder="Confirm Password"
                :class="{'border-red-300 bg-red-50 focus:border-red-500 focus:ring-red-100': errorMessage && password !== confirmPassword}"
              />
            </div>
          </div>

          <!-- Error Message -->
          <transition enter-active-class="transition duration-300 ease-out" enter-from-class="transform -translate-y-2 opacity-0" enter-to-class="transform translate-y-0 opacity-100" leave-active-class="transition duration-200 ease-in" leave-from-class="transform translate-y-0 opacity-100" leave-to-class="transform -translate-y-2 opacity-0">
            <div v-if="errorMessage" class="bg-red-50 border border-red-100 text-red-600 px-4 py-3 rounded-xl flex items-center gap-3 text-sm shadow-sm w-full">
              <AlertCircle :size="18" class="shrink-0" />
              <span class="font-bold">{{ errorMessage }}</span>
            </div>
          </transition>

          <!-- Submit Button -->
          <div class="pt-2">
            <button
              type="submit"
              :disabled="loading || !password || !confirmPassword"
              class="w-full bg-[#00a67e] hover:bg-[#008a61] disabled:bg-gray-200 disabled:text-gray-400 disabled:cursor-not-allowed text-white py-4 rounded-2xl font-bold text-[15px] shadow-[0_8px_20px_-6px_rgba(0,166,126,0.5)] hover:shadow-[0_12px_25px_-6px_rgba(0,166,126,0.6)] hover:-translate-y-0.5 transition-all duration-300 flex items-center justify-center gap-2 cursor-pointer"
            >
              <Save v-if="!loading" :size="18" />
              <Loader2 v-else :size="18" class="animate-spin" />
              <span>{{ loading ? 'Updating Password...' : 'Save New Password' }}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onUnmounted } from 'vue';
import { useRouter } from 'vue-router';
import { useAuthStore } from '@/stores/authStore';
import { 
  Lock, 
  Eye, 
  EyeOff, 
  ShieldCheck, 
  CheckCircle2,
  LogOut,
  Save, 
  Loader2,
  AlertCircle
} from 'lucide-vue-next';

const router = useRouter();
const authStore = useAuthStore();
const password = ref('');
const confirmPassword = ref('');
const showPassword = ref(false);
const loading = ref(false);
const errorMessage = ref('');
const passwordChanged = ref(false);
const successNotice = ref('');
const countdown = ref(3);
let redirectTimer = null;

const emit = defineEmits(['password-updated']);

function clearRedirectTimer() {
  if (redirectTimer) {
    clearInterval(redirectTimer);
    redirectTimer = null;
  }
}

function completeLogoutToLogin() {
  clearRedirectTimer();
  const message =
    successNotice.value ||
    'Your password has been changed successfully. Please log in again using your new password.';
  authStore.clearLocalSession({
    preserveRole: true,
    notice: message,
    noticeType: 'success'
  });
  router.replace('/login');
}

async function handleSubmit() {
  errorMessage.value = '';

  if (password.value !== confirmPassword.value) {
    errorMessage.value = 'Passwords do not match.';
    return;
  }

  if (password.value.length < 6) {
    errorMessage.value = 'Password must be at least 6 characters.';
    return;
  }

  loading.value = true;
  try {
    const result = await authStore.updateOwnPassword(password.value);
    if (result.success) {
      successNotice.value =
        result.message ||
        'Your password has been changed successfully. Please log in again using your new password.';
      // Persist notice immediately in case the user reloads during the countdown
      authStore.setAuthNotice(successNotice.value, 'success');
      passwordChanged.value = true;
      countdown.value = 3;
      emit('password-updated');

      clearRedirectTimer();
      redirectTimer = setInterval(() => {
        countdown.value -= 1;
        if (countdown.value <= 0) {
          completeLogoutToLogin();
        }
      }, 1000);
    } else {
      errorMessage.value = result.message || 'Failed to update password.';
    }
  } catch (error) {
    errorMessage.value = 'An unexpected error occurred.';
  } finally {
    loading.value = false;
  }
}

onUnmounted(() => {
  clearRedirectTimer();
});
</script>

<style scoped>
.animate-blob {
  animation: blob 7s infinite;
}
.animation-delay-2000 {
  animation-delay: 2s;
}
@keyframes blob {
  0% { transform: translate(0px, 0px) scale(1); }
  33% { transform: translate(30px, -50px) scale(1.1); }
  66% { transform: translate(-20px, 20px) scale(0.9); }
  100% { transform: translate(0px, 0px) scale(1); }
}
.background-animate {
  background-size: 400%;
  animation: AnimationName 3s ease infinite;
}
@keyframes AnimationName {
  0%, 100% { background-position: 0% 50%; }
  50% { background-position: 100% 50%; }
}
</style>
