<template>
  <div class="space-y-6">
    <!-- Header Summary cards -->
    <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
      <div class="bg-emerald-50/35 rounded-2xl p-5 border border-emerald-200/70 shadow-sm flex items-center space-x-4">
        <div class="w-10 h-10 rounded-lg bg-white/90 border border-emerald-100 flex items-center justify-center text-emerald-600">
          <Users :size="20" />
        </div>
        <div>
          <h3 class="text-2xl font-bold text-emerald-700 leading-none mb-1">{{ totalPatients }}</h3>
          <p class="text-xs font-semibold text-gray-500 uppercase tracking-wide">Active Patient Profiles</p>
        </div>
      </div>
      <div class="bg-blue-50/35 rounded-2xl p-5 border border-blue-200/70 shadow-sm flex items-center space-x-4">
        <div class="w-10 h-10 rounded-lg bg-white/90 border border-blue-100 flex items-center justify-center text-blue-600">
          <User :size="20" />
        </div>
        <div>
          <h3 class="text-2xl font-bold text-blue-700 leading-none mb-1">{{ malePatients }}</h3>
          <p class="text-xs font-semibold text-gray-500 uppercase tracking-wide">Male Patients</p>
        </div>
      </div>
      <div class="bg-pink-50/35 rounded-2xl p-5 border border-pink-200/70 shadow-sm flex items-center space-x-4">
        <div class="w-10 h-10 rounded-lg bg-white/90 border border-pink-100 flex items-center justify-center text-pink-600">
          <User :size="20" />
        </div>
        <div>
          <h3 class="text-2xl font-bold text-pink-700 leading-none mb-1">{{ femalePatients }}</h3>
          <p class="text-xs font-semibold text-gray-500 uppercase tracking-wide">Female Patients</p>
        </div>
      </div>
    </div>

    <!-- Filter & Search Bar -->
    <div class="bg-white rounded-2xl p-5 border border-gray-200 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
      <div class="relative flex-1 md:max-w-md">
        <div class="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-gray-400">
          <Search :size="18" />
        </div>
        <input v-model="searchQuery" @input="searchQuery = toTitleCase($event.target.value)" type="text"
          placeholder="Search patients by name, ward, diagnosis, or diet..."
          class="w-full pl-10 pr-4 py-2.5 border border-gray-200 rounded-xl focus:border-green-600 outline-none text-sm bg-white transition-all"
        />
      </div>

      <div class="flex items-center space-x-3">
        <select
          v-model="dietFilter"
          class="px-4 py-2.5 border border-gray-200 rounded-xl focus:border-green-600 outline-none text-sm bg-white transition-all"
        >
          <option value="all">All Prescriptions</option>
          <option value="prescribed">Prescribed Only</option>
          <option value="not_prescribed">Not Prescribed</option>
        </select>
        <select
          v-model="genderFilter"
          class="px-4 py-2.5 border border-gray-200 rounded-xl focus:border-green-600 outline-none text-sm bg-white transition-all"
        >
          <option value="all">All Genders</option>
          <option value="Male">Male</option>
          <option value="Female">Female</option>
        </select>
      </div>
    </div>

    <!-- Patient Directory Table -->
    <div class="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
      <div class="overflow-x-auto">
        <table class="w-full text-left border-collapse">
          <thead>
            <tr class="bg-gray-50 border-b border-gray-200 text-xs font-bold text-gray-600 uppercase tracking-wider">
              <th class="px-6 py-4">Patient Name</th>
              <th class="px-6 py-4">Age / Gender</th>
              <th class="px-6 py-4">Ward</th>
              <th class="px-6 py-4">Clinical Diagnosis</th>
              <th class="px-6 py-4">Diet Prescription & Allergies</th>
              <th class="px-6 py-4">Attending Physician</th>
              <th class="px-6 py-4 text-center">Action</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-gray-100">
            <tr 
              v-for="p in paginatedPatients" 
              :key="p.id"
              class="hover:bg-gray-50/50 transition-colors"
            >
              <!-- Name -->
              <td class="px-6 py-4 align-top">
                <button 
                  @click="openDetailsModal(p)"
                  class="font-semibold text-gray-900 hover:text-emerald-700 hover:underline text-left focus:outline-none text-sm transition-colors"
                >
                  {{ p.name }}
                </button>
                <div class="flex items-center text-[10px] text-gray-400 mt-1 font-medium">
                  <Calendar :size="10" class="mr-1" />
                  Admitted: {{ formatDate(p.admissionDate) }}
                </div>
              </td>

              <!-- Age & Gender -->
              <td class="px-6 py-4 align-top text-sm text-gray-700">
                {{ p.age }} yrs / {{ p.gender }}
              </td>

              <!-- Ward -->
              <td class="px-6 py-4 align-top text-left">
                <span class="text-xs font-semibold text-gray-800 leading-snug block text-left">
                  {{ p.ward || p.room || 'N/A' }}
                </span>
              </td>

              <!-- Diagnosis -->
              <td class="px-6 py-4 align-top text-sm text-gray-600">
                {{ p.condition }}
              </td>

              <!-- Diet Prescription & Allergies -->
              <td class="px-6 py-4 align-top">
                <div v-if="getPatientPrescription(p.id)" class="space-y-1">
                  <div class="flex items-center text-xs font-semibold text-gray-800">
                    <span class="w-2 h-2 rounded-full bg-emerald-500 mr-1.5 shrink-0"></span>
                    <span>{{ getPatientPrescription(p.id).dietType }}</span>
                  </div>
                  <div
                    v-if="getPatientPrescription(p.id).allergies?.length"
                    class="flex items-center text-[11px] font-medium text-red-600 max-w-[210px]"
                    :title="'Allergies: ' + getPatientPrescription(p.id).allergies.join(', ')"
                  >
                    <span class="w-2 h-2 rounded-full bg-red-500 mr-1.5 shrink-0"></span>
                    <span class="truncate">
                      {{ getPatientPrescription(p.id).allergies.slice(0, 2).join(', ') }}<span v-if="getPatientPrescription(p.id).allergies.length > 2" class="text-red-500 font-semibold"> +{{ getPatientPrescription(p.id).allergies.length - 2 }} more</span>
                    </span>
                  </div>
                </div>
                <span v-else class="inline-flex items-center text-xs font-medium text-amber-700">
                  <span class="w-2 h-2 rounded-full bg-amber-500 mr-1.5 shrink-0"></span>
                  Not Prescribed
                </span>
              </td>

              <!-- Attending Doctor -->
              <td class="px-6 py-4 align-top text-sm text-gray-700 font-semibold">
                {{ p.physician }}
              </td>

              <!-- Action: View Medical Profile -->
              <td class="px-6 py-4 align-top text-center whitespace-nowrap">
                <button 
                  @click="openDetailsModal(p)"
                  class="inline-flex items-center px-3.5 py-2 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 text-xs font-bold rounded-xl transition-all shadow-2xs hover:shadow-xs group"
                  title="View full medical profile and doctor orders"
                >
                  <Eye :size="14" class="mr-1.5 text-emerald-600 group-hover:scale-110 transition-transform" />
                  <span>View Medical Profile</span>
                </button>
              </td>
            </tr>

            <tr v-if="filteredPatients.length === 0">
              <td colspan="7" class="px-6 py-12 text-center text-gray-400">
                <Users :size="48" class="mx-auto mb-4 text-gray-200" />
                <p class="text-sm font-semibold">No patients matched the criteria.</p>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
      <TablePagination
        :current-page="currentPage"
        :per-page="perPage"
        :total-records="filteredPatients.length"
        :total-pages="totalPages"
        :page-size-options="[5, 10, 15, 25, 50]"
        accent="emerald"
        select-id="dietitian-patient-profiles-per-page"
        @update:current-page="currentPage = $event"
        @update:per-page="handlePerPageChange"
      />
    </div>

    <!-- Patient Medical Profile Modal (STRICTLY READ-ONLY) -->
    <transition name="fade">
      <div v-if="isModalOpen" @click="closeModal" class="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
        <div class="bg-white rounded-2xl shadow-xl w-full max-w-3xl max-h-[90vh] overflow-hidden flex flex-col" @click.stop>
          
          <!-- Modal Header -->
          <div class="px-6 md:px-8 py-5 border-b border-gray-200/80 flex justify-between items-center bg-white shrink-0">
            <div class="flex items-center space-x-3">
              <div class="w-10 h-10 rounded-full bg-[#f3faf5] text-[#3b8c66] border border-[#cfe8d7] flex items-center justify-center font-bold">
                <User :size="20" />
              </div>
              <div>
                <div class="flex items-center space-x-2.5">
                  <h2 class="text-lg font-bold text-gray-900">
                    Patient Medical Profile
                  </h2>
                  <span class="inline-flex items-center text-xs font-semibold text-blue-600">
                    <Lock :size="12" class="mr-1" /> Read-Only
                  </span>
                </div>
                <p class="text-xs text-gray-500 mt-0.5 font-medium">
                  {{ selectedPatient?.name }} • ID: {{ selectedPatient?.id }} • {{ selectedPatient?.ward || selectedPatient?.room }}
                </p>
              </div>
            </div>
            <button @click="closeModal" class="text-gray-400 hover:text-gray-600 transition-colors p-2 rounded-full hover:bg-gray-100">
              <X :size="20" />
            </button>
          </div>

          <!-- Modal Body (Minimalist Clinical Profile) -->
          <div class="px-6 md:px-8 py-6 overflow-y-auto flex-1 bg-slate-50/60 space-y-5">
            
            <!-- SECTION 1: DOCTOR'S DIET PRESCRIPTION & CLINICAL ORDERS -->
            <section class="bg-white rounded-2xl p-5 border border-gray-200/90 shadow-xs space-y-4">
              <div class="flex items-center justify-between pb-3 border-b border-gray-100">
                <div>
                  <h3 class="text-xs font-bold text-gray-900 uppercase tracking-wider flex items-center">
                    <span class="w-2 h-2 rounded-full bg-[#3b8c66] mr-2 shrink-0"></span>
                    Doctor's Dietary Prescription & Orders
                  </h3>
                  <p class="text-[11px] text-gray-500 mt-0.5 pl-4">Licensed Physician Clinical Directives (Read-Only Access)</p>
                </div>
                <div class="flex items-center space-x-2">
                  <span v-if="selectedPrescription" class="inline-flex items-center text-xs font-semibold text-gray-700">
                    <span class="w-2 h-2 rounded-full bg-emerald-500 mr-1.5 shrink-0"></span>
                    Active Physician Order
                  </span>
                  <span v-else class="inline-flex items-center text-xs font-semibold text-amber-700">
                    <span class="w-2 h-2 rounded-full bg-amber-500 mr-1.5 shrink-0"></span>
                    Pending Prescription
                  </span>
                </div>
              </div>

              <!-- Case A: Active Prescription Exists -->
              <div v-if="selectedPrescription" class="space-y-4">
                
                <!-- Primary Diet Order Card (Single Soft Mint Accent) -->
                <div class="p-4 bg-[#f3faf5] border border-[#cfe8d7] rounded-xl">
                  <div class="flex items-center justify-between gap-4">
                    <div>
                      <span class="text-[10px] font-bold text-[#2f7353] uppercase tracking-wider">Primary Diet Prescription</span>
                      <h4 class="text-lg font-bold text-gray-900 mt-0.5">
                        {{ selectedPrescription.dietType }}
                      </h4>
                    </div>
                    <div class="text-right">
                      <span class="text-[10px] font-semibold text-gray-500 uppercase tracking-wide block">Attending Physician</span>
                      <span class="text-xs font-semibold text-gray-900">{{ selectedPrescription.doctorName || selectedPatient?.physician }}</span>
                    </div>
                  </div>
                  <div class="mt-2.5 pt-2.5 border-t border-[#d9eee0] flex items-center justify-between text-[11px] text-gray-600">
                    <span>Prescribed on: <strong class="text-gray-800">{{ formatDateTime(selectedPrescription.createdAt) }}</strong></span>
                    <span class="font-semibold text-blue-600 inline-flex items-center">
                      <span class="w-1.5 h-1.5 rounded-full bg-blue-500 mr-1.5 shrink-0"></span>
                      Read-Only Clinical Order
                    </span>
                  </div>
                </div>

                <!-- Allergies & Restrictions (Clean Minimalist Side-by-Side Cards with Colored Dots) -->
                <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <!-- Patient Allergies -->
                  <div class="p-4 bg-white border border-gray-200 rounded-xl">
                    <div class="flex items-center justify-between mb-2.5">
                      <span class="text-[11px] font-bold text-red-600 uppercase tracking-wider">
                        Patient Allergies
                      </span>
                      <span class="text-[11px] font-medium text-gray-400">
                        {{ selectedPrescription.allergies?.length || 0 }} reported
                      </span>
                    </div>
                    <div v-if="selectedPrescription.allergies?.length > 0" class="flex flex-wrap gap-x-4 gap-y-1.5">
                      <span 
                        v-for="allergy in selectedPrescription.allergies" 
                        :key="allergy" 
                        class="inline-flex items-center text-xs font-semibold text-red-700"
                      >
                        <span class="w-2 h-2 rounded-full bg-red-500 mr-1.5 shrink-0"></span>
                        {{ allergy }}
                      </span>
                    </div>
                    <p v-else class="text-xs text-gray-400 italic">No specific food allergies reported.</p>
                  </div>

                  <!-- Dietary Restrictions -->
                  <div class="p-4 bg-white border border-gray-200 rounded-xl">
                    <div class="flex items-center justify-between mb-2.5">
                      <span class="text-[11px] font-bold text-gray-600 uppercase tracking-wider">
                        Dietary Restrictions
                      </span>
                      <span class="text-[11px] font-medium text-gray-400">
                        {{ selectedPrescription.restrictions?.length || 0 }} active
                      </span>
                    </div>
                    <div v-if="selectedPrescription.restrictions?.length > 0" class="flex flex-wrap gap-x-4 gap-y-1.5">
                      <span 
                        v-for="restriction in selectedPrescription.restrictions" 
                        :key="restriction" 
                        class="inline-flex items-center text-xs font-semibold text-gray-800"
                      >
                        <span class="w-2 h-2 rounded-full bg-amber-500 mr-1.5 shrink-0"></span>
                        {{ restriction }}
                      </span>
                    </div>
                    <p v-else class="text-xs text-gray-400 italic">No dietary restrictions specified.</p>
                  </div>
                </div>

                <!-- Physician Medical Orders & Feeding Instructions Grid -->
                <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <!-- Medical Orders -->
                  <div class="p-4 bg-slate-50/70 border border-gray-200/80 rounded-xl">
                    <span class="text-[10px] font-bold text-gray-500 uppercase tracking-wider block mb-1.5">
                      Physician's Medical Orders
                    </span>
                    <ul
                      v-if="selectedPrescription.medicalOrderItems && selectedPrescription.medicalOrderItems.length > 0"
                      class="space-y-1 text-xs text-gray-800"
                    >
                      <li
                        v-for="(order, oIdx) in selectedPrescription.medicalOrderItems"
                        :key="`profile-order-${oIdx}`"
                        class="flex items-start gap-1.5 leading-relaxed"
                      >
                        <span class="w-1.5 h-1.5 rounded-full bg-[#3b8c66] mt-1.5 shrink-0"></span>
                        <span>
                          <strong class="font-semibold text-gray-900">{{ order.name }}</strong>
                          <span v-if="order.details" class="text-gray-700"> — {{ order.details }}</span>
                        </span>
                      </li>
                    </ul>
                    <p v-else class="text-xs font-medium text-gray-700 leading-relaxed">
                      {{ selectedPrescription.medicalOrders || 'No special medical orders recorded.' }}
                    </p>
                  </div>
                  <!-- Feeding Instructions -->
                  <div class="p-4 bg-slate-50/70 border border-gray-200/80 rounded-xl">
                    <span class="text-[10px] font-bold text-gray-500 uppercase tracking-wider block mb-1.5">
                      Feeding & Texture Instructions
                    </span>
                    <p class="text-xs font-medium text-gray-700 leading-relaxed">
                      {{ selectedPrescription.feedingInstructions || 'Standard portion sizes and textures.' }}
                    </p>
                  </div>
                </div>

              </div>

              <!-- Case B: No Prescription Yet -->
              <div v-else class="p-4 bg-slate-50 border border-gray-200 rounded-xl text-gray-700 space-y-1.5">
                <div class="flex items-start space-x-2.5">
                  <span class="w-2 h-2 rounded-full bg-amber-500 mt-1.5 shrink-0"></span>
                  <div>
                    <h4 class="text-xs font-bold text-gray-900">No Active Diet Prescription Found</h4>
                    <p class="text-xs mt-1 text-gray-600 leading-relaxed">
                      The attending physician (<strong class="text-gray-800">{{ selectedPatient?.physician || 'Doctor' }}</strong>) has not yet submitted an official diet order for this patient.
                    </p>
                    <p class="text-[11px] mt-1 text-gray-500">
                      Dietary staff have read-only access and cannot author prescriptions. Meals will default to Normal/Regular Diet until ordered by the doctor.
                    </p>
                  </div>
                </div>
              </div>
            </section>

            <!-- SECTION 2: CLINICAL & ANTHROPOMETRIC DETAILS -->
            <section class="bg-white rounded-2xl p-5 border border-gray-200/90 shadow-xs space-y-4">
              <h3 class="text-xs font-bold text-gray-800 uppercase tracking-wider flex items-center">
                <span class="w-2 h-2 rounded-full bg-[#3b8c66] mr-2"></span>
                Clinical & Anthropometric Data
              </h3>
              
              <div class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3 text-sm">
                <!-- Attending Doctor -->
                <div class="sm:col-span-2 p-3 bg-slate-50/70 rounded-xl border border-gray-200/70">
                  <span class="block text-[10px] font-bold text-gray-400 uppercase tracking-wide">Attending Physician</span>
                  <p class="font-semibold text-gray-900 mt-0.5 text-xs">{{ selectedPatient?.physician || 'Not assigned' }}</p>
                </div>

                <!-- Chief Complaint -->
                <div class="sm:col-span-2 p-3 bg-slate-50/70 rounded-xl border border-gray-200/70">
                  <span class="block text-[10px] font-bold text-gray-500 uppercase tracking-wide">Chief Complaint *</span>
                  <p class="font-semibold text-gray-900 mt-0.5 text-xs">{{ selectedPatient?.chiefComplaint || 'None Reported' }}</p>
                  <p v-if="selectedPatient?.chiefComplaintDetails" class="text-[11px] text-gray-600 mt-0.5">Details: {{ selectedPatient.chiefComplaintDetails }}</p>
                </div>

                <!-- Primary Admitting Diagnosis -->
                <div class="sm:col-span-2 p-3 bg-[#f3faf5] rounded-xl border border-[#cfe8d7]">
                  <span class="block text-[10px] font-bold text-[#2f7353] uppercase tracking-wide">Primary Admitting Diagnosis *</span>
                  <p class="font-semibold text-gray-900 mt-0.5 text-xs">{{ selectedPatient?.condition || 'Under observation' }}</p>
                </div>

                <!-- Additional Diagnosis -->
                <div class="sm:col-span-2 p-3 bg-slate-50/70 rounded-xl border border-gray-200/70">
                  <span class="block text-[10px] font-bold text-gray-400 uppercase tracking-wide">Additional Diagnosis (Co-morbidities)</span>
                  <p class="font-semibold text-gray-900 mt-0.5 text-xs">{{ selectedPatient?.comorbidities || 'None' }}</p>
                </div>

                <!-- Symptoms -->
                <div class="sm:col-span-2 p-3 bg-slate-50/70 rounded-xl border border-gray-200/70">
                  <span class="block text-[10px] font-bold text-gray-400 uppercase tracking-wide">Symptoms</span>
                  <p class="font-semibold text-gray-900 mt-0.5 text-xs">{{ selectedPatient?.symptoms || 'None Reported' }}</p>
                </div>

                <!-- Height -->
                <div class="p-3 bg-slate-50/70 rounded-xl border border-gray-200/70">
                  <span class="block text-[10px] font-bold text-gray-400 uppercase tracking-wide">Height</span>
                  <p class="font-semibold text-gray-900 mt-0.5 text-xs">
                    {{ selectedPatient?.height ? selectedPatient.height + ' cm' : 'Not recorded' }}
                  </p>
                </div>

                <!-- Weight -->
                <div class="p-3 bg-slate-50/70 rounded-xl border border-gray-200/70">
                  <span class="block text-[10px] font-bold text-gray-400 uppercase tracking-wide">Weight</span>
                  <p class="font-semibold text-gray-900 mt-0.5 text-xs">
                    {{ selectedPatient?.weight ? selectedPatient.weight + ' kg' : 'Not recorded' }}
                  </p>
                </div>

                <!-- Calculated BMI -->
                <div class="p-3 bg-slate-50/70 rounded-xl border border-gray-200/70">
                  <span class="block text-[10px] font-bold text-gray-400 uppercase tracking-wide">Calculated BMI</span>
                  <div v-if="calculateBMI(selectedPatient?.height, selectedPatient?.weight)" class="flex items-center space-x-1.5 mt-0.5">
                    <span class="font-bold text-gray-900 text-xs">{{ calculateBMI(selectedPatient?.height, selectedPatient?.weight).value }}</span>
                    <span 
                      class="text-[10px] font-semibold px-1.5 py-0.5 rounded"
                      :class="calculateBMI(selectedPatient?.height, selectedPatient?.weight).colorClass"
                    >
                      {{ calculateBMI(selectedPatient?.height, selectedPatient?.weight).label }}
                    </span>
                  </div>
                  <p v-else class="text-xs text-gray-400 italic mt-0.5">N/A</p>
                </div>

                <!-- Blood Type -->
                <div class="p-3 bg-slate-50/70 rounded-xl border border-gray-200/70">
                  <span class="block text-[10px] font-bold text-gray-400 uppercase tracking-wide">Blood Type</span>
                  <p class="font-semibold text-gray-900 mt-0.5 text-xs">{{ selectedPatient?.bloodType || 'N/A' }}</p>
                </div>
              </div>
            </section>

            <!-- SECTION 3: WARD & ADMISSION DETAILS -->
            <section class="bg-white rounded-2xl p-5 border border-gray-200/90 shadow-xs space-y-4">
              <h3 class="text-xs font-bold text-gray-800 uppercase tracking-wider flex items-center">
                <span class="w-2 h-2 rounded-full bg-[#3b8c66] mr-2"></span>
                Ward & Admission Record
              </h3>
              <div class="grid grid-cols-1 sm:grid-cols-3 gap-3 text-sm">
                <div class="p-3 bg-slate-50/70 rounded-xl border border-gray-200/70">
                  <span class="block text-[10px] font-bold text-gray-400 uppercase tracking-wide">Ward / Room Location</span>
                  <p class="font-semibold text-gray-900 mt-0.5 text-xs">{{ selectedPatient?.ward || selectedPatient?.room || 'N/A' }}</p>
                </div>
                <div class="p-3 bg-slate-50/70 rounded-xl border border-gray-200/70">
                  <span class="block text-[10px] font-bold text-gray-400 uppercase tracking-wide">Date & Time Admitted</span>
                  <p class="font-semibold text-gray-900 mt-0.5 text-xs">{{ selectedPatient ? formatDateTime(selectedPatient.admissionDate) : '' }}</p>
                </div>
                <div class="p-3 bg-slate-50/70 rounded-xl border border-gray-200/70">
                  <span class="block text-[10px] font-bold text-gray-400 uppercase tracking-wide">Admission Type & Status</span>
                  <p class="font-semibold text-gray-800 mt-0.5">
                    {{ selectedPatient?.admissionType || 'Regular' }} ({{ selectedPatient?.status }})
                  </p>
                </div>
              </div>
            </section>

            <!-- SECTION 4: DEMOGRAPHICS & EMERGENCY CONTACT -->
            <section class="bg-white rounded-2xl p-5 border border-gray-200 shadow-sm space-y-4">
              <h3 class="text-xs font-black text-gray-800 uppercase tracking-wider flex items-center">
                <span class="w-2 h-2 rounded-full bg-purple-500 mr-2"></span>
                Personal & Emergency Details
              </h3>
              <div class="grid grid-cols-1 sm:grid-cols-3 gap-4 text-sm">
                <div>
                  <span class="block text-[10px] font-bold text-gray-400 uppercase tracking-wide">Date of Birth / Age</span>
                  <p class="font-semibold text-gray-800 mt-0.5">{{ selectedPatient?.dob || 'N/A' }} ({{ selectedPatient?.age }} yrs)</p>
                </div>
                <div>
                  <span class="block text-[10px] font-bold text-gray-400 uppercase tracking-wide">Gender</span>
                  <p class="font-semibold text-gray-800 mt-0.5">{{ selectedPatient?.gender }}</p>
                </div>
                <div>
                  <span class="block text-[10px] font-bold text-gray-400 uppercase tracking-wide">Contact Number</span>
                  <p class="font-semibold text-gray-800 mt-0.5">{{ selectedPatient?.contactNumber || 'None' }}</p>
                </div>
                <div class="sm:col-span-3 border-t border-gray-100 pt-2">
                  <span class="block text-[10px] font-bold text-gray-400 uppercase tracking-wide">Complete Address</span>
                  <p class="font-semibold text-gray-700 mt-0.5">{{ selectedPatient?.address || 'None provided' }}</p>
                </div>
                <div class="sm:col-span-3 border-t border-gray-100 pt-2 flex flex-col sm:flex-row gap-4">
                  <div class="flex-1">
                    <span class="block text-[10px] font-bold text-gray-400 uppercase tracking-wide">Emergency Contact</span>
                    <p class="font-bold text-gray-800 mt-0.5">
                      {{ selectedPatient?.emergencyContactName || 'N/A' }}
                      <span v-if="selectedPatient?.emergencyContactRel" class="text-xs font-normal text-gray-500">
                        ({{ selectedPatient.emergencyContactRel }})
                      </span>
                    </p>
                  </div>
                  <div>
                    <span class="block text-[10px] font-bold text-gray-400 uppercase tracking-wide">Emergency Phone</span>
                    <p class="font-bold text-gray-800 mt-0.5">{{ selectedPatient?.emergencyContactNumber || 'N/A' }}</p>
                  </div>
                </div>
              </div>
            </section>

          </div>

          <!-- Modal Footer (Read-Only Notice + Navigation) -->
          <div class="p-4 border-t border-gray-150 bg-white flex flex-col sm:flex-row justify-between items-center gap-3 shrink-0">
            <div class="flex items-center space-x-2 text-xs text-gray-500">
              <ShieldCheck :size="16" class="text-emerald-600 shrink-0" />
              <span><strong>Read-Only Clinical View:</strong> Doctor's diet orders & medical diagnoses cannot be modified by dietary staff.</span>
            </div>
            
            <div class="flex items-center space-x-3 w-full sm:w-auto justify-end">
              <button
                type="button"
                @click="closeModal"
                class="px-5 py-2.5 bg-gray-100 hover:bg-gray-200 text-gray-700 text-xs font-bold rounded-xl transition-colors cursor-pointer"
              >
                Close View
              </button>
            </div>
          </div>

        </div>
      </div>
    </transition>
  </div>
