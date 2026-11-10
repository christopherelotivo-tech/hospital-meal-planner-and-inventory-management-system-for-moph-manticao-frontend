<template>
  <BasePortalLayout ref="layoutRef" contentPaddingClass="p-6">
    <!-- Sidebar Header -->
    <template #sidebar-header="{ desktopSidebarOpen }">
      <div class="p-6 flex items-center space-x-3 whitespace-nowrap overflow-hidden transition-all duration-300" style="background: linear-gradient(135deg, #5a8f1c 0%, #a8d534 100%); box-shadow: inset 0 1px 0 rgba(255,255,255,0.32), inset 0 -1px 0 rgba(0,0,0,0.07), 0 4px 16px rgba(100,160,30,0.3); border-bottom: 1px solid rgba(255,255,255,0.22);">
        <img src="@/assets/hospital-seal.png" alt="Seal" class="w-10 h-10 object-contain shrink-0 transition-all duration-300" :class="{'mx-auto': !desktopSidebarOpen}" style="filter: drop-shadow(0 1px 3px rgba(0,0,0,0.2));" />
        <div class="transition-opacity duration-300" :class="{'opacity-0 w-0 hidden': !desktopSidebarOpen}">
          <h2 class="font-candal text-white text-sm leading-tight" style="text-shadow: 0 1px 3px rgba(0,0,0,0.25);">MOPH - Manticao</h2>
          <p class="font-dm-mono text-xs" style="color: rgba(255,255,255,0.85);">Dietitian Portal</p>
        </div>
      </div>
    </template>

    <!-- Sidebar Navigation -->
    <template #sidebar-nav="{ desktopSidebarOpen, closeMobile }">
      <nav class="flex-1 px-3 py-6 space-y-1.5">
        <button
          v-for="item in menuItems"
          :key="item.id"
          @click="selectModule(item.id); closeMobile && closeMobile()"
          class="w-full flex items-center px-4 py-2.5 rounded-lg transition-all duration-200 text-sm font-medium whitespace-normal text-left cursor-pointer"
          :class="[
            currentModule === item.id ? 'bg-[#5a8f1c] text-white shadow-sm shadow-lime-900/20' : 'text-gray-600 hover:bg-lime-50 hover:text-[#5a8f1c]',
            desktopSidebarOpen ? 'space-x-3' : 'justify-center'
          ]"
          :title="!desktopSidebarOpen ? item.label : ''"
        >
          <component :is="item.icon" :size="18" class="shrink-0" />
          <span v-if="desktopSidebarOpen" class="font-bold text-[13px] text-left flex-1 whitespace-normal leading-tight tracking-wide">{{ item.label }}</span>
        </button>
      </nav>
    </template>

    <!-- Sidebar Footer -->
    <template #sidebar-footer="{ desktopSidebarOpen }">
      <div class="p-4 border-t border-gray-200">
        <button
          @click="handleLogout"
          class="w-full flex items-center rounded-lg text-red-600 hover:bg-red-50 transition-colors font-medium text-sm py-3"
          :class="desktopSidebarOpen ? 'space-x-3 px-4' : 'justify-center'"
          :title="!desktopSidebarOpen ? 'Logout' : ''"
        >
          <LogOut :size="18" />
          <span v-if="desktopSidebarOpen">Logout</span>
        </button>
      </div>
    </template>

    <!-- Top Bar Left -->
    <template #topbar-left>
      <h1 class="font-caprasimo text-xl text-gray-800 leading-tight">{{ getCurrentModuleTitle() }}</h1>
      <p class="font-dm-sans text-xs text-gray-500">{{ getCurrentModuleDescription() }}</p>
    </template>

    <!-- Mobile Topbar Title -->
    <template #mobile-topbar-title>
      <h1 class="font-caprasimo text-lg font-bold">{{ getCurrentModuleTitle() }}</h1>
    </template>

    <!-- Top Bar Right -->
    <template #topbar-right>
      <NotificationBell role="Dietitian" color="lime" class="hidden md:block" />
      <div class="relative profile-dropdown-container hidden md:block">
        <button @click="profileMenuOpen = !profileMenuOpen" class="flex items-center space-x-4 focus:outline-none hover:bg-gray-50 p-1.5 rounded-lg transition-colors">
          <div class="text-right hidden sm:block">
            <p class="font-dm-serif text-sm font-bold text-gray-800 leading-tight">{{ authStore.currentUser?.name || 'Dietitian Officer' }}</p>
            <p class="font-dm-mono text-xs text-gray-500">Dietitian</p>
          </div>
          <div class="flex items-center space-x-2">
            <div class="w-10 h-10 rounded-full bg-lime-100 text-[#5a8f1c] flex items-center justify-center border-2 border-white shadow-sm overflow-hidden flex-shrink-0 font-bold" :class="{ 'ring-2 ring-[#5a8f1c]': profileMenuOpen }">
              <img v-if="authStore.currentUser?.photo" :src="authStore.currentUser.photo" alt="Avatar" class="w-full h-full object-cover" />
              <span v-else>{{ getInitials(authStore.currentUser?.name) }}</span>
            </div>
            <ChevronDown :size="16" class="text-gray-400 transition-transform duration-200" :class="{'rotate-180': profileMenuOpen}" />
          </div>
        </button>

        <transition
          enter-active-class="transition ease-out duration-100"
          enter-from-class="transform opacity-0 scale-95"
          enter-to-class="transform opacity-100 scale-100"
          leave-active-class="transition ease-in duration-75"
          leave-from-class="transform opacity-100 scale-100"
          leave-to-class="transform opacity-0 scale-95"
        >
          <div v-if="profileMenuOpen" class="absolute right-0 mt-2 w-72 bg-white rounded-xl shadow-[0_10px_40px_-10px_rgba(0,0,0,0.15)] border border-gray-100 z-50 overflow-hidden">
            <div class="px-5 py-4 border-b border-gray-50 flex items-center space-x-3">
              <div class="w-12 h-12 rounded-full bg-lime-50 text-[#5a8f1c] flex items-center justify-center font-bold text-xl flex-shrink-0 overflow-hidden">
                <img v-if="authStore.currentUser?.photo" :src="authStore.currentUser.photo" alt="Avatar" class="w-full h-full object-cover" />
                <span v-else>{{ getInitials(authStore.currentUser?.name) }}</span>
              </div>
              <div class="overflow-hidden">
                <p class="text-base font-bold text-gray-800 truncate">{{ authStore.currentUser?.name || 'Dietitian Officer' }}</p>
                <p class="text-sm text-gray-500 truncate">{{ authStore.currentUser?.email || 'dietitian@moph.gov.ph' }}</p>
              </div>
            </div>
            <div class="p-2">
              <button @click="showProfileModal = true; profileMenuOpen = false" class="w-full text-left px-3 py-2.5 text-sm text-gray-700 hover:bg-gray-50 rounded-lg flex items-center space-x-2 transition-colors font-medium mb-1">
                  <User :size="18" />
                  <span>My Profile</span>
                </button>
                <button @click="handleLogout" class="w-full text-left px-3 py-2.5 text-sm text-red-600 hover:bg-red-50 rounded-lg flex items-center space-x-2 transition-colors font-medium">
                <LogOut :size="18" />
                <span>Logout</span>
              </button>
            </div>
          </div>
        </transition>
      </div>
    </template>

    <!-- Mobile Topbar Right -->
    <template #mobile-topbar-right>
      <NotificationBell role="Dietitian" color="lime" />
    </template>

    <!-- Main Content -->
    <div v-if="componentError" class="p-8 bg-red-50 border border-red-200 rounded-2xl text-center max-w-xl mx-auto my-12 shadow-sm">
      <div class="w-12 h-12 rounded-full bg-red-100 text-red-600 flex items-center justify-center mx-auto mb-3 font-bold text-xl">!</div>
      <h3 class="text-lg font-bold text-red-800 mb-1">Notice</h3>
      <p class="text-sm text-red-600 mb-4">A temporary error occurred while rendering this section.</p>
      <button 
        @click="componentError = null; currentModule = 'dashboard'" 
        class="px-5 py-2.5 bg-[#5a8f1c] hover:bg-[#4d7c0f] text-white rounded-xl text-sm font-semibold transition-colors shadow-sm"
      >
        Return to Dashboard
      </button>
    </div>
    <component 
      v-else
      :is="getCurrentModuleComponent()" 
      @navigate="selectModule" 
      @navigate-with-patient="handleNavigateWithPatient" 
      :highlight-patient-id="highlightPatientId"
      :initial-tab="currentModule === 'review' ? 'review' : (currentModule === 'production' ? 'production' : 'assignment')" 
    />
    <!-- My Profile Modal -->
    <MyProfileModal :show="showProfileModal" @close="showProfileModal = false" />

  </BasePortalLayout>
