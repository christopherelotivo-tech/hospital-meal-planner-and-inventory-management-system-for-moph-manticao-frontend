<template>
  <div class="space-y-6 max-w-full overflow-hidden pb-8">
    <div class="bg-white rounded-2xl p-6 md:p-8 shadow-sm border border-gray-100 flex flex-col min-h-[calc(100vh-200px)]">

      <!-- Top Header -->
      <div class="flex flex-col md:flex-row md:items-center justify-between mb-6 gap-4 border-b border-gray-100 pb-5">
        <div>
          <div class="flex items-center space-x-2.5">
            <div class="w-9 h-9 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center font-bold">
              <History :size="20" />
            </div>
            <h2 class="text-xl font-bold text-gray-800">Records and Patient History</h2>
            <span class="px-2.5 py-0.5 rounded-full text-xs font-bold bg-blue-50 text-blue-700 border border-blue-200">
              {{ availableForReadmissionCount }} Ready for Readmission
            </span>
          </div>
          <p class="text-xs text-gray-500 mt-1 pl-11">
            Review patient medical records, complete admission history, previous clinical assessments, and manage patient readmission.
          </p>
        </div>

        <div class="flex items-center space-x-3 shrink-0">
          <button
            @click="refreshHistory"
            :disabled="isLoading"
            class="px-4 py-2.5 rounded-xl border border-gray-200 bg-white hover:bg-gray-50 text-gray-600 text-xs font-bold transition-all shadow-xs flex items-center space-x-1.5 cursor-pointer"
            title="Refresh History"
          >
            <RotateCw :size="15" :class="{ 'animate-spin': isLoading }" />
            <span>Refresh</span>
          </button>
        </div>
      </div>

      <!-- KPI Summary Cards (Informational View-Only) -->
      <div class="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
        <!-- Card 1: Medical Information (formerly Active Census) -->
        <div
          @click="filterMode = 'medical'"
          class="bg-gradient-to-br from-emerald-50/40 to-white rounded-xl p-4 border transition-all cursor-pointer select-none"
          :class="filterMode === 'medical' ? 'border-emerald-300 ring-2 ring-emerald-500/10 shadow-xs' : 'border-emerald-100 hover:border-emerald-200'"
        >
          <div class="flex items-center justify-between">
            <div>
              <p class="text-[11px] font-bold text-emerald-800 uppercase tracking-wider">Medical Information</p>
              <h3 class="text-2xl font-bold text-[#00a67e] mt-0.5">{{ medicalInfoRecords.length }} Patients</h3>
              <p class="text-[11px] text-gray-500 mt-0.5 font-medium">
                <span class="text-emerald-700 font-bold">{{ activeCensusCount }} Active</span> · <span class="text-gray-600">{{ dischargedCount }} Discharged</span>
              </p>
            </div>
            <div class="w-11 h-11 rounded-xl bg-emerald-100/70 text-[#00a67e] flex items-center justify-center">
              <Stethoscope :size="22" />
            </div>
          </div>
        </div>

        <!-- Card 2: Ready for Readmission -->
        <div
          @click="filterMode = 'ready'"
          class="bg-gradient-to-br from-blue-50/40 to-white rounded-xl p-4 border transition-all cursor-pointer select-none"
          :class="filterMode === 'ready' ? 'border-blue-300 ring-2 ring-blue-500/10 shadow-xs' : 'border-blue-100 hover:border-blue-200'"
        >
          <div class="flex items-center justify-between">
            <div>
              <p class="text-[11px] font-bold text-blue-800 uppercase tracking-wider">Ready for Readmission</p>
              <h3 class="text-2xl font-bold text-gray-800 mt-0.5">{{ availableForReadmissionCount }}</h3>
              <p class="text-[11px] text-gray-500 mt-0.5">Discharged patients ready to readmit</p>
            </div>
            <div class="w-11 h-11 rounded-xl bg-blue-100/70 text-blue-600 flex items-center justify-center">
              <UserCheck :size="22" />
            </div>
          </div>
        </div>

        <!-- Card 3: Patient History -->
        <div
          @click="filterMode = 'history'"
          class="bg-gradient-to-br from-purple-50/40 to-white rounded-xl p-4 border transition-all cursor-pointer select-none"
          :class="filterMode === 'history' ? 'border-purple-300 ring-2 ring-purple-500/10 shadow-xs' : 'border-purple-100 hover:border-purple-200'"
        >
          <div class="flex items-center justify-between">
            <div>
              <p class="text-[11px] font-bold text-purple-800 uppercase tracking-wider">Patient History</p>
              <h3 class="text-2xl font-bold text-gray-800 mt-0.5">{{ historyRecords.length }}</h3>
              <p class="text-[11px] text-gray-500 mt-0.5">Complete historical admission visits</p>
            </div>
            <div class="w-11 h-11 rounded-xl bg-purple-100/70 text-purple-600 flex items-center justify-center">
              <ClipboardList :size="22" />
            </div>
          </div>
        </div>
      </div>

      <!-- Search & Filters Toolbar -->
      <div class="bg-gray-50/80 border border-gray-100 rounded-xl p-4 mb-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div class="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 flex-1 max-w-2xl">
          <!-- Search input -->
          <div class="relative flex-1">
            <div class="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-gray-400">
              <Search :size="16" />
            </div>
            <input
              v-model="searchQuery"
              type="text"
              placeholder="Search by patient name, diagnosis, doctor prescription, physician..."
              class="w-full pl-9 pr-4 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-colors bg-white shadow-xs"
            />
            <button v-if="searchQuery" @click="searchQuery = ''" class="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
              <X :size="15" />
            </button>
          </div>

          <!-- View Filter Toggle -->
          <div class="flex flex-wrap items-center gap-1 bg-gray-200/60 p-1 rounded-xl text-xs font-semibold shrink-0">
            <button
              @click="filterMode = 'medical'"
              class="px-3 py-1.5 rounded-lg transition-all cursor-pointer flex items-center space-x-1.5"
              :class="filterMode === 'medical' ? 'bg-white text-emerald-800 shadow-xs font-bold' : 'text-gray-600 hover:text-gray-900'"
              title="Show patient medical information, active/discharged status, and doctor prescriptions"
            >
              <span v-if="filterMode === 'medical'" class="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
              <span>Medical Information ({{ medicalInfoRecords.length }})</span>
            </button>
            <button
              @click="filterMode = 'ready'"
              class="px-3 py-1.5 rounded-lg transition-all cursor-pointer flex items-center space-x-1.5"
              :class="filterMode === 'ready' ? 'bg-white text-blue-700 shadow-xs font-bold' : 'text-gray-600 hover:text-gray-900'"
              title="Discharged patients available for readmission"
            >
              <span v-if="filterMode === 'ready'" class="w-1.5 h-1.5 rounded-full bg-blue-500"></span>
              <span>Ready for Readmission ({{ availableForReadmissionCount }})</span>
            </button>
            <button
              @click="filterMode = 'history'"
              class="px-3 py-1.5 rounded-lg transition-all cursor-pointer flex items-center space-x-1.5"
              :class="filterMode === 'history' ? 'bg-white text-purple-800 shadow-xs font-bold' : 'text-gray-600 hover:text-gray-900'"
              title="Complete patient history records across all admissions"
            >
              <span v-if="filterMode === 'history'" class="w-1.5 h-1.5 rounded-full bg-purple-500"></span>
              <span>Patient History ({{ historyRecords.length }})</span>
            </button>
          </div>
        </div>

        <div class="text-xs text-gray-500 self-end md:self-center shrink-0">
          Showing <strong class="text-gray-800">{{ filteredRecords.length }}</strong> {{ filterMode === 'medical' ? 'patient medical records' : (filterMode === 'ready' ? 'patients ready for readmission' : 'patient history records') }}
        </div>
      </div>

      <!-- History Records Table -->
      <div class="bg-white rounded-xl border border-gray-200/80 shadow-xs overflow-hidden flex-1 flex flex-col justify-between">
        <div class="overflow-x-auto custom-scrollbar w-full">
          <table class="w-full text-left border-collapse table-auto">
            <thead>
              <!-- Table Headers for Medical Information view -->
              <tr v-if="filterMode === 'medical'" class="bg-gray-50/80 border-b border-gray-200 text-[11px] font-bold text-gray-600 uppercase tracking-wider">
                <th class="px-3.5 py-3">Patient Name & Demographics</th>
                <th class="px-3 py-3 whitespace-nowrap">Status</th>
                <th class="px-3 py-3">Medical Diagnosis</th>
                <th class="px-3 py-3">Doctor's Diet Prescription</th>
                <th class="px-3 py-3 whitespace-nowrap">Attending Physician</th>
                <th class="px-3.5 py-3 text-center whitespace-nowrap">Actions</th>
              </tr>
              <!-- Table Headers for Ready for Readmission & Patient History views -->
              <tr v-else class="bg-gray-50/80 border-b border-gray-200 text-[11px] font-bold text-gray-600 uppercase tracking-wider">
                <th class="px-3.5 py-3">Patient Name</th>
                <th class="px-3 py-3 whitespace-nowrap">Admission Type</th>
                <th class="px-3 py-3 whitespace-nowrap">Admission Date</th>
                <th class="px-3 py-3 whitespace-nowrap">Discharge Date</th>
                <th class="px-3 py-3 whitespace-nowrap">Status</th>
                <th class="px-3.5 py-3 text-center whitespace-nowrap">Actions</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-gray-100 text-xs">
              <tr
                v-for="record in filteredRecords"
                :key="record.admission_id || record.id"
                class="hover:bg-blue-50/30 transition-colors"
              >
                <!-- ==================== VIEW 1: MEDICAL INFORMATION ROW ==================== -->
                <template v-if="filterMode === 'medical'">
                  <!-- 1. Patient Name & Demographics -->
                  <td class="px-3.5 py-3.5">
                    <div class="flex items-center space-x-2">
                      <span class="text-[10px] font-bold text-gray-400 font-mono">
                        PAT-{{ String(record.patient_id).padStart(4, '0') }}
                      </span>
                      <span
                        class="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold"
                        :class="record.ward === 'Clinic' ? 'bg-amber-50 text-amber-700 border border-amber-200' : 'bg-slate-100 text-slate-700'"
                      >
                        {{ record.ward || 'General' }}
                      </span>
                    </div>
                    <div class="font-bold text-sm text-gray-900 leading-snug mt-0.5">{{ record.patient_name }}</div>
                    <div class="text-[11px] text-gray-400 mt-0.5">
                      {{ record.age ? record.age + ' yrs old' : '' }}
                      {{ record.gender ? '· ' + record.gender : '' }}
                    </div>
                  </td>

                  <!-- 2. Status (Active / Admitted vs. Discharged) -->
                  <td class="px-3 py-3.5 whitespace-nowrap">
                    <span
                      class="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-bold"
                      :class="isPatientActive(record) ? 'bg-emerald-50 text-[#00a67e] border border-emerald-200' : 'bg-gray-100 text-gray-700 border border-gray-200'"
                    >
                      <span
                        class="w-2 h-2 rounded-full mr-1.5"
                        :class="isPatientActive(record) ? 'bg-[#00a67e] animate-pulse' : 'bg-gray-400'"
                      ></span>
                      {{ isPatientActive(record) ? 'Active / Admitted' : 'Discharged' }}
                    </span>
                    <div v-if="record.admission_date" class="text-[10px] text-gray-400 mt-1">
                      Admitted: {{ formatDatePart(record.admission_date) }}
                    </div>
                  </td>

                  <!-- 3. Medical Diagnosis & Chief Complaint -->
                  <td class="px-3 py-3.5">
                    <div v-if="record.condition" class="font-bold text-xs text-emerald-800 break-words max-w-xs">
                      {{ record.condition }}
                    </div>
                    <div v-else class="text-gray-400 italic text-xs">
                      No diagnosis recorded
                    </div>
                    <div v-if="record.chief_complaint" class="text-[11px] text-gray-500 mt-0.5 break-words line-clamp-1" :title="record.chief_complaint">
                      <span class="font-semibold text-gray-400">CC:</span> {{ record.chief_complaint }}
                    </div>
                  </td>

                  <!-- 4. Doctor's Diet Prescription -->
                  <td class="px-3 py-3.5">
                    <div v-if="getPatientPrescription(record)">
                      <div class="inline-flex items-center px-2 py-0.5 rounded-lg text-xs font-bold bg-[#e6f4f1] text-[#00a67e] border border-emerald-200 max-w-xs truncate" :title="getPatientPrescription(record).dietType || getPatientPrescription(record).diet_type">
                        <Utensils :size="12" class="mr-1 shrink-0" />
                        <span class="truncate">{{ getPatientPrescription(record).dietType || getPatientPrescription(record).diet_type }}</span>
                      </div>
                      <div class="text-[10px] text-gray-500 mt-0.5">
                        Rx by <strong class="text-gray-700">{{ getPatientPrescription(record).doctorName || getPatientPrescription(record).doctor_name || record.attending_physician || 'Doctor' }}</strong>
                        <span v-if="getPatientPrescription(record).createdAt || getPatientPrescription(record).created_at" class="text-gray-400 block font-mono">
                          {{ formatTimePart(getPatientPrescription(record).createdAt || getPatientPrescription(record).created_at) }} · {{ formatDatePart(getPatientPrescription(record).createdAt || getPatientPrescription(record).created_at) }}
                        </span>
                      </div>
                    </div>
                    <div v-else class="inline-flex items-center px-2 py-0.5 rounded text-[11px] font-medium bg-amber-50 text-amber-700 border border-amber-200">
                      Pending Doctor Rx
                    </div>
                  </td>

                  <!-- 5. Attending Physician -->
                  <td class="px-3 py-3.5 whitespace-nowrap">
                    <div class="flex items-center space-x-1.5 text-xs font-semibold text-gray-800">
                      <Stethoscope :size="14" class="text-blue-600 shrink-0" />
                      <span>{{ record.attending_physician || record.physician || 'Unassigned' }}</span>
                    </div>
                    <div v-if="record.allergies" class="text-[10px] text-red-600 font-medium mt-0.5 truncate max-w-[150px]" :title="'Allergies: ' + record.allergies">
                      ⚠ {{ record.allergies }}
                    </div>
                  </td>

                  <!-- 6. Actions -->
                  <td class="px-3.5 py-3.5 text-center whitespace-nowrap">
                    <button
                      @click="openMedicalModal(record)"
                      class="px-3 py-1.5 rounded-xl border border-[#00a67e]/30 bg-emerald-50/60 hover:bg-[#00a67e] hover:text-white text-[#007a5e] font-bold text-xs transition-all shadow-2xs flex items-center space-x-1.5 cursor-pointer mx-auto"
                      title="View complete medical information, doctor prescriptions, diagnosis, and activity history"
                    >
                      <Eye :size="13" />
                      <span>View Medical Info</span>
                    </button>
                  </td>
                </template>

                <!-- ==================== VIEW 2: READY & HISTORY ADMISSION ROW ==================== -->
                <template v-else>
                  <!-- 1. Patient Name -->
                  <td class="px-3.5 py-3.5">
                    <div class="font-bold text-sm text-gray-900 leading-snug">{{ record.patient_name }}</div>
                    <div class="text-[11px] text-gray-400 mt-0.5">
                      {{ record.age ? record.age + ' yrs old' : '' }}
                      {{ record.gender ? '· ' + record.gender : '' }}
                      <span v-if="record.condition" class="text-emerald-700 font-semibold block break-words text-[11px] mt-0.5" :title="record.condition">
                        Dx: {{ record.condition }}
                      </span>
                    </div>
                  </td>

                  <!-- 2. Admission Type -->
                  <td class="px-3 py-3.5 whitespace-nowrap">
                    <span
                      v-if="record.admission_type === 'Emergency'"
                      class="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-bold bg-rose-50 text-rose-700 border border-rose-200"
                    >
                      <span class="w-1.5 h-1.5 rounded-full bg-rose-500 mr-1.5"></span>
                      Emergency
                    </span>
                    <span
                      v-else-if="record.admission_type === 'Inpatient'"
                      class="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-bold bg-emerald-50 text-emerald-700 border border-emerald-200"
                    >
                      <span class="w-1.5 h-1.5 rounded-full bg-emerald-500 mr-1.5"></span>
                      Inpatient
                    </span>
                    <span
                      v-else-if="record.admission_type === 'Transfer'"
                      class="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-bold bg-indigo-50 text-indigo-700 border border-indigo-200"
                    >
                      <span class="w-1.5 h-1.5 rounded-full bg-indigo-500 mr-1.5"></span>
                      Transfer
                    </span>
                    <span
                      v-else
                      class="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-bold bg-blue-50 text-blue-700 border border-blue-200"
                    >
                      <span class="w-1.5 h-1.5 rounded-full bg-blue-500 mr-1.5"></span>
                      {{ record.admission_type || 'Outpatient' }}
                    </span>
                  </td>

                  <!-- 3. Admission Date -->
                  <td class="px-3 py-3.5 font-medium text-gray-600 whitespace-nowrap">
                    <div>{{ formatDatePart(record.admission_date) }}</div>
                    <div class="text-[10px] text-gray-400">{{ formatTimePart(record.admission_date) }}</div>
                  </td>

                  <!-- 4. Discharge Date -->
                  <td class="px-3 py-3.5 font-medium text-gray-600 whitespace-nowrap">
                    <div v-if="record.discharge_date">
                      <div class="text-gray-800 font-semibold">{{ formatDatePart(record.discharge_date) }}</div>
                      <div class="text-[10px] text-gray-400">{{ formatTimePart(record.discharge_date) }}</div>
                    </div>
                    <span v-else class="inline-flex items-center text-[10px] font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                      Active / Admitted
                    </span>
                  </td>

                  <!-- 5. Status -->
                  <td class="px-3 py-3.5 whitespace-nowrap">
                    <span
                      class="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-bold"
                      :class="record.status === 'Discharged' ? 'bg-gray-100 text-gray-700 border border-gray-200' : 'bg-emerald-50 text-[#00a67e] border border-emerald-200'"
                    >
                      <span
                        class="w-1.5 h-1.5 rounded-full mr-1.5"
                        :class="record.status === 'Discharged' ? 'bg-gray-400' : 'bg-[#00a67e]'"
                      ></span>
                      {{ record.status }}
                    </span>
                    <span
                      v-if="record.current_patient_status === 'admitted' && record.status === 'Discharged'"
                      class="block text-[10px] text-emerald-600 font-bold mt-0.5"
                    >
                      ● Readmitted to Census
                    </span>
                  </td>

                  <!-- 6. Actions -->
                  <td class="px-3.5 py-3.5 text-center whitespace-nowrap">
                    <div class="flex items-center justify-center space-x-1.5">
                      <button
                        @click="openMedicalModal(record)"
                        class="px-2.5 py-1.5 rounded-lg border border-gray-200 bg-white hover:bg-gray-50 text-gray-700 hover:text-[#00a67e] hover:border-emerald-300 font-bold text-xs transition-all shadow-xs flex items-center space-x-1 cursor-pointer"
                        title="View complete medical information, previous admissions, and recorded activities"
                      >
                        <Eye :size="13" class="text-[#00a67e]" />
                        <span>View Records & History</span>
                      </button>

                      <span
                        v-if="record.status === 'Admitted' || record.current_patient_status === 'admitted' || record.current_patient_status === 'Active'"
                        class="px-2.5 py-1.5 text-xs font-semibold text-emerald-700 bg-emerald-50 rounded-lg border border-emerald-200 select-none inline-flex items-center"
                        title="Patient is currently active in census"
                      >
                        <span class="w-1.5 h-1.5 rounded-full bg-emerald-500 mr-1.5"></span>
                        Active Census
                      </span>

                      <button
                        v-else-if="filterMode === 'ready' && record.status === 'Discharged'"
                        @click="promptReadmit(record)"
                        class="px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs transition-colors shadow-xs flex items-center space-x-1 cursor-pointer"
                        title="Readmit this patient to active census"
                      >
                        <RotateCcw :size="13" />
                        <span>Readmit</span>
                      </button>
                    </div>
                  </td>
                </template>
              </tr>
            </tbody>
          </table>
        </div>

        <!-- Empty State -->
        <div v-if="filteredRecords.length === 0" class="text-center py-16 px-4">
          <div class="w-14 h-14 rounded-full bg-gray-100 text-gray-400 flex items-center justify-center mx-auto mb-3">
            <ClipboardList :size="24" />
          </div>
          <h3 class="text-base font-bold text-gray-800">
            {{ filterMode === 'medical' ? 'No Medical Information Records Found' : (filterMode === 'ready' ? 'No Patients Awaiting Readmission' : 'No Patient History Found') }}
          </h3>
          <p class="text-xs text-gray-500 max-w-sm mx-auto mt-1">
            {{ searchQuery ? 'No records match your search query.' : (filterMode === 'medical' ? 'There are currently no patient medical information records.' : (filterMode === 'ready' ? 'There are currently no discharged patients awaiting readmission.' : 'No patient history records currently registered.')) }}
          </p>
          <button
            v-if="searchQuery"
            @click="searchQuery = ''"
            class="mt-4 px-4 py-2 text-xs font-bold text-gray-600 bg-gray-100 hover:bg-gray-200 rounded-xl transition-colors cursor-pointer"
          >
            Clear Search
          </button>
        </div>
      </div>

    </div>

    <!-- 1. VIEW MEDICAL INFORMATION MODAL -->
    <OutpatientMedicalModal
      :show="showMedicalModal"
      :record="selectedRecord"
      @close="showMedicalModal = false"
    />

    <!-- 2. READMIT MODAL FORM -->
    <Teleport to="body">
      <transition
        enter-active-class="transition duration-200 ease-out"
        enter-from-class="opacity-0 scale-95"
        enter-to-class="opacity-100 scale-100"
        leave-active-class="transition duration-150 ease-in"
        leave-from-class="opacity-100 scale-100"
        leave-to-class="opacity-0 scale-95"
      >
        <div v-if="showReadmitModal" class="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 overflow-y-auto">
          <div class="fixed inset-0 bg-gray-900/40 backdrop-blur-sm" @click="closeReadmitModal"></div>

          <div class="bg-white rounded-2xl shadow-xl w-full max-w-lg relative z-10 overflow-hidden border border-gray-100 my-8">
            <!-- Modal Header -->
            <div class="px-6 py-5 border-b border-gray-100 flex items-center justify-between bg-blue-50/50">
              <div class="flex items-center space-x-3">
                <div class="w-10 h-10 rounded-xl bg-blue-100 text-blue-700 flex items-center justify-center">
                  <RotateCcw :size="20" />
                </div>
                <div>
                  <h3 class="text-lg font-bold text-gray-800">Patient Readmission</h3>
                  <p class="text-xs text-gray-500">Readmit returning patient into active hospital census</p>
                </div>
              </div>
              <button @click="closeReadmitModal" class="text-gray-400 hover:text-gray-600 p-1.5 rounded-full hover:bg-white/80 cursor-pointer">
                <X :size="20" />
              </button>
            </div>

            <!-- Patient Summary Card -->
            <div class="p-6 space-y-4">
              <div class="bg-gray-50 rounded-xl p-4 border border-gray-200/80">
                <div class="flex items-center justify-between">
                  <div>
                    <h4 class="font-bold text-base text-gray-900">{{ recordToReadmit?.patient_name }}</h4>
                    <p class="text-xs text-gray-500 mt-0.5">
                      {{ recordToReadmit?.age ? recordToReadmit.age + ' yrs old' : '' }} · {{ recordToReadmit?.gender || 'N/A' }}
                    </p>
                  </div>
                  <div class="text-right">
                    <span class="text-[11px] font-bold px-2.5 py-1 rounded-full bg-blue-100 text-blue-800 border border-blue-200">
                      Discharged {{ recordToReadmit?.admission_type || 'Patient' }}
                    </span>
                    <p class="text-[10px] text-gray-400 mt-1">
                      Last discharged: {{ formatDatePart(recordToReadmit?.discharge_date) }}
                    </p>
                  </div>
                </div>
                <div v-if="recordToReadmit?.condition" class="mt-2.5 pt-2.5 border-t border-gray-200/60 text-xs text-gray-600">
                  <span class="font-semibold text-gray-700">Previous Diagnosis:</span> {{ recordToReadmit.condition }}
                </div>
              </div>

              <!-- Form for New Admission -->
              <form @submit.prevent="executeReadmission" class="space-y-4">
                <!-- 1. Admission Type for NEW Admission * -->
                <div>
                  <label class="block text-xs font-bold text-gray-700 mb-1.5">
                    Admission Type for NEW Admission <span class="text-red-500">*</span>
                  </label>
                  <select
                    v-model="readmitForm.admissionType"
                    required
                    class="w-full px-4 py-2.5 border border-gray-300 rounded-xl focus:border-blue-600 focus:ring-1 focus:ring-blue-600 outline-none transition-all text-sm font-semibold bg-white cursor-pointer"
                  >
                    <option value="Inpatient">Inpatient</option>
                    <option value="Outpatient">Outpatient</option>
                    <option value="Emergency">Emergency</option>
                    <option value="Transfer">Transfer</option>
                  </select>
                </div>

                <!-- 2. Ward Assignment -->
                <div>
                  <div class="flex items-center justify-between mb-1">
                    <label class="block text-xs font-semibold text-gray-700">Ward / Room Assignment</label>
                    <span v-if="selectedWardDetails && !isClinicWard(selectedWardDetails)" class="text-[10px] font-bold" :class="(selectedWardDetails.available_beds || 0) > 0 ? 'text-emerald-600' : 'text-red-500'">
                      {{ selectedWardDetails.available_beds || 0 }} / {{ selectedWardDetails.bed_capacity || 0 }} Beds Available
                    </span>
                    <span v-else-if="selectedWardDetails && isClinicWard(selectedWardDetails)" class="text-[10px] font-bold text-blue-600">
                      Consultation Only (No Beds)
                    </span>
                  </div>

                  <div>
                    <select
                      v-model="readmitForm.ward"
                      class="w-full px-3.5 py-2.5 border border-gray-300 rounded-xl text-xs focus:border-blue-600 outline-none bg-white cursor-pointer"
                    >
                      <option value="">Unassigned Ward</option>
                      <option
                        v-for="w in activeWardsList"
                        :key="w.id"
                        :value="w.name"
                        :disabled="isWardFull(w)"
                        :class="{'text-gray-400 bg-gray-50': isWardFull(w)}"
                      >
                        {{ w.name }} {{ isClinicWard(w) ? '(No Beds / Consultation)' : (isWardFull(w) ? '(Full - 0 beds available)' : '(' + w.available_beds + ' beds avail)') }}
                      </option>
                    </select>
                    <p v-if="selectedWardDetails && isWardFull(selectedWardDetails)" class="text-[11px] text-red-500 mt-1 font-medium">
                      ⚠️ Puno na ang ward na kini (0 available beds). Palihug pagpili og laing ward.
                    </p>
                  </div>
                </div>

                <!-- 3. Attending Physician -->
                <div>
                  <label class="block text-xs font-semibold text-gray-700 mb-1">Attending Physician</label>
                  <select
                    v-model="readmitForm.physician"
                    class="w-full px-3.5 py-2.5 border border-gray-300 rounded-xl text-xs focus:border-blue-600 outline-none bg-white cursor-pointer"
                  >
                    <option value="">Select Attending Physician</option>
                    <option v-if="readmitForm.physician && !doctorsList.some(d => d.name === readmitForm.physician)" :value="readmitForm.physician">
                      {{ readmitForm.physician }} (Previous Assigned Physician)
                    </option>
                    <option v-for="doc in doctorsList" :key="doc.id" :value="doc.name">
                      {{ doc.name }}
                    </option>
                  </select>
                </div>

                <!-- 4. Medical Information Section -->
                <div class="border-t border-gray-100 pt-3.5 space-y-3">
                  <div class="flex items-center space-x-1.5 text-xs font-bold text-gray-800 uppercase tracking-wider">
                    <span class="w-2 h-2 rounded-full bg-emerald-500"></span>
                    <span>Medical Information</span>
                  </div>

                  <!-- Chief Complaint (Symptoms) * -->
                  <div>
                    <label class="block text-xs font-semibold text-gray-700 mb-1">
                      Chief Complaint (Symptoms) <span class="text-red-500">*</span>
                    </label>
                    <input
                      v-model="readmitForm.chief_complaint"
                      type="text"
                      required
                      placeholder="e.g. Severe headache, High fever, Recurrence of symptoms"
                      class="w-full px-3.5 py-2 border border-gray-300 rounded-xl text-xs focus:border-blue-600 outline-none"
                    />
                  </div>

                  <!-- Primary Admitting Diagnosis * -->
                  <div>
                    <label class="block text-xs font-semibold text-gray-700 mb-1">
                      Primary Admitting Diagnosis <span class="text-red-500">*</span>
                    </label>
                    <input
                      v-model="readmitForm.condition"
                      type="text"
                      required
                      placeholder="e.g. Dengue Fever, Acute Bronchitis, Hypertension"
                      class="w-full px-3.5 py-2 border border-gray-300 rounded-xl text-xs focus:border-blue-600 outline-none"
                    />
                  </div>

                  <!-- Co-morbidities (Underlying Conditions) -->
                  <div>
                    <label class="block text-xs font-semibold text-gray-700 mb-1">
                      Co-morbidities (Underlying Conditions)
                    </label>
                    <input
                      v-model="readmitForm.comorbidities"
                      type="text"
                      placeholder="e.g. Hypertension, Type 2 Diabetes Mellitus"
                      class="w-full px-3.5 py-2 border border-gray-300 rounded-xl text-xs focus:border-blue-600 outline-none"
                    />
                  </div>

                  <!-- Chief Complaint / Reason for Return Visit -->
                  <div>
                    <label class="block text-xs font-semibold text-gray-700 mb-1">
                      Chief Complaint / Reason for Return Visit
                    </label>
                    <input
                      v-model="readmitForm.reason_for_return"
                      type="text"
                      placeholder="e.g. Follow-up consultation, recurrence of symptoms"
                      class="w-full px-3.5 py-2 border border-gray-300 rounded-xl text-xs focus:border-blue-600 outline-none"
                    />
                  </div>
                </div>

                <!-- Modal Actions -->
                <div class="pt-4 border-t border-gray-100 flex items-center justify-end space-x-3">
                  <button
                    type="button"
                    @click="closeReadmitModal"
                    :disabled="isReadmitting"
                    class="px-4 py-2 text-xs font-bold text-gray-600 hover:bg-gray-100 rounded-xl transition-colors cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    :disabled="isReadmitting"
                    class="px-5 py-2.5 text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 rounded-xl shadow-sm transition-all flex items-center space-x-2 cursor-pointer disabled:opacity-50"
                  >
                    <RotateCw v-if="isReadmitting" :size="14" class="animate-spin" />
                    <span>{{ isReadmitting ? 'Readmitting...' : 'Confirm & Readmit Patient' }}</span>
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      </transition>
    </Teleport>

  </div>
