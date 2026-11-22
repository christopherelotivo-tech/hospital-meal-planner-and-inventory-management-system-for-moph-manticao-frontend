<template>
  <div class="space-y-6">
    <!-- Header -->
    <div class="flex items-center space-x-4 mb-2">
      <div class="w-12 h-12 bg-blue-600 rounded-xl flex items-center justify-center text-white shadow-sm shrink-0">
        <Users :size="24" />
      </div>
      <div>
        <h1 class="text-2xl font-bold text-gray-800 tracking-tight">Patient & Prescriptions</h1>
        <p class="text-sm text-gray-500">Clinical oversight and diet prescription management</p>
      </div>
    </div>

    <!-- Stats Cards -->
    <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
      <div class="bg-white rounded-xl p-5 border border-gray-200 shadow-sm flex items-center space-x-4">
        <div class="w-10 h-10 rounded-lg bg-blue-50 flex items-center justify-center">
          <Users :size="20" class="text-blue-600" />
        </div>
        <div>
          <h3 class="text-2xl font-bold text-blue-600 leading-none mb-1">{{ totalPatients }}</h3>
          <p class="text-xs font-semibold text-gray-600 uppercase tracking-wide">Total Patients</p>
        </div>
      </div>

      <div class="bg-[#f0fdf4] rounded-xl p-5 border border-[#dcfce7] shadow-sm flex items-center space-x-4">
        <div class="w-10 h-10 rounded-lg bg-green-100 flex items-center justify-center">
          <CheckCircle :size="20" class="text-green-600" />
        </div>
        <div>
          <h3 class="text-2xl font-bold text-green-700 leading-none mb-1">{{ prescribedCount }}</h3>
          <p class="text-xs font-semibold text-green-700 uppercase tracking-wide">With Prescriptions</p>
        </div>
      </div>

      <div class="bg-[#fffbeb] rounded-xl p-5 border border-[#fef3c7] shadow-sm flex items-center space-x-4">
        <div class="w-10 h-10 rounded-lg bg-yellow-100 flex items-center justify-center">
          <AlertCircle :size="20" class="text-yellow-600" />
        </div>
        <div>
          <h3 class="text-2xl font-bold text-yellow-700 leading-none mb-1">{{ pendingCount }}</h3>
          <p class="text-xs font-semibold text-yellow-700 uppercase tracking-wide">Pending Prescription</p>
        </div>
      </div>
    </div>

    <!-- Search Bar -->
    <div class="bg-white rounded-xl border border-gray-200 shadow-sm p-4 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
      <div class="relative flex-1 md:max-w-md">
        <div class="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-gray-400">
          <Search :size="18" />
        </div>
        <input v-model="searchQuery" @input="searchQuery = toTitleCase($event.target.value)" type="text"
          placeholder="Search patients by name, ward, or condition..."
          class="w-full pl-10 pr-4 py-2.5 border border-gray-200 rounded-xl focus:border-blue-500 outline-none text-sm bg-white transition-all"
        />
      </div>
    </div>

    <!-- Data Table -->
    <div class="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
      <div class="overflow-x-auto">
        <table class="w-full text-left border-collapse">
          <thead>
            <tr class="bg-gray-50 border-b border-gray-200 text-xs font-bold text-gray-700 uppercase tracking-wider">
              <th class="px-6 py-4">Patient Name</th>
              <th class="px-6 py-4">Age/Gender</th>
              <th class="px-6 py-4">Room & Bed</th>
              <th class="px-6 py-4">Diagnosis</th>
              <th class="px-6 py-4">Current Diet Prescription</th>
              <th class="px-6 py-4">Allergies</th>
              <th class="px-6 py-4 text-center">Actions</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-gray-100">
            <tr 
              v-for="item in tableData" 
              :key="item.patient.id"
              class="hover:bg-gray-50 transition-colors"
            >
              <td class="px-6 py-4 align-top">
                <button 
                  @click="openPatientDetailsModal(item.patient)"
                  class="font-bold text-blue-600 hover:text-blue-800 hover:underline text-left focus:outline-none transition-colors"
                >
                  {{ item.patient.name }}
                </button>
                <div class="flex items-center text-[11px] text-gray-500 mt-1">
                  <Calendar :size="12" class="mr-1" />
                  Admitted: {{ formatDateTime(item.patient.admissionDate) }}
                </div>
              </td>
              
              <td class="px-6 py-4 align-top text-sm text-gray-700">
                {{ item.patient.age }} / {{ item.patient.gender }}
              </td>

              <td class="px-6 py-4 align-top">
                <span class="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-blue-50 text-blue-700">
                  {{ item.patient.ward || item.patient.room || 'N/A' }}
                </span>
              </td>

              <td class="px-6 py-4 align-top text-sm text-gray-700">
                {{ item.patient.condition }}
              </td>

              <td class="px-6 py-4 align-top">
                <div v-if="item.prescription">
                  <span class="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium bg-green-50 text-green-700 border border-green-200">
                    <LinkIcon :size="12" class="mr-1" />
                    {{ item.prescription.dietType }}
                  </span>
                  <p class="text-[11px] text-gray-500 mt-1 max-w-[200px] truncate" :title="item.prescription.medicalOrders">
                    {{ item.prescription.medicalOrders }}
                  </p>
                </div>
                <div v-else>
                  <span class="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium bg-[#fffdf0] text-yellow-700 border border-yellow-200">
                    <AlertCircle :size="12" class="mr-1" />
                    Not Prescribed
                  </span>
                </div>
              </td>

              <td class="px-6 py-4 align-top text-sm text-gray-700">
                {{ formatList(item.prescription?.allergies) }}
              </td>

              <td class="px-6 py-4 align-top">
                <div class="flex items-center justify-center space-x-2">
                  <button 
                    @click="openPrescriptionModal(item.patient, item.prescription)"
                    class="inline-flex items-center px-3 py-1.5 bg-blue-600 text-white text-xs font-bold rounded-lg hover:bg-blue-700 transition-colors shadow-sm"
                  >
                    <FileText :size="14" class="mr-1.5" />
                    {{ item.prescription ? 'Update' : 'Prescribe' }}
                  </button>
                  <button 
                    @click="viewHistory(item.patient)"
                    class="w-7 h-7 rounded-lg bg-gray-100 flex items-center justify-center text-gray-600 hover:bg-gray-200 transition-colors"
                    title="Prescription History"
                  >
                    <History :size="14" />
                  </button>
                  <button 
                    @click="viewMealPlan(item.patient)"
                    class="w-7 h-7 rounded-lg bg-[#fef3c7] flex items-center justify-center text-yellow-700 hover:bg-yellow-200 transition-colors"
                    title="Assigned Meals Audit"
                  >
                    <Utensils :size="14" />
                  </button>
                </div>
              </td>
            </tr>
            <tr v-if="tableData.length === 0">
              <td colspan="7" class="px-6 py-12 text-center text-gray-500">
                <Users :size="48" class="mx-auto mb-4 text-gray-300" />
                <p>No active patients found.</p>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- Prescription Modal -->
    <transition name="fade">
      <div v-if="isModalOpen" class="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
        <div class="bg-white rounded-2xl shadow-xl w-full max-w-2xl max-h-[90vh] overflow-hidden flex flex-col" @click.stop>
          <div class="p-6 border-b border-gray-100 flex justify-between items-center bg-gray-50">
            <div>
              <h2 class="text-xl font-bold text-gray-900">
                {{ editingPrescription ? 'Update' : 'Create' }} Diet Prescription
              </h2>
              <p class="text-sm text-gray-500">For {{ selectedPatient?.name }} ({{ selectedPatient?.ward || selectedPatient?.room }})</p>
            </div>
            <button @click="closeModal" class="text-gray-400 hover:text-gray-600 transition-colors">
              <X :size="24" />
            </button>
          </div>
          
          <div class="p-6 overflow-y-auto">
            <!-- Patient Medical Summary -->
            <div class="mb-5 p-3.5 bg-blue-50/50 rounded-xl border border-blue-100 text-xs">
              <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <span class="block text-[10px] font-bold text-amber-700 uppercase">Chief Complaint (Symptoms) *</span>
                  <p class="font-bold text-amber-950 mt-0.5">{{ selectedPatient?.chiefComplaint || 'None Reported' }}</p>
                </div>
                <div>
                  <span class="block text-[10px] font-bold text-blue-700 uppercase">Primary Admitting Diagnosis *</span>
                  <p class="font-bold text-blue-950 mt-0.5">{{ selectedPatient?.condition || 'None Specified' }}</p>
                </div>
                <div>
                  <span class="block text-[10px] font-bold text-gray-500 uppercase">Co-morbidities</span>
                  <p class="font-bold text-gray-800 mt-0.5">{{ selectedPatient?.comorbidities || 'None Reported' }}</p>
                </div>
              </div>
            </div>

            <form @submit.prevent="handleSubmit" class="space-y-5">
              <!-- Diet Type Multi-Select Chips -->
              <div>
                <label class="block text-sm font-semibold text-gray-700 mb-2">
                  Primary Diet Prescription <span class="text-red-500">*</span>
                  <span class="text-xs text-gray-400 font-normal ml-1">(Select exactly one)</span>
                </label>
                <div class="border-2 rounded-lg p-3 transition-all" :class="prescriptionForm.dietTypes.length === 0 ? 'border-gray-200' : 'border-blue-500'">
                  <div class="flex flex-wrap gap-2">
                    <button
                      v-for="diet in dietTypeOptions"
                      :key="diet"
                      type="button"
                      @click="selectDietType(diet)"
                      class="px-3 py-1.5 rounded-full text-sm font-medium border transition-all"
                      :class="prescriptionForm.dietTypes[0] === diet
                        ? 'bg-blue-600 text-white border-blue-600 shadow-sm ring-2 ring-blue-200'
                        : 'bg-gray-50 text-gray-600 border-gray-200 hover:border-blue-300 hover:bg-blue-50'"
                    >
                      <span v-if="prescriptionForm.dietTypes[0] === diet" class="mr-1">✓</span>
                      {{ diet }}
                    </button>
                  </div>
                </div>
                <p v-if="prescriptionForm.dietTypes.length === 0" class="text-xs text-red-500 mt-1">⚠ Please select exactly one primary diet for this prescription.</p>
                <p v-else class="text-xs text-green-600 mt-1">✓ Selected: <strong>{{ prescriptionForm.dietTypes[0] }}</strong></p>
              </div>

              <!-- Allergies -->
              <div>
                <label class="block text-sm font-semibold text-gray-700 mb-2">
                  Allergies
                </label>
                <select
                  v-model="allergyInput"
                  @change="allergyInput !== 'Others' && addAllergy()"
                  class="w-full px-4 py-2 border-2 border-gray-200 rounded-lg focus:border-blue-600 focus:ring-2 focus:ring-blue-100 outline-none transition-all bg-white"
                >
                  <option value="" disabled>Select an allergen to add</option>
                  <option value="Fish">Fish</option>
                  <option value="Eggs">Egg / Eggs</option>
                  <option value="Gluten">Gluten</option>
                  <option value="Milk">Milk / Dairy</option>
                  <option value="Peanuts">Peanut / Peanuts</option>
                  <option value="Crustaceans">Crustaceans (Shrimp, Crab)</option>
                  <option value="Soy">Soy</option>
                  <option value="Tree Nuts">Tree Nuts</option>
                  <option value="Sesame">Sesame</option>
                  <option value="Shellfish">Shellfish</option>
                  <option value="Wheat">Wheat</option>
                  <option value="Others">Others (specify below)</option>
                </select>
                <!-- Custom allergy input shown when 'Others' is selected -->
                <div v-if="allergyInput === 'Others'" class="mt-2 flex gap-2">
                  <input
                    v-model="customAllergyInput"
                    @input="customAllergyInput = customAllergyInput.charAt(0).toUpperCase() + customAllergyInput.slice(1)"
                    type="text"
                    @keydown.enter.prevent="addCustomAllergy"
                    class="flex-1 px-4 py-2 border-2 border-blue-300 rounded-lg focus:border-blue-600 focus:ring-2 focus:ring-blue-100 outline-none transition-all text-sm"
                    placeholder="e.g. Mango, Honey, Garlic, Strawberries..."
                    autofocus
                  />
                  <button
                    type="button"
                    @click="addCustomAllergy"
                    class="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold rounded-lg transition-colors"
                  >
                    Add
                  </button>
                </div>
                <div v-if="prescriptionForm.allergies.length > 0" class="flex flex-wrap gap-2 mt-2">
                  <span
                    v-for="(allergy, index) in prescriptionForm.allergies"
                    :key="index"
                    class="inline-flex items-center space-x-1 bg-red-50 text-red-700 border border-red-200 px-3 py-1 rounded-full text-xs font-semibold"
                  >
                    <span>{{ allergy }}</span>
                    <button type="button" @click="removeAllergy(index)" class="hover:text-red-900">
                      <X :size="14" />
                    </button>
                  </span>
                </div>
              </div>

              <!-- Restrictions -->
              <div>
                <label class="block text-sm font-semibold text-gray-700 mb-2">
                  Dietary Restrictions
                </label>
                <select
                  v-model="restrictionInput"
                  @change="restrictionInput !== 'Others' && addRestriction()"
                  class="w-full px-4 py-2 border-2 border-gray-200 rounded-lg focus:border-blue-600 focus:ring-2 focus:ring-blue-100 outline-none transition-all text-sm bg-white"
                >
                  <option value="" disabled>Select a dietary restriction to add</option>
                  <option v-for="opt in restrictionOptions" :key="opt.value" :value="opt.value">
                    {{ opt.label }}
                  </option>
                  <option value="Others">Others (specify below)</option>
                </select>
                <!-- Custom restriction input shown when 'Others' is selected -->
                <div v-if="restrictionInput === 'Others'" class="mt-2 flex gap-2">
                  <input
                    v-model="customRestrictionInput"
                    @input="customRestrictionInput = customRestrictionInput.charAt(0).toUpperCase() + customRestrictionInput.slice(1)"
                    type="text"
                    @keydown.enter.prevent="addCustomRestriction"
                    class="flex-1 px-4 py-2 border-2 border-blue-300 rounded-lg focus:border-blue-600 focus:ring-2 focus:ring-blue-100 outline-none transition-all text-sm"
                    placeholder="e.g. No Organ Meats, Low Oxalate, Halal..."
                    autofocus
                  />
                  <button
                    type="button"
                    @click="addCustomRestriction"
                    class="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold rounded-lg transition-colors cursor-pointer shrink-0"
                  >
                    Add
                  </button>
                </div>
                <div v-if="prescriptionForm.restrictions.length > 0" class="flex flex-wrap gap-2 mt-2">
                  <span
                    v-for="(restriction, index) in prescriptionForm.restrictions"
                    :key="index"
                    class="inline-flex items-center space-x-1 bg-yellow-50 text-yellow-700 border border-yellow-200 px-3 py-1 rounded-full text-xs font-semibold"
                  >
                    <span>{{ restriction }}</span>
                    <button type="button" @click="removeRestriction(index)" class="hover:text-yellow-900">
                      <X :size="14" />
                    </button>
                  </span>
                </div>

                <!-- Informative Notice: Allergens Automatically Reflected -->
                <div v-if="prescriptionForm.allergies.length > 0" class="mt-2.5 p-2.5 bg-amber-50/70 border border-amber-200/80 rounded-xl text-xs text-amber-900 flex items-start gap-2">
                  <span class="text-amber-600 font-bold shrink-0 mt-0.5">ℹ️</span>
                  <div>
                    <span class="font-bold">Allergy Restrictions Active:</span>
                    <span class="text-amber-800 ml-1">
                      Patient's selected allergens ({{ prescriptionForm.allergies.join(', ') }}) are automatically reflected in dietary restrictions and the Ingredient Restrictions Mapping.
                    </span>
                  </div>
                </div>
              </div>

              <!-- Medical Orders -->
              <div>
                <label class="block text-sm font-semibold text-gray-700 mb-2">
                  Medical Orders <span class="text-red-500">*</span>
                </label>
                <textarea
                  v-model="prescriptionForm.medicalOrders" @input="prescriptionForm.medicalOrders = $event.target.value.charAt(0).toUpperCase() + $event.target.value.slice(1)"
                  required
                  rows="3"
                  class="w-full px-4 py-2 border-2 border-gray-200 rounded-lg focus:border-blue-600 focus:ring-2 focus:ring-blue-100 outline-none transition-all"
                  placeholder="Specific dietary requirements and restrictions"
                ></textarea>
              </div>

              <!-- Feeding Instructions -->
              <div>
                <label class="block text-sm font-semibold text-gray-700 mb-2">
                  Feeding Instructions <span class="text-red-500">*</span>
                </label>
                <textarea
                  v-model="prescriptionForm.feedingInstructions" @input="prescriptionForm.feedingInstructions = $event.target.value.charAt(0).toUpperCase() + $event.target.value.slice(1)"
                  required
                  rows="2"
                  class="w-full px-4 py-2 border-2 border-gray-200 rounded-lg focus:border-blue-600 focus:ring-2 focus:ring-blue-100 outline-none transition-all"
                  placeholder="Feeding schedule, portion sizes, special instructions"
                ></textarea>
              </div>

              <!-- Action Buttons -->
              <div class="flex justify-end space-x-3 pt-4 border-t border-gray-100">
                <button
                  type="button"
                  @click="closeModal"
                  class="px-5 py-2 bg-gray-100 text-gray-700 rounded-lg font-semibold hover:bg-gray-200 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  class="px-5 py-2 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 transition-colors flex items-center space-x-2 shadow-sm"
                >
                  <Save :size="18" />
                  <span>{{ editingPrescription ? 'Update' : 'Save' }} Prescription</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </transition>

    <!-- Patient Details Modal -->
    <transition name="fade">
      <div v-if="isPatientModalOpen" class="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
        <div class="bg-white rounded-2xl shadow-xl w-full max-w-3xl max-h-[90vh] overflow-hidden flex flex-col" @click.stop>
          <!-- Header -->
          <div class="px-6 md:px-8 py-5 border-b border-gray-100 flex justify-between items-center bg-gray-50 shrink-0">
            <div class="flex items-center space-x-3">
              <div class="w-10 h-10 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center">
                <User :size="20" />
              </div>
              <div>
                <h2 class="text-xl font-bold text-gray-900">
                  {{ isEditingPatient ? 'Edit Patient Details' : 'Patient Information Card' }}
                </h2>
                <p class="text-xs text-gray-500 mt-0.5 font-semibold">ID: {{ selectedPatient?.id }}</p>
              </div>
            </div>
            <button @click="closePatientModal" class="text-gray-400 hover:text-gray-600 transition-colors p-2 rounded-full hover:bg-gray-100">
              <X :size="24" />
            </button>
          </div>

          <!-- Body -->
          <div class="px-6 md:px-8 py-6 overflow-y-auto flex-1 bg-gray-50/30 space-y-6">
            <!-- Edit Mode -->
            <form v-if="isEditingPatient" @submit.prevent="savePatientDetails" class="space-y-6">
              <!-- Section: Personal Details -->
              <div>
                <h3 class="text-xs font-bold text-gray-800 uppercase tracking-wider mb-3 flex items-center">
                  <span class="w-2 h-2 rounded-full bg-blue-500 mr-2"></span>
                  Personal Details
                </h3>
                <div class="grid grid-cols-1 sm:grid-cols-3 gap-4 bg-white p-5 rounded-xl border border-gray-150 shadow-sm">
                  <div class="sm:col-span-2">
                    <label class="block text-xs font-bold text-gray-500 uppercase mb-1">Full Name</label>
                    <input
                      v-model="patientForm.name" @input="patientForm.name = toTitleCase($event.target.value)"
                      type="text"
                      required
                      class="w-full px-3 py-2 border border-gray-200 rounded-lg focus:border-blue-500 outline-none text-sm transition-all"
                    />
                  </div>
                  <div>
                    <label class="block text-xs font-bold text-gray-500 uppercase mb-1">Date of Birth</label>
                    <input
                      v-model="patientForm.dob"
                      type="date"
                      class="w-full px-3 py-2 border border-gray-200 rounded-lg focus:border-blue-500 outline-none text-sm transition-all"
                    />
                  </div>
                  <div>
                    <label class="block text-xs font-bold text-gray-500 uppercase mb-1">Age</label>
                    <input
                      v-model.number="patientForm.age"
                      type="number"
                      required
                      class="w-full px-3 py-2 border border-gray-200 rounded-lg focus:border-blue-500 outline-none text-sm transition-all"
                    />
                  </div>
                  <div>
                    <label class="block text-xs font-bold text-gray-500 uppercase mb-1">Gender</label>
                    <select
                      v-model="patientForm.gender"
                      required
                      class="w-full px-3 py-2 border border-gray-200 rounded-lg focus:border-blue-500 outline-none text-sm bg-white transition-all"
                    >
                      <option value="Male">Male</option>
                      <option value="Female">Female</option>
                    </select>
                  </div>
                  <div>
                    <label class="block text-xs font-bold text-gray-500 uppercase mb-1">Contact Number</label>
                    <input v-model="patientForm.contactNumber" @input="patientForm.contactNumber = patientForm.contactNumber.replace(/[^0-9+\s-]/g, '')" type="text"
                      class="w-full px-3 py-2 border border-gray-200 rounded-lg focus:border-blue-500 outline-none text-sm transition-all"
                    />
                  </div>
                  <div class="sm:col-span-3">
                    <label class="block text-xs font-bold text-gray-500 uppercase mb-1">Complete Address</label>
                    <textarea
                      v-model="patientForm.address" @input="patientForm.address = $event.target.value.charAt(0).toUpperCase() + $event.target.value.slice(1)"
                      rows="2"
                      class="w-full px-3 py-2 border border-gray-200 rounded-lg focus:border-blue-500 outline-none text-sm transition-all"
                    ></textarea>
                  </div>
                </div>
              </div>

              <!-- Section: Clinical & Medical Details -->
              <div>
                <h3 class="text-xs font-bold text-gray-800 uppercase tracking-wider mb-3 flex items-center">
                  <span class="w-2 h-2 rounded-full bg-red-500 mr-2"></span>
                  Clinical & Medical Details
                </h3>
                <div class="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-white p-5 rounded-xl border border-gray-150 shadow-sm">
                  <div class="sm:col-span-2">
                    <label class="block text-xs font-bold text-gray-500 uppercase mb-1">Attending Physician</label>
                    <input
                      v-model="patientForm.physician" @input="patientForm.physician = toTitleCase($event.target.value)"
                      type="text"
                      required
                      class="w-full px-3 py-2 border border-gray-200 rounded-lg focus:border-blue-500 outline-none text-sm bg-gray-50 text-gray-500"
                      disabled
                    />
                  </div>
                  <div class="sm:col-span-2">
                    <label class="block text-xs font-bold text-gray-700 uppercase mb-1">Chief Complaint (Symptoms) <span class="text-red-500">*</span></label>
                    <input
                      v-model="patientForm.chiefComplaint" @input="patientForm.chiefComplaint = $event.target.value.charAt(0).toUpperCase() + $event.target.value.slice(1)"
                      type="text"
                      required
                      placeholder="e.g. Severe headache, Fever"
                      class="w-full px-3 py-2 border border-gray-200 rounded-lg focus:border-blue-500 outline-none text-sm transition-all"
                    />
                  </div>
                  <div class="sm:col-span-2">
                    <label class="block text-xs font-bold text-gray-700 uppercase mb-1">Primary Admitting Diagnosis <span class="text-red-500">*</span></label>
                    <input
                      v-model="patientForm.condition" @input="patientForm.condition = $event.target.value.charAt(0).toUpperCase() + $event.target.value.slice(1)"
                      type="text"
                      required
                      placeholder="e.g. Dengue Fever"
                      class="w-full px-3 py-2 border border-gray-200 rounded-lg focus:border-blue-500 outline-none text-sm transition-all"
                    />
                  </div>
                  <div class="sm:col-span-2">
                    <label class="block text-xs font-bold text-gray-700 uppercase mb-1">Co-morbidities (Underlying Conditions)</label>
                    <input
                      v-model="patientForm.comorbidities" @input="patientForm.comorbidities = $event.target.value.charAt(0).toUpperCase() + $event.target.value.slice(1)"
                      type="text"
                      placeholder="e.g. Hypertension, Type 2 Diabetes"
                      class="w-full px-3 py-2 border border-gray-200 rounded-lg focus:border-blue-500 outline-none text-sm transition-all"
                    />
                  </div>
                  <div class="grid grid-cols-2 gap-3">
                    <div>
                      <label class="block text-xs font-bold text-gray-500 uppercase mb-1">Height (cm)</label>
                      <input
                        v-model.number="patientForm.height"
                        type="number"
                        class="w-full px-3 py-2 border border-gray-200 rounded-lg focus:border-blue-500 outline-none text-sm transition-all"
                      />
                    </div>
                    <div>
                      <label class="block text-xs font-bold text-gray-500 uppercase mb-1">Weight (kg)</label>
                      <input
                        v-model.number="patientForm.weight"
                        type="number"
                        class="w-full px-3 py-2 border border-gray-200 rounded-lg focus:border-blue-500 outline-none text-sm transition-all"
                      />
                    </div>
                  </div>
                  <div class="grid grid-cols-2 gap-3">
                    <div>
                      <label class="block text-xs font-bold text-gray-500 uppercase mb-1">Blood Type</label>
                      <select
                        v-model="patientForm.bloodType"
                        class="w-full px-3 py-2 border border-gray-200 rounded-lg focus:border-blue-500 outline-none text-sm bg-white transition-all"
                      >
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
                    <div>
                      <label class="block text-xs font-bold text-gray-500 uppercase mb-1">Known Allergies</label>
                      <input
                        v-model="patientForm.allergies" @input="patientForm.allergies = $event.target.value.charAt(0).toUpperCase() + $event.target.value.slice(1)"
                        type="text"
                        placeholder="e.g. Peanuts, Seafood"
                        class="w-full px-3 py-2 border border-gray-200 rounded-lg focus:border-blue-500 outline-none text-sm transition-all"
                      />
                    </div>
                  </div>
                </div>
              </div>

              <!-- Section: Room & Admission details (Read-Only — Managed by Admissions) -->
              <div>
                <h3 class="text-xs font-bold text-gray-800 uppercase tracking-wider mb-3 flex items-center">
                  <span class="w-2 h-2 rounded-full bg-blue-500 mr-2"></span>
                  Ward & Admission details
                  <span class="ml-2 text-[10px] font-semibold text-gray-400 normal-case">(Managed by Admissions Admin)</span>
                </h3>
                <div class="grid grid-cols-1 sm:grid-cols-3 gap-4 bg-white p-5 rounded-xl border border-gray-150 shadow-sm">
                  <div>
                    <label class="block text-xs font-bold text-gray-500 uppercase mb-1">Ward/Room</label>
                    <input
                      v-model="patientForm.ward"
                      type="text"
                      disabled
                      class="w-full px-3 py-2 border border-gray-200 rounded-lg outline-none text-sm bg-gray-50 text-gray-500 cursor-not-allowed"
                    />
                  </div>
                  <div>
                    <label class="block text-xs font-bold text-gray-500 uppercase mb-1">Admission Type</label>
                    <select
                      v-model="patientForm.admissionType"
                      disabled
                      class="w-full px-3 py-2 border border-gray-200 rounded-lg outline-none text-sm bg-gray-50 text-gray-500 cursor-not-allowed"
                    >
                      <option value="Regular">Regular</option>
                      <option value="Emergency">Emergency</option>
                      <option value="Outpatient">Outpatient</option>
                      <option value="ICU">ICU</option>
                    </select>
                  </div>
                  <div>
                    <label class="block text-xs font-bold text-gray-500 uppercase mb-1">Admission Status</label>
                    <select
                      v-model="patientForm.status"
                      disabled
                      class="w-full px-3 py-2 border border-gray-200 rounded-lg outline-none text-sm bg-gray-50 text-gray-500 cursor-not-allowed"
                    >
                      <option value="Active">Active (Admitted)</option>
                      <option value="Pending">Pending</option>
                      <option value="Discharged">Discharged</option>
                    </select>
                  </div>
                </div>
              </div>

              <!-- Section: Emergency Contact Details -->
              <div>
                <h3 class="text-xs font-bold text-gray-800 uppercase tracking-wider mb-3 flex items-center">
                  <span class="w-2 h-2 rounded-full bg-yellow-500 mr-2"></span>
                  Emergency Contact Details
                </h3>
                <div class="grid grid-cols-1 sm:grid-cols-3 gap-4 bg-white p-5 rounded-xl border border-gray-150 shadow-sm">
                  <div>
                    <label class="block text-xs font-bold text-gray-500 uppercase mb-1">Contact Name</label>
                    <input
                      v-model="patientForm.emergencyContactName" @input="patientForm.emergencyContactName = toTitleCase($event.target.value)"
                      type="text"
                      class="w-full px-3 py-2 border border-gray-200 rounded-lg focus:border-blue-500 outline-none text-sm transition-all"
                    />
                  </div>
                  <div>
                    <label class="block text-xs font-bold text-gray-500 uppercase mb-1">Relationship</label>
                    <input
                      v-model="patientForm.emergencyContactRel" @input="patientForm.emergencyContactRel = $event.target.value.charAt(0).toUpperCase() + $event.target.value.slice(1)"
                      type="text"
                      placeholder="e.g. Spouse, Parent"
                      class="w-full px-3 py-2 border border-gray-200 rounded-lg focus:border-blue-500 outline-none text-sm transition-all"
                    />
                  </div>
                  <div>
                    <label class="block text-xs font-bold text-gray-500 uppercase mb-1">Contact Number</label>
                    <input v-model="patientForm.emergencyContactNumber" @input="patientForm.emergencyContactNumber = patientForm.emergencyContactNumber.replace(/[^0-9+\s-]/g, '')" type="text"
                      class="w-full px-3 py-2 border border-gray-200 rounded-lg focus:border-blue-500 outline-none text-sm transition-all"
                    />
                  </div>
                </div>
              </div>

              <!-- Action Buttons -->
              <div class="flex justify-end space-x-3 pt-4 border-t border-gray-100 shrink-0 bg-white">
                <button
                  type="button"
                  @click="isEditingPatient = false"
                  class="px-6 py-2.5 bg-gray-100 hover:bg-gray-200 text-gray-700 text-sm font-bold rounded-xl transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  class="px-6 py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-sm font-bold rounded-xl transition-colors flex items-center space-x-2 shadow-sm"
                >
                  <Save :size="16" />
                  <span>Save Profile</span>
                </button>
              </div>
            </form>

            <!-- View Mode -->
            <div v-else class="space-y-6">
              <!-- Personal Information Section -->
              <section>
                <h3 class="text-xs font-bold text-gray-800 uppercase tracking-wider mb-3 flex items-center">
                  <span class="w-2 h-2 rounded-full bg-blue-500 mr-2"></span>
                  Personal Information
                </h3>
                <div class="grid grid-cols-1 sm:grid-cols-3 gap-4 bg-white p-5 rounded-xl border border-gray-100 shadow-sm text-sm">
                  <div class="sm:col-span-2">
                    <span class="block text-[10px] font-bold text-gray-400 uppercase tracking-wide">Full Name</span>
                    <p class="font-bold text-gray-800 mt-0.5">{{ selectedPatient?.name }}</p>
                  </div>
                  <div>
                    <span class="block text-[10px] font-bold text-gray-400 uppercase tracking-wide">Date of Birth</span>
                    <p class="font-bold text-gray-800 mt-0.5">{{ selectedPatient?.dob || 'Not Provided' }}</p>
                  </div>
                  <div>
                    <span class="block text-[10px] font-bold text-gray-400 uppercase tracking-wide">Age / Gender</span>
                    <p class="font-bold text-gray-800 mt-0.5">{{ selectedPatient?.age }} yrs / {{ selectedPatient?.gender }}</p>
                  </div>
                  <div>
                    <span class="block text-[10px] font-bold text-gray-400 uppercase tracking-wide">Contact Number</span>
                    <p class="font-bold text-gray-800 mt-0.5">{{ selectedPatient?.contactNumber || 'Not Provided' }}</p>
                  </div>
                  <div class="sm:col-span-3 border-t border-gray-50 pt-2">
                    <span class="block text-[10px] font-bold text-gray-400 uppercase tracking-wide">Complete Address</span>
                    <p class="font-semibold text-gray-700 mt-0.5 leading-relaxed">{{ selectedPatient?.address || 'Not Provided' }}</p>
                  </div>
                </div>
              </section>

              <!-- Medical Information Section -->
              <section>
                <h3 class="text-xs font-bold text-gray-800 uppercase tracking-wider mb-3 flex items-center">
                  <span class="w-2 h-2 rounded-full bg-red-500 mr-2"></span>
                  Medical Information
                </h3>
                <div class="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-white p-5 rounded-xl border border-gray-100 shadow-sm text-sm">
                  <div class="sm:col-span-2">
                    <span class="block text-[10px] font-bold text-gray-400 uppercase tracking-wide">Attending Physician</span>
                    <p class="font-bold text-gray-800 mt-0.5">{{ selectedPatient?.physician || 'Not assigned' }}</p>
                  </div>
                  <div class="sm:col-span-2">
                    <span class="block text-[10px] font-bold text-gray-500 uppercase tracking-wide">Chief Complaint (Symptoms) <span class="text-red-500">*</span></span>
                    <div class="font-bold text-amber-900 bg-amber-50/70 p-3 rounded-xl border border-amber-200 mt-1">
                      {{ selectedPatient?.chiefComplaint || 'None Reported' }}
                    </div>
                  </div>
                  <div class="sm:col-span-2">
                    <span class="block text-[10px] font-bold text-gray-500 uppercase tracking-wide">Primary Admitting Diagnosis <span class="text-red-500">*</span></span>
                    <div class="font-bold text-blue-700 bg-blue-50/70 p-3 rounded-xl border border-blue-200 mt-1">
                      {{ selectedPatient?.condition || 'None Specified' }}
                    </div>
                  </div>
                  <div class="sm:col-span-2">
                    <span class="block text-[10px] font-bold text-gray-500 uppercase tracking-wide">Co-morbidities (Underlying Conditions)</span>
                    <div class="font-bold text-gray-800 bg-gray-50 p-3 rounded-xl border border-gray-200 mt-1">
                      {{ selectedPatient?.comorbidities || 'None Reported' }}
                    </div>
                  </div>
                  <div class="grid grid-cols-2 gap-3 border-t border-gray-50 pt-2">
                    <div>
                      <span class="block text-[10px] font-bold text-gray-400 uppercase tracking-wide">Height</span>
                      <p class="font-semibold text-gray-800 mt-0.5">{{ selectedPatient?.height ? selectedPatient.height + ' cm' : 'Not recorded' }}</p>
                    </div>
                    <div>
                      <span class="block text-[10px] font-bold text-gray-400 uppercase tracking-wide">Weight</span>
                      <p class="font-semibold text-gray-800 mt-0.5">{{ selectedPatient?.weight ? selectedPatient.weight + ' kg' : 'Not recorded' }}</p>
                    </div>
                  </div>
                  <div class="grid grid-cols-2 gap-3 border-t border-gray-50 pt-2">
                    <div>
                      <span class="block text-[10px] font-bold text-gray-400 uppercase tracking-wide">Blood Type</span>
                      <p class="font-bold text-red-650 mt-0.5">{{ selectedPatient?.bloodType || 'N/A' }}</p>
                    </div>
                    <div>
                      <span class="block text-[10px] font-bold text-gray-400 uppercase tracking-wide">Known Allergies</span>
                      <p class="font-bold text-gray-850 mt-0.5">{{ selectedPatient?.allergies || 'None' }}</p>
                    </div>
                  </div>
                </div>
              </section>

              <!-- Room Information Section -->
              <section>
                <h3 class="text-xs font-bold text-gray-800 uppercase tracking-wider mb-3 flex items-center">
                  <span class="w-2 h-2 rounded-full bg-blue-500 mr-2"></span>
                  Ward & Admission Details
                </h3>
                <div class="grid grid-cols-1 sm:grid-cols-3 gap-4 bg-white p-5 rounded-xl border border-gray-100 shadow-sm text-sm">
                  <div>
                    <span class="block text-[10px] font-bold text-gray-400 uppercase tracking-wide">Date & Time Admitted</span>
                    <p class="font-semibold text-gray-800 mt-0.5">{{ selectedPatient ? formatDateTime(selectedPatient.admissionDate) : '' }}</p>
                  </div>
                  <div>
                    <span class="block text-[10px] font-bold text-gray-400 uppercase tracking-wide">Ward/Room</span>
                    <p class="font-bold text-blue-700 mt-0.5">{{ selectedPatient?.ward || selectedPatient?.room || 'N/A' }}</p>
                  </div>
                  <div>
                    <span class="block text-[10px] font-bold text-gray-400 uppercase tracking-wide">Admission Type & Status</span>
                    <p class="font-semibold mt-0.5">
                      {{ selectedPatient?.admissionType || 'Regular' }} ({{ selectedPatient?.status }})
                    </p>
                  </div>
                </div>
              </section>

              <!-- Emergency Contact Section -->
              <section>
                <h3 class="text-xs font-bold text-gray-800 uppercase tracking-wider mb-3 flex items-center">
                  <span class="w-2 h-2 rounded-full bg-yellow-500 mr-2"></span>
                  Emergency Contact Details
                </h3>
                <div class="grid grid-cols-1 sm:grid-cols-3 gap-4 bg-white p-5 rounded-xl border border-gray-100 shadow-sm text-sm">
                  <div>
                    <span class="block text-[10px] font-bold text-gray-400 uppercase tracking-wide">Contact Name</span>
                    <p class="font-bold text-gray-800 mt-0.5">{{ selectedPatient?.emergencyContactName || 'Not Provided' }}</p>
                  </div>
                  <div>
                    <span class="block text-[10px] font-bold text-gray-400 uppercase tracking-wide">Relationship</span>
                    <p class="font-semibold text-gray-700 mt-0.5">{{ selectedPatient?.emergencyContactRel || 'N/A' }}</p>
                  </div>
                  <div>
                    <span class="block text-[10px] font-bold text-gray-400 uppercase tracking-wide">Contact Number</span>
                    <p class="font-bold text-gray-800 mt-0.5">{{ selectedPatient?.emergencyContactNumber || 'N/A' }}</p>
                  </div>
                </div>
              </section>

              <!-- Actions -->
              <div class="flex justify-end space-x-3 pt-4 border-t border-gray-150 shrink-0 bg-white">
                <button
                  type="button"
                  @click="closePatientModal"
                  class="px-6 py-2.5 bg-gray-100 hover:bg-gray-200 text-gray-700 text-sm font-bold rounded-xl transition-colors"
                >
                  Close View
                </button>
                <button
                  type="button"
                  @click="isEditingPatient = true"
                  class="px-6 py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-sm font-bold rounded-xl transition-colors flex items-center space-x-2 shadow-sm"
                >
                  <Pencil :size="16" />
                  <span>Edit Details</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </transition>

    <!-- History Modal -->
    <transition name="fade">
      <div v-if="isHistoryModalOpen" class="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
        <div class="bg-white rounded-2xl shadow-xl w-full max-w-xl max-h-[90vh] overflow-hidden flex flex-col" @click.stop>
          <div class="p-6 border-b border-gray-100 flex justify-between items-center bg-gray-50 shrink-0">
            <div class="flex items-center space-x-3">
              <div class="w-10 h-10 rounded-full bg-gray-200 flex items-center justify-center text-gray-600">
                <History :size="20" />
              </div>
              <div>
                <h2 class="text-lg font-bold text-gray-900">Prescription History</h2>
                <p class="text-sm text-gray-500">{{ selectedPatient?.name }}</p>
              </div>
            </div>
            <button @click="closeHistoryModal" class="text-gray-400 hover:text-gray-600 transition-colors">
              <X :size="24" />
            </button>
          </div>
          
          <div class="p-6 overflow-y-auto bg-gray-50/50 flex-1">
            <div v-if="patientHistory.length === 0" class="text-center py-10">
              <FileText :size="48" class="mx-auto mb-3 text-gray-300" />
              <p class="text-gray-500 text-sm">No prescription history found for this patient.</p>
            </div>
            
            <div v-else class="space-y-4">
              <div 
                v-for="rx in patientHistory" 
                :key="rx.id"
                class="bg-white border border-gray-200 rounded-xl p-4 shadow-sm relative overflow-hidden"
              >
                <div class="absolute left-0 top-0 bottom-0 w-1" :class="rx.status === 'Active' ? 'bg-green-500' : 'bg-gray-300'"></div>
                <div class="flex justify-between items-start mb-3 pl-2">
                  <div>
                    <h3 class="font-bold text-gray-900">{{ rx.dietType }}</h3>
                    <p class="text-xs text-gray-500 flex items-center mt-1">
                      <Calendar :size="12" class="mr-1" />
                      {{ formatDateTime(rx.createdAt) }}
                    </p>
                  </div>
                  <span 
                    class="px-2 py-1 rounded-md text-xs font-bold"
                    :class="rx.status === 'Active' ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-600'"
                  >
                    {{ rx.status }}
                  </span>
                </div>
                
                <div class="space-y-2 text-sm pl-2">
                  <div v-if="rx.allergies.length > 0">
                    <span class="font-semibold text-gray-700">Allergies:</span>
                    <span class="text-gray-600 ml-1">{{ formatList(rx.allergies) }}</span>
                  </div>
                  <div v-if="rx.restrictions.length > 0">
                    <span class="font-semibold text-gray-700">Restrictions:</span>
                    <span class="text-gray-600 ml-1">{{ formatList(rx.restrictions) }}</span>
                  </div>
                  <div>
                    <span class="font-semibold text-gray-700">Medical Orders:</span>
                    <p class="text-gray-600 mt-0.5 bg-gray-50 p-2 rounded-lg border border-gray-100">{{ rx.medicalOrders }}</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </transition>

    <!-- Meal Plan Modal (Audit) -->
    <transition name="fade">
      <div v-if="isMealModalOpen" class="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
        <div class="bg-white rounded-2xl shadow-xl w-full max-w-xl max-h-[90vh] overflow-hidden flex flex-col" @click.stop>
          <div class="p-6 border-b border-gray-100 flex justify-between items-center bg-gray-50 shrink-0">
            <div class="flex items-center space-x-3">
              <div class="w-10 h-10 rounded-full bg-[#fef3c7] flex items-center justify-center text-yellow-700">
                <Utensils :size="20" />
              </div>
              <div>
                <h2 class="text-xl font-bold text-gray-900 leading-tight">Dietary Prescription</h2>
                <p class="text-sm text-gray-500">For {{ selectedPatient?.name }} ({{ selectedPatient?.ward || selectedPatient?.room || 'N/A' }})</p>
              </div>
            </div>
            <button @click="closeMealModal" class="text-gray-400 hover:text-gray-600 transition-colors">
              <X :size="24" />
            </button>
          </div>
          
          <div class="p-6 overflow-y-auto bg-gray-50/50 flex-1">
            <div v-if="patientMeals.length === 0" class="text-center py-10">
              <Utensils :size="48" class="mx-auto mb-3 text-gray-300" />
              <p class="text-gray-500 text-sm">No meals have been assigned to this patient yet.</p>
            </div>
            
            <div v-else class="space-y-4">
              <div 
                v-for="meal in patientMeals" 
                :key="meal.id"
                class="bg-white border border-gray-200 rounded-xl p-4 shadow-sm"
              >
                <div class="flex justify-between items-center border-b border-gray-100 pb-2 mb-3">
                  <h3 class="font-bold text-gray-900 flex items-center">
                    <Calendar :size="14" class="mr-1.5 text-gray-400" />
                    {{ new Date(meal.date).toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' }) }}
                  </h3>
                  <span class="text-xs text-gray-500">Assigned by {{ meal.assignedBy }}</span>
                </div>
                
                <div class="space-y-3">
                  <div class="flex items-start">
                    <div class="w-20 shrink-0 text-xs font-bold text-gray-500 uppercase mt-0.5">Breakfast</div>
                    <div class="text-sm text-gray-800 font-medium">{{ meal.breakfast || 'Not Assigned' }}</div>
                  </div>
                  <div class="flex items-start">
                    <div class="w-20 shrink-0 text-xs font-bold text-gray-500 uppercase mt-0.5">Lunch</div>
                    <div class="text-sm text-gray-800 font-medium">{{ meal.lunch || 'Not Assigned' }}</div>
                  </div>
                  <div class="flex items-start">
                    <div class="w-20 shrink-0 text-xs font-bold text-gray-500 uppercase mt-0.5">Dinner</div>
                    <div class="text-sm text-gray-800 font-medium">{{ meal.dinner || 'Not Assigned' }}</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </transition>
  </div>
</template>

<script setup>

import { ref, computed, onMounted } from 'vue';
import { useDataStore } from '@/stores/dataStore';
import { useAuthStore } from '@/stores/authStore';
import {
  Users,
  CheckCircle,
  AlertCircle,
  Calendar,
  Link as LinkIcon,
  FileText,
  History,
  Utensils,
  X,
  Save,
  Pencil,
  Search,
  User } from
'lucide-vue-next';

const dataStore = useDataStore();
const authStore = useAuthStore();

const searchQuery = ref('');

// Modal States
const isModalOpen = ref(false);
const isHistoryModalOpen = ref(false);
const isMealModalOpen = ref(false);
const isPatientModalOpen = ref(false);
const isEditingPatient = ref(false);

const selectedPatient = ref(null);
const editingPrescription = ref(null);
const allergyInput = ref('');
const customAllergyInput = ref('');
const restrictionInput = ref('');
const customRestrictionInput = ref('');

const defaultRestrictionPresets = [
  'Low Sodium',
  'Low Fat',
  'Low Carb',
  'Low Sugar',
  'Low Protein',
  'Low Oxalate',
  'Low Purine',
  'High Fiber',
  'High Protein',
  'High Calorie',
  'No Red Meat',
  'No Pork',
  'No Organ Meats',
  'Vegetarian',
  'Vegan',
  'Halal',
  'Kosher',
  'Fluid Restriction',
  'Soft Diet / Easy Chew',
  'Renal Diet Friendly'
];

const restrictionOptions = computed(() => {
  const dynamic = (dataStore.allergenCategories || [])
    .filter(cat => cat && (cat.type === 'dietary_restriction' || cat.type === 'restriction'))
    .map(cat => cat.name);
  
  const combined = Array.from(new Set([...defaultRestrictionPresets, ...dynamic])).filter(Boolean);
  return combined.map(name => ({ label: name, value: name }));
});

const patientForm = ref({
  name: '',
  age: 0,
  gender: 'Male',
  dob: '',
  contactNumber: '',
  address: '',
  ward: '',
  room: '',
  chiefComplaint: '',
  condition: '',
  comorbidities: '',
  physician: '',
  height: undefined,
  weight: undefined,
  bloodType: '',
  allergies: '',
  admissionType: '',
  emergencyContactName: '',
  emergencyContactRel: '',
  emergencyContactNumber: '',
  status: 'Active'
});

const prescriptionForm = ref({
  dietType: '',
  dietTypes: [],
  allergies: [],
  restrictions: [],
  medicalOrders: '',
  feedingInstructions: ''
});

// Data Computation
const activePatients = computed(() => {
  const currentDoc = authStore.currentUser?.name || 'Dr. Santos';
  return dataStore.patients.filter((p) => p.status === 'Active' && p.physician === currentDoc && p.admissionType !== 'Outpatient');
});

const totalPatients = computed(() => activePatients.value.length);

const tableData = computed(() => {
  let patients = activePatients.value;

  if (searchQuery.value) {
    const query = searchQuery.value.toLowerCase();
    patients = patients.filter((p) => 
      p.name.toLowerCase().includes(query) ||
      (p.ward || p.room || '').toLowerCase().includes(query) ||
      p.condition.toLowerCase().includes(query)
    );
  }

  return patients.map((patient) => {
    const prescription = dataStore.prescriptions.find(
      (rx) => rx.patientId === patient.id && rx.status === 'Active'
    );
    return {
      patient,
      prescription
    };
  }).sort((a, b) => {
    const timeA = a.patient.updatedAt ? new Date(a.patient.updatedAt).getTime() : (a.patient.createdAt ? new Date(a.patient.createdAt).getTime() : new Date(a.patient.admissionDate).getTime());
    const timeB = b.patient.updatedAt ? new Date(b.patient.updatedAt).getTime() : (b.patient.createdAt ? new Date(b.patient.createdAt).getTime() : new Date(b.patient.admissionDate).getTime());
    return timeB - timeA;
  });
});

const prescribedCount = computed(() => tableData.value.filter((item) => item.prescription).length);
const pendingCount = computed(() => tableData.value.filter((item) => !item.prescription).length);

const patientHistory = computed(() => {
  if (!selectedPatient.value) return [];
  return dataStore.prescriptions.
  filter((p) => p.patientId === selectedPatient.value?.id).
  sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
});



// Formatting
function formatList(val) {
  if (!val) return 'None';
  if (Array.isArray(val)) return val.length > 0 ? val.join(', ') : 'None';
  return String(val);
}

function formatDateTime(dateString) {
  if (!dateString) return '—';
  const str = String(dateString).includes(' ') && !String(dateString).includes('T') ? String(dateString).replace(' ', 'T') : String(dateString);
  const date = new Date(str);
  if (isNaN(date.getTime())) return String(dateString);
  return date.toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
    hour12: true
  });
}