</template>

<script setup>
import { ref, onMounted, onUnmounted, nextTick, onErrorCaptured } from 'vue';
import { useRouter } from 'vue-router';
import { useAuthStore } from '@/stores/authStore';
import { useDataStore } from '@/stores/dataStore';
import { User, LayoutDashboard, Users, ClipboardList, CalendarDays, CalendarCheck, ChefHat, History, LogOut, ChevronDown, UtensilsCrossed, FileSignature, Sparkles, ClipboardCheck } from 'lucide-vue-next';
import MyProfileModal from '@/components/MyProfileModal.vue';
import BasePortalLayout from '@/components/layout/BasePortalLayout.vue';
import NotificationBell from '@/components/NotificationBell.vue';
import DietitianDashboard from '@/components/dietitian/DietitianDashboard.vue';
import PatientProfiles from '@/components/dietitian/PatientProfiles.vue';
import PrescriptionsView from '@/components/dietitian/PrescriptionsView.vue';
import MealAssignmentProduction from '@/components/dietitian/MealAssignmentProduction.vue';
import MealCalendar from '@/components/dietitian/MealCalendar.vue';
import DishMenu from '@/components/dietitian/DishMenu.vue';
import MealServiceHistory from '@/components/dietitian/MealServiceHistory.vue';
import DietaryReportsView from '@/components/dietitian/DietaryReportsView.vue';
import FoodExchangeHub from '@/components/dietitian/FoodExchangeHub.vue';

