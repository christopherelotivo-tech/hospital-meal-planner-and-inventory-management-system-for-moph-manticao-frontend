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
            @click="refreshHistory(true)"
            :disabled="isLoading"
            class="px-4 py-2.5 rounded-xl border border-gray-200 bg-white hover:bg-gray-50 text-gray-600 text-xs font-bold transition-all shadow-xs flex items-center space-x-1.5 cursor-pointer"
            title="Refresh History"
          >
            <RotateCw :size="15" :class="{ 'animate-spin': isLoading }" />
            <span>Refresh</span>
          </button>
        </div>
      </div>

      <!-- KPI Summary Cards (Informational View-Only, Non-Clickable) -->
      <div class="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
        <!-- Card 1: Ready for Readmission -->
        <div class="bg-gradient-to-br from-blue-50/40 to-white rounded-xl p-4 border border-blue-100 shadow-xs select-none">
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

        <!-- Card 2: Patient History -->
        <div class="bg-gradient-to-br from-purple-50/40 to-white rounded-xl p-4 border border-purple-100 shadow-xs select-none">
          <div class="flex items-center justify-between">
            <div>
              <p class="text-[11px] font-bold text-purple-800 uppercase tracking-wider">Patient History</p>
              <h3 class="text-2xl font-bold text-gray-800 mt-0.5">{{ totalHistoryCount }}</h3>
              <p class="text-[11px] text-gray-500 mt-0.5">Complete historical admission visits</p>
            </div>
            <div class="w-11 h-11 rounded-xl bg-purple-100/70 text-purple-600 flex items-center justify-center">
              <ClipboardList :size="22" />
            </div>
          </div>
        </div>
      </div>

      <!-- Search & Filters Toolbar -->
      <div class="bg-gray-50/80 border border-gray-100 rounded-xl p-4 mb-6 flex flex-col gap-3">
        <!-- Top row: Search input and Module View Toggle -->
        <div class="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
          <!-- Search input -->
          <div class="relative flex-1 max-w-xl">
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

          <!-- Module View Filter Toggle -->
          <div class="flex flex-wrap items-center gap-1 bg-gray-200/60 p-1 rounded-xl text-xs font-semibold shrink-0">
            <button
              @click="setFilterMode('history')"
              class="px-3 py-1.5 rounded-lg transition-all cursor-pointer flex items-center space-x-1.5"
              :class="filterMode === 'history' ? 'bg-white text-purple-800 shadow-xs font-bold' : 'text-gray-600 hover:text-gray-900'"
              title="Complete patient history records across all admissions"
            >
              <span v-if="filterMode === 'history'" class="w-1.5 h-1.5 rounded-full bg-purple-500"></span>
              <span>Patient History ({{ totalHistoryCount }})</span>
            </button>
            <button
              @click="setFilterMode('ready')"
              class="px-3 py-1.5 rounded-lg transition-all cursor-pointer flex items-center space-x-1.5"
              :class="filterMode === 'ready' ? 'bg-white text-blue-700 shadow-xs font-bold' : 'text-gray-600 hover:text-gray-900'"
              title="Discharged patients available for readmission"
            >
              <span v-if="filterMode === 'ready'" class="w-1.5 h-1.5 rounded-full bg-blue-500"></span>
              <span>Ready for Readmission ({{ availableForReadmissionCount }})</span>
            </button>
          </div>
        </div>

        <!-- Filter Controls Row: Status Filter, Date Sort, and Showing Counter -->
        <div class="flex flex-wrap items-center justify-between gap-3 pt-2.5 border-t border-gray-200/60">
          <div class="flex flex-wrap items-center gap-2.5">
            <!-- 1. Status Filter (Admitted / Discharged / All) - ONLY FOR PATIENT HISTORY -->
            <div
              v-if="filterMode === 'history'"
              class="flex items-center space-x-1.5 bg-white border border-gray-200 rounded-xl px-2.5 py-1.5 shadow-2xs"
            >
              <Filter :size="13" class="text-blue-600 shrink-0" />
              <label class="text-[11px] font-bold text-gray-500 uppercase tracking-wider">Status:</label>
              <select
                v-model="statusFilter"
                class="bg-transparent text-xs font-bold text-gray-800 outline-none cursor-pointer pr-1"
                title="Filter by patient admission status"
              >
                <option value="all">All Status</option>
                <option value="admitted">Admitted / Active</option>
                <option value="discharged">Discharged</option>
              </select>
            </div>

            <!-- 2. Date Sort Order (Date Followed: Latest / Earliest) -->
            <div class="flex items-center space-x-1.5 bg-white border border-gray-200 rounded-xl px-2.5 py-1.5 shadow-2xs">
              <ArrowUpDown :size="13" class="text-[#00a67e] shrink-0" />
              <label class="text-[11px] font-bold text-gray-500 uppercase tracking-wider">Sort Date:</label>
              <select
                v-model="dateSortOrder"
                class="bg-transparent text-xs font-bold text-gray-800 outline-none cursor-pointer pr-1"
                title="Sort records by date"
              >
                <option value="latest">Date Followed: Latest</option>
                <option value="earliest">Date Followed: Earliest</option>
              </select>
            </div>

            <!-- Active filter chips indicator & Reset button -->
            <div v-if="(filterMode === 'history' && statusFilter !== 'all') || dateSortOrder !== 'latest' || searchQuery" class="flex items-center space-x-1.5">
              <span v-if="filterMode === 'history' && statusFilter !== 'all'" class="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold bg-blue-50 text-blue-700 border border-blue-200">
                {{ statusFilter === 'admitted' ? 'Admitted only' : 'Discharged only' }}
              </span>
              <span v-if="dateSortOrder !== 'latest'" class="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold bg-purple-50 text-purple-700 border border-purple-200">
                Earliest date first
              </span>
              <button
                @click="resetFilters"
                class="text-xs font-bold text-gray-500 hover:text-rose-600 px-2 py-1 rounded-lg hover:bg-rose-50 transition-colors flex items-center space-x-1 cursor-pointer"
                title="Reset all filters and sorting"
              >
                <RotateCcw :size="12" />
                <span>Reset</span>
              </button>
            </div>
          </div>

          <!-- Total Showing Count -->
          <div class="text-xs text-gray-500 shrink-0">
            <strong class="text-gray-800">{{ activeTotalRecords }}</strong> matching {{ filterMode === 'ready' ? 'patients ready for readmission' : 'patient history records' }}
            <span v-if="filterMode === 'history' && statusFilter !== 'all'" class="text-gray-400 font-medium">({{ statusFilter }})</span>
          </div>
        </div>
      </div>

      <!-- History Records Table -->
      <div class="bg-white rounded-xl border border-gray-200/80 shadow-xs overflow-hidden flex-1 flex flex-col justify-between">
        <div class="overflow-x-auto custom-scrollbar w-full transition-opacity duration-150" :class="{ 'opacity-60 pointer-events-none': isTableLoading }">
          <table class="w-full text-left border-collapse table-auto">
            <thead>
              <tr class="bg-gray-50/80 border-b border-gray-200 text-[11px] font-bold text-gray-600 uppercase tracking-wider">
                <th class="px-3.5 py-3">Patient Name</th>
                <th class="px-3 py-3 whitespace-nowrap">Admission Type</th>
                <th class="px-3 py-3 whitespace-nowrap">Admission Date</th>
                <th class="px-3 py-3 whitespace-nowrap">Discharge Date</th>
                <th v-if="filterMode === 'history'" class="px-3 py-3 whitespace-nowrap">Status</th>
                <th class="px-3.5 py-3 text-center whitespace-nowrap">Actions</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-gray-100 text-xs">
              <tr
                v-for="record in displayedRecords"
                :key="record.admission_id || record.id"
                class="hover:bg-blue-50/30 transition-colors"
              >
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
                    class="inline-flex items-center text-xs font-semibold text-gray-800"
                  >
                    <span class="w-2 h-2 rounded-full bg-rose-500 mr-1.5 shrink-0"></span>
                    Emergency
                  </span>
                  <span
                    v-else-if="record.admission_type === 'Inpatient'"
                    class="inline-flex items-center text-xs font-semibold text-gray-800"
                  >
                    <span class="w-2 h-2 rounded-full bg-emerald-500 mr-1.5 shrink-0"></span>
                    Inpatient
                  </span>
                  <span
                    v-else-if="record.admission_type === 'Transfer'"
                    class="inline-flex items-center text-xs font-semibold text-gray-800"
                  >
                    <span class="w-2 h-2 rounded-full bg-indigo-500 mr-1.5 shrink-0"></span>
                    Transfer
                  </span>
                  <span
                    v-else
                    class="inline-flex items-center text-xs font-semibold text-gray-800"
                  >
                    <span class="w-2 h-2 rounded-full bg-blue-500 mr-1.5 shrink-0"></span>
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
                  <span v-else class="inline-flex items-center text-xs font-medium text-gray-700">
                    <span class="w-2 h-2 rounded-full bg-emerald-500 mr-1.5 shrink-0"></span>
                    Active / Admitted
                  </span>
                </td>

                <!-- 5. Status (Only in Patient History) -->
                <td v-if="filterMode === 'history'" class="px-3 py-3.5 whitespace-nowrap">
                  <span
                    class="inline-flex items-center text-xs font-semibold"
                    :class="record.status === 'Discharged' ? 'text-gray-500' : 'text-gray-800'"
                  >
                    <span
                      class="w-2 h-2 rounded-full mr-1.5 shrink-0"
                      :class="record.status === 'Discharged' ? 'bg-gray-400' : 'bg-emerald-500'"
                    ></span>
                    {{ record.status }}
                  </span>
                  <span
                    v-if="record.current_patient_status === 'admitted' && record.status === 'Discharged'"
                    class="block text-[10px] text-emerald-700 font-medium mt-0.5"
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
                      title="View complete medical information history, doctor prescriptions, and recorded activities"
                    >
                      <Eye :size="13" class="text-[#00a67e]" />
                      <span>View Patient History</span>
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
              </tr>
            </tbody>
          </table>
        </div>

        <!-- Empty State -->
        <div v-if="!isTableLoading && displayedRecords.length === 0" class="text-center py-16 px-4">
          <div class="w-14 h-14 rounded-full bg-gray-100 text-gray-400 flex items-center justify-center mx-auto mb-3">
            <ClipboardList :size="24" />
          </div>
          <h3 class="text-base font-bold text-gray-800">
            {{ filterMode === 'ready' ? 'No Patients Awaiting Readmission' : 'No Patient History Found' }}
          </h3>
          <p class="text-xs text-gray-500 max-w-sm mx-auto mt-1">
            {{ (searchQuery || (filterMode === 'history' && statusFilter !== 'all')) ? 'No records match your selected filters and search query.' : (filterMode === 'ready' ? 'There are currently no discharged patients awaiting readmission.' : 'No patient history records currently registered.') }}
          </p>
          <button
            v-if="searchQuery || (filterMode === 'history' && statusFilter !== 'all') || dateSortOrder !== 'latest'"
            @click="resetFilters"
            class="mt-4 px-4 py-2 text-xs font-bold text-gray-600 bg-gray-100 hover:bg-gray-200 rounded-xl transition-colors cursor-pointer"
          >
            Reset All Filters
          </button>
        </div>

        <!-- Independent Table Pagination Footer -->
        <TablePagination
          :current-page="activePagination.page"
          :per-page="activePagination.perPage"
          :total-records="activeTotalRecords"
          :total-pages="activeTotalPages"
          :loading="isTableLoading"
          :accent="filterMode === 'ready' ? 'blue' : 'purple'"
          :select-id="`records-per-page-${filterMode}`"
          @update:current-page="handlePageChange"
          @update:per-page="handlePerPageChange"
        />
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
        <div v-if="showReadmitModal" class="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6">
          <div class="fixed inset-0 bg-gray-900/40 backdrop-blur-sm" @click="closeReadmitModal"></div>

          <div class="bg-white rounded-2xl shadow-xl w-full max-w-lg max-h-[90vh] flex flex-col relative z-10 overflow-hidden border border-gray-100">
            <!-- Modal Header -->
            <div class="px-6 py-4 border-b border-gray-100 flex items-center justify-between bg-blue-50/50 shrink-0">
              <div class="flex items-center space-x-3">
                <div class="w-10 h-10 rounded-xl bg-blue-100 text-blue-700 flex items-center justify-center shrink-0">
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

            <!-- Scrollable Body: Patient Summary + Form -->
            <form @submit.prevent="executeReadmission" novalidate class="flex-1 min-h-0 flex flex-col">
              <div class="flex-1 overflow-y-auto p-6 space-y-4">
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

                <!-- Form Fields for New Admission -->
                <div class="space-y-4">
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
                      ⚠️ This ward is full (0 available beds). Please select another ward.
                    </p>
                  </div>
                </div>

                <!-- 3. Attending Physician -->
                <div>
                  <label class="block text-xs font-semibold text-gray-700 mb-1">
                    Attending Physician <span class="text-red-500">*</span>
                  </label>
                  <select
                    v-model="readmitForm.physician"
                    required
                    @change="readmitErrors.physician = ''"
                    class="w-full px-3.5 py-2.5 border rounded-xl text-xs outline-none bg-white cursor-pointer"
                    :class="readmitErrors.physician ? 'border-red-400 bg-red-50/30 focus:border-red-500' : 'border-gray-300 focus:border-blue-600'"
                  >
                    <option value="">Select Attending Physician</option>
                    <option v-if="readmitForm.physician && !doctorsList.some(d => d.name === readmitForm.physician)" :value="readmitForm.physician">
                      {{ readmitForm.physician }} (Previous Assigned Physician)
                    </option>
                    <option v-for="doc in doctorsList" :key="doc.id" :value="doc.name">
                      {{ doc.name }}
                    </option>
                  </select>
                  <p v-if="readmitErrors.physician" class="text-[11px] font-medium text-red-600 mt-1">{{ readmitErrors.physician }}</p>
                </div>

                <!-- 4. Medical Information Section -->
                <div class="border-t border-gray-100 pt-3.5 space-y-3">
                  <div class="flex items-center space-x-1.5 text-xs font-bold text-gray-800 uppercase tracking-wider">
                    <span class="w-2 h-2 rounded-full bg-emerald-500"></span>
                    <span>Medical Information</span>
                  </div>

                  <!-- Chief Complaint * -->
                  <div class="space-y-2">
                    <MedicalTermSelect
                      v-model="readmitForm.chief_complaint"
                      :options="dataStore.medicalTerms.chief_complaints"
                      term-type="chief_complaint"
                      label="Chief Complaint"
                      placeholder="Select chief complaint"
                      accent="blue"
                      :required="true"
                      :error="readmitErrors.chief_complaint"
                    />
                    <div>
                      <label class="block text-[11px] font-medium text-gray-500 mb-1">
                        Additional Complaint Details <span class="text-red-500">*</span> <span class="text-gray-400">(e.g. duration, location)</span>
                      </label>
                      <input
                        v-model="readmitForm.chief_complaint_details"
                        type="text"
                        required
                        maxlength="500"
                        @input="readmitErrors.chief_complaint_details = ''"
                        placeholder="e.g. 2 days duration, epigastric area"
                        class="w-full px-3.5 py-2 border rounded-xl text-xs outline-none"
                        :class="readmitErrors.chief_complaint_details ? 'border-red-400 bg-red-50/30 focus:border-red-500' : 'border-gray-200 focus:border-blue-600'"
                      />
                      <p v-if="readmitErrors.chief_complaint_details" class="text-[11px] font-medium text-red-600 mt-1">{{ readmitErrors.chief_complaint_details }}</p>
                    </div>
                  </div>

                  <!-- Primary Admitting Diagnosis * -->
                  <div>
                    <MedicalTermSelect
                      v-model="readmitForm.condition"
                      :options="dataStore.medicalTerms.diagnoses"
                      term-type="diagnosis"
                      label="Primary Admitting Diagnosis"
                      placeholder="Select primary admitting diagnosis"
                      accent="blue"
                      :required="true"
                      :error="readmitErrors.condition"
                      helper-text="Encode based on the attending physician's documented assessment."
                    />
                  </div>

                  <!-- Additional Diagnosis (Co-morbidities) -->
                  <div>
                    <MedicalTermSelect
                      v-model="readmitForm.comorbidities"
                      :options="dataStore.medicalTerms.diagnoses"
                      term-type="diagnosis"
                      label="Additional Diagnosis (Co-morbidities)"
                      placeholder="Select additional diagnosis"
                      accent="blue"
                      :multiple="true"
                      :required="true"
                      :error="readmitErrors.comorbidities"
                      none-label="None"
                    />
                  </div>

                  <!-- Symptoms -->
                  <div>
                    <MedicalTermSelect
                      v-model="readmitForm.symptoms"
                      :options="dataStore.medicalTerms.symptoms"
                      term-type="symptom"
                      label="Symptoms"
                      placeholder="Select symptoms"
                      accent="blue"
                      :multiple="true"
                      :required="true"
                      :error="readmitErrors.symptoms"
                      none-label="None Reported"
                    />
                  </div>

                  <!-- Reason for Return Visit -->
                  <div>
                    <label class="block text-xs font-semibold text-gray-700 mb-1">
                      Reason for Return Visit <span class="text-red-500">*</span>
                    </label>
                    <input
                      v-model="readmitForm.reason_for_return"
                      type="text"
                      required
                      @input="readmitErrors.reason_for_return = ''"
                      placeholder="e.g. Follow-up consultation, recurrence of symptoms"
                      class="w-full px-3.5 py-2 border rounded-xl text-xs outline-none"
                      :class="readmitErrors.reason_for_return ? 'border-red-400 bg-red-50/30 focus:border-red-500' : 'border-gray-300 focus:border-blue-600'"
                    />
                    <p v-if="readmitErrors.reason_for_return" class="text-[11px] font-medium text-red-600 mt-1">{{ readmitErrors.reason_for_return }}</p>
                  </div>
                </div>
                </div>
              </div>

              <!-- Pinned Modal Footer Actions -->
              <div class="px-6 py-4 border-t border-gray-100 bg-gray-50/40 flex items-center justify-end space-x-3 shrink-0">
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
      </transition>
    </Teleport>

  </div>
