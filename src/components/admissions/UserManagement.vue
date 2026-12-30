<template>
  <div class="space-y-6 max-w-full overflow-hidden pb-8">
    <div class="bg-white rounded-2xl p-6 md:p-8 shadow-sm border border-gray-100 flex flex-col min-h-[calc(100vh-200px)]">
      
      <!-- Header -->
      <div class="flex flex-col md:flex-row md:items-center justify-between mb-6 gap-4">
        <h2 class="text-xl font-bold text-gray-800">User Account Management</h2>
        <button @click="openCreateModal" class="bg-[#00a67e] hover:bg-[#008a61] text-white px-5 py-2.5 rounded-xl text-sm font-bold transition-colors shadow-sm flex items-center justify-center space-x-2 shrink-0">
          <Plus :size="18" />
          <span>Create New User</span>
        </button>
      </div>

      <!-- Action Success Notice -->
      <div
        v-if="actionNotice"
        class="mb-6 bg-emerald-50 border border-emerald-200 text-emerald-800 px-4 py-3 rounded-xl flex items-start justify-between gap-3 text-sm"
      >
        <div class="flex items-start gap-2.5">
          <CheckCircle2 :size="18" class="shrink-0 text-[#00a67e] mt-0.5" />
          <span class="font-medium">{{ actionNotice }}</span>
        </div>
        <button @click="actionNotice = ''" class="text-emerald-600 hover:text-emerald-800 shrink-0" aria-label="Dismiss notification">
          <X :size="16" />
        </button>
      </div>

      <!-- Search and Role Filter Toolbar -->
      <div class="bg-gray-50/70 border border-gray-100 rounded-xl p-4 mb-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <!-- Left: Search and Role Filter -->
        <div class="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 flex-1 max-w-2xl">
          <!-- Search input -->
          <div class="relative flex-1">
            <div class="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <Search :size="16" class="text-gray-400" />
            </div>
            <input 
              v-model="searchQuery" 
              @input="searchQuery = toTitleCase($event.target.value)"
              type="text" 
              placeholder="Search user by name, username, or email..." 
              class="w-full pl-9 pr-4 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-[#00a67e] focus:ring-1 focus:ring-[#00a67e] transition-colors bg-white shadow-sm"
            />
          </div>

          <!-- Role Filter Dropdown -->
          <div class="relative min-w-[210px]">
            <div class="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <Filter :size="15" class="text-gray-400" />
            </div>
            <select 
              v-model="selectedRoleFilter" 
              class="w-full pl-9 pr-8 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-[#00a67e] focus:ring-1 focus:ring-[#00a67e] transition-colors bg-white text-gray-700 font-semibold cursor-pointer shadow-sm"
            >
              <option value="ALL">All Roles</option>
              <option value="Admissions Admin">Admissions Admin</option>
              <option value="Doctor">Doctor</option>
              <option value="Dietitian">Dietitian</option>
              <option value="Purchasing Officer">Purchasing Officer</option>
              <option value="Kitchen Staff">Kitchen Staff</option>
              <option value="Food Server">Food Server</option>
            </select>
          </div>
        </div>

        <!-- Right: Filter Status and Count -->
        <div class="flex items-center space-x-3 text-xs text-gray-500 self-end md:self-center shrink-0">
          <span>Showing <strong class="text-gray-800">{{ filteredUsers.length }}</strong> user{{ filteredUsers.length !== 1 ? 's' : '' }}</span>
          <span class="inline-flex items-center text-xs font-medium text-gray-600">
            <span class="w-2 h-2 rounded-full bg-emerald-500 mr-1.5 shrink-0"></span>
            Sorted: Date Modified (Desc)
          </span>
        </div>
      </div>

      <!-- User List -->
      <div class="space-y-4 flex-1">
        <div 
          v-for="user in filteredUsers" 
          :key="user.id"
          @click="editUser(user)"
          class="border border-gray-100 rounded-xl p-5 hover:bg-gray-50 transition-colors cursor-pointer flex flex-col md:flex-row md:items-center justify-between shadow-sm"
        >
          <!-- User Info -->
          <div class="flex items-center space-x-5">
            <div v-if="user.photo" class="w-12 h-12 rounded-full shrink-0 overflow-hidden border border-gray-100">
              <img :src="user.photo" alt="Profile" class="w-full h-full object-cover" />
            </div>
            <div 
              v-else
              class="w-12 h-12 rounded-full flex items-center justify-center text-sm font-bold shrink-0"
              :class="getAvatarColor(user.name)"
            >
              {{ getInitials(user.name) }}
            </div>
            <div>
              <div class="flex items-center gap-x-2.5 flex-wrap gap-y-1">
                <h3 class="text-[15px] font-bold text-gray-900">{{ user.name }}</h3>
                <span class="inline-flex items-center text-xs font-semibold text-gray-700">
                  <span class="w-2 h-2 rounded-full mr-1.5 shrink-0" :class="getRoleDotClass(user.role)"></span>
                  {{ user.role }}
                </span>
                <span
                  v-if="String(user.role || '').trim().toLowerCase() === 'doctor'"
                  :title="getDoctorActivePatientCount(user) > 0 ? 'Protected: Reassign or discharge all active patients before deleting or changing role' : 'No active patients assigned'"
                  class="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-semibold border"
                  :class="getDoctorActivePatientCount(user) > 0
                    ? 'bg-amber-50 text-amber-800 border-amber-200'
                    : 'bg-gray-50 text-gray-600 border-gray-200'"
                >
                  {{ getDoctorActivePatientCount(user) }} Active Patient{{ getDoctorActivePatientCount(user) === 1 ? '' : 's' }}
                </span>
                <span
                  v-else-if="isLastAdmissionsAdmin(user)"
                  title="At least one Admissions Admin account must remain in the system"
                  class="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200"
                >
                  Last Admin (Protected)
                </span>
                <span
                  v-if="getHistoricalDependencyBadge(user)"
                  title="Protected: Account is linked to financial or clinical audit records and cannot be deleted"
                  class="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-semibold bg-indigo-50 text-indigo-700 border border-indigo-200"
                >
                  {{ getHistoricalDependencyBadge(user) }}
                </span>
              </div>
              <p class="text-[13px] text-gray-500 mt-1 flex items-center gap-x-2 flex-wrap">
                <span v-if="user.username" class="text-gray-500 font-medium">@{{ user.username }}</span>
                <span v-if="user.username && user.email" class="text-gray-300">•</span>
                <span>{{ user.email }}</span>
                <span v-if="user.department">• Dept: {{ user.department }}</span>
                <span v-if="user.updatedAt || user.createdAt" class="text-xs text-slate-400">• Modified: {{ formatModifiedDate(user.updatedAt || user.createdAt) }}</span>
              </p>
            </div>
          </div>
          
          <!-- Actions -->
          <div class="mt-4 md:mt-0 flex items-center space-x-3 md:space-x-4 justify-end border-t md:border-t-0 border-gray-100 pt-3 md:pt-0 shrink-0">
            <button @click.stop="editUser(user)" class="text-[#00a67e] hover:text-[#008a61] p-1.5 rounded-lg hover:bg-[#e6f4f1] transition-colors" title="Edit User">
              <Edit2 :size="18" />
            </button>
            <button @click.stop="resetPassword(user)" class="text-[13px] font-medium text-gray-500 hover:text-gray-800 transition-colors">
              Reset Password
            </button>
            <button
              @click.stop="handleDelete(user)"
              :disabled="isCurrentUser(user)"
              :class="getDeleteButtonClass(user)"
              :title="getDeleteBlockInfo(user)?.message || 'Delete User'"
            >
              <Trash2 :size="18" />
            </button>
          </div>
        </div>

        <div v-if="filteredUsers.length === 0" class="p-12 text-center border border-gray-100 rounded-xl bg-gray-50/50">
          <p class="text-gray-500">No users found matching the selected role or search filter.</p>
        </div>
      </div>
    </div>

    <!-- User Modal -->
    <UserModal 
      :show="showModal"
      :userToEdit="selectedUser"
      @close="closeModal"
      @saved="handleSaved"
      @toast="showToast"
    />
    
    <!-- Reset Password Modal -->
    <ResetPasswordModal
      :show="showResetModal"
      :user="resetUserTarget"
      :loading="resettingPassword"
      :errorMessage="resetPasswordError"
      @close="closeResetModal"
      @confirm="handleResetPassword"
    />

    <!-- Delete Confirm Modal -->
    <ConfirmDialog
      :show="showDeleteConfirm"
      title="Delete User Account?"
      :message="`Are you sure you want to delete the account of ${userToDelete?.name || 'this user'}?`"
      confirmText="Delete Account"
      cancelText="Cancel"
      loadingText="Deleting..."
      variant="danger"
      maxWidth="max-w-md"
      :showClose="true"
      :showConfirmIcon="true"
      :loading="isDeletingUser"
      @cancel="closeDeleteConfirm"
      @confirm="handleConfirmDelete"
    >
      <template #details>
        <div class="space-y-3 text-left">
          <p class="text-xs text-gray-500 leading-relaxed text-center">
            This action will remove the staff account from User Account Management and revoke the user's access to the system. This action cannot be undone through this interface.
          </p>

          <!-- Dynamic Staff Account Details -->
          <div v-if="userToDelete" class="rounded-xl bg-gray-50 border border-gray-200/80 p-3.5 space-y-2 text-xs">
            <div class="flex items-center justify-between gap-3">
              <span class="font-semibold text-gray-500 shrink-0">Full Name</span>
              <span class="font-bold text-gray-800 text-right truncate">{{ userToDelete.name || 'N/A' }}</span>
            </div>
            <div class="flex items-center justify-between gap-3 border-t border-gray-200/60 pt-2">
              <span class="font-semibold text-gray-500 shrink-0">Username</span>
              <span class="font-semibold text-gray-700 font-mono text-right truncate">{{ userToDelete.username ? '@' + userToDelete.username : (userToDelete.email || 'N/A') }}</span>
            </div>
            <div class="flex items-center justify-between gap-3 border-t border-gray-200/60 pt-2">
              <span class="font-semibold text-gray-500 shrink-0">Role</span>
              <span class="inline-flex items-center text-xs font-semibold text-gray-700">
                <span class="w-2 h-2 rounded-full mr-1.5 shrink-0" :class="getRoleDotClass(userToDelete.role)"></span>
                {{ userToDelete.role || 'N/A' }}
              </span>
            </div>
            <div class="flex items-center justify-between gap-3 border-t border-gray-200/60 pt-2">
              <span class="font-semibold text-gray-500 shrink-0">Department</span>
              <span class="font-semibold text-gray-700 text-right truncate">{{ userToDelete.department || 'Not Assigned' }}</span>
            </div>
          </div>

          <!-- Inline Error Feedback on Failed Deletion -->
          <div v-if="deleteError" class="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-medium leading-relaxed">
            {{ deleteError }}
          </div>
        </div>
      </template>
    </ConfirmDialog>

    <!-- Credentials Slip Choice Modal (Print or Download PDF) -->
    <CredentialsSlipModal
      :show="showCredentialsSlip"
      :mode="credentialsSlipMode"
      :credentials="credentialsSlipData"
      @close="closeCredentialsSlip"
      @toast="showToast"
    />

    <!-- Reusable Toast Notification (Department & User Management feedback) -->
    <ToastNotification
      :show="toastState.show"
      :toast-key="toastState.key"
      :title="toastState.title"
      :message="toastState.message"
      :variant="toastState.variant"
      :duration="5000"
      @close="closeToast"
    />
  </div>
