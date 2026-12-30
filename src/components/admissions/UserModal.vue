<template>
  <Teleport to="body">
  <transition
    enter-active-class="transition duration-200 ease-out"
    enter-from-class="opacity-0 scale-95"
    enter-to-class="opacity-100 scale-100"
    leave-active-class="transition duration-150 ease-in"
    leave-from-class="opacity-100 scale-100"
    leave-to-class="opacity-0 scale-95"
  >
    <div v-if="show" class="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6">
      <!-- Backdrop -->
      <div class="fixed inset-0 bg-gray-900/40 backdrop-blur-sm" @click="$emit('close')"></div>

      <!-- Modal Content -->
      <div class="bg-white rounded-2xl shadow-xl w-full max-w-2xl max-h-[90vh] flex flex-col relative z-10 overflow-hidden border border-gray-100">
        <!-- Header -->
        <div class="px-6 md:px-8 py-5 border-b border-gray-100 flex items-center justify-between bg-white shrink-0">
          <div class="flex items-center space-x-3">
            <div class="w-10 h-10 rounded-full bg-[#e6f4f1] text-[#00a67e] flex items-center justify-center">
              <UserPlus :size="20" />
            </div>
            <div>
              <h2 class="text-xl font-bold text-gray-800">{{ userToEdit ? 'Edit User Details' : 'Create New User' }}</h2>
              <p class="text-xs text-gray-500 mt-0.5">{{ userToEdit ? 'Update the user information and account settings.' : 'Fill in the details to create a new user account.' }}</p>
            </div>
          </div>
          <button @click="$emit('close')" class="text-gray-400 hover:text-gray-600 transition-colors p-2 rounded-full hover:bg-gray-100">
            <X :size="24" />
          </button>
        </div>
        
        <!-- Scrollable Form Body -->
        <div ref="formBodyRef" class="px-6 md:px-8 py-6 overflow-y-auto flex-1 bg-gray-50/30 custom-scrollbar">
          <!-- Error Message -->
          <div v-if="errorMessage" class="mb-6 p-4 rounded-xl bg-red-50 border border-red-200 flex items-start space-x-3">
            <span class="text-red-600 font-bold shrink-0">Error:</span>
            <span class="text-red-700 text-sm font-medium leading-relaxed">{{ errorMessage }}</span>
          </div>
          <form id="userForm" @submit.prevent="handleSubmit(false)" class="space-y-8">
            
            <!-- Personal Information -->
            <section>
              <h3 class="text-sm font-bold text-gray-800 uppercase tracking-wider mb-4 flex items-center">
                <span class="w-2 h-2 rounded-full bg-blue-500 mr-2"></span>
                Personal Information
              </h3>
              <div class="grid grid-cols-1 md:grid-cols-2 gap-5">

                <!-- Profile Photo Upload -->
                <div class="md:col-span-2 flex items-center gap-5 p-4 bg-white rounded-2xl border border-gray-100 shadow-sm">
                  <!-- Avatar Preview -->
                  <div class="relative shrink-0">
                    <div class="w-20 h-20 rounded-full overflow-hidden border-2 border-dashed border-gray-200 bg-gray-50 flex items-center justify-center">
                      <img v-if="form.photo" :src="form.photo" alt="Profile" class="w-full h-full object-cover" />
                      <div v-else class="w-full h-full flex items-center justify-center bg-gradient-to-br from-[#e6f4f1] to-[#c0ebe0]">
                        <span class="text-2xl font-bold font-dm-serif text-[#00a67e]">{{ form.firstName ? form.firstName.charAt(0).toUpperCase() : (form.name ? form.name.charAt(0).toUpperCase() : '?') }}</span>
                      </div>
                    </div>
                    <label for="photoUpload" class="absolute -bottom-1 -right-1 w-7 h-7 rounded-full bg-[#00a67e] text-white flex items-center justify-center cursor-pointer shadow-md hover:bg-[#008a61] transition-colors" title="Upload photo">
                      <Camera :size="13" />
                    </label>
                  </div>
                  <!-- Upload Controls -->
                  <div class="flex-1 min-w-0">
                    <p class="font-candal text-sm text-gray-800 mb-0.5">Profile Photo</p>
                    <p class="font-dm-mono text-xs text-gray-400 mb-3">JPG, PNG or GIF • max 2 MB</p>
                    <div class="flex items-center gap-2 flex-wrap">
                      <label for="photoUpload" class="cursor-pointer inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-candal text-[#00a67e] bg-[#e6f4f1] hover:bg-[#c8ece3] rounded-lg transition-colors border border-[#b0dfd3]">
                        <Camera :size="13" />
                        {{ form.photo ? 'Change Photo' : 'Upload Photo' }}
                      </label>
                      <button v-if="form.photo" type="button" @click="removePhoto" class="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-candal text-red-500 bg-red-50 hover:bg-red-100 rounded-lg transition-colors border border-red-100">
                        Remove
                      </button>
                    </div>
                    <input id="photoUpload" type="file" accept="image/*" class="hidden" @change="handlePhotoUpload" />
                  </div>
                </div>

                <!-- Separated Name Fields -->
                <div class="md:col-span-2 grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label class="block text-xs font-semibold text-gray-700 mb-1.5">First Name <span class="text-red-500">*</span></label>
                    <input v-model="form.firstName" @input="form.firstName = toTitleCase($event.target.value)" type="text" required class="w-full px-4 py-2.5 border border-gray-300 rounded-xl focus:border-[#00a67e] focus:ring-1 focus:ring-[#00a67e] outline-none transition-all text-sm" placeholder="e.g. Ana" />
                  </div>
                  <div>
                    <label class="block text-xs font-semibold text-gray-700 mb-1.5">Middle Name / Initial <span class="text-xs text-gray-400 font-normal">(Optional)</span></label>
                    <input v-model="form.middleName" @input="form.middleName = toTitleCase($event.target.value)" type="text" class="w-full px-4 py-2.5 border border-gray-300 rounded-xl focus:border-[#00a67e] focus:ring-1 focus:ring-[#00a67e] outline-none transition-all text-sm" placeholder="e.g. Santos or S." />
                  </div>
                  <div>
                    <label class="block text-xs font-semibold text-gray-700 mb-1.5">Last Name <span class="text-red-500">*</span></label>
                    <input v-model="form.lastName" @input="form.lastName = toTitleCase($event.target.value)" type="text" required class="w-full px-4 py-2.5 border border-gray-300 rounded-xl focus:border-[#00a67e] focus:ring-1 focus:ring-[#00a67e] outline-none transition-all text-sm" placeholder="e.g. Lopez" />
                  </div>
                </div>
                <div>
                  <label class="block text-xs font-semibold text-gray-700 mb-1.5">Role <span class="text-red-500">*</span></label>
                  <select
                    v-model="form.role"
                    required
                    :disabled="isRoleLocked"
                    class="w-full px-4 py-2.5 border border-gray-300 rounded-xl focus:border-[#00a67e] focus:ring-1 focus:ring-[#00a67e] outline-none transition-all text-sm"
                    :class="isRoleLocked ? 'bg-gray-100 text-gray-500 cursor-not-allowed' : 'bg-white'"
                  >
                    <option value="">Select Role</option>
                    <option value="Admissions Admin">Admissions Admin</option>
                    <option value="Doctor">Doctor</option>
                    <option value="Dietitian">Dietitian</option>
                    <option value="Purchasing Officer">Purchasing Officer</option>
                    <option value="Kitchen Staff">Kitchen Staff</option>
                    <option value="Food Server">Food Server</option>
                  </select>
                </div>
                <div>
                  <label class="block text-xs font-semibold text-gray-700 mb-1.5">Department</label>
                  <RoleDepartmentSelect
                    v-model="form.department"
                    :role="form.role"
                    :departments="roleDepartments"
                    :loading="departmentsLoading"
                    @toast="emit('toast', $event)"
                  />
                </div>

                <!-- Role Protection / Double-Confirmation Notice -->
                <div v-if="roleLockMessage" class="md:col-span-2 p-3.5 rounded-xl bg-amber-50 border border-amber-200 flex items-start space-x-2.5 text-xs text-amber-900">
                  <span class="font-bold text-amber-700 shrink-0">Role Locked:</span>
                  <span class="font-medium leading-relaxed">{{ roleLockMessage }}</span>
                </div>
                <div v-else-if="isRoleChanged" class="md:col-span-2 p-3.5 rounded-xl bg-amber-50 border border-amber-200 flex items-start space-x-2.5 text-xs text-amber-900">
                  <span class="font-bold text-amber-700 shrink-0">Role Change Requires Double Confirmation:</span>
                  <span class="font-medium leading-relaxed">
                    Changing role from <strong>{{ originalRole }}</strong> to <strong>{{ form.role }}</strong> will prompt for 2-step confirmation and sign out active sessions for this account.
                    <template v-if="originalRole.toLowerCase() === 'doctor'">
                      (0 active patients assigned — no active patient will be orphaned.)
                    </template>
                  </span>
                </div>

                <!-- Tier 1: Hard Block — Exact Duplicate User (Full Name + Role + Department) -->
                <div v-if="liveExactDuplicateWarning" class="md:col-span-2 p-3.5 rounded-xl bg-red-50 border border-red-200 flex items-start space-x-2.5 text-xs text-red-800">
                  <span class="font-bold text-red-600 shrink-0">Duplicate User:</span>
                  <span class="font-medium leading-relaxed">{{ liveExactDuplicateWarning }}</span>
                </div>
                <!-- Tier 2: Soft Warning — Same Full Name (Same Role + Different Department, OR Different Role/Department) -->
                <div v-else-if="liveSameNameMatches.length > 0" class="md:col-span-2 p-3.5 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900 space-y-1.5">
                  <div class="flex items-start space-x-2">
                    <span class="font-bold text-amber-700 shrink-0">
                      {{ hasSameRoleDifferentDeptMatch ? 'Possible Duplicate User (Same Role, Different Department):' : 'Possible Duplicate Name:' }}
                    </span>
                    <span class="font-medium leading-relaxed">
                      {{ hasSameRoleDifferentDeptMatch
                        ? 'An existing user account already has the same full name and role under a different department. You will be asked to confirm before saving.'
                        : `${liveSameNameMatches.length === 1 ? 'An existing user account has' : `${liveSameNameMatches.length} existing user accounts have`} the same full name under a different role or department. You will be asked to confirm before saving.` }}
                    </span>
                  </div>
                  <ul class="pl-4 list-disc space-y-0.5 text-[11px] text-amber-800">
                    <li v-for="m in liveSameNameMatches.slice(0, 3)" :key="m.id">
                      <strong>{{ m.name }}</strong> — Role: {{ m.role }}, Department: {{ m.department }}
                    </li>
                    <li v-if="liveSameNameMatches.length > 3" class="italic">
                      ...and {{ liveSameNameMatches.length - 3 }} more matching account(s)
                    </li>
                  </ul>
                </div>

                <div class="md:col-span-2">
                  <label class="block text-xs font-semibold text-gray-700 mb-1.5">Contact Number</label>
                  <input v-model="form.contactNumber" @input="form.contactNumber = $event.target.value.replace(/[^0-9]/g, '')" type="text" class="w-full px-4 py-2.5 border border-gray-300 rounded-xl focus:border-[#00a67e] focus:ring-1 focus:ring-[#00a67e] outline-none transition-all text-sm" placeholder="09123456789" />
                </div>
              </div>
            </section>

            <!-- Account Credentials -->
            <section>
              <h3 class="text-sm font-bold text-gray-800 uppercase tracking-wider mb-4 flex items-center">
                <span class="w-2 h-2 rounded-full bg-red-500 mr-2"></span>
                Account Credentials
              </h3>
              <div class="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div>
                  <label class="block text-xs font-semibold text-gray-700 mb-1.5">Username <span class="text-red-500">*</span></label>
                  <input v-model="form.username" @input="form.username = form.username.toLowerCase().trim()" type="text" required class="w-full px-4 py-2.5 border border-gray-300 rounded-xl focus:border-[#00a67e] focus:ring-1 focus:ring-[#00a67e] outline-none transition-all text-sm" placeholder="e.g. ana.lopez" />
                </div>
                <div class="md:col-span-2">
                  <label class="block text-xs font-semibold text-gray-700 mb-1.5">Email Address <span class="text-red-500">*</span></label>
                  <input v-model="form.email" type="email" required class="w-full px-4 py-2.5 border border-gray-300 rounded-xl focus:border-[#00a67e] focus:ring-1 focus:ring-[#00a67e] outline-none transition-all text-sm" placeholder="email@moph.gov.ph" />
                </div>
                
                <div v-if="!userToEdit" class="md:col-span-2">
                  <div class="bg-blue-50 border border-blue-100 rounded-xl p-4 flex flex-col space-y-3">
                    <p class="text-xs font-semibold text-blue-800 flex items-center gap-2">
                      <KeyRound :size="14" />
                      Auto-Generated Secure Password
                    </p>
                    <div class="flex items-center justify-between bg-white px-4 py-2.5 rounded-lg border border-blue-100 opacity-70">
                      <span class="font-mono text-sm tracking-wider font-bold text-gray-800">••••••••••••</span>
                    </div>
                    <p class="text-[10px] text-blue-600">A temporary password will be generated so you can print or download the credentials slip. On first login, the user will be prompted to set a private password and sign in again with it.</p>
                  </div>
                </div>

                </div>
            </section>
          </form>
        </div>

        <!-- Footer -->
        <div class="px-6 md:px-8 py-4 border-t border-gray-100 bg-white shrink-0 flex items-center justify-end gap-3">
          <button type="button" @click="$emit('close')" class="px-5 py-2.5 text-sm font-bold text-gray-600 hover:text-gray-800 hover:bg-gray-100 rounded-xl transition-colors">
            Cancel
          </button>
          <button type="submit" form="userForm" :disabled="loading" class="px-6 py-2.5 bg-[#00a67e] hover:bg-[#008a61] text-white text-sm font-bold rounded-xl transition-colors shadow-sm flex items-center space-x-2 disabled:opacity-70 disabled:cursor-not-allowed">
            <span v-if="loading" class="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
            <Save v-else-if="userToEdit" :size="18" />
            <UserPlus v-else :size="18" />
            <span>{{ loading ? 'Saving...' : (userToEdit ? 'Save Changes' : 'Create User') }}</span>
          </button>
        </div>
      </div>
    </div>
  </transition>