</template>

<script>
// Keep last viewed paginated table data across sidebar tab switches so the screen
// displays immediately without blanking out while silently refreshing in the background.
const outpatientHistoryCache = {
  history: { page: 1, perPage: 10, rows: [], total: 0, lastPage: 1 },
  ready: { page: 1, perPage: 10, rows: [], total: 0, lastPage: 1 },
  historyTotalCount: 0,
  readyTotalCount: 0,
  hasLoaded: false
};
</script>

<script setup>
import { ref, computed, watch, onMounted, onBeforeUnmount } from 'vue';
import { useDataStore } from '@/stores/dataStore';
import { useDialog } from '@/composables/useDialog';
import { useToast } from '@/composables/useToast';

const dialog = useDialog();
const toast = useToast();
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
  Activity,
  Filter,
  ArrowUpDown
} from 'lucide-vue-next';
import OutpatientMedicalModal from './OutpatientMedicalModal.vue';
import MedicalTermSelect from '@/components/common/MedicalTermSelect.vue';
import TablePagination from '@/components/common/TablePagination.vue';
import { mapLaravelErrors } from '@/utils/validationHelpers';

const emit = defineEmits(['navigate', 'patient-readmitted']);
const dataStore = useDataStore();

const isLoading = ref(false);
const isTableLoading = ref(false);
const searchQuery = ref('');
const filterMode = ref('history'); // default to 'history'
const statusFilter = ref('all'); // 'all', 'admitted', 'discharged'
const dateSortOrder = ref('latest'); // 'latest', 'earliest'