function formatRoom(roomString) {
  const parts = roomString.split('-');
  if (parts.length === 2) {
    return `Room ${parts[0]} • Bed ${parts[1]}`;
  }
  return `Room ${roomString}`;
}

// Diet Type Options
const dietTypeOptions = [
  'Normal Diet (Regular Diet)',
  'Light Diet',
  'Clear Liquid Diet',
  'Full Liquid Diet',
  'Pureed Diet',
  'Soft Diet (Mechanical Soft Diet)',
  'Bland Diet',
  'DM (Diabetic Mellitus) Diet',
  'Renal Diet',
  'Low Salt/Low Fat',
  'Low Purine',
  'Carbohydrate-Controlled Diet',
  'High Protein Diet',
  'High Fiber Diet'
];


// Single-select: replaces any previously selected diet
function selectDietType(diet) {
  // If already selected, deselect (allow clearing the selection)
  if (prescriptionForm.value.dietTypes[0] === diet) {
    prescriptionForm.value.dietTypes = [];
    prescriptionForm.value.dietType = '';
  } else {
    prescriptionForm.value.dietTypes = [diet];
    prescriptionForm.value.dietType = diet;
  }
}

// Keep old toggleDietType for backward compat but redirect to single-select
function toggleDietType(diet) {
  selectDietType(diet);
}