</Teleport>
</template>

<script setup>

import { ref, watch, computed, nextTick } from 'vue';
import { useDataStore } from '@/stores/dataStore';
import { useAuthStore } from '@/stores/authStore';
import { useDialog } from '@/composables/useDialog';
import { UserPlus, X, Save, KeyRound, Camera, Printer } from 'lucide-vue-next';
import RoleDepartmentSelect from '@/components/common/RoleDepartmentSelect.vue';

const props = defineProps({
  show: {
    type: Boolean,
    default: false
  },
  userToEdit: {
    type: Object,
    default: null
  }
});

const emit = defineEmits(['close', 'saved', 'toast']);
const dataStore = useDataStore();
const authStore = useAuthStore();
const dialog = useDialog();

const passwordResetSent = ref(false);
const loading = ref(false);
const errorMessage = ref('');
const formBodyRef = ref(null);
const departmentsLoading = ref(false);
const suppressRoleDepartmentReset = ref(false);

function normalizeUserIdentityName(firstName, middleName, lastName, fallbackName = '') {
  const joined = [firstName, middleName, lastName]
    .map((p) => String(p || '').trim())
    .filter(Boolean)
    .join(' ');
  const base = (joined || String(fallbackName || '').trim())
    .replace(/^(dr\.?|mr\.?|mrs\.?|ms\.?)\s+/i, '');
  return base.replace(/\s+/g, ' ').trim().toLowerCase();
}

