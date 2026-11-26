<template>
  <div ref="bellContainerRef" class="relative">
    <button
      @click="toggleDropdown"
      class="relative p-2 rounded-full hover:bg-gray-100 transition-colors cursor-pointer"
      :class="dropdownOpen ? 'bg-gray-100' : ''"
      aria-label="Notifications"
    >
      <Bell :size="24" :class="getColorClass()" />
      <span
        v-if="unreadCount > 0"
        class="absolute -top-1 -right-1 w-5 h-5 rounded-full text-white text-xs font-bold flex items-center justify-center"
        :class="getBadgeClass()"
      >
        {{ unreadCount > 9 ? '9+' : unreadCount }}
      </span>
    </button>

    <!-- Dropdown -->
    <transition name="dropdown">
      <div
        v-if="dropdownOpen"
        @click.stop
        class="absolute right-0 mt-2 w-80 bg-white rounded-xl shadow-xl border border-gray-200 z-50 overflow-hidden"
      >
        <div class="px-4 pt-3.5 pb-2.5 border-b border-gray-100">
          <div class="flex items-center justify-between mb-2.5">
            <h3 class="font-bold text-gray-900 text-sm">Notifications</h3>
            <span class="text-xs font-medium text-gray-500">{{ unreadCount }} unread</span>
          </div>

          <!-- All / Unread Toggle Tabs -->
          <div class="grid grid-cols-2 gap-1 p-1 bg-gray-100 rounded-lg" role="tablist" aria-label="Filter notifications">
            <button
              type="button"
              role="tab"
              :aria-selected="activeTab === 'all'"
              @click.stop="activeTab = 'all'"
              class="flex items-center justify-center gap-1.5 py-1.5 px-2.5 rounded-md text-xs font-semibold transition-all cursor-pointer"
              :class="activeTab === 'all' ? getActiveTabClass() : 'text-gray-600 hover:text-gray-900'"
            >
              <span>All</span>
              <span
                class="px-1.5 py-0.5 rounded-full text-[10px] font-bold leading-none"
                :class="activeTab === 'all' ? getActiveTabBadgeClass() : 'bg-gray-200/80 text-gray-600'"
              >
                {{ roleNotifications.length }}
              </span>
            </button>

            <button
              type="button"
              role="tab"
              :aria-selected="activeTab === 'unread'"
              @click.stop="activeTab = 'unread'"
              class="flex items-center justify-center gap-1.5 py-1.5 px-2.5 rounded-md text-xs font-semibold transition-all cursor-pointer"
              :class="activeTab === 'unread' ? getActiveTabClass() : 'text-gray-600 hover:text-gray-900'"
            >
              <span>Unread</span>
              <span
                class="px-1.5 py-0.5 rounded-full text-[10px] font-bold leading-none"
                :class="activeTab === 'unread' ? getActiveTabBadgeClass() : (unreadCount > 0 ? getUnreadPillInactiveClass() : 'bg-gray-200/80 text-gray-600')"
              >
                {{ unreadCount }}
              </span>
            </button>
          </div>
        </div>

        <div class="max-h-96 overflow-y-auto">
          <div v-if="displayedNotifications.length === 0" class="p-8 text-center text-gray-500">
            <Bell :size="40" class="mx-auto mb-2 text-gray-300" />
            <p class="text-sm font-medium text-gray-600">
              {{ activeTab === 'unread' ? 'No unread notifications' : 'No notifications' }}
            </p>
            <p v-if="activeTab === 'unread' && roleNotifications.length > 0" class="text-xs text-gray-400 mt-1">
              You're all caught up. Switch to All to view past alerts.
            </p>
          </div>

          <button
            v-for="notification in displayedNotifications"
            :key="notification.id"
            @click="markAsRead(notification.id)"
            class="w-full p-4 border-b border-gray-100 hover:bg-gray-50 transition-colors text-left cursor-pointer"
            :class="!notification.read ? 'bg-blue-50/70' : ''"
          >
            <div class="flex items-start space-x-3">
              <div class="flex-shrink-0 mt-1.5">
                <div
                  class="w-2 h-2 rounded-full"
                  :class="notification.read ? 'bg-gray-300' : getBadgeClass()"
                ></div>
              </div>
              <div class="flex-1 min-w-0">
                <p class="text-sm text-gray-900 break-words" :class="!notification.read ? 'font-semibold' : ''">
                  {{ notification.message }}
                </p>
                <p class="text-xs text-gray-500 mt-1">
                  {{ formatTime(notification.time) }}
                </p>
              </div>
            </div>
          </button>
        </div>

        <div class="p-3 border-t border-gray-100 bg-gray-50/60">
          <button
            @click="markAllAsRead"
            :disabled="unreadCount === 0"
            class="w-full text-center text-xs font-semibold transition-opacity"
            :class="unreadCount === 0 ? 'text-gray-400 cursor-not-allowed' : `${getTextColorClass()} hover:underline cursor-pointer`"
          >
            Mark all as read
          </button>
        </div>
      </div>
    </transition>
  </div>
