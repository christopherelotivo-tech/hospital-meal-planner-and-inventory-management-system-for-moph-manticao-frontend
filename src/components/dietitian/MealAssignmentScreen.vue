<template>
  <div class="space-y-6">
    <!-- Header -->
    <div v-if="!props.hideHeader" class="flex items-center justify-between">
      <div class="flex items-center space-x-4">
        <div class="w-12 h-12 bg-green-600 rounded-xl flex items-center justify-center text-white shadow-sm shrink-0">
          <Utensils :size="24" />
        </div>
        <div>
          <h1 class="text-2xl font-bold text-gray-800 tracking-tight">Meal Assignment</h1>
          <p class="text-sm text-gray-500">Assign meals to patients based on doctor's prescriptions</p>
        </div>
      </div>
    </div>

    <!-- Step 1 Guided Banner: Individual Meal Assignment Priority -->
    <div class="bg-gradient-to-r from-emerald-50 via-teal-50 to-green-50 border border-emerald-200/90 rounded-2xl p-4 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-3">
      <div class="flex items-start sm:items-center space-x-3">
        <div class="w-10 h-10 rounded-xl bg-emerald-600 text-white flex items-center justify-center font-black text-sm shadow-xs shrink-0 mt-0.5 sm:mt-0">
          1
        </div>
        <div>
          <div class="flex flex-wrap items-center gap-2">
            <h2 class="text-sm font-bold text-emerald-950">
              Step 1: Individual Meal Assignment
            </h2>
            <span class="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-bold bg-white text-emerald-800 border border-emerald-200 shadow-2xs">
              {{ assignedIndividualCount }} of {{ activeInpatientsCount }} Assigned Individually
            </span>
          </div>
          <p class="text-xs text-emerald-800/80 mt-0.5">
            Assign custom trays to patients with complex clinical diets or allergies first. Once finished, proceed to Bulk Production for remaining patients.
          </p>
        </div>
      </div>
      <button
        type="button"
        @click="proceedToBulk"
        class="inline-flex items-center justify-center space-x-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold bg-emerald-600 hover:bg-emerald-700 text-white shadow-sm transition-all duration-150 active:scale-95 cursor-pointer shrink-0"
        title="Proceed to Step 2: Bulk Production"
      >
        <span>Proceed to Bulk Production</span>
        <ChevronRight :size="16" />
      </button>
    </div>

    <!-- Patient Table -->
    <div class="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
      <div class="px-6 py-4 border-b border-gray-100 flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div>
          <h2 class="text-base font-bold text-gray-900">Select a Patient</h2>
          <p class="text-sm text-gray-500 mt-0.5">Choose a patient to create or edit their meal plan</p>
        </div>
        <div class="relative w-full md:w-64">
          <div class="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <Search :size="15" class="text-gray-400" />
          </div>
          <input v-model="searchQuery" @input="searchQuery = toTitleCase($event.target.value)" type="text"
            placeholder="Search patients..."
            class="w-full pl-9 pr-4 py-2 border border-gray-200 rounded-xl focus:border-green-600 focus:ring-2 focus:ring-green-100 outline-none transition-all text-sm"
          />
        </div>
      </div>
      <div class="overflow-x-auto max-h-[600px] overflow-y-auto">
        <table class="w-full text-left border-collapse relative">
          <thead class="sticky top-0 z-10 bg-white">
            <tr class="border-b border-gray-200 text-xs font-bold text-gray-700 bg-gray-50">
              <th class="px-6 py-3 shadow-[0_1px_0_#e5e7eb]">Patient Name</th>
              <th class="px-6 py-3 shadow-[0_1px_0_#e5e7eb]">Ward</th>
              <th class="px-6 py-3 shadow-[0_1px_0_#e5e7eb]">Diagnosis</th>
              <th class="px-6 py-3 shadow-[0_1px_0_#e5e7eb]">Diet Prescription</th>
              <th class="px-6 py-3 shadow-[0_1px_0_#e5e7eb]">Allergies & Restrictions</th>
              <th class="px-6 py-3 shadow-[0_1px_0_#e5e7eb]">Current Assignment</th>
              <th class="px-6 py-3 text-right shadow-[0_1px_0_#e5e7eb]">Action</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-gray-100">
            <tr
              v-for="item in filteredTableData"
              :key="item.patient.id"
              class="hover:bg-gray-50/50 transition-colors"
              :class="props.highlightPatientId && String(item.patient.id) === String(props.highlightPatientId) ? 'ring-2 ring-inset ring-emerald-400 bg-emerald-50/40' : ''"
            >
              <td class="px-6 py-4 align-top">
                <button 
                  @click="openPatientProfile(item.patient)"
                  class="font-bold text-gray-900 hover:text-green-700 hover:underline text-left text-sm transition-colors inline-flex items-center group focus:outline-none"
                  title="View full medical profile & physician history"
                >
                  <span>{{ item.patient.name }}</span>
                  <Eye :size="13" class="ml-1.5 opacity-60 group-hover:opacity-100 text-emerald-600 transition-opacity" />
                </button>
                <div class="text-[10px] text-gray-400 mt-0.5">ID: {{ item.patient.id }}</div>
              </td>
              <td class="px-6 py-4 text-sm text-gray-700 text-left">{{ item.patient.ward || item.patient.room || 'N/A' }}</td>
              <td class="px-6 py-4 text-sm text-gray-800 font-medium">{{ item.patient.condition }}</td>
              <td class="px-6 py-4">
                <span v-if="item.prescription" class="inline-flex items-center text-xs font-semibold text-gray-800">
                  <span class="w-2 h-2 rounded-full bg-emerald-500 mr-1.5 shrink-0"></span>
                  {{ item.prescription.dietType }}
                </span>
                <span v-else class="inline-flex items-center text-xs font-medium text-amber-700">
                  <span class="w-2 h-2 rounded-full bg-amber-500 mr-1.5 shrink-0"></span>
                  Not Prescribed
                </span>
              </td>
              <td class="px-6 py-4 text-xs">
                <div class="space-y-1.5">
                  <div class="flex items-start gap-1.5">
                    <span class="text-[10px] font-bold uppercase tracking-wider text-rose-700 shrink-0">Allergies:</span>
                    <div v-if="item.allergiesList.length > 0" class="flex flex-wrap gap-1">
                      <span
                        v-for="al in item.allergiesList"
                        :key="al"
                        class="inline-flex items-center px-1.5 py-0.5 rounded text-[11px] font-semibold bg-rose-50 text-rose-800 border border-rose-200"
                      >
                        🚫 {{ al }}
                      </span>
                    </div>
                    <span v-else class="text-[11px] text-gray-400 italic">None</span>
                  </div>
                  <div class="flex items-start gap-1.5">
                    <span class="text-[10px] font-bold uppercase tracking-wider text-amber-700 shrink-0">Restrictions:</span>
                    <div v-if="item.restrictionsList.length > 0" class="flex flex-wrap gap-1">
                      <span
                        v-for="re in item.restrictionsList"
                        :key="re"
                        class="inline-flex items-center px-1.5 py-0.5 rounded text-[11px] font-semibold bg-amber-50 text-amber-800 border border-amber-200"
                      >
                        ⚠️ {{ re }}
                      </span>
                    </div>
                    <span v-else class="text-[11px] text-gray-400 italic">None</span>
                  </div>
                </div>
              </td>
              <td class="px-6 py-4">
                <div v-if="item.todayMeal" class="space-y-2">
                  <div v-if="item.todayMeal.breakfastProtein" class="flex items-start text-xs text-gray-600">
                    <span class="w-2 h-2 rounded-full bg-yellow-400 mt-1 mr-1.5 shrink-0"></span>
                    <div>
                      <div class="font-semibold">{{ item.todayMeal.breakfastProtein }}</div>
                      <div class="text-[10px] text-gray-400">{{ item.todayMeal.breakfastCarb }} • {{ item.todayMeal.breakfastSide || 'No Side' }}</div>
                    </div>
                  </div>
                  <div v-if="item.todayMeal.lunchProtein" class="flex items-start text-xs text-gray-600">
                    <span class="w-2 h-2 rounded-full bg-orange-400 mt-1 mr-1.5 shrink-0"></span>
                    <div>
                      <div class="font-semibold">{{ item.todayMeal.lunchProtein }}</div>
                      <div class="text-[10px] text-gray-400">{{ item.todayMeal.lunchCarb }} • {{ item.todayMeal.lunchSide || 'No Side' }}</div>
                    </div>
                  </div>
                  <div v-if="item.todayMeal.dinnerProtein" class="flex items-start text-xs text-gray-600">
                    <span class="w-2 h-2 rounded-full bg-blue-400 mt-1 mr-1.5 shrink-0"></span>
                    <div>
                      <div class="font-semibold">{{ item.todayMeal.dinnerProtein }}</div>
                      <div class="text-[10px] text-gray-400">{{ item.todayMeal.dinnerCarb }} • {{ item.todayMeal.dinnerSide || 'No Side' }}</div>
                    </div>
                  </div>
                </div>
                <span v-else class="text-xs text-gray-400 italic">Not assigned</span>
              </td>
              <td class="px-6 py-4 text-right">
                <button 
                  v-if="!item.prescription"
                  disabled
                  class="inline-flex items-center space-x-1.5 px-3 py-2 rounded-lg text-xs font-bold bg-gray-100 text-gray-400 border border-gray-200 cursor-not-allowed shadow-none"
                  title="Cannot assign meal: Attending doctor has not prescribed a diet for this patient yet."
                >
                  <Lock :size="13" class="text-gray-400" />
                  <span>Prescription Required</span>
                </button>
                <button 
                  v-else
                  type="button"
                  @click="openAssignModal(item.patient, item.todayMeal)"
                  class="inline-flex items-center space-x-1.5 px-4 py-2 rounded-lg text-sm font-bold text-white shadow-sm transition-all duration-150 active:scale-95 cursor-pointer select-none"
                  :class="item.todayMeal ? 'bg-blue-600 hover:bg-blue-700' : 'bg-green-600 hover:bg-green-700'"
                >
                  <Pencil v-if="item.todayMeal" :size="14" class="pointer-events-none" />
                  <span class="pointer-events-none">{{ item.todayMeal ? 'Edit Meals' : 'Assign Meals' }}</span>
                  <ChevronRight :size="14" class="pointer-events-none" />
                </button>
              </td>
            </tr>
            <tr v-if="filteredTableData.length === 0">
              <td colspan="7" class="px-6 py-12 text-center text-gray-500 text-sm">No patients match your search.</td>
            </tr>
          </tbody>
        </table>
      </div>
      <!-- Bottom Workflow Action Bar -->
      <div class="px-6 py-3.5 bg-gray-50 border-t border-gray-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div class="flex items-center space-x-2 text-xs text-gray-600">
          <span class="font-bold text-gray-800">{{ assignedIndividualCount }} of {{ activeInpatientsCount }} patients</span>
          <span>individually assigned for today. Remaining patients will be batched in Bulk Production.</span>
        </div>
        <button
          type="button"
          @click="proceedToBulk"
          class="inline-flex items-center justify-center space-x-2 px-4 py-2 rounded-xl text-xs font-bold bg-emerald-600 hover:bg-emerald-700 text-white shadow-sm transition-all duration-150 active:scale-95 cursor-pointer"
        >
          <span>Proceed to Bulk Production</span>
          <ChevronRight :size="15" />
        </button>
      </div>
    </div>

    <!-- Assign/Edit Modal -->
    <transition name="fade">
      <div v-if="isModalOpen" @mousedown.self="closeModal" class="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
        <div class="bg-white rounded-2xl shadow-xl w-full max-w-4xl max-h-[90vh] flex flex-col overflow-hidden" @click.stop>
          <div class="p-5 border-b border-gray-100 flex justify-between items-center bg-emerald-50/70 shrink-0">
            <div class="flex items-center space-x-3.5">
              <div class="w-10 h-10 rounded-xl bg-emerald-600 text-white flex items-center justify-center font-bold text-base shadow-sm shrink-0">
                {{ modalPatient?.name ? modalPatient.name.split(' ').map(n=>n[0]).join('').slice(0,2).toUpperCase() : 'PT' }}
              </div>
              <div>
                <div class="flex items-center space-x-2.5">
                  <h2 class="text-lg font-black text-gray-900">{{ editingMeal ? 'Edit Meals' : 'Assign Meals' }}</h2>
                  <span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800 border border-emerald-300">
                    {{ modalPatient?.name }}
                  </span>
                  <button 
                    type="button"
                    @click="openPatientProfile(modalPatient)"
                    class="inline-flex items-center space-x-1 px-2.5 py-1 bg-white hover:bg-gray-100 border border-gray-200 text-emerald-800 text-xs font-bold rounded-lg shadow-2xs transition-colors"
                    title="View full medical profile & physician history"
                  >
                    <Eye :size="13" class="text-emerald-600" />
                    <span>View Profile</span>
                  </button>
                </div>
                <p class="text-xs text-emerald-950 font-medium mt-0.5">
                  ID: {{ modalPatient?.id }} • {{ modalPatient?.ward || modalPatient?.room }} • Attending: {{ modalPatient?.physician || 'Doctor' }}
                </p>
              </div>
            </div>
            <div class="flex items-center space-x-3">
              <span v-if="editingMeal && isMealLocked" class="px-2.5 py-1 bg-red-100 text-red-700 text-xs font-bold rounded-lg border border-red-200 uppercase tracking-wider flex items-center"><AlertTriangle :size="14" class="mr-1"/> Locked (Already Produced)</span>
              <button @click="closeModal" class="text-gray-400 hover:text-gray-600"><X :size="22" /></button>
            </div>
          </div>

          <!-- CONSTANT VISIBILITY RESTRICTIONS & ALLERGIES BAR (Sticky & Persistent at Top) -->
          <div class="bg-gradient-to-r from-red-50 via-amber-50/60 to-orange-50/80 border-b-2 border-red-200 px-6 py-3.5 shrink-0 shadow-xs">
            <div class="flex flex-wrap items-center justify-between gap-3">
              <div class="flex items-center space-x-2.5">
                <div class="w-8 h-8 rounded-lg bg-red-600 text-white flex items-center justify-center font-bold shrink-0 shadow-xs">
                  <ShieldAlert :size="18" />
                </div>
                <div>
                  <div class="flex items-center space-x-2">
                    <span class="text-xs font-black text-red-900 uppercase tracking-wider">Patient Dietary Safety Guard</span>
                    <span v-if="modalPrescription" class="px-2.5 py-0.5 rounded-full text-[11px] font-black bg-emerald-100 text-emerald-800 border border-emerald-300 shadow-2xs">
                      {{ modalPrescription.dietType }}
                    </span>
                  </div>
                  <p class="text-[11px] text-gray-600 font-medium">Constant visibility: strictly observed while selecting meals</p>
                </div>
              </div>

              <!-- Quick Badges Count -->
              <div class="flex items-center gap-2 text-xs">
                <span class="px-2.5 py-1 rounded-lg bg-blue-100 text-blue-900 font-black border border-blue-300 flex items-center gap-1 shadow-2xs">
                  <span>🎯</span>
                  <span>Goal: {{ targetCalories }} kcal</span>
                </span>
                <span v-if="patientAllergiesList.length > 0" class="px-2.5 py-1 rounded-lg bg-red-100 text-red-800 font-black border border-red-300 flex items-center gap-1 shadow-2xs">
                  <span>🚫</span>
                  <span>{{ patientAllergiesList.length }} Allergies Blocked</span>
                </span>
                <span v-if="patientRestrictionsList.length > 0" class="px-2.5 py-1 rounded-lg bg-amber-100 text-amber-900 font-black border border-amber-300 flex items-center gap-1 shadow-2xs">
                  <span>⚠️</span>
                  <span>{{ patientRestrictionsList.length }} Restricted</span>
                </span>
              </div>
            </div>

            <!-- Chips Display: Constant Visibility of Allergies & Restrictions -->
            <div class="mt-2.5 pt-2 border-t border-red-200/60 grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
              <!-- Allergies (Blocked) -->
              <div class="flex items-start gap-2">
                <span class="text-[11px] font-black text-red-700 uppercase tracking-wide shrink-0 mt-0.5">🚫 Allergies (Blocked):</span>
                <div v-if="patientAllergiesList.length > 0" class="flex flex-wrap gap-1.5">
                  <span
                    v-for="allergy in patientAllergiesList"
                    :key="allergy"
                    class="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-black bg-red-600 text-white shadow-2xs tracking-wide"
                  >
                    🚫 {{ allergy }}
                  </span>
                </div>
                <span v-else class="text-[11px] text-gray-500 italic mt-0.5">No specific food allergies recorded</span>
              </div>

              <!-- Dietary Restrictions -->
              <div class="flex items-start gap-2">
                <span class="text-[11px] font-black text-amber-900 uppercase tracking-wide shrink-0 mt-0.5">⚠️ Restrictions:</span>
                <div v-if="patientRestrictionsList.length > 0" class="flex flex-wrap gap-1.5">
                  <span
                    v-for="restriction in patientRestrictionsList"
                    :key="'r-' + restriction"
                    class="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-amber-100 text-amber-950 border border-amber-300 shadow-2xs"
                  >
                    ⚠️ {{ restriction }}
                  </span>
                </div>
                <span v-else class="text-[11px] text-gray-500 italic mt-0.5">No specific dietary restrictions recorded</span>
              </div>
            </div>
          </div>

          <div class="flex flex-col md:flex-row flex-1 min-h-0 overflow-hidden">
            <!-- Left Side: Form Inputs -->
            <div class="md:w-2/3 p-6 space-y-6 overflow-y-auto border-r border-gray-100">
              <div>
                <label class="block text-sm font-semibold text-gray-700 mb-2">Date <span class="text-red-500">*</span></label>
                <input v-model="modalForm.date" type="date" :min="today" required class="w-full px-4 py-2 border border-gray-200 rounded-xl focus:border-green-600 outline-none text-sm" />
              </div>

              <!-- Doctor's Prescription & Allergy Alerts (Prominent & Read-Only) -->
              <div v-if="modalPrescription" class="space-y-2">
                

                <!-- Physician Medical Orders (Read-Only) -->
                <div v-if="modalPrescription.medicalOrders" class="p-3 bg-blue-50/70 border border-blue-200 rounded-xl text-xs text-blue-900 shadow-2xs">
                  <div class="flex items-center space-x-1.5 font-bold text-blue-800 mb-0.5">
                    <ClipboardList :size="14" class="text-blue-600 shrink-0" />
                    <span>Doctor's Medical Orders:</span>
                  </div>
                  <p class="text-xs text-blue-950 italic pl-5 leading-relaxed">{{ modalPrescription.medicalOrders }}</p>
                </div>
              </div>

              <!-- Case when patient has no active prescription -->
              <div v-else class="p-3 bg-amber-50 border border-amber-300 rounded-xl text-xs text-amber-900 shadow-2xs flex items-start space-x-2">
                <AlertTriangle :size="16" class="text-amber-600 shrink-0 mt-0.5" />
                <div>
                  <p class="font-bold">No Active Diet Prescription</p>
                  <p class="text-[11px] text-amber-800 mt-0.5">The physician has not submitted an official diet order. (Read-Only: Dietary staff cannot author prescriptions). Meals will default to Normal/Regular Diet.</p>
                </div>
              </div>

              <div v-if="editingMeal && mealWarningMessage" class="flex items-start space-x-2 px-3 py-2 bg-amber-50 border border-amber-200 rounded-lg text-xs text-amber-800 font-medium">
                <AlertTriangle :size="14" class="shrink-0 mt-0.5" /><span>{{ mealWarningMessage }}</span>
              </div>

              <div v-for="slot in modalSlots" :key="slot.key" class="rounded-xl p-4 border transition-colors" :class="[slot.bg, (isMealLocked || !modalPrescription) ? 'opacity-60 pointer-events-none' : '']">
                <div class="flex items-center justify-between mb-3">
                  <label class="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide" :class="slot.label">
                    <component :is="slot.icon" :size="15" :class="slot.iconColor" />
                    <span>{{ slot.name }}</span>
                  </label>
                  <span v-if="slotHasDuplicateViand(slot.key)" class="px-2 py-0.5 rounded-full text-[10px] font-bold bg-rose-100 text-rose-800 border border-rose-300 flex items-center gap-1 shadow-2xs">
                    <AlertTriangle :size="11" class="text-rose-600" />
                    <span>Repeated Viand</span>
                  </span>
                  <span v-else-if="modalForm[slot.key + 'Carb'] && modalForm[slot.key + 'Protein']" class="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-300 flex items-center gap-1 shadow-2xs">
                    <CheckCircle :size="11" class="text-emerald-600" />
                    <span>Complete</span>
                  </span>
                  <span v-else-if="modalForm[slot.key + 'Carb'] || modalForm[slot.key + 'Protein']" class="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-900 border border-amber-300 flex items-center gap-1 shadow-2xs">
                    <AlertCircle :size="11" class="text-amber-600" />
                    <span>Incomplete ({{ !modalForm[slot.key + 'Carb'] ? 'Missing Carb' : 'Missing Viand' }})</span>
                  </span>
                  <span v-else class="px-2 py-0.5 rounded-full text-[10px] font-bold bg-rose-100 text-rose-800 border border-rose-200 flex items-center gap-1 shadow-2xs">
                    <AlertCircle :size="11" class="text-rose-600" />
                    <span>Required (Unassigned)</span>
                  </span>
                </div>
                
                <div class="grid grid-cols-1 md:grid-cols-3 gap-3">
                  <!-- Carb -->
                  <div>
                    <span class="text-[10px] font-semibold text-gray-500 uppercase">🌾 Carb</span>
                    <SearchableSelect 
                      v-model="modalForm[slot.key + 'Carb']" 
                      @change="calcModalCost"
                      :options="getComponentOptions(slot.items, 'Carbohydrate-Controlled Diet')"
                      placeholder="Search Carb..."
                      valueKey="name"
                      class="mt-1"
                    />
                  </div>
                  <!-- Viand -->
                  <div>
                    <span class="text-[10px] font-semibold text-gray-500 uppercase">🍗 Viand</span>
                    <SearchableSelect 
                      v-model="modalForm[slot.key + 'Protein']" 
                      @change="calcModalCost"
                      :options="getComponentOptions(slot.items, 'Protein/Viand')"
                      placeholder="Search Viand..."
                      valueKey="name"
                      class="mt-1"
                    />
                  </div>
                  <!-- Side -->
                  <div>
                    <span class="text-[10px] font-semibold text-gray-500 uppercase">🍎 Side/Fruit</span>
                    <SearchableSelect 
                      v-model="modalForm[slot.key + 'Side']" 
                      @change="calcModalCost"
                      :options="getComponentOptions(slot.items, 'Side/Fruit')"
                      placeholder="Search Side..."
                      valueKey="name"
                      class="mt-1"
                    />
                  </div>
                </div>
                
                <!-- Portion Controls -->
                <div v-if="modalForm[slot.key + 'Protein'] || modalForm[slot.key + 'Carb']" class="mt-4 pt-3 border-t border-gray-200/50 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div class="flex items-center space-x-2">
                    <span class="text-xs font-semibold text-gray-500 uppercase tracking-wider">Portion:</span>
                    <div class="flex bg-white rounded-lg border border-gray-200 p-0.5 shadow-sm">
                      <button @click="setPortion(slot.key, 0.8)" class="px-3 py-1 text-xs font-semibold rounded-md transition-colors" :class="modalForm[slot.key + 'Portion'] === 0.8 ? 'bg-gray-800 text-white' : 'text-gray-500 hover:bg-gray-100'">0.8x</button>
                      <button @click="setPortion(slot.key, 1.0)" class="px-3 py-1 text-xs font-semibold rounded-md transition-colors" :class="modalForm[slot.key + 'Portion'] === 1.0 ? 'bg-gray-800 text-white' : 'text-gray-500 hover:bg-gray-100'">1.0x</button>
                      <button @click="setPortion(slot.key, 1.2)" class="px-3 py-1 text-xs font-semibold rounded-md transition-colors" :class="modalForm[slot.key + 'Portion'] === 1.2 ? 'bg-gray-800 text-white' : 'text-gray-500 hover:bg-gray-100'">1.2x</button>
                    </div>
                  </div>
                  <div class="text-right">
                    <span class="text-xs font-bold text-gray-700 bg-white px-2 py-1 rounded border border-gray-100 shadow-sm">
                      {{ getMealCalories(slot.items, modalForm[slot.key + 'Carb'], modalForm[slot.key + 'Protein'], modalForm[slot.key + 'Side'], modalForm[slot.key + 'Portion']) }} kcal
                    </span>
                  </div>
                </div>
              </div>

              <!-- Feeding Instructions -->
              <div>
                <label class="block text-sm font-semibold text-gray-700 mb-2">Feeding Instructions</label>
                <div v-if="modalPrescription?.feedingInstructions" class="mb-2 text-xs text-gray-500 flex items-start space-x-1.5 bg-blue-50 border border-blue-100 rounded-lg px-3 py-2">
                  <ClipboardList :size="13" class="text-blue-500 mt-0.5 shrink-0" />
                  <span>From prescription: <em>{{ modalPrescription.feedingInstructions }}</em></span>
                </div>
                <textarea
                  v-model="modalForm.feedingInstructions" @input="modalForm.feedingInstructions = $event.target.value.charAt(0).toUpperCase() + $event.target.value.slice(1)"
                  rows="3"
                  placeholder="e.g. Small frequent meals, monitor blood glucose, no added salt..."
                  class="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:border-green-600 focus:ring-2 focus:ring-green-100 outline-none text-sm resize-none transition-all"
                ></textarea>
              </div>
            </div>

            <!-- Right Side: Sticky Calorie Ring & BMI-Based Target Panel -->
            <div class="md:w-1/3 bg-gray-50/80 p-5 flex flex-col items-center shrink-0 overflow-y-auto border-l border-gray-150">
              <h3 class="text-xs font-black text-gray-800 w-full text-center uppercase tracking-wider">DAILY CALORIE TARGET</h3>

              <!-- BMI Category Badge (Prominent) -->
              <div class="mt-2 mb-4 flex justify-center w-full">
                <span 
                  class="inline-flex items-center px-3 py-1 rounded-full text-xs font-bold shadow-2xs border"
                  :class="patientBmiInfo.colorClass"
                >
                  <span class="mr-1.5">🌱</span> BMI Category: {{ patientBmiInfo.label }}
                </span>
              </div>
              
              <!-- Circular Gauge + Edit Target Button (Side by side as shown in mockup) -->
              <div class="flex items-center justify-center space-x-3 w-full mb-3">
                <div class="relative w-36 h-36 shrink-0">
                  <!-- SVG Ring -->
                  <svg class="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
                    <circle cx="50" cy="50" r="40" stroke="#E5E7EB" stroke-width="8" fill="none" />
                    <circle 
                      cx="50" cy="50" r="40" 
                      :stroke="calorieRingColor" 
                      stroke-width="8" 
                      fill="none" 
                      stroke-linecap="round"
                      :stroke-dasharray="251.2"
                      :stroke-dashoffset="251.2 - (251.2 * Math.min(100, caloriePercent)) / 100"
                      class="transition-all duration-700 ease-out" 
                    />
                  </svg>
                  <div class="absolute inset-0 flex flex-col items-center justify-center text-center">
                    <span class="text-2xl font-black tracking-tight text-gray-900 leading-none">
                      {{ currentCalorieTarget.toLocaleString() }}
                    </span>
                    <span class="text-[10px] text-gray-500 font-bold uppercase mt-1">KCAL / day</span>
                  </div>
                </div>

                <!-- Edit Target Button (Authorized Dietitians only) -->
                <div v-if="isAuthorizedDietitian" class="shrink-0">
                  <button
                    type="button"
                    @click="openEditCalorieTargetModal"
                    class="inline-flex items-center space-x-1.5 px-3 py-2 rounded-xl text-xs font-bold text-blue-700 bg-blue-50 hover:bg-blue-100 border border-blue-200 transition-all cursor-pointer shadow-2xs hover:shadow-xs active:scale-95"
                    title="Edit Daily Calorie Target"
                  >
                    <Pencil :size="13" />
                    <span>Edit Target</span>
                  </button>
                </div>
              </div>

              <!-- Target Source & Clinical Status Card -->
              <div 
                class="w-full p-2.5 rounded-xl text-[11px] leading-tight mb-4 border transition-colors"
                :class="calorieTargetSource === 'manual' ? 'bg-blue-50/90 border-blue-200 text-blue-950' : 'bg-emerald-50/90 border-emerald-200 text-emerald-950'"
              >
                <div class="flex items-start space-x-1.5">
                  <span v-if="calorieTargetSource === 'manual'" class="shrink-0 text-blue-600 font-bold text-xs">✏️</span>
                  <CheckCircle v-else :size="14" class="shrink-0 text-emerald-600 mt-0.5" />
                  <div class="min-w-0">
                    <p class="font-bold">
                      {{ calorieTargetSource === 'manual' ? 'Manually adjusted by Dietitian.' : "Auto-assigned based on patient's BMI category." }}
                    </p>
                    <p v-if="calorieTargetSource === 'manual' && calorieTargetReason" class="text-[10px] text-blue-800/80 mt-0.5 font-medium truncate" :title="calorieTargetReason">
                      Reason: {{ calorieTargetReason }}
                    </p>
                    <p v-else class="text-[10px] text-gray-500 mt-0.5">
                      ({{ clinicalNutritionSettings.status_label }})
                    </p>
                  </div>
                </div>
              </div>

              <!-- Intake Breakdown -->
              <div class="w-full space-y-2.5 mb-4 bg-white p-3.5 rounded-xl border border-gray-200 shadow-2xs">
                <div class="flex justify-between items-center text-xs">
                  <span class="text-gray-600 font-medium flex items-center">
                    <span class="w-2 h-2 rounded-full bg-yellow-400 mr-2"></span>Breakfast
                  </span>
                  <span class="font-bold text-gray-900">{{ bCals }} kcal</span>
                </div>
                <div class="flex justify-between items-center text-xs">
                  <span class="text-gray-600 font-medium flex items-center">
                    <span class="w-2 h-2 rounded-full bg-orange-400 mr-2"></span>Lunch
                  </span>
                  <span class="font-bold text-gray-900">{{ lCals }} kcal</span>
                </div>
                <div class="flex justify-between items-center text-xs">
                  <span class="text-gray-600 font-medium flex items-center">
                    <span class="w-2 h-2 rounded-full bg-blue-400 mr-2"></span>Dinner
                  </span>
                  <span class="font-bold text-gray-900">{{ dCals }} kcal</span>
                </div>
                <div class="border-t border-gray-100 pt-2 flex justify-between text-xs font-black">
                  <span class="text-gray-900">Total Intake</span>
                  <span :class="calorieTextColor">{{ totalCalories }} kcal</span>
                </div>
              </div>
              
              <!-- Cost & Clinical Warnings -->
              <div class="w-full mt-auto">
                <div class="flex items-center justify-between px-3.5 py-2.5 rounded-xl mb-2.5 shadow-2xs border" :class="modalForm.totalCost > budgetLimit ? 'bg-rose-50 border-rose-200' : 'bg-emerald-50 border-emerald-200'">
                  <span class="text-xs font-bold uppercase tracking-wider" :class="modalForm.totalCost > budgetLimit ? 'text-rose-900' : 'text-emerald-900'">DAILY COST</span>
                  <span class="text-base font-black" :class="modalForm.totalCost > budgetLimit ? 'text-rose-700' : 'text-emerald-700'">₱{{ modalForm.totalCost.toFixed(2) }}</span>
                </div>
                <div v-if="modalForm.totalCost > budgetLimit" class="mb-2.5 p-2 bg-rose-50 border border-rose-200 rounded-lg text-rose-800 text-xs font-bold flex items-start gap-1.5 shadow-2xs">
                  <AlertCircle :size="15" class="shrink-0 mt-0.5 text-rose-600" />
                  <span>Budget limit of ₱{{ budgetLimit.toFixed(2) }} exceeded! Cannot assign meal. Please adjust portions or choose lower cost dishes.</span>
                </div>
                <div v-else-if="modalForm.date < today" class="mb-2.5 p-2 bg-amber-50 border border-amber-200 rounded-lg text-amber-800 text-xs font-bold flex items-start gap-1.5 shadow-2xs">
                  <AlertTriangle :size="15" class="shrink-0 mt-0.5 text-amber-600" />
                  <span>Cannot assign meals for a past date. Please select today or a future date.</span>
                </div>
                <!-- Conflict Warning Banner (Allergies OR Dietary Restrictions) -->
                <div v-if="activeDishConflictsReason" class="mb-2.5 p-2.5 bg-red-50 border-2 border-red-300 rounded-xl text-red-950 text-xs font-semibold flex items-start gap-2 shadow-2xs leading-relaxed">
                  <ShieldAlert :size="16" class="shrink-0 mt-0.5 text-red-600" />
                  <div class="whitespace-pre-line leading-relaxed text-left font-bold">{{ activeDishConflictsReason }}</div>
                </div>

                <div v-else-if="mealValidationMessage" class="mb-2.5 p-2 bg-amber-50 border border-amber-300 rounded-lg text-amber-900 text-xs font-semibold flex items-start gap-1.5 shadow-2xs leading-relaxed">
                  <AlertTriangle :size="15" class="shrink-0 mt-0.5 text-amber-600" />
                  <span>{{ mealValidationMessage }}</span>
                </div>
                <p class="text-[11px] text-center font-bold px-2 py-1.5 rounded-lg border" :class="calorieMessageStyle">{{ calorieMessage }}</p>
              </div>
            </div>
          </div>

          <!-- Footer -->
          <div class="p-4 border-t border-gray-100 bg-white shrink-0">

            <!-- Non-blocking Ingredient Safety Advisory Banner -->
            <div v-if="activeDishReviewAdvisory && !modalError" class="flex items-center justify-between gap-3 px-3.5 py-2.5 bg-amber-50 border border-amber-300 rounded-xl text-xs text-amber-900 shadow-2xs mb-2">
              <div class="flex items-start space-x-2">
                <AlertCircle :size="16" class="shrink-0 text-amber-600 mt-0.5" />
                <div class="text-left font-medium leading-relaxed">
                  <span class="font-bold">Ingredient review needed:</span> {{ activeDishReviewAdvisory.ingredients.join(', ') }} has no recorded dietary restrictions.
                  <span class="text-amber-700 text-[11px] block mt-0.5">Treated as unrestricted by default. You may review and acknowledge safety below.</span>
                </div>
              </div>
              <button
                type="button"
                @click="acknowledgeAdvisoryReview(activeDishReviewAdvisory.ingredients)"
                :disabled="isAcknowledgingReview"
                class="px-2.5 py-1.5 bg-amber-600 hover:bg-amber-700 text-white rounded-lg font-bold text-[11px] shrink-0 transition-colors shadow-2xs cursor-pointer"
              >
                {{ isAcknowledgingReview ? 'Saving...' : '✓ Acknowledge & Verify' }}
              </button>
            </div>

            <div v-if="modalError" class="flex items-start space-x-2.5 px-3.5 py-2.5 bg-red-50 border border-red-300 rounded-xl text-xs text-red-900 font-medium shadow-2xs mb-2">
              <AlertCircle :size="16" class="shrink-0 text-red-600 mt-0.5" />
              <div class="whitespace-pre-line leading-relaxed font-semibold text-left">{{ modalError }}</div>
            </div>

            <div v-if="modalSuccess" class="flex items-center space-x-2 px-3 py-2 bg-green-50 border border-green-200 rounded-lg text-sm text-green-800 mb-2">
              <CheckCircle :size="14" /><span>Meal assigned successfully!</span>
            </div>

            <div class="flex justify-end space-x-3 pt-1">
              <button @click="closeModal" :disabled="isSavingMeal" class="px-5 py-2 bg-gray-100 text-gray-700 rounded-lg font-semibold hover:bg-gray-200 text-sm disabled:opacity-50">Cancel</button>
              <button 
                @click="handleModalSubmit" 
                :disabled="isSavingMeal || isMealLocked || modalForm.totalCost > budgetLimit || modalForm.date < today || isMealPlanInvalid || !!activeDishConflictsReason" 
                class="px-5 py-2 text-white rounded-lg font-bold flex items-center space-x-2 text-sm shadow-sm transition-colors" 
                :class="(isSavingMeal || isMealLocked || modalForm.totalCost > budgetLimit || modalForm.date < today || isMealPlanInvalid || !!activeDishConflictsReason) ? 'bg-gray-400 cursor-not-allowed text-gray-200' : 'bg-green-600 hover:bg-green-700'"
              >
                <span v-if="isSavingMeal" class="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin"></span>
                <Save v-else :size="16" />
                <span>{{ isSavingMeal ? (editingMeal ? 'Updating...' : 'Assigning...') : (editingMeal ? 'Update Meals' : 'Assign Meals') }}</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </transition>

    <!-- Patient Medical Profile Modal (STRICTLY READ-ONLY) -->
    <transition name="fade">
      <div v-if="isProfileModalOpen" @click="closePatientProfile" class="fixed inset-0 z-[60] flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
        <div class="bg-white rounded-2xl shadow-xl w-full max-w-3xl max-h-[90vh] overflow-hidden flex flex-col" @click.stop>
          
          <!-- Header -->
          <div class="px-6 py-5 border-b border-gray-150 flex justify-between items-center bg-gray-50 shrink-0">
            <div class="flex items-center space-x-3">
              <div class="w-10 h-10 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center font-bold">
                <User :size="20" />
              </div>
              <div>
                <div class="flex items-center space-x-2">
                  <h2 class="text-xl font-bold text-gray-900">Patient Medical Profile</h2>
                  <span class="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold bg-blue-100 text-blue-800 border border-blue-200">
                    <Lock :size="10" class="mr-1" /> Read-Only
                  </span>
                </div>
                <p class="text-xs text-gray-500 mt-0.5 font-semibold">
                  {{ viewingPatient?.name }} • ID: {{ viewingPatient?.id }} • {{ viewingPatient?.ward || viewingPatient?.room }}
                </p>
              </div>
            </div>
            <button @click="closePatientProfile" class="text-gray-400 hover:text-gray-600 transition-colors p-2 rounded-full hover:bg-gray-100">
              <X :size="22" />
            </button>
          </div>

          <!-- Body -->
          <div class="px-6 py-6 overflow-y-auto flex-1 bg-gray-50/40 space-y-6">
            
            <!-- Doctor's Orders (PROMINENT) -->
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
                  <span v-if="viewingPrescription" class="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-300">
                    ✓ Active Physician Order
                  </span>
                  <button 
                    v-if="viewingPrescription"
                    type="button"
                    @click="assignMealFromProfileModal"
                    class="hidden sm:inline-flex items-center px-3 py-1 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-lg shadow-2xs hover:shadow-xs transition-colors cursor-pointer"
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

              <div v-if="viewingPrescription" class="space-y-4">
                <div class="p-4 bg-emerald-50/80 border border-emerald-200 rounded-xl">
                  <span class="text-[10px] font-bold text-emerald-600 uppercase tracking-wide">Primary Diet Prescription</span>
                  <h4 class="text-lg font-black text-emerald-950 mt-0.5">
                    {{ viewingPrescription.dietType }}
                  </h4>
                  <div class="mt-2 pt-2 border-t border-emerald-100 flex items-center justify-between text-[11px] text-emerald-800">
                    <span>Attending: <strong>Dr. {{ viewingPrescription?.doctorName || viewingPatient?.physician || 'Not assigned' }}</strong></span>
                    <span class="font-semibold text-emerald-700 flex items-center">
                      <Lock :size="11" class="mr-1" /> Read-Only
                    </span>
                  </div>
                </div>

                <!-- Allergies -->
                <div class="p-4 bg-red-50 border-2 border-red-200 rounded-xl">
                  <span class="text-xs font-bold text-red-800 flex items-center mb-2">
                    <AlertTriangle :size="14" class="mr-1.5 text-red-600" />
                    Patient Allergies (Dishes Strictly Blocked):
                  </span>
                  <div v-if="viewingPrescriptionAllergies.length > 0" class="flex flex-wrap gap-2">
                    <span 
                      v-for="allergy in viewingPrescriptionAllergies" 
                      :key="allergy" 
                      class="inline-flex items-center px-3 py-1 rounded-full text-xs font-black bg-red-100 text-red-800 border border-red-300 shadow-2xs"
                    >
                      🚫 {{ allergy }}
                    </span>
                  </div>
                  <p v-else class="text-xs text-gray-500 italic">No specific food allergies reported.</p>
                </div>

                <!-- Dietary Restrictions -->
                <div class="p-4 bg-amber-50/80 border border-amber-200 rounded-xl">
                  <span class="text-xs font-bold text-amber-900 flex items-center mb-2">
                    <AlertCircle :size="14" class="mr-1.5 text-amber-600" />
                    Dietary Restrictions:
                  </span>
                  <div v-if="viewingPrescriptionRestrictions.length > 0" class="flex flex-wrap gap-2">
                    <span 
                      v-for="restriction in viewingPrescriptionRestrictions" 
                      :key="restriction" 
                      class="inline-flex items-center px-3 py-1 rounded-full text-xs font-bold bg-amber-100 text-amber-900 border border-amber-300"
                    >
                      ⚠️ {{ restriction }}
                    </span>
                  </div>
                  <p v-else class="text-xs text-gray-500 italic">No dietary restrictions specified.</p>
                </div>

                <!-- Medical Orders & Feeding Instructions -->
                <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div class="p-4 bg-gray-50 border border-gray-200 rounded-xl">
                    <span class="text-[10px] font-bold text-gray-500 uppercase tracking-wide block mb-1">Physician Medical Orders</span>
                    <p class="text-xs font-medium text-gray-800 italic leading-relaxed">{{ viewingPrescription.medicalOrders || 'None recorded.' }}</p>
                  </div>
                  <div class="p-4 bg-gray-50 border border-gray-200 rounded-xl">
                    <span class="text-[10px] font-bold text-gray-500 uppercase tracking-wide block mb-1">Feeding Instructions</span>
                    <p class="text-xs font-medium text-gray-800 italic leading-relaxed">{{ viewingPrescription.feedingInstructions || 'Standard portion sizes.' }}</p>
                  </div>
                </div>
              </div>

              <div v-else class="p-4 bg-amber-50 border border-amber-300 rounded-xl text-amber-900">
                <p class="text-xs font-bold">No active diet prescription ordered yet by the physician.</p>
                <p class="text-[11px] text-amber-800 mt-1 italic">Dietary staff only have read-only access. Defaulting to Regular Diet until physician orders.</p>
              </div>
            </section>

            <!-- Clinical & Anthropometric Data -->
            <section class="bg-white rounded-2xl p-5 border border-gray-200 shadow-sm space-y-4">
              <h3 class="text-xs font-black text-gray-800 uppercase tracking-wider flex items-center">
                <span class="w-2 h-2 rounded-full bg-blue-500 mr-2"></span>
                Clinical & Anthropometric Data
              </h3>
              <div class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                <div class="sm:col-span-2 p-3 bg-gray-50 rounded-xl border border-gray-100">
                  <span class="block text-[10px] font-bold text-gray-400 uppercase tracking-wide">Attending Physician</span>
                  <p class="font-bold text-gray-900 mt-0.5">{{ viewingPatient?.physician || 'Not assigned' }}</p>
                </div>
                <div class="sm:col-span-2 p-3 bg-amber-50/70 rounded-xl border border-amber-200">
                  <span class="block text-[10px] font-bold text-amber-700 uppercase tracking-wide">Chief Complaint (Symptoms) *</span>
                  <p class="font-bold text-amber-950 mt-0.5">{{ viewingPatient?.chiefComplaint || 'None Reported' }}</p>
                </div>
                <div class="sm:col-span-2 p-3 bg-emerald-50/70 rounded-xl border border-emerald-200">
                  <span class="block text-[10px] font-bold text-emerald-700 uppercase tracking-wide">Primary Admitting Diagnosis *</span>
                  <p class="font-bold text-emerald-950 mt-0.5">{{ viewingPatient?.condition || 'Under observation' }}</p>
                </div>
                <div class="sm:col-span-2 p-3 bg-gray-50 rounded-xl border border-gray-200">
                  <span class="block text-[10px] font-bold text-gray-500 uppercase tracking-wide">Co-morbidities (Underlying Conditions)</span>
                  <p class="font-bold text-gray-900 mt-0.5">{{ viewingPatient?.comorbidities || 'None Reported' }}</p>
                </div>
                <div class="p-3 bg-gray-50 rounded-xl border border-gray-100">
                  <span class="block text-[10px] font-bold text-gray-400 uppercase tracking-wide">Height</span>
                  <p class="font-bold text-gray-800 mt-0.5">{{ viewingPatient?.height ? viewingPatient.height + ' cm' : 'Not recorded' }}</p>
                </div>
                <div class="p-3 bg-gray-50 rounded-xl border border-gray-100">
                  <span class="block text-[10px] font-bold text-gray-400 uppercase tracking-wide">Weight</span>
                  <p class="font-bold text-gray-800 mt-0.5">{{ viewingPatient?.weight ? viewingPatient.weight + ' kg' : 'Not recorded' }}</p>
                </div>
                <div class="p-3 bg-gray-50 rounded-xl border border-gray-100">
                  <span class="block text-[10px] font-bold text-gray-400 uppercase tracking-wide">Calculated BMI</span>
                  <div v-if="calculateBMI(viewingPatient?.height, viewingPatient?.weight)" class="flex items-center space-x-1.5 mt-0.5">
                    <span class="font-black text-gray-900">{{ calculateBMI(viewingPatient?.height, viewingPatient?.weight).value }}</span>
                    <span class="text-[10px] font-bold px-1.5 py-0.2 rounded" :class="calculateBMI(viewingPatient?.height, viewingPatient?.weight).colorClass">
                      {{ calculateBMI(viewingPatient?.height, viewingPatient?.weight).label }}
                    </span>
                  </div>
                  <p v-else class="text-xs text-gray-400 italic mt-0.5">N/A</p>
                </div>
                <div class="p-3 bg-gray-50 rounded-xl border border-gray-100">
                  <span class="block text-[10px] font-bold text-gray-400 uppercase tracking-wide">Blood Type</span>
                  <p class="font-bold text-red-700 mt-0.5">{{ viewingPatient?.bloodType || 'N/A' }}</p>
                </div>
              </div>
            </section>

            <!-- Ward & Admission Record -->
            <section class="bg-white rounded-2xl p-5 border border-gray-200 shadow-sm space-y-4">
              <h3 class="text-xs font-black text-gray-800 uppercase tracking-wider flex items-center">
                <span class="w-2 h-2 rounded-full bg-green-500 mr-2"></span>
                Ward & Admission Record
              </h3>
              <div class="grid grid-cols-1 sm:grid-cols-3 gap-4 text-sm">
                <div class="p-3 bg-gray-50 rounded-xl border border-gray-100">
                  <span class="block text-[10px] font-bold text-gray-400 uppercase tracking-wide">Ward / Room</span>
                  <p class="font-bold text-green-700 mt-0.5">{{ viewingPatient?.ward || viewingPatient?.room || 'N/A' }}</p>
                </div>
                <div class="p-3 bg-gray-50 rounded-xl border border-gray-100">
                  <span class="block text-[10px] font-bold text-gray-400 uppercase tracking-wide">Date & Time Admitted</span>
                  <p class="font-bold text-gray-800 mt-0.5">{{ viewingPatient ? formatDate(viewingPatient.admissionDate) : '' }}</p>
                </div>
                <div class="p-3 bg-gray-50 rounded-xl border border-gray-100">
                  <span class="block text-[10px] font-bold text-gray-400 uppercase tracking-wide">Status</span>
                  <p class="font-semibold text-gray-800 mt-0.5">{{ viewingPatient?.admissionType || 'Regular' }} ({{ viewingPatient?.status }})</p>
                </div>
              </div>
            </section>
          </div>

          <!-- Footer -->
          <div class="p-4 border-t border-gray-150 bg-white flex justify-between items-center shrink-0">
            <div class="flex items-center space-x-2 text-xs text-gray-500">
              <ShieldCheck :size="16" class="text-emerald-600 shrink-0" />
              <span><strong>Read-Only Clinical View:</strong> Dietitians cannot alter physician prescriptions or medical diagnoses.</span>
            </div>
            <div class="flex items-center space-x-3">
              <button
                type="button"
                @click="closePatientProfile"
                class="px-5 py-2.5 bg-gray-100 hover:bg-gray-200 text-gray-700 text-xs font-bold rounded-xl transition-colors cursor-pointer"
              >
                Close View
              </button>
              <button
                v-if="!viewingPrescription"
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
                @click="assignMealFromProfileModal"
                class="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl transition-colors flex items-center space-x-1.5 shadow-sm cursor-pointer"
              >
                <Utensils :size="14" />
                <span>Assign Meals for this Patient</span>
              </button>
            </div>
          </div>

        </div>
      </div>
    </transition>
    <!-- Proceed to Bulk Production Confirmation Modal (Yes/No Confirmation) -->
    <transition name="fade">
      <div 
        v-if="isProceedBulkModalOpen" 
        class="fixed inset-0 z-[9999] flex items-center justify-center bg-black/60 backdrop-blur-xs p-4" style="z-index: 9999 !important;"
        @click.self="isProceedBulkModalOpen = false"
      >
        <div class="bg-white rounded-2xl shadow-2xl max-w-md w-full overflow-hidden border border-gray-150 animate-scale-up" @click.stop>
          <!-- Modal Header -->
          <div class="p-5 bg-gradient-to-r from-emerald-50 via-teal-50 to-green-50 border-b border-emerald-100 flex items-center justify-between">
            <div class="flex items-center space-x-3">
              <div class="w-10 h-10 rounded-xl bg-emerald-600 text-white flex items-center justify-center shadow-xs shrink-0">
                <UtensilsCrossed :size="20" />
              </div>
              <div>
                <h3 class="text-base font-bold text-gray-900 leading-tight">Proceed to Bulk Production?</h3>
                <p class="text-xs text-gray-500 mt-0.5">Step 2: Group Meal Preparation</p>
              </div>
            </div>
            <button 
              type="button" 
              @click="isProceedBulkModalOpen = false" 
              class="text-gray-400 hover:text-gray-600 p-1 rounded-lg hover:bg-white/80 transition-colors cursor-pointer"
            >
              <X :size="20" />
            </button>
          </div>

          <!-- Modal Body -->
          <div class="p-5 space-y-4">
            <p class="text-sm text-gray-700 leading-relaxed">
              Are you sure you want to proceed to <strong>Step 2: Bulk Production</strong>?
            </p>

            <!-- Status Card -->
            <div class="p-3.5 bg-gray-50 rounded-xl border border-gray-200/80 space-y-2 text-xs">
              <div class="flex items-center justify-between">
                <span class="text-gray-600 font-medium">Individually Assigned (Step 1):</span>
                <span class="font-bold text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-200">
                  {{ assignedIndividualCount }} of {{ activeInpatientsCount }} Patients
                </span>
              </div>
              <div class="flex items-center justify-between">
                <span class="text-gray-600 font-medium">Remaining for Bulk Production:</span>
                <span class="font-bold text-blue-800 bg-blue-50 px-2 py-0.5 rounded-md border border-blue-200">
                  {{ Math.max(0, activeInpatientsCount - assignedIndividualCount) }} Patients
                </span>
              </div>
            </div>

            <div class="p-3 bg-amber-50 rounded-xl border border-amber-200/80 flex items-start space-x-2.5 text-xs text-amber-900">
              <ShieldCheck :size="16" class="text-amber-600 shrink-0 mt-0.5" />
              <p class="leading-relaxed">
                Existing individual meal assignments will be <strong>strictly protected and preserved</strong> without duplicates.
              </p>
            </div>
          </div>

          <!-- Modal Footer (Yes / No Actions) -->
          <div class="p-4 bg-gray-50 border-t border-gray-100 flex items-center justify-end space-x-2.5">
            <button
              type="button"
              @click="isProceedBulkModalOpen = false"
              class="px-4 py-2 rounded-xl text-xs font-bold text-gray-700 bg-white hover:bg-gray-100 border border-gray-200 transition-colors cursor-pointer shadow-2xs"
            >
              No, Stay on Step 1
            </button>
            <button
              type="button"
              @click="confirmProceedToBulk"
              class="px-5 py-2 rounded-xl text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 shadow-sm transition-all duration-150 active:scale-95 cursor-pointer flex items-center space-x-1.5"
            >
              <span>Yes, Proceed to Bulk Production</span>
              <ChevronRight :size="15" />
            </button>
          </div>
        </div>
      </div>
    </transition>

    <!-- Edit Daily Calorie Target Modal (Matching Mockup Image) -->
    <transition name="fade">
      <div
        v-if="isEditTargetModalOpen"
        class="fixed inset-0 z-[70] flex items-center justify-center bg-black/60 backdrop-blur-xs p-4"
        @click.self="closeEditTargetModal"
      >
        <div class="bg-white rounded-2xl shadow-2xl max-w-lg w-full overflow-hidden border border-gray-150 animate-scale-up" @click.stop>
          <!-- Modal Header -->
          <div class="px-5 py-4 border-b border-gray-150 flex items-center justify-between bg-white">
            <div class="flex items-center space-x-2.5">
              <div class="w-8 h-8 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
                <Pencil :size="16" />
              </div>
              <h3 class="text-base font-bold text-gray-900">Edit Daily Calorie Target</h3>
            </div>
            <button
              type="button"
              @click="closeEditTargetModal"
              class="text-gray-400 hover:text-gray-600 p-1 rounded-lg hover:bg-gray-100 transition-colors cursor-pointer"
            >
              <X :size="18" />
            </button>
          </div>

          <!-- Modal Body -->
          <div class="p-5 space-y-4">
            <!-- Info Notice -->
            <div class="p-3 bg-blue-50/80 rounded-xl border border-blue-100 flex items-start space-x-2.5 text-xs text-blue-900 leading-relaxed">
              <AlertCircle :size="16" class="text-blue-500 shrink-0 mt-0.5" />
              <p>
                The default calorie target is based on the patient's BMI category. You can edit the value if necessary. Please provide a reason for the adjustment.
              </p>
            </div>

            <!-- Patient -->
            <div>
              <label class="block text-xs font-bold text-gray-700 mb-1">Patient</label>
              <input
                :value="modalPatient?.name"
                type="text"
                readonly
                class="w-full px-3.5 py-2 bg-gray-50 border border-gray-200 rounded-xl text-xs font-semibold text-gray-700 outline-none select-none cursor-not-allowed"
              />
            </div>

            <!-- BMI Category -->
            <div>
              <label class="block text-xs font-bold text-gray-700 mb-1">BMI Category</label>
              <div>
                <span class="inline-flex items-center px-3 py-1 rounded-full text-xs font-bold" :class="patientBmiInfo.colorClass">
                  {{ patientBmiInfo.label }}
                </span>
              </div>
            </div>

            <!-- 2 Columns: Automatic vs Current -->
            <div class="grid grid-cols-2 gap-3">
              <div>
                <label class="block text-[10px] font-bold text-gray-500 uppercase tracking-wide mb-1">Automatic Target (from BMI)</label>
                <input
                  :value="`${originalCalorieTarget.toLocaleString()} kcal/day`"
                  type="text"
                  readonly
                  class="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl text-xs font-semibold text-gray-700 outline-none select-none cursor-not-allowed"
                />
              </div>
              <div>
                <label class="block text-[10px] font-bold text-gray-500 uppercase tracking-wide mb-1">Current Assigned Target</label>
                <input
                  :value="`${currentCalorieTarget.toLocaleString()} kcal/day`"
                  type="text"
                  readonly
                  class="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl text-xs font-semibold text-gray-700 outline-none select-none cursor-not-allowed"
                />
              </div>
            </div>

            <!-- New Target (kcal/day) -->
            <div>
              <div class="flex items-center justify-between mb-1">
                <label class="text-xs font-bold text-gray-800">
                  New Target (kcal/day) <span class="text-rose-500">*</span>
                </label>
                <span class="text-[11px] text-gray-400">
                  Allowed range: {{ clinicalNutritionSettings.min_limit?.toLocaleString() || '1,200' }} – {{ clinicalNutritionSettings.max_limit?.toLocaleString() || '3,000' }} kcal/day
                </span>
              </div>
              <input
                v-model.number="editTargetForm.newTarget"
                type="number"
                :min="clinicalNutritionSettings.min_limit || 1200"
                :max="clinicalNutritionSettings.max_limit || 3000"
                step="50"
                class="w-full px-3.5 py-2.5 border border-gray-200 rounded-xl focus:border-blue-500 focus:ring-2 focus:ring-blue-100 outline-none text-sm font-bold text-gray-900 transition-all"
                placeholder="Enter target in kcal"
              />
            </div>

            <!-- Reason for Adjustment -->
            <div>
              <div class="flex items-center justify-between mb-1">
                <label class="text-xs font-bold text-gray-800">
                  Reason for Adjustment <span class="text-rose-500" v-if="editTargetForm.newTarget !== originalCalorieTarget">*</span>
                </label>
                <span class="text-[11px] text-gray-400">
                  {{ (editTargetForm.reason || '').length }}/500
                </span>
              </div>
              <textarea
                v-model="editTargetForm.reason"
                rows="3"
                maxlength="500"
                placeholder="e.g. Patient has decreased appetite due to illness, increased catabolism, or physician prescription..."
                class="w-full px-3.5 py-2.5 border border-gray-200 rounded-xl focus:border-blue-500 focus:ring-2 focus:ring-blue-100 outline-none text-xs text-gray-800 resize-none transition-all leading-relaxed"
              ></textarea>
            </div>

            <!-- Error Notice -->
            <div v-if="editTargetError" class="p-3 bg-red-50 border border-red-200 rounded-xl text-xs font-medium text-red-700 flex items-start space-x-2">
              <AlertCircle :size="15" class="shrink-0 mt-0.5 text-red-500" />
              <span>{{ editTargetError }}</span>
            </div>
          </div>

          <!-- Modal Footer -->
          <div class="p-4 bg-gray-50 border-t border-gray-100 flex items-center justify-end space-x-2.5">
            <button
              type="button"
              @click="closeEditTargetModal"
              class="px-4 py-2 rounded-xl text-xs font-bold text-gray-700 bg-white hover:bg-gray-100 border border-gray-200 transition-colors cursor-pointer shadow-2xs"
            >
              Cancel
            </button>
            <button
              type="button"
              @click="saveCalorieTargetAdjustment"
              :disabled="isSavingTarget"
              class="px-5 py-2 rounded-xl text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 shadow-sm transition-all duration-150 active:scale-95 cursor-pointer flex items-center space-x-1.5 disabled:opacity-50"
            >
              <Save :size="14" />
              <span>{{ isSavingTarget ? 'Saving...' : 'Save Changes' }}</span>
            </button>
          </div>
        </div>
      </div>
    </transition>
  </div>
