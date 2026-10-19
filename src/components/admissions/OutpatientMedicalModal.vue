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
      <div v-if="show && record" class="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6">
        <!-- Backdrop -->
        <div class="fixed inset-0 bg-gray-900/40 backdrop-blur-sm" @click="$emit('close')"></div>

        <!-- Modal Dialog -->
        <div class="bg-white rounded-2xl shadow-xl w-full max-w-3xl max-h-[90vh] flex flex-col relative z-10 overflow-hidden border border-gray-100">
          
          <!-- Header -->
          <div class="px-6 md:px-8 py-5 border-b border-gray-100 flex items-center justify-between bg-white shrink-0">
            <div class="flex items-center space-x-3">
              <div class="w-10 h-10 rounded-xl bg-[#e6f4f1] text-[#00a67e] flex items-center justify-center font-bold">
                <FileText :size="20" />
              </div>
              <div>
                <div class="flex items-center space-x-2">
                  <h2 class="text-lg md:text-xl font-bold text-gray-800">Outpatient Medical Information</h2>
                  <span class="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-gray-100 text-gray-600 border border-gray-200">
                    Read-Only
                  </span>
                </div>
                <p class="text-xs text-gray-500 mt-0.5">
                  Historical medical record for outpatient visit on {{ formatDateTime(record.admission_date) }}
                </p>
              </div>
            </div>
            <button @click="$emit('close')" class="text-gray-400 hover:text-gray-600 p-2 rounded-full hover:bg-gray-100 transition-colors">
              <X :size="20" />
            </button>
          </div>

          <!-- Body -->
          <div class="px-6 md:px-8 py-6 overflow-y-auto flex-1 bg-gray-50/40 custom-scrollbar space-y-6">

            <!-- Section 1: Patient Information -->
            <section class="bg-white p-5 rounded-2xl border border-gray-100 shadow-xs">
              <h3 class="text-xs font-bold text-gray-800 uppercase tracking-wider mb-4 flex items-center">
                <span class="w-2 h-2 rounded-full bg-blue-500 mr-2"></span>
                Patient Information
              </h3>
              <div class="grid grid-cols-2 sm:grid-cols-4 gap-4">
                <div>
                  <span class="block text-[11px] font-bold text-gray-400 uppercase">Patient ID</span>
                  <span class="text-sm font-bold text-gray-800 font-mono mt-0.5 block">
                    PAT-{{ String(record.patient_id).padStart(4, '0') }}
                  </span>
                </div>
                <div>
                  <span class="block text-[11px] font-bold text-gray-400 uppercase">Full Name</span>
                  <span class="text-sm font-bold text-gray-800 mt-0.5 block">
                    {{ record.patient_name || valueOrNotRecorded('') }}
                  </span>
                </div>
                <div>
                  <span class="block text-[11px] font-bold text-gray-400 uppercase">Age</span>
                  <span class="text-sm font-bold text-gray-800 mt-0.5 block">
                    {{ record.age !== null && record.age !== undefined ? record.age + ' yrs old' : 'Not Recorded' }}
                  </span>
                </div>
                <div>
                  <span class="block text-[11px] font-bold text-gray-400 uppercase">Sex / Gender</span>
                  <span class="text-sm font-bold text-gray-800 mt-0.5 block">
                    {{ record.gender || 'Not Recorded' }}
                  </span>
                </div>
              </div>
            </section>

            <!-- Section 2: Medical Information -->
            <section class="bg-white p-5 rounded-2xl border border-gray-100 shadow-xs space-y-4">
              <h3 class="text-xs font-bold text-gray-800 uppercase tracking-wider mb-2 flex items-center">
                <span class="w-2 h-2 rounded-full bg-emerald-500 mr-2"></span>
                Medical Information
              </h3>

              <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                <!-- Chief Complaint -->
                <div>
                  <span class="block text-[11px] font-bold text-gray-500 uppercase mb-1">Chief Complaint</span>
                  <div class="p-3.5 rounded-xl border text-sm" :class="record.chief_complaint ? 'bg-amber-50/70 border-amber-200 text-amber-950 font-medium' : 'bg-gray-50 border-gray-200 text-gray-400 italic'">
                    {{ record.chief_complaint || 'Not Recorded' }}
                  </div>
                </div>

                <!-- Diagnosis -->
                <div>
                  <span class="block text-[11px] font-bold text-gray-500 uppercase mb-1">Primary Diagnosis</span>
                  <div class="p-3.5 rounded-xl border text-sm" :class="record.condition ? 'bg-emerald-50/70 border-emerald-200 text-[#007a5e] font-bold' : 'bg-gray-50 border-gray-200 text-gray-400 italic'">
                    {{ record.condition || 'Not Recorded' }}
                  </div>
                </div>
              </div>

              <!-- Attending Physician & Allergies -->
              <div class="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
                <div>
                  <span class="block text-[11px] font-bold text-gray-500 uppercase mb-1">Attending Physician</span>
                  <div class="flex items-center space-x-2 text-sm text-gray-800 font-semibold p-2.5 rounded-xl bg-gray-50 border border-gray-200">
                    <Stethoscope :size="16" class="text-blue-600 shrink-0" />
                    <span>{{ record.attending_physician || 'Not Recorded' }}</span>
                  </div>
                </div>

                <div>
                  <span class="block text-[11px] font-bold text-gray-500 uppercase mb-1">Known Allergies</span>
                  <div class="flex items-center space-x-2 text-sm p-2.5 rounded-xl border" :class="record.allergies ? 'bg-red-50/70 border-red-200 text-red-700 font-semibold' : 'bg-gray-50 border-gray-200 text-gray-500'">
                    <AlertTriangle v-if="record.allergies" :size="16" class="text-red-500 shrink-0" />
                    <span>{{ record.allergies || 'Not Recorded' }}</span>
                  </div>
                </div>
              </div>

              <!-- Medical Notes / Assessment by Doctor -->
              <div>
                <div class="flex items-center justify-between mb-1">
                  <span class="text-[11px] font-bold text-gray-500 uppercase">Medical Notes & Clinical Assessment (Doctor)</span>
                  <span v-if="record.attending_physician" class="text-[10px] text-gray-400">Recorded by {{ record.attending_physician }}</span>
                </div>
                <div class="p-3.5 rounded-xl border text-sm leading-relaxed" :class="record.medical_notes ? 'bg-blue-50/50 border-blue-200 text-gray-800' : 'bg-gray-50 border-gray-200 text-gray-400 italic'">
                  <div v-if="record.medical_notes" class="whitespace-pre-line font-medium text-xs md:text-sm">
                    {{ record.medical_notes }}
                  </div>
                  <span v-else>Not Recorded</span>
                </div>
              </div>

              <!-- Other Medical Details (Vitals / Baseline) -->
              <div class="pt-2 border-t border-gray-100">
                <div class="flex items-center justify-between mb-2">
                  <span class="block text-[11px] font-bold text-gray-400 uppercase">Other Clinical Baseline Information</span>
                  <span v-if="hasComorbidities" class="text-[10px] text-gray-400 font-medium hidden sm:inline">
                    Click Co-morbidities to view all details
                  </span>
                </div>
                <div class="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <div class="p-2.5 rounded-xl bg-gray-50 border border-gray-100 text-center">
                    <span class="text-[10px] uppercase font-bold text-gray-400 block">Height</span>
                    <span class="text-xs font-bold text-gray-700 mt-0.5 block">
                      {{ record.height ? record.height + ' cm' : 'Not Recorded' }}
                    </span>
                  </div>
                  <div class="p-2.5 rounded-xl bg-gray-50 border border-gray-100 text-center">
                    <span class="text-[10px] uppercase font-bold text-gray-400 block">Weight</span>
                    <span class="text-xs font-bold text-gray-700 mt-0.5 block">
                      {{ record.weight ? record.weight + ' kg' : 'Not Recorded' }}
                    </span>
                  </div>
                  <div class="p-2.5 rounded-xl bg-gray-50 border border-gray-100 text-center">
                    <span class="text-[10px] uppercase font-bold text-gray-400 block">Blood Type</span>
                    <span class="text-xs font-bold text-red-600 mt-0.5 block">
                      {{ record.blood_type || 'Not Recorded' }}
                    </span>
                  </div>
                  
                  <!-- Co-morbidities Dropdown Box -->
                  <div class="relative" ref="comorbiditiesDropdownRef">
                    <button
                      type="button"
                      @click="toggleComorbiditiesDropdown"
                      :disabled="!hasComorbidities"
                      class="w-full h-full p-2.5 rounded-xl border text-center transition-all flex flex-col justify-between items-center group focus:outline-none"
                      :class="[
                        hasComorbidities 
                          ? 'bg-gray-50 hover:bg-emerald-50/50 border-gray-200 hover:border-emerald-300 cursor-pointer shadow-2xs' 
                          : 'bg-gray-50 border-gray-100 cursor-default',
                        comorbiditiesDropdownOpen ? 'ring-2 ring-emerald-500/20 border-emerald-500 bg-emerald-50/40' : ''
                      ]"
                      :title="hasComorbidities ? 'Click to view all co-morbidities' : 'No co-morbidities recorded'"
                    >
                      <div class="w-full flex items-center justify-center space-x-1">
                        <span class="text-[10px] uppercase font-bold text-gray-400 group-hover:text-gray-600 transition-colors">Co-morbidities</span>
                        <ChevronDown 
                          v-if="hasComorbidities" 
                          :size="12" 
                          class="text-gray-400 group-hover:text-emerald-600 transition-transform duration-200" 
                          :class="{ 'rotate-180 text-emerald-600': comorbiditiesDropdownOpen }" 
                        />
                      </div>
                      <div class="w-full flex items-center justify-center space-x-1 mt-0.5">
                        <span class="text-xs font-bold text-gray-700 truncate max-w-[100px] sm:max-w-[110px]" :title="record.comorbidities">
                          {{ record.comorbidities || 'Not Recorded' }}
                        </span>
                        <span 
                          v-if="parsedComorbidities.length > 1" 
                          class="shrink-0 text-[10px] font-extrabold px-1.5 py-0.2 rounded-full bg-emerald-100 text-emerald-800 leading-none"
                        >
                          +{{ parsedComorbidities.length - 1 }}
                        </span>
                      </div>
                    </button>

                    <!-- Dropdown Menu Popover -->
                    <transition
                      enter-active-class="transition duration-150 ease-out"
                      enter-from-class="opacity-0 scale-95 translate-y-1"
                      enter-to-class="opacity-100 scale-100 translate-y-0"
                      leave-active-class="transition duration-100 ease-in"
                      leave-from-class="opacity-100 scale-100 translate-y-0"
                      leave-to-class="opacity-0 scale-95 translate-y-1"
                    >
                      <div
                        v-if="comorbiditiesDropdownOpen && hasComorbidities"
                        class="absolute right-0 top-full mt-2 w-72 sm:w-80 max-w-[90vw] bg-white rounded-2xl shadow-2xl border border-gray-200/90 p-4 z-50 text-left"
                      >
                        <!-- Dropdown Header -->
                        <div class="flex items-center justify-between pb-2.5 mb-2.5 border-b border-gray-100">
                          <div class="flex items-center space-x-2">
                            <div class="w-6 h-6 rounded-lg bg-emerald-100 text-emerald-700 flex items-center justify-center">
                              <Activity :size="14" />
                            </div>
                            <div>
                              <h4 class="text-xs font-bold text-gray-800">Co-morbidities</h4>
                              <p class="text-[10px] text-gray-400 leading-none">Underlying Conditions</p>
                            </div>
                          </div>
                          <div class="flex items-center space-x-1.5">
                            <span class="text-[10px] font-extrabold px-2 py-0.5 bg-emerald-50 text-emerald-700 rounded-full border border-emerald-200">
                              {{ parsedComorbidities.length }} {{ parsedComorbidities.length === 1 ? 'Condition' : 'Conditions' }}
                            </span>
                            <button
                              type="button"
                              @click.stop="comorbiditiesDropdownOpen = false"
                              class="text-gray-400 hover:text-gray-600 p-1 rounded-lg hover:bg-gray-100 transition-colors"
                              title="Close"
                            >
                              <X :size="14" />
                            </button>
                          </div>
                        </div>

                        <!-- Parsed List of Conditions -->
                        <div class="space-y-1.5 max-h-52 overflow-y-auto custom-scrollbar pr-1">
                          <div
                            v-for="(item, index) in parsedComorbidities"
                            :key="index"
                            class="flex items-start space-x-2.5 p-2 rounded-xl bg-gray-50 hover:bg-emerald-50/50 border border-gray-100 transition-colors"
                          >
                            <span class="w-2 h-2 rounded-full bg-emerald-500 mt-1.5 shrink-0"></span>
                            <span class="text-xs font-semibold text-gray-800 leading-snug break-words">
                              {{ item }}
                            </span>
                          </div>
                        </div>

                        <!-- Full Recorded String (if long) -->
                        <div v-if="record.comorbidities && record.comorbidities.length > 25" class="mt-3 pt-2.5 border-t border-gray-100">
                          <span class="block text-[9px] uppercase font-bold text-gray-400 mb-1">Complete Clinical Text</span>
                          <p class="text-xs text-gray-700 bg-gray-50 p-2.5 rounded-xl border border-gray-200 leading-relaxed break-words font-medium">
                            {{ record.comorbidities }}
                          </p>
                        </div>
                      </div>
                    </transition>
                  </div>
                </div>
              </div>
            </section>

            <!-- Section 3: Admission Information -->
            <section class="bg-white p-5 rounded-2xl border border-gray-100 shadow-xs">
              <h3 class="text-xs font-bold text-gray-800 uppercase tracking-wider mb-4 flex items-center">
                <span class="w-2 h-2 rounded-full bg-purple-500 mr-2"></span>
                Admission Information
              </h3>
              <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div>
                  <span class="block text-[11px] font-bold text-gray-400 uppercase">Admission Type</span>
                  <span class="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-bold bg-blue-50 text-blue-700 border border-blue-200 mt-1">
                    {{ record.admission_type || 'Outpatient' }}
                  </span>
                </div>
                <div>
                  <span class="block text-[11px] font-bold text-gray-400 uppercase">Admission Date & Time</span>
                  <span class="text-xs font-bold text-gray-800 mt-1 block">
                    {{ formatDateTime(record.admission_date) }}
                  </span>
                </div>
                <div>
                  <span class="block text-[11px] font-bold text-gray-400 uppercase">Discharge Date & Time</span>
                  <span class="text-xs font-bold text-gray-800 mt-1 block">
                    {{ formatDateTime(record.discharge_date) }}
                  </span>
                </div>
                <div>
                  <span class="block text-[11px] font-bold text-gray-400 uppercase">Admission Status</span>
                  <span class="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-bold bg-gray-100 text-gray-700 border border-gray-200 mt-1">
                    <span class="w-1.5 h-1.5 rounded-full bg-gray-400 mr-1.5"></span>
                    {{ record.status || 'Discharged' }}
                  </span>
                </div>
              </div>
            </section>

          </div>

          <!-- Footer -->
          <div class="px-6 md:px-8 py-4 border-t border-gray-100 bg-white shrink-0 flex items-center justify-between">
            <span class="text-xs text-gray-400">
              Medical record strictly preserved from visit #{{ record.admission_id }}.
            </span>
            <button
              type="button"
              @click="$emit('close')"
              class="px-5 py-2 text-xs font-bold text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-xl transition-colors"
            >
              Close
            </button>
          </div>

        </div>
      </div>
    </transition>
  </Teleport>