</template>

<script setup>
import { ref, computed, watch, onMounted } from 'vue';
import { useDataStore } from '@/stores/dataStore';
import {
  History,
  RotateCw,
  UserCheck,
  ClipboardList,
  Users,
  Search,
  X,
  Eye,
  RotateCcw,
  AlertCircle,
  CheckCircle2,
  Stethoscope,
  Utensils,
  FileText,
  Activity
} from 'lucide-vue-next';
import OutpatientMedicalModal from './OutpatientMedicalModal.vue';

const emit = defineEmits(['navigate', 'patient-readmitted']);
const dataStore = useDataStore();

const isLoading = ref(false);
const searchQuery = ref('');
const filterMode = ref('medical'); // default to 'medical' information as requested

const showMedicalModal = ref(false);
const selectedRecord = ref(null);

const showReadmitModal = ref(false);
const recordToReadmit = ref(null);
const isReadmitting = ref(false);
const readmitForm = ref({
  admissionType: 'Inpatient',
  ward: '',
  physician: '',
  chief_complaint: '',
  condition: '',
  comorbidities: '',
  reason_for_return: ''
});

const doctorsList = computed(() => {
  return (dataStore.users || []).filter(u => (u.role === 'Doctor' || u.role === 'doctor') && u.status === 'Active');
});