</template>

<script>
// Shared per-role poller registry so paired Desktop + Mobile NotificationBell
// mounts never fire duplicate /api/notifications requests.
const POLL_INTERVAL_MS = 30000;
const MIN_FETCH_GAP_MS = 2500;
const rolePollers = new Map();

function triggerRoleFetch(role, dataStore, force = false) {
  const entry = rolePollers.get(role);
  const now = Date.now();
  if (entry) {
    if (entry.inFlight) return;
    if (!force && now - entry.lastFetchAt < MIN_FETCH_GAP_MS) return;
    entry.inFlight = true;
    entry.lastFetchAt = now;
  }

  Promise.resolve(dataStore.fetchNotifications(role)).finally(() => {
    const current = rolePollers.get(role);
    if (current) {
      current.inFlight = false;
    }
  });
}

function subscribeRolePoller(role, dataStore) {
  const existing = rolePollers.get(role);
  if (existing) {
    existing.count += 1;
    return;
  }

  const onVisibilityChange = () => {
    if (document.visibilityState === 'visible') {
      const current = rolePollers.get(role);
      if (current && Date.now() - current.lastFetchAt >= POLL_INTERVAL_MS) {
        triggerRoleFetch(role, dataStore);
      }
    }
  };

  const intervalId = setInterval(() => {
    if (document.visibilityState === 'visible') {
      triggerRoleFetch(role, dataStore);
    }
  }, POLL_INTERVAL_MS);

  rolePollers.set(role, {
    count: 1,
    intervalId,
    onVisibilityChange,
    lastFetchAt: 0,
    inFlight: false
  });

  document.addEventListener('visibilitychange', onVisibilityChange);
  triggerRoleFetch(role, dataStore);
}

function unsubscribeRolePoller(role) {
  const existing = rolePollers.get(role);
  if (!existing) return;
  existing.count -= 1;
  if (existing.count <= 0) {
    clearInterval(existing.intervalId);
    document.removeEventListener('visibilitychange', existing.onVisibilityChange);
    rolePollers.delete(role);
  }
}
</script>

<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue';
import { useDataStore } from '@/stores/dataStore';
import { Bell } from 'lucide-vue-next';

const props = defineProps({
  role: { type: String, required: true },
  color: { type: String, default: 'blue' }
});

const dataStore = useDataStore();
const bellContainerRef = ref(null);
const dropdownOpen = ref(false);
const activeTab = ref('all'); // 'all' | 'unread'

const roleNotifications = computed(() => {
  return dataStore.notifications
    .filter((n) => n.role === props.role)
    .sort((a, b) => new Date(b.time).getTime() - new Date(a.time).getTime());
});

const displayedNotifications = computed(() => {
  if (activeTab.value === 'unread') {
    return roleNotifications.value.filter((n) => !n.read);
  }
  return roleNotifications.value;
});

const unreadCount = computed(() => {
  return dataStore.getUnreadNotificationsCount(props.role);
});

function toggleDropdown() {
  dropdownOpen.value = !dropdownOpen.value;
  if (dropdownOpen.value) {
    triggerRoleFetch(props.role, dataStore, true);
  }
}

function markAsRead(id) {
  dataStore.markNotificationAsRead(id);
}

function markAllAsRead() {
  if (unreadCount.value === 0) return;
  dataStore.markAllNotificationsAsRead(props.role);
}

