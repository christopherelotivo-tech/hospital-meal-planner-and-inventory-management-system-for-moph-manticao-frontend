<template>
  <div class="min-h-screen bg-[#f8f9fa] font-sans">
    <!-- Mobile Hamburger Menu -->
    <div class="md:hidden print:hidden">
      <!-- Top Bar -->
      <div class="bg-white text-gray-800 p-4 flex items-center justify-between border-b border-gray-200">
        <button @click="mobileMenuOpen = !mobileMenuOpen" class="text-gray-500 hover:text-gray-700">
          <Menu :size="24" />
        </button>
        <slot name="mobile-topbar-title">
          <h1 class="text-lg font-bold">Portal</h1>
        </slot>
        <div class="flex items-center space-x-2">
          <div class="flex items-center space-x-1.5 text-[11px] font-mono font-bold text-slate-700 bg-slate-100 px-2 py-0.5 rounded-md">
            <span class="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
            <span>{{ currentTime }}</span>
          </div>
          <slot name="mobile-topbar-right"></slot>
        </div>
      </div>

      <!-- Slide-out Menu -->
      <transition name="slide">
        <div v-if="mobileMenuOpen" class="fixed inset-0 z-50 bg-black bg-opacity-50" @click="mobileMenuOpen = false">
          <div class="w-64 h-full bg-white shadow-xl flex flex-col" @click.stop>
            <slot name="sidebar-header" :desktopSidebarOpen="true"></slot>
            <div class="flex-1 overflow-y-auto">
              <slot name="sidebar-nav" :desktopSidebarOpen="true" @closeMobile="mobileMenuOpen = false"></slot>
            </div>
            <slot name="sidebar-footer" :desktopSidebarOpen="true"></slot>
          </div>
        </div>
      </transition>
    </div>

    <!-- Desktop Layout -->
    <div class="hidden md:flex h-screen overflow-hidden">
      <!-- Sidebar -->
      <div 
        class="bg-white shadow-[2px_0_8px_-3px_rgba(0,0,0,0.1)] flex flex-col z-10 border-r border-gray-100 transition-all duration-300"
        :class="desktopSidebarOpen ? 'w-64' : 'w-20'"
      >
        <!-- Header -->
        <slot name="sidebar-header" :desktopSidebarOpen="desktopSidebarOpen"></slot>

        <!-- Navigation -->
        <div class="flex-1 overflow-y-auto overflow-x-hidden flex flex-col">
          <slot name="sidebar-nav" :desktopSidebarOpen="desktopSidebarOpen"></slot>
        </div>

        <!-- Footer -->
        <slot name="sidebar-footer" :desktopSidebarOpen="desktopSidebarOpen"></slot>
      </div>

      <!-- Main Content -->
      <div class="flex-1 flex flex-col min-w-0 overflow-hidden">
        <!-- Top Bar -->
        <div class="bg-white border-b border-gray-100 px-8 py-4 flex items-center justify-between shrink-0" :class="topbarBorderClass">
          <div class="flex items-center space-x-4">
            <button @click="desktopSidebarOpen = !desktopSidebarOpen" class="text-gray-400 hover:text-gray-600 focus:outline-none transition-colors p-1 hover:bg-gray-50 rounded-lg">
              <Menu :size="24" />
            </button>
            <div>
              <slot name="topbar-left"></slot>
            </div>
          </div>
          
          <div class="flex items-center space-x-4 lg:space-x-6 relative">
            <!-- Realtime Live Clock & Date Badge -->
            <div class="hidden md:flex items-center space-x-2.5 px-3.5 py-1.5 bg-slate-50 hover:bg-slate-100/80 border border-slate-200/80 rounded-xl transition-all shadow-xs select-none">
              <span class="flex h-2 w-2 relative">
                <span class="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span class="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
              </span>
              <span class="text-xs font-medium text-slate-600">{{ currentShortDate }}</span>
              <span class="text-slate-300">|</span>
              <span class="text-xs font-bold font-mono text-slate-800 tracking-tight">{{ currentTime }}</span>
            </div>

            <slot name="topbar-right"></slot>
          </div>
        </div>

        <!-- Module Content -->
        <div class="flex-1 overflow-y-auto" :class="contentPaddingClass">
          <slot></slot>
        </div>
      </div>
    </div>

    <!-- Mobile Content -->
    <div class="md:hidden overflow-y-auto h-[calc(100vh-64px)] bg-[#f8f9fa]">
      <div :class="mobileContentPaddingClass">
        <slot></slot>
      </div>
    </div>

    <!-- Force Password Change Modal (Global) -->
    <ForcePasswordChangeModal v-if="Boolean(authStore.currentUser?.force_password_change)" />
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue';
import { Menu } from 'lucide-vue-next';
import { useAuthStore } from '@/stores/authStore';
import { useDataStore, getLocalDateStr } from '@/stores/dataStore';
import { useRealtimeClock } from '@/composables/useRealtimeClock';
import ForcePasswordChangeModal from '@/components/ForcePasswordChangeModal.vue';