function normalizeTextValue(val) {
  return String(val || '').replace(/\s+/g, ' ').trim().toLowerCase();
}

const liveExactDuplicateWarning = computed(() => {
  const firstClean = String(form.value.firstName || '').trim();
  const lastClean = String(form.value.lastName || '').trim();
  const targetName = normalizeUserIdentityName(form.value.firstName, form.value.middleName, form.value.lastName);
  const targetRole = normalizeTextValue(form.value.role);
  const targetDept = normalizeTextValue(form.value.department);

  if (!firstClean || !lastClean || !targetName || !targetRole) return '';

  if (props.userToEdit) {
    const origName = normalizeUserIdentityName(
      props.userToEdit.firstName,
      props.userToEdit.middleName,
      props.userToEdit.lastName,
      props.userToEdit.name
    );
    const origRole = normalizeTextValue(props.userToEdit.role);
    const origDept = normalizeTextValue(props.userToEdit.department);
    if (targetName === origName && targetRole === origRole && targetDept === origDept) {
      return '';
    }
  }

  const match = (dataStore.users || []).find((u) => {
    if (!u) return false;
    if (props.userToEdit && String(u.id) === String(props.userToEdit.id)) return false;
    const uName = normalizeUserIdentityName(u.firstName, u.middleName, u.lastName, u.name);
    const uRole = normalizeTextValue(u.role);
    const uDept = normalizeTextValue(u.department);
    return uName === targetName && uRole === targetRole && uDept === targetDept;
  });

  if (!match) return '';

  const displayName = [form.value.firstName, form.value.middleName, form.value.lastName]
    .map((s) => String(s || '').trim())
    .filter(Boolean)
    .join(' ');
  const deptLabel = String(form.value.department || '').trim() || 'None';
  return `A user account for "${displayName}" (Role: ${form.value.role}, Department: ${deptLabel}) already exists. Duplicate user accounts with the same full name, role, and department are not allowed.`;
});