</template>

<script setup>
const emit = defineEmits(['go-to-review', 'go-to-bulk']);

import { ref, computed, onMounted, watch, nextTick } from 'vue';
import { useDataStore, getLocalDateStr } from '@/stores/dataStore';
import { useAuthStore } from '@/stores/authStore';
import { 
  ShieldAlert,
  Utensils, UtensilsCrossed, Calendar, ChevronRight, X, UserX, AlertCircle, Link as LinkIcon, AlertTriangle, UserPlus, CheckCircle, Pencil, Search, ClipboardList, Save, Eye, Lock, Stethoscope, ShieldCheck, User,
  Sunrise, Sun, Moon
} from 'lucide-vue-next';
import SearchableSelect from '@/components/common/SearchableSelect.vue';
import { 
  evaluateDishConflicts,
  checkPatientDishConflicts,
  extractPatientAllergies,
  extractPatientRestrictions
} from '@/utils/conflictChecker';
import { useToast } from '@/composables/useToast';

const props = defineProps({
  highlightPatientId: { type: [String, Number], default: null },
  hideHeader: { type: Boolean, default: false }
});

const dataStore = useDataStore();
const authStore = useAuthStore();
const toast = useToast();
const isSavingMeal = ref(false);

const searchQuery = ref('');
const isModalOpen = ref(false);
const modalSuccess = ref(false);
const modalError = ref('');
const viewingPatient = ref(null);
const isProfileModalOpen = ref(false);

