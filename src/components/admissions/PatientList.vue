<template>
  <div class="space-y-6 max-w-full pb-8">
    <!-- Search and Filter Toolbar -->
    <div class="bg-white rounded-2xl p-4 md:p-5 shadow-sm border border-gray-100 space-y-3.5">
      <!-- Toolbar Header: Filter Title, Matching Count & Admit New Patient CTA -->
      <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div class="flex items-center flex-wrap gap-2.5">
          <div class="inline-flex items-center gap-2 text-sm font-bold text-gray-800">
            <div class="w-8 h-8 rounded-lg bg-[#e6f4f1] text-[#00a67e] flex items-center justify-center shrink-0">
              <Filter :size="16" />
            </div>
            <span>Search &amp; Filter Patients</span>
          </div>
          <span class="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold bg-gray-100 text-gray-700">
            {{ filteredPatients.length }} of {{ totalEligiblePatients }} patient{{ totalEligiblePatients === 1 ? '' : 's' }}
          </span>
          <span
            v-if="activeFilterCount > 0"
            class="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-bold bg-[#e6f4f1] text-[#007a5e] border border-[#b0dfd3]"
          >
            {{ activeFilterCount }} filter{{ activeFilterCount === 1 ? '' : 's' }} active
          </span>
        </div>

        <button
          type="button"
          @click="showAdmitModal = true"
          class="bg-[#00a67e] hover:bg-[#008a61] text-white px-4 py-2.5 rounded-xl flex items-center justify-center space-x-2 text-sm font-semibold transition-colors shadow-sm whitespace-nowrap w-full sm:w-auto cursor-pointer"
        >
          <UserPlus :size="17" />
          <span>Admit New Patient</span>
        </button>
      </div>

      <!-- Unified Responsive Search Bar + 3 Searchable Dropdown Filters + Reset Button -->
      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-[minmax(210px,1.5fr)_minmax(145px,1fr)_minmax(160px,1fr)_minmax(175px,1.15fr)_auto] gap-2.5 items-center">
        <!-- Existing Search Bar -->
        <div class="relative w-full sm:col-span-2 lg:col-span-1">
          <div class="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <Search :size="16" class="text-gray-400" />
          </div>
          <input
            v-model="searchQuery"
            type="text"
            placeholder="Search by name, ID, ward, physician, or diagnosis..."
            class="w-full h-[42px] pl-9 pr-8 py-2 border border-gray-200 rounded-xl text-xs sm:text-sm focus:outline-none focus:border-[#00a67e] focus:ring-1 focus:ring-[#00a67e] transition-colors bg-white text-gray-800 placeholder-gray-400"
          />
          <button
            v-if="searchQuery"
            type="button"
            @click="searchQuery = ''"
            class="absolute inset-y-0 right-0 pr-2.5 flex items-center text-gray-400 hover:text-gray-600 cursor-pointer"
            aria-label="Clear search keyword"
          >
            <X :size="14" />
          </button>
        </div>

        <!-- Ward Searchable Filter -->
        <SearchableFilterDropdown
          v-model="selectedWard"
          :options="wardFilterOptions"
          default-label="All Wards"
          search-placeholder="Search wards..."
          :icon="Bed"
        />

        <!-- Attending Physician Searchable Filter -->
        <SearchableFilterDropdown
          v-model="selectedPhysician"
          :options="physicianFilterOptions"
          default-label="All Physicians"
          search-placeholder="Search physicians..."
          :icon="Stethoscope"
        />

        <!-- Diagnosis Searchable Filter -->
        <SearchableFilterDropdown
          v-model="selectedDiagnosis"
          :options="diagnosisFilterOptions"
          default-label="All Diagnoses"
          search-placeholder="Search diagnoses..."
          :icon="Activity"
        />

        <!-- Reset Filters Button -->
        <button
          type="button"
          @click="resetFilters"
          :disabled="!hasAnyFilterOrSearch"
          class="h-[42px] px-3.5 rounded-xl border text-xs font-bold flex items-center justify-center gap-1.5 whitespace-nowrap transition-all sm:col-span-2 lg:col-span-1"
          :class="hasAnyFilterOrSearch
            ? 'bg-gray-100 hover:bg-gray-200 border-gray-200 text-gray-700 cursor-pointer'
            : 'bg-gray-50 border-gray-100 text-gray-300 cursor-not-allowed'"
          title="Reset search and all filters to default"
        >
          <RotateCcw :size="14" />
          <span>Reset Filters</span>
        </button>
      </div>
    </div>

    <!-- Patients Table -->
    <div class="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
      <div class="px-5 py-4 border-b border-gray-100 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
        <h2 class="text-base font-bold text-gray-900">Admitted Patients List</h2>
        <span class="text-xs text-gray-500">
          Showing
          <strong class="text-gray-800">{{ filteredPatients.length === 0 ? 0 : pageStartIndex + 1 }}–{{ Math.min(pageEndIndex, filteredPatients.length) }}</strong>
          of
          <strong class="text-gray-800">{{ filteredPatients.length }}</strong>
          matching record{{ filteredPatients.length === 1 ? '' : 's' }}
        </span>
      </div>
      <div class="w-full">
        <table class="w-full text-left border-collapse table-auto">
          <thead>
            <tr class="bg-gray-50/80 border-b border-gray-200 text-[11px] font-bold text-gray-600 uppercase tracking-wider">
              <th class="pl-5 pr-2.5 py-3.5">Patient Name</th>
              <th class="px-2 py-3.5 text-center">Age</th>
              <th class="px-2.5 py-3.5">Ward</th>
              <th class="px-2.5 py-3.5">Attending Physician</th>
              <th class="px-2.5 py-3.5">Diagnosis</th>
              <th class="px-2.5 py-3.5">Admission Date & Time</th>
              <th class="px-2.5 py-3.5">Status</th>
              <th class="pl-2.5 pr-5 py-3.5 text-right">Action</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-gray-50">
            <tr 
              v-for="patient in paginatedPatients" 
              :key="patient.id" 
              @click="viewPatientDetails(patient)"
              class="hover:bg-gray-50/80 transition-colors cursor-pointer group"
              title="Click to view details, edit patient profile or medical information"
            >
              <td class="pl-5 pr-2.5 py-3.5">
                <div class="flex flex-wrap items-center gap-1.5">
                  <button 
                    type="button"
                    @click.stop="viewPatientDetails(patient)" 
                    class="font-semibold text-gray-900 group-hover:text-[#007a5e] text-[13px] leading-snug group-hover:underline text-left focus:outline-none cursor-pointer transition-colors"
                  >
                    {{ patient.name }}
                  </button>
                  <span
                    v-if="patient.admissionType === 'Outpatient'"
                    class="inline-flex items-center gap-1 text-[11px] font-medium text-amber-700"
                    title="Outpatient: Visible only to Admissions Admin"
                  >
                    <span class="w-1.5 h-1.5 rounded-full bg-amber-500"></span>
                    Outpatient
                  </span>
                  <span
                    v-else-if="patient.admissionType && patient.admissionType !== 'Inpatient'"
                    class="inline-flex items-center gap-1 text-[11px] font-medium text-slate-600"
                  >
                    <span class="w-1.5 h-1.5 rounded-full bg-slate-400"></span>
                    {{ patient.admissionType }}
                  </span>
                </div>
              </td>
              <td class="px-2 py-3.5 text-xs text-gray-600 text-center whitespace-nowrap">
                {{ patient.age }}
              </td>
              <td class="px-2.5 py-3.5 text-left">
                <span
                  class="text-xs font-semibold leading-snug block text-left"
                  :class="!patient.ward || patient.ward === 'N/A' ? 'text-gray-400 italic font-normal' : 'text-gray-800'"
                >
                  {{ patient.ward || patient.room || 'N/A' }}
                </span>
              </td>
              <td class="px-2.5 py-3.5 text-xs text-gray-600 font-medium leading-snug">
                {{ patient.physician }}
              </td>
              <td class="px-2.5 py-3.5 text-[13px] font-semibold text-gray-900 leading-snug">
                {{ patient.condition }}
              </td>
              <td class="px-2.5 py-3.5 text-xs text-gray-600 leading-snug">
                {{ formatDateTime(patient.admissionDate) }}
              </td>
              <td class="px-2.5 py-3.5 whitespace-nowrap">
                <span
                  class="inline-flex items-center text-xs font-semibold"
                  :class="{
                    'text-gray-800': patient.status === 'Active',
                    'text-amber-700': patient.status === 'Pending',
                    'text-gray-500': patient.status === 'Discharged'
                  }"
                >
                  <span class="w-2 h-2 rounded-full mr-1.5 shrink-0" :class="{
                    'bg-emerald-500': patient.status === 'Active',
                    'bg-amber-500': patient.status === 'Pending',
                    'bg-gray-400': patient.status === 'Discharged'
                  }"></span>
                  {{ patient.status === 'Active' ? 'Admitted' : patient.status }}
                </span>
              </td>
              <td class="pl-2.5 pr-5 py-3.5" @click.stop>
                <div class="flex flex-wrap xl:flex-nowrap items-center justify-end gap-1.5">
                  <button
                    v-if="patient.status !== 'Discharged'"
                    type="button"
                    @click.stop="openReassignModal(patient)"
                    class="bg-emerald-600 hover:bg-emerald-700 text-white px-2.5 py-1.5 rounded-lg text-[11px] font-bold transition-all shadow-xs flex items-center space-x-1 whitespace-nowrap cursor-pointer hover:shadow"
                    title="Reassign attending physician for this patient"
                  >
                    <UserCheck :size="12" />
                    <span>Reassign (Doctor)</span>
                  </button>
                  <button
                    v-if="patient.status !== 'Discharged'"
                    type="button"
                    @click.stop="confirmDischarge(patient)"
                    class="bg-blue-600 hover:bg-blue-700 text-white px-2.5 py-1.5 rounded-lg text-[11px] font-bold transition-all shadow-xs text-center leading-tight whitespace-nowrap cursor-pointer hover:shadow"
                  >
                    Discharge
                  </button>
                  <span v-else class="text-gray-400 text-xs font-bold italic block text-center">
                    Discharged
                  </span>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <div v-if="filteredPatients.length === 0" class="p-12 text-center">
        <Users :size="48" class="mx-auto mb-4 text-gray-300" />
        <h3 class="text-base font-semibold text-gray-900 mb-1.5">
          No matching patients found. Try adjusting your search or selected filters.
        </h3>
        <button
          v-if="hasAnyFilterOrSearch"
          type="button"
          @click="resetFilters"
          class="mt-3 inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#e6f4f1] hover:bg-[#d2ede6] text-[#007a5e] text-xs font-bold transition-colors cursor-pointer"
        >
          <RotateCcw :size="14" />
          <span>Reset Filters</span>
        </button>
      </div>

      <!-- Pagination Controls -->
      <div
        v-if="filteredPatients.length > 0 && totalPages > 1"
        class="px-5 py-3.5 border-t border-gray-100 bg-gray-50/60 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3"
      >
        <p class="text-xs text-gray-500">
          Page <strong class="text-gray-800">{{ currentPage }}</strong> of <strong class="text-gray-800">{{ totalPages }}</strong>
        </p>
        <div class="flex items-center gap-1.5 flex-wrap">
          <button
            type="button"
            @click="goToPage(currentPage - 1)"
            :disabled="currentPage <= 1"
            class="px-3 py-1.5 rounded-lg border text-xs font-semibold transition-colors flex items-center gap-1"
            :class="currentPage <= 1 ? 'bg-white border-gray-100 text-gray-300 cursor-not-allowed' : 'bg-white border-gray-200 text-gray-700 hover:bg-gray-100 cursor-pointer'"
          >
            <ChevronLeft :size="14" />
            <span>Prev</span>
          </button>

          <button
            v-for="page in visiblePages"
            :key="page"
            type="button"
            @click="goToPage(page)"
            class="min-w-[32px] h-8 px-2 rounded-lg text-xs font-bold transition-colors cursor-pointer"
            :class="page === currentPage
              ? 'bg-[#00a67e] text-white shadow-xs'
              : 'bg-white border border-gray-200 text-gray-700 hover:bg-gray-100'"
          >
            {{ page }}
          </button>

          <button
            type="button"
            @click="goToPage(currentPage + 1)"
            :disabled="currentPage >= totalPages"
            class="px-3 py-1.5 rounded-lg border text-xs font-semibold transition-colors flex items-center gap-1"
            :class="currentPage >= totalPages ? 'bg-white border-gray-100 text-gray-300 cursor-not-allowed' : 'bg-white border-gray-200 text-gray-700 hover:bg-gray-100 cursor-pointer'"
          >
            <span>Next</span>
            <ChevronRight :size="14" />
          </button>
        </div>
      </div>
    </div>

    <PatientRegistration 
      :show="showAdmitModal" 
      :patientToEdit="selectedPatientToEdit"
      :openMedicalFirst="shouldOpenMedicalFirst"
      @close="closeRegistration" 
      @admitted="handleAdmitted" 
      @updated="handleUpdated"
    />

    <PatientDetailsModal 
      :show="showDetailsModal"
      :patient="selectedPatient"
      @close="showDetailsModal = false"
      @edit="openEditModal"
      @edit-medical="openMedicalEditModal"
      @edit-room="openRoomInfoModal"
    />

    <EditRoomInfoModal
      :show="showRoomInfoModal"
      :patient="patientForRoomEdit"
      @close="closeRoomInfoModal"
      @saved="handleRoomInfoSaved"
      @error="handleRoomInfoError"
    />

    <ConfirmDialog
      :show="showDischargeConfirm"
      title="Confirm Discharge"
      :message="`Are you sure you want to discharge patient '${patientToDischarge?.name}'?`"
      confirmText="Yes, Discharge"
      cancelText="No, Cancel"
      loadingText="Discharging..."
      :loading="isDischarging"
      variant="danger"
      @cancel="cancelDischargeConfirm"
      @confirm="handleDischargeConfirm"
    />

    <!-- REASSIGN DOCTOR MODAL -->
    <Teleport to="body">
      <transition
        enter-active-class="transition duration-200 ease-out"
        enter-from-class="opacity-0 scale-95"
        enter-to-class="opacity-100 scale-100"
        leave-active-class="transition duration-150 ease-in"
        leave-from-class="opacity-100 scale-100"
        leave-to-class="opacity-0 scale-95"
      >
        <div v-if="showReassignModal && patientToReassign" class="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 overflow-y-auto">
          <!-- Backdrop -->
          <div class="fixed inset-0 bg-gray-900/40 backdrop-blur-sm" @click="closeReassignModal"></div>

          <!-- Dialog -->
          <div class="bg-white rounded-2xl shadow-xl w-full max-w-3xl max-h-[90vh] flex flex-col relative z-10 overflow-hidden border border-gray-100 my-6">
            <!-- Modal Header -->
            <div class="px-6 py-5 border-b border-gray-100 flex items-center justify-between bg-emerald-50/50 shrink-0">
              <div class="flex items-center space-x-3">
                <div class="w-10 h-10 rounded-xl bg-emerald-100 text-[#00a67e] flex items-center justify-center font-bold">
                  <UserCheck :size="20" />
                </div>
                <div>
                  <h3 class="text-lg font-bold text-gray-800">Reassign Attending Physician</h3>
                  <p class="text-xs text-gray-500">Change assigned doctor and record reassignment history</p>
                </div>
              </div>
              <button @click="closeReassignModal" class="text-gray-400 hover:text-gray-600 p-1.5 rounded-full hover:bg-white/80 cursor-pointer transition-colors">
                <X :size="20" />
              </button>
            </div>

            <!-- Modal Body -->
            <div class="p-6 overflow-y-auto flex-1 space-y-5 bg-gray-50/30 custom-scrollbar">
              
              <!-- Patient Summary Card -->
              <div class="bg-white rounded-xl p-4 border border-gray-200 shadow-2xs space-y-3">
                <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div>
                    <span class="text-[10px] font-bold text-gray-400 uppercase tracking-wider font-mono">
                      PAT-{{ String(patientToReassign.id).padStart(4, '0') }}
                    </span>
                    <h4 class="font-bold text-base text-gray-900">{{ patientToReassign.name }}</h4>
                    <p class="text-xs text-gray-500">
                      {{ patientToReassign.age }} yrs old · {{ patientToReassign.gender }}
                      <span v-if="patientToReassign.condition" class="text-emerald-700 font-semibold ml-1">
                        · {{ patientToReassign.condition }}
                      </span>
                    </p>
                  </div>
                  <div class="sm:text-right">
                    <span class="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-bold bg-[#e6f4f1] text-[#00a67e]">
                      {{ patientToReassign.ward || patientToReassign.room || 'Unassigned Ward' }}
                    </span>
                  </div>
                </div>

                <!-- Current Doctor Pill -->
                <div class="pt-2.5 border-t border-gray-100 flex items-center justify-between">
                  <span class="text-xs font-semibold text-gray-500">Currently Assigned Doctor:</span>
                  <span class="text-xs font-bold text-gray-800 bg-gray-100 px-3 py-1 rounded-lg border border-gray-200 flex items-center space-x-1.5">
                    <Stethoscope :size="13" class="text-blue-600" />
                    <span>{{ patientToReassign.physician || 'Not Assigned' }}</span>
                  </span>
                </div>
              </div>

              <!-- Reassign Form -->
              <form @submit.prevent="handleReassignDoctor" class="space-y-4">
                <!-- Select New Doctor -->
                <div>
                  <label class="block text-xs font-bold text-gray-700 mb-1.5">
                    Select New Attending Physician <span class="text-red-500">*</span>
                  </label>
                  <select
                    v-model="selectedNewDoctor"
                    required
                    class="w-full px-3.5 py-2.5 border border-gray-300 rounded-xl text-sm font-semibold focus:border-[#00a67e] focus:ring-1 focus:ring-[#00a67e] outline-none bg-white cursor-pointer transition-all"
                  >
                    <option value="" disabled>Select New Attending Physician</option>
                    <option
                      v-for="doc in activeDoctors"
                      :key="doc.id"
                      :value="doc.name"
                      :disabled="doc.name === patientToReassign.physician"
                      :class="{'text-gray-400 bg-gray-50': doc.name === patientToReassign.physician}"
                    >
                      {{ doc.name }} {{ doc.name === patientToReassign.physician ? '(Currently Assigned)' : '' }}
                    </option>
                  </select>
                </div>

                <!-- Reason for Reassignment -->
                <div>
                  <div class="flex items-center justify-between mb-1.5">
                    <label class="block text-xs font-bold text-gray-700">
                      Reason for Reassignment <span class="text-red-500">*</span>
                    </label>
                    <span v-if="selectedReasonPreset === 'Other Reason'" class="text-[11px] font-bold text-emerald-700">
                      Specify Other Reason Below
                    </span>
                  </div>

                  <!-- Quick Reason Chips including 'Other Reason' -->
                  <div class="flex flex-wrap gap-1.5 mb-2">
                    <button
                      type="button"
                      v-for="preset in [
                        'Shift / Duty Rotation',
                        'Specialist Consultation',
                        'Physician Unavailable / On Leave',
                        'Patient / Family Request',
                        'Ward Transfer Adjustment',
                        'Other Reason'
                      ]"
                      :key="preset"
                      @click="selectPresetReason(preset)"
                      class="px-2.5 py-1 rounded-lg text-[11px] font-semibold border transition-all cursor-pointer flex items-center space-x-1"
                      :class="selectedReasonPreset === preset ? 'bg-emerald-50 text-emerald-800 border-emerald-400 font-bold shadow-2xs' : 'bg-white text-gray-600 border-gray-200 hover:bg-gray-50'"
                    >
                      <span v-if="selectedReasonPreset === preset" class="w-1.5 h-1.5 rounded-full bg-emerald-600"></span>
                      <span>{{ preset }}</span>
                    </button>
                  </div>

                  <!-- Input for 'Other Reason' -->
                  <div v-if="selectedReasonPreset === 'Other Reason'" class="p-3 bg-emerald-50/40 rounded-xl border border-emerald-200">
                    <label class="block text-[11px] font-bold text-emerald-900 mb-1">
                      Specify Other Reason <span class="text-red-500">*</span>
                    </label>
                    <textarea
                      v-model="customOtherReason"
                      required
                      rows="2"
                      placeholder="Please describe the other reason for doctor reassignment..."
                      class="w-full px-3 py-2 border border-emerald-300 rounded-lg text-xs focus:border-[#00a67e] focus:ring-1 focus:ring-[#00a67e] outline-none transition-all resize-none bg-white font-medium text-gray-800"
                    ></textarea>
                  </div>

                  <!-- Optional Notes for Preset Reasons -->
                  <div v-else>
                    <textarea
                      v-model="customOtherReason"
                      rows="1"
                      placeholder="Additional notes or remarks for this reason (optional)..."
                      class="w-full px-3 py-1.5 border border-gray-200 rounded-lg text-xs focus:border-[#00a67e] focus:ring-1 focus:ring-[#00a67e] outline-none transition-all resize-none"
                    ></textarea>
                  </div>
                </div>

                <!-- Error Alert -->
                <div v-if="reassignError" class="p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700 font-medium flex items-center space-x-2">
                  <AlertCircle :size="16" class="shrink-0" />
                  <span>{{ reassignError }}</span>
                </div>
              </form>

              <!-- Doctor Assignment History Section (Requirement 1.3) with Dropdown -->
              <div class="border-t border-gray-200 pt-4 space-y-3">
                <div class="flex items-center justify-between">
                  <div class="flex items-center space-x-1.5 text-xs font-bold text-gray-800 uppercase tracking-wider">
                    <History :size="14" class="text-emerald-600" />
                    <span>Doctor Assignment History</span>
                  </div>
                  <span class="text-[10px] font-bold text-gray-500 bg-gray-100 px-2.5 py-0.5 rounded-full">
                    {{ patientDoctorHistory.length }} Record(s) · Click details dropdown to view full info
                  </span>
                </div>

                <div v-if="reassignHistoryLoading" class="p-6 text-center text-xs text-gray-400">
                  Loading assignment history...
                </div>

                <div v-else-if="patientDoctorHistory.length > 0" class="rounded-xl border border-gray-200 bg-white overflow-hidden">
                  <table class="w-full text-left border-collapse text-xs table-fixed">
                    <thead>
                      <tr class="bg-gray-50 text-[10px] font-bold text-gray-500 uppercase tracking-wider border-b border-gray-200">
                        <th class="w-[26%] px-3 py-2.5">Date & Admin</th>
                        <th class="w-[34%] px-3 py-2.5">Doctor Assignment</th>
                        <th class="w-[25%] px-3 py-2.5">Reason</th>
                        <th class="w-[15%] px-2.5 py-2.5 text-center">Action</th>
                      </tr>
                    </thead>
                    <tbody class="divide-y divide-gray-100">
                      <template v-for="(h, idx) in patientDoctorHistory" :key="h.id || idx">
                        <tr
                          class="hover:bg-gray-50/80 transition-colors cursor-pointer"
                          :class="{ 'bg-emerald-50/20': expandedHistoryIds[h.id || idx] }"
                          @click="toggleHistoryDropdown(h.id || idx)"
                        >
                          <td class="px-3 py-2.5">
                            <div class="text-[11px] font-semibold text-gray-700 truncate">
                              {{ formatDateTime(h.reassignment_date || h.reassignmentDate || h.created_at) }}
                            </div>
                            <div class="text-[10px] text-gray-400 truncate">
                              by {{ h.reassigned_by || h.reassignedBy || 'Admin' }}
                            </div>
                          </td>
                          <td class="px-3 py-2.5">
                            <div class="text-xs font-bold text-emerald-700 flex items-center space-x-1 truncate">
                              <span class="w-1.5 h-1.5 rounded-full bg-emerald-600 shrink-0"></span>
                              <span class="truncate">{{ h.new_doctor || h.newDoctor }}</span>
                            </div>
                            <div class="text-[10px] text-gray-500 truncate mt-0.5">
                              <span class="text-gray-400">Prev:</span> {{ (h.previous_doctor || h.previousDoctor) && (h.previous_doctor || h.previousDoctor) !== 'Unassigned' ? (h.previous_doctor || h.previousDoctor) : 'Initial Assignment' }}
                            </div>
                          </td>
                          <td class="px-3 py-2.5">
                            <span class="text-[11px] text-gray-600 truncate block" :title="h.reason">
                              {{ h.reason }}
                            </span>
                          </td>
                          <td class="px-2.5 py-2.5 text-center">
                            <button
                              type="button"
                              @click.stop="toggleHistoryDropdown(h.id || idx)"
                              class="inline-flex items-center space-x-1 px-2 py-1 rounded-lg text-[10px] font-bold border transition-all cursor-pointer"
                              :class="expandedHistoryIds[h.id || idx] ? 'bg-emerald-100 text-emerald-800 border-emerald-300' : 'bg-gray-100 text-gray-600 border-gray-200 hover:bg-gray-200'"
                              title="Dropdown to view full reason and complete medical information"
                            >
                              <span>{{ expandedHistoryIds[h.id || idx] ? 'Hide' : 'Full Info' }}</span>
                              <ChevronDown :size="11" class="transition-transform duration-200" :class="{ 'rotate-180': expandedHistoryIds[h.id || idx] }" />
                            </button>
                          </td>
                        </tr>

                        <!-- DROPDOWN CONTENT: Full Reason & Full Medical Information -->
                        <tr v-if="expandedHistoryIds[h.id || idx]" class="bg-gray-50/70 border-b border-gray-200">
                          <td colspan="4" class="p-3.5">
                            <div class="bg-white rounded-xl p-4 border border-emerald-200/80 shadow-xs space-y-3.5">
                              
                              <!-- 1. Full Reason for Reassignment -->
                              <div>
                                <span class="text-[10px] font-bold text-gray-500 uppercase tracking-wider block mb-1 flex items-center space-x-1">
                                  <FileText :size="12" class="text-emerald-600" />
                                  <span>Full Reason for Reassignment</span>
                                </span>
                                <div class="p-3 rounded-lg bg-emerald-50/30 border border-emerald-100 text-gray-800 font-medium text-xs leading-relaxed whitespace-pre-wrap">
                                  {{ h.reason || 'Attending physician reassignment' }}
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
                                      {{ h.condition || patientToReassign?.condition || 'None Specified' }}
                                    </div>
                                  </div>
                                  <div class="sm:col-span-2">
                                    <span class="text-[10px] font-bold text-gray-400 uppercase block mb-0.5">Chief Complaint (Symptoms)</span>
                                    <div class="text-xs font-semibold text-amber-900 bg-amber-50/50 p-2 rounded-lg border border-amber-100">
                                      {{ h.chief_complaint || h.chiefComplaint || patientToReassign?.chiefComplaint || 'None Reported' }}
                                    </div>
                                  </div>
                                  <div>
                                    <span class="text-[10px] font-bold text-gray-400 uppercase block">Co-morbidities</span>
                                    <div class="text-xs font-medium text-gray-800 mt-0.5">
                                      {{ h.comorbidities || patientToReassign?.comorbidities || 'None' }}
                                    </div>
                                  </div>
                                  <div>
                                    <span class="text-[10px] font-bold text-gray-400 uppercase block">Known Allergies</span>
                                    <div class="text-xs font-medium text-red-600 mt-0.5">
                                      {{ h.allergies || patientToReassign?.allergies || patientToReassign?.otherAllergies || 'None' }}
                                    </div>
                                  </div>
                                  <div>
                                    <span class="text-[10px] font-bold text-gray-400 uppercase block">Dietary Restrictions</span>
                                    <div class="text-xs font-medium text-gray-800 mt-0.5">
                                      {{ h.dietary_restrictions || h.dietaryRestrictions || patientToReassign?.dietaryRestrictions || 'None' }}
                                    </div>
                                  </div>
                                  <div>
                                    <span class="text-[10px] font-bold text-gray-400 uppercase block">Ward & Bed Assignment</span>
                                    <div class="text-xs font-medium text-gray-800 mt-0.5">
                                      {{ (h.ward || patientToReassign?.ward || 'Unassigned') + (h.bed_number || h.bedNumber || patientToReassign?.bedNumber ? ' · Bed ' + (h.bed_number || h.bedNumber || patientToReassign?.bedNumber) : '') }}
                                    </div>
                                  </div>
                                  <div v-if="(h.height || patientToReassign?.height) || (h.weight || patientToReassign?.weight) || (h.blood_type || patientToReassign?.bloodType)" class="sm:col-span-2 pt-2 border-t border-gray-200/60 flex flex-wrap items-center gap-4 text-[11px] text-gray-600">
                                    <span v-if="h.height || patientToReassign?.height">Height: <strong>{{ h.height || patientToReassign?.height }} cm</strong></span>
                                    <span v-if="h.weight || patientToReassign?.weight">Weight: <strong>{{ h.weight || patientToReassign?.weight }} kg</strong></span>
                                    <span v-if="h.blood_type || patientToReassign?.bloodType">Blood Type: <strong class="text-red-600">{{ h.blood_type || patientToReassign?.bloodType }}</strong></span>
                                    <span v-if="h.admission_type || patientToReassign?.admissionType">Admission Type: <strong class="text-blue-700">{{ h.admission_type || patientToReassign?.admissionType }}</strong></span>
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

                <div v-else class="p-4 rounded-xl bg-white border border-gray-200 text-center text-xs text-gray-500">
                  Initial assignment to <strong class="text-gray-700">{{ patientToReassign.physician || 'Attending Physician' }}</strong>. No doctor reassignments recorded yet.
                </div>
              </div>

            </div>

            <!-- Modal Footer -->
            <div class="px-6 py-4 border-t border-gray-100 flex items-center justify-end space-x-2.5 bg-gray-50 shrink-0">
              <button
                type="button"
                @click="closeReassignModal"
                :disabled="isReassigning"
                class="px-4 py-2 text-xs font-bold text-gray-600 hover:text-gray-800 bg-white border border-gray-200 hover:bg-gray-100 rounded-xl transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                @click="handleReassignDoctor"
                :disabled="isReassigning || !selectedNewDoctor"
                class="px-5 py-2 text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 disabled:cursor-not-allowed rounded-xl transition-colors shadow-xs flex items-center space-x-1.5 cursor-pointer"
              >
                <span v-if="isReassigning" class="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin mr-1"></span>
                <span>{{ isReassigning ? 'Reassigning...' : 'Confirm Reassignment' }}</span>
              </button>
            </div>
          </div>
        </div>
      </transition>
    </Teleport>

    <!-- Reassignment Feedback Toast Notification -->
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

