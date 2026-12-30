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
      <div class="bg-blue-50/35 rounded-xl p-5 border border-blue-200/70 shadow-sm flex items-center space-x-4">
        <div class="w-10 h-10 rounded-lg bg-white/90 border border-blue-100 flex items-center justify-center">
          <Users :size="20" class="text-blue-600" />
        </div>
        <div>
          <h3 class="text-2xl font-bold text-blue-700 leading-none mb-1">{{ totalPatients }}</h3>
          <p class="text-xs font-semibold text-gray-600 uppercase tracking-wide">Total Patients</p>
        </div>
      </div>

      <div class="bg-emerald-50/35 rounded-xl p-5 border border-emerald-200/70 shadow-sm flex items-center space-x-4">
        <div class="w-10 h-10 rounded-lg bg-white/90 border border-emerald-100 flex items-center justify-center">
          <CheckCircle :size="20" class="text-emerald-600" />
        </div>
        <div>
          <h3 class="text-2xl font-bold text-emerald-700 leading-none mb-1">{{ prescribedCount }}</h3>
          <p class="text-xs font-semibold text-emerald-700 uppercase tracking-wide">With Prescriptions</p>
        </div>
      </div>

      <div class="bg-amber-50/40 rounded-xl p-5 border border-amber-200/70 shadow-sm flex items-center space-x-4">
        <div class="w-10 h-10 rounded-lg bg-white/90 border border-amber-100 flex items-center justify-center">
          <AlertCircle :size="20" class="text-amber-600" />
        </div>
        <div>
          <h3 class="text-2xl font-bold text-amber-700 leading-none mb-1">{{ pendingCount }}</h3>
          <p class="text-xs font-semibold text-amber-700 uppercase tracking-wide">Pending Prescription</p>
        </div>
      </div>
    </div>

    <!-- Search Bar & Compact Filters -->
    <div class="bg-white rounded-xl border border-gray-200 shadow-sm p-4 space-y-3">
      <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div class="flex flex-wrap sm:flex-nowrap items-center gap-2.5 flex-1">
          <div class="relative flex-1 min-w-[200px] md:max-w-md">
            <div class="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-gray-400">
              <Search :size="18" />
            </div>
            <input v-model="searchQuery" @input="searchQuery = toTitleCase($event.target.value)" type="text"
              placeholder="Search patients by name, ward, or condition..."
              class="w-full pl-10 pr-4 py-2.5 border border-gray-200 rounded-xl focus:border-blue-500 outline-none text-sm bg-white transition-all"
            />
          </div>

          <DoctorFilterPopover
            v-model="appliedFilters"
            :fields="filterFields"
            align="left"
            button-size="md"
          />
        </div>

        <span class="text-xs font-medium text-gray-500 whitespace-nowrap">
          Showing <strong class="text-gray-800">{{ tableData.length }}</strong> of <strong class="text-gray-800">{{ totalPatients }}</strong> {{ totalPatients === 1 ? 'patient' : 'patients' }}
        </span>
      </div>

      <!-- Compact Removable Active Filter Chips (Hidden when no filters are active) -->
      <div v-if="activeFilterChips.length > 0" class="flex flex-wrap items-center gap-2 pt-2 border-t border-gray-100">
        <span class="text-[11px] font-semibold text-gray-400 uppercase tracking-wide mr-0.5">Active:</span>
        <span
          v-for="chip in activeFilterChips"
          :key="chip.key"
          class="inline-flex items-center gap-1.5 pl-2.5 pr-1.5 py-1 rounded-full text-xs font-medium bg-blue-50 text-blue-700 border border-blue-200 max-w-full"
        >
          <span class="text-blue-500 font-semibold shrink-0">{{ chip.label }}:</span>
          <span class="truncate max-w-[220px] font-semibold" :title="chip.value">{{ chip.value }}</span>
          <button
            type="button"
            @click="removeFilter(chip.key)"
            class="p-0.5 rounded-full text-blue-500 hover:text-blue-800 hover:bg-blue-100 transition-colors cursor-pointer shrink-0"
            :aria-label="`Remove ${chip.label} filter`"
            :title="`Remove ${chip.label} filter`"
          >
            <X :size="12" />
          </button>
        </span>
        <button
          type="button"
          @click="resetAllFilters"
          class="text-xs font-semibold text-blue-600 hover:text-blue-800 hover:underline px-1.5 py-0.5 cursor-pointer"
        >
          Reset All
        </button>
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
              v-for="item in paginatedTableData" 
              :key="item.patient.id"
              class="hover:bg-gray-50 transition-colors"
            >
              <td class="px-6 py-4 align-top">
                <button 
                  @click="openPatientDetailsModal(item.patient)"
                  class="font-semibold text-gray-900 hover:text-blue-700 hover:underline text-left focus:outline-none transition-colors"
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

              <td class="px-6 py-4 align-top text-left">
                <span class="text-xs font-semibold text-gray-800 leading-snug block text-left">
                  {{ item.patient.ward || item.patient.room || 'N/A' }}
                </span>
              </td>

              <td class="px-6 py-4 align-top text-sm text-gray-700">
                {{ item.patient.condition }}
              </td>

              <td class="px-6 py-4 align-top">
                <div v-if="item.prescription">
                  <span class="inline-flex items-center text-xs font-semibold text-gray-800">
                    <span class="w-2 h-2 rounded-full bg-emerald-500 mr-1.5 shrink-0"></span>
                    {{ item.prescription.dietType }}
                  </span>
                  <p class="text-[11px] text-gray-500 mt-1 max-w-[200px] truncate" :title="item.prescription.medicalOrders">
                    {{ item.prescription.medicalOrders }}
                  </p>
                </div>
                <div v-else>
                  <span class="inline-flex items-center text-xs font-medium text-amber-700">
                    <span class="w-2 h-2 rounded-full bg-amber-500 mr-1.5 shrink-0"></span>
                    Not Prescribed
                  </span>
                </div>
              </td>

              <td class="px-6 py-4 align-top text-sm text-gray-700">
                {{ getDisplayAllergies(item.patient, item.prescription) }}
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
                <p class="font-medium text-gray-600">
                  {{ hasActiveSearchOrFilters ? 'No matching patients found. Try adjusting your search or selected filters.' : 'No active patients found.' }}
                </p>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
      <TablePagination
        :current-page="currentPage"
        :per-page="perPage"
        :total-records="tableData.length"
        :total-pages="totalPages"
        :page-size-options="[5, 10, 15, 25, 50]"
        accent="blue"
        select-id="doctor-patient-prescriptions-per-page"
        @update:current-page="currentPage = $event"
        @update:per-page="handlePerPageChange"
      />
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
            <button type="button" @click="closeModal" :disabled="isSavingPrescription" class="text-gray-400 hover:text-gray-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed">
              <X :size="24" />
            </button>
          </div>
          
          <div class="p-6 overflow-y-auto">
            <!-- Patient Medical Summary -->
            <div class="mb-5 p-3.5 bg-blue-50/50 rounded-xl border border-blue-100 text-xs">
              <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <span class="block text-[10px] font-bold text-amber-700 uppercase">Chief Complaint *</span>
                  <p class="font-bold text-amber-950 mt-0.5">
                    {{ selectedPatient?.chiefComplaint || 'None Reported' }}
                    <span v-if="selectedPatient?.chiefComplaintDetails" class="font-normal text-amber-800"> — {{ selectedPatient.chiefComplaintDetails }}</span>
                  </p>
                </div>
                <div>
                  <span class="block text-[10px] font-bold text-blue-700 uppercase">Primary Admitting Diagnosis *</span>
                  <p class="font-bold text-blue-950 mt-0.5">{{ selectedPatient?.condition || 'None Specified' }}</p>
                </div>
                <div>
                  <span class="block text-[10px] font-bold text-gray-500 uppercase">Additional Diagnosis</span>
                  <p class="font-bold text-gray-800 mt-0.5">{{ selectedPatient?.comorbidities || 'None' }}</p>
                </div>
                <div>
                  <span class="block text-[10px] font-bold text-gray-500 uppercase">Symptoms</span>
                  <p class="font-bold text-gray-800 mt-0.5">{{ selectedPatient?.symptoms || 'None Reported' }}</p>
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

              <!-- Medical Orders (Smart Categorized Multi-Select) -->
              <MedicalOrdersSelect
                v-model="prescriptionForm.medicalOrderItems"
                :templates="dataStore.medicalOrderTemplates"
                :categories="dataStore.medicalOrderCategories"
                :disabled="isSavingPrescription"
                :validation-state="medicalOrdersValidation"
                :on-submit-template="dataStore.submitMedicalOrderTemplate"
                @clear-error="clearMedicalOrderErrors"
              />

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
                  :disabled="isSavingPrescription"
                  class="px-5 py-2 bg-gray-100 text-gray-700 rounded-lg font-semibold hover:bg-gray-200 disabled:opacity-50 disabled:cursor-not-allowed transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  :disabled="isSavingPrescription"
                  class="px-5 py-2 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 disabled:opacity-60 disabled:cursor-not-allowed transition-colors flex items-center space-x-2 shadow-sm cursor-pointer"
                >
                  <Loader2 v-if="isSavingPrescription" :size="18" class="animate-spin" />
                  <Save v-else :size="18" />
                  <span>{{ isSavingPrescription ? 'Saving...' : (editingPrescription ? 'Update Prescription' : 'Save Prescription') }}</span>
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
            <button
              type="button"
              @click="closePatientModal"
              :disabled="isSavingPatient"
              class="text-gray-400 hover:text-gray-600 transition-colors p-2 rounded-full hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <X :size="24" />
            </button>
          </div>

          <!-- Body -->
          <div class="px-6 md:px-8 py-6 overflow-y-auto flex-1 bg-gray-50/30 space-y-6">
            <!-- Edit Mode -->
            <form v-if="isEditingPatient" @submit.prevent="savePatientDetails" novalidate class="space-y-6">
              <!-- Section: Personal Details -->
              <div>
                <h3 class="text-xs font-bold text-gray-800 uppercase tracking-wider mb-3 flex items-center">
                  <span class="w-2 h-2 rounded-full bg-blue-500 mr-2"></span>
                  Personal Details
                </h3>
                <div class="grid grid-cols-1 sm:grid-cols-3 gap-4 bg-white p-5 rounded-xl border border-gray-150 shadow-sm">
                  <div>
                    <label class="block text-xs font-bold text-gray-500 uppercase mb-1">
                      First Name <span class="text-red-500">*</span>
                    </label>
                    <input
                      v-model="patientForm.firstName"
                      @input="clearNameError('firstName')"
                      type="text"
                      maxlength="100"
                      placeholder="Enter first name"
                      class="w-full px-3 py-2 border rounded-lg focus:border-blue-500 outline-none text-sm transition-all"
                      :class="patientFormErrors.firstName ? 'border-red-400 bg-red-50/30 focus:border-red-500' : 'border-gray-200'"
                    />
                    <p v-if="patientFormErrors.firstName" class="text-[11px] font-medium text-red-600 mt-1">
                      {{ patientFormErrors.firstName }}
                    </p>
                  </div>
                  <div>
                    <label class="block text-xs font-bold text-gray-500 uppercase mb-1">
                      Middle Name / Initial <span class="text-[10px] font-normal normal-case text-gray-400">(Optional)</span>
                    </label>
                    <input
                      v-model="patientForm.middleName"
                      type="text"
                      maxlength="100"
                      placeholder="Optional"
                      class="w-full px-3 py-2 border border-gray-200 rounded-lg focus:border-blue-500 outline-none text-sm transition-all"
                    />
                  </div>
                  <div>
                    <label class="block text-xs font-bold text-gray-500 uppercase mb-1">
                      Last Name <span class="text-red-500">*</span>
                    </label>
                    <input
                      v-model="patientForm.lastName"
                      @input="clearNameError('lastName')"
                      type="text"
                      maxlength="100"
                      placeholder="Enter last name"
                      class="w-full px-3 py-2 border rounded-lg focus:border-blue-500 outline-none text-sm transition-all"
                      :class="patientFormErrors.lastName ? 'border-red-400 bg-red-50/30 focus:border-red-500' : 'border-gray-200'"
                    />
                    <p v-if="patientFormErrors.lastName" class="text-[11px] font-medium text-red-600 mt-1">
                      {{ patientFormErrors.lastName }}
                    </p>
                  </div>
                  <div>
                    <label class="block text-xs font-bold text-gray-500 uppercase mb-1">Date of Birth</label>
                    <input
                      ref="patientDobInputRef"
                      v-model="patientForm.dob"
                      type="date"
                      :min="minDobDate"
                      :max="maxDobDate"
                      @input="validateDoctorPatientField('dob')"
                      @change="validateDoctorPatientField('dob')"
                      @blur="validateDoctorPatientField('dob')"
                      class="w-full px-3 py-2 border rounded-lg focus:border-blue-500 outline-none text-sm transition-all"
                      :class="patientFormErrors.dob ? 'border-red-400 bg-red-50/30 focus:border-red-500' : 'border-gray-200'"
                    />
                    <p v-if="patientFormErrors.dob" class="text-[11px] font-medium text-red-600 mt-1">
                      {{ patientFormErrors.dob }}
                    </p>
                  </div>
                  <div>
                    <label class="block text-xs font-bold text-gray-500 uppercase mb-1">Age</label>
                    <input
                      ref="patientAgeInputRef"
                      v-model.number="patientForm.age"
                      type="number"
                      min="0"
                      max="130"
                      step="1"
                      required
                      @input="validateDoctorPatientField('age')"
                      @blur="validateDoctorPatientField('age')"
                      class="w-full px-3 py-2 border rounded-lg focus:border-blue-500 outline-none text-sm transition-all"
                      :class="patientFormErrors.age ? 'border-red-400 bg-red-50/30 focus:border-red-500' : 'border-gray-200'"
                    />
                    <p v-if="patientFormErrors.age" class="text-[11px] font-medium text-red-600 mt-1">
                      {{ patientFormErrors.age }}
                    </p>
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
                  <div class="sm:col-span-2 space-y-2">
                    <MedicalTermSelect
                      v-model="patientForm.chiefComplaint"
                      :options="dataStore.medicalTerms.chief_complaints"
                      term-type="chief_complaint"
                      label="Chief Complaint"
                      placeholder="Select chief complaint"
                      accent="blue"
                      :required="true"
                      :error="patientFormErrors.chiefComplaint"
                    />
                    <div>
                      <label class="block text-[11px] font-medium text-gray-500 mb-1">
                        Additional Complaint Details <span class="text-red-500">*</span> <span class="text-gray-400">(e.g. duration, location)</span>
                      </label>
                      <input
                        v-model="patientForm.chiefComplaintDetails"
                        type="text"
                        required
                        maxlength="500"
                        @input="validateDoctorPatientField('chiefComplaintDetails')"
                        @blur="validateDoctorPatientField('chiefComplaintDetails')"
                        placeholder="e.g. 3 days duration, right lower quadrant"
                        class="w-full px-3 py-2 border rounded-lg focus:border-blue-500 outline-none text-xs transition-all"
                        :class="patientFormErrors.chiefComplaintDetails ? 'border-red-400 bg-red-50/30 focus:border-red-500' : 'border-gray-200'"
                      />
                      <p v-if="patientFormErrors.chiefComplaintDetails" class="text-[11px] font-medium text-red-600 mt-1">
                        {{ patientFormErrors.chiefComplaintDetails }}
                      </p>
                    </div>
                  </div>
                  <div class="sm:col-span-2">
                    <MedicalTermSelect
                      v-model="patientForm.condition"
                      :options="dataStore.medicalTerms.diagnoses"
                      term-type="diagnosis"
                      label="Primary Admitting Diagnosis"
                      placeholder="Select primary admitting diagnosis"
                      accent="blue"
                      :required="true"
                      :error="patientFormErrors.condition"
                    />
                  </div>
                  <div class="sm:col-span-2">
                    <MedicalTermSelect
                      v-model="patientForm.comorbidities"
                      :options="dataStore.medicalTerms.diagnoses"
                      term-type="diagnosis"
                      label="Additional Diagnosis (Co-morbidities)"
                      placeholder="Select additional diagnosis"
                      accent="blue"
                      :multiple="true"
                      :required="true"
                      :error="patientFormErrors.comorbidities"
                      none-label="None"
                    />
                  </div>
                  <div class="sm:col-span-2">
                    <MedicalTermSelect
                      v-model="patientForm.symptoms"
                      :options="dataStore.medicalTerms.symptoms"
                      term-type="symptom"
                      label="Symptoms"
                      placeholder="Select symptoms"
                      accent="blue"
                      :multiple="true"
                      :required="true"
                      :error="patientFormErrors.symptoms"
                      none-label="None Reported"
                    />
                  </div>
                  <div class="grid grid-cols-2 gap-3">
                    <div>
                      <label class="block text-xs font-bold text-gray-500 uppercase mb-1">Height (cm) <span class="text-red-500">*</span></label>
                      <input
                        ref="patientHeightInputRef"
                        v-model.number="patientForm.height"
                        type="number"
                        required
                        min="30"
                        max="250"
                        step="0.1"
                        @input="validateDoctorPatientField('height')"
                        @blur="validateDoctorPatientField('height')"
                        class="w-full px-3 py-2 border rounded-lg focus:border-blue-500 outline-none text-sm transition-all"
                        :class="patientFormErrors.height ? 'border-red-400 bg-red-50/30 focus:border-red-500' : 'border-gray-200'"
                      />
                      <p v-if="patientFormErrors.height" class="text-[11px] font-medium text-red-600 mt-1">
                        {{ patientFormErrors.height }}
                      </p>
                    </div>
                    <div>
                      <label class="block text-xs font-bold text-gray-500 uppercase mb-1">Weight (kg) <span class="text-red-500">*</span></label>
                      <input
                        ref="patientWeightInputRef"
                        v-model.number="patientForm.weight"
                        type="number"
                        required
                        min="0.5"
                        max="350"
                        step="0.1"
                        @input="validateDoctorPatientField('weight')"
                        @blur="validateDoctorPatientField('weight')"
                        class="w-full px-3 py-2 border rounded-lg focus:border-blue-500 outline-none text-sm transition-all"
                        :class="patientFormErrors.weight ? 'border-red-400 bg-red-50/30 focus:border-red-500' : 'border-gray-200'"
                      />
                      <p v-if="patientFormErrors.weight" class="text-[11px] font-medium text-red-600 mt-1">
                        {{ patientFormErrors.weight }}
                      </p>
                    </div>
                  </div>
                  <div class="grid grid-cols-2 gap-3">
                    <div>
                      <label class="block text-xs font-bold text-gray-500 uppercase mb-1">Blood Type <span class="text-red-500">*</span></label>
                      <select
                        v-model="patientForm.bloodType"
                        required
                        @change="validateDoctorPatientField('bloodType')"
                        class="w-full px-3 py-2 border rounded-lg focus:border-blue-500 outline-none text-sm bg-white transition-all"
                        :class="patientFormErrors.bloodType ? 'border-red-400 bg-red-50/30 focus:border-red-500' : 'border-gray-200'"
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
                      <p v-if="patientFormErrors.bloodType" class="text-[11px] font-medium text-red-600 mt-1">
                        {{ patientFormErrors.bloodType }}
                      </p>
                    </div>
                    <div>
                      <label class="block text-xs font-bold text-gray-500 uppercase mb-1">Known Allergies <span class="text-red-500">*</span></label>
                      <input
                        v-model="patientForm.allergies"
                        @input="patientForm.allergies = $event.target.value.charAt(0).toUpperCase() + $event.target.value.slice(1); validateDoctorPatientField('allergies')"
                        @blur="validateDoctorPatientField('allergies')"
                        type="text"
                        required
                        placeholder="e.g. Peanuts, Seafood, or None"
                        class="w-full px-3 py-2 border rounded-lg focus:border-blue-500 outline-none text-sm transition-all"
                        :class="patientFormErrors.allergies ? 'border-red-400 bg-red-50/30 focus:border-red-500' : 'border-gray-200'"
                      />
                      <p v-if="patientFormErrors.allergies" class="text-[11px] font-medium text-red-600 mt-1">
                        {{ patientFormErrors.allergies }}
                      </p>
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
                  @click="cancelPatientEdit"
                  :disabled="isSavingPatient"
                  class="px-6 py-2.5 bg-gray-100 hover:bg-gray-200 text-gray-700 text-sm font-bold rounded-xl transition-colors disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  :disabled="isSavingPatient"
                  class="px-6 py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-sm font-bold rounded-xl transition-colors flex items-center space-x-2 shadow-sm disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer"
                >
                  <Loader2 v-if="isSavingPatient" :size="16" class="animate-spin" />
                  <Save v-else :size="16" />
                  <span>{{ isSavingPatient ? 'Saving...' : 'Save Changes' }}</span>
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
                    <span class="block text-[10px] font-bold text-gray-500 uppercase tracking-wide">Chief Complaint <span class="text-red-500">*</span></span>
                    <div class="font-bold text-amber-900 bg-amber-50/70 p-3 rounded-xl border border-amber-200 mt-1">
                      {{ selectedPatient?.chiefComplaint || 'None Reported' }}
                      <p v-if="selectedPatient?.chiefComplaintDetails" class="text-xs font-normal text-amber-800 mt-1">
                        Details: {{ selectedPatient.chiefComplaintDetails }}
                      </p>
                    </div>
                  </div>
                  <div class="sm:col-span-2">
                    <span class="block text-[10px] font-bold text-gray-500 uppercase tracking-wide">Primary Admitting Diagnosis <span class="text-red-500">*</span></span>
                    <div class="font-bold text-blue-700 bg-blue-50/70 p-3 rounded-xl border border-blue-200 mt-1">
                      {{ selectedPatient?.condition || 'None Specified' }}
                    </div>
                  </div>
                  <div class="sm:col-span-2">
                    <span class="block text-[10px] font-bold text-gray-500 uppercase tracking-wide">Additional Diagnosis (Co-morbidities)</span>
                    <div class="font-bold text-gray-800 bg-gray-50 p-3 rounded-xl border border-gray-200 mt-1">
                      {{ selectedPatient?.comorbidities || 'None' }}
                    </div>
                  </div>
                  <div class="sm:col-span-2">
                    <span class="block text-[10px] font-bold text-gray-500 uppercase tracking-wide">Symptoms</span>
                    <div class="font-bold text-gray-800 bg-gray-50 p-3 rounded-xl border border-gray-200 mt-1">
                      {{ selectedPatient?.symptoms || 'None Reported' }}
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
                      <p class="font-bold text-gray-850 mt-0.5">{{ getDisplayAllergies(selectedPatient) }}</p>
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
                  @click="startEditingPatient"
                  class="px-6 py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-sm font-bold rounded-xl transition-colors flex items-center space-x-2 shadow-sm cursor-pointer"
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
                    <ul
                      v-if="rx.medicalOrderItems && rx.medicalOrderItems.length > 0"
                      class="mt-1 bg-gray-50 p-2.5 rounded-lg border border-gray-100 space-y-1 text-gray-700"
                    >
                      <li
                        v-for="(order, oIdx) in rx.medicalOrderItems"
                        :key="`${rx.id}-order-${oIdx}`"
                        class="flex items-start gap-1.5 text-xs leading-relaxed"
                      >
                        <span class="w-1.5 h-1.5 rounded-full bg-blue-500 mt-1.5 shrink-0"></span>
                        <span>
                          <strong class="font-semibold text-gray-800">{{ order.name }}</strong>
                          <span v-if="order.details" class="text-gray-600"> — {{ order.details }}</span>
                        </span>
                      </li>
                    </ul>
                    <p v-else class="text-gray-600 mt-0.5 bg-gray-50 p-2 rounded-lg border border-gray-100">{{ rx.medicalOrders }}</p>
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

    <!-- System-Wide Unified Toast Notification -->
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