const liveSameNameMatches = computed(() => {
  if (liveExactDuplicateWarning.value) return [];
  const firstClean = String(form.value.firstName || '').trim();
  const lastClean = String(form.value.lastName || '').trim();
  if (!firstClean || !lastClean) return [];

  const targetName = normalizeUserIdentityName(form.value.firstName, form.value.middleName, form.value.lastName);
  const targetRole = normalizeTextValue(form.value.role);
  const targetDept = normalizeTextValue(form.value.department);
  if (!targetName) return [];

  if (props.userToEdit) {
    const origName = normalizeUserIdentityName(
      props.userToEdit.firstName,
      props.userToEdit.middleName,
      props.userToEdit.lastName,
      props.userToEdit.name
    );
    const origRole = normalizeTextValue(props.userToEdit.role);
    const origDept = normalizeTextValue(props.userToEdit.department);
    if (targetName === origName && targetRole === origRole && targetDept === origDept) return [];
  }

  const matches = [];
  for (const u of dataStore.users || []) {
    if (!u) continue;
    if (props.userToEdit && String(u.id) === String(props.userToEdit.id)) continue;
    const uName = normalizeUserIdentityName(u.firstName, u.middleName, u.lastName, u.name);
    if (uName === targetName) {
      const displayName = [u.firstName, u.middleName, u.lastName]
        .map((s) => String(s || '').trim())
        .filter(Boolean)
        .join(' ') || u.name || 'User';
      matches.push({
        id: u.id,
        name: displayName,
        role: u.role || 'N/A',
        department: String(u.department || '').trim() || 'None',
        email: u.email || ''
      });
    }
  }
  return matches;
});