// Prescription Modal Logic
function openPrescriptionModal(patient, prescription) {
  selectedPatient.value = patient;

  if (prescription) {
    editingPrescription.value = prescription;
    // Only load the FIRST diet type (single-select enforcement)
    const existingDietTypes = prescription.dietType ?
    [prescription.dietType.split(', ').filter((d) => dietTypeOptions.includes(d))[0]].filter(Boolean) :
    [];
    prescriptionForm.value = {
      dietType: existingDietTypes[0] || prescription.dietType,
      dietTypes: existingDietTypes,
      allergies: [...prescription.allergies],
      restrictions: [...prescription.restrictions],
      medicalOrders: prescription.medicalOrders,
      feedingInstructions: prescription.feedingInstructions
    };
  } else {
    editingPrescription.value = null;
    resetForm();
    if (patient) {
      if (patient.allergies) {
        const pAllergies = patient.allergies.split(',').map(s => s.trim()).filter(Boolean);
        prescriptionForm.value.allergies = [...new Set(pAllergies)];
      }
      if (patient.dietaryRestrictions || patient.dietary_restrictions) {
        const pRestrictions = (patient.dietaryRestrictions || patient.dietary_restrictions).split(',').map(s => s.trim()).filter(Boolean);
        prescriptionForm.value.restrictions = [...new Set(pRestrictions)];
      }
    }
  }

  isModalOpen.value = true;
}