const activeWardsList = computed(() => {
  return (dataStore.wards || []).filter(w => w.status === 'Active');
});

const selectedWardDetails = computed(() => {
  if (!readmitForm.value.ward) return null;
  return (dataStore.wards || []).find(w => w.name === readmitForm.value.ward);
});

function isClinicWard(ward) {
  if (!ward) return false;
  const name = typeof ward === 'string' ? ward : ward.name;
  return String(name || '').trim().toLowerCase() === 'clinic';
}

function isWardFull(ward) {
  if (isClinicWard(ward)) return false;
  return (ward.available_beds || 0) <= 0 || ward.is_full;
}

onMounted(async () => {
  await refreshHistory();
});

async function refreshHistory() {
  isLoading.value = true;
  try {
    await Promise.all([
      dataStore.fetchOutpatientHistory(),
      dataStore.fetchPatients(),
      dataStore.fetchWards(),
      dataStore.fetchUsers()
    ]);
  } catch (err) {
    console.error('Error refreshing history:', err);
  } finally {
    isLoading.value = false;
  }
}

const historyRecords = computed(() => dataStore.outpatientHistory || []);

function extractLatestPrescription(rxData) {
  if (!rxData) return null;
  let parsed = rxData;
  if (typeof rxData === 'string') {
    try { parsed = JSON.parse(rxData); } catch { return null; }
  }
  if (Array.isArray(parsed)) {
    return parsed.length > 0 ? parsed[parsed.length - 1] : null;
  }
  if (typeof parsed === 'object') return parsed;
  return null;
}