</template>

<script setup>
import { ref, computed, watch, onMounted, onUnmounted } from 'vue';
import { FileText, X, Stethoscope, AlertTriangle, ChevronDown, Activity } from 'lucide-vue-next';

const props = defineProps({
  show: {
    type: Boolean,
    default: false
  },
  record: {
    type: Object,
    default: null
  }
});

defineEmits(['close']);

const comorbiditiesDropdownRef = ref(null);
const comorbiditiesDropdownOpen = ref(false);

const hasComorbidities = computed(() => {
  if (!props.record?.comorbidities) return false;
  const raw = String(props.record.comorbidities).trim().toLowerCase();
  return raw !== '' && raw !== 'not recorded' && raw !== 'none' && raw !== 'n/a' && raw !== 'none reported';
});

const parsedComorbidities = computed(() => {
  if (!props.record?.comorbidities) return [];
  const raw = String(props.record.comorbidities).trim();
  if (!hasComorbidities.value) return [];
  return raw
    .split(/[,;\n•]+/)
    .map(s => s.trim())
    .filter(Boolean);
});

function toggleComorbiditiesDropdown() {
  if (!hasComorbidities.value) return;
  comorbiditiesDropdownOpen.value = !comorbiditiesDropdownOpen.value;
}

function handleClickOutside(e) {
  if (comorbiditiesDropdownRef.value && !comorbiditiesDropdownRef.value.contains(e.target)) {
    comorbiditiesDropdownOpen.value = false;
  }
}

watch(() => props.show, (newVal) => {
  if (!newVal) {
    comorbiditiesDropdownOpen.value = false;
  }
});

watch(() => props.record, () => {
  comorbiditiesDropdownOpen.value = false;
});

onMounted(() => {
  window.addEventListener('click', handleClickOutside);
});

onUnmounted(() => {
  window.removeEventListener('click', handleClickOutside);
});

function valueOrNotRecorded(val) {
  if (val === null || val === undefined || String(val).trim() === '') {
    return 'Not Recorded';
  }
  return val;
}

function formatDateTime(dateStr) {
  if (!dateStr) return 'Not Recorded';
  try {
    const str = String(dateStr).includes(' ') && !String(dateStr).includes('T') ? String(dateStr).replace(' ', 'T') : dateStr;
    const d = new Date(str);
    if (isNaN(d.getTime())) return 'Not Recorded';
    const datePart = d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
    const timePart = d.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true });
    return `${datePart} · ${timePart}`;
  } catch (e) {
    return 'Not Recorded';
  }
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