const isProceedBulkModalOpen = ref(false);

// ── Calorie Target State & Clinical BMI Mapping ───────────────────────────
const currentCalorieTarget = ref(2000);
const originalCalorieTarget = ref(2000);
const calorieTargetSource = ref('automatic'); // 'automatic' | 'manual'
const calorieTargetReason = ref('');
const calorieTargetAdjustedBy = ref('');
const calorieTargetAdjustedAt = ref('');

const isEditTargetModalOpen = ref(false);
const isSavingTarget = ref(false);
const editTargetError = ref('');
const editTargetForm = ref({
  newTarget: 2000,
  reason: ''
});

const isAuthorizedDietitian = computed(() => {
  const role = authStore.currentUser?.role;
  return role === 'Dietitian' || role === 'Admissions Admin';
});

const clinicalNutritionSettings = computed(() => {
  return dataStore.clinicalNutritionSettings || {
    defaults: {
      'Underweight': 2200,
      'Healthy Weight': 2000,
      'Overweight': 1800,
      'Obesity': 1600
    },
    status: 'provisional',
    min_limit: 1200,
    max_limit: 3000,
    status_label: 'Provisional values — pending clinical approval'
  };
});

function getPatientBmiInfo(patient) {
  if (!patient || !patient.height || !patient.weight || patient.height <= 0 || patient.weight <= 0) {
    return {
      value: 'N/A',
      numericValue: null,
      category: 'Unknown',
      label: 'BMI Pending',
      colorClass: 'bg-gray-100 text-gray-700 border border-gray-200'
    };
  }
  return calculateBMI(patient.height, patient.weight) || {
    value: 'N/A',
    numericValue: null,
    category: 'Unknown',
    label: 'BMI Pending',
    colorClass: 'bg-gray-100 text-gray-700 border border-gray-200'
  };
}