</template>

<script setup>
import { ref, computed, watch } from 'vue';
import { useDataStore } from '@/stores/dataStore';
import TablePagination from '@/components/common/TablePagination.vue';
import {
  Users,
  User,
  Search,
  Calendar,
  X,
  Eye,
  CheckCircle,
  AlertTriangle,
  AlertCircle,
  Lock,
  Stethoscope,
  ShieldCheck
} from 'lucide-vue-next';

const emit = defineEmits(['navigate']);
const dataStore = useDataStore();

const searchQuery = ref('');
const genderFilter = ref('all');
const dietFilter = ref('all');

const isModalOpen = ref(false);
const selectedPatient = ref(null);

const activePatients = computed(() => {
  return dataStore.patients.filter((p) => p.status === 'Active' && p.admissionType !== 'Outpatient');
});

const totalPatients = computed(() => activePatients.value.length);
const malePatients = computed(() => activePatients.value.filter((p) => p.gender === 'Male').length);
const femalePatients = computed(() => activePatients.value.filter((p) => p.gender === 'Female').length);

function getPatientPrescription(patientId) {
  return dataStore.prescriptions.find((rx) => String(rx.patientId) === String(patientId) && rx.status === 'Active');
}

const selectedPrescription = computed(() => {
  if (!selectedPatient.value) return null;
  return getPatientPrescription(selectedPatient.value.id);
});

