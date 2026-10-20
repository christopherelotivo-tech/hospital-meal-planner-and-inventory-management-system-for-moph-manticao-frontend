<template>
  <div class="space-y-6 max-w-full overflow-hidden pb-8">
    <!-- Search and Filter -->
    <div class="bg-white rounded-2xl p-5 md:p-6 shadow-sm border border-gray-100 flex flex-col md:flex-row md:items-center md:justify-between space-y-4 md:space-y-0">
      <div class="relative w-full md:max-w-md">
        <div class="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
          <Search :size="18" class="text-gray-400" />
        </div>
        <input v-model="searchQuery" @input="searchQuery = toTitleCase($event.target.value)" type="text"
          placeholder="Search by name, ward, or diagnosis..."
          class="w-full pl-10 pr-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-[#00a67e] focus:ring-1 focus:ring-[#00a67e] transition-colors"
        />
      </div>
      <button @click="showAdmitModal = true" class="bg-[#00a67e] hover:bg-[#008a61] text-white px-5 py-2.5 rounded-xl flex items-center justify-center space-x-2 text-sm font-medium transition-colors shadow-sm whitespace-nowrap w-full md:w-auto">
        <UserPlus :size="18" />
        <span>Admit New Patient</span>
      </button>
    </div>

    <!-- Patients Table -->
    <div class="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
      <div class="p-6 border-b border-gray-50">
        <h2 class="text-base font-medium text-gray-800">Admitted Patients List</h2>
      </div>
      <div class="overflow-x-auto">
        <table class="w-full text-left border-collapse min-w-[900px]">
          <thead>
            <tr class="bg-white border-b border-gray-100 text-[11px] font-bold text-gray-500 uppercase tracking-wider">
              <th class="px-6 py-4">Patient Name</th>
              <th class="px-6 py-4">Age</th>
              <th class="px-6 py-4">Ward</th>
              <th class="px-6 py-4">Attending Physician</th>
              <th class="px-6 py-4">Diagnosis</th>
              <th class="px-6 py-4">Admission Date & Time</th>
              <th class="px-6 py-4">Status</th>
              <th class="px-6 py-4">Action</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-gray-50">
            <tr 
              v-for="patient in filteredPatients" 
              :key="patient.id" 
              @click="viewPatientDetails(patient)"
              class="hover:bg-emerald-50/40 transition-colors cursor-pointer group"
              title="Click to view details, edit patient profile or medical information"
            >
              <td class="px-6 py-4">
                <div class="flex items-center space-x-2">
                  <button 
                    type="button"
                    @click.stop="viewPatientDetails(patient)" 
                    class="font-bold text-[#00a67e] text-sm group-hover:underline text-left focus:outline-none cursor-pointer"
                  >
                    {{ patient.name }}
                  </button>
                  <span
                    v-if="patient.admissionType === 'Outpatient'"
                    class="inline-flex items-center px-2 py-0.5 rounded-md text-[10px] font-bold bg-amber-50 text-amber-700 border border-amber-200"
                    title="Outpatient: Visible only to Admissions Admin"
                  >
                    Outpatient
                  </span>
                  <span
                    v-else-if="patient.admissionType === 'Check Up Only'"
                    class="inline-flex items-center px-2 py-0.5 rounded-md text-[10px] font-bold bg-cyan-50 text-cyan-800 border border-cyan-200"
                    title="Check Up Only: Consultation without room or bed admission"
                  >
                    Check Up Only
                  </span>
                  <span
                    v-else-if="patient.admissionType && patient.admissionType !== 'Inpatient'"
                    class="inline-flex items-center px-2 py-0.5 rounded-md text-[10px] font-bold bg-slate-100 text-slate-600"
                  >
                    {{ patient.admissionType }}
                  </span>
                </div>
              </td>
              <td class="px-6 py-4 text-sm text-gray-600">
                {{ patient.age }}
              </td>
              <td class="px-6 py-4">
                <span
                  class="inline-flex items-center justify-center px-3 py-1 rounded-full text-xs font-bold"
                  :class="patient.admissionType === 'Check Up Only' || patient.ward === 'N/A' ? 'bg-gray-100 text-gray-500' : 'bg-[#e6f4f1] text-[#00a67e]'"
                >
                  {{ patient.ward || patient.room || 'N/A' }}
                </span>
              </td>
              <td class="px-6 py-4 text-sm text-gray-600 font-medium">
                {{ patient.physician }}
              </td>
              <td class="px-6 py-4 text-base font-bold text-gray-900">
                {{ patient.condition }}
              </td>
              <td class="px-6 py-4 text-sm text-gray-600">
                {{ formatDateTime(patient.admissionDate) }}
              </td>
              <td class="px-6 py-4">
                <span
                  class="inline-flex items-center px-2.5 py-1 rounded-full text-[11px] font-bold"
                  :class="{
                    'bg-[#e6f4f1] text-[#00a67e]': patient.status === 'Active',
                    'bg-yellow-50 text-yellow-600': patient.status === 'Pending',
                    'bg-gray-100 text-gray-600': patient.status === 'Discharged'
                  }"
                >
                  <span class="w-1.5 h-1.5 rounded-full mr-1.5" :class="{
                    'bg-[#00a67e]': patient.status === 'Active',
                    'bg-yellow-500': patient.status === 'Pending',
                    'bg-gray-400': patient.status === 'Discharged'
                  }"></span>
                  {{ patient.status === 'Active' ? 'Admitted' : patient.status }}
                </span>
              </td>
              <td class="px-6 py-4" @click.stop>
                <div class="flex items-center space-x-2">
                  <button
                    v-if="patient.status !== 'Discharged'"
                    type="button"
                    @click.stop="openReassignModal(patient)"
                    class="bg-emerald-600 hover:bg-emerald-700 text-white px-3 py-1.5 rounded-lg text-xs font-bold transition-all shadow-xs flex items-center space-x-1 whitespace-nowrap cursor-pointer hover:shadow"
                    title="Reassign attending physician for this patient"
                  >
                    <UserCheck :size="13" />
                    <span>Reassign (Doctor)</span>
                  </button>
                  <button
                    v-if="patient.status !== 'Discharged'"
                    type="button"
                    @click.stop="confirmDischarge(patient)"
                    class="bg-blue-600 hover:bg-blue-700 text-white px-4 py-1.5 rounded-lg text-xs font-bold transition-all shadow-xs text-center leading-tight whitespace-nowrap cursor-pointer hover:shadow"
                  >
                    Discharge
                  </button>
                  <span v-else class="text-gray-400 text-xs font-bold italic block text-center min-w-[100px]">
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
        <h3 class="text-lg font-semibold text-gray-900 mb-2">No patients found</h3>
        <p class="text-gray-600">Try adjusting your search</p>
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
    />

    <ConfirmDialog
      :show="showDischargeConfirm"
      title="Confirm Discharge"
      :message="`Are you sure you want to discharge patient '${patientToDischarge?.name}'?`"
      confirmText="Yes, Discharge"
      cancelText="No, Cancel"
      variant="danger"
      @cancel="showDischargeConfirm = false"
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
  </div>