const patientBmiInfo = computed(() => {
  return getPatientBmiInfo(modalPatient.value);
});

function getDefaultKcalForBmiCategory(category) {
  const defaults = clinicalNutritionSettings.value?.defaults || {
    'Underweight': 2200,
    'Healthy Weight': 2000,
    'Overweight': 1800,
    'Obesity': 1600
  };
  return defaults[category] || 2000;
}

function openEditCalorieTargetModal() {
  editTargetError.value = '';
  editTargetForm.value = {
    newTarget: currentCalorieTarget.value,
    reason: calorieTargetReason.value || ''
  };
  isEditTargetModalOpen.value = true;
}

function closeEditTargetModal() {
  isEditTargetModalOpen.value = false;
  editTargetError.value = '';
}

async function saveCalorieTargetAdjustment() {
  editTargetError.value = '';
  const val = Number(editTargetForm.value.newTarget);
  const minLimit = clinicalNutritionSettings.value?.min_limit || 1200;
  const maxLimit = clinicalNutritionSettings.value?.max_limit || 3000;

  if (isNaN(val) || val < minLimit || val > maxLimit) {
    editTargetError.value = `Target must be a valid number between ${minLimit.toLocaleString()} and ${maxLimit.toLocaleString()} kcal/day.`;
    return;
  }

  // Require reason if target differs from original automatic target
  if (val !== originalCalorieTarget.value && (!editTargetForm.value.reason || editTargetForm.value.reason.trim().length < 3)) {
    editTargetError.value = 'Please provide a clinical reason for adjusting the calorie target from the BMI default.';
    return;
  }

  isSavingTarget.value = true;
  try {
    // If meal assignment is already persisted in DB (numeric ID), save immediately via API
    const hasPersistedId = editingMeal.value?.id && !isNaN(Number(editingMeal.value.id));
    if (hasPersistedId) {
      await dataStore.updateCalorieTarget(
        editingMeal.value.id,
        val,
        editTargetForm.value.reason || 'Reset to BMI default',
        modalForm.value.date
      );
      if (editingMeal.value) {
        editingMeal.value.calorieTarget = val;
        editingMeal.value.targetSource = (val === originalCalorieTarget.value) ? 'automatic' : 'manual';
        editingMeal.value.targetAdjustmentReason = editTargetForm.value.reason || '';
      }
    }

    currentCalorieTarget.value = val;
    calorieTargetSource.value = (val === originalCalorieTarget.value) ? 'automatic' : 'manual';
    calorieTargetReason.value = editTargetForm.value.reason || '';
    calorieTargetAdjustedBy.value = authStore.currentUser?.name || 'Dietitian';
    calorieTargetAdjustedAt.value = new Date().toISOString();

    closeEditTargetModal();
    toast.success(
      'Calorie Target Updated Successfully',
      `Daily calorie target has been updated to ${val} kcal.`
    );
  } catch (err) {
    console.error('Failed to update calorie target:', err);
    editTargetError.value = err.response?.data?.message || 'Failed to update calorie target. Please try again.';
    toast.error(
      'Calorie Target Update Failed',
      'Unable to update the daily calorie target. Please try again.'
    );
  } finally {
    isSavingTarget.value = false;
  }
}