const authStore = useAuthStore();
const dataStore = useDataStore();
const { currentShortDate, currentTime } = useRealtimeClock();

// Silent role-aware auto-sync on tab focus + every 15s across devices/tabs
const SYNC_INTERVAL_MS = 15000;
const MIN_SYNC_GAP_MS = 2500;
let syncTimer = null;
let isSyncing = false;
let lastSyncAt = 0;

async function syncPortalData() {
  if (!authStore.isAuthenticated || !authStore.currentUser?.role) return;
  if (authStore.currentUser?.force_password_change) return;
  if (typeof document !== 'undefined' && document.visibilityState === 'hidden') return;

  const now = Date.now();
  if (isSyncing || (now - lastSyncAt) < MIN_SYNC_GAP_MS) return;

  isSyncing = true;
  lastSyncAt = now;

  try {
    const role = authStore.currentUser.role;
    const today = getLocalDateStr();
    const tasks = [];

    if (role === 'Admissions Admin') {
      tasks.push(
        dataStore.fetchPatients(),
        dataStore.fetchWards(),
        dataStore.fetchUsers(),
        dataStore.fetchMedicalTerms(),
        dataStore.fetchActivityLogs(),
        dataStore.fetchNotifications('Admissions Admin')
      );
    } else if (role === 'Doctor') {
      tasks.push(
        dataStore.fetchPatients(),
        dataStore.fetchActivityLogs(),
        dataStore.fetchMealAssignments(today),
        dataStore.fetchNotifications('Doctor')
      );
    } else if (role === 'Dietitian') {
      tasks.push(
        dataStore.fetchPatients(),
        dataStore.fetchMealAssignments(dataStore.activeMealDate || today),
        dataStore.fetchDishes(),
        dataStore.fetchIngredients(),
        dataStore.fetchSettings(),
        dataStore.fetchNotifications('Dietitian')
      );
    } else if (role === 'Purchasing Officer') {
      tasks.push(
        dataStore.fetchIngredients(),
        dataStore.fetchDishes(),
        dataStore.fetchMealAssignments(today),
        dataStore.fetchPurchaseHistory(),
        dataStore.fetchStockMovementLogs(),
        dataStore.fetchNotifications('Purchasing Officer')
      );
    } else if (role === 'Kitchen Staff') {
      tasks.push(
        dataStore.fetchPatients(),
        dataStore.fetchDishes(),
        dataStore.fetchMealAssignments(today),
        dataStore.fetchIngredients(),
        dataStore.fetchStockMovementLogs(),
        dataStore.fetchPurchaseHistory(),
        dataStore.fetchNotifications('Kitchen Staff')
      );
    } else if (role === 'Food Server') {
      tasks.push(
        dataStore.fetchPatients(),
        dataStore.fetchMealAssignments(today),
        dataStore.fetchNotifications('Food Server')
      );
    }

    if (tasks.length > 0) {
      await Promise.allSettled(tasks);
    }
  } finally {
    isSyncing = false;
  }
}

function handleVisibilityChange() {
  if (document.visibilityState === 'visible') {
    syncPortalData();
  }
}

function handleWindowFocus() {
  syncPortalData();
}

onMounted(() => {
  lastSyncAt = Date.now();
  document.addEventListener('visibilitychange', handleVisibilityChange);
  window.addEventListener('focus', handleWindowFocus);
  syncTimer = setInterval(syncPortalData, SYNC_INTERVAL_MS);
});

onUnmounted(() => {
  document.removeEventListener('visibilitychange', handleVisibilityChange);
  window.removeEventListener('focus', handleWindowFocus);
  if (syncTimer) {
    clearInterval(syncTimer);
    syncTimer = null;
  }
});

const props = defineProps({
  contentPaddingClass: {
    type: String,
    default: 'p-8 bg-[#f8f9fa]'
  },
  mobileContentPaddingClass: {
    type: String,
    default: 'p-4 pb-20'
  },
  topbarBorderClass: {
    type: String,
    default: ''
  }
});

const mobileMenuOpen = ref(false);
const desktopSidebarOpen = ref(true);

// We need to expose a way to close the mobile menu from the slot if needed
defineExpose({
  closeMobileMenu: () => {
    mobileMenuOpen.value = false;
  }
});
</script>

<style scoped>
.slide-enter-active,
.slide-leave-active {
  transition: transform 0.3s ease;
}

.slide-enter-from {
  transform: translateX(-100%);
}

.slide-leave-to {
  transform: translateX(-100%);
}
</style>