import { ref, computed, watch, onMounted } from 'vue';
import { useDataStore } from '@/stores/dataStore';

import {
  Search,
  UserPlus,
  Users,
  UserCheck,
  Stethoscope,
  History,
  X,
  AlertCircle,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  FileText,
  Filter,
  RotateCcw,
  Bed,
  Activity
} from 'lucide-vue-next';
import { formatDateTime } from '@/utils/dateFormatter';
import PatientRegistration from './PatientRegistration.vue';
import PatientDetailsModal from './PatientDetailsModal.vue';
import EditRoomInfoModal from './EditRoomInfoModal.vue';
import ConfirmDialog from '@/components/ConfirmDialog.vue';
import SearchableFilterDropdown from '@/components/common/SearchableFilterDropdown.vue';
import ToastNotification from '@/components/common/ToastNotification.vue';

const dataStore = useDataStore();

const searchQuery = ref('');
const statusFilter = ref('all');
const selectedWard = ref('');
const selectedPhysician = ref('');
const selectedDiagnosis = ref('');
const currentPage = ref(1);
const itemsPerPage = 10;
const showAdmitModal = ref(false);
const showDetailsModal = ref(false);
const selectedPatient = ref(null);
const selectedPatientToEdit = ref(null);
const showRoomInfoModal = ref(false);
const patientForRoomEdit = ref(null);
const showDischargeConfirm = ref(false);
const patientToDischarge = ref(null);
const isDischarging = ref(false);