// Independent server-side pagination states for Patient History vs Ready for Readmission
// Hydrated from module cache so sidebar navigation never blanks out the table
const tableStates = ref({
  history: {
    page: outpatientHistoryCache.history.page,
    perPage: outpatientHistoryCache.history.perPage,
    rows: [...outpatientHistoryCache.history.rows],
    total: outpatientHistoryCache.history.total,
    lastPage: outpatientHistoryCache.history.lastPage
  },
  ready: {
    page: outpatientHistoryCache.ready.page,
    perPage: outpatientHistoryCache.ready.perPage,
    rows: [...outpatientHistoryCache.ready.rows],
    total: outpatientHistoryCache.ready.total,
    lastPage: outpatientHistoryCache.ready.lastPage
  }
});

const historyTotalCount = ref(outpatientHistoryCache.historyTotalCount);
const readyTotalCount = ref(outpatientHistoryCache.readyTotalCount);
let searchDebounceTimer = null;
let latestFetchSeq = 0;
let suppressFilterWatch = false;

const activePagination = computed(() => tableStates.value[filterMode.value]);
const displayedRecords = computed(() => activePagination.value.rows);
const activeTotalRecords = computed(() => activePagination.value.total);
const activeTotalPages = computed(() => activePagination.value.lastPage);

