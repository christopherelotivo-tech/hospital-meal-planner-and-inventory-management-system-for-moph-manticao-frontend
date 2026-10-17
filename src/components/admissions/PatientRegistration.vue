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
      <div class="bg-white rounded-2xl shadow-xl w-full max-w-4xl max-h-[90vh] flex flex-col relative z-10 overflow-hidden border border-gray-100">
        <!-- Header -->
        <div class="px-6 md:px-8 py-5 border-b border-gray-100 flex items-center justify-between bg-white shrink-0">
          <div class="flex items-center space-x-3">
            <div class="w-10 h-10 rounded-full bg-[#e6f4f1] text-[#00a67e] flex items-center justify-center">
              <UserPlus :size="20" />
            </div>
            <div>
              <h2 class="text-xl font-bold text-gray-800">{{ patientToEdit ? 'Edit Patient Details' : 'Admit New Patient' }}</h2>
              <p class="text-xs text-gray-500 mt-0.5">{{ patientToEdit ? 'Update the comprehensive details for this patient.' : 'Fill in the comprehensive details for admission.' }}</p>
            </div>
          </div>
          <button @click="$emit('close')" class="text-gray-400 hover:text-gray-600 transition-colors p-2 rounded-full hover:bg-gray-100">
            <X :size="24" />
          </button>
        </div>
        
        <!-- Scrollable Form Body -->
        <div class="px-6 md:px-8 py-6 overflow-y-auto flex-1 bg-gray-50/30 custom-scrollbar">
          <form id="admitForm" @submit.prevent="handleSubmit" class="space-y-8">
            
            <!-- Personal Information -->
            <section>
              <h3 class="text-sm font-bold text-gray-800 uppercase tracking-wider mb-4 flex items-center">
                <span class="w-2 h-2 rounded-full bg-blue-500 mr-2"></span>
                Personal Information
              </h3>
              <div class="grid grid-cols-1 md:grid-cols-3 gap-5">
                <!-- Separated Name Fields -->
                <div>
                  <label class="block text-xs font-semibold text-gray-700 mb-1.5">First Name <span class="text-red-500">*</span></label>
                  <input v-model="form.firstName" @input="form.firstName = toTitleCase($event.target.value)" type="text" required class="w-full px-4 py-2.5 border border-gray-300 rounded-xl focus:border-[#00a67e] focus:ring-1 focus:ring-[#00a67e] outline-none transition-all text-sm" placeholder="e.g. Juan" />
                </div>
                <div>
                  <label class="block text-xs font-semibold text-gray-700 mb-1.5">Middle Name / Initial <span class="text-xs text-gray-400 font-normal">(Optional)</span></label>
                  <input v-model="form.middleName" @input="form.middleName = toTitleCase($event.target.value)" type="text" class="w-full px-4 py-2.5 border border-gray-300 rounded-xl focus:border-[#00a67e] focus:ring-1 focus:ring-[#00a67e] outline-none transition-all text-sm" placeholder="e.g. Santos or S." />
                </div>
                <div>
                  <label class="block text-xs font-semibold text-gray-700 mb-1.5">Last Name <span class="text-red-500">*</span></label>
                  <input v-model="form.lastName" @input="form.lastName = toTitleCase($event.target.value)" type="text" required class="w-full px-4 py-2.5 border border-gray-300 rounded-xl focus:border-[#00a67e] focus:ring-1 focus:ring-[#00a67e] outline-none transition-all text-sm" placeholder="e.g. Dela Cruz" />
                </div>
                <div>
                  <label class="block text-xs font-semibold text-gray-700 mb-1.5">Date of Birth</label>
                  <input v-model="form.dob" type="date" class="w-full px-4 py-2.5 border border-gray-300 rounded-xl focus:border-[#00a67e] focus:ring-1 focus:ring-[#00a67e] outline-none transition-all text-sm" />
                </div>
                <div>
                  <label class="block text-xs font-semibold text-gray-700 mb-1.5">Age <span class="text-red-500">*</span></label>
                  <input v-model.number="form.age" type="number" required min="0" max="150" class="w-full px-4 py-2.5 border border-gray-300 rounded-xl focus:border-[#00a67e] focus:ring-1 focus:ring-[#00a67e] outline-none transition-all text-sm" placeholder="45" />
                </div>
                <div>
                  <label class="block text-xs font-semibold text-gray-700 mb-1.5">Gender <span class="text-red-500">*</span></label>
                  <select v-model="form.gender" required class="w-full px-4 py-2.5 border border-gray-300 rounded-xl focus:border-[#00a67e] focus:ring-1 focus:ring-[#00a67e] outline-none transition-all text-sm bg-white">
                    <option value="">Select Gender</option>
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                  </select>
                </div>
                <div>
                  <label class="block text-xs font-semibold text-gray-700 mb-1.5">Contact Number</label>
                  <input v-model="form.contactNumber" @input="form.contactNumber = form.contactNumber.replace(/[^0-9+\s-]/g, '')" type="text" class="w-full px-4 py-2.5 border border-gray-300 rounded-xl focus:border-[#00a67e] focus:ring-1 focus:ring-[#00a67e] outline-none transition-all text-sm" placeholder="+63 912 345 6789" />
                </div>
                <div class="md:col-span-3">
                  <label class="block text-xs font-semibold text-gray-700 mb-1.5">Complete Address</label>
                  <textarea v-model="form.address" @input="form.address = $event.target.value.charAt(0).toUpperCase() + $event.target.value.slice(1)" rows="2" class="w-full px-4 py-2.5 border border-gray-300 rounded-xl focus:border-[#00a67e] focus:ring-1 focus:ring-[#00a67e] outline-none transition-all text-sm" placeholder="123 Street Name, Barangay, City, Province"></textarea>
                </div>
              </div>
            </section>

            <!-- Medical Information -->
            <section>
              <h3 class="text-sm font-bold text-gray-800 uppercase tracking-wider mb-4 flex items-center">
                <span class="w-2 h-2 rounded-full bg-red-500 mr-2"></span>
                Medical Information
              </h3>
              <div class="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div class="md:col-span-2">
                  <label class="block text-xs font-semibold text-gray-700 mb-1.5">Attending Physician <span class="text-red-500">*</span></label>
                  <select v-model="form.physician" required class="w-full px-4 py-2.5 border border-gray-300 rounded-xl focus:border-[#00a67e] focus:ring-1 focus:ring-[#00a67e] outline-none transition-all text-sm bg-white">
                    <option value="" disabled>Select Attending Physician</option>
                    <option v-for="doctor in doctors" :key="doctor.id" :value="doctor.name">
                      {{ doctor.name }}
                    </option>
                  </select>
                </div>
                <div class="md:col-span-2">
                  <label class="block text-xs font-semibold text-gray-700 mb-1.5">Chief Complaint (Symptoms) <span class="text-red-500">*</span></label>
                  <input v-model="form.chiefComplaint" @input="form.chiefComplaint = $event.target.value.charAt(0).toUpperCase() + $event.target.value.slice(1)" type="text" required class="w-full px-4 py-2.5 border border-gray-300 rounded-xl focus:border-[#00a67e] focus:ring-1 focus:ring-[#00a67e] outline-none transition-all text-sm" placeholder="e.g. Severe headache, Fever" />
                </div>
                <div class="md:col-span-2">
                  <label class="block text-xs font-semibold text-gray-700 mb-1.5">Primary Admitting Diagnosis <span class="text-red-500">*</span></label>
                  <input v-model="form.condition" @input="form.condition = $event.target.value.charAt(0).toUpperCase() + $event.target.value.slice(1)" type="text" required class="w-full px-4 py-2.5 border border-gray-300 rounded-xl focus:border-[#00a67e] focus:ring-1 focus:ring-[#00a67e] outline-none transition-all text-sm" placeholder="e.g. Dengue Fever" />
                </div>
                <div class="md:col-span-2">
                  <label class="block text-xs font-semibold text-gray-700 mb-1.5">Co-morbidities (Underlying Conditions)</label>
                  <input v-model="form.comorbidities" @input="form.comorbidities = $event.target.value.charAt(0).toUpperCase() + $event.target.value.slice(1)" type="text" class="w-full px-4 py-2.5 border border-gray-300 rounded-xl focus:border-[#00a67e] focus:ring-1 focus:ring-[#00a67e] outline-none transition-all text-sm" placeholder="e.g. Hypertension, Type 2 Diabetes" />
                </div>
                <div>
                  <label class="block text-xs font-semibold text-gray-700 mb-1.5">Height (cm)</label>
                  <input v-model.number="form.height" type="number" step="0.1" class="w-full px-4 py-2.5 border border-gray-300 rounded-xl focus:border-[#00a67e] focus:ring-1 focus:ring-[#00a67e] outline-none transition-all text-sm" placeholder="e.g. 170" />
                </div>
                <div>
                  <label class="block text-xs font-semibold text-gray-700 mb-1.5">Weight (kg)</label>
                  <input v-model.number="form.weight" type="number" step="0.1" class="w-full px-4 py-2.5 border border-gray-300 rounded-xl focus:border-[#00a67e] focus:ring-1 focus:ring-[#00a67e] outline-none transition-all text-sm" placeholder="e.g. 65.5" />
                </div>
                <div>
                  <label class="block text-xs font-semibold text-gray-700 mb-1.5">Blood Type</label>
                  <select v-model="form.bloodType" class="w-full px-4 py-2.5 border border-gray-300 rounded-xl focus:border-[#00a67e] focus:ring-1 focus:ring-[#00a67e] outline-none transition-all text-sm bg-white">
                    <option value="">Select Blood Type</option>
                    <option value="A+">A+</option>
                    <option value="A-">A-</option>
                    <option value="B+">B+</option>
                    <option value="B-">B-</option>
                    <option value="AB+">AB+</option>
                    <option value="AB-">AB-</option>
                    <option value="O+">O+</option>
                    <option value="O-">O-</option>
                  </select>
                </div>

              </div>
            </section>

            <!-- Room Information -->
            <section>
              <h3 class="text-sm font-bold text-gray-800 uppercase tracking-wider mb-4 flex items-center">
                <span class="w-2 h-2 rounded-full bg-green-500 mr-2"></span>
                Room Information
              </h3>
              <div class="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div>
                  <label class="block text-xs font-semibold text-gray-700 mb-1.5">Admission Date & Time <span class="text-red-500">*</span></label>
                  <input v-model="form.admissionDate" type="datetime-local" :min="minAdmissionDate" @change="validateAdmissionDate" required class="w-full px-4 py-2.5 border border-gray-300 rounded-xl focus:border-[#00a67e] focus:ring-1 focus:ring-[#00a67e] outline-none transition-all text-sm" />
                </div>
                <div>
                  <div class="flex items-center justify-between mb-1.5">
                    <label class="block text-xs font-semibold text-gray-700">Ward / Section <span class="text-red-500">*</span></label>
                    <span v-if="selectedWardDetails" class="text-[11px] font-bold" :class="selectedWardDetails.available_beds > 0 ? 'text-emerald-600' : 'text-red-500'">
                      {{ selectedWardDetails.available_beds }} / {{ selectedWardDetails.bed_capacity }} Beds Available
                    </span>
                  </div>
                  <select v-model="form.ward" required class="w-full px-4 py-2.5 border border-gray-300 rounded-xl focus:border-[#00a67e] focus:ring-1 focus:ring-[#00a67e] outline-none transition-all text-sm bg-white">
                    <option value="" disabled>Select Ward</option>
                    <option
                      v-for="ward in availableWardsForAdmission"
                      :key="ward.id"
                      :value="ward.name"
                      :disabled="isWardFullForAdmission(ward)"
                      :class="{'text-gray-400 bg-gray-50': isWardFullForAdmission(ward)}"
                    >
                      {{ ward.name }} {{ isWardFullForAdmission(ward) ? '(Full - ' + ward.occupied_beds + '/' + ward.bed_capacity + ' Beds)' : '(' + ward.available_beds + ' beds available)' }}
                    </option>
                  </select>
                  <p v-if="selectedWardDetails && isWardFullForAdmission(selectedWardDetails)" class="text-[11px] text-red-500 mt-1 font-medium">
                    ⚠️ Puno na ang ward na ito (Full Occupancy). Pumili ng ibang ward na may bakanteng bed.
                  </p>
                </div>
                <div class="md:col-span-2">
                  <label class="block text-xs font-semibold text-gray-700 mb-1.5">Admission Type</label>
                  <select v-model="form.admissionType" class="w-full px-4 py-2.5 border border-gray-300 rounded-xl focus:border-[#00a67e] focus:ring-1 focus:ring-[#00a67e] outline-none transition-all text-sm bg-white">
                    <option value="Emergency">Emergency</option>
                    <option value="Outpatient">Outpatient</option>
                    <option value="Inpatient">Inpatient</option>
                    <option value="Transfer">Transfer</option>
                  </select>
                </div>
              </div>
            </section>

            <!-- Emergency Contact -->
            <section>
              <h3 class="text-sm font-bold text-gray-800 uppercase tracking-wider mb-4 flex items-center">
                <span class="w-2 h-2 rounded-full bg-yellow-500 mr-2"></span>
                Emergency Contact
              </h3>
              <div class="grid grid-cols-1 md:grid-cols-3 gap-5">
                <div>
                  <label class="block text-xs font-semibold text-gray-700 mb-1.5">Contact Name <span class="text-red-500">*</span></label>
                  <input v-model="form.emergencyContactName" @input="form.emergencyContactName = toTitleCase($event.target.value)" type="text" required class="w-full px-4 py-2.5 border border-gray-300 rounded-xl focus:border-[#00a67e] focus:ring-1 focus:ring-[#00a67e] outline-none transition-all text-sm" placeholder="Full Name" />
                </div>
                <div>
                  <label class="block text-xs font-semibold text-gray-700 mb-1.5">Relationship <span class="text-red-500">*</span></label>
                  <input v-model="form.emergencyContactRel" @input="form.emergencyContactRel = $event.target.value.charAt(0).toUpperCase() + $event.target.value.slice(1)" type="text" required class="w-full px-4 py-2.5 border border-gray-300 rounded-xl focus:border-[#00a67e] focus:ring-1 focus:ring-[#00a67e] outline-none transition-all text-sm" placeholder="e.g. Spouse, Parent" />
                </div>
                <div>
                  <label class="block text-xs font-semibold text-gray-700 mb-1.5">Contact Number <span class="text-red-500">*</span></label>
                  <input v-model="form.emergencyContactNumber" @input="form.emergencyContactNumber = form.emergencyContactNumber.replace(/[^0-9+\s-]/g, '')" type="text" required class="w-full px-4 py-2.5 border border-gray-300 rounded-xl focus:border-[#00a67e] focus:ring-1 focus:ring-[#00a67e] outline-none transition-all text-sm" placeholder="+63 912 345 6789" />
                </div>
              </div>
            </section>

          </form>
        </div>

        <!-- Footer -->
        <div class="px-6 md:px-8 py-4 border-t border-gray-100 bg-white shrink-0 flex items-center justify-end gap-3">
          <button type="button" @click="$emit('close')" :disabled="isSubmitting" class="px-5 py-2.5 text-sm font-bold text-gray-600 hover:text-gray-800 hover:bg-gray-100 rounded-xl transition-colors disabled:opacity-50">
            Cancel
          </button>
          <button type="submit" form="admitForm" :disabled="isSubmitting" class="px-6 py-2.5 bg-[#00a67e] hover:bg-[#008a61] text-white text-sm font-bold rounded-xl transition-colors shadow-sm flex items-center space-x-2 disabled:opacity-70 disabled:cursor-not-allowed">
            <svg v-if="isSubmitting" class="animate-spin h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
              <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
              <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
            </svg>
            <UserPlus v-else :size="18" />
            <span>{{ isSubmitting ? 'Saving...' : (patientToEdit ? 'Save Changes' : 'Admit Patient') }}</span>
          </button>
        </div>
      </div>
    </div>
  </transition>