// Reassign Doctor State
const showReassignModal = ref(false);
const patientToReassign = ref(null);
const selectedNewDoctor = ref('');
const selectedReasonPreset = ref('Shift / Duty Rotation');
const customOtherReason = ref('');
const isReassigning = ref(false);
const reassignError = ref('');
const reassignHistoryLoading = ref(false);
const patientDoctorHistory = ref([]);
const expandedHistoryIds = ref({});

// Toast Notification State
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

function formatPhysicianTitle(name) {
  const clean = String(name || '').trim();
  if (!clean) return 'the new attending physician';
  return /^dr\.?\s+/i.test(clean) ? clean : `Dr. ${clean}`;
}

function toggleHistoryDropdown(id) {
  expandedHistoryIds.value = {
    ...expandedHistoryIds.value,
    [id]: !expandedHistoryIds.value[id]
  };
}

function selectPresetReason(preset) {
  selectedReasonPreset.value = preset;
  reassignError.value = '';
}

function normalizeText(value) {
  return String(value || '').trim().replace(/\s+/g, ' ').toLowerCase();
}

function splitTerms(value) {
  return String(value || '')
    .split(',')
    .map((s) => s.trim().replace(/\s+/g, ' '))
    .filter((s) => {
      const n = s.toLowerCase();
      return s !== '' && !['none', 'none reported', 'n/a', 'na', 'nil', 'null'].includes(n);
    });
}