const filteredPatients = computed(() => {
  let patients = [...activePatients.value];

  if (genderFilter.value !== 'all') {
    patients = patients.filter((p) => p.gender === genderFilter.value);
  }

  if (dietFilter.value === 'prescribed') {
    patients = patients.filter((p) => Boolean(getPatientPrescription(p.id)));
  } else if (dietFilter.value === 'not_prescribed') {
    patients = patients.filter((p) => !getPatientPrescription(p.id));
  }

  if (searchQuery.value) {
    const q = searchQuery.value.toLowerCase();
    patients = patients.filter((p) => {
      const rx = getPatientPrescription(p.id);
      const rxDiet = rx ? rx.dietType.toLowerCase() : '';
      return (
        p.name.toLowerCase().includes(q) ||
        (p.ward || p.room || '').toLowerCase().includes(q) ||
        p.condition.toLowerCase().includes(q) ||
        (p.physician || '').toLowerCase().includes(q) ||
        rxDiet.includes(q)
      );
    });
  }

  return patients.sort((a, b) => {
    const timeA = a.updatedAt ? new Date(a.updatedAt).getTime() : (a.createdAt ? new Date(a.createdAt).getTime() : 0);
    const timeB = b.updatedAt ? new Date(b.updatedAt).getTime() : (b.createdAt ? new Date(b.createdAt).getTime() : 0);
    return timeB - timeA;
  });
});