function closeModal() {
  isModalOpen.value = false;
  setTimeout(() => {
    if (!isHistoryModalOpen.value && !isMealModalOpen.value) {
      selectedPatient.value = null;
    }
    editingPrescription.value = null;
    resetForm();
  }, 200);
}

// History & Meal Plan Logic
function viewHistory(patient) {
  selectedPatient.value = patient;
  isHistoryModalOpen.value = true;
}

function closeHistoryModal() {
  isHistoryModalOpen.value = false;
  setTimeout(() => {
    if (!isModalOpen.value && !isMealModalOpen.value) {
      selectedPatient.value = null;
    }
  }, 200);
}

const patientMeals = ref([]);

async function viewMealPlan(patient) {
  selectedPatient.value = patient;
  isMealModalOpen.value = true;
  patientMeals.value = await dataStore.fetchPatientMealHistory(patient.id);
  patientMeals.value.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
}

function closeMealModal() {
  isMealModalOpen.value = false;
  setTimeout(() => {
    if (!isModalOpen.value && !isHistoryModalOpen.value) {
      selectedPatient.value = null;
    }
  }, 200);
}

// Form Arrays Handling
function addAllergy() {
  const newAllergy = allergyInput.value.trim();
  if (newAllergy && newAllergy !== 'Others' && !prescriptionForm.value.allergies.includes(newAllergy)) {
    prescriptionForm.value.allergies.push(newAllergy);
    dataStore.ensureAllergenCategory(newAllergy);
  }
  if (newAllergy !== 'Others') {
    allergyInput.value = '';
  }
}