// Eligible dataset: active & pending patients only (discharged patients are always excluded)
const eligiblePatients = computed(() => {
  return (dataStore.patients || []).filter((p) => p && p.status !== 'Discharged');
});

const totalEligiblePatients = computed(() => eligiblePatients.value.length);

// Dynamic database-driven Ward filter options (all DB wards + any ward on active/pending records, deduplicated)
const wardFilterOptions = computed(() => {
  const fromDb = (dataStore.wards || []).map((w) => w?.name).filter(Boolean);
  const fromPatients = eligiblePatients.value
    .map((p) => p.ward || p.room)
    .filter((w) => w && w !== 'N/A');
  return [...fromDb, ...fromPatients];
});

// Dynamic database-driven Attending Physician filter options (all DB Doctor accounts + assigned doctors, deduplicated)
const physicianFilterOptions = computed(() => {
  const fromUsers = (dataStore.users || [])
    .filter((u) => (u.role || '').toLowerCase() === 'doctor')
    .map((u) => u.name)
    .filter(Boolean);
  const fromPatients = eligiblePatients.value.map((p) => p.physician).filter(Boolean);
  return [...fromUsers, ...fromPatients];
});

// Dynamic database-driven Diagnosis filter options (centralized Master Diagnosis DB + existing primary/additional diagnoses, deduplicated)
const diagnosisFilterOptions = computed(() => {
  const fromMaster = (dataStore.medicalTerms?.diagnoses || []).map((d) => d?.name).filter(Boolean);
  const fromPatients = [];
  for (const p of eligiblePatients.value) {
    if (p.condition) {
      fromPatients.push(p.condition);
      fromPatients.push(...splitTerms(p.condition));
    }
    if (p.comorbidities) {
      fromPatients.push(...splitTerms(p.comorbidities));
    }
  }
  return [...fromMaster, ...fromPatients];
});

