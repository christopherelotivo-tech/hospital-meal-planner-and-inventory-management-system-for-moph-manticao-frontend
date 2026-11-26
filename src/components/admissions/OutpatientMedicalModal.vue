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
        <div class="bg-white rounded-2xl shadow-xl w-full max-w-5xl xl:max-w-6xl max-h-[92vh] flex flex-col relative z-10 overflow-hidden border border-gray-100">
          
          <!-- Header -->
          <div class="px-6 md:px-8 py-5 border-b border-gray-100 flex items-center justify-between bg-white shrink-0">
            <div class="flex items-center space-x-3">
              <div class="w-10 h-10 rounded-xl bg-[#e6f4f1] text-[#00a67e] flex items-center justify-center font-bold">
                <FileText :size="20" />
              </div>
              <div>
                <div class="flex items-center space-x-2 flex-wrap gap-y-1">
                  <h2 class="text-lg md:text-xl font-bold text-gray-800">Medical Information History and Patient History</h2>
                  <!-- Patient Status Badge: Active vs Discharged -->
                  <span
                    class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold shadow-2xs"
                    :class="isPatientActive ? 'bg-emerald-50 text-[#007a5e] border border-emerald-300' : 'bg-gray-100 text-gray-700 border border-gray-300'"
                  >
                    <span
                      class="w-2 h-2 rounded-full mr-1.5"
                      :class="isPatientActive ? 'bg-emerald-500 animate-pulse' : 'bg-gray-400'"
                    ></span>
                    {{ isPatientActive ? 'Active / Admitted' : 'Discharged' }}
                  </span>
                  <span class="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-gray-100 text-gray-600 border border-gray-200">
                    Preserved Record
                  </span>
                </div>
                <p class="text-xs text-gray-500 mt-0.5">
                  Complete medical information history, patient history, doctor's diet prescriptions, previous admissions, and recorded activity changes for {{ record.patient_name }}
                </p>
              </div>
            </div>
            <button @click="$emit('close')" class="text-gray-400 hover:text-gray-600 p-2 rounded-full hover:bg-gray-100 transition-colors cursor-pointer">
              <X :size="20" />
            </button>
          </div>

          <!-- Section Switcher Tabs -->
          <div class="px-6 md:px-8 py-2.5 bg-gray-50/80 border-b border-gray-100 flex flex-wrap items-center gap-2 shrink-0">
            <button
              @click="activeTab = 'all'"
              type="button"
              class="px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center space-x-1.5 shrink-0"
              :class="activeTab === 'all' ? 'bg-white text-gray-900 shadow-xs border border-gray-200' : 'text-gray-500 hover:text-gray-800 hover:bg-gray-200/50'"
            >
              <FileText :size="13" class="text-blue-600" />
              <span>Complete Overview</span>
            </button>
            <button
              @click="activeTab = 'history'"
              type="button"
              class="px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center space-x-1.5 shrink-0"
              :class="activeTab === 'history' ? 'bg-white text-emerald-800 shadow-xs border border-emerald-200' : 'text-gray-500 hover:text-gray-800 hover:bg-gray-200/50'"
            >
              <History :size="13" class="text-[#00a67e]" />
              <span>Patient History</span>
            </button>
            <button
              @click="activeTab = 'admissions'"
              type="button"
              class="px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center space-x-1.5 shrink-0"
              :class="activeTab === 'admissions' ? 'bg-white text-indigo-800 shadow-xs border border-indigo-200' : 'text-gray-500 hover:text-gray-800 hover:bg-gray-200/50'"
            >
              <History :size="13" class="text-indigo-600" />
              <span>Previous Admissions ({{ (record.all_admissions || []).length }})</span>
            </button>
            <button
              @click="activeTab = 'doctor_history'"
              type="button"
              class="px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center space-x-1.5 shrink-0"
              :class="activeTab === 'doctor_history' ? 'bg-white text-emerald-800 shadow-xs border border-emerald-200' : 'text-gray-500 hover:text-gray-800 hover:bg-gray-200/50'"
            >
              <UserCheck :size="13" class="text-emerald-600" />
              <span>Doctor History ({{ (record.doctor_histories || []).length }})</span>
            </button>
            <button
              @click="activeTab = 'activities'"
              type="button"
              class="px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center space-x-1.5 shrink-0"
              :class="activeTab === 'activities' ? 'bg-white text-amber-800 shadow-xs border border-amber-200' : 'text-gray-500 hover:text-gray-800 hover:bg-gray-200/50'"
            >
              <Activity :size="13" class="text-amber-600" />
              <span>Recorded Activities ({{ (record.activity_logs || []).length }})</span>
            </button>
          </div>

          <!-- Body -->
          <div class="px-6 md:px-8 py-6 overflow-y-auto flex-1 bg-gray-50/40 custom-scrollbar space-y-6">

            <!-- Section 1: Patient Information (Always Visible) -->
            <section class="bg-white p-5 rounded-2xl border border-gray-100 shadow-xs">
              <h3 class="text-xs font-bold text-gray-800 uppercase tracking-wider mb-4 flex items-center">
                <span class="w-2 h-2 rounded-full bg-blue-500 mr-2"></span>
                Patient Demographics & Identification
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

              <!-- Contact & Address Details (if recorded) -->
              <div v-if="record.contact_number || record.address || record.emergency_contact_name" class="mt-4 pt-3.5 border-t border-gray-100 grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                <div>
                  <span class="block text-[10px] font-bold text-gray-400 uppercase">Contact Number</span>
                  <span class="text-gray-700 font-medium mt-0.5 block">{{ record.contact_number || 'Not Recorded' }}</span>
                </div>
                <div>
                  <span class="block text-[10px] font-bold text-gray-400 uppercase">Address</span>
                  <span class="text-gray-700 font-medium mt-0.5 block break-words" :title="record.address">{{ record.address || 'Not Recorded' }}</span>
                </div>
                <div>
                  <span class="block text-[10px] font-bold text-gray-400 uppercase">Emergency Contact</span>
                  <span class="text-gray-700 font-medium mt-0.5 block">
                    {{ record.emergency_contact_name ? record.emergency_contact_name + (record.emergency_contact_rel ? ' (' + record.emergency_contact_rel + ')' : '') : 'Not Recorded' }}
                  </span>
                </div>
              </div>
            </section>

            <!-- Section 2: Medical Information (Clinical Baseline) -->
            <section
              v-if="activeTab === 'all' || activeTab === 'history' || activeTab === 'medical'"
              class="bg-white p-5 rounded-2xl border border-gray-100 shadow-xs space-y-4"
            >
              <h3 class="text-xs font-bold text-gray-800 uppercase tracking-wider mb-2 flex items-center">
                <span class="w-2 h-2 rounded-full bg-emerald-500 mr-2"></span>
                Medical Information & Clinical Baseline
              </h3>

              <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                <!-- Chief Complaint -->
                <div>
                  <span class="block text-[11px] font-bold text-gray-500 uppercase mb-1">Chief Complaint</span>
                  <div class="p-3.5 rounded-xl border text-sm" :class="record.chief_complaint ? 'bg-amber-50/70 border-amber-200 text-amber-950 font-medium' : 'bg-gray-50 border-gray-200 text-gray-400 italic'">
                    {{ record.chief_complaint || 'Not Recorded' }}
                    <p v-if="record.chief_complaint_details" class="text-xs font-normal text-amber-800 mt-1">
                      Details: {{ record.chief_complaint_details }}
                    </p>
                  </div>
                </div>

                <!-- Diagnosis -->
                <div>
                  <span class="block text-[11px] font-bold text-gray-500 uppercase mb-1">Primary Admitting Diagnosis</span>
                  <div class="p-3.5 rounded-xl border text-sm" :class="record.condition ? 'bg-emerald-50/70 border-emerald-200 text-[#007a5e] font-bold' : 'bg-gray-50 border-gray-200 text-gray-400 italic'">
                    {{ record.condition || 'Not Recorded' }}
                  </div>
                </div>

                <!-- Symptoms -->
                <div class="md:col-span-2">
                  <span class="block text-[11px] font-bold text-gray-500 uppercase mb-1">Symptoms</span>
                  <div class="p-3 rounded-xl border text-sm" :class="record.symptoms ? 'bg-gray-50 border-gray-200 text-gray-800 font-medium' : 'bg-gray-50 border-gray-200 text-gray-400 italic'">
                    {{ record.symptoms || 'None Reported' }}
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

              <!-- Doctor's Diet Prescription & Clinical Dietary Orders -->
              <div class="rounded-2xl border transition-all overflow-hidden" :class="latestPrescription ? 'bg-gradient-to-br from-emerald-50/50 via-white to-white border-emerald-200 shadow-xs' : 'bg-gray-50/70 border-gray-200'">
                <!-- Card Header -->
                <div class="px-5 py-3 border-b flex items-center justify-between" :class="latestPrescription ? 'border-emerald-100 bg-emerald-100/30' : 'border-gray-200 bg-gray-100/50'">
                  <div class="flex items-center space-x-2.5">
                    <div class="w-8 h-8 rounded-xl flex items-center justify-center font-bold" :class="latestPrescription ? 'bg-[#00a67e] text-white shadow-2xs' : 'bg-gray-200 text-gray-500'">
                      <Utensils :size="15" />
                    </div>
                    <div>
                      <div class="flex items-center space-x-2">
                        <h4 class="text-xs font-bold uppercase tracking-wider" :class="latestPrescription ? 'text-emerald-950' : 'text-gray-700'">
                          Doctor's Diet Prescription & Clinical Dietary Orders
                        </h4>
                        <span v-if="latestPrescription" class="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-200">
                          {{ latestPrescription.status || 'Active Rx' }}
                        </span>
                        <span v-else class="px-2 py-0.5 rounded-full text-[10px] font-medium bg-amber-50 text-amber-700 border border-amber-200">
                          Pending Doctor Rx
                        </span>
                      </div>
                      <p class="text-[11px]" :class="latestPrescription ? 'text-emerald-700/80' : 'text-gray-500'">
                        Direct dietary prescription and meal orders recorded by the attending doctor
                      </p>
                    </div>
                  </div>

                  <span v-if="parsedPrescriptions.length > 1" class="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-200">
                    {{ parsedPrescriptions.length }} Prescriptions On File
                  </span>
                </div>

                <!-- Card Body -->
                <div class="p-4 sm:p-5">
                  <div v-if="latestPrescription" class="space-y-4">
                    <div class="grid grid-cols-1 md:grid-cols-3 gap-3">
                      <!-- Diet Type -->
                      <div class="p-3 bg-white rounded-xl border border-emerald-200/80 shadow-2xs">
                        <span class="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1">Prescribed Diet Type</span>
                        <div class="text-sm font-bold text-[#007a5e] leading-snug">
                          {{ latestPrescription.dietType || latestPrescription.diet_type || 'Regular Diet' }}
                        </div>
                      </div>

                      <!-- Prescribing Physician -->
                      <div class="p-3 bg-white rounded-xl border border-emerald-200/80 shadow-2xs">
                        <span class="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1">Prescribing Doctor</span>
                        <div class="flex items-center space-x-1.5 text-xs font-bold text-gray-800">
                          <Stethoscope :size="14" class="text-blue-600 shrink-0" />
                          <span>{{ latestPrescription.doctorName || latestPrescription.doctor_name || record.attending_physician || 'Attending Doctor' }}</span>
                        </div>
                        <span v-if="latestPrescription.id" class="text-[10px] font-mono text-gray-400 block mt-0.5">
                          Ref: {{ latestPrescription.id }}
                        </span>
                      </div>

                      <!-- Date & Time Prescribed -->
                      <div class="p-3 bg-white rounded-xl border border-emerald-200/80 shadow-2xs">
                        <span class="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1">Date & Time Prescribed</span>
                        <div class="text-xs font-bold text-gray-800">
                          {{ formatDateTime(latestPrescription.createdAt || latestPrescription.created_at || latestPrescription.updatedAt) }}
                        </div>
                        <span class="text-[10px] text-emerald-600 font-medium block mt-0.5">
                          Synchronized with Dietary System
                        </span>
                      </div>
                    </div>

                    <!-- Medical Orders & Feeding Instructions -->
                    <div class="grid grid-cols-1 md:grid-cols-2 gap-3">
                      <div>
                        <span class="block text-[11px] font-bold text-gray-600 uppercase mb-1">Doctor's Medical Orders</span>
                        <div class="p-3 rounded-xl bg-white border border-emerald-200/70 text-xs text-gray-800 font-medium leading-relaxed whitespace-pre-wrap min-h-[50px]">
                          {{ latestPrescription.medicalOrders || latestPrescription.medical_orders || 'No specific clinical medical orders specified.' }}
                        </div>
                      </div>

                      <div>
                        <span class="block text-[11px] font-bold text-gray-600 uppercase mb-1">Feeding Instructions</span>
                        <div class="p-3 rounded-xl bg-white border border-emerald-200/70 text-xs text-gray-800 font-medium leading-relaxed whitespace-pre-wrap min-h-[50px]">
                          {{ latestPrescription.feedingInstructions || latestPrescription.feeding_instructions || 'Standard meal tray serving.' }}
                        </div>
                      </div>
                    </div>

                    <!-- Prescribed Restrictions & Allergies tags -->
                    <div v-if="(latestPrescription.restrictions && latestPrescription.restrictions.length > 0) || (latestPrescription.allergies && latestPrescription.allergies.length > 0)" class="pt-2 border-t border-emerald-100 flex flex-wrap gap-4 text-xs">
                      <div v-if="latestPrescription.restrictions && latestPrescription.restrictions.length > 0" class="flex items-center space-x-1.5">
                        <span class="text-[10px] font-bold text-gray-400 uppercase">Prescribed Restrictions:</span>
                        <div class="flex flex-wrap gap-1">
                          <span v-for="(r, i) in (Array.isArray(latestPrescription.restrictions) ? latestPrescription.restrictions : [latestPrescription.restrictions])" :key="i" class="px-2 py-0.5 rounded-md bg-amber-50 text-amber-800 border border-amber-200 text-[10px] font-semibold">
                            {{ r }}
                          </span>
                        </div>
                      </div>
                      <div v-if="latestPrescription.allergies && latestPrescription.allergies.length > 0" class="flex items-center space-x-1.5">
                        <span class="text-[10px] font-bold text-gray-400 uppercase">Prescribed Allergies:</span>
                        <div class="flex flex-wrap gap-1">
                          <span v-for="(a, i) in (Array.isArray(latestPrescription.allergies) ? latestPrescription.allergies : [latestPrescription.allergies])" :key="i" class="px-2 py-0.5 rounded-md bg-rose-50 text-rose-800 border border-rose-200 text-[10px] font-semibold">
                            {{ a }}
                          </span>
                        </div>
                      </div>
                    </div>

                    <!-- Prescription History if multiple updates occurred -->
                    <div v-if="parsedPrescriptions.length > 1" class="pt-3 border-t border-emerald-100">
                      <button
                        type="button"
                        @click="showAllPrescriptions = !showAllPrescriptions"
                        class="text-xs font-bold text-emerald-700 hover:text-emerald-900 flex items-center space-x-1.5 cursor-pointer"
                      >
                        <span>{{ showAllPrescriptions ? 'Hide Past Prescriptions' : 'View Previous Prescription Updates (' + (parsedPrescriptions.length - 1) + ' prior)' }}</span>
                        <ChevronDown :size="13" class="transition-transform duration-200" :class="{ 'rotate-180': showAllPrescriptions }" />
                      </button>

                      <div v-if="showAllPrescriptions" class="mt-3 space-y-2">
                        <div
                          v-for="(rx, idx) in parsedPrescriptions.slice(0, -1).reverse()"
                          :key="rx.id || idx"
                          class="p-3 bg-white/80 rounded-xl border border-gray-200 text-xs space-y-1"
                        >
                          <div class="flex items-center justify-between">
                            <span class="font-bold text-gray-800">{{ rx.dietType || rx.diet_type || 'Diet' }}</span>
                            <span class="text-[10px] text-gray-400 font-mono">{{ formatDateTime(rx.createdAt || rx.created_at) }}</span>
                          </div>
                          <p class="text-[11px] text-gray-600">
                            Prescribed by <strong class="text-gray-700">{{ rx.doctorName || rx.doctor_name || 'Doctor' }}</strong>: {{ rx.medicalOrders || rx.medical_orders || 'No specific orders' }}
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>

                  <!-- Empty State -->
                  <div v-else class="py-4 text-center">
                    <div class="w-9 h-9 rounded-full bg-gray-100 text-gray-400 flex items-center justify-center mx-auto mb-2">
                      <Utensils :size="16" />
                    </div>
                    <h5 class="text-xs font-bold text-gray-700">No Doctor's Diet Prescription Recorded Yet</h5>
                    <p class="text-[11px] text-gray-400 max-w-md mx-auto mt-0.5">
                      The attending doctor has not yet submitted a clinical diet prescription for this patient.
                    </p>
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
                          :class="{'rotate-180 text-emerald-600': comorbiditiesDropdownOpen}" 
                        />
                      </div>
                      
                      <div class="mt-0.5 flex items-center justify-center space-x-1">
                        <span 
                          class="text-xs font-bold truncate max-w-[110px]"
                          :class="hasComorbidities ? 'text-gray-700 group-hover:text-emerald-700' : 'text-gray-400'"
                        >
                          {{ hasComorbidities ? (parsedComorbidities[0] || 'View Recorded') : 'Not Recorded' }}
                        </span>
                        <span 
                          v-if="parsedComorbidities.length > 1" 
                          class="text-[9px] font-bold px-1.5 py-0.2 rounded-full bg-emerald-100 text-emerald-800"
                        >
                          +{{ parsedComorbidities.length - 1 }}
                        </span>
                      </div>
                    </button>

                    <!-- Co-morbidities Dropdown Menu -->
                    <transition
                      enter-active-class="transition duration-150 ease-out"
                      enter-from-class="opacity-0 scale-95 -translate-y-1"
                      enter-to-class="opacity-100 scale-100 translate-y-0"
                      leave-active-class="transition duration-100 ease-in"
                      leave-from-class="opacity-100 scale-100 translate-y-0"
                      leave-to-class="opacity-0 scale-95 -translate-y-1"
                    >
                      <div
                        v-if="comorbiditiesDropdownOpen"
                        class="absolute bottom-full mb-2 right-0 sm:right-auto sm:left-1/2 sm:-translate-x-1/2 w-72 bg-white rounded-2xl shadow-xl border border-emerald-100 p-4 z-50 text-left"
                      >
                        <div class="flex items-center justify-between pb-2.5 mb-2.5 border-b border-gray-100">
                          <div class="flex items-center space-x-1.5">
                            <Activity :size="14" class="text-emerald-600" />
                            <h4 class="text-xs font-bold text-gray-800">Recorded Co-morbidities</h4>
                          </div>
                          <span class="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                            {{ parsedComorbidities.length }} Conditions
                          </span>
                        </div>

                        <!-- Tag List -->
                        <div class="space-y-1.5 max-h-48 overflow-y-auto pr-1">
                          <div
                            v-for="(item, idx) in parsedComorbidities"
                            :key="idx"
                            class="flex items-start space-x-2 p-2 rounded-xl bg-emerald-50/50 border border-emerald-100/70 text-xs text-gray-800"
                          >
                            <span class="w-1.5 h-1.5 rounded-full bg-emerald-500 mt-1.5 shrink-0"></span>
                            <span class="font-medium leading-relaxed">{{ item }}</span>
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

            <!-- Section 3: Selected Visit Details (Visit #{{ record.admission_id }}) -->
            <section
              v-if="activeTab === 'all' || activeTab === 'history'"
              class="bg-white p-5 rounded-2xl border border-gray-100 shadow-xs"
            >
              <h3 class="text-xs font-bold text-gray-800 uppercase tracking-wider mb-4 flex items-center">
                <span class="w-2 h-2 rounded-full bg-purple-500 mr-2"></span>
                Selected Visit Details (Visit #{{ record.admission_id }})
              </h3>
              <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div>
                  <span class="block text-[11px] font-bold text-gray-400 uppercase">Admission Type</span>
                  <span
                    class="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-bold mt-1"
                    :class="{
                      'bg-rose-50 text-rose-700 border border-rose-200': record.admission_type === 'Emergency',
                      'bg-emerald-50 text-emerald-700 border border-emerald-200': record.admission_type === 'Inpatient',
                      'bg-indigo-50 text-indigo-700 border border-indigo-200': record.admission_type === 'Transfer',
                      'bg-blue-50 text-blue-700 border border-blue-200': !record.admission_type || record.admission_type === 'Outpatient'
                    }"
                  >
                    {{ record.admission_type || 'Outpatient' }}
                  </span>
                </div>
                <div>
                  <span class="block text-[11px] font-bold text-gray-400 uppercase">Ward & Bed</span>
                  <span class="text-xs font-bold text-gray-800 mt-1 block">
                    {{ record.ward ? (record.ward + (record.bed_number ? ' · Bed ' + record.bed_number : '')) : 'Outpatient / N/A' }}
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
                  <span class="text-xs font-bold mt-1 block" :class="record.discharge_date ? 'text-gray-800' : 'text-emerald-600'">
                    {{ record.discharge_date ? formatDateTime(record.discharge_date) : 'Active / Admitted' }}
                  </span>
                </div>
              </div>
            </section>

            <!-- Section 4: Doctor Assignment History -->
            <section
              v-if="activeTab === 'all' || activeTab === 'history' || activeTab === 'doctor_history'"
              class="bg-white p-5 rounded-2xl border border-gray-100 shadow-xs space-y-4"
            >
              <div class="flex items-center justify-between border-b border-gray-100 pb-3">
                <div class="flex items-center space-x-2">
                  <span class="w-2 h-2 rounded-full bg-emerald-500"></span>
                  <h3 class="text-xs font-bold text-gray-800 uppercase tracking-wider">
                    Doctor Assignment History
                  </h3>
                </div>
                <span class="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                  {{ (record.doctor_histories || []).length }} Recorded Assignment(s)
                </span>
              </div>

              <!-- History Table -->
              <div v-if="(record.doctor_histories || []).length > 0" class="overflow-x-auto rounded-xl border border-gray-200/70 custom-scrollbar">
                <table class="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr class="bg-gray-50/80 border-b border-gray-200 text-[10px] font-bold text-gray-500 uppercase tracking-wider">
                      <th class="px-3 py-2.5 whitespace-nowrap">Date & Time</th>
                      <th class="px-3 py-2.5 whitespace-nowrap">Previous Doctor</th>
                      <th class="px-3 py-2.5 whitespace-nowrap">Newly Assigned Doctor</th>
                      <th class="px-3 py-2.5">Reason for Reassignment</th>
                      <th class="px-3 py-2.5 whitespace-nowrap">Reassigned By</th>
                      <th class="px-3 py-2.5 text-center whitespace-nowrap">Action / Details</th>
                    </tr>
                  </thead>
                  <tbody class="divide-y divide-gray-100">
                    <template v-for="(hist, idx) in record.doctor_histories" :key="hist.id || idx">
                      <tr
                        class="hover:bg-gray-50/80 transition-colors cursor-pointer"
                        :class="{ 'bg-emerald-50/20': expandedDoctorHistIds[hist.id || idx] }"
                        @click="toggleDoctorHistDropdown(hist.id || idx)"
                      >
                        <td class="px-3 py-2.5 font-medium text-gray-700 whitespace-nowrap">
                          <div class="font-medium text-gray-800">{{ formatDatePart(hist.reassignment_date) }}</div>
                          <div class="text-[10px] text-gray-400 font-normal">{{ formatTimePart(hist.reassignment_date) }}</div>
                        </td>
                        <td class="px-3 py-2.5 text-gray-600 whitespace-nowrap">
                          <span v-if="hist.previous_doctor && hist.previous_doctor !== 'Unassigned' && hist.previous_doctor !== 'Initial Assignment'" class="font-semibold text-gray-700">
                            {{ hist.previous_doctor }}
                          </span>
                          <span v-else class="italic text-gray-400">Initial Assignment</span>
                        </td>
                        <td class="px-3 py-2.5 whitespace-nowrap">
                          <span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-50 text-emerald-800 border border-emerald-200">
                            <Stethoscope :size="11" class="mr-1 text-emerald-600" />
                            {{ hist.new_doctor }}
                          </span>
                        </td>
                        <td class="px-3 py-2.5 text-gray-700 break-words max-w-[220px]" :title="hist.reason">
                          {{ hist.reason || 'Attending physician reassignment' }}
                        </td>
                        <td class="px-3 py-2.5 text-gray-500 text-[11px] whitespace-nowrap">
                          {{ hist.reassigned_by || 'Admissions Admin' }}
                        </td>
                        <td class="px-3 py-2.5 text-center whitespace-nowrap">
                          <button
                            type="button"
                            @click.stop="toggleDoctorHistDropdown(hist.id || idx)"
                            class="inline-flex items-center space-x-1 px-2.5 py-1 rounded-lg text-[10px] font-bold border transition-all cursor-pointer"
                            :class="expandedDoctorHistIds[hist.id || idx] ? 'bg-emerald-100 text-emerald-800 border-emerald-300' : 'bg-gray-100 text-gray-600 border-gray-200 hover:bg-gray-200'"
                            title="Dropdown to view full reason and complete medical information"
                          >
                            <span>{{ expandedDoctorHistIds[hist.id || idx] ? 'Hide Details' : 'Full Reason & Info' }}</span>
                            <ChevronDown :size="12" class="transition-transform duration-200" :class="{ 'rotate-180': expandedDoctorHistIds[hist.id || idx] }" />
                          </button>
                        </td>
                      </tr>

                      <!-- DROPDOWN CONTENT: Full Reason & Full Medical Information -->
                      <tr v-if="expandedDoctorHistIds[hist.id || idx]" class="bg-gray-50/70 border-b border-gray-200">
                        <td colspan="6" class="p-4">
                          <div class="bg-white rounded-xl p-4 border border-emerald-200 shadow-xs space-y-3.5">
                            
                            <!-- 1. Full Reason for Reassignment -->
                            <div>
                              <span class="text-[10px] font-bold text-gray-500 uppercase tracking-wider block mb-1 flex items-center space-x-1">
                                <FileText :size="12" class="text-emerald-600" />
                                <span>Full Reason for Reassignment</span>
                              </span>
                              <div class="p-3 rounded-lg bg-emerald-50/30 border border-emerald-100 text-gray-800 font-medium text-xs leading-relaxed whitespace-pre-wrap">
                                {{ hist.reason || 'Attending physician reassignment' }}
                              </div>
                            </div>

                            <!-- 2. Full Medical Information -->
                            <div>
                              <span class="text-[10px] font-bold text-gray-500 uppercase tracking-wider block mb-1.5 flex items-center space-x-1">
                                <Stethoscope :size="12" class="text-[#00a67e]" />
                                <span>Full Medical Information</span>
                              </span>
                              <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5 bg-gray-50/60 p-3 rounded-xl border border-gray-200 text-xs">
                                <div class="sm:col-span-2">
                                  <span class="text-[10px] font-bold text-gray-400 uppercase block mb-0.5">Primary Admitting Diagnosis</span>
                                  <div class="text-xs font-bold text-[#00a67e] bg-emerald-50/60 p-2 rounded-lg border border-emerald-100">
                                    {{ hist.condition || record.condition || 'None Specified' }}
                                  </div>
                                </div>
                                <div class="sm:col-span-2">
                                  <span class="text-[10px] font-bold text-gray-400 uppercase block mb-0.5">Chief Complaint (Symptoms)</span>
                                  <div class="text-xs font-semibold text-amber-900 bg-amber-50/50 p-2 rounded-lg border border-amber-100">
                                    {{ hist.chief_complaint || record.chief_complaint || 'None Reported' }}
                                  </div>
                                </div>
                                <div>
                                  <span class="text-[10px] font-bold text-gray-400 uppercase block">Co-morbidities</span>
                                  <div class="text-xs font-medium text-gray-800 mt-0.5">
                                    {{ hist.comorbidities || record.comorbidities || 'None' }}
                                  </div>
                                </div>
                                <div>
                                  <span class="text-[10px] font-bold text-gray-400 uppercase block">Known Allergies</span>
                                  <div class="text-xs font-medium text-red-600 mt-0.5">
                                    {{ hist.allergies || record.allergies || 'None' }}
                                  </div>
                                </div>
                                <div>
                                  <span class="text-[10px] font-bold text-gray-400 uppercase block">Dietary Restrictions</span>
                                  <div class="text-xs font-medium text-gray-800 mt-0.5">
                                    {{ hist.dietary_restrictions || record.dietary_restrictions || 'None' }}
                                  </div>
                                </div>
                                <div>
                                  <span class="text-[10px] font-bold text-gray-400 uppercase block">Ward & Bed Assignment</span>
                                  <div class="text-xs font-medium text-gray-800 mt-0.5">
                                    {{ (hist.ward || record.ward || 'Unassigned') + (hist.bed_number || record.bed_number ? ' · Bed ' + (hist.bed_number || record.bed_number) : '') }}
                                  </div>
                                </div>
                                <div v-if="(hist.height || record.height) || (hist.weight || record.weight) || (hist.blood_type || record.blood_type)" class="sm:col-span-2 pt-2 border-t border-gray-200/60 flex flex-wrap items-center gap-4 text-[11px] text-gray-600">
                                  <span v-if="hist.height || record.height">Height: <strong>{{ hist.height || record.height }} cm</strong></span>
                                  <span v-if="hist.weight || record.weight">Weight: <strong>{{ hist.weight || record.weight }} kg</strong></span>
                                  <span v-if="hist.blood_type || record.blood_type">Blood Type: <strong class="text-red-600">{{ hist.blood_type || record.blood_type }}</strong></span>
                                  <span v-if="hist.admission_type || record.admission_type">Admission Type: <strong class="text-blue-700">{{ hist.admission_type || record.admission_type }}</strong></span>
                                </div>
                              </div>
                            </div>

                          </div>
                        </td>
                      </tr>
                    </template>
                  </tbody>
                </table>
              </div>
              <div v-else class="p-4 rounded-xl bg-gray-50 border border-gray-100 text-center text-xs text-gray-500">
                Initial assignment to <strong class="text-gray-700">{{ record.attending_physician || 'Attending Physician' }}</strong>. No reassignments recorded yet.
              </div>
            </section>

            <!-- Section 4: Complete Admissions & Discharges History -->
            <section
              v-if="activeTab === 'all' || activeTab === 'admissions'"
              class="bg-white p-5 rounded-2xl border border-gray-100 shadow-xs space-y-4"
            >
              <div class="flex items-center justify-between border-b border-gray-100 pb-3">
                <h3 class="text-xs font-bold text-gray-800 uppercase tracking-wider flex items-center">
                  <span class="w-2 h-2 rounded-full bg-indigo-500 mr-2"></span>
                  Previous Admissions & Discharges History
                </h3>
                <span class="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-indigo-50 text-indigo-700 border border-indigo-200">
                  {{ (record.all_admissions || []).length }} Total Recorded Visits
                </span>
              </div>

              <!-- Admissions Table -->
              <div v-if="(record.all_admissions || []).length > 0" class="overflow-x-auto rounded-xl border border-gray-200/70 custom-scrollbar">
                <table class="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr class="bg-gray-50/80 border-b border-gray-200 text-[10px] font-bold text-gray-500 uppercase tracking-wider">
                      <th class="px-3 py-2.5 whitespace-nowrap">Visit #</th>
                      <th class="px-2.5 py-2.5 whitespace-nowrap">Type</th>
                      <th class="px-3 py-2.5 whitespace-nowrap">Admission Date</th>
                      <th class="px-3 py-2.5 whitespace-nowrap">Discharge Date</th>
                      <th class="px-3 py-2.5 whitespace-nowrap">Location / Ward</th>
                      <th class="px-3 py-2.5 whitespace-nowrap">Physician</th>
                      <th class="px-3 py-2.5">Diagnosis</th>
                      <th class="px-3 py-2.5 text-center whitespace-nowrap">Status</th>
                    </tr>
                  </thead>
                  <tbody class="divide-y divide-gray-100">
                    <tr
                      v-for="(adm, idx) in record.all_admissions"
                      :key="adm.id || idx"
                      class="hover:bg-gray-50/60 transition-colors"
                      :class="{'bg-blue-50/30 font-medium': adm.id === record.admission_id}"
                    >
                      <td class="px-3 py-2.5 font-mono text-gray-600 font-bold whitespace-nowrap">
                        #{{ adm.id || (idx + 1) }}
                        <span v-if="adm.id === record.admission_id" class="text-[9px] text-blue-600 font-sans ml-1 font-semibold">(Selected)</span>
                      </td>
                      <td class="px-2.5 py-2.5 whitespace-nowrap">
                        <span
                          class="px-2 py-0.5 rounded-full text-[10px] font-bold inline-flex items-center"
                          :class="{
                            'bg-rose-50 text-rose-700 border border-rose-200': adm.admission_type === 'Emergency',
                            'bg-emerald-50 text-emerald-700 border border-emerald-200': adm.admission_type === 'Inpatient',
                            'bg-indigo-50 text-indigo-700 border border-indigo-200': adm.admission_type === 'Transfer',
                            'bg-blue-50 text-blue-700 border border-blue-200': !adm.admission_type || adm.admission_type === 'Outpatient'
                          }"
                        >
                          {{ adm.admission_type || 'Outpatient' }}
                        </span>
                      </td>
                      <td class="px-3 py-2.5 text-gray-700 whitespace-nowrap">
                        <div class="font-medium text-gray-800">{{ formatDatePart(adm.admission_date) }}</div>
                        <div class="text-[10px] text-gray-400 font-normal">{{ formatTimePart(adm.admission_date) }}</div>
                      </td>
                      <td class="px-3 py-2.5 whitespace-nowrap">
                        <div v-if="adm.discharge_date">
                          <div class="font-medium text-gray-800">{{ formatDatePart(adm.discharge_date) }}</div>
                          <div class="text-[10px] text-gray-400 font-normal">{{ formatTimePart(adm.discharge_date) }}</div>
                        </div>
                        <span v-else class="text-emerald-600 font-bold bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200 text-[10px] inline-flex items-center">
                          Active / Admitted
                        </span>
                      </td>
                      <td class="px-3 py-2.5 text-gray-700 font-medium">
                        {{ adm.ward ? (adm.ward + (adm.bed_number ? ' · Bed ' + adm.bed_number : '')) : 'Outpatient / N/A' }}
                      </td>
                      <td class="px-3 py-2.5 text-gray-700 font-medium">
                        {{ adm.physician || 'Not Recorded' }}
                      </td>
                      <td class="px-3 py-2.5 text-gray-700 break-words min-w-[130px] max-w-[200px]" :title="adm.condition">
                        {{ adm.condition || 'Not Recorded' }}
                      </td>
                      <td class="px-3 py-2.5 text-center whitespace-nowrap">
                        <span
                          class="px-2.5 py-0.5 rounded-full text-[10px] font-bold inline-flex items-center"
                          :class="adm.status === 'Discharged' ? 'bg-gray-100 text-gray-600 border border-gray-200' : 'bg-emerald-50 text-emerald-700 border border-emerald-200'"
                        >
                          <span class="w-1.5 h-1.5 rounded-full mr-1" :class="adm.status === 'Discharged' ? 'bg-gray-400' : 'bg-emerald-500'"></span>
                          {{ adm.status }}
                        </span>
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
              <div v-else class="p-4 rounded-xl bg-gray-50 border border-gray-100 text-center text-xs text-gray-500">
                Initial admission record for this patient.
              </div>
            </section>


            <!-- Section 6: Recorded Patient Activities -->
            <section
              v-if="activeTab === 'all' || activeTab === 'history' || activeTab === 'activities'"
              class="bg-white p-5 rounded-2xl border border-gray-100 shadow-xs space-y-4"
            >
              <div class="flex items-center justify-between border-b border-gray-100 pb-3">
                <div class="flex items-center space-x-2">
                  <span class="w-2 h-2 rounded-full bg-amber-500"></span>
                  <h3 class="text-xs font-bold text-gray-800 uppercase tracking-wider">
                    Recorded Patient Activities & Timeline
                  </h3>
                </div>
                <div class="flex items-center space-x-2">
                  <span class="text-[10px] text-gray-400 font-medium hidden sm:inline">
                    Click any activity to view detailed changes
                  </span>
                  <span class="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-50 text-amber-800 border border-amber-200">
                    {{ (record.activity_logs || []).length }} Recorded Activities
                  </span>
                </div>
              </div>

              <!-- Activity Timeline List -->
              <div v-if="(record.activity_logs || []).length > 0" class="space-y-2.5">
                <div
                  v-for="(act, idx) in record.activity_logs"
                  :key="act.id || idx"
                  class="rounded-xl border transition-all text-xs overflow-hidden"
                  :class="expandedActivityIds[act.id || idx]
                    ? 'border-amber-300 ring-2 ring-amber-500/10 bg-amber-50/20 shadow-xs'
                    : 'border-gray-100 hover:border-amber-200 bg-gray-50/50 hover:bg-white'"
                >
                  <!-- Clickable Activity Header -->
                  <div
                    @click="toggleActivityExpanded(act.id || idx)"
                    class="p-3 flex items-start space-x-3 cursor-pointer select-none transition-colors"
                  >
                    <div
                      class="w-7 h-7 rounded-lg flex items-center justify-center shrink-0 mt-0.5 font-bold shadow-2xs"
                      :class="{
                        'bg-emerald-100 text-emerald-700': act.action === 'admission' || act.action === 'admitted',
                        'bg-blue-100 text-blue-700': act.action === 'readmission' || act.action === 'readmitted',
                        'bg-purple-100 text-purple-700': act.action === 'transfer' || act.action === 'transferred',
                        'bg-amber-100 text-amber-700': act.action === 'update' || act.action === 'updated',
                        'bg-gray-100 text-gray-700': act.action === 'discharge' || act.action === 'discharged',
                        'bg-emerald-100 text-[#007a5e]': act.action === 'diet_prescribed' || act.action === 'diet_changed',
                        'bg-blue-100 text-blue-800': act.action === 'doctor_reassigned',
                        'bg-indigo-100 text-indigo-700': !['admission', 'readmission', 'transfer', 'update', 'discharge', 'diet_prescribed', 'diet_changed', 'doctor_reassigned'].includes(act.action)
                      }"
                    >
                      <Utensils v-if="act.action === 'diet_prescribed' || act.action === 'diet_changed'" :size="13" />
                      <UserCheck v-else-if="act.action === 'doctor_reassigned'" :size="13" />
                      <Activity v-else :size="13" />
                    </div>

                    <div class="flex-1 min-w-0">
                      <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-1 mb-1">
                        <div class="flex items-center space-x-2 flex-wrap">
                          <span class="font-bold text-gray-800 uppercase tracking-wider text-[11px]">
                            {{ formatActionName(act.action) }}
                          </span>
                          <span class="text-[10px] text-gray-400">
                            by <strong class="text-gray-600">{{ act.performed_by || 'Staff' }}</strong>
                          </span>
                          <span class="px-1.5 py-0.2 rounded text-[9px] font-semibold bg-gray-100 text-gray-500 uppercase tracking-wider">
                            {{ expandedActivityIds[act.id || idx] ? 'Hide Changes' : 'Click to view changes' }}
                          </span>
                        </div>
                        <div class="flex items-center space-x-2 shrink-0">
                          <span class="text-[10px] text-gray-400 font-mono">
                            {{ formatDateTime(act.created_at) }}
                          </span>
                          <ChevronDown
                            :size="14"
                            class="text-gray-400 transition-transform duration-200"
                            :class="{ 'rotate-180 text-amber-600': expandedActivityIds[act.id || idx] }"
                          />
                        </div>
                      </div>

                      <p class="text-xs text-gray-600 leading-relaxed font-medium line-clamp-1" :title="act.details">
                        {{ act.details }}
                      </p>
                    </div>
                  </div>

                  <!-- Expanded Detailed Changes Panel -->
                  <div
                    v-if="expandedActivityIds[act.id || idx]"
                    class="px-4 pb-4 pt-1 border-t border-amber-100/70 bg-white space-y-3"
                  >
                    <!-- Specific Field Changes (Before & After Table) -->
                    <div v-if="parseChangedFields(act.details).length > 0" class="space-y-2">
                      <span class="text-[10px] font-bold text-gray-500 uppercase tracking-wider block flex items-center space-x-1">
                        <FileText :size="12" class="text-amber-600" />
                        <span>Specific Parameter Changes:</span>
                      </span>
                      <div class="rounded-xl border border-gray-200 overflow-hidden divide-y divide-gray-100 text-xs">
                        <div
                          v-for="(change, cIdx) in parseChangedFields(act.details)"
                          :key="cIdx"
                          class="p-2.5 bg-gray-50/50 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                        >
                          <div class="font-bold text-gray-700 min-w-[140px]">
                            {{ change.field }}
                          </div>
                          <div class="flex items-center space-x-2 text-xs flex-wrap">
                            <span class="px-2 py-0.5 rounded bg-rose-50 text-rose-700 border border-rose-200 line-through">
                              {{ change.oldVal }}
                            </span>
                            <span class="text-gray-400 font-bold">→</span>
                            <span class="px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 border border-emerald-200 font-bold">
                              {{ change.newVal }}
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>

                    <!-- Doctor Reassignment Details -->
                    <div v-else-if="act.action === 'doctor_reassigned'" class="p-3 rounded-xl bg-blue-50/50 border border-blue-100 space-y-2 text-xs">
                      <div class="font-bold text-blue-900 flex items-center space-x-1.5">
                        <UserCheck :size="13" class="text-blue-600" />
                        <span>Attending Physician Reassignment Details</span>
                      </div>
                      <p class="text-gray-700 leading-relaxed font-medium">
                        {{ act.details }}
                      </p>
                    </div>

                    <!-- Diet Changes / Prescriptions -->
                    <div v-else-if="act.action === 'diet_changed' || act.action === 'diet_prescribed'" class="p-3 rounded-xl bg-emerald-50/50 border border-emerald-100 space-y-2 text-xs">
                      <div class="font-bold text-[#007a5e] flex items-center space-x-1.5">
                        <Utensils :size="13" />
                        <span>Doctor's Clinical Diet Prescription Order</span>
                      </div>
                      <p class="text-gray-700 leading-relaxed font-medium">
                        {{ act.details }}
                      </p>
                      <div v-if="latestPrescription" class="pt-2 border-t border-emerald-100 text-[11px] text-gray-600">
                        Current Active Diet: <strong class="text-[#007a5e]">{{ latestPrescription.dietType }}</strong>
                        <span v-if="latestPrescription.medicalOrders" class="block text-gray-500 mt-0.5">Orders: {{ latestPrescription.medicalOrders }}</span>
                      </div>
                    </div>

                    <!-- Generic Patient Record Updated Breakdown -->
                    <div v-else-if="act.action === 'update' || act.action === 'updated'" class="p-3.5 rounded-xl bg-amber-50/40 border border-amber-200/80 space-y-3 text-xs">
                      <div class="flex items-center justify-between">
                        <div class="font-bold text-amber-950 flex items-center space-x-1.5">
                          <Activity :size="13" class="text-amber-600" />
                          <span>Medical Information Record Update</span>
                        </div>
                        <span class="text-[10px] font-bold text-amber-800 bg-amber-100/80 px-2 py-0.5 rounded-full">
                          Updated by {{ act.performed_by || 'Staff' }}
                        </span>
                      </div>
                      <p class="text-gray-700 leading-relaxed font-medium">
                        {{ act.details }}
                      </p>

                      <!-- Snapshot of Updated Clinical Fields -->
                      <div class="pt-2.5 border-t border-amber-200/60">
                        <span class="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1.5">
                          Clinical Information Snapshot
                        </span>
                        <div class="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                          <div class="p-2 rounded-lg bg-white border border-gray-200">
                            <span class="text-[10px] font-bold text-gray-400 uppercase block">Primary Diagnosis</span>
                            <span class="font-bold text-emerald-800 text-xs block truncate" :title="record.condition">{{ record.condition || 'Not Recorded' }}</span>
                          </div>
                          <div class="p-2 rounded-lg bg-white border border-gray-200">
                            <span class="text-[10px] font-bold text-gray-400 uppercase block">Attending Physician</span>
                            <span class="font-bold text-gray-800 text-xs block truncate" :title="record.attending_physician">{{ record.attending_physician || 'Not Recorded' }}</span>
                          </div>
                          <div class="p-2 rounded-lg bg-white border border-gray-200">
                            <span class="text-[10px] font-bold text-gray-400 uppercase block">Chief Complaint</span>
                            <span class="font-medium text-gray-700 text-xs block truncate" :title="record.chief_complaint">{{ record.chief_complaint || 'Not Recorded' }}</span>
                          </div>
                          <div class="p-2 rounded-lg bg-white border border-gray-200">
                            <span class="text-[10px] font-bold text-gray-400 uppercase block">Ward & Bed</span>
                            <span class="font-medium text-gray-700 text-xs block truncate">{{ record.ward ? (record.ward + (record.bed_number ? ' · Bed ' + record.bed_number : '')) : 'Outpatient / N/A' }}</span>
                          </div>
                        </div>
                      </div>
                    </div>

                    <!-- Fallback for other actions -->
                    <div v-else class="p-3 rounded-xl bg-gray-50 border border-gray-200 text-xs text-gray-700 font-medium leading-relaxed">
                      {{ act.details }}
                    </div>

                  </div>
                </div>
              </div>

              <!-- Empty State for Activities -->
              <div v-else class="p-6 rounded-xl bg-gray-50 border border-gray-100 text-center">
                <Clock :size="20" class="text-gray-400 mx-auto mb-1.5" />
                <p class="text-xs font-semibold text-gray-700">No Recorded Activities</p>
                <p class="text-[11px] text-gray-400 mt-0.5">There are no specific activity logs recorded for this patient.</p>
              </div>
            </section>

          </div>

          <!-- Footer -->
          <div class="px-6 md:px-8 py-4 border-t border-gray-100 bg-white shrink-0 flex items-center justify-between">
            <span class="text-xs text-gray-400">
              Preserved medical record & clinical history for {{ record.patient_name }}.
            </span>
            <button
              type="button"
              @click="$emit('close')"
              class="px-5 py-2 text-xs font-bold text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-xl transition-colors cursor-pointer"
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
import { useDataStore } from '@/stores/dataStore';
import {
  FileText,
  X,
  Stethoscope,
  AlertTriangle,
  ChevronDown,
  Activity,
  History,
  Clock,
  UserCheck,
  Utensils
} from 'lucide-vue-next';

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