</template>

<script setup>

import { ref, computed, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import { useDataStore } from '@/stores/dataStore';
import { useAuthStore } from '@/stores/authStore';

import { Plus, Edit2, Trash2, Search, Filter, CheckCircle2, X } from 'lucide-vue-next';
import UserModal from './UserModal.vue';
import CredentialsSlipModal from './CredentialsSlipModal.vue';
import ResetPasswordModal from '@/components/ResetPasswordModal.vue';
import ConfirmDialog from '@/components/ConfirmDialog.vue';
import ToastNotification from '@/components/common/ToastNotification.vue';

const router = useRouter();
const dataStore = useDataStore();
const authStore = useAuthStore();
const actionNotice = ref('');

const toastState = ref({
  key: 0,
  show: false,
  title: '',
  message: '',
  variant: 'success'
});

function showToast({ title, message, variant = 'success' }) {
  toastState.value = {
    key: toastState.value.key + 1,
    show: true,
    title,
    message,
    variant
  };
}

function closeToast() {
  toastState.value.show = false;
}

function isCurrentUser(user) {
  return Boolean(authStore.currentUser && user && String(authStore.currentUser.id) === String(user.id));
}

const admissionsAdminCount = computed(() =>
  (dataStore.users || []).filter(
    (u) => String(u?.role || '').trim().toLowerCase() === 'admissions admin'
  ).length
);

function getDoctorActivePatientCount(user) {
  return dataStore.getActiveAssignedPatientsCountForDoctor(user);
}

function getHistoricalDependencyBadge(user) {
  const deps = user?.historicalDependencies;
  if (!deps || !deps.total) return '';
  if ((deps.purchase_history || 0) > 0 && (deps.calorie_target_audits || 0) === 0 && (deps.patient_update_requests || 0) === 0) {
    return `${deps.purchase_history} Purchase Receipt${deps.purchase_history === 1 ? '' : 's'}`;
  }
  if ((deps.calorie_target_audits || 0) > 0 && (deps.purchase_history || 0) === 0 && (deps.patient_update_requests || 0) === 0) {
    return `${deps.calorie_target_audits} Calorie Audit${deps.calorie_target_audits === 1 ? '' : 's'}`;
  }
  return `${deps.total} Linked Record${deps.total === 1 ? '' : 's'}`;
}

function isDoctorWithActivePatients(user) {
  return (
    String(user?.role || '').trim().toLowerCase() === 'doctor' &&
    getDoctorActivePatientCount(user) > 0
  );
}

function isLastAdmissionsAdmin(user) {
  return (
    String(user?.role || '').trim().toLowerCase() === 'admissions admin' &&
    admissionsAdminCount.value <= 1
  );
}

function getDeleteBlockInfo(user) {
  if (!user) return null;
  if (isCurrentUser(user)) {
    return {
      title: 'Account Deletion Restricted',
      message: 'You cannot delete your own active account while currently logged in.'
    };
  }
  if (isLastAdmissionsAdmin(user)) {
    return {
      title: 'Last Admin Protected',
      message: 'Cannot delete this account: at least one Admissions Admin account must remain in the system.'
    };
  }
  if (isDoctorWithActivePatients(user)) {
    const count = getDoctorActivePatientCount(user);
    return {
      title: 'Doctor Deletion Blocked',
      message: `Cannot delete Doctor ${user.name}: ${count} active patient${count === 1 ? ' is' : 's are'} currently assigned. Reassign or discharge all assigned patients first (0 active patients required).`
    };
  }
  return null;
}

function getDeleteButtonClass(user) {
  if (isCurrentUser(user)) {
    return 'text-gray-300 p-1.5 rounded-lg cursor-not-allowed';
  }
  if (isDoctorWithActivePatients(user) || isLastAdmissionsAdmin(user)) {
    return 'text-gray-300 hover:text-amber-600 p-1.5 rounded-lg hover:bg-amber-50 transition-colors cursor-not-allowed';
  }
  return 'text-red-400 hover:text-red-600 p-1.5 rounded-lg hover:bg-red-50 transition-colors';
}

const selectedRoleFilter = ref('ALL');
const searchQuery = ref('');

onMounted(async () => {
  await Promise.all([
    dataStore.fetchUsers(),
    dataStore.fetchPatients()
  ]);
});

const filteredUsers = computed(() => {
  let list = [...(dataStore.users || [])];

  // 1. Role Filter
  if (selectedRoleFilter.value && selectedRoleFilter.value !== 'ALL') {
    list = list.filter(u => u.role === selectedRoleFilter.value);
  }

  // 2. Search Query Filter
  if (searchQuery.value && searchQuery.value.trim() !== '') {
    const q = searchQuery.value.toLowerCase().trim();
    list = list.filter(u => 
      (u.name && u.name.toLowerCase().includes(q)) ||
      (u.firstName && u.firstName.toLowerCase().includes(q)) ||
      (u.lastName && u.lastName.toLowerCase().includes(q)) ||
      (u.middleName && u.middleName.toLowerCase().includes(q)) ||
      (u.username && u.username.toLowerCase().includes(q)) ||
      (u.email && u.email.toLowerCase().includes(q)) ||
      (u.role && u.role.toLowerCase().includes(q))
    );
  }

  // 3. Organized Sorting: Date Modified Descending (newest / most recently updated first)
  list.sort((a, b) => {
    const timeA = a.updatedAt ? new Date(a.updatedAt).getTime() : (a.createdAt ? new Date(a.createdAt).getTime() : 0);
    const timeB = b.updatedAt ? new Date(b.updatedAt).getTime() : (b.createdAt ? new Date(b.createdAt).getTime() : 0);
    if (timeB !== timeA) {
      return timeB - timeA;
    }
    return (a.name || '').localeCompare(b.name || '');
  });

  return list;
});

function formatModifiedDate(dateStr) {
  if (!dateStr) return 'N/A';
  const str = String(dateStr).includes(' ') && !String(dateStr).includes('T') ? String(dateStr).replace(' ', 'T') : dateStr;
  const d = new Date(str);
  if (isNaN(d.getTime())) return 'Recently';
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) + ' ' + d.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true });
}