const activeFilterCount = computed(() => {
  let count = 0;
  if (selectedWard.value) count += 1;
  if (selectedPhysician.value) count += 1;
  if (selectedDiagnosis.value) count += 1;
  return count;
});

const hasAnyFilterOrSearch = computed(() => {
  return Boolean(searchQuery.value.trim() || selectedWard.value || selectedPhysician.value || selectedDiagnosis.value);
});

function resetFilters() {
  searchQuery.value = '';
  selectedWard.value = '';
  selectedPhysician.value = '';
  selectedDiagnosis.value = '';
  currentPage.value = 1;
}

const activeDoctors = computed(() => {
  return (dataStore.users || []).filter((u) => (u.role || '').toLowerCase() === 'doctor' && u.status === 'Active');
});

onMounted(async () => {
  const fetches = [];
  if (!dataStore.patients || dataStore.patients.length === 0) {
    fetches.push(dataStore.fetchPatients());
  }
  if (!dataStore.wards || dataStore.wards.length === 0) {
    fetches.push(dataStore.fetchWards());
  }
  if (!dataStore.users || dataStore.users.length === 0) {
    fetches.push(dataStore.fetchUsers());
  }
  if (!dataStore.medicalTerms?.diagnoses || dataStore.medicalTerms.diagnoses.length === 0) {
    fetches.push(dataStore.fetchMedicalTerms());
  }
  if (fetches.length > 0) {
    await Promise.allSettled(fetches);
  }
});