function proceedToBulk() {
  console.log('proceedToBulk called, emitting go-to-bulk');
  isProceedBulkModalOpen.value = false;
  emit('go-to-bulk');
}

function openProceedBulkConfirm() {
  proceedToBulk();
}

function confirmProceedToBulk() {
  proceedToBulk();
}

function openPatientProfile(patient) {
  if (!patient) return;
  viewingPatient.value = patient;
  isProfileModalOpen.value = true;
}

function closePatientProfile() {
  isProfileModalOpen.value = false;
  setTimeout(() => { viewingPatient.value = null; }, 200);
}

function assignMealFromProfileModal() {
  if (!viewingPatient.value) return;
  const p = viewingPatient.value;
  isProfileModalOpen.value = false;
  viewingPatient.value = null;
  const todayMeal = dataStore.mealAssignments.find(
    (m) => String(m.patientId) === String(p.id) && m.date === today
  );
  openAssignModal(p, todayMeal);
}


function formatDate(dateStr) {
  if (!dateStr) return 'Not recorded';
  try {
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) return dateStr;
    return d.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  } catch (e) {
    return dateStr || 'Not recorded';
  }
}

function formatDateTime(dateStr) {
  if (!dateStr) return 'Not recorded';
  try {
    const str = String(dateStr).includes(' ') && !String(dateStr).includes('T') ? String(dateStr).replace(' ', 'T') : dateStr;
    const d = new Date(str);
    if (isNaN(d.getTime())) return dateStr;
    return d.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  } catch (e) {
    return dateStr || 'Not recorded';
  }
}