import { ref, computed, onMounted, watch } from 'vue';
import MedicalTermSelect from '@/components/common/MedicalTermSelect.vue';
import DoctorFilterPopover from '@/components/doctor/DoctorFilterPopover.vue';
import MedicalOrdersSelect from '@/components/doctor/MedicalOrdersSelect.vue';
import ToastNotification from '@/components/common/ToastNotification.vue';
import TablePagination from '@/components/common/TablePagination.vue';
import { useDialog } from '@/composables/useDialog';
import {
  isPresentValue,
  getTodayDateString,
  getMinDobDateString,
  validateDob,
  calculateAgeFromDob,
  validateAge,
  validateHeight,
  validateWeight,
  mapLaravelErrors
} from '@/utils/validationHelpers';

const dialog = useDialog();
import {
  formatMedicalOrdersSummary,
  hydrateMedicalOrderItems,
  validateMedicalOrderItems,
  cleanMedicalOrderText
} from '@/utils/medicalOrdersHelper';
import {
  buildDoctorFilterOptionLists,
  matchesDoctorPatientFilters,
  normalizeFilterText,
  NOT_PRESCRIBED_OPTION
} from '@/utils/doctorPatientFilters';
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
  Loader2,
  Pencil,
  Search,
  User,
  Bed,
  Activity,
  ShieldAlert } from
