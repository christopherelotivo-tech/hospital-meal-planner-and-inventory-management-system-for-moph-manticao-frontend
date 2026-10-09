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
        <div class="px-6 md:px-8 py-6 overflow-y-auto flex-1 bg-gray-50/30 custom-scrollbar">
          <!-- Error Message -->
          <div v-if="errorMessage" class="mb-6 p-4 rounded-xl bg-red-50 border border-red-100 flex items-start space-x-3">
            <span class="text-red-500 font-bold">Error:</span>
            <span class="text-red-700 text-sm font-medium">{{ errorMessage }}</span>
          </div>
          <form id="userForm" @submit.prevent="handleSubmit" class="space-y-8">
            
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
                        <span class="text-2xl font-bold font-dm-serif text-[#00a67e]">{{ form.name ? form.name.charAt(0).toUpperCase() : '?' }}</span>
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

                <div class="md:col-span-2">
                  <label class="block text-xs font-semibold text-gray-700 mb-1.5">Full Name <span class="text-red-500">*</span></label>
                  <input v-model="form.name" @input="form.name = toTitleCase($event.target.value)" type="text" required class="w-full px-4 py-2.5 border border-gray-300 rounded-xl focus:border-[#00a67e] focus:ring-1 focus:ring-[#00a67e] outline-none transition-all text-sm" placeholder="e.g. Dr. Ana Lopez" />
                </div>
                <div>
                  <label class="block text-xs font-semibold text-gray-700 mb-1.5">Role <span class="text-red-500">*</span></label>
                  <select v-model="form.role" required class="w-full px-4 py-2.5 border border-gray-300 rounded-xl focus:border-[#00a67e] focus:ring-1 focus:ring-[#00a67e] outline-none transition-all text-sm bg-white">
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
                  <input v-model="form.department" @input="form.department = toTitleCase($event.target.value)" type="text" class="w-full px-4 py-2.5 border border-gray-300 rounded-xl focus:border-[#00a67e] focus:ring-1 focus:ring-[#00a67e] outline-none transition-all text-sm" placeholder="e.g. Dietary" />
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
                    <p class="text-[10px] text-blue-600">A secure password will be generated. The credentials will automatically print after you click 'Create User'.</p>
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

import { ref, watch, computed } from 'vue';
import { useDataStore } from '@/stores/dataStore';
import { UserPlus, X, Save, KeyRound, Camera, Printer } from 'lucide-vue-next';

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

const emit = defineEmits(['close', 'saved']);
const dataStore = useDataStore();

const passwordResetSent = ref(false);
const loading = ref(false);
const errorMessage = ref('');

const form = ref({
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
  const printWindow = window.open('', '', 'height=600,width=800');
  if (!printWindow) {
    alert("Popup blocked! Please allow popups to print credentials.");
    return;
  }
  printWindow.document.write('<html><head><title>User Credentials</title>');
  printWindow.document.write('<style>body{font-family:sans-serif;padding:40px;color:#333;} .card{border:2px dashed #ccc;padding:30px;border-radius:12px;max-width:500px;margin:0 auto;} .row{margin-bottom:12px;font-size:14px;} .label{font-weight:bold;display:inline-block;width:120px;color:#666;} h2{text-align:center;color:#00a67e;margin-top:0;}</style>');
  printWindow.document.write('</head><body>');
  printWindow.document.write('<div class="card">');
  printWindow.document.write('<h2>Hospital Meal Planner</h2>');
  printWindow.document.write('<p style="text-align:center;font-weight:bold;margin-bottom:30px;">User Account Credentials</p>');
  printWindow.document.write('<div class="row"><span class="label">Name:</span> ' + (data.name || 'Not provided') + '</div>');
  printWindow.document.write('<div class="row"><span class="label">Role:</span> ' + (data.role || 'Not provided') + '</div>');
  printWindow.document.write('<div class="row"><span class="label">Department:</span> ' + (data.department || 'N/A') + '</div>');
  printWindow.document.write('<hr style="border:0;border-top:1px solid #eee;margin:20px 0;"/>');
  printWindow.document.write('<div class="row"><span class="label">Email:</span> ' + (data.email || 'Not provided') + '</div>');
  printWindow.document.write('<div class="row"><span class="label">Username:</span> ' + (data.username || data.email || 'Not provided') + '</div>');
  printWindow.document.write('<div class="row"><span class="label">Password:</span> <strong style="font-family:monospace;font-size:16px;background:#f5f5f5;padding:2px 6px;border-radius:4px;">' + data.password + '</strong></div>');
  printWindow.document.write('<p style="margin-top:30px;font-size:11px;color:#888;text-align:center;">Please keep these credentials secure and do not share them with anyone.</p>');
  printWindow.document.write('</div></body></html>');
  printWindow.document.close();
  printWindow.focus();
  setTimeout(() => {
    printWindow.print();
    printWindow.close();
  }, 250);
}

watch(() => props.show, (isShowing) => {
  if (isShowing && !props.userToEdit) {
    form.value.password = generatePassword();
  }
});

watch(() => props.userToEdit, (newVal) => {
  passwordResetSent.value = false;
  errorMessage.value = '';
  if (newVal) {
    form.value = {
      name: newVal.name || '',
      username: newVal.username || '',
      role: newVal.role || '',
      department: newVal.department || '',
      contactNumber: newVal.contactNumber || '',
      email: newVal.email || '',
      password: '',
      photo: newVal.photo || ''
    };
  } else {
    form.value = {
      name: '',
      username: '',
      role: '',
      department: '',
      contactNumber: '',
      email: '',
      password: generatePassword(),
      photo: ''
    };
  }
}, { immediate: true });

async function handleSubmit() {
  if (!form.value.name || !form.value.role || !form.value.email || !form.value.username) return;

  // Block submission if passwords mismatch when creating a new user
  if (false) return; // Removed passwordMismatch check

  loading.value = true;
  errorMessage.value = '';

  const userData = {
    name: form.value.name,
    username: form.value.username,
    role: form.value.role,
    department: form.value.department,
    contactNumber: form.value.contactNumber,
    email: form.value.email,
    username: form.value.username,
    photo: form.value.photo,
    password: form.value.password
  };

  try {
    if (props.userToEdit) {
      await dataStore.updateUser(props.userToEdit.id, userData);
      emit('saved', { ...props.userToEdit, ...userData });
      
    } else {
      const newUser = await dataStore.addUser(userData);
      emit('saved', newUser);
      printCredentials(userData);
    }
    emit('close');
  } catch (e) {
    if (e.response && e.response.status === 422) {
      errorMessage.value = Object.values(e.response.data.errors).flat().join(' ');
    } else {
      errorMessage.value = e.response?.data?.message || 'Failed to save user. Please check your connection.';
    }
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

