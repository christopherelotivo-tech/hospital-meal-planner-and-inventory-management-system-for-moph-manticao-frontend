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
    <div v-if="show && patient" class="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6">
      <!-- Backdrop -->
      <div class="fixed inset-0 bg-gray-900/40 backdrop-blur-sm" @click="$emit('close')"></div>

      <!-- Modal Content -->
      <div class="bg-white rounded-2xl shadow-xl w-full max-w-3xl max-h-[90vh] flex flex-col relative z-10 overflow-hidden border border-gray-100">
        <!-- Header -->
        <div class="px-6 md:px-8 py-5 border-b border-gray-100 flex items-center justify-between bg-white shrink-0">
          <div class="flex items-center space-x-3">
            <div class="w-10 h-10 rounded-full bg-[#e0f2fe] text-[#0ea5e9] flex items-center justify-center">
              <User :size="20" />
            </div>
            <div>
              <h2 class="text-xl font-bold text-gray-800">Patient Details</h2>
              <p class="text-xs text-gray-500 mt-0.5">ID: {{ patient.id }}</p>
            </div>
          </div>
          <button @click="$emit('close')" class="text-gray-400 hover:text-gray-600 transition-colors p-2 rounded-full hover:bg-gray-100">
            <X :size="24" />
          </button>
        </div>
        
        <!-- Scrollable Body -->
        <div class="px-6 md:px-8 py-6 overflow-y-auto flex-1 bg-gray-50/30 custom-scrollbar space-y-8">
          
          <!-- Personal Information -->
          <section>
            <h3 class="text-sm font-bold text-gray-800 uppercase tracking-wider mb-4 flex items-center">
              <span class="w-2 h-2 rounded-full bg-blue-500 mr-2"></span>
              Personal Information
            </h3>
            <div class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-y-4 gap-x-6 bg-white p-5 rounded-xl border border-gray-100 shadow-sm">
              <div>
                <span class="block text-xs font-semibold text-gray-500 mb-1">First Name</span>
                <span class="text-sm font-bold text-gray-800">{{ patient.firstName || patient.name }}</span>
              </div>
              <div>
                <span class="block text-xs font-semibold text-gray-500 mb-1">Middle Name / Initial</span>
                <span class="text-sm font-bold text-gray-800">{{ patient.middleName || 'None' }}</span>
              </div>
              <div>
                <span class="block text-xs font-semibold text-gray-500 mb-1">Last Name</span>
                <span class="text-sm font-bold text-gray-800">{{ patient.lastName || '—' }}</span>
              </div>
              <div>
                <span class="block text-xs font-semibold text-gray-500 mb-1">Date of Birth</span>
                <span class="text-sm font-bold text-gray-800">{{ patient.dob || 'Not Provided' }}</span>
              </div>
              <div>
                <span class="block text-xs font-semibold text-gray-500 mb-1">Age</span>
                <span class="text-sm font-bold text-gray-800">{{ patient.age }}</span>
              </div>
              <div>
                <span class="block text-xs font-semibold text-gray-500 mb-1">Gender</span>
                <span class="text-sm font-bold text-gray-800">{{ patient.gender }}</span>
              </div>
              <div>
                <span class="block text-xs font-semibold text-gray-500 mb-1">Contact Number</span>
                <span class="text-sm font-bold text-gray-800">{{ patient.contactNumber || 'Not Provided' }}</span>
              </div>
              <div class="sm:col-span-2 md:col-span-3">
                <span class="block text-xs font-semibold text-gray-500 mb-1">Complete Address</span>
                <span class="text-sm font-bold text-gray-800">{{ patient.address || 'Not Provided' }}</span>
              </div>
            </div>
          </section>

          <!-- Medical Information -->
          <section>
            <div class="flex items-center justify-between mb-4">
              <h3 class="text-sm font-bold text-gray-800 uppercase tracking-wider flex items-center">
                <span class="w-2 h-2 rounded-full bg-red-500 mr-2"></span>
                Medical Information
              </h3>
              <button
                type="button"
                @click="$emit('edit-medical', patient)"
                class="inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-xl text-xs font-bold bg-emerald-50 text-[#00a67e] border border-emerald-200 hover:bg-emerald-100 transition-all cursor-pointer shadow-2xs hover:shadow-xs"
                title="Edit medical information directly in separate form"
              >
                <Stethoscope :size="14" />
                <span>Edit Medical Information</span>
              </button>
            </div>
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-y-4 gap-x-6 bg-white p-5 rounded-xl border border-gray-100 shadow-sm">
              <div class="sm:col-span-2">
                <div class="flex items-center justify-between mb-1">
                  <span class="block text-xs font-semibold text-gray-500">Attending Physician</span>
                  <span v-if="patient.doctorHistories && patient.doctorHistories.length > 0" class="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                    {{ patient.doctorHistories.length }} Assignment Record(s)
                  </span>
                </div>
                <div class="text-sm font-bold text-gray-800 p-3 rounded-xl bg-gray-50 border border-gray-100 flex items-center justify-between">
                  <span>{{ patient.physician || 'Not Assigned' }}</span>
                </div>

                <!-- Doctor Assignment History Accordion with Dropdown Details -->
                <div v-if="patient.doctorHistories && patient.doctorHistories.length > 0" class="mt-2.5">
                  <details class="group bg-slate-50/80 rounded-xl p-3 border border-slate-200 text-xs" open>
                    <summary class="font-bold text-slate-700 cursor-pointer flex items-center justify-between select-none">
                      <span class="flex items-center space-x-1.5">
                        <History :size="13" class="text-emerald-600" />
                        <span>Doctor Assignment History ({{ patient.doctorHistories.length }})</span>
                      </span>
                      <span class="text-[10px] text-slate-500 group-open:rotate-180 transition-transform">▼</span>
                    </summary>
                    <div class="mt-2.5 pt-2.5 border-t border-slate-200/80 space-y-2.5">
                      <div
                        v-for="(h, idx) in patient.doctorHistories"
                        :key="h.id || idx"
                        class="p-3 bg-white rounded-xl border border-slate-200 shadow-2xs flex flex-col space-y-2"
                      >
                        <div class="flex items-center justify-between font-semibold text-gray-800">
                          <span class="text-emerald-700 font-bold flex items-center space-x-1">
                            <span class="w-1.5 h-1.5 rounded-full bg-emerald-600"></span>
                            <span>{{ h.newDoctor }}</span>
                          </span>
                          <span class="text-[10px] text-gray-400 font-normal">{{ formatDateTime(h.reassignmentDate) }}</span>
                        </div>
                        <div class="text-[11px] text-gray-600 flex items-center justify-between">
                          <span>
                            <span class="text-gray-400 font-medium">Previous:</span>
                            <strong class="text-gray-700 ml-1">{{ h.previousDoctor || 'Initial Assignment' }}</strong>
                          </span>
                          <span v-if="h.reassignedBy" class="text-[10px] text-gray-400">
                            By: {{ h.reassignedBy }}
                          </span>
                        </div>

                        <!-- Dropdown toggle button -->
                        <div class="pt-1 flex justify-end">
                          <button
                            type="button"
                            @click="toggleHistoryDropdown(h.id || idx)"
                            class="inline-flex items-center space-x-1 px-2.5 py-1 rounded-lg text-[10px] font-bold border transition-all cursor-pointer"
                            :class="expandedHistories[h.id || idx] ? 'bg-emerald-100 text-emerald-800 border-emerald-300' : 'bg-gray-100 text-gray-600 border-gray-200 hover:bg-gray-200'"
                            title="Dropdown to view full reason and full medical information"
                          >
                            <span>{{ expandedHistories[h.id || idx] ? 'Hide Details' : 'Full Reason & Medical Info' }}</span>
                            <ChevronDown :size="12" class="transition-transform duration-200" :class="{ 'rotate-180': expandedHistories[h.id || idx] }" />
                          </button>
                        </div>

                        <!-- DROPDOWN CONTENT: Full Reason & Full Medical Information -->
                        <div v-if="expandedHistories[h.id || idx]" class="mt-2 pt-2 border-t border-gray-100 space-y-2.5 bg-gray-50/50 p-2.5 rounded-lg">
                          <!-- 1. Full Reason for Reassignment -->
                          <div>
                            <span class="text-[10px] font-bold text-gray-500 uppercase tracking-wider block mb-1 flex items-center space-x-1">
                              <FileText :size="11" class="text-emerald-600" />
                              <span>Full Reason for Reassignment</span>
                            </span>
                            <div class="p-2.5 rounded-lg bg-emerald-50/50 border border-emerald-100 text-gray-800 font-medium text-xs leading-relaxed whitespace-pre-wrap">
                              {{ h.reason || 'Attending physician reassignment' }}
                            </div>
                          </div>

                          <!-- 2. Full Medical Information -->
                          <div>
                            <span class="text-[10px] font-bold text-gray-500 uppercase tracking-wider block mb-1 flex items-center space-x-1">
                              <Stethoscope :size="11" class="text-[#00a67e]" />
                              <span>Full Medical Information</span>
                            </span>
                            <div class="grid grid-cols-1 gap-2 bg-white p-2.5 rounded-lg border border-gray-200 text-xs">
                              <div>
                                <span class="text-[10px] font-bold text-gray-400 uppercase block mb-0.5">Primary Admitting Diagnosis</span>
                                <div class="text-xs font-bold text-[#00a67e] bg-emerald-50/50 p-1.5 rounded border border-emerald-100">
                                  {{ h.condition || patient.condition || 'None Specified' }}
                                </div>
                              </div>
                              <div>
                                <span class="text-[10px] font-bold text-gray-400 uppercase block mb-0.5">Chief Complaint</span>
                                <div class="text-xs font-semibold text-amber-900 bg-amber-50/50 p-1.5 rounded border border-amber-100">
                                  {{ h.chiefComplaint || patient.chiefComplaint || 'None Reported' }}
                                  <span v-if="h.chiefComplaintDetails || patient.chiefComplaintDetails" class="font-normal text-amber-800"> — {{ h.chiefComplaintDetails || patient.chiefComplaintDetails }}</span>
                                </div>
                              </div>
                              <div class="grid grid-cols-2 gap-2 text-[11px]">
                                <div>
                                  <span class="font-bold text-gray-400 uppercase text-[9px] block">Additional Diagnosis</span>
                                  <span class="text-gray-800">{{ h.comorbidities || patient.comorbidities || 'None' }}</span>
                                </div>
                                <div>
                                  <span class="font-bold text-gray-400 uppercase text-[9px] block">Symptoms</span>
                                  <span class="text-gray-800">{{ h.symptoms || patient.symptoms || 'None Reported' }}</span>
                                </div>
                                <div>
                                  <span class="font-bold text-gray-400 uppercase text-[9px] block">Known Allergies</span>
                                  <span class="text-red-600 font-semibold">{{ h.allergies || patient.allergies || 'None' }}</span>
                                </div>
                                <div>
                                  <span class="font-bold text-gray-400 uppercase text-[9px] block">Dietary Restrictions</span>
                                  <span class="text-gray-800">{{ h.dietaryRestrictions || patient.dietaryRestrictions || 'None' }}</span>
                                </div>
                                <div>
                                  <span class="font-bold text-gray-400 uppercase text-[9px] block">Ward & Bed</span>
                                  <span class="text-gray-800">{{ (h.ward || patient.ward || 'Unassigned') + (h.bedNumber || patient.bedNumber ? ' · Bed ' + (h.bedNumber || patient.bedNumber) : '') }}</span>
                                </div>
                              </div>
                              <div v-if="(h.height || patient.height) || (h.weight || patient.weight) || (h.bloodType || patient.bloodType)" class="pt-1.5 border-t border-gray-100 flex flex-wrap gap-2 text-[10px] text-gray-600">
                                <span v-if="h.height || patient.height">H: <strong>{{ h.height || patient.height }}cm</strong></span>
                                <span v-if="h.weight || patient.weight">W: <strong>{{ h.weight || patient.weight }}kg</strong></span>
                                <span v-if="h.bloodType || patient.bloodType">Blood: <strong class="text-red-600">{{ h.bloodType || patient.bloodType }}</strong></span>
                                <span v-if="h.admissionType || patient.admissionType">Type: <strong class="text-blue-700">{{ h.admissionType || patient.admissionType }}</strong></span>
                              </div>
                            </div>
                          </div>
                        </div>

                      </div>
                    </div>
                  </details>
                </div>
              </div>
              <div class="sm:col-span-2">
                <span class="block text-xs font-semibold text-gray-700 mb-1">Chief Complaint <span class="text-red-500">*</span></span>
                <div class="text-sm font-bold text-amber-900 bg-amber-50/70 p-3 rounded-xl border border-amber-200">
                  {{ patient.chiefComplaint || 'None Reported' }}
                  <p v-if="patient.chiefComplaintDetails" class="text-xs font-normal text-amber-800 mt-1">
                    Details: {{ patient.chiefComplaintDetails }}
                  </p>
                </div>
              </div>
              <div class="sm:col-span-2">
                <span class="block text-xs font-semibold text-gray-700 mb-1">Primary Admitting Diagnosis <span class="text-red-500">*</span></span>
                <div class="text-sm font-bold text-[#00a67e] bg-emerald-50/70 p-3 rounded-xl border border-emerald-200">
                  {{ patient.condition || 'None Specified' }}
                </div>
              </div>
              <div class="sm:col-span-2">
                <span class="block text-xs font-semibold text-gray-700 mb-1">Additional Diagnosis (Co-morbidities)</span>
                <div class="text-sm font-bold text-gray-800 bg-gray-50 p-3 rounded-xl border border-gray-200">
                  {{ patient.comorbidities || 'None' }}
                </div>
              </div>
              <div class="sm:col-span-2">
                <span class="block text-xs font-semibold text-gray-700 mb-1">Symptoms</span>
                <div class="text-sm font-bold text-gray-800 bg-gray-50 p-3 rounded-xl border border-gray-200">
                  {{ patient.symptoms || 'None Reported' }}
                </div>
              </div>
              <div class="grid grid-cols-2 gap-4">
                <div>
                  <span class="block text-xs font-semibold text-gray-500 mb-1">Height</span>
                  <span class="text-sm font-bold text-gray-800">{{ patient.height ? patient.height + ' cm' : 'Not Provided' }}</span>
                </div>
                <div>
                  <span class="block text-xs font-semibold text-gray-500 mb-1">Weight</span>
                  <span class="text-sm font-bold text-gray-800">{{ patient.weight ? patient.weight + ' kg' : 'Not Provided' }}</span>
                </div>
              </div>
              <div class="grid grid-cols-2 gap-4">
                <div>
                  <span class="block text-xs font-semibold text-gray-500 mb-1">Blood Type</span>
                  <span class="inline-flex items-center justify-center px-2.5 py-0.5 rounded text-xs font-bold bg-red-50 text-red-600 border border-red-200">{{ patient.bloodType || 'N/A' }}</span>
                </div>
                <div>
                  <span class="block text-xs font-semibold text-gray-500 mb-1">Known Allergies</span>
                  <span class="text-sm font-bold text-gray-800">{{ patient.allergies || 'None' }}</span>
                </div>
              </div>
            </div>
          </section>

          <!-- Room Information -->
          <section>
            <h3 class="text-sm font-bold text-gray-800 uppercase tracking-wider mb-4 flex items-center">
              <span class="w-2 h-2 rounded-full bg-green-500 mr-2"></span>
              Room Information
            </h3>
            <div class="grid grid-cols-1 sm:grid-cols-3 gap-y-4 gap-x-6 bg-white p-5 rounded-xl border border-gray-100 shadow-sm">
              <div>
                <span class="block text-xs font-semibold text-gray-500 mb-1">Admission Type</span>
                <span class="text-sm font-bold text-gray-800">{{ patient.admissionType || 'Emergency' }}</span>
              </div>
              <div>
                <span class="block text-xs font-semibold text-gray-500 mb-1">Assigned Ward</span>
                <span
                  class="inline-flex items-center justify-center px-3 py-1 rounded-full text-xs font-bold"
                  :class="!patient.ward || patient.ward === 'N/A' ? 'bg-gray-100 text-gray-500' : 'bg-[#e6f4f1] text-[#00a67e]'"
                >
                  {{ patient.ward || 'Unassigned' }}
                </span>
              </div>
              <div>
                <span class="block text-xs font-semibold text-gray-500 mb-1">Admission Date and Time</span>
                <span class="text-sm font-bold text-gray-800">{{ formatDateTime(patient.admissionDate) }}</span>
              </div>
            </div>
          </section>

          <!-- Emergency Contact -->
          <section>
            <h3 class="text-sm font-bold text-gray-800 uppercase tracking-wider mb-4 flex items-center">
              <span class="w-2 h-2 rounded-full bg-yellow-500 mr-2"></span>
              Emergency Contact
            </h3>
            <div class="grid grid-cols-1 sm:grid-cols-3 gap-y-4 gap-x-6 bg-white p-5 rounded-xl border border-gray-100 shadow-sm">
              <div>
                <span class="block text-xs font-semibold text-gray-500 mb-1">Contact Name</span>
                <span class="text-sm font-bold text-gray-800">{{ patient.emergencyContactName || 'Not Provided' }}</span>
              </div>
              <div>
                <span class="block text-xs font-semibold text-gray-500 mb-1">Relationship</span>
                <span class="text-sm font-bold text-gray-800">{{ patient.emergencyContactRel || 'N/A' }}</span>
              </div>
              <div>
                <span class="block text-xs font-semibold text-gray-500 mb-1">Contact Number</span>
                <span class="text-sm font-bold text-gray-800">{{ patient.emergencyContactNumber || 'N/A' }}</span>
              </div>
            </div>
          </section>

        </div>

        <!-- Footer -->
        <div class="px-6 md:px-8 py-4 border-t border-gray-100 bg-white shrink-0 flex flex-wrap items-center justify-end gap-2.5 sm:gap-3">
          <button
            type="button"
            @click="$emit('edit-medical', patient)"
            class="px-4 py-2.5 bg-emerald-50 hover:bg-emerald-100 text-[#00a67e] border border-emerald-200 text-sm font-bold rounded-xl transition-colors shadow-2xs flex items-center justify-center space-x-2 cursor-pointer"
          >
            <Stethoscope :size="16" />
            <span>Edit Medical Info</span>
          </button>
          <button
            type="button"
            @click="$emit('edit')"
            class="px-5 py-2.5 bg-[#00a67e] hover:bg-[#008a61] text-white text-sm font-bold rounded-xl transition-colors shadow-sm flex items-center justify-center space-x-2 cursor-pointer"
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-edit-2"><path d="M17 3a2.828 2.828 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5L17 3z"></path></svg>
            <span>Edit Patient</span>
          </button>
          <button
            type="button"
            @click="$emit('edit-room', patient)"
            class="px-4 py-2.5 bg-teal-50 hover:bg-teal-100 text-teal-800 border border-teal-200 text-sm font-bold rounded-xl transition-colors shadow-2xs flex items-center justify-center space-x-2 cursor-pointer"
          >
            <BedDouble :size="16" />
            <span>Edit Room Information</span>
          </button>
        </div>
      </div>
    </div>
  </transition>
</Teleport>
</template>

<script setup>
import { ref } from 'vue';
import { User, X, History, ChevronDown, FileText, Stethoscope, BedDouble } from 'lucide-vue-next';
import { formatDateTime } from '@/utils/dateFormatter';

const expandedHistories = ref({});

const toggleHistoryDropdown = (id) => {
  expandedHistories.value = {
    ...expandedHistories.value,
    [id]: !expandedHistories.value[id]
  };
};

defineProps({
  show: {
    type: Boolean,
    default: false
  },
  patient: {
    type: Object,
    default: null
  }
});

defineEmits(['close', 'edit', 'edit-medical', 'edit-room']);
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
