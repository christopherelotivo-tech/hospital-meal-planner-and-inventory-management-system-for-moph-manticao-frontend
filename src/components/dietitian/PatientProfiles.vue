<template>
  <div class="space-y-6">
    <!-- Header Summary cards -->
    <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
      <div class="bg-white rounded-2xl p-5 border border-gray-200 shadow-sm flex items-center space-x-4">
        <div class="w-10 h-10 rounded-lg bg-green-50 flex items-center justify-center text-green-600">
          <Users :size="20" />
        </div>
        <div>
          <h3 class="text-2xl font-bold text-green-700 leading-none mb-1">{{ totalPatients }}</h3>
          <p class="text-xs font-semibold text-gray-500 uppercase tracking-wide">Active Patient Profiles</p>
        </div>
      </div>
      <div class="bg-white rounded-2xl p-5 border border-gray-200 shadow-sm flex items-center space-x-4">
        <div class="w-10 h-10 rounded-lg bg-blue-50 flex items-center justify-center text-blue-600">
          <User :size="20" />
        </div>
        <div>
          <h3 class="text-2xl font-bold text-blue-700 leading-none mb-1">{{ malePatients }}</h3>
          <p class="text-xs font-semibold text-gray-500 uppercase tracking-wide">Male Patients</p>
        </div>
      </div>
      <div class="bg-white rounded-2xl p-5 border border-gray-200 shadow-sm flex items-center space-x-4">
        <div class="w-10 h-10 rounded-lg bg-pink-50 flex items-center justify-center text-pink-600">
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
              v-for="p in filteredPatients" 
              :key="p.id"
              class="hover:bg-gray-50/50 transition-colors"
            >
              <!-- Name -->
              <td class="px-6 py-4 align-top">
                <button 
                  @click="openDetailsModal(p)"
                  class="font-bold text-green-700 hover:text-green-900 hover:underline text-left focus:outline-none text-sm transition-colors"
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
              <td class="px-6 py-4 align-top">
                <span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-green-50 text-green-800 border border-green-200">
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
                  <div class="inline-flex items-center px-2.5 py-1 rounded-lg text-xs font-bold bg-emerald-50 text-emerald-800 border border-emerald-200">
                    <CheckCircle :size="12" class="mr-1 text-emerald-600 shrink-0" />
                    <span>{{ getPatientPrescription(p.id).dietType }}</span>
                  </div>
                  <div v-if="getPatientPrescription(p.id).allergies?.length" class="flex flex-wrap gap-1 mt-1">
                    <span 
                      v-for="a in getPatientPrescription(p.id).allergies" 
                      :key="a" 
                      class="text-[10px] bg-red-50 text-red-700 px-1.5 py-0.5 rounded font-semibold border border-red-200"
                    >
                      🚫 {{ a }}
                    </span>
                  </div>
                </div>
                <span v-else class="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium bg-amber-50 text-amber-800 border border-amber-200">
                  <AlertCircle :size="12" class="mr-1 text-amber-600 shrink-0" /> Not Prescribed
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
    </div>

    <!-- Patient Medical Profile Modal (STRICTLY READ-ONLY) -->
    <transition name="fade">
      <div v-if="isModalOpen" @click="closeModal" class="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
        <div class="bg-white rounded-2xl shadow-xl w-full max-w-3xl max-h-[90vh] overflow-hidden flex flex-col" @click.stop>
          
          <!-- Modal Header -->
          <div class="px-6 md:px-8 py-5 border-b border-gray-150 flex justify-between items-center bg-gray-50 shrink-0">
            <div class="flex items-center space-x-3">
              <div class="w-10 h-10 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center font-bold">
                <User :size="20" />
              </div>
              <div>
                <div class="flex items-center space-x-2">
                  <h2 class="text-xl font-bold text-gray-900">
                    Patient Medical Profile
                  </h2>
                  <span class="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold bg-blue-100 text-blue-800 border border-blue-200">
                    <Lock :size="10" class="mr-1" /> Read-Only
                  </span>
                </div>
                <p class="text-xs text-gray-500 mt-0.5 font-semibold">
                  {{ selectedPatient?.name }} • ID: {{ selectedPatient?.id }} • {{ selectedPatient?.ward || selectedPatient?.room }}
                </p>
              </div>
            </div>
            <button @click="closeModal" class="text-gray-400 hover:text-gray-600 transition-colors p-2 rounded-full hover:bg-gray-100">
              <X :size="22" />
            </button>
          </div>

          <!-- Modal Body (Prominent Doctor's Orders + Clinical Data) -->
          <div class="px-6 md:px-8 py-6 overflow-y-auto flex-1 bg-gray-50/40 space-y-6">
            
            <!-- SECTION 1: PROMINENT DOCTOR'S DIET PRESCRIPTION & CLINICAL ORDERS -->
            <section class="bg-white rounded-2xl p-5 border-2 border-emerald-400/80 shadow-xs space-y-4">
              <div class="flex items-center justify-between pb-3 border-b border-gray-150">
                <div class="flex items-center space-x-2">
                  <div class="w-7 h-7 rounded-lg bg-emerald-100 text-emerald-700 flex items-center justify-center">
                    <Stethoscope :size="16" />
                  </div>
                  <div>
                    <h3 class="text-xs font-black text-gray-900 uppercase tracking-wider">
                      Doctor's Dietary Prescription & Orders
                    </h3>
                    <p class="text-[10px] text-gray-500 font-medium">Licensed Physician Clinical Directives (Read-Only Access)</p>
                  </div>
                </div>
                <div class="flex items-center space-x-2">
                  <span v-if="selectedPrescription" class="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-300">
                    ✓ Active Physician Order
                  </span>
                  <button 
                    v-if="selectedPrescription"
                    type="button"
                    @click="goToMealAssignment"
                    class="hidden sm:inline-flex items-center px-3 py-1 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-lg shadow-2xs hover:shadow-xs transition-colors"
                    title="Assign meals for this patient"
                  >
                    <Utensils :size="12" class="mr-1.5" />
                    <span>Assign Meals</span>
                  </button>
                  <span v-else class="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-800 border border-amber-300">
                    ⚠ Pending Doctor Prescription
                  </span>
                </div>
              </div>

              <!-- Case A: Active Prescription Exists -->
              <div v-if="selectedPrescription" class="space-y-4">
                
                <!-- Primary Diet Order Card -->
                <div class="p-4 bg-emerald-50/80 border border-emerald-200 rounded-xl">
                  <div class="flex items-center justify-between">
                    <div>
                      <span class="text-[10px] font-bold text-emerald-600 uppercase tracking-wide">Primary Diet Prescription</span>
                      <h4 class="text-lg font-black text-emerald-950 mt-0.5">
                        {{ selectedPrescription.dietType }}
                      </h4>
                    </div>
                    <div class="text-right">
                      <span class="text-[10px] font-semibold text-gray-500 block">Attending Physician</span>
                      <span class="text-xs font-bold text-gray-800">{{ selectedPrescription.doctorName || selectedPatient?.physician }}</span>
                    </div>
                  </div>
                  <div class="mt-2 pt-2 border-t border-emerald-100 flex items-center justify-between text-[11px] text-emerald-800">
                    <span>Prescribed on: <strong>{{ formatDateTime(selectedPrescription.createdAt) }}</strong></span>
                    <span class="font-semibold text-emerald-700 flex items-center">
                      <Lock :size="11" class="mr-1" /> Read-Only Clinical Order
                    </span>
                  </div>
                </div>

                <!-- Patient Allergies (Hard Block Alert) -->
                <div class="p-4 bg-red-50 border-2 border-red-200 rounded-xl">
                  <div class="flex items-center justify-between mb-2">
                    <span class="text-xs font-bold text-red-800 flex items-center">
                      <AlertTriangle :size="14" class="mr-1.5 text-red-600" />
                      Patient Allergies (Dishes Strictly Blocked):
                    </span>
                    <span class="text-[10px] font-bold px-2 py-0.5 rounded bg-red-100 text-red-800">
                      {{ selectedPrescription.allergies?.length || 0 }} Reported
                    </span>
                  </div>
                  <div v-if="selectedPrescription.allergies?.length > 0" class="flex flex-wrap gap-2">
                    <span 
                      v-for="allergy in selectedPrescription.allergies" 
                      :key="allergy" 
                      class="inline-flex items-center px-3 py-1 rounded-full text-xs font-black bg-red-100 text-red-800 border border-red-300 shadow-2xs"
                    >
                      🚫 {{ allergy }}
                    </span>
                  </div>
                  <p v-else class="text-xs text-gray-500 italic">No specific food allergies reported by physician.</p>
                </div>

                <!-- Dietary Restrictions -->
                <div class="p-4 bg-amber-50/80 border border-amber-200 rounded-xl">
                  <div class="flex items-center justify-between mb-2">
                    <span class="text-xs font-bold text-amber-900 flex items-center">
                      <AlertCircle :size="14" class="mr-1.5 text-amber-600" />
                      Dietary Restrictions:
                    </span>
                    <span class="text-[10px] font-bold px-2 py-0.5 rounded bg-amber-100 text-amber-800">
                      {{ selectedPrescription.restrictions?.length || 0 }} Active
                    </span>
                  </div>
                  <div v-if="selectedPrescription.restrictions?.length > 0" class="flex flex-wrap gap-2">
                    <span 
                      v-for="restriction in selectedPrescription.restrictions" 
                      :key="restriction" 
                      class="inline-flex items-center px-3 py-1 rounded-full text-xs font-bold bg-amber-100 text-amber-900 border border-amber-300"
                    >
                      ⚠️ {{ restriction }}
                    </span>
                  </div>
                  <p v-else class="text-xs text-gray-500 italic">No dietary restrictions specified.</p>
                </div>

                <!-- Physician Medical Orders & Feeding Instructions Grid -->
                <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <!-- Medical Orders -->
                  <div class="p-4 bg-gray-50 border border-gray-200 rounded-xl">
                    <span class="text-[10px] font-bold text-gray-500 uppercase tracking-wide block mb-1">
                      Physician's Medical Orders
                    </span>
                    <p class="text-xs font-medium text-gray-800 leading-relaxed italic">
                      {{ selectedPrescription.medicalOrders || 'No special medical orders recorded.' }}
                    </p>
                  </div>
                  <!-- Feeding Instructions -->
                  <div class="p-4 bg-gray-50 border border-gray-200 rounded-xl">
                    <span class="text-[10px] font-bold text-gray-500 uppercase tracking-wide block mb-1">
                      Feeding & Texture Instructions
                    </span>
                    <p class="text-xs font-medium text-gray-800 leading-relaxed italic">
                      {{ selectedPrescription.feedingInstructions || 'Standard portion sizes and textures.' }}
                    </p>
                  </div>
                </div>

              </div>

              <!-- Case B: No Prescription Yet -->
              <div v-else class="p-4 bg-amber-50 border border-amber-300 rounded-xl text-amber-900 space-y-2">
                <div class="flex items-start space-x-2">
                  <AlertTriangle :size="18" class="text-amber-600 shrink-0 mt-0.5" />
                  <div>
                    <h4 class="text-sm font-bold">No Active Diet Prescription Found</h4>
                    <p class="text-xs mt-1 text-amber-800 leading-relaxed">
                      The attending physician (<strong>{{ selectedPatient?.physician || 'Doctor' }}</strong>) has not yet submitted an official diet order for this patient.
                    </p>
                    <p class="text-[11px] mt-1 text-amber-700 italic">
                      Dietary staff have read-only access and cannot author prescriptions. Meals will default to Normal/Regular Diet until ordered by the doctor.
                    </p>
                  </div>
                </div>
              </div>
            </section>

            <!-- SECTION 2: CLINICAL & ANTHROPOMETRIC DETAILS -->
            <section class="bg-white rounded-2xl p-5 border border-gray-200 shadow-sm space-y-4">
              <h3 class="text-xs font-black text-gray-800 uppercase tracking-wider flex items-center">
                <span class="w-2 h-2 rounded-full bg-blue-500 mr-2"></span>
                Clinical & Anthropometric Data
              </h3>
              
              <div class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                <!-- Attending Doctor -->
                <div class="sm:col-span-2 p-3 bg-gray-50 rounded-xl border border-gray-100">
                  <span class="block text-[10px] font-bold text-gray-400 uppercase tracking-wide">Attending Physician</span>
                  <p class="font-bold text-gray-900 mt-0.5">{{ selectedPatient?.physician || 'Not assigned' }}</p>
                </div>

                <!-- Chief Complaint -->
                <div class="sm:col-span-2 p-3 bg-amber-50/70 rounded-xl border border-amber-200">
                  <span class="block text-[10px] font-bold text-amber-700 uppercase tracking-wide">Chief Complaint (Symptoms) *</span>
                  <p class="font-bold text-amber-950 mt-0.5">{{ selectedPatient?.chiefComplaint || 'None Reported' }}</p>
                </div>

                <!-- Primary Admitting Diagnosis -->
                <div class="sm:col-span-2 p-3 bg-emerald-50/70 rounded-xl border border-emerald-200">
                  <span class="block text-[10px] font-bold text-emerald-700 uppercase tracking-wide">Primary Admitting Diagnosis *</span>
                  <p class="font-bold text-emerald-950 mt-0.5">{{ selectedPatient?.condition || 'Under observation' }}</p>
                </div>

                <!-- Co-morbidities -->
                <div class="sm:col-span-2 p-3 bg-gray-50 rounded-xl border border-gray-200">
                  <span class="block text-[10px] font-bold text-gray-500 uppercase tracking-wide">Co-morbidities (Underlying Conditions)</span>
                  <p class="font-bold text-gray-900 mt-0.5">{{ selectedPatient?.comorbidities || 'None Reported' }}</p>
                </div>

                <!-- Height -->
                <div class="p-3 bg-gray-50 rounded-xl border border-gray-100">
                  <span class="block text-[10px] font-bold text-gray-400 uppercase tracking-wide">Height</span>
                  <p class="font-bold text-gray-800 mt-0.5">
                    {{ selectedPatient?.height ? selectedPatient.height + ' cm' : 'Not recorded' }}
                  </p>
                </div>

                <!-- Weight -->
                <div class="p-3 bg-gray-50 rounded-xl border border-gray-100">
                  <span class="block text-[10px] font-bold text-gray-400 uppercase tracking-wide">Weight</span>
                  <p class="font-bold text-gray-800 mt-0.5">
                    {{ selectedPatient?.weight ? selectedPatient.weight + ' kg' : 'Not recorded' }}
                  </p>
                </div>

                <!-- Calculated BMI -->
                <div class="p-3 bg-gray-50 rounded-xl border border-gray-100">
                  <span class="block text-[10px] font-bold text-gray-400 uppercase tracking-wide">Calculated BMI</span>
                  <div v-if="calculateBMI(selectedPatient?.height, selectedPatient?.weight)" class="flex items-center space-x-1.5 mt-0.5">
                    <span class="font-black text-gray-900">{{ calculateBMI(selectedPatient?.height, selectedPatient?.weight).value }}</span>
                    <span 
                      class="text-[10px] font-bold px-1.5 py-0.2 rounded"
                      :class="calculateBMI(selectedPatient?.height, selectedPatient?.weight).colorClass"
                    >
                      {{ calculateBMI(selectedPatient?.height, selectedPatient?.weight).label }}
                    </span>
                  </div>
                  <p v-else class="text-xs text-gray-400 italic mt-0.5">N/A</p>
                </div>

                <!-- Blood Type -->
                <div class="p-3 bg-gray-50 rounded-xl border border-gray-100">
                  <span class="block text-[10px] font-bold text-gray-400 uppercase tracking-wide">Blood Type</span>
                  <p class="font-bold text-red-700 mt-0.5">{{ selectedPatient?.bloodType || 'N/A' }}</p>
                </div>
              </div>
            </section>

            <!-- SECTION 3: WARD & ADMISSION DETAILS -->
            <section class="bg-white rounded-2xl p-5 border border-gray-200 shadow-sm space-y-4">
              <h3 class="text-xs font-black text-gray-800 uppercase tracking-wider flex items-center">
                <span class="w-2 h-2 rounded-full bg-green-500 mr-2"></span>
                Ward & Admission Record
              </h3>
              <div class="grid grid-cols-1 sm:grid-cols-3 gap-4 text-sm">
                <div class="p-3 bg-gray-50 rounded-xl border border-gray-100">
                  <span class="block text-[10px] font-bold text-gray-400 uppercase tracking-wide">Ward / Room Location</span>
                  <p class="font-bold text-green-700 mt-0.5">{{ selectedPatient?.ward || selectedPatient?.room || 'N/A' }}</p>
                </div>
                <div class="p-3 bg-gray-50 rounded-xl border border-gray-100">
                  <span class="block text-[10px] font-bold text-gray-400 uppercase tracking-wide">Date & Time Admitted</span>
                  <p class="font-bold text-gray-800 mt-0.5">{{ selectedPatient ? formatDateTime(selectedPatient.admissionDate) : '' }}</p>
                </div>
                <div class="p-3 bg-gray-50 rounded-xl border border-gray-100">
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
                class="px-5 py-2.5 bg-gray-100 hover:bg-gray-200 text-gray-700 text-xs font-bold rounded-xl transition-colors"
              >
                Close View
              </button>
              <button
                v-if="!selectedPrescription"
                disabled
                class="px-5 py-2.5 bg-gray-100 text-gray-400 text-xs font-bold rounded-xl border border-gray-200 cursor-not-allowed flex items-center space-x-1.5"
                title="Attending doctor must prescribe a diet before meals can be assigned"
              >
                <Lock :size="13" class="text-gray-400" />
                <span>Prescription Required to Assign Meals</span>
              </button>
              <button
                v-else
                type="button"
                @click="goToMealAssignment"
                class="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl transition-colors flex items-center space-x-1.5 shadow-sm"
              >
                <Utensils :size="14" />
                <span>Assign Meals for this Patient</span>
              </button>
            </div>
          </div>

        </div>
      </div>
    </transition>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue';
import { useDataStore } from '@/stores/dataStore';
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
  ShieldCheck,
  Utensils
} from 'lucide-vue-next';

const emit = defineEmits(['navigate', 'navigate-with-patient']);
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

function goToMealAssignment() {
  if (!selectedPatient.value) return;
  const patientId = selectedPatient.value.id;
  dataStore.requestMealAssignment(patientId);
  isModalOpen.value = false;
  selectedPatient.value = null;
  emit('navigate-with-patient', {
    module: 'meals',
    patientId: patientId
  });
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