function getPatientPrescription(record) {
  if (!record) return null;
  const rx = extractLatestPrescription(record.diet_prescription);
  if (rx && (rx.dietType || rx.diet_type)) return rx;
  const found = (dataStore.patients || []).find(p => p.id === record.patient_id || String(p.id) === String(record.patient_id));
  if (found) {
    const pRx = extractLatestPrescription(found.diet_prescription || found.dietPrescription);
    if (pRx && (pRx.dietType || pRx.diet_type)) return pRx;
  }
  return null;
}

function isPatientActive(record) {
  if (!record) return false;
  if (record.current_patient_status) {
    const s = String(record.current_patient_status).toLowerCase();
    return s === 'admitted' || s === 'active';
  }
  return record.status === 'Admitted';
}

// 1. Unique Patients with their latest Medical Information (covers both Active and Discharged patients)
const medicalInfoRecords = computed(() => {
  const map = new Map();
  // historyRecords is sorted with latest admission first
  for (const r of historyRecords.value) {
    if (!map.has(r.patient_id)) {
      map.set(r.patient_id, r);
    } else {
      const existing = map.get(r.patient_id);
      const isExistingActive = isPatientActive(existing);
      const isCurrentActive = isPatientActive(r);
      if (!isExistingActive && isCurrentActive) {
        map.set(r.patient_id, r);
      }
    }
  }
  return Array.from(map.values());
});