const hasSameRoleDifferentDeptMatch = computed(() => {
  const targetRole = normalizeTextValue(form.value.role);
  if (!targetRole || liveSameNameMatches.value.length === 0) return false;
  return liveSameNameMatches.value.some((m) => normalizeTextValue(m.role) === targetRole);
});

const liveEditingUser = computed(() => {
  if (!props.userToEdit) return null;
  const found = (dataStore.users || []).find((u) => String(u.id) === String(props.userToEdit.id));
  return found || props.userToEdit;
});

const originalRole = computed(() =>
  String(liveEditingUser.value?.role || props.userToEdit?.role || '').trim()
);

const assignedActivePatientsCount = computed(() =>
  dataStore.getActiveAssignedPatientsCountForDoctor(liveEditingUser.value)
);

const admissionsAdminCount = computed(() =>
  (dataStore.users || []).filter(
    (u) => String(u?.role || '').trim().toLowerCase() === 'admissions admin'
  ).length
);

const isDoctorWithActivePatients = computed(() =>
  Boolean(
    props.userToEdit &&
    originalRole.value.toLowerCase() === 'doctor' &&
    assignedActivePatientsCount.value > 0
  )
);

const isLastAdmissionsAdmin = computed(() =>
  Boolean(
    props.userToEdit &&
    originalRole.value.toLowerCase() === 'admissions admin' &&
    admissionsAdminCount.value <= 1
  )
);

const isRoleLocked = computed(() => isDoctorWithActivePatients.value || isLastAdmissionsAdmin.value);

const isRoleChanged = computed(() =>
  Boolean(
    props.userToEdit &&
    form.value.role &&
    originalRole.value &&
    form.value.role.toLowerCase() !== originalRole.value.toLowerCase()
  )
);

const roleLockMessage = computed(() => {
  if (isDoctorWithActivePatients.value) {
    const count = assignedActivePatientsCount.value;
    return `Role change is locked: this Doctor currently has ${count} active assigned patient${count === 1 ? '' : 's'}. Reassign or discharge all assigned patients first so no active patient is orphaned.`;
  }
  if (isLastAdmissionsAdmin.value) {
    return 'Role change is locked: at least one Admissions Admin account must remain in the system. Create or promote another Admissions Admin first.';
  }
  return '';
});

async function confirmRoleChangeTwice(fullName, fromRole, toRole) {
  const step1 = await dialog.confirm({
    title: 'Confirm Role Change (Step 1 of 2)',
    message: `You are about to change the role of "${fullName}" from "${fromRole}" to "${toRole}".`,
    details: [
      { label: 'Staff Account', value: fullName },
      { label: 'Current Role', value: fromRole },
      { label: 'New Role', value: toRole }
    ],
    warningNote: 'Portal access and permissions will update immediately and all active sessions will be signed out.',
    confirmText: 'Continue to Step 2 of 2',
    cancelText: 'Cancel',
    variant: 'warning',
    showConfirmIcon: false
  });
  if (!step1) return false;

  await new Promise((resolve) => setTimeout(resolve, 120));

  const details = [
    { label: 'Staff Account', value: fullName },
    { label: 'Role Change', value: `${fromRole} → ${toRole}` }
  ];
  if (String(fromRole || '').trim().toLowerCase() === 'doctor') {
    details.push({
      label: 'Active Assigned Patients',
      value: '0 (No active patient orphaned)'
    });
  } else if (String(fromRole || '').trim().toLowerCase() === 'admissions admin') {
    const remaining = Math.max(0, admissionsAdminCount.value - 1);
    details.push({
      label: 'Remaining Admissions Admins',
      value: `${remaining} account(s) will remain`
    });
  }

  const step2 = await dialog.confirm({
    title: 'Final Confirmation: Apply Role Change (Step 2 of 2)',
    message: `Please confirm a second time to permanently change "${fullName}" from "${fromRole}" to "${toRole}".`,
    details,
    warningNote: 'This is your second and final confirmation. Click below to permanently apply the role change.',
    confirmText: 'Yes, Confirm Role Change (Final)',
    cancelText: 'Cancel',
    variant: 'danger',
    showConfirmIcon: false
  });

  return Boolean(step2);
}