async function fetchActiveTablePage(targetMode = filterMode.value) {
  const state = tableStates.value[targetMode];
  if (!state) return;

  const seq = ++latestFetchSeq;
  const hadCachedRows = state.rows.length > 0;
  if (!hadCachedRows) {
    isTableLoading.value = true;
  }
  try {
    const res = await dataStore.fetchPaginatedPatientHistory({
      mode: targetMode,
      status: targetMode === 'history' ? statusFilter.value : 'all',
      search: searchQuery.value.trim(),
      sort: dateSortOrder.value,
      page: state.page,
      perPage: state.perPage
    });

    // Ignore stale out-of-order responses
    if (seq !== latestFetchSeq) return;

    const meta = res?.meta || {};
    state.rows = Array.isArray(res?.data) ? res.data : [];
    state.total = Number(meta.total ?? state.rows.length);
    state.lastPage = Math.max(1, Number(meta.last_page ?? 1));
    state.page = Math.min(Math.max(1, Number(meta.current_page ?? state.page)), state.lastPage);
    state.perPage = Number(meta.per_page ?? state.perPage);

    if (res?.counts) {
      historyTotalCount.value = Number(res.counts.history_total ?? historyTotalCount.value);
      readyTotalCount.value = Number(res.counts.ready_total ?? readyTotalCount.value);
    }

    // Save unfiltered default state in cache for instant re-entry
    if (!searchQuery.value.trim() && (targetMode !== 'history' || statusFilter.value === 'all') && dateSortOrder.value === 'latest') {
      outpatientHistoryCache[targetMode] = {
        page: state.page,
        perPage: state.perPage,
        rows: [...state.rows],
        total: state.total,
        lastPage: state.lastPage
      };
      outpatientHistoryCache.historyTotalCount = historyTotalCount.value;
      outpatientHistoryCache.readyTotalCount = readyTotalCount.value;
      outpatientHistoryCache.hasLoaded = true;
    }
  } catch (err) {
    console.error('Error loading paginated patient history:', err);
  } finally {
    if (seq === latestFetchSeq) {
      isTableLoading.value = false;
    }
  }
}