'lucide-vue-next';

const dataStore = useDataStore();
const authStore = useAuthStore();

const searchQuery = ref('');
const appliedFilters = ref({
  dietType: '',
  diagnosis: '',
  roomBed: '',
  allergy: ''
});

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

// Modal States
const isModalOpen = ref(false);
const isHistoryModalOpen = ref(false);
const isMealModalOpen = ref(false);
const isPatientModalOpen = ref(false);
const isEditingPatient = ref(false);
const isSavingPatient = ref(false);
const isSavingPrescription = ref(false);
const patientDobInputRef = ref(null);
const patientAgeInputRef = ref(null);
const patientHeightInputRef = ref(null);
const patientWeightInputRef = ref(null);
const minDobDate = computed(() => getMinDobDateString());
const maxDobDate = computed(() => getTodayDateString());
const emptyPatientFormErrors = () => ({
  firstName: '',
  lastName: '',
  dob: '',
  age: '',
  chiefComplaint: '',
  chiefComplaintDetails: '',
  condition: '',
  comorbidities: '',
  symptoms: '',
  height: '',
  weight: '',
  bloodType: '',
  allergies: ''
});
const patientFormErrors = ref(emptyPatientFormErrors());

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
  firstName: '',
  middleName: '',
  lastName: '',
  age: 0,
  gender: 'Male',
  dob: '',
  contactNumber: '',
  address: '',
  ward: '',
  room: '',
  chiefComplaint: '',
  chiefComplaintDetails: '',
  condition: '',
  comorbidities: '',
  symptoms: '',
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
  medicalOrderItems: [],
  feedingInstructions: ''
});