</template>

<script setup>

import { ref, computed, onMounted } from 'vue';
import { useDataStore } from '@/stores/dataStore';

import { Search, UserPlus, Users, UserCheck, Stethoscope, History, X, AlertCircle, ChevronDown, FileText } from 'lucide-vue-next';
import { formatDateTime } from '@/utils/dateFormatter';
import PatientRegistration from './PatientRegistration.vue';
import PatientDetailsModal from './PatientDetailsModal.vue';
import ConfirmDialog from '@/components/ConfirmDialog.vue';

const dataStore = useDataStore();

const searchQuery = ref('');
const statusFilter = ref('all');
const showAdmitModal = ref(false);
const showDetailsModal = ref(false);
const selectedPatient = ref(null);
const selectedPatientToEdit = ref(null);
const showDischargeConfirm = ref(false);
const patientToDischarge = ref(null);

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

const activeDoctors = computed(() => {
  if (dataStore.users && dataStore.users.length > 0) {
    return dataStore.users.filter(u => (u.role === 'Doctor' || u.role === 'doctor') && u.status === 'Active');
  }
  return [
    { id: 101, name: 'Dr. Jane Smith' },
    { id: 102, name: 'Dr. John Doe' },
    { id: 103, name: 'Dr. Emily Johnson' },
    { id: 104, name: 'Dr. Robert Davis' },
  ];
});