function handlePageChange(nextPage) {
  const state = tableStates.value[filterMode.value];
  if (!state || state.page === nextPage) return;
  state.page = nextPage;
  fetchActiveTablePage(filterMode.value);
}

function handlePerPageChange(nextPerPage) {
  const state = tableStates.value[filterMode.value];
  if (!state) return;
  state.perPage = nextPerPage;
  state.page = 1; // Always reset to page 1 when changing records per page
  fetchActiveTablePage(filterMode.value);
}

function setFilterMode(mode) {
  if (filterMode.value === mode) return;
  filterMode.value = mode;
  // Preserve each table's independent page, perPage, and Patient History's statusFilter
  fetchActiveTablePage(mode);
}

function resetFilters() {
  if (searchDebounceTimer) {
    clearTimeout(searchDebounceTimer);
    searchDebounceTimer = null;
  }
  suppressFilterWatch = true;
  searchQuery.value = '';
  if (filterMode.value === 'history') {
    statusFilter.value = 'all';
  }
  dateSortOrder.value = 'latest';
  tableStates.value[filterMode.value].page = 1;
  setTimeout(() => {
    suppressFilterWatch = false;
  }, 0);
  fetchActiveTablePage(filterMode.value);
}

// Reset active table to page 1 (preserving its perPage) when search, status filter, or sort changes
watch(searchQuery, () => {
  if (suppressFilterWatch) return;
  if (searchDebounceTimer) clearTimeout(searchDebounceTimer);
  searchDebounceTimer = setTimeout(() => {
    tableStates.value[filterMode.value].page = 1;
    fetchActiveTablePage(filterMode.value);
  }, 250);
});