async function addCustomAllergy() {
  const val = customAllergyInput.value.trim();
  if (val && !prescriptionForm.value.allergies.includes(val)) {
    prescriptionForm.value.allergies.push(val);
    await dataStore.ensureAllergenCategory(val);
  }
  customAllergyInput.value = '';
  allergyInput.value = '';
}

function removeAllergy(index) {
  prescriptionForm.value.allergies.splice(index, 1);
}

function addRestriction() {
  const newRestriction = restrictionInput.value.trim();
  if (newRestriction && newRestriction !== 'Others' && !prescriptionForm.value.restrictions.includes(newRestriction)) {
    const placeholderWords = ['none', 'n/a', 'na', 'nil', 'null', '-', 'none reported', 'no restrictions', 'no specific restrictions'];
    if (!placeholderWords.includes(newRestriction.toLowerCase())) {
      prescriptionForm.value.restrictions.push(newRestriction);
      dataStore.ensureDietaryRestrictionCategory(newRestriction);
    }
  }
  if (newRestriction !== 'Others') {
    restrictionInput.value = '';
  }
}

async function addCustomRestriction() {
  const val = customRestrictionInput.value.trim();
  if (val) {
    const placeholderWords = ['none', 'n/a', 'na', 'nil', 'null', '-', 'none reported', 'no restrictions', 'no specific restrictions'];
    if (!placeholderWords.includes(val.toLowerCase()) && !prescriptionForm.value.restrictions.includes(val)) {
      prescriptionForm.value.restrictions.push(val);
      await dataStore.ensureDietaryRestrictionCategory(val);
    }
  }
  customRestrictionInput.value = '';
  restrictionInput.value = '';
}