function openReassignModal(patient) {
  patientToReassign.value = patient;
  selectedNewDoctor.value = '';
  selectedReasonPreset.value = 'Shift / Duty Rotation';
  customOtherReason.value = '';
  reassignError.value = '';
  expandedHistoryIds.value = {};
  showReassignModal.value = true;
  patientDoctorHistory.value = patient.doctorHistories || [];

  // Fetch updated doctor history from backend
  reassignHistoryLoading.value = true;
  dataStore.fetchDoctorHistory(patient.id)
    .then(hist => {
      patientDoctorHistory.value = hist;
    })
    .catch(err => {
      console.error('Failed to load doctor history:', err);
    })
    .finally(() => {
      reassignHistoryLoading.value = false;
    });
}

function closeReassignModal() {
  showReassignModal.value = false;
  patientToReassign.value = null;
  selectedNewDoctor.value = '';
  selectedReasonPreset.value = 'Shift / Duty Rotation';
  customOtherReason.value = '';
  reassignError.value = '';
  expandedHistoryIds.value = {};
  patientDoctorHistory.value = [];
}

async function handleReassignDoctor() {
  if (isReassigning.value || !patientToReassign.value) return;

  if (!selectedNewDoctor.value) {
    reassignError.value = 'Please select a new attending physician.';
    showToast({
      title: 'Patient Reassignment Failed',
      message: 'Unable to reassign the patient. Please try again.',
      variant: 'error'
    });
    return;
  }
  if (patientToReassign.value?.physician && selectedNewDoctor.value === patientToReassign.value.physician) {
    reassignError.value = 'That physician is already assigned. Please select a different physician.';
    showToast({
      title: 'Patient Reassignment Failed',
      message: 'Unable to reassign the patient. Please try again.',
      variant: 'error'
    });
    return;
  }

  let finalReason = '';
  if (selectedReasonPreset.value === 'Other Reason') {
    if (!customOtherReason.value || !customOtherReason.value.trim()) {
      reassignError.value = 'Please specify the reason under Other Reason.';
      showToast({
        title: 'Patient Reassignment Failed',
        message: 'Unable to reassign the patient. Please try again.',
        variant: 'error'
      });
      return;
    }
    finalReason = customOtherReason.value.trim();
  } else {
    finalReason = selectedReasonPreset.value;
    if (customOtherReason.value && customOtherReason.value.trim()) {
      finalReason += ` - ${customOtherReason.value.trim()}`;
    }
  }

  isReassigning.value = true;
  reassignError.value = '';
  const targetPatientId = patientToReassign.value.id;

  try {
    const savedResult = await dataStore.reassignDoctor(
      targetPatientId,
      selectedNewDoctor.value,
      finalReason
    );

    const savedPhysicianName =
      savedResult?.history?.new_doctor ||
      savedResult?.patient?.physician ||
      selectedNewDoctor.value;

    // Keep open/cached Patient Details synchronized with the freshly saved record
    if (selectedPatient.value && String(selectedPatient.value.id) === String(targetPatientId)) {
      const refreshed = (dataStore.patients || []).find((p) => String(p.id) === String(targetPatientId));
      if (refreshed) {
        selectedPatient.value = refreshed;
      }
    }

    closeReassignModal();

    showToast({
      title: 'Patient Reassigned Successfully',
      message: `The patient has been successfully reassigned to ${formatPhysicianTitle(savedPhysicianName)}.`,
      variant: 'success'
    });
  } catch (err) {
    console.error('Failed to reassign doctor:', err);
    reassignError.value = err?.response?.data?.message || 'Unable to reassign the patient. Please try again.';
    showToast({
      title: 'Patient Reassignment Failed',
      message: 'Unable to reassign the patient. Please try again.',
      variant: 'error'
    });
  } finally {
    isReassigning.value = false;
  }
}