const activeCensusCount = computed(() => {
  return medicalInfoRecords.value.filter(r => isPatientActive(r)).length;
});

const dischargedCount = computed(() => {
  return medicalInfoRecords.value.filter(r => !isPatientActive(r)).length;
});

// 2. Unique Patients Ready for Readmission (discharged outpatients not currently in census: exactly 1 entry per patient!)
const readyForReadmissionRecords = computed(() => {
  const map = new Map();
  for (const r of historyRecords.value) {
    const active = isPatientActive(r);
    if (active) continue; // Patient is already active in census

    const isDischarged = r.status === 'Discharged';
    if (!isDischarged) continue;

    // First one encountered is latest record because historyRecords is sorted latest first
    if (!map.has(r.patient_id)) {
      map.set(r.patient_id, r);
    }
  }
  return Array.from(map.values());
});

const availableForReadmissionCount = computed(() => readyForReadmissionRecords.value.length);

const currentlyAdmittedCount = computed(() => {
  return (dataStore.patients || []).filter(p => p.status === 'Active' || p.status === 'admitted').length;
});

// Filtered Records based on filterMode and searchQuery
const filteredRecords = computed(() => {
  let base = [];
  if (filterMode.value === 'medical') {
    base = medicalInfoRecords.value;
  } else if (filterMode.value === 'ready') {
    base = readyForReadmissionRecords.value;
  } else {
    // 'history'
    base = historyRecords.value;
  }

  if (!searchQuery.value) return base;

  const q = searchQuery.value.trim().toLowerCase();
  return base.filter(r => {
    const nameMatch = r.patient_name && r.patient_name.toLowerCase().includes(q);
    const typeMatch = r.admission_type && r.admission_type.toLowerCase().includes(q);
    const condMatch = r.condition && r.condition.toLowerCase().includes(q);
    const ccMatch = r.chief_complaint && r.chief_complaint.toLowerCase().includes(q);
    const statusMatch = r.status && r.status.toLowerCase().includes(q);
    const docMatch = (r.attending_physician && r.attending_physician.toLowerCase().includes(q)) || 
                     (r.physician && r.physician.toLowerCase().includes(q));
    const rx = getPatientPrescription(r);
    const rxDietMatch = rx && (rx.dietType || rx.diet_type) && String(rx.dietType || rx.diet_type).toLowerCase().includes(q);
    const rxDocMatch = rx && (rx.doctorName || rx.doctor_name) && String(rx.doctorName || rx.doctor_name).toLowerCase().includes(q);

    return nameMatch || typeMatch || condMatch || ccMatch || statusMatch || docMatch || rxDietMatch || rxDocMatch;
  });
});