const medicalOrdersValidation = ref({
  generalError: '',
  itemErrors: {}
});

function clearMedicalOrderErrors(itemIndex = null) {
  if (itemIndex !== null && itemIndex !== undefined && medicalOrdersValidation.value.itemErrors?.[itemIndex]) {
    const nextItemErrors = { ...medicalOrdersValidation.value.itemErrors };
    delete nextItemErrors[itemIndex];
    medicalOrdersValidation.value = {
      generalError: '',
      itemErrors: nextItemErrors
    };
  } else {
    medicalOrdersValidation.value = { generalError: '', itemErrors: {} };
  }
}

// Data Computation (strictly scoped to authorized active inpatients assigned to current doctor)
const activePatients = computed(() => {
  const currentDoc = normalizeFilterText(authStore.currentUser?.name || 'Dr. Santos');
  return dataStore.patients.filter(
    (p) =>
      p.status === 'Active' &&
      normalizeFilterText(p.physician) === currentDoc &&
      p.admissionType !== 'Outpatient'
  );
});

// Unfiltered authorized patient dataset with active prescriptions — powers summary cards and filter options
const allDoctorRows = computed(() => {
  return activePatients.value
    .map((patient) => {
      const prescription = dataStore.prescriptions.find(
        (rx) => rx.patientId === patient.id && rx.status === 'Active'
      );
      return {
        patient,
        prescription
      };
    })
    .sort((a, b) => {
      const timeA = a.patient.updatedAt
        ? new Date(a.patient.updatedAt).getTime()
        : (a.patient.createdAt ? new Date(a.patient.createdAt).getTime() : new Date(a.patient.admissionDate).getTime());
      const timeB = b.patient.updatedAt
        ? new Date(b.patient.updatedAt).getTime()
        : (b.patient.createdAt ? new Date(b.patient.createdAt).getTime() : new Date(b.patient.admissionDate).getTime());
      return timeB - timeA;
    });
});