const filteredPatients = computed(() => {
  // Only show active and pending patients — discharged are always excluded
  let patients = [...eligiblePatients.value];

  if (statusFilter.value !== 'all') {
    patients = patients.filter((p) => p.status === statusFilter.value);
  }

  // 1. Ward filter
  if (selectedWard.value) {
    const targetWard = normalizeText(selectedWard.value);
    patients = patients.filter((p) => normalizeText(p.ward || p.room) === targetWard);
  }

  // 2. Attending Physician filter
  if (selectedPhysician.value) {
    const targetPhysician = normalizeText(selectedPhysician.value);
    patients = patients.filter((p) => normalizeText(p.physician) === targetPhysician);
  }

  // 3. Diagnosis filter (matches Primary Admitting Diagnosis OR Additional Diagnosis / Co-morbidities)
  if (selectedDiagnosis.value) {
    const targetDiag = normalizeText(selectedDiagnosis.value);
    patients = patients.filter((p) => {
      if (normalizeText(p.condition) === targetDiag) return true;
      const primaryParts = splitTerms(p.condition).map(normalizeText);
      if (primaryParts.includes(targetDiag)) return true;
      const additionalParts = splitTerms(p.comorbidities).map(normalizeText);
      return additionalParts.includes(targetDiag);
    });
  }

  // 4. Existing Search Bar (case-insensitive partial keyword matching)
  const query = searchQuery.value.trim().toLowerCase();
  if (query) {
    patients = patients.filter((p) => {
      const formattedId = p.id !== undefined && p.id !== null ? `pat-${String(p.id).padStart(4, '0')}` : '';
      return (
        (p.name && p.name.toLowerCase().includes(query)) ||
        (p.firstName && p.firstName.toLowerCase().includes(query)) ||
        (p.lastName && p.lastName.toLowerCase().includes(query)) ||
        (p.middleName && p.middleName.toLowerCase().includes(query)) ||
        String(p.id || '').toLowerCase().includes(query) ||
        formattedId.includes(query) ||
        (p.ward || p.room || '').toLowerCase().includes(query) ||
        (p.condition && p.condition.toLowerCase().includes(query)) ||
        (p.comorbidities && p.comorbidities.toLowerCase().includes(query)) ||
        (p.chiefComplaint && p.chiefComplaint.toLowerCase().includes(query)) ||
        (p.symptoms && p.symptoms.toLowerCase().includes(query)) ||
        (p.physician && p.physician.toLowerCase().includes(query)) ||
        (p.admissionType && p.admissionType.toLowerCase().includes(query))
      );
    });
  }

  return patients.sort((a, b) => {
    const timeA = a.updatedAt ? new Date(a.updatedAt).getTime() : (a.createdAt ? new Date(a.createdAt).getTime() : 0);
    const timeB = b.updatedAt ? new Date(b.updatedAt).getTime() : (b.createdAt ? new Date(b.createdAt).getTime() : 0);
    return timeB - timeA;
  });
});

// Pagination applied strictly AFTER filtering the complete eligible dataset
const totalPages = computed(() => Math.max(1, Math.ceil(filteredPatients.value.length / itemsPerPage)));
const pageStartIndex = computed(() => (currentPage.value - 1) * itemsPerPage);
const pageEndIndex = computed(() => pageStartIndex.value + itemsPerPage);

