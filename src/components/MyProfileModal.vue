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
      <div v-if="show" class="fixed inset-0 z-[60] flex items-center justify-center p-4 sm:p-6">
        <div class="fixed inset-0 bg-gray-900/40 backdrop-blur-sm" @click="$emit('close')"></div>
        <div class="bg-white rounded-2xl shadow-xl w-full max-w-lg relative z-10 overflow-hidden border border-gray-100">
          <div class="px-6 py-5 border-b border-gray-100 flex items-center justify-between bg-white shrink-0">
            <h2 class="text-xl font-bold text-gray-800 flex items-center">
              <User class="mr-2 text-[#00a67e]" :size="20"/> My Profile
            </h2>
            <button @click="$emit('close')" class="text-gray-400 hover:text-gray-600 transition-colors p-2 rounded-full hover:bg-gray-100">
              <X :size="24" />
            </button>
          </div>
          
          <div class="p-6 overflow-y-auto max-h-[70vh]">
            <form @submit.prevent="saveProfile" class="space-y-6">
              
              <!-- Photo Upload UI -->
              <div class="flex items-center space-x-4">
                <div class="w-20 h-20 rounded-full bg-gray-100 border-2 border-[#00a67e] overflow-hidden shrink-0 flex items-center justify-center relative group cursor-pointer" @click="triggerPhotoUpload">
                  <img v-if="form.photo" :src="form.photo" class="w-full h-full object-cover" />
                  <span v-else class="text-3xl font-bold text-[#00a67e]">{{ (form.name || 'U').charAt(0).toUpperCase() }}</span>
                  
                  <div class="absolute inset-0 bg-black/40 flex flex-col items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                    <Camera :size="20" class="text-white" />
                  </div>
                </div>
                <div class="flex-1">
                  <label class="block text-xs font-semibold text-gray-700 mb-1.5">Profile Photo</label>
                  <input type="file" ref="photoInput" accept="image/*" @change="handlePhotoChange" class="hidden" />
                  <button type="button" @click="triggerPhotoUpload" class="px-4 py-2 border border-gray-300 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors">
                    Upload New Photo
                  </button>
                  <p class="text-[10px] text-gray-400 mt-1">Accepts JPG, PNG. Max 2MB.</p>
                </div>
              </div>

              <!-- Details -->
              <div class="space-y-4">
                <div>
                  <label class="block text-xs font-semibold text-gray-700 mb-1.5">Username <span class="text-red-500">*</span></label>
                  <input v-model="form.username" @input="form.username = form.username.toLowerCase().trim()" type="text" required class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:border-[#00a67e] focus:ring-1 focus:ring-[#00a67e] outline-none text-sm" />
                </div>
                <div>
                  <label class="block text-xs font-semibold text-gray-700 mb-1.5">Full Name <span class="text-red-500">*</span></label>
                  <input v-model="form.name" @input="form.name = toTitleCase($event.target.value)" type="text" required class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:border-[#00a67e] focus:ring-1 focus:ring-[#00a67e] outline-none text-sm" />
                </div>
                
                <div>
                  <label class="block text-xs font-semibold text-gray-700 mb-1.5">Email Address <span class="text-red-500">*</span></label>
                  <input v-model="form.email" type="email" required class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:border-[#00a67e] focus:ring-1 focus:ring-[#00a67e] outline-none text-sm" />
                </div>

                <div>
                  <label class="block text-xs font-semibold text-gray-700 mb-1.5">Contact Number</label>
                  <input v-model="form.contactNumber" type="text" @input="form.contactNumber = form.contactNumber.replace(/[^0-9+\s-]/g, '')" class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:border-[#00a67e] focus:ring-1 focus:ring-[#00a67e] outline-none text-sm" />
                </div>

                <!-- Read-only fields -->
                <div class="grid grid-cols-2 gap-4 pt-2 border-t border-gray-100">
                  <div>
                    <label class="block text-xs font-semibold text-gray-500 mb-1.5">Role</label>
                    <input :value="authStore.currentUser?.role" type="text" disabled class="w-full px-3 py-2 border border-gray-200 bg-gray-50 rounded-lg text-gray-500 text-sm cursor-not-allowed" />
                  </div>
                  <div>
                    <label class="block text-xs font-semibold text-gray-500 mb-1.5">Department</label>
                    <input :value="authStore.currentUser?.department || 'N/A'" type="text" disabled class="w-full px-3 py-2 border border-gray-200 bg-gray-50 rounded-lg text-gray-500 text-sm cursor-not-allowed" />
                  </div>
                </div>
              </div>

            </form>
          </div>
          
          <div class="px-6 py-4 border-t border-gray-100 bg-gray-50 flex justify-end gap-3">
            <button type="button" @click="$emit('close')" :disabled="isSaving" class="px-4 py-2 text-sm font-semibold text-gray-600 hover:text-gray-800 transition-colors">Cancel</button>
            <button type="button" @click="saveProfile" :disabled="isSaving" class="px-6 py-2 bg-[#00a67e] hover:bg-[#008a61] text-white text-sm font-bold rounded-lg transition-colors shadow-sm disabled:opacity-70 flex items-center space-x-2">
              <span v-if="isSaving" class="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></span>
              <span>{{ isSaving ? 'Saving...' : 'Save Changes' }}</span>
            </button>
          </div>
        </div>
      </div>
    </transition>
  </Teleport>
</template>

<script setup>
import { ref, watch } from 'vue';
import { X, User, Camera } from 'lucide-vue-next';
import { useAuthStore } from '@/stores/authStore';
import { useDataStore } from '@/stores/dataStore';
import { useDialog } from '@/composables/useDialog';
import { useToast } from '@/composables/useToast';

const dialog = useDialog();
const toast = useToast();

const props = defineProps({
  show: Boolean
});

const emit = defineEmits(['close']);
const authStore = useAuthStore();
const dataStore = useDataStore();

const isSaving = ref(false);

const form = ref({
  username: '',
  name: '',
  email: '',
  contactNumber: '',
  photo: ''
});

watch(() => props.show, (newVal) => {
  if (newVal && authStore.currentUser) {
    form.value = {
      username: authStore.currentUser.username || '',
      name: authStore.currentUser.name || '',
      email: authStore.currentUser.email || '',
      contactNumber: authStore.currentUser.contact_number || '',
      photo: authStore.currentUser.photo || ''
    };
  }
});

async function saveProfile() {
  if (!authStore.currentUser) return;
  isSaving.value = true;
  try {
    const payload = {
      username: form.value.username,
      name: form.value.name,
      email: form.value.email,
      contactNumber: form.value.contactNumber,
      photo: form.value.photo,
      role: authStore.currentUser.role,
      department: authStore.currentUser.department
    };
    
    // We send this update to dataStore.updateUser
    await dataStore.updateUser(authStore.currentUser.id, payload);
    
    // Fetch users again so dataStore has the latest info
    await dataStore.fetchUsers();
    
    // Find updated user and update authStore (both sessionStorage and remembered session if active)
    const updatedUser = dataStore.users.find(u => u.id === authStore.currentUser.id);
    if (updatedUser) {
      if (typeof authStore.syncCurrentUserProfile === 'function') {
        authStore.syncCurrentUserProfile(updatedUser);
      } else {
        authStore.currentUser = updatedUser;
      }
      localStorage.setItem('hospital_user', JSON.stringify(updatedUser));
    }
    
    toast.success(
      'Profile Updated Successfully',
      'Your profile information has been successfully saved.'
    );
    emit('close');
  } catch (e) {
    console.error("Failed to update profile:", e);
    toast.error(
      'Profile Update Failed',
      'Unable to update your profile. Please try again.'
    );
  } finally {
    isSaving.value = false;
  }
}

const photoInput = ref(null);

function triggerPhotoUpload() {
  if (photoInput.value) {
    photoInput.value.click();
  }
}

function handlePhotoChange(event) {
  const file = event.target.files[0];
  if (!file) return;

  if (file.size > 2 * 1024 * 1024) {
    dialog.warning({
      title: 'File Too Large',
      message: 'The selected image exceeds the maximum allowed size of 2MB.',
      description: 'Please choose a smaller image file and try again.',
      confirmText: 'OK',
      variant: 'warning',
      blocking: true
    });
    return;
  }

  const reader = new FileReader();
  reader.onload = (e) => {
    form.value.photo = e.target.result;
  };
  reader.readAsDataURL(file);
}


function toTitleCase(str) {
  if (!str) return '';
  return str.split(' ').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');
}
</script>