const placeholderKeywords = ['none', 'n/a', 'na', 'nil', 'null', '-', 'none reported', 'no restrictions', 'no specific restrictions', 'no allergies', 'no known allergies', 'nka', 'nkda'];

const viewingPrescriptionAllergies = computed(() => {
  if (!viewingPrescription.value?.allergies) return [];
  const raw = Array.isArray(viewingPrescription.value.allergies)
    ? viewingPrescription.value.allergies
    : (typeof viewingPrescription.value.allergies === 'string' ? viewingPrescription.value.allergies.split(',') : []);
  return raw
    .map(s => String(s).trim())
    .filter(s => s && !placeholderKeywords.includes(s.toLowerCase()));
});

const viewingPrescriptionRestrictions = computed(() => {
  if (!viewingPrescription.value?.restrictions) return [];
  const raw = Array.isArray(viewingPrescription.value.restrictions)
    ? viewingPrescription.value.restrictions
    : (typeof viewingPrescription.value.restrictions === 'string' ? viewingPrescription.value.restrictions.split(',') : []);
  return raw
    .map(s => String(s).trim())
    .filter(s => s && !placeholderKeywords.includes(s.toLowerCase()));
});

const viewingPrescription = computed(() => {
  if (!viewingPatient.value) return null;
  return getPrescription(viewingPatient.value.id);
});

function calculateBMI(heightCm, weightKg) {
  if (!heightCm || !weightKg || heightCm <= 0 || weightKg <= 0) return null;
  const hM = heightCm / 100;
  const bmiVal = (weightKg / (hM * hM)).toFixed(1);
  const num = parseFloat(bmiVal);

  // Standard 4 Adult BMI Categories (Asian/Philippine Reference):
  // Underweight: < 18.5
  // Healthy Weight: 18.5 - 22.9
  // Overweight: 23.0 - 24.9
  // Obesity: >= 25.0
  if (num < 18.5) {
    return { value: `${bmiVal} kg/m²`, numericValue: num, category: 'Underweight', label: 'Underweight', colorClass: 'bg-blue-100 text-blue-800 border-blue-200' };
  } else if (num <= 22.9) {
    return { value: `${bmiVal} kg/m²`, numericValue: num, category: 'Healthy Weight', label: 'Healthy Weight', colorClass: 'bg-emerald-100 text-emerald-800 border-emerald-200' };
  } else if (num <= 24.9) {
    return { value: `${bmiVal} kg/m²`, numericValue: num, category: 'Overweight', label: 'Overweight', colorClass: 'bg-amber-100 text-amber-800 border-amber-200' };
  } else {
    return { value: `${bmiVal} kg/m²`, numericValue: num, category: 'Obesity', label: 'Obesity', colorClass: 'bg-red-100 text-red-800 border-red-200' };
  }
}

const modalPatient = ref(null);
const editingMeal = ref(null);

const today = getLocalDateStr();
const activeInpatientsCount = computed(() => {
  return dataStore.patients.filter(p => p.status !== 'Discharged' && p.admissionType !== 'Outpatient').length;
});

const assignedIndividualCount = computed(() => {
  const activeIds = new Set(dataStore.patients.filter(p => p.status !== 'Discharged' && p.admissionType !== 'Outpatient').map(p => p.id));
  return dataStore.mealAssignments.filter(m => 
    m.date === today && activeIds.has(m.patientId) && 
    (m.assignmentType === 'individual' || m.assignment_type === 'individual')
  ).length;
});

const budgetLimit = computed(() => dataStore.settings?.daily_budget_limit ? Number(dataStore.settings.daily_budget_limit) : 150);

const breakfastOptions = computed(() => dataStore.dishes.filter((d) => d.mealType === 'Breakfast' || d.mealType.toLowerCase() === 'all meals'));
const lunchOptions = computed(() => dataStore.dishes.filter((d) => d.mealType === 'Lunch' || d.mealType.toLowerCase() === 'all meals'));
const dinnerOptions = computed(() => dataStore.dishes.filter((d) => d.mealType === 'Dinner' || d.mealType.toLowerCase() === 'all meals'));

const modalSlots = computed(() => [
{ key: 'breakfast', name: 'Breakfast', icon: Sunrise, iconColor: 'text-amber-500', items: breakfastOptions.value, bg: 'bg-amber-50/50 border-amber-200', label: 'text-amber-900' },
{ key: 'lunch', name: 'Lunch', icon: Sun, iconColor: 'text-orange-500', items: lunchOptions.value, bg: 'bg-orange-50/50 border-orange-200', label: 'text-orange-900' },
{ key: 'dinner', name: 'Dinner', icon: Moon, iconColor: 'text-indigo-500', items: dinnerOptions.value, bg: 'bg-indigo-50/50 border-indigo-200', label: 'text-indigo-900' }]
);

const modalForm = ref({ date: today, breakfastCarb: '', breakfastProtein: '', breakfastSide: '', lunchCarb: '', lunchProtein: '', lunchSide: '', dinnerCarb: '', dinnerProtein: '', dinnerSide: '', breakfastPortion: 1.0, lunchPortion: 1.0, dinnerPortion: 1.0, breakfastCost: 0, lunchCost: 0, dinnerCost: 0, totalCost: 0, feedingInstructions: '' });

const activePatients = computed(() => dataStore.patients.filter((p) => p.status === 'Active' && p.admissionType !== 'Outpatient'));

function getPrescription(patientId) {
  return dataStore.prescriptions.find((rx) => String(rx.patientId) === String(patientId) && rx.status === 'Active');
}


const patientAllergiesList = computed(() => {
  return extractPatientAllergies(modalPatient.value, modalPrescription.value);
});

const patientRestrictionsList = computed(() => {
  return extractPatientRestrictions(modalPatient.value, modalPrescription.value);
});

// O(1) dish lookup map by name (avoids repeated O(N) Array.find across reactive computations)
const dishesByName = computed(() => {
  const map = new Map();
  for (const d of (dataStore.dishes || [])) {
    if (d && d.name) map.set(d.name, d);
  }
  return map;
});

// Single unified evaluation of all selected meal slots (eliminates duplicate conflict evaluations)
const selectedDishesEvaluation = computed(() => {
  if (!isModalOpen.value) {
    return { conflictReason: null, reviewAdvisory: null };
  }

  const selectedDishes = [
    modalForm.value.breakfastCarb, modalForm.value.breakfastProtein, modalForm.value.breakfastSide,
    modalForm.value.lunchCarb, modalForm.value.lunchProtein, modalForm.value.lunchSide,
    modalForm.value.dinnerCarb, modalForm.value.dinnerProtein, modalForm.value.dinnerSide
  ].filter(Boolean);

  if (selectedDishes.length === 0) {
    return { conflictReason: null, reviewAdvisory: null };
  }

  const uniqueSelected = [...new Set(selectedDishes)];
  const allergies = patientAllergiesList.value;
  const restrictions = patientRestrictionsList.value;
  const inventory = dataStore.inventory || [];
  const mappings = dataStore.ingredientMappings || [];
  const dishMap = dishesByName.value;

  const allAllergyConflicts = [];
  const allRestrictionConflicts = [];
  const unreviewed = new Set();

  for (const dishName of uniqueSelected) {
    const dish = dishMap.get(dishName);
    if (!dish) continue;

    const evalResult = evaluateDishConflicts(dish, allergies, restrictions, inventory, mappings);
    if (evalResult.hasHardConflict) {
      evalResult.allergyConflicts.forEach(ac => allAllergyConflicts.push(ac));
      evalResult.restrictionConflicts.forEach(rc => allRestrictionConflicts.push(rc));
    }
    (evalResult.reviewWarnings || []).forEach(w => unreviewed.add(w));
  }

  let conflictReason = null;
  if (allAllergyConflicts.length > 0 || allRestrictionConflicts.length > 0) {
    const lines = ['Cannot Assign This Dish'];
    const seenAllergies = new Set();
    allAllergyConflicts.forEach(ac => {
      const key = `${ac.requirement}-${ac.ingredients.slice().sort().join(',')}`;
      if (!seenAllergies.has(key)) {
        seenAllergies.add(key);
        lines.push(`- Allergy Conflict: ${ac.requirement} — Ingredient found: ${ac.ingredients.join(', ')}.`);
      }
    });

    const seenRestrictions = new Set();
    allRestrictionConflicts.forEach(rc => {
      const key = `${rc.requirement}-${rc.ingredients.slice().sort().join(',')}`;
      if (!seenRestrictions.has(key)) {
        seenRestrictions.add(key);
        lines.push(`- Dietary Restriction Conflict: ${rc.requirement} — Ingredient found: ${rc.ingredients.join(', ')}.`);
      }
    });

    if (lines.length > 1) {
      conflictReason = lines.join('\n');
    }
  }

  const reviewAdvisory = unreviewed.size > 0
    ? {
        ingredients: Array.from(unreviewed),
        message: `Ingredient review needed: ${Array.from(unreviewed).join(', ')} has no recorded dietary restrictions. Please review its safety information before proceeding.`
      }
    : null;

  return { conflictReason, reviewAdvisory };
});