function removeRestriction(index) {
  prescriptionForm.value.restrictions.splice(index, 1);
}

// Submission
async function handleSubmit() {
  if (!selectedPatient.value) return;

  const selectedDietType = (prescriptionForm.value.dietTypes.join(', ') || prescriptionForm.value.dietType || '').trim();
  if (!selectedDietType) {
    alert('Please select a primary diet prescription before saving.');
    return;
  }

  // Add any pending custom allergy that the user typed but didn't press Add for
  if (customAllergyInput.value && customAllergyInput.value.trim() !== '') {
    await addCustomAllergy();
  }

  // Add any pending custom restriction that the user typed but didn't press Add for
  if (customRestrictionInput.value && customRestrictionInput.value.trim() !== '') {
    await addCustomRestriction();
  }

  // Add any pending restriction input that the user selected but didn't trigger change for
  if (restrictionInput.value && restrictionInput.value.trim() !== '' && restrictionInput.value !== 'Others') {
    addRestriction();
  }

  const placeholderWords = ['none', 'n/a', 'na', 'nil', 'null', '-', 'none reported', 'no restrictions', 'no specific restrictions', 'no allergies', 'no known allergies', 'nka', 'nkda'];
  const sanitizedAllergies = prescriptionForm.value.allergies.filter(a => a && !placeholderWords.includes(a.trim().toLowerCase()));
  const sanitizedRestrictions = prescriptionForm.value.restrictions.filter(r => r && !placeholderWords.includes(r.trim().toLowerCase()));

  // Ensure all allergens are registered in AllergenCategory for ingredient mappings
  for (const a of sanitizedAllergies) {
    dataStore.ensureAllergenCategory(a).catch(() => {});
  }
  for (const r of sanitizedRestrictions) {
    dataStore.ensureDietaryRestrictionCategory(r).catch(() => {});
  }

  const prescription = {
    id: editingPrescription.value?.id || `RX${String(dataStore.prescriptions.length + 1).padStart(3, '0')}`,
    patientId: selectedPatient.value.id,
    patientName: selectedPatient.value.name,
    doctorId: authStore.currentUser?.id || 'DOC001',
    doctorName: authStore.currentUser?.name || 'Dr. Santos',
    dietType: prescriptionForm.value.dietTypes.join(', ') || prescriptionForm.value.dietType,
    allergies: sanitizedAllergies,
    restrictions: sanitizedRestrictions,
    medicalOrders: prescriptionForm.value.medicalOrders,
    feedingInstructions: prescriptionForm.value.feedingInstructions,
    createdAt: editingPrescription.value?.createdAt || new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    status: 'Active'
  };

  await dataStore.addPrescription(prescription);

  closeModal();
}