function formatSameNameUserDetails(matches) {
  const summary = (matches || [])
    .slice(0, 3)
    .map((m) => `${m.name} (Role: ${m.role || 'N/A'}, Department: ${m.department || 'None'})`)
    .join('; ');
  const extra = matches && matches.length > 3 ? ` (+${matches.length - 3} more)` : '';
  return summary + extra;
}

function parseNameParts(fullName) {
  if (!fullName) return { first: '', middle: '', last: '' };
  const clean = fullName.trim().replace(/^(Dr\.|Mr\.|Mrs\.|Ms\.)\s+/i, '');
  const parts = clean.split(/\s+/).filter(Boolean);
  if (parts.length === 1) return { first: parts[0], middle: '', last: '' };
  if (parts.length === 2) return { first: parts[0], middle: '', last: parts[1] };
  return {
    first: parts[0],
    middle: parts.slice(1, -1).join(' '),
    last: parts[parts.length - 1]
  };
}

const form = ref({
  firstName: '',
  middleName: '',
  lastName: '',
  name: '',
  username: '',
  role: '',
  department: '',
  contactNumber: '',
  email: '',
  password: generatePassword(),
  photo: ''
});

const copied = ref(false);
const showResetPassword = ref(false);

function generatePassword(length = 12) {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghjkmnpqrstuvwxyz23456789";
  let pass = "";
  for(let i = 0; i < length; i++) {
    pass += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return pass;
}

function copyPassword() {
  navigator.clipboard.writeText(form.value.password);
  copied.value = true;
  setTimeout(() => copied.value = false, 2000);
}

function printCredentials(data) {
  const html = `<html><head><title>User Credentials</title><style>body{font-family:sans-serif;padding:40px;color:#333;} .card{border:2px dashed #ccc;padding:30px;border-radius:12px;max-width:500px;margin:0 auto;} .row{margin-bottom:12px;font-size:14px;} .label{font-weight:bold;display:inline-block;width:120px;color:#666;} h2{text-align:center;color:#00a67e;margin-top:0;}</style></head><body><div class="card"><h2>iPAWDIMS</h2><p style="text-align:center;font-size:11px;color:#4b5563;margin:-10px 0 18px;">Integrated Patient Admission, Ward, Dietary, and Inventory Management System for MOPH-Manticao</p><p style="text-align:center;font-weight:bold;margin-bottom:30px;">User Account Credentials</p><div class="row"><span class="label">Name:</span> ` + (data.name || 'Not provided') + `</div><div class="row"><span class="label">Role:</span> ` + (data.role || 'Not provided') + `</div><div class="row"><span class="label">Department:</span> ` + (data.department || 'N/A') + `</div><hr style="border:0;border-top:1px solid #eee;margin:20px 0;"/><div class="row"><span class="label">Email:</span> ` + (data.email || 'Not provided') + `</div><div class="row"><span class="label">Username:</span> ` + (data.username || data.email || 'Not provided') + `</div><div class="row"><span class="label">Password:</span> <strong style="font-family:monospace;font-size:16px;background:#f5f5f5;padding:2px 6px;border-radius:4px;">` + data.password + `</strong></div><p style="margin-top:20px;font-size:12px;color:#0f766e;text-align:center;background:#f0fdfa;padding:10px;border-radius:8px;"><strong>First-Time Login Notice:</strong> Upon signing in, you will be prompted to change this temporary password and then log in again using your new private password.</p><p style="margin-top:16px;font-size:11px;color:#888;text-align:center;">Please keep these credentials secure and do not share them with anyone.</p></div></body></html>`;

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

const roleDepartments = computed(() => {
  const role = form.value.role;
  if (!role) return [];
  return dataStore.departmentsByRole?.[role] || [];
});

async function loadDepartmentsForRole(role) {
  if (!role) return;
  departmentsLoading.value = true;
  try {
    await dataStore.fetchDepartments(role);
  } finally {
    departmentsLoading.value = false;
  }
}

function resetForm() {
  suppressRoleDepartmentReset.value = true;
  passwordResetSent.value = false;
  errorMessage.value = '';
  form.value = {
    firstName: '',
    middleName: '',
    lastName: '',
    name: '',
    username: '',
    role: '',
    department: '',
    contactNumber: '',
    email: '',
    password: generatePassword(),
    photo: ''
  };
  nextTick(() => {
    suppressRoleDepartmentReset.value = false;
  });
}

function populateFormFromUser(user) {
  suppressRoleDepartmentReset.value = true;
  passwordResetSent.value = false;
  errorMessage.value = '';
  const parsed = parseNameParts(user.name);
  const fName = user.firstName || parsed.first;
  const mName = user.middleName || parsed.middle;
  const lName = user.lastName || parsed.last;
  form.value = {
    firstName: fName,
    middleName: mName,
    lastName: lName,
    name: user.name || [fName, mName, lName].filter(Boolean).join(' '),
    username: user.username || '',
    role: user.role || '',
    department: user.department || '',
    contactNumber: user.contactNumber || '',
    email: user.email || '',
    password: '',
    photo: user.photo || ''
  };
  if (user.role) {
    loadDepartmentsForRole(user.role);
  }
  nextTick(() => {
    suppressRoleDepartmentReset.value = false;
  });
}

watch(
  () => form.value.role,
  (newRole, oldRole) => {
    if (newRole === oldRole) return;
    if (!suppressRoleDepartmentReset.value) {
      form.value.department = '';
    }
    if (newRole) {
      loadDepartmentsForRole(newRole);
    }
  }
);

watch(
  [() => props.show, () => props.userToEdit],
  ([isShowing, user]) => {
    if (!isShowing) return;
    if (user) {
      populateFormFromUser(user);
      dataStore.fetchUsers();
      if (!dataStore.patientsLoaded) {
        dataStore.fetchPatients();
      }
    } else {
      resetForm();
    }
  },
  { immediate: true }
);

watch(
  [() => form.value.firstName, () => form.value.middleName, () => form.value.lastName, () => form.value.role, () => form.value.department, () => form.value.username, () => form.value.email],
  () => {
    if (errorMessage.value) errorMessage.value = '';
  }
);

async function handleSubmit(confirmDuplicateName = false, confirmRoleChange = false) {
  let isConfirmedSameName = confirmDuplicateName === true;
  let isConfirmedRoleChange = confirmRoleChange === true;
  const fullName = [form.value.firstName, form.value.middleName, form.value.lastName].filter(Boolean).join(' ');
  form.value.name = fullName;

  if (!form.value.firstName || !form.value.lastName || !form.value.role || !form.value.email || !form.value.username) return;

  errorMessage.value = '';

  // Guard: Blocked role change (Doctor with active patients or last Admissions Admin)
  if (isRoleChanged.value && isRoleLocked.value) {
    errorMessage.value = roleLockMessage.value;
    formBodyRef.value?.scrollTo({ top: 0, behavior: 'smooth' });
    emit('toast', {
      title: 'Role Change Blocked',
      message: roleLockMessage.value,
      variant: 'warning'
    });
    return;
  }

  // Tier 1: Hard Block — Exact Duplicate User (Full Name + Role + Department)
  if (liveExactDuplicateWarning.value) {
    errorMessage.value = liveExactDuplicateWarning.value;
    formBodyRef.value?.scrollTo({ top: 0, behavior: 'smooth' });
    emit('toast', {
      title: 'Duplicate User Detected',
      message: liveExactDuplicateWarning.value,
      variant: 'error'
    });
    return;
  }

  // Tier 2: Soft Warning + Confirm — Same Full Name (Different Role or Department)
  if (!isConfirmedSameName && liveSameNameMatches.value.length > 0) {
    const confirmed = await dialog.confirm({
      title: 'Possible Duplicate User Name',
      message: `A user account with the same full name already exists under a different role or department: ${formatSameNameUserDetails(liveSameNameMatches.value)}.`,
      description: 'Please confirm that this is a different staff member or an intentional secondary role account before saving.',
      confirmText: props.userToEdit ? 'Yes, Save Changes' : 'Yes, Create Account',
      cancelText: 'Cancel & Review',
      variant: 'warning',
      showConfirmIcon: true
    });
    if (!confirmed) return;
    isConfirmedSameName = true;
  }

  // Double Confirmation when changing any user's role
  if (isRoleChanged.value && !isConfirmedRoleChange) {
    const confirmedTwice = await confirmRoleChangeTwice(fullName, originalRole.value, form.value.role);
    if (!confirmedTwice) return;
    isConfirmedRoleChange = true;
  }

  loading.value = true;

  const userData = {
    firstName: form.value.firstName,
    middleName: form.value.middleName,
    lastName: form.value.lastName,
    name: fullName,
    username: form.value.username,
    role: form.value.role,
    department: form.value.department,
    contactNumber: form.value.contactNumber,
    email: form.value.email,
    photo: form.value.photo,
    confirmDuplicateName: isConfirmedSameName,
    confirmRoleChange: isConfirmedRoleChange
  };

  if (!props.userToEdit) {
    userData.password = form.value.password;
    userData.forcePasswordChange = true;
  }

  try {
    if (props.userToEdit) {
      const selfRoleChanged = Boolean(
        isRoleChanged.value &&
        authStore.currentUser &&
        String(authStore.currentUser.id) === String(props.userToEdit.id)
      );
      await dataStore.updateUser(props.userToEdit.id, userData);
      emit('saved', {
        ...props.userToEdit,
        ...userData,
        _isNew: false,
        _roleChanged: isRoleChanged.value,
        _oldRole: originalRole.value,
        _selfRoleChanged: selfRoleChanged
      });
      
    } else {
      const newUser = await dataStore.addUser(userData);
      emit('saved', {
        ...newUser,
        _isNew: true,
        _credentials: {
          name: userData.name,
          role: userData.role,
          department: userData.department,
          email: userData.email,
          username: userData.username,
          password: userData.password
        }
      });
      resetForm();
    }
    emit('close');
  } catch (e) {
    // Handle backend Tier-2 soft confirmation (HTTP 409)
    if (e?.response?.status === 409 && e?.response?.data?.requires_confirmation && !isConfirmedSameName) {
      loading.value = false;
      const matches = Array.isArray(e.response.data.matching_users) ? e.response.data.matching_users : [];
      const confirmMsg = matches.length > 0
        ? `A user account with the same full name already exists: ${formatSameNameUserDetails(matches)}.`
        : (e.response.data.message || 'A user account with the same full name already exists.');
      const confirmed = await dialog.confirm({
        title: 'Possible Duplicate User Name',
        message: confirmMsg,
        description: 'Please confirm that this is a different staff member or an intentional secondary role account before saving.',
        confirmText: props.userToEdit ? 'Yes, Save Changes' : 'Yes, Create Account',
        cancelText: 'Cancel & Review',
        variant: 'warning',
        showConfirmIcon: true
      });
      if (confirmed) {
        await handleSubmit(true, isConfirmedRoleChange);
      }
      return;
    }

    // Handle backend role-change double confirmation (HTTP 409)
    if (e?.response?.status === 409 && e?.response?.data?.requires_role_change_confirmation && !isConfirmedRoleChange) {
      loading.value = false;
      const confirmedTwice = await confirmRoleChangeTwice(fullName, originalRole.value, form.value.role);
      if (confirmedTwice) {
        await handleSubmit(isConfirmedSameName, true);
      }
      return;
    }

    const errCode = e?.response?.data?.code;
    if (errCode === 'doctor_has_active_patients' || errCode === 'last_admin_restricted') {
      dataStore.fetchUsers();
    }

    const isDuplicateUser = Boolean(e?.response?.data?.duplicate_user_id) ||
      (e?.response?.data?.errors && Array.isArray(e.response.data.errors.duplicate) && e.response.data.errors.duplicate.length > 0);
    if (e.response && e.response.status === 422 && e.response.data?.errors) {
      errorMessage.value = Array.from(new Set(Object.values(e.response.data.errors).flat().filter(Boolean))).join(' ');
    } else {
      errorMessage.value = e.response?.data?.message || 'Failed to save user. Please check your connection.';
    }
    formBodyRef.value?.scrollTo({ top: 0, behavior: 'smooth' });
    emit('toast', {
      title: errCode === 'doctor_has_active_patients' || errCode === 'last_admin_restricted'
        ? 'Role Change Blocked'
        : (isDuplicateUser
          ? 'Duplicate User Detected'
          : (props.userToEdit ? 'User Account Update Failed' : 'User Account Creation Failed')),
      message: errorMessage.value || 'Unable to save the user account. Please review the details and try again.',
      variant: errCode === 'doctor_has_active_patients' || errCode === 'last_admin_restricted' ? 'warning' : 'error'
    });
  } finally {
    loading.value = false;
  }
}

function resetPassword() {
  passwordResetSent.value = true;
  setTimeout(() => {
    passwordResetSent.value = false;
  }, 3000);
}

function handlePhotoUpload(event) {
  const file = event.target.files[0];
  if (!file) return;
  
  const reader = new FileReader();
  reader.onload = (e) => {
    const img = new Image();
    img.onload = () => {
      // Resize to max 256x256
      const canvas = document.createElement('canvas');
      const MAX_WIDTH = 256;
      const MAX_HEIGHT = 256;
      let width = img.width;
      let height = img.height;

      if (width > height) {
        if (width > MAX_WIDTH) {
          height *= MAX_WIDTH / width;
          width = MAX_WIDTH;
        }
      } else {
        if (height > MAX_HEIGHT) {
          width *= MAX_HEIGHT / height;
          height = MAX_HEIGHT;
        }
      }
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d');
      ctx.drawImage(img, 0, 0, width, height);
      
      // Compress to 80% quality WebP or JPEG
      form.value.photo = canvas.toDataURL('image/jpeg', 0.8);
    };
    img.src = e.target.result;
  };
  reader.readAsDataURL(file);
  event.target.value = '';
}

function removePhoto() {
  form.value.photo = '';
}

function toTitleCase(str) {
  if (!str) return '';
  return str.split(' ').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');
}
</script>

<style scoped>
.custom-scrollbar::-webkit-scrollbar {
  width: 6px;
}
.custom-scrollbar::-webkit-scrollbar-track {
  background: transparent;
}
.custom-scrollbar::-webkit-scrollbar-thumb {
  background-color: #e5e7eb;
  border-radius: 10px;
}
</style>