// Summary Card Statistics — ALWAYS derived from unfiltered authorized dataset
const totalPatients = computed(() => allDoctorRows.value.length);
const prescribedCount = computed(() => allDoctorRows.value.filter((item) => item.prescription).length);
const pendingCount = computed(() => allDoctorRows.value.filter((item) => !item.prescription).length);

// Dynamic database-driven filter dropdown options
const filterOptions = computed(() =>
  buildDoctorFilterOptionLists({
    backendOptions: dataStore.doctorFilterOptions,
    rows: allDoctorRows.value,
    masterDiagnoses: dataStore.medicalTerms?.diagnoses || [],
    wards: dataStore.wards || [],
    allergenCategories: dataStore.allergenCategories || []
  })
);

// Exactly four searchable dropdown fields for Patient & Prescriptions
const filterFields = computed(() => [
  {
    key: 'dietType',
    label: 'Current Diet Prescription',
    defaultLabel: 'All Diet Prescriptions',
    searchPlaceholder: 'Search diet prescriptions...',
    icon: Utensils,
    pinnedOptions: [NOT_PRESCRIBED_OPTION],
    options: filterOptions.value.dietTypes,
    sortOptions: false
  },
  {
    key: 'diagnosis',
    label: 'Diagnosis',
    defaultLabel: 'All Diagnoses',
    searchPlaceholder: 'Search diagnoses...',
    icon: Activity,
    options: filterOptions.value.diagnoses
  },
  {
    key: 'roomBed',
    label: 'Room & Bed',
    defaultLabel: 'All Rooms & Beds',
    searchPlaceholder: 'Search rooms & beds...',
    icon: Bed,
    options: filterOptions.value.roomsAndBeds
  },
  {
    key: 'allergy',
    label: 'Allergies',
    defaultLabel: 'All Allergies',
    searchPlaceholder: 'Search allergies...',
    icon: ShieldAlert,
    pinnedSectionLabel: 'Allergy Status',
    optionsSectionLabel: 'Specific Allergies',
    pinnedOptions: filterOptions.value.allergyStatuses,
    options: filterOptions.value.allergies
  }
]);

const activeFilterChips = computed(() => {
  const chips = [];
  for (const field of filterFields.value) {
    const val = String(appliedFilters.value[field.key] || '').trim();
    if (val) {
      chips.push({ key: field.key, label: field.label, value: val });
    }
  }
  return chips;
});

const hasActiveSearchOrFilters = computed(() => {
  return Boolean(searchQuery.value.trim()) || activeFilterChips.value.length > 0;
});

function removeFilter(key) {
  appliedFilters.value = {
    ...appliedFilters.value,
    [key]: ''
  };
}

function resetAllFilters() {
  appliedFilters.value = {
    dietType: '',
    diagnosis: '',
    roomBed: '',
    allergy: ''
  };
}

// Combined search + multi-filter table dataset (AND logic across filter categories)
const tableData = computed(() => {
  return allDoctorRows.value.filter((item) =>
    matchesDoctorPatientFilters(item, appliedFilters.value, searchQuery.value, {
      includeAllergyFilter: true
    })
  );
});

const currentPage = ref(1);
const perPage = ref(10);
const totalPages = computed(() => Math.max(1, Math.ceil(tableData.value.length / perPage.value)));
const paginatedTableData = computed(() => {
  const start = (currentPage.value - 1) * perPage.value;
  return tableData.value.slice(start, start + perPage.value);
});

function handlePerPageChange(nextSize) {
  perPage.value = nextSize;
  currentPage.value = 1;
}

watch([searchQuery, appliedFilters], () => {
  currentPage.value = 1;
}, { deep: true });

watch(totalPages, (nextTotal) => {
  if (currentPage.value > nextTotal) currentPage.value = nextTotal;
});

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