// Patient Details & Editing Modal Logic
function openPatientDetailsModal(patient) {
  selectedPatient.value = patient;
  patientForm.value = {
    name: patient.name || '',
    age: patient.age || 0,
    gender: patient.gender || 'Male',
    dob: patient.dob || '',
    contactNumber: patient.contactNumber || '',
    address: patient.address || '',
    ward: patient.ward || '',
    room: patient.room || '',
    chiefComplaint: patient.chiefComplaint || '',
    condition: patient.condition || '',
    comorbidities: patient.comorbidities || '',
    physician: patient.physician || '',
    height: patient.height,
    weight: patient.weight,
    bloodType: patient.bloodType || '',
    allergies: patient.allergies || '',
    admissionType: patient.admissionType || '',
    emergencyContactName: patient.emergencyContactName || '',
    emergencyContactRel: patient.emergencyContactRel || '',
    emergencyContactNumber: patient.emergencyContactNumber || '',
    status: patient.status || 'Active'
  };
  isEditingPatient.value = false;
  isPatientModalOpen.value = true;
}

function closePatientModal() {
  isPatientModalOpen.value = false;
  setTimeout(() => {
    selectedPatient.value = null;
    isEditingPatient.value = false;
  }, 200);
}

async function savePatientDetails() {
  if (!selectedPatient.value) return;
  const { ward, room, admissionType, status, ...clinicalUpdates } = patientForm.value;
  try {
    await dataStore.updatePatient(selectedPatient.value.id, clinicalUpdates);
    isEditingPatient.value = false;
    closePatientModal();
  } catch (e) {
    alert(e.response?.data?.message || 'Failed to save patient details.');
  }
}

function resetForm() {
  prescriptionForm.value = {
    dietType: '',
    dietTypes: [],
    allergies: [],
    restrictions: [],
    medicalOrders: '',
    feedingInstructions: ''
  };
  allergyInput.value = '';
  customAllergyInput.value = '';
  restrictionInput.value = '';
  customRestrictionInput.value = '';
}

function toTitleCase(str) {
  if (!str) return '';
  return str.split(' ').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');
}

onMounted(async () => {
  if (dataStore.fetchAllergenCategories) {
    await dataStore.fetchAllergenCategories();
  }
  if (dataStore.fetchIngredientMappings) {
    await dataStore.fetchIngredientMappings();
  }
});
</script>

<style scoped>
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.2s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}
</style>