onMounted(() => {
  if (!dataStore.users || dataStore.users.length === 0) {
    dataStore.fetchUsers();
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
  if (!selectedNewDoctor.value) {
    reassignError.value = 'Palihug pagpili og bag-ong attending physician.';
    return;
  }
  if (patientToReassign.value?.physician && selectedNewDoctor.value === patientToReassign.value.physician) {
    reassignError.value = 'Mao ra gihapon ang gipili nga doktor. Palihug pagpili og laing doktor.';
    return;
  }

  let finalReason = '';
  if (selectedReasonPreset.value === 'Other Reason') {
    if (!customOtherReason.value || !customOtherReason.value.trim()) {
      reassignError.value = 'Palihug isulat ang specific reason sa Other Reason.';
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
  try {
    await dataStore.reassignDoctor(
      patientToReassign.value.id,
      selectedNewDoctor.value,
      finalReason
    );
    closeReassignModal();
  } catch (err) {
    console.error('Failed to reassign doctor:', err);
    reassignError.value = err?.response?.data?.message || 'Failed to reassign doctor. Please try again.';
  } finally {
    isReassigning.value = false;
  }
}

const filteredPatients = computed(() => {
  // Only show active and pending patients — discharged are hidden from the list
  let patients = (dataStore.patients || []).filter((p) => p && p.status !== 'Discharged');

  if (statusFilter.value !== 'all') {
    patients = patients.filter((p) => p.status === statusFilter.value);
  }

  if (searchQuery.value) {
    const query = searchQuery.value.toLowerCase();
    patients = patients.filter((p) =>
      (p.name && p.name.toLowerCase().includes(query)) ||
      (p.firstName && p.firstName.toLowerCase().includes(query)) ||
      (p.lastName && p.lastName.toLowerCase().includes(query)) ||
      (p.middleName && p.middleName.toLowerCase().includes(query)) ||
      String(p.id || '').toLowerCase().includes(query) ||
      (p.ward || p.room || '').toLowerCase().includes(query) ||
      (p.condition && p.condition.toLowerCase().includes(query)) ||
      (p.physician && p.physician.toLowerCase().includes(query)) ||
      (p.admissionType && p.admissionType.toLowerCase().includes(query))
    );
  }

  return patients.sort((a, b) => {
    const timeA = a.updatedAt ? new Date(a.updatedAt).getTime() : (a.createdAt ? new Date(a.createdAt).getTime() : 0);
    const timeB = b.updatedAt ? new Date(b.updatedAt).getTime() : (b.createdAt ? new Date(b.createdAt).getTime() : 0);
    return timeB - timeA;
  });
});


function confirmDischarge(patient) {
  patientToDischarge.value = patient;
  showDischargeConfirm.value = true;
}

function handleDischargeConfirm() {
  if (patientToDischarge.value) {
    dataStore.updatePatient(patientToDischarge.value.id, { status: 'Discharged' });
    patientToDischarge.value = null;
  }
  showDischargeConfirm.value = false;
}

function handleAdmitted() {
  // Option to show a toast or notification here
  closeRegistration();
}

function handleUpdated() {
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