</Teleport>
</template>

<script setup>

import { ref, watch, computed, onMounted } from 'vue';
import { useDataStore } from '@/stores/dataStore';

import { UserPlus, X } from 'lucide-vue-next';

const props = defineProps({
  show: {
    type: Boolean,
    default: false
  },
  patientToEdit: {
    type: Object,
    default: null
  }
});

const emit = defineEmits(['close', 'admitted', 'updated']);
const dataStore = useDataStore();

const isSubmitting = ref(false);

onMounted(async () => {
  if (!dataStore.wards || dataStore.wards.length === 0) {
    await dataStore.fetchWards();
  }
});

const availableWardsForAdmission = computed(() => {
  if (dataStore.wards && dataStore.wards.length > 0) {
    return dataStore.wards.filter(w => w.status === 'Active');
  }
  return [
    { id: 1, name: 'Emergency', bed_capacity: 8, available_beds: 8, occupied_beds: 0 },
    { id: 2, name: 'Male Ward', bed_capacity: 8, available_beds: 8, occupied_beds: 0 },
    { id: 3, name: 'Female Ward', bed_capacity: 8, available_beds: 8, occupied_beds: 0 },
    { id: 4, name: 'Pedia Respi Ward', bed_capacity: 8, available_beds: 8, occupied_beds: 0 },
    { id: 5, name: 'Pedia Gastro Ward', bed_capacity: 8, available_beds: 8, occupied_beds: 0 },
    { id: 6, name: 'Male Dengue Ward', bed_capacity: 8, available_beds: 8, occupied_beds: 0 },
    { id: 7, name: 'Female Dengue Ward', bed_capacity: 8, available_beds: 8, occupied_beds: 0 },
    { id: 8, name: 'Male Surgical Ward', bed_capacity: 8, available_beds: 8, occupied_beds: 0 },
    { id: 9, name: 'Female Surgical Ward', bed_capacity: 8, available_beds: 8, occupied_beds: 0 },
    { id: 10, name: 'OB Ward', bed_capacity: 8, available_beds: 8, occupied_beds: 0 },
  ];
});