const router = useRouter();
const authStore = useAuthStore();
const dataStore = useDataStore();
const layoutRef = ref(null);

const currentModule = ref('dashboard');
const profileMenuOpen = ref(false);
const showProfileModal = ref(false);
const highlightPatientId = ref(null);
const componentError = ref(null);

onErrorCaptured((err, instance, info) => {
  console.error('[DietitianPortal] Captured component error:', err, info);
  componentError.value = err;
  return false; // prevent error propagation to avoid total portal crash
});

function getInitials(name) {
  if (!name) return 'DN';
  return name.split(' ').map((n) => n[0]).join('').substring(0, 2).toUpperCase();
}

function closeDropdown(e) {
  const target = e.target;
  if (!target.closest('.profile-dropdown-container')) {
    profileMenuOpen.value = false;
  }
}

onMounted(async () => {
  document.addEventListener('click', closeDropdown);
  await Promise.all([
    dataStore.fetchPatients(),
    dataStore.fetchDishes(),
    dataStore.fetchMealAssignments(),
    dataStore.fetchIngredients(),
    dataStore.fetchIngredientMappings(),
    dataStore.fetchSettings()
  ]);
  await dataStore.fetchMenuCalendar();
}); // menuCalendar loaded after dishes
onUnmounted(() => { document.removeEventListener('click', closeDropdown); });

const menuItems = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'patients', label: 'Patient Profiles', icon: Users },
  { id: 'prescriptions', label: 'Diet Prescriptions', icon: ClipboardList },
  { id: 'calendar', label: 'Meal Calendar', icon: CalendarCheck },
  { id: 'dish-menu', label: 'Dish Menu', icon: ChefHat },
  { id: 'exchange-hub', label: 'Food Exchange AI', icon: Sparkles },
  { id: 'meals', label: 'Meal Assignment & Production', icon: UtensilsCrossed },
  { id: 'history', label: 'Service History', icon: History },
  { id: 'reports', label: 'Official Reports', icon: FileSignature }
];

function selectModule(moduleId) {
  componentError.value = null;
  highlightPatientId.value = null;
  currentModule.value = moduleId === 'review' ? 'meals' : moduleId;
  if (layoutRef.value) {
    layoutRef.value.closeMobileMenu();
  }
}

function handleNavigateWithPatient({ module, patientId }) {
  componentError.value = null;
  currentModule.value = module;
  highlightPatientId.value = patientId;
  if (layoutRef.value) {
    layoutRef.value.closeMobileMenu();
  }
}

function getCurrentModuleTitle() {
  const titles = {
    dashboard: 'Dietitian Dashboard',
    patients: 'Patient Profiles',
    prescriptions: 'Diet Prescriptions',
    'exchange-hub': 'Food Exchange & AI Hub',
    meals: 'Meal Assignment & Production',
    production: 'Meal Assignment & Production',
    review: 'Meal Review & Clinical Audit',
    calendar: 'Meal Calendar',
    'dish-menu': 'Dish Menu',
    history: 'Meal Service History',
    'reports': 'Official Reports'
  };
  return titles[currentModule.value] || 'Dashboard';
}

function getCurrentModuleDescription() {
  const descriptions = {
    dashboard: 'Overview and quick actions',
    patients: 'Clinical patient directory and dietary indicators',
    prescriptions: 'View active diet orders from doctors',
    'exchange-hub': 'Calculate macronutrients and generate meal plans with AI',
    meals: 'Individual patient meal plans and daily bulk production for kitchen dispatch',
    production: 'Individual patient meal plans and daily bulk production for kitchen dispatch',
    review: 'Double-check all assigned patient meals for errors, allergen conflicts, and completeness',
    calendar: 'Monthly overview of patient meal schedules',
    'dish-menu': 'Manage hospital meal options and nutritional information',
    history: 'Complete audit trail of served meals',
    'reports': 'Official Provincial Capitol & DOH Report Templates'
  };
  return descriptions[currentModule.value] || '';
}

const moduleComponents = {
  dashboard: DietitianDashboard,
  patients: PatientProfiles,
  prescriptions: PrescriptionsView,
  'exchange-hub': FoodExchangeHub,
  meals: MealAssignmentProduction,
  production: MealAssignmentProduction,
  review: MealAssignmentProduction,
  calendar: MealCalendar,
  'dish-menu': DishMenu,
  history: MealServiceHistory,
  'reports': DietaryReportsView
};

function getCurrentModuleComponent() {
  return moduleComponents[currentModule.value] || DietitianDashboard;
}

function handleLogout() {
  authStore.logout();
  router.push('/');
}
</script>