function formatTime(dateString) {
  const date = new Date(dateString);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffMins = Math.floor(diffMs / 60000);

  if (diffMins < 1) return 'Just now';
  if (diffMins < 60) return `${diffMins}m ago`;

  const diffHours = Math.floor(diffMins / 60);
  if (diffHours < 24) return `${diffHours}h ago`;

  const diffDays = Math.floor(diffHours / 24);
  return `${diffDays}d ago`;
}

function getColorClass() {
  const colors = {
    blue: 'text-blue-600',
    green: 'text-green-600',
    emerald: 'text-emerald-600',
    lime: 'text-lime-600',
    purple: 'text-purple-600',
    orange: 'text-orange-600',
    red: 'text-red-600',
    cyan: 'text-cyan-600'
  };
  return colors[props.color] || 'text-blue-600';
}

function getBadgeClass() {
  const colors = {
    blue: 'bg-blue-600',
    green: 'bg-green-600',
    emerald: 'bg-emerald-600',
    lime: 'bg-lime-600',
    purple: 'bg-purple-600',
    orange: 'bg-orange-600',
    red: 'bg-red-600',
    cyan: 'bg-cyan-600'
  };
  return colors[props.color] || 'bg-blue-600';
}

function getTextColorClass() {
  const colors = {
    blue: 'text-blue-600',
    green: 'text-green-600',
    emerald: 'text-emerald-600',
    lime: 'text-lime-600',
    purple: 'text-purple-600',
    orange: 'text-orange-600',
    red: 'text-red-600',
    cyan: 'text-cyan-600'
  };
  return colors[props.color] || 'text-blue-600';
}

function getActiveTabClass() {
  const colors = {
    blue: 'bg-white text-blue-700 shadow-sm',
    green: 'bg-white text-emerald-700 shadow-sm',
    emerald: 'bg-white text-emerald-700 shadow-sm',
    lime: 'bg-white text-lime-700 shadow-sm',
    purple: 'bg-white text-purple-700 shadow-sm',
    orange: 'bg-white text-orange-700 shadow-sm',
    red: 'bg-white text-red-700 shadow-sm',
    cyan: 'bg-white text-cyan-700 shadow-sm'
  };
  return colors[props.color] || 'bg-white text-blue-700 shadow-sm';
}

function getActiveTabBadgeClass() {
  const colors = {
    blue: 'bg-blue-100 text-blue-700',
    green: 'bg-emerald-100 text-emerald-700',
    emerald: 'bg-emerald-100 text-emerald-700',
    lime: 'bg-lime-100 text-lime-700',
    purple: 'bg-purple-100 text-purple-700',
    orange: 'bg-orange-100 text-orange-700',
    red: 'bg-red-100 text-red-700',
    cyan: 'bg-cyan-100 text-cyan-700'
  };
  return colors[props.color] || 'bg-blue-100 text-blue-700';
}

function getUnreadPillInactiveClass() {
  const colors = {
    blue: 'bg-blue-100/80 text-blue-700',
    green: 'bg-emerald-100/80 text-emerald-700',
    emerald: 'bg-emerald-100/80 text-emerald-700',
    lime: 'bg-lime-100/80 text-lime-700',
    purple: 'bg-purple-100/80 text-purple-700',
    orange: 'bg-orange-100/80 text-orange-700',
    red: 'bg-red-100/80 text-red-700',
    cyan: 'bg-cyan-100/80 text-cyan-700'
  };
  return colors[props.color] || 'bg-blue-100/80 text-blue-700';
}

function handleClickOutside(event) {
  if (bellContainerRef.value && !bellContainerRef.value.contains(event.target)) {
    dropdownOpen.value = false;
  }
}

onMounted(() => {
  document.addEventListener('click', handleClickOutside);
  subscribeRolePoller(props.role, dataStore);
});

onUnmounted(() => {
  document.removeEventListener('click', handleClickOutside);
  unsubscribeRolePoller(props.role);
});
</script>

<style scoped>
.dropdown-enter-active,
.dropdown-leave-active {
  transition: opacity 0.2s ease, transform 0.2s ease;
}

.dropdown-enter-from,
.dropdown-leave-to {
  opacity: 0;
  transform: translateY(-10px);
}
</style>