function openMedicalModal(record) {
  selectedRecord.value = record;
  showMedicalModal.value = true;
}

function promptReadmit(record) {
  recordToReadmit.value = record;
  readmitForm.value = {
    admissionType: record.admission_type || 'Inpatient',
    ward: record.ward || '',
    physician: record.attending_physician || '',
    chief_complaint: record.chief_complaint || '',
    condition: record.condition || '',
    comorbidities: record.comorbidities || '',
    reason_for_return: ''
  };
  showReadmitModal.value = true;
}

function closeReadmitModal() {
  showReadmitModal.value = false;
  recordToReadmit.value = null;
}

async function executeReadmission() {
  if (!recordToReadmit.value) return;

  // Validation: if ward is chosen, ensure it has available beds (Clinic has no beds, exempt)
  if (readmitForm.value.ward && readmitForm.value.ward !== 'N/A') {
    const chosenWard = (dataStore.wards || []).find(w => w.name === readmitForm.value.ward);
    if (chosenWard && !isClinicWard(chosenWard) && (chosenWard.available_beds || 0) <= 0) {
      alert('Puno na ang napiling ward (0 available beds). Palihug pagpili og laing ward nga may bakante.');
      return;
    }
  }

  isReadmitting.value = true;
  const target = recordToReadmit.value;

  try {
    const extraData = {
      ward: readmitForm.value.ward || null,
      room_number: null,
      bed_number: null,
      physician: readmitForm.value.physician || null,
      chief_complaint: readmitForm.value.chief_complaint || null,
      condition: readmitForm.value.condition || null,
      comorbidities: readmitForm.value.comorbidities || null,
      reason_for_return: readmitForm.value.reason_for_return || null
    };

    await dataStore.readmitPatient(target.patient_id, readmitForm.value.admissionType, extraData);
    closeReadmitModal();
    // Notify parent to navigate to Admitted Patients list
    emit('patient-readmitted', target);
    emit('navigate', 'patients');
  } catch (err) {
    alert(err.response?.data?.message || 'Failed to readmit patient. Please try again.');
  } finally {
    isReadmitting.value = false;
  }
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
</script>

<style scoped>
.no-scrollbar::-webkit-scrollbar {
  display: none !important;
  height: 0 !important;
  width: 0 !important;
}
.no-scrollbar {
  -ms-overflow-style: none !important;
  scrollbar-width: none !important;
}
</style>