const currentPage = ref(1);
const perPage = ref(10);
const totalPages = computed(() => Math.max(1, Math.ceil(filteredPatients.value.length / perPage.value)));
const paginatedPatients = computed(() => {
  const start = (currentPage.value - 1) * perPage.value;
  return filteredPatients.value.slice(start, start + perPage.value);
});

function handlePerPageChange(nextSize) {
  perPage.value = nextSize;
  currentPage.value = 1;
}

watch([searchQuery, genderFilter, dietFilter], () => {
  currentPage.value = 1;
});

watch(totalPages, (nextTotal) => {
  if (currentPage.value > nextTotal) currentPage.value = nextTotal;
});

function calculateBMI(heightCm, weightKg) {
  if (!heightCm || !weightKg || heightCm <= 0 || weightKg <= 0) return null;
  const hM = heightCm / 100;
  const bmiVal = (weightKg / (hM * hM)).toFixed(1);
  const num = parseFloat(bmiVal);

  if (num < 18.5) {
    return { value: `${bmiVal} kg/m²`, label: 'Underweight', colorClass: 'bg-blue-100 text-blue-800' };
  } else if (num < 25) {
    return { value: `${bmiVal} kg/m²`, label: 'Normal', colorClass: 'bg-emerald-100 text-emerald-800' };
  } else if (num < 30) {
    return { value: `${bmiVal} kg/m²`, label: 'Overweight', colorClass: 'bg-amber-100 text-amber-800' };
  } else {
    return { value: `${bmiVal} kg/m²`, label: 'Obese', colorClass: 'bg-red-100 text-red-800' };
  }
}

function openDetailsModal(patient) {
  selectedPatient.value = patient;
  isModalOpen.value = true;
}

function closeModal() {
  isModalOpen.value = false;
  setTimeout(() => {
    selectedPatient.value = null;
  }, 200);
}

function formatDate(dateStr) {
  if (!dateStr) return 'N/A';
  const date = new Date(dateStr);
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric'
  });
}

function formatDateTime(dateStr) {
  if (!dateStr) return 'N/A';
  const str = String(dateStr).includes(' ') && !String(dateStr).includes('T') ? String(dateStr).replace(' ', 'T') : String(dateStr);
  const date = new Date(str);
  if (isNaN(date.getTime())) return String(dateStr);
  const formattedDate = date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  const formattedTime = date.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true });
  return `${formattedDate} • ${formattedTime}`;
}

function toTitleCase(str) {
  if (!str) return '';
  return str.split(' ').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');
}
</script>

<style scoped>
.fade-enter-active {
  transition: opacity 0.2s ease;
}
.fade-leave-active {
  transition: opacity 0.15s ease;
  pointer-events: none;
}
.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}
</style>