watch([statusFilter, dateSortOrder], () => {
  if (suppressFilterWatch) return;
  tableStates.value[filterMode.value].page = 1;
  fetchActiveTablePage(filterMode.value);
});

onBeforeUnmount(() => {
  if (searchDebounceTimer) {
    clearTimeout(searchDebounceTimer);
    searchDebounceTimer = null;
  }
});

function getRecordTimestamp(record) {
  if (!record) return 0;
  const dateVal = record.admission_date || record.discharge_date || record.created_at;
  if (!dateVal) return 0;
  try {
    const str = String(dateVal).includes(' ') && !String(dateVal).includes('T')
      ? String(dateVal).replace(' ', 'T')
      : dateVal;
    const time = new Date(str).getTime();
    return isNaN(time) ? 0 : time;
  } catch (e) {
    return 0;
  }
}

const showMedicalModal = ref(false);
const selectedRecord = ref(null);

const showReadmitModal = ref(false);
const recordToReadmit = ref(null);
const isReadmitting = ref(false);
const emptyReadmitErrors = () => ({
  physician: '',
  chief_complaint: '',
  chief_complaint_details: '',
  condition: '',
  comorbidities: '',
  symptoms: '',
  reason_for_return: ''
});
const readmitErrors = ref(emptyReadmitErrors());
const readmitForm = ref({
  admissionType: 'Inpatient',
  ward: '',
  physician: '',
  chief_complaint: '',
  chief_complaint_details: '',
  condition: '',
  comorbidities: '',
  symptoms: '',
  reason_for_return: ''
});