const dataStore = useDataStore();
const activeTab = ref('all');
const showAllPrescriptions = ref(false);

const comorbiditiesDropdownRef = ref(null);
const comorbiditiesDropdownOpen = ref(false);
const expandedActivityIds = ref({});
const expandedDoctorHistIds = ref({});

function toggleDoctorHistDropdown(id) {
  expandedDoctorHistIds.value = {
    ...expandedDoctorHistIds.value,
    [id]: !expandedDoctorHistIds.value[id]
  };
}

function toggleActivityExpanded(id) {
  expandedActivityIds.value = {
    ...expandedActivityIds.value,
    [id]: !expandedActivityIds.value[id]
  };
}

function parseChangedFields(detailsStr) {
  if (!detailsStr) return [];
  const lines = String(detailsStr).split('\n');
  const results = [];
  for (const line of lines) {
    const trimmed = line.trim().replace(/^[•\-\*]\s*/, '');
    if (trimmed.includes('→')) {
      const parts = trimmed.split(':');
      if (parts.length >= 2) {
        const field = parts[0].trim();
        const valueParts = parts.slice(1).join(':').split('→');
        if (valueParts.length === 2) {
          const oldVal = valueParts[0].trim().replace(/^["']|["']$/g, '');
          const newVal = valueParts[1].trim().replace(/^["']|["']$/g, '');
          results.push({ field, oldVal, newVal });
        }
      }
    }
  }
  return results;
}

const isPatientActive = computed(() => {
  if (!props.record) return false;
  if (props.record.current_patient_status) {
    const s = String(props.record.current_patient_status).toLowerCase();
    return s === 'admitted' || s === 'active';
  }
  if (props.record.status) {
    const s = String(props.record.status).toLowerCase();
    return s === 'admitted' || s === 'active';
  }
  return false;
});

const parsedPrescriptions = computed(() => {
  if (!props.record) return [];
  let rx = props.record.diet_prescription;
  if (!rx && props.record.patient_id) {
    const live = (dataStore.patients || []).find(p => p.id === props.record.patient_id);
    if (live) {
      rx = live.diet_prescription || live.dietPrescription;
    }
  }
  if (!rx) return [];
  if (typeof rx === 'string') {
    try {
      rx = JSON.parse(rx);
    } catch (e) {
      return [];
    }
  }
  if (Array.isArray(rx)) {
    return rx;
  }
  if (typeof rx === 'object' && rx !== null) {
    return [rx];
  }
  return [];
});

const latestPrescription = computed(() => {
  const list = parsedPrescriptions.value;
  if (list.length === 0) return null;
  return list[list.length - 1];
});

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
    expandedActivityIds.value = {};
    expandedDoctorHistIds.value = {};
    showAllPrescriptions.value = false;
    activeTab.value = 'all';
  }
});

watch(() => props.record, () => {
  comorbiditiesDropdownOpen.value = false;
  expandedActivityIds.value = {};
  expandedDoctorHistIds.value = {};
  showAllPrescriptions.value = false;
});

onMounted(() => {
  window.addEventListener('click', handleClickOutside);
});

onUnmounted(() => {
  window.removeEventListener('click', handleClickOutside);
});

function formatActionName(action) {
  if (!action) return 'Activity';
  const map = {
    admission: 'Patient Admitted',
    discharge: 'Patient Discharged',
    readmission: 'Patient Readmission',
    transfer: 'Ward Transfer',
    update: 'Medical Information Updated',
    status_change: 'Status Change',
    diet_prescribed: 'Diet Prescription Prescribed',
    diet_changed: 'Diet Prescription Updated',
    doctor_reassigned: 'Attending Doctor Reassigned'
  };
  return map[action] || action.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
}

function valueOrNotRecorded(val) {
  if (val === null || val === undefined || String(val).trim() === '') {
    return 'Not Recorded';
  }
  return val;
}

function formatDatePart(dateStr) {
  if (!dateStr) return 'Not Recorded';
  try {
    const str = String(dateStr).includes(' ') && !String(dateStr).includes('T') ? String(dateStr).replace(' ', 'T') : dateStr;
    const d = new Date(str);
    if (isNaN(d.getTime())) return 'Not Recorded';
    return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  } catch (e) {
    return 'Not Recorded';
  }
}

function formatTimePart(dateStr) {
  if (!dateStr) return '';
  try {
    const str = String(dateStr).includes(' ') && !String(dateStr).includes('T') ? String(dateStr).replace(' ', 'T') : dateStr;
    const d = new Date(str);
    if (isNaN(d.getTime())) return '';
    return d.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true });
  } catch (e) {
    return '';
  }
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
  height: 6px;
}
.custom-scrollbar::-webkit-scrollbar-track {
  background: transparent;
}
.custom-scrollbar::-webkit-scrollbar-thumb {
  background-color: #d1d5db;
  border-radius: 10px;
}
.custom-scrollbar::-webkit-scrollbar-thumb:hover {
  background-color: #9ca3af;
}
</style>