function getRoleDotClass(role) {
  switch (role) {
    case 'Admissions Admin':
      return 'bg-emerald-500';
    case 'Doctor':
      return 'bg-blue-500';
    case 'Dietitian':
      return 'bg-purple-500';
    case 'Purchasing Officer':
      return 'bg-indigo-500';
    case 'Kitchen Staff':
      return 'bg-rose-500';
    case 'Food Server':
      return 'bg-amber-500';
    default:
      return 'bg-slate-400';
  }
}

const showModal = ref(false);
const selectedUser = ref(null);

function getInitials(name) {
  if (!name) return 'U';
  // Remove titles like Dr.
  const cleanName = name.replace(/^(Dr\.|Mr\.|Mrs\.|Ms\.)\s+/i, '');
  const parts = cleanName.split(' ').filter(Boolean);
  if (parts.length === 0) return 'U';
  if (parts.length === 1) return parts[0].substring(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

const colorPairs = [
'bg-[#ccfbf1] text-[#0f766e]', // teal
'bg-[#dcfce7] text-[#15803d]', // green
'bg-[#e0f2fe] text-[#0369a1]', // sky
'bg-[#ffedd5] text-[#c2410c]', // orange
'bg-[#f3e8ff] text-[#7e22ce]', // purple
'bg-[#fee2e2] text-[#b91c1c]', // red
'bg-[#fef9c3] text-[#a16207]' // yellow
];

function getAvatarColor(name) {
  if (!name) return colorPairs[0];
  let sum = 0;
  for (let i = 0; i < name.length; i++) {
    sum += name.charCodeAt(i);
  }
  return colorPairs[sum % colorPairs.length];
}

function openCreateModal() {
  selectedUser.value = null;
  showModal.value = true;
}

function editUser(user) {
  selectedUser.value = user;
  showModal.value = true;
}

function closeModal() {
  showModal.value = false;
  selectedUser.value = null;
}

const showCredentialsSlip = ref(false);
const credentialsSlipMode = ref('create');
const credentialsSlipData = ref(null);
const pendingSelfResetLogout = ref(false);

async function closeCredentialsSlip() {
  showCredentialsSlip.value = false;
  credentialsSlipData.value = null;

  if (pendingSelfResetLogout.value) {
    pendingSelfResetLogout.value = false;
    await authStore.logout({
      preserveRole: true,
      notice: 'Your password has been reset. Please log in again using your new temporary password.',
      noticeType: 'info'
    });
    router.replace('/login');
  }
}

async function handleSaved(savedUser) {
  const displayName = savedUser?.name || 'Staff member';
  if (savedUser?._selfRoleChanged) {
    closeModal();
    await authStore.logout({
      preserveRole: false,
      notice: `Your account role has been changed to ${savedUser.role}. Please log in again through the ${savedUser.role} portal.`,
      noticeType: 'info'
    });
    router.replace('/login');
    return;
  }

  if (savedUser?._isNew) {
    actionNotice.value = `Account created for ${displayName}. On their first login, they will be prompted to set a private password and sign in again with it.`;
    showToast({
      title: 'User Account Created Successfully',
      message: `The account for ${displayName} has been successfully created.`,
      variant: 'success'
    });
    if (savedUser._credentials) {
      credentialsSlipMode.value = 'create';
      credentialsSlipData.value = savedUser._credentials;
      showCredentialsSlip.value = true;
    }
  } else if (savedUser?._roleChanged) {
    showToast({
      title: 'User Role Changed Successfully',
      message: `${displayName}'s role has been changed from ${savedUser._oldRole} to ${savedUser.role}. Active sessions were signed out.`,
      variant: 'success'
    });
  } else {
    showToast({
      title: 'User Account Updated Successfully',
      message: `The account for ${displayName} has been successfully updated.`,
      variant: 'success'
    });
  }
  closeModal();
  await dataStore.fetchUsers();
}

function handleDelete(user) {
  if (isDeletingUser.value) return;

  const blockInfo = getDeleteBlockInfo(user);
  if (blockInfo) {
    showToast({
      title: blockInfo.title,
      message: blockInfo.message,
      variant: 'warning'
    });
    return;
  }

  deleteError.value = '';
  userToDelete.value = user;
  showDeleteConfirm.value = true;
}

const showDeleteConfirm = ref(false);
const userToDelete = ref(null);
const isDeletingUser = ref(false);
const deleteError = ref('');

function closeDeleteConfirm() {
  if (isDeletingUser.value) return;
  showDeleteConfirm.value = false;
  userToDelete.value = null;
  deleteError.value = '';
}

async function handleConfirmDelete() {
  if (isDeletingUser.value || !userToDelete.value) return;

  const targetUser = userToDelete.value;

  // Defensive frontend self-deletion check (backend also enforces independently)
  if (isCurrentUser(targetUser)) {
    showDeleteConfirm.value = false;
    userToDelete.value = null;
    deleteError.value = '';
    showToast({
      title: 'Account Deletion Restricted',
      message: 'You cannot delete your own active account while currently logged in.',
      variant: 'warning'
    });
    return;
  }

  isDeletingUser.value = true;
  deleteError.value = '';

  try {
    const result = await dataStore.deleteUser(targetUser.id);
    const deletedFullName = result?.deleted_user?.name || targetUser.name || 'the staff user';

    showDeleteConfirm.value = false;
    userToDelete.value = null;
    deleteError.value = '';

    showToast({
      title: 'User Account Deleted Successfully',
      message: `The account of ${deletedFullName} has been successfully deleted. System access has been revoked.`,
      variant: 'success'
    });
  } catch (err) {
    console.error('Failed to delete user account:', err);
    const errCode = err?.response?.data?.code;
    const errMessage = err?.response?.data?.message || '';

    if (errCode === 'self_deletion_restricted' || errMessage.toLowerCase().includes('own active account') || errMessage.toLowerCase().includes('own currently logged-in')) {
      showDeleteConfirm.value = false;
      userToDelete.value = null;
      deleteError.value = '';
      showToast({
        title: 'Account Deletion Restricted',
        message: 'You cannot delete your own active account while currently logged in.',
        variant: 'warning'
      });
    } else if (errCode === 'doctor_has_active_patients') {
      deleteError.value = errMessage || 'Cannot delete this Doctor while active patients are assigned.';
      dataStore.fetchUsers();
      showToast({
        title: 'Doctor Deletion Blocked',
        message: deleteError.value,
        variant: 'warning'
      });
    } else if (errCode === 'last_admin_restricted') {
      deleteError.value = errMessage || 'Cannot delete: at least one Admissions Admin must remain in the system.';
      dataStore.fetchUsers();
      showToast({
        title: 'Last Admin Protected',
        message: deleteError.value,
        variant: 'warning'
      });
    } else if (errCode === 'has_dependencies') {
      deleteError.value = errMessage || 'Cannot delete this account because it is linked to historical hospital records.';
      dataStore.fetchUsers();
      showToast({
        title: 'Deletion Blocked — Historical Records Protected',
        message: deleteError.value,
        variant: 'warning'
      });
    } else {
      // Keep confirmation dialog open so Admissions Admin sees the reason and can safely retry or cancel
      deleteError.value = errMessage || 'Unable to delete the user account. Please try again.';
      showToast({
        title: 'User Account Deletion Failed',
        message: deleteError.value,
        variant: 'error'
      });
    }
  } finally {
    isDeletingUser.value = false;
  }
}

function printCredentials(user, password) {
  const html = `<html><head><title>User Credentials</title><style>body{font-family:sans-serif;padding:40px;color:#333;} .card{border:2px dashed #ccc;padding:30px;border-radius:12px;max-width:500px;margin:0 auto;} .row{margin-bottom:12px;font-size:14px;} .label{font-weight:bold;display:inline-block;width:120px;color:#666;} h2{text-align:center;color:#00a67e;margin-top:0;}</style></head><body><div class="card"><h2>iPAWDIMS</h2><p style="text-align:center;font-size:11px;color:#4b5563;margin:-10px 0 18px;">Integrated Patient Admission, Ward, Dietary, and Inventory Management System for MOPH-Manticao</p><p style="text-align:center;font-weight:bold;margin-bottom:30px;">New Temporary Password</p><div class="row"><span class="label">Name:</span> ` + (user.name || 'Not provided') + `</div><div class="row"><span class="label">Role:</span> ` + (user.role || 'Not provided') + `</div><div class="row"><span class="label">Department:</span> ` + (user.department || 'N/A') + `</div><hr style="border:0;border-top:1px solid #eee;margin:20px 0;"/><div class="row"><span class="label">Email:</span> ` + (user.email || 'Not provided') + `</div><div class="row"><span class="label">Username:</span> ` + (user.username || user.email || 'Not provided') + `</div><div class="row"><span class="label">Password:</span> <strong style="font-family:monospace;font-size:16px;background:#f5f5f5;padding:2px 6px;border-radius:4px;">` + password + `</strong></div><p style="margin-top:20px;font-size:12px;color:#0f766e;text-align:center;background:#f0fdfa;padding:10px;border-radius:8px;"><strong>Password Reset Notice:</strong> On your next login, you will be prompted to set a private password and then log in again using your new password.</p><p style="margin-top:16px;font-size:11px;color:#888;text-align:center;">Please keep these credentials secure and do not share them with anyone.</p></div></body></html>`;

  const iframe = document.createElement('iframe');
  iframe.style.position = 'fixed';
  iframe.style.right = '0';
  iframe.style.bottom = '0';
  iframe.style.width = '0';
  iframe.style.height = '0';
  iframe.style.border = '0';
  document.body.appendChild(iframe);
  iframe.contentDocument.write(html);
  iframe.contentDocument.close();
  iframe.contentWindow.focus();
  setTimeout(() => {
    iframe.contentWindow.print();
    setTimeout(() => {
      if (document.body.contains(iframe)) {
        document.body.removeChild(iframe);
      }
    }, 2000);
  }, 100);
}

// Reset Password Flow
const showResetModal = ref(false);
const resetUserTarget = ref(null);
const resettingPassword = ref(false);
const resetPasswordError = ref('');

function resetPassword(user) {
  resetUserTarget.value = user;
  resetPasswordError.value = '';
  showResetModal.value = true;
}

function closeResetModal() {
  showResetModal.value = false;
  resetUserTarget.value = null;
}

async function handleResetPassword(payload) {
  if (!resetUserTarget.value) return;
  
  const targetUser = resetUserTarget.value;
  const resettingSelf = isCurrentUser(targetUser);
  const newPassword = typeof payload === 'object' ? payload.password : payload;
  const forcePasswordChange = typeof payload === 'object' && payload.forcePasswordChange !== undefined
    ? payload.forcePasswordChange 
    : true;

  resettingPassword.value = true;
  resetPasswordError.value = '';
  
  try {
    await dataStore.updateUser(targetUser.id, { 
      password: newPassword,
      forcePasswordChange: forcePasswordChange
    });
    closeResetModal();

    credentialsSlipMode.value = 'reset';
    credentialsSlipData.value = {
      name: targetUser.name,
      role: targetUser.role,
      department: targetUser.department,
      email: targetUser.email,
      username: targetUser.username,
      password: newPassword
    };
    pendingSelfResetLogout.value = resettingSelf;
    showCredentialsSlip.value = true;

    if (!resettingSelf) {
      actionNotice.value = `Password reset for ${targetUser.name}. Their active sessions have been signed out and they will be prompted to set a new private password and log in again.`;
    }
    showToast({
      title: 'Password Reset Successfully',
      message: `The password for ${targetUser.name} has been successfully reset.`,
      variant: 'success'
    });
  } catch (e) {
    resetPasswordError.value = e.response?.data?.message || 'Failed to update password. Please try again.';
    showToast({
      title: 'Password Reset Failed',
      message: 'Unable to reset the password. Please try again.',
      variant: 'error'
    });
  } finally {
    resettingPassword.value = false;
  }
}

function toTitleCase(str) {
  if (!str) return '';
  return str.split(' ').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');
}
</script>