const paginatedPatients = computed(() => {
  return filteredPatients.value.slice(pageStartIndex.value, pageEndIndex.value);
});

const visiblePages = computed(() => {
  const total = totalPages.value;
  const current = currentPage.value;
  const maxVisible = 5;
  let start = Math.max(1, current - Math.floor(maxVisible / 2));
  let end = Math.min(total, start + maxVisible - 1);
  if (end - start + 1 < maxVisible) {
    start = Math.max(1, end - maxVisible + 1);
  }
  const pages = [];
  for (let i = start; i <= end; i += 1) {
    pages.push(i);
  }
  return pages;
});

function goToPage(page) {
  if (page < 1 || page > totalPages.value) return;
  currentPage.value = page;
}

// Automatically reset pagination to page 1 whenever search or filter criteria change
watch([searchQuery, selectedWard, selectedPhysician, selectedDiagnosis], () => {
  currentPage.value = 1;
});

// Clamp currentPage if totalPages decreases (e.g. after discharging the last patient on a page)
watch(totalPages, (newTotal) => {
  if (currentPage.value > newTotal) {
    currentPage.value = newTotal;
  }
});


function confirmDischarge(patient) {
  if (isDischarging.value) return;
  patientToDischarge.value = patient;
  showDischargeConfirm.value = true;
}

function cancelDischargeConfirm() {
  if (isDischarging.value) return;
  showDischargeConfirm.value = false;
  patientToDischarge.value = null;
}

function formatSavedPatientFullName(savedRecord, fallbackName = '') {
  if (savedRecord && (savedRecord.first_name || savedRecord.last_name)) {
    return [savedRecord.first_name, savedRecord.middle_name, savedRecord.last_name]
      .filter((part) => Boolean(String(part || '').trim()))
      .join(' ')
      .trim();
  }
  return String(savedRecord?.name || fallbackName || 'Patient').trim();
}

async function handleDischargeConfirm() {
  if (isDischarging.value || !patientToDischarge.value) return;

  const targetPatient = patientToDischarge.value;
  isDischarging.value = true;

  try {
    const savedPatient = await dataStore.updatePatient(targetPatient.id, { status: 'Discharged' });

    if (!savedPatient || String(savedPatient.status || '').toLowerCase() !== 'discharged') {
      throw new Error('Discharge confirmation was not returned by the server.');
    }

    const dischargedFullName = formatSavedPatientFullName(savedPatient, targetPatient.name);

    // Close open details modal if viewing the patient who was just discharged
    if (selectedPatient.value && String(selectedPatient.value.id) === String(targetPatient.id)) {
      showDetailsModal.value = false;
      selectedPatient.value = null;
    }

    showDischargeConfirm.value = false;
    patientToDischarge.value = null;

    showToast({
      title: 'Patient Discharged Successfully',
      message: `${dischargedFullName} has been successfully discharged from the hospital.`,
      variant: 'success'
    });
  } catch (err) {
    console.error('Failed to discharge patient:', err);
    // Keep confirmation modal open so Admissions Admin can retry safely
    showToast({
      title: 'Patient Discharge Failed',
      message: 'Unable to discharge the patient. Please try again.',
      variant: 'error'
    });
  } finally {
    isDischarging.value = false;
  }
}

function handleAdmitted() {
  // Option to show a toast or notification here
  closeRegistration();
}

function handleUpdated(updatedPatient) {
  if (updatedPatient && selectedPatient.value && String(selectedPatient.value.id) === String(updatedPatient.id)) {
    const refreshed = (dataStore.patients || []).find((p) => String(p.id) === String(updatedPatient.id));
    if (refreshed) {
      selectedPatient.value = refreshed;
    }
  }
  closeRegistration();
}

const shouldOpenMedicalFirst = ref(false);

function viewPatientDetails(patient) {
  selectedPatient.value = patient;
  showDetailsModal.value = true;
}

function openEditModal() {
  showDetailsModal.value = false;
  selectedPatientToEdit.value = selectedPatient.value;
  shouldOpenMedicalFirst.value = false;
  showAdmitModal.value = true;
}

function openMedicalEditModal(patient) {
  showDetailsModal.value = false;
  selectedPatientToEdit.value = patient || selectedPatient.value;
  shouldOpenMedicalFirst.value = true;
  showAdmitModal.value = true;
}

function openRoomInfoModal(patient) {
  showDetailsModal.value = false;
  patientForRoomEdit.value = patient || selectedPatient.value;
  showRoomInfoModal.value = true;
}

function closeRoomInfoModal() {
  const targetPatient = patientForRoomEdit.value || selectedPatient.value;
  showRoomInfoModal.value = false;
  patientForRoomEdit.value = null;

  if (targetPatient) {
    const refreshed = (dataStore.patients || []).find(
      (p) => String(p.id) === String(targetPatient.id)
    );
    selectedPatient.value = refreshed || targetPatient;
    showDetailsModal.value = true;
  }
}

function handleRoomInfoSaved({ patientId }) {
  const fallbackPatient = patientForRoomEdit.value || selectedPatient.value;
  const refreshed = (dataStore.patients || []).find(
    (p) => String(p.id) === String(patientId)
  );

  showRoomInfoModal.value = false;
  patientForRoomEdit.value = null;

  if (refreshed || fallbackPatient) {
    selectedPatient.value = refreshed || fallbackPatient;
    showDetailsModal.value = true;
  }

  showToast({
    title: 'Room Information Updated Successfully',
    message: "The patient's room information has been successfully updated.",
    variant: 'success'
  });
}

function handleRoomInfoError() {
  // Keep Edit Room Information modal open with entered selections intact
  showToast({
    title: 'Room Information Update Failed',
    message: "Unable to update the patient's room information. Please try again.",
    variant: 'error'
  });
}

function closeRegistration() {
  showAdmitModal.value = false;
  selectedPatientToEdit.value = null;
  shouldOpenMedicalFirst.value = false;
}

function toTitleCase(str) {
  if (!str) return '';
  return str.split(' ').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');
}
</script>

<style scoped>
.custom-scrollbar::-webkit-scrollbar {
  width: 5px;
  height: 0px;
}
.custom-scrollbar::-webkit-scrollbar-track {
  background: transparent;
}
.custom-scrollbar::-webkit-scrollbar-thumb {
  background-color: #cbd5e1;
  border-radius: 9999px;
}
</style>