const doctorsList = computed(() => {
  return (dataStore.users || []).filter(u => (u.role === 'Doctor' || u.role === 'doctor') && u.status === 'Active');
});

const activeWardsList = computed(() => {
  const allowClinic = readmitForm.value.admissionType === 'Outpatient';
  return (dataStore.wards || []).filter(w => w.status === 'Active' && (allowClinic || !isClinicWard(w)));
});

const selectedWardDetails = computed(() => {
  if (!readmitForm.value.ward) return null;
  return (dataStore.wards || []).find(w => w.name === readmitForm.value.ward);
});

function isClinicWard(ward) {
  if (!ward) return false;
  if (typeof ward === 'object' && ward.is_clinic) return true;
  const name = typeof ward === 'string' ? ward : ward.name;
  const norm = String(name || '').trim().toLowerCase().replace(/\s+/g, ' ');
  return norm === 'clinic' || norm === 'clinic room' || norm === 'outpatient clinic' || norm.startsWith('clinic ');
}

watch(
  () => readmitForm.value.admissionType,
  (newType) => {
    if (newType !== 'Outpatient' && isClinicWard(readmitForm.value.ward)) {
      readmitForm.value.ward = '';
    }
  }
);

function isWardFull(ward) {
  if (isClinicWard(ward)) return false;
  return (ward.available_beds || 0) <= 0 || ward.is_full;
}

onMounted(async () => {
  await refreshHistory(false);
});

async function refreshHistory(forceAll = false) {
  isLoading.value = true;
  try {
    const tasks = [fetchActiveTablePage(filterMode.value)];
    if (forceAll || !dataStore.patients?.length) {
      tasks.push(dataStore.fetchPatients());
    }
    if (forceAll || !dataStore.wards?.length) {
      tasks.push(dataStore.fetchWards());
    }
    if (forceAll || !dataStore.users?.length) {
      tasks.push(dataStore.fetchUsers());
    }
    if (forceAll || !dataStore.medicalTerms?.diagnoses?.length) {
      tasks.push(dataStore.fetchMedicalTerms());
    }
    await Promise.all(tasks);
  } catch (err) {
    console.error('Error refreshing history:', err);
  } finally {
    isLoading.value = false;
  }
}

const totalHistoryCount = computed(() => historyTotalCount.value);
const availableForReadmissionCount = computed(() => readyTotalCount.value);

function openMedicalModal(record) {
  selectedRecord.value = record;
  showMedicalModal.value = true;
}

function promptReadmit(record) {
  if (!dataStore.medicalTerms.diagnoses || dataStore.medicalTerms.diagnoses.length === 0) {
    dataStore.fetchMedicalTerms();
  }
  recordToReadmit.value = record;
  const nextType = record.admission_type || 'Inpatient';
  const nextWard = nextType !== 'Outpatient' && isClinicWard(record.ward) ? '' : (record.ward || '');
  readmitForm.value = {
    admissionType: nextType,
    ward: nextWard,
    physician: record.attending_physician || '',
    chief_complaint: record.chief_complaint || '',
    chief_complaint_details: record.chief_complaint_details || '',
    condition: record.condition || '',
    comorbidities: record.comorbidities || '',
    symptoms: record.symptoms || '',
    reason_for_return: ''
  };
  readmitErrors.value = emptyReadmitErrors();
  showReadmitModal.value = true;
}