function isCurrentPatientWard(wardName) {
  return props.patientToEdit && props.patientToEdit.ward === wardName;
}

function isWardFullForAdmission(ward) {
  if (isCurrentPatientWard(ward.name)) return false;
  return ward.available_beds <= 0 || ward.is_full;
}

const selectedWardDetails = computed(() => {
  if (!form.value.ward) return null;
  return (dataStore.wards || []).find(w => w.name === form.value.ward);
});

// Get list of doctors for the dropdown
const doctors = computed(() => {
  return dataStore.users.filter((u) => u.role === 'Doctor' && u.status === 'Active');
});

function getNowDateTimeLocal() {
  const d = new Date();
  const pad = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

function getTodayStartISO() {
  const d = new Date();
  const pad = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T00:00`;
}

function formatForDateTimeLocal(dateVal) {
  if (!dateVal) return getNowDateTimeLocal();
  if (typeof dateVal === 'string' && /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}/.test(dateVal)) {
    return dateVal.slice(0, 16);
  }
  if (typeof dateVal === 'string' && /^\d{4}-\d{2}-\d{2}\s\d{2}:\d{2}/.test(dateVal)) {
    return dateVal.slice(0, 10) + 'T' + dateVal.slice(11, 16);
  }
  try {
    const d = new Date(dateVal);
    if (isNaN(d.getTime())) return getNowDateTimeLocal();
    const pad = (n) => String(n).padStart(2, '0');
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
  } catch (e) {
    return getNowDateTimeLocal();
  }
}

// Strict backdate prevention: minimum selectable date is start of today (00:00)
const minAdmissionDate = computed(() => {
  return getTodayStartISO();
});

function validateAdmissionDate() {
  if (form.value.admissionDate && form.value.admissionDate < minAdmissionDate.value) {
    form.value.admissionDate = getNowDateTimeLocal();
    alert('Dili pwedi ang backdate sa Admission Date & Time. Palihug pagpili og petsa karon o sa umaabot.');
  }
}

function parseNameParts(fullName) {
  if (!fullName) return { first: '', middle: '', last: '' };
  const parts = fullName.trim().split(/\s+/).filter(Boolean);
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
  dob: '',
  age: null,
  gender: '',
  contactNumber: '',
  address: '',

  physician: '',
  condition: '',
  height: null,
  weight: null,
  bloodType: '',
  allergies: [],

  ward: '',
  admissionDate: getNowDateTimeLocal(),
  admissionType: 'Emergency',

  emergencyContactName: '',
  emergencyContactRel: '',
  emergencyContactNumber: ''
});

watch(() => props.patientToEdit, (newVal) => {
  if (newVal) {
    const parsed = parseNameParts(newVal.name);
    const fName = newVal.firstName || parsed.first;
    const mName = newVal.middleName || parsed.middle;
    const lName = newVal.lastName || parsed.last;
    form.value = {
      firstName: fName,
      middleName: mName,
      lastName: lName,
      name: newVal.name || [fName, mName, lName].filter(Boolean).join(' '),
      dob: newVal.dob || '',
      age: newVal.age || null,
      gender: newVal.gender || '',
      contactNumber: newVal.contactNumber || '',
      address: newVal.address || '',
      physician: newVal.physician || '',
      chiefComplaint: newVal.chiefComplaint || '',
      condition: newVal.condition || '',
      comorbidities: newVal.comorbidities || '',
      height: newVal.height || null,
      weight: newVal.weight || null,
      bloodType: newVal.bloodType || '',
      allergies: newVal.allergies ? newVal.allergies.split(',').map(s => s.trim()).filter(s => s !== '') : [],
      ward: newVal.ward || '',
      admissionDate: formatForDateTimeLocal(newVal.admissionDate),
      admissionType: newVal.admissionType || 'Emergency',
      emergencyContactName: newVal.emergencyContactName || '',
      emergencyContactRel: newVal.emergencyContactRel || '',
      emergencyContactNumber: newVal.emergencyContactNumber || ''
    };
  } else {
    resetForm();
  }
}, { immediate: true });

// Auto-calculate Age based on Date of Birth (DOB)
watch(() => form.value.dob, (newDob) => {
  if (!newDob) return;
  const today = new Date();
  const birthDate = new Date(newDob);
  let age = today.getFullYear() - birthDate.getFullYear();
  const m = today.getMonth() - birthDate.getMonth();
  if (m < 0 || (m === 0 && today.getDate() < birthDate.getDate())) {
    age--;
  }
  form.value.age = age >= 0 ? age : 0;
});

async function handleSubmit() {
  if (!form.value.gender) return;

  // Strict validation: disallow backdated admission dates
  if (form.value.admissionDate && form.value.admissionDate < minAdmissionDate.value) {
    form.value.admissionDate = getNowDateTimeLocal();
    alert('Dili pwedi ang backdate sa Admission Date & Time. Palihug pagpili og petsa karon o sa umaabot.');
    return;
  }

  isSubmitting.value = true;

  try {
    const fullName = [form.value.firstName, form.value.middleName, form.value.lastName].filter(Boolean).join(' ');
    const patientData = {
      ...form.value,
      name: fullName,
      ward: form.value.ward,
      allergies: Array.isArray(form.value.allergies) ? form.value.allergies.join(', ') : form.value.allergies,
      age: form.value.age || 0,
      height: form.value.height || undefined,
      weight: form.value.weight || undefined
    };

    if (props.patientToEdit) {
      await dataStore.updatePatient(props.patientToEdit.id, patientData);
      emit('updated', { ...props.patientToEdit, ...patientData });
    } else {
      const newPatient = {
        id: `P${String(dataStore.patients.length + 1).padStart(3, '0')}`,
        ...patientData,
        status: 'Active'
      };
      await dataStore.addPatient(newPatient);
      emit('admitted', newPatient);
    }

    resetForm();
    emit('close');
  } catch (error) {
    console.error("Error saving patient:", error);
  } finally {
    isSubmitting.value = false;
  }
}

function resetForm() {
  form.value = {
    firstName: '',
    middleName: '',
    lastName: '',
    name: '',
    dob: '',
    age: null,
    gender: '',
    contactNumber: '',
    address: '',
    physician: '',
    condition: '',
    height: null,
    weight: null,
    bloodType: '',
    allergies: '',
    ward: '',
    admissionDate: getNowDateTimeLocal(),
    admissionType: 'Emergency',
    emergencyContactName: '',
    emergencyContactRel: '',
    emergencyContactNumber: ''
  };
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