const activeDishConflictsReason = computed(() => selectedDishesEvaluation.value.conflictReason);
const activeDishReviewAdvisory = computed(() => selectedDishesEvaluation.value.reviewAdvisory);

const isAcknowledgingReview = ref(false);
async function acknowledgeAdvisoryReview(names) {
  if (isAcknowledgingReview.value) return;
  isAcknowledgingReview.value = true;
  try {
    await dataStore.acknowledgeIngredientReview(names);
    toast.success(
      'Ingredient Mapping Saved Successfully',
      `Safety review has been recorded for ${Array.isArray(names) ? names.join(', ') : names}.`
    );
  } catch (e) {
    console.error('Failed to acknowledge review:', e);
    toast.error(
      'Ingredient Mapping Failed',
      'Unable to record the ingredient review. Please try again.'
    );
  } finally {
    isAcknowledgingReview.value = false;
  }
}

// Sync activeDishConflictsReason to modalError so it's immediately visible
watch(activeDishConflictsReason, (newReason) => {
  if (newReason) {
    modalError.value = newReason;
  } else if (modalError.value && modalError.value.startsWith('Cannot Assign This Dish')) {
    modalError.value = '';
  }
});

const modalPrescription = computed(() => {
  if (!modalPatient.value) return null;
  return dataStore.prescriptions.find((p) => String(p.patientId) === String(modalPatient.value.id) && p.status === 'Active');
});

const tableData = computed(() => {
  return activePatients.value.map((patient) => {
    const prescription = dataStore.prescriptions.find((rx) => String(rx.patientId) === String(patient.id) && rx.status === 'Active');
    const todayMeal = dataStore.mealAssignments.find((m) => String(m.patientId) === String(patient.id) && m.date === today);
    const allergiesList = extractPatientAllergies(patient, prescription);
    const restrictionsList = extractPatientRestrictions(patient, prescription);
    return { patient, prescription, todayMeal, allergiesList, restrictionsList };
  });
});

const filteredTableData = computed(() => {
  let list = tableData.value;
  const q = searchQuery.value.toLowerCase();
  if (q) {
    list = list.filter((item) =>
      item.patient.name.toLowerCase().includes(q) ||
      (item.patient.ward || item.patient.room || '').toLowerCase().includes(q) ||
      item.patient.condition.toLowerCase().includes(q) ||
      (item.prescription?.dietType ?? '').toLowerCase().includes(q) ||
      item.allergiesList.some(a => a.toLowerCase().includes(q)) ||
      item.restrictionsList.some(r => r.toLowerCase().includes(q))
    );
  }
  return [...list].sort((a, b) => {
    const timeA = a.patient.updatedAt ? new Date(a.patient.updatedAt).getTime() : (a.patient.createdAt ? new Date(a.patient.createdAt).getTime() : 0);
    const timeB = b.patient.updatedAt ? new Date(b.patient.updatedAt).getTime() : (b.patient.createdAt ? new Date(b.patient.createdAt).getTime() : 0);
    return timeB - timeA;
  });
});

// Helper to detect allergen conflicts
function isDishAllergenConflict(dish, allergies) {
  return checkPatientDishConflicts(dish, allergies, [], dataStore.inventory || []);
}

function getComponentOptions(opts, componentType) {
  // 1. Initial filter by component type (Carb, Viand/Protein, Side/Fruit)
  let baseOpts = opts.filter(o => o.componentType === componentType);

  // 2. CLINICAL SAFETY FILTER: Exclude ANY food that is forbidden for the patient (allergies and dietary restrictions)
  const allergies = patientAllergiesList.value;
  const restrictions = patientRestrictionsList.value;
  const inventory = dataStore.inventory || [];
  const hasRequirements = allergies.length > 0 || restrictions.length > 0;

  let safeDishes = baseOpts;
  if (hasRequirements) {
    safeDishes = baseOpts.filter(dish => {
      const evalResult = evaluateDishConflicts(dish, allergies, restrictions, inventory, dataStore.ingredientMappings || []);
      return !evalResult.hasHardConflict;
    });
  }

  // 3. Filter or prioritize by prescribed diet among the safe dishes
  if (modalPrescription.value && modalPrescription.value.dietType) {
    const prescribedDiets = modalPrescription.value.dietType.split(', ').map(d => d.trim().toLowerCase()).filter(Boolean);
    const dietFiltered = safeDishes.filter(dish => 
      (dish.dietCategories || []).some(cat => prescribedDiets.includes(cat.toLowerCase().trim()))
    );
    if (dietFiltered.length > 0) {
      safeDishes = dietFiltered;
    }
  }

  return safeDishes.map(dish => ({
    ...dish,
    hasConflict: false,
    conflictDetails: null
  }));
}

function getMealCost(opts, carb, protein, side, portion = 1.0) {
  const cCost = opts.find((m) => m.name === carb)?.cost ?? 0;
  const pCost = opts.find((m) => m.name === protein)?.cost ?? 0;
  const sCost = opts.find((m) => m.name === side)?.cost ?? 0;
  return (cCost + pCost + sCost) * portion;
}

function getMealCalories(opts, carb, protein, side, portion = 1.0) {
  const cCals = opts.find((m) => m.name === carb)?.calories ?? 0;
  const pCals = opts.find((m) => m.name === protein)?.calories ?? 0;
  const sCals = opts.find((m) => m.name === side)?.calories ?? 0;
  return Math.round((cCals + pCals + sCals) * portion);
}

function setPortion(slotKey, portion) {
  modalForm.value[`${slotKey}Portion`] = portion;
  calcModalCost();
}

function calcModalCost() {
  modalForm.value.breakfastCost = getMealCost(breakfastOptions.value, modalForm.value.breakfastCarb, modalForm.value.breakfastProtein, modalForm.value.breakfastSide, modalForm.value.breakfastPortion);
  modalForm.value.lunchCost = getMealCost(lunchOptions.value, modalForm.value.lunchCarb, modalForm.value.lunchProtein, modalForm.value.lunchSide, modalForm.value.lunchPortion);
  modalForm.value.dinnerCost = getMealCost(dinnerOptions.value, modalForm.value.dinnerCarb, modalForm.value.dinnerProtein, modalForm.value.dinnerSide, modalForm.value.dinnerPortion);
  modalForm.value.totalCost = modalForm.value.breakfastCost + modalForm.value.lunchCost + modalForm.value.dinnerCost;
}

// ── Calorie Ring Computed Properties ────────────────────────────────────
const bCals = computed(() => getMealCalories(breakfastOptions.value, modalForm.value.breakfastCarb, modalForm.value.breakfastProtein, modalForm.value.breakfastSide, modalForm.value.breakfastPortion));
const lCals = computed(() => getMealCalories(lunchOptions.value, modalForm.value.lunchCarb, modalForm.value.lunchProtein, modalForm.value.lunchSide, modalForm.value.lunchPortion));
const dCals = computed(() => getMealCalories(dinnerOptions.value, modalForm.value.dinnerCarb, modalForm.value.dinnerProtein, modalForm.value.dinnerSide, modalForm.value.dinnerPortion));

const totalCalories = computed(() => (bCals.value || 0) + (lCals.value || 0) + (dCals.value || 0));

const targetCalories = computed(() => {
  return currentCalorieTarget.value || 2000;
});

const caloriePercent = computed(() => {
  const target = targetCalories.value || 1800;
  return ((totalCalories.value || 0) / target) * 100;
});

const calorieStatus = computed(() => {
  const total = totalCalories.value || 0;
  if (total === 0) return 'empty';
  const target = targetCalories.value || 1800;
  const highThreshold = target * 1.1;
  const lowThreshold = target * 0.9;
  if (total > highThreshold) return 'over'; // +10%
  if (total < lowThreshold) return 'under'; // -10%
  return 'target'; // within ±10%
});

const calorieRingColor = computed(() => {
  switch(calorieStatus.value) {
    case 'over': return '#EF4444'; // red-500
    case 'under': return '#F59E0B'; // amber-500
    case 'target': return '#10B981'; // emerald-500
    default: return '#E5E7EB'; // gray-200
  }
});

const calorieTextColor = computed(() => {
  switch(calorieStatus.value) {
    case 'over': return 'text-red-600';
    case 'under': return 'text-amber-600';
    case 'target': return 'text-emerald-600';
    default: return 'text-gray-400';
  }
});

const calorieMessageStyle = computed(() => {
  switch(calorieStatus.value) {
    case 'over': return 'bg-red-50 border-red-200 text-red-700';
    case 'under': return 'bg-amber-50 border-amber-200 text-amber-700';
    case 'target': return 'bg-emerald-50 border-emerald-200 text-emerald-700';
    default: return 'bg-gray-100 border-gray-200 text-gray-500';
  }
});

const calorieMessage = computed(() => {
  switch(calorieStatus.value) {
    case 'over': return '⚠️ Over calorie target. Consider 0.8x portions.';
    case 'under': return '⚠️ Under calorie target. Consider 1.2x portions.';
    case 'target': return '✅ Within target range.';
    default: return 'Assign meals to see calories.';
  }
});

const isMealLocked = computed(() => {
  if (!editingMeal.value) return false;
  const m = editingMeal.value;
  return m.status === 'preparing' || m.status === 'ready' || m.status === 'served' || m.breakfastStatus === 'ready' || m.lunchStatus === 'ready' || m.dinnerStatus === 'ready';
});

const purchasingComplete = computed(() => {
  if (!modalForm.value.date) return false;
  if (!dataStore.stockMovementLogs) return false;
  return dataStore.stockMovementLogs.some(log => {
    const logDate = getLocalDateStr(new Date(log.timestamp));
    return logDate === modalForm.value.date && log.action === 'Stock In';
  });
});

const mealWarningMessage = computed(() => {
  if (isMealLocked.value) {
    return 'This meal has already been produced or served by the kitchen. Editing is locked to prevent inventory discrepancies. Please contact Admin if you need to void it.';
  }
  if (purchasingComplete.value && editingMeal.value) {
    return 'Warning: The Purchasing Officer has already stocked in ingredients for today. Changing this meal will require them to make an additional purchase for the new ingredients.';
  }
  return '';
});

const incompleteMealReason = computed(() => {
  const hasAnyDish = !!(
    modalForm.value.breakfastCarb || modalForm.value.breakfastProtein || modalForm.value.breakfastSide ||
    modalForm.value.lunchCarb || modalForm.value.lunchProtein || modalForm.value.lunchSide ||
    modalForm.value.dinnerCarb || modalForm.value.dinnerProtein || modalForm.value.dinnerSide
  );
  if (!hasAnyDish) {
    return 'Cannot assign meals: No meals selected. Please select dishes for Breakfast, Lunch, and Dinner.';
  }

  const missingParts = [];
  if (!modalForm.value.breakfastCarb && !modalForm.value.breakfastProtein) {
    missingParts.push('Breakfast (unassigned)');
  } else if (!modalForm.value.breakfastCarb) {
    missingParts.push('Breakfast Carb');
  } else if (!modalForm.value.breakfastProtein) {
    missingParts.push('Breakfast Viand');
  }

  if (!modalForm.value.lunchCarb && !modalForm.value.lunchProtein) {
    missingParts.push('Lunch (unassigned)');
  } else if (!modalForm.value.lunchCarb) {
    missingParts.push('Lunch Carb');
  } else if (!modalForm.value.lunchProtein) {
    missingParts.push('Lunch Viand');
  }

  if (!modalForm.value.dinnerCarb && !modalForm.value.dinnerProtein) {
    missingParts.push('Dinner (unassigned)');
  } else if (!modalForm.value.dinnerCarb) {
    missingParts.push('Dinner Carb');
  } else if (!modalForm.value.dinnerProtein) {
    missingParts.push('Dinner Viand');
  }

  if (missingParts.length > 0) {
    return `Cannot assign meals: Incomplete meal plan. Missing: ${missingParts.join(', ')}. Each meal (Breakfast, Lunch, Dinner) requires both a Carb and a Viand.`;
  }

  return null;
});

const isMealPlanIncomplete = computed(() => !!incompleteMealReason.value);