function getDisplayAllergies(patient, prescription = null) {
  if (!patient) return 'None';
  const placeholders = ['none', 'n/a', 'na', 'nil', 'null', '-', 'none reported', 'no allergies', 'no known allergies', 'nka', 'nkda'];
  const activeRx = prescription || dataStore.prescriptions.find(
    (rx) => rx.patientId === patient.id && rx.status === 'Active'
  );
  const rxList = Array.isArray(activeRx?.allergies)
    ? activeRx.allergies.map(s => String(s).trim()).filter(s => s && !placeholders.includes(s.toLowerCase()))
    : [];
  if (rxList.length > 0) return rxList.join(', ');

  const profileList = String(patient.allergies || '')
    .split(',')
    .map(s => s.trim())
    .filter(s => s && !placeholders.includes(s.toLowerCase()));
  return profileList.length > 0 ? profileList.join(', ') : 'None';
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
  'High Fiber Diet',
  'NPO (Nothing by Mouth)'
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
async function openPrescriptionModal(patient, prescription) {
  selectedPatient.value = patient;
  medicalOrdersValidation.value = { generalError: '', itemErrors: {} };

  if (!dataStore.medicalOrderTemplates || dataStore.medicalOrderTemplates.length === 0) {
    await dataStore.fetchMedicalOrderTemplates?.();
  }

  if (prescription) {
    editingPrescription.value = prescription;
    // Only load the FIRST diet type (single-select enforcement)
    const existingDietTypes = prescription.dietType ?
    [prescription.dietType.split(', ').filter((d) => dietTypeOptions.includes(d))[0]].filter(Boolean) :
    [];
    const hydratedOrders = hydrateMedicalOrderItems(prescription, dataStore.medicalOrderTemplates || []);
    prescriptionForm.value = {
      dietType: existingDietTypes[0] || prescription.dietType,
      dietTypes: existingDietTypes,
      allergies: [...prescription.allergies],
      restrictions: [...prescription.restrictions],
      medicalOrders: prescription.medicalOrders || formatMedicalOrdersSummary(hydratedOrders),
      medicalOrderItems: hydratedOrders,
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
  if (isSavingPrescription.value) return;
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
  if (!selectedPatient.value || isSavingPrescription.value) return;

  const selectedDietType = (prescriptionForm.value.dietTypes.join(', ') || prescriptionForm.value.dietType || '').trim();
  if (!selectedDietType) {
    await dialog.warning({
      title: 'Diet Prescription Required',
      message: 'Please select a primary diet prescription before saving.',
      confirmText: 'OK'
    });
    return;
  }

  const orderCheck = validateMedicalOrderItems(
    prescriptionForm.value.medicalOrderItems,
    dataStore.medicalOrderTemplates || []
  );
  medicalOrdersValidation.value = {
    generalError: orderCheck.generalError,
    itemErrors: orderCheck.itemErrors
  };
  if (!orderCheck.valid) {
    return;
  }

  if (!String(prescriptionForm.value.feedingInstructions || '').trim()) {
    await dialog.warning({
      title: 'Feeding Instructions Required',
      message: 'Please enter Feeding Instructions before saving.',
      confirmText: 'OK'
    });
    return;
  }

  const sanitizedOrderItems = prescriptionForm.value.medicalOrderItems.map((item) => ({
    templateId: item.templateId ?? null,
    name: cleanMedicalOrderText(item.name),
    category: cleanMedicalOrderText(item.category || 'Special Instructions'),
    requiresInstructions: Boolean(item.requiresInstructions),
    details: cleanMedicalOrderText(item.details || ''),
    isCustom: Boolean(item.isCustom),
    isLegacy: Boolean(item.isLegacy)
  }));
  const formattedMedicalOrders = formatMedicalOrdersSummary(sanitizedOrderItems);

  const placeholderWords = ['none', 'n/a', 'na', 'nil', 'null', '-', 'none reported', 'no restrictions', 'no specific restrictions', 'no allergies', 'no known allergies', 'nka', 'nkda'];

  // Capture any pending typed custom allergy without blocking submission on extra API calls
  if (customAllergyInput.value && customAllergyInput.value.trim() !== '') {
    const val = customAllergyInput.value.trim();
    if (!placeholderWords.includes(val.toLowerCase()) && !prescriptionForm.value.allergies.includes(val)) {
      prescriptionForm.value.allergies.push(val);
    }
    customAllergyInput.value = '';
    allergyInput.value = '';
  }

  // Capture any pending typed custom restriction without blocking submission on extra API calls
  if (customRestrictionInput.value && customRestrictionInput.value.trim() !== '') {
    const val = customRestrictionInput.value.trim();
    if (!placeholderWords.includes(val.toLowerCase()) && !prescriptionForm.value.restrictions.includes(val)) {
      prescriptionForm.value.restrictions.push(val);
    }
    customRestrictionInput.value = '';
    restrictionInput.value = '';
  }

  // Capture any selected dropdown restriction that wasn't added yet
  if (restrictionInput.value && restrictionInput.value.trim() !== '' && restrictionInput.value !== 'Others') {
    const val = restrictionInput.value.trim();
    if (!placeholderWords.includes(val.toLowerCase()) && !prescriptionForm.value.restrictions.includes(val)) {
      prescriptionForm.value.restrictions.push(val);
    }
    restrictionInput.value = '';
  }

  const sanitizedAllergies = prescriptionForm.value.allergies.filter(a => a && !placeholderWords.includes(a.trim().toLowerCase()));
  const sanitizedRestrictions = prescriptionForm.value.restrictions.filter(r => r && !placeholderWords.includes(r.trim().toLowerCase()));

  const prescription = {
    id: editingPrescription.value?.id || `RX${String(dataStore.prescriptions.length + 1).padStart(3, '0')}`,
    patientId: selectedPatient.value.id,
    patientName: selectedPatient.value.name,
    doctorId: authStore.currentUser?.id || 'DOC001',
    doctorName: authStore.currentUser?.name || 'Dr. Santos',
    dietType: selectedDietType,
    allergies: sanitizedAllergies,
    restrictions: sanitizedRestrictions,
    medicalOrders: formattedMedicalOrders,
    medicalOrderItems: sanitizedOrderItems,
    feedingInstructions: prescriptionForm.value.feedingInstructions.trim(),
    createdAt: editingPrescription.value?.createdAt || new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    status: 'Active'
  };

  const isUpdate = Boolean(editingPrescription.value);
  const previousDietType = String(editingPrescription.value?.dietType || '').trim();
  const targetPatientId = selectedPatient.value.id;
  const fallbackPatientName = selectedPatient.value.name;

  isSavingPrescription.value = true;
  try {
    const savedRecord = await dataStore.addPrescription(prescription);
    const refreshedPatient = dataStore.patients.find((p) => p.id === targetPatientId);
    const savedPatientName = buildFullNameFromRecord(savedRecord, refreshedPatient) || fallbackPatientName;

    let savedDietType = selectedDietType;
    if (savedRecord?.diet_prescription) {
      let rxRaw = savedRecord.diet_prescription;
      if (typeof rxRaw === 'string') {
        try { rxRaw = JSON.parse(rxRaw); } catch (_) { rxRaw = null; }
      }
      if (rxRaw) {
        const rxList = Array.isArray(rxRaw) ? rxRaw : [rxRaw];
        const activeSavedRx = [...rxList].reverse().find((r) => r && (!r.status || r.status === 'Active'));
        const candidateDiet = String(activeSavedRx?.dietType || activeSavedRx?.diet_type || '').trim();
        if (candidateDiet) {
          savedDietType = candidateDiet;
        }
      }
    }

    isSavingPrescription.value = false;
    closeModal();

    if (isUpdate) {
      const dietChanged = previousDietType.toLowerCase() !== savedDietType.toLowerCase();
      showToast({
        title: 'Diet Prescription Updated Successfully',
        message: dietChanged
          ? `The diet prescription for ${savedPatientName} has been successfully updated to ${savedDietType}.`
          : `The diet prescription for ${savedPatientName} has been successfully updated.`,
        variant: 'success'
      });
    } else {
      showToast({
        title: 'Diet Prescription Saved Successfully',
        message: `The diet prescription for ${savedPatientName} has been successfully saved as ${savedDietType}.`,
        variant: 'success'
      });
    }
  } catch (e) {
    console.error('Failed to save diet prescription:', e);
    showToast({
      title: isUpdate ? 'Diet Prescription Update Failed' : 'Diet Prescription Save Failed',
      message: isUpdate
        ? "Unable to update the patient's diet prescription. Please try again."
        : "Unable to save the patient's diet prescription. Please try again.",
      variant: 'error'
    });
  } finally {
    isSavingPrescription.value = false;
  }
}

// Helpers for patient name construction & form hydration
function buildFullNameFromRecord(apiRecord = null, storePatient = null) {
  if (apiRecord && (apiRecord.first_name || apiRecord.last_name)) {
    return [apiRecord.first_name, apiRecord.middle_name, apiRecord.last_name]
      .map((part) => String(part ?? '').trim())
      .filter(Boolean)
      .join(' ');
  }
  if (storePatient) {
    if (storePatient.firstName || storePatient.lastName) {
      return [storePatient.firstName, storePatient.middleName, storePatient.lastName]
        .map((part) => String(part ?? '').trim())
        .filter(Boolean)
        .join(' ');
    }
    if (storePatient.name) return String(storePatient.name).trim();
  }
  return '';
}

function hydratePatientForm(patient) {
  let firstName = String(patient?.firstName ?? '');
  let middleName = String(patient?.middleName ?? '');
  let lastName = String(patient?.lastName ?? '');

  // Safe fallback only for legacy records missing split columns
  if (!firstName && !lastName && patient?.name) {
    const parts = String(patient.name).trim().split(/\s+/).filter(Boolean);
    if (parts.length === 1) {
      firstName = parts[0];
    } else if (parts.length === 2) {
      firstName = parts[0];
      lastName = parts[1];
    } else if (parts.length > 2) {
      firstName = parts[0];
      middleName = parts.slice(1, -1).join(' ');
      lastName = parts[parts.length - 1];
    }
  }

  patientForm.value = {
    firstName,
    middleName,
    lastName,
    age: patient?.age ?? null,
    gender: patient?.gender || 'Male',
    dob: patient?.dob || '',
    contactNumber: patient?.contactNumber || '',
    address: patient?.address || '',
    ward: patient?.ward || '',
    room: patient?.room || '',
    chiefComplaint: patient?.chiefComplaint || '',
    chiefComplaintDetails: patient?.chiefComplaintDetails || '',
    condition: patient?.condition || '',
    comorbidities: patient?.comorbidities || '',
    symptoms: patient?.symptoms || '',
    physician: patient?.physician || '',
    height: patient?.height ?? null,
    weight: patient?.weight ?? null,
    bloodType: patient?.bloodType || '',
    allergies: getDisplayAllergies(patient) || 'None',
    admissionType: patient?.admissionType || '',
    emergencyContactName: patient?.emergencyContactName || '',
    emergencyContactRel: patient?.emergencyContactRel || '',
    emergencyContactNumber: patient?.emergencyContactNumber || '',
    status: patient?.status || 'Active'
  };
  patientFormErrors.value = emptyPatientFormErrors();
}

function validateDoctorPatientField(field) {
  let err = '';
  if (field === 'firstName') {
    err = !String(patientForm.value.firstName ?? '').trim() ? 'First Name is required.' : '';
  } else if (field === 'lastName') {
    err = !String(patientForm.value.lastName ?? '').trim() ? 'Last Name is required.' : '';
  } else if (field === 'dob') {
    err = validateDob(patientForm.value.dob, {
      required: false,
      badInput: Boolean(patientDobInputRef.value?.validity?.badInput)
    });
  } else if (field === 'age') {
    err = validateAge(patientForm.value.age, {
      required: true,
      badInput: Boolean(patientAgeInputRef.value?.validity?.badInput)
    });
  } else if (field === 'chiefComplaint') {
    err = !String(patientForm.value.chiefComplaint ?? '').trim() ? 'Chief Complaint is required.' : '';
  } else if (field === 'chiefComplaintDetails') {
    err = !String(patientForm.value.chiefComplaintDetails ?? '').trim() ? 'Additional Complaint Details is required.' : '';
  } else if (field === 'condition') {
    err = !String(patientForm.value.condition ?? '').trim() ? 'Primary Admitting Diagnosis is required.' : '';
  } else if (field === 'comorbidities') {
    err = !String(patientForm.value.comorbidities ?? '').trim() ? 'Additional Diagnosis (Co-morbidities) is required. Select one or choose "None".' : '';
  } else if (field === 'symptoms') {
    err = !String(patientForm.value.symptoms ?? '').trim() ? 'Symptoms is required. Select symptoms or choose "None Reported".' : '';
  } else if (field === 'height') {
    err = validateHeight(patientForm.value.height, {
      required: true,
      badInput: Boolean(patientHeightInputRef.value?.validity?.badInput)
    });
  } else if (field === 'weight') {
    err = validateWeight(patientForm.value.weight, {
      required: true,
      badInput: Boolean(patientWeightInputRef.value?.validity?.badInput)
    });
  } else if (field === 'bloodType') {
    err = !String(patientForm.value.bloodType ?? '').trim() ? 'Blood Type is required.' : '';
  } else if (field === 'allergies') {
    err = !String(patientForm.value.allergies ?? '').trim() ? 'Known Allergies is required (enter "None" if no known allergies).' : '';
  }
  patientFormErrors.value = {
    ...patientFormErrors.value,
    [field]: err
  };
  return err;
}

watch(() => patientForm.value.chiefComplaint, (val) => {
  if (isEditingPatient.value && String(val || '').trim() && patientFormErrors.value.chiefComplaint) {
    patientFormErrors.value = { ...patientFormErrors.value, chiefComplaint: '' };
  }
});
watch(() => patientForm.value.condition, (val) => {
  if (isEditingPatient.value && String(val || '').trim() && patientFormErrors.value.condition) {
    patientFormErrors.value = { ...patientFormErrors.value, condition: '' };
  }
});
watch(() => patientForm.value.comorbidities, (val) => {
  if (isEditingPatient.value && String(val || '').trim() && patientFormErrors.value.comorbidities) {
    patientFormErrors.value = { ...patientFormErrors.value, comorbidities: '' };
  }
});
watch(() => patientForm.value.symptoms, (val) => {
  if (isEditingPatient.value && String(val || '').trim() && patientFormErrors.value.symptoms) {
    patientFormErrors.value = { ...patientFormErrors.value, symptoms: '' };
  }
});

watch(() => patientForm.value.dob, (newDob) => {
  if (!isEditingPatient.value) return;
  const dobErr = validateDoctorPatientField('dob');
  if (!isPresentValue(newDob) || dobErr) return;
  const computedAge = calculateAgeFromDob(newDob);
  if (computedAge !== null) {
    patientForm.value.age = computedAge;
    patientFormErrors.value = { ...patientFormErrors.value, age: '' };
  }
});

function clearNameError(field) {
  if (patientFormErrors.value[field]) {
    patientFormErrors.value = {
      ...patientFormErrors.value,
      [field]: ''
    };
  }
}

// Patient Details & Editing Modal Logic
function openPatientDetailsModal(patient) {
  selectedPatient.value = patient;
  hydratePatientForm(patient);
  isEditingPatient.value = false;
  isPatientModalOpen.value = true;
}

function startEditingPatient() {
  if (!selectedPatient.value) return;
  hydratePatientForm(selectedPatient.value);
  isEditingPatient.value = true;
}

function cancelPatientEdit() {
  if (isSavingPatient.value) return;
  if (selectedPatient.value) {
    hydratePatientForm(selectedPatient.value);
  }
  isEditingPatient.value = false;
}

function closePatientModal() {
  if (isSavingPatient.value) return;
  isPatientModalOpen.value = false;
  setTimeout(() => {
    selectedPatient.value = null;
    isEditingPatient.value = false;
    patientFormErrors.value = { firstName: '', lastName: '' };
  }, 200);
}

async function savePatientDetails() {
  if (!selectedPatient.value || isSavingPatient.value) return;

  const trimmedFirstName = String(patientForm.value.firstName ?? '').trim();
  const trimmedMiddleName = String(patientForm.value.middleName ?? '').trim();
  const trimmedLastName = String(patientForm.value.lastName ?? '').trim();

  const errors = {
    firstName: validateDoctorPatientField('firstName'),
    lastName: validateDoctorPatientField('lastName'),
    dob: validateDoctorPatientField('dob'),
    age: validateDoctorPatientField('age'),
    chiefComplaint: validateDoctorPatientField('chiefComplaint'),
    chiefComplaintDetails: validateDoctorPatientField('chiefComplaintDetails'),
    condition: validateDoctorPatientField('condition'),
    comorbidities: validateDoctorPatientField('comorbidities'),
    symptoms: validateDoctorPatientField('symptoms'),
    height: validateDoctorPatientField('height'),
    weight: validateDoctorPatientField('weight'),
    bloodType: validateDoctorPatientField('bloodType'),
    allergies: validateDoctorPatientField('allergies')
  };
  patientFormErrors.value = errors;
  if (Object.values(errors).some(Boolean)) {
    return;
  }

  patientForm.value.firstName = trimmedFirstName;
  patientForm.value.middleName = trimmedMiddleName;
  patientForm.value.lastName = trimmedLastName;

  const targetPatientId = selectedPatient.value.id;
  const { ward, room, admissionType, status, physician, ...clinicalUpdates } = patientForm.value;

  isSavingPatient.value = true;
  try {
    const savedRecord = await dataStore.updatePatient(targetPatientId, {
      ...clinicalUpdates,
      firstName: trimmedFirstName,
      middleName: trimmedMiddleName,
      lastName: trimmedLastName
    });

    const refreshedPatient = dataStore.patients.find((p) => p.id === targetPatientId);
    if (refreshedPatient) {
      selectedPatient.value = refreshedPatient;
      hydratePatientForm(refreshedPatient);
    }

    const savedFullName =
      buildFullNameFromRecord(savedRecord, refreshedPatient) ||
      [trimmedFirstName, trimmedMiddleName, trimmedLastName].filter(Boolean).join(' ');

    // Return the Patient Information Card to view-only mode without closing the card
    isEditingPatient.value = false;

    showToast({
      title: 'Patient Information Updated Successfully',
      message: `The patient information for ${savedFullName} has been successfully updated and saved.`,
      variant: 'success'
    });
  } catch (e) {
    if (e?.response?.status === 409 && e?.response?.data?.requires_confirmation) {
      isSavingPatient.value = false;
      const confirmed = await useDialog().confirm({
        title: 'Possible Duplicate Patient Name',
        message: e.response.data.message || 'A patient with the same full name already exists with a different birthdate or gender.',
        description: 'Please confirm that this is a different individual before saving.',
        confirmText: 'Yes, Save Anyway',
        cancelText: 'Cancel',
        variant: 'warning',
        showConfirmIcon: true
      });
      if (confirmed) {
        isSavingPatient.value = true;
        try {
          const retryRecord = await dataStore.updatePatient(targetPatientId, {
            ...clinicalUpdates,
            firstName: trimmedFirstName,
            middleName: trimmedMiddleName,
            lastName: trimmedLastName,
            confirmDuplicateName: true
          });
          const refreshedPatient = dataStore.patients.find((p) => p.id === targetPatientId);
          if (refreshedPatient) {
            selectedPatient.value = refreshedPatient;
            hydratePatientForm(refreshedPatient);
          }
          const savedFullName =
            buildFullNameFromRecord(retryRecord, refreshedPatient) ||
            [trimmedFirstName, trimmedMiddleName, trimmedLastName].filter(Boolean).join(' ');
          isEditingPatient.value = false;
          showToast({
            title: 'Patient Information Updated Successfully',
            message: `The patient information for ${savedFullName} has been successfully updated and saved.`,
            variant: 'success'
          });
          return;
        } catch (retryErr) {
          console.error('Failed to confirm patient name update:', retryErr);
          showToast({
            title: 'Patient Information Update Failed',
            message: retryErr?.response?.data?.message || 'Unable to save the updated patient information. Please try again.',
            variant: 'error'
          });
          return;
        } finally {
          isSavingPatient.value = false;
        }
      }
      return;
    }

    console.error('Failed to update patient details:', e);
    const fieldErrors = e?.response?.data?.errors;
    if (fieldErrors) {
      patientFormErrors.value = {
        ...patientFormErrors.value,
        ...mapLaravelErrors(fieldErrors, {
          first_name: 'firstName',
          last_name: 'lastName',
          dob: 'dob',
          age: 'age',
          chief_complaint: 'chiefComplaint',
          chief_complaint_details: 'chiefComplaintDetails',
          condition: 'condition',
          comorbidities: 'comorbidities',
          symptoms: 'symptoms',
          height: 'height',
          weight: 'weight',
          blood_type: 'bloodType',
          other_allergies: 'allergies'
        })
      };
    }
    showToast({
      title: e?.response?.data?.duplicate_patient_id ? 'Duplicate Patient Detected' : 'Patient Information Update Failed',
      message: e?.response?.data?.message || 'Unable to save the updated patient information. Please try again.',
      variant: 'error'
    });
  } finally {
    isSavingPatient.value = false;
  }
}

function resetForm() {
  prescriptionForm.value = {
    dietType: '',
    dietTypes: [],
    allergies: [],
    restrictions: [],
    medicalOrders: '',
    medicalOrderItems: [],
    feedingInstructions: ''
  };
  medicalOrdersValidation.value = { generalError: '', itemErrors: {} };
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
  await Promise.allSettled([
    dataStore.fetchDoctorFilterOptions?.(),
    dataStore.fetchMedicalOrderTemplates?.(),
    dataStore.fetchAllergenCategories?.(),
    dataStore.fetchIngredientMappings?.(),
    dataStore.fetchMedicalTerms?.()
  ]);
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