function closeReadmitModal() {
  showReadmitModal.value = false;
  recordToReadmit.value = null;
  readmitErrors.value = emptyReadmitErrors();
}

watch(() => readmitForm.value.chief_complaint, (val) => {
  if (String(val || '').trim() && readmitErrors.value.chief_complaint) readmitErrors.value.chief_complaint = '';
});
watch(() => readmitForm.value.condition, (val) => {
  if (String(val || '').trim() && readmitErrors.value.condition) readmitErrors.value.condition = '';
});
watch(() => readmitForm.value.comorbidities, (val) => {
  if (String(val || '').trim() && readmitErrors.value.comorbidities) readmitErrors.value.comorbidities = '';
});
watch(() => readmitForm.value.symptoms, (val) => {
  if (String(val || '').trim() && readmitErrors.value.symptoms) readmitErrors.value.symptoms = '';
});

async function executeReadmission() {
  if (!recordToReadmit.value) return;

  const errs = {
    physician: !String(readmitForm.value.physician || '').trim() ? 'Attending Physician is required.' : '',
    chief_complaint: !String(readmitForm.value.chief_complaint || '').trim() ? 'Chief Complaint is required.' : '',
    chief_complaint_details: !String(readmitForm.value.chief_complaint_details || '').trim() ? 'Additional Complaint Details is required.' : '',
    condition: !String(readmitForm.value.condition || '').trim() ? 'Primary Admitting Diagnosis is required.' : '',
    comorbidities: !String(readmitForm.value.comorbidities || '').trim() ? 'Additional Diagnosis (Co-morbidities) is required. Select one or choose "None".' : '',
    symptoms: !String(readmitForm.value.symptoms || '').trim() ? 'Symptoms is required. Select symptoms or choose "None Reported".' : '',
    reason_for_return: !String(readmitForm.value.reason_for_return || '').trim() ? 'Reason for Return Visit is required.' : ''
  };
  readmitErrors.value = errs;
  if (Object.values(errs).some(Boolean)) {
    return;
  }

  // Validation: if ward is chosen, ensure it has available beds (Clinic has no beds, exempt)
  if (readmitForm.value.ward && readmitForm.value.ward !== 'N/A') {
    const chosenWard = (dataStore.wards || []).find(w => w.name === readmitForm.value.ward);
    if (chosenWard && !isClinicWard(chosenWard) && (chosenWard.available_beds || 0) <= 0) {
      await dialog.warning({
        title: 'Selected Ward Is Full',
        message: 'The selected ward is full (0 available beds). Please select another ward with available beds.',
        confirmText: 'OK'
      });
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
      chief_complaint_details: readmitForm.value.chief_complaint_details || null,
      condition: readmitForm.value.condition || null,
      comorbidities: readmitForm.value.comorbidities || null,
      symptoms: readmitForm.value.symptoms || null,
      reason_for_return: readmitForm.value.reason_for_return || null
    };

    const readmittedRes = await dataStore.readmitPatient(target.patient_id, readmitForm.value.admissionType, extraData);
    await fetchActiveTablePage(filterMode.value);
    const patientName = readmittedRes?.patient?.name
      || [readmittedRes?.patient?.first_name, readmittedRes?.patient?.last_name].filter(Boolean).join(' ')
      || target.patient_name
      || 'Patient';
    closeReadmitModal();
    toast.success(
      'Patient Readmitted Successfully',
      `${patientName} has been successfully readmitted.`
    );
    // Notify parent to navigate to Admitted Patients list
    emit('patient-readmitted', target);
    emit('navigate', 'patients');
  } catch (err) {
    if (err?.response?.data?.errors) {
      readmitErrors.value = {
        ...readmitErrors.value,
        ...mapLaravelErrors(err.response.data.errors)
      };
    }
    toast.error(
      'Patient Readmission Failed',
      err?.response?.data?.message || 'Unable to readmit the patient. Please try again.'
    );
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