const duplicateViandReason = computed(() => {
  const bP = modalForm.value.breakfastProtein?.trim();
  const lP = modalForm.value.lunchProtein?.trim();
  const dP = modalForm.value.dinnerProtein?.trim();

  // 1. Same-Day Duplicate Viand Check (Breakfast vs Lunch vs Dinner)
  const duplicates = [];
  if (bP && lP && bP.toLowerCase() === lP.toLowerCase()) {
    duplicates.push(`Breakfast and Lunch ("${bP}")`);
  }
  if (lP && dP && lP.toLowerCase() === dP.toLowerCase()) {
    duplicates.push(`Lunch and Dinner ("${lP}")`);
  }
  if (bP && dP && bP.toLowerCase() === dP.toLowerCase()) {
    duplicates.push(`Breakfast and Dinner ("${bP}")`);
  }

  if (duplicates.length > 0) {
    return `Cannot assign meals: Duplicate viand detected. The same viand is assigned to ${duplicates.join(', ')}. Hospital meal standards require distinct viands for Breakfast, Lunch, and Dinner.`;
  }

  return null;
});

function slotHasDuplicateViand(slotKey) {
  const current = modalForm.value[slotKey + 'Protein']?.trim()?.toLowerCase();
  if (!current) return false;
  const otherKeys = ['breakfast', 'lunch', 'dinner'].filter(k => k !== slotKey);
  return otherKeys.some(k => modalForm.value[k + 'Protein']?.trim()?.toLowerCase() === current);
}

const mealValidationMessage = computed(() => {
  return duplicateViandReason.value || incompleteMealReason.value;
});

const isMealPlanInvalid = computed(() => {
  return isMealPlanIncomplete.value || !!duplicateViandReason.value;
});

let closeTimeout = null;

function openAssignModal(patient, existingMeal) {
  if (closeTimeout) {
    clearTimeout(closeTimeout);
    closeTimeout = null;
  }
  modalPatient.value = patient;
  editingMeal.value = existingMeal ?? null;
  modalSuccess.value = false;
  modalError.value = '';

  // 1. Determine patient's BMI and default kcal target
  const bmi = getPatientBmiInfo(patient);
  const defaultTarget = getDefaultKcalForBmiCategory(bmi.category);

  // 2. Initialize or preserve target
  if (existingMeal?.calorieTarget) {
    currentCalorieTarget.value = parseInt(existingMeal.calorieTarget);
    originalCalorieTarget.value = existingMeal.originalCalorieTarget ? parseInt(existingMeal.originalCalorieTarget) : defaultTarget;
    calorieTargetSource.value = existingMeal.targetSource || (currentCalorieTarget.value === originalCalorieTarget.value ? 'automatic' : 'manual');
    calorieTargetReason.value = existingMeal.targetAdjustmentReason || '';
    calorieTargetAdjustedBy.value = existingMeal.adjustedBy || '';
    calorieTargetAdjustedAt.value = existingMeal.adjustedAt || '';
  } else {
    currentCalorieTarget.value = defaultTarget;
    originalCalorieTarget.value = defaultTarget;
    calorieTargetSource.value = 'automatic';
    calorieTargetReason.value = '';
    calorieTargetAdjustedBy.value = '';
    calorieTargetAdjustedAt.value = '';
  }

  modalForm.value = {
    date: existingMeal?.date ?? today,
    breakfastCarb: existingMeal?.breakfastCarb ?? '',
    breakfastProtein: existingMeal?.breakfastProtein ?? '',
    breakfastSide: existingMeal?.breakfastSide ?? '',
    lunchCarb: existingMeal?.lunchCarb ?? '',
    lunchProtein: existingMeal?.lunchProtein ?? '',
    lunchSide: existingMeal?.lunchSide ?? '',
    dinnerCarb: existingMeal?.dinnerCarb ?? '',
    dinnerProtein: existingMeal?.dinnerProtein ?? '',
    dinnerSide: existingMeal?.dinnerSide ?? '',
    breakfastPortion: existingMeal?.breakfastPortion ?? 1.0,
    lunchPortion: existingMeal?.lunchPortion ?? 1.0,
    dinnerPortion: existingMeal?.dinnerPortion ?? 1.0,
    breakfastCost: existingMeal?.breakfastCost ?? 0,
    lunchCost: existingMeal?.lunchCost ?? 0,
    dinnerCost: existingMeal?.dinnerCost ?? 0,
    totalCost: existingMeal?.totalCost ?? 0,
    feedingInstructions: existingMeal?.feedingInstructions ?? modalPrescription.value?.feedingInstructions ?? ''
  };
  isModalOpen.value = true;
}

function closeModal() {
  if (isSavingMeal.value) return;
  isModalOpen.value = false;
  if (closeTimeout) {
    clearTimeout(closeTimeout);
  }
  closeTimeout = setTimeout(() => {
    modalPatient.value = null;
    editingMeal.value = null;
    closeTimeout = null;
  }, 150);
}

function validateMealPlan(patientId, selectedDishesList, totalCost, assignDate) {
  // 🚨 Clinical Safety: Patient Allergies AND Dietary Restrictions Check (STRICT)
  if (activeDishConflictsReason.value) {
    return activeDishConflictsReason.value;
  }

  const allergies = patientAllergiesList.value;
  const restrictions = patientRestrictionsList.value;
  const inventory = dataStore.inventory || [];

  const selectedDishes = selectedDishesList
    .map(name => dataStore.dishes.find(d => d.name === name))
    .filter(Boolean);

  for (const dish of selectedDishes) {
    const conflictMsg = checkPatientDishConflicts(dish, allergies, restrictions, inventory, dataStore.ingredientMappings || []);
    if (conflictMsg) {
      return conflictMsg;
    }
  }

  // 🍽️ Rule 0: Completeness & Viand Duplicate Check (STRICT) - Prevent empty, incomplete, or repeated viand meal assignments
  if (isMealPlanInvalid.value) {
    return mealValidationMessage.value;
  }

  // 📅 Rule 1: No Past Dates (STRICT)
  const dateToCheck = assignDate || modalForm.value.date || today;
  if (dateToCheck < today) {
    return `Cannot assign meals for a past date (${dateToCheck}). Please select today (${today}) or an upcoming date.`;
  }

  // 💰 Rule 2: Budget Limit Enforcement (STRICT)
  if (totalCost > budgetLimit.value) {
    return `This meal plan costs ₱${totalCost.toFixed(2)}, which exceeds the admin daily budget limit of ₱${budgetLimit.value.toFixed(2)}. Please adjust the dishes to stay within budget.`;
  }

  // 🍽️ Prescription Rule (Dietary Category Match)
  const rx = getPrescription(patientId);
  if (rx && rx.dietType) {
    const prescribedDiets = rx.dietType.split(', ').map((d) => d.trim().toLowerCase()).filter(Boolean);
    if (prescribedDiets.length > 0) {
      for (const dish of selectedDishes) {
        const dishCats = (dish.dietCategories || []).map(c => c.trim().toLowerCase());
        const hasMatch = prescribedDiets.some(diet => dishCats.includes(diet));
        if (!hasMatch) {
          return `Cannot assign ${dish.name} because it does not match the patient's prescribed ${rx.dietType} diet. Please choose a suitable dish.`;
        }
      }
    }
  }

  return null;
}

async function handleModalSubmit() {
  if (!modalPatient.value || isSavingMeal.value) return;

  modalError.value = '';
  if (activeDishConflictsReason.value) {
    modalError.value = activeDishConflictsReason.value;
    return;
  }
  if (isMealPlanInvalid.value) {
    modalError.value = mealValidationMessage.value;
    return;
  }
  const selectedDishesList = [
    modalForm.value.breakfastCarb, modalForm.value.breakfastProtein, modalForm.value.breakfastSide,
    modalForm.value.lunchCarb, modalForm.value.lunchProtein, modalForm.value.lunchSide,
    modalForm.value.dinnerCarb, modalForm.value.dinnerProtein, modalForm.value.dinnerSide
  ];

  const errorMsg = validateMealPlan(modalPatient.value.id, selectedDishesList, modalForm.value.totalCost, modalForm.value.date);
  if (errorMsg) {
    modalError.value = errorMsg;
    return;
  }

  const wasEditing = Boolean(editingMeal.value?.id);
  const patientName = modalPatient.value.name;

  const assignment = {
    id: editingMeal.value?.id ?? `MA${String(dataStore.mealAssignments.length + 1).padStart(3, '0')}`,
    patientId: modalPatient.value.id,
    patientName: modalPatient.value.name,
    date: modalForm.value.date,
    breakfastCarb: modalForm.value.breakfastCarb || null,
    breakfastProtein: modalForm.value.breakfastProtein || null,
    breakfastSide: modalForm.value.breakfastSide || null,
    lunchCarb: modalForm.value.lunchCarb || null,
    lunchProtein: modalForm.value.lunchProtein || null,
    lunchSide: modalForm.value.lunchSide || null,
    dinnerCarb: modalForm.value.dinnerCarb || null,
    dinnerProtein: modalForm.value.dinnerProtein || null,
    dinnerSide: modalForm.value.dinnerSide || null,
    breakfastPortion: modalForm.value.breakfastPortion,
    lunchPortion: modalForm.value.lunchPortion,
    dinnerPortion: modalForm.value.dinnerPortion,
    breakfastCost: modalForm.value.breakfastCost,
    lunchCost: modalForm.value.lunchCost,
    dinnerCost: modalForm.value.dinnerCost,
    totalCost: modalForm.value.totalCost,
    status: 'pending',
    assignmentType: 'individual',
    assignment_type: 'individual',
    assignedBy: authStore.currentUser?.name ?? 'Dietitian',
    assignedAt: new Date().toISOString(),
    feedingInstructions: modalForm.value.feedingInstructions || undefined,
    bmiCategory: patientBmiInfo.value.category,
    originalCalorieTarget: originalCalorieTarget.value,
    calorieTarget: currentCalorieTarget.value,
    targetSource: calorieTargetSource.value,
    targetAdjustmentReason: calorieTargetReason.value || undefined,
    adjustedBy: calorieTargetAdjustedBy.value || undefined,
    adjustedAt: calorieTargetAdjustedAt.value || undefined
  };

  isSavingMeal.value = true;
  try {
    await dataStore.addMealAssignment(assignment);
    isSavingMeal.value = false;
    closeModal();
    if (wasEditing) {
      toast.success(
        'Meals Updated Successfully',
        "The patient's meal assignment has been successfully updated."
      );
    } else {
      toast.success(
        'Meal Assigned Successfully',
        "The patient's meal assignment has been successfully saved."
      );
    }
  } catch (err) {
    console.error('Failed to save meal assignment:', err);
    if (err?.isTimeout) {
      modalError.value = 'The request timed out before a confirmation was received. Checking current assignment status — please verify before retrying.';
      // Non-destructively reconcile state from backend so user sees if it actually saved
      dataStore.fetchMealAssignments(assignment.date);
    } else {
      modalError.value = err.response?.data?.message || (wasEditing
        ? 'Unable to update the meal assignment. Please try again.'
        : 'Unable to save the meal assignment. Please try again.');
    }
    if (wasEditing) {
      toast.error(
        'Meal Update Failed',
        'Unable to update the meal assignment. Please try again.'
      );
    } else {
      toast.error(
        'Meal Assignment Failed',
        'Unable to save the meal assignment. Please try again.'
      );
    }
  } finally {
    isSavingMeal.value = false;
  }
}

function autoOpenPatientMeal(patientId) {
  if (!patientId) return;
  const p = dataStore.patients.find((pt) => String(pt.id) === String(patientId));
  if (p) {
    const todayMeal = dataStore.mealAssignments.find(
      (m) => String(m.patientId) === String(p.id) && m.date === today
    );
    openAssignModal(p, todayMeal);
    nextTick(() => {
      const highlighted = document.querySelector('.ring-emerald-400');
      if (highlighted) highlighted.scrollIntoView({ behavior: 'smooth', block: 'center' });
    });
  }
}

// Watch store timestamp so every navigation request immediately triggers
watch(
  () => dataStore.targetAssignTimestamp,
  (ts) => {
    if (ts && dataStore.targetAssignPatientId) {
      const pid = dataStore.targetAssignPatientId;
      dataStore.clearTargetAssignPatient();
      autoOpenPatientMeal(pid);
    }
  }
);

// Watch props.highlightPatientId
watch(
  () => props.highlightPatientId,
  (newId) => {
    if (newId) {
      autoOpenPatientMeal(newId);
    }
  },
  { immediate: true }
);

onMounted(() => {
  dataStore.fetchClinicalNutritionSettings();
  if (!dataStore.settings?.daily_budget_limit) {
    dataStore.fetchSettings();
  }
  if (dataStore.targetAssignPatientId) {
    const pid = dataStore.targetAssignPatientId;
    dataStore.clearTargetAssignPatient();
    autoOpenPatientMeal(pid);
  } else if (props.highlightPatientId) {
    autoOpenPatientMeal(props.highlightPatientId);
  }
});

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
