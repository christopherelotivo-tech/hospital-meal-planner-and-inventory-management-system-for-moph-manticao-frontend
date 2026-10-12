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
              <th class="px-6 py-3 shadow-[0_1px_0_#e5e7eb]">Allergies</th>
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
              <td class="px-6 py-4 text-sm text-gray-600">{{ item.patient.ward || item.patient.room || 'N/A' }}</td>
              <td class="px-6 py-4 text-sm text-blue-600 font-medium">{{ item.patient.condition }}</td>
              <td class="px-6 py-4">
                <span v-if="item.prescription" class="inline-flex items-center text-xs font-medium text-green-700">
                  <LinkIcon :size="12" class="mr-1" />
                  {{ item.prescription.dietType }}
                </span>
                <span v-else class="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium bg-yellow-50 text-yellow-700 border border-yellow-200">
                  <AlertCircle :size="12" class="mr-1" /> Not Prescribed
                </span>
              </td>
              <td class="px-6 py-4 text-sm text-gray-600">{{ item.patientAllergies }}</td>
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
                  @click="openAssignModal(item.patient, item.todayMeal)"
                  class="inline-flex items-center space-x-1.5 px-4 py-2 rounded-lg text-sm font-bold text-white shadow-sm transition-colors"
                  :class="item.todayMeal ? 'bg-blue-600 hover:bg-blue-700' : 'bg-green-600 hover:bg-green-700'"
                >
                  <Pencil v-if="item.todayMeal" :size="14" />
                  <span>{{ item.todayMeal ? 'Edit Meals' : 'Assign Meals' }}</span>
                  <ChevronRight :size="14" />
                </button>
              </td>
            </tr>
            <tr v-if="filteredTableData.length === 0">
              <td colspan="7" class="px-6 py-12 text-center text-gray-500 text-sm">No patients match your search.</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- Assign/Edit Modal -->
    <transition name="fade">
      <div v-if="isModalOpen" class="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
        <div class="bg-white rounded-2xl shadow-xl w-full max-w-4xl max-h-[90vh] flex flex-col overflow-hidden" @click.stop>
          <div class="p-5 border-b border-gray-100 flex justify-between items-center bg-gray-50 shrink-0">
            <div>
              <div class="flex items-center space-x-2.5">
                <h2 class="text-lg font-bold text-gray-900">{{ editingMeal ? 'Edit Meals' : 'Assign Meals' }}</h2>
                <button 
                  type="button"
                  @click="openPatientProfile(modalPatient)"
                  class="inline-flex items-center space-x-1 px-2.5 py-1 bg-white hover:bg-gray-100 border border-gray-200 text-emerald-800 text-xs font-bold rounded-lg shadow-2xs transition-colors"
                  title="View full medical profile & physician history"
                >
                  <Eye :size="13" class="text-emerald-600" />
                  <span>View Medical Profile (Read-Only)</span>
                </button>
              </div>
              <p class="text-xs text-gray-500 mt-0.5">{{ modalPatient?.name }} — {{ modalPatient?.ward || modalPatient?.room }} • Attending: {{ modalPatient?.physician || 'Doctor' }}</p>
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
                <span v-if="patientAllergiesList.length > 0" class="px-2.5 py-1 rounded-lg bg-red-100 text-red-800 font-black border border-red-300 flex items-center gap-1 shadow-2xs">
                  <span>🚫</span>
                  <span>{{ patientAllergiesList.length }} Allergies Blocked</span>
                </span>
                <span v-if="patientRestrictionsList.length > 0 || forbiddenFoodsList.length > 0" class="px-2.5 py-1 rounded-lg bg-amber-100 text-amber-900 font-black border border-amber-300 flex items-center gap-1 shadow-2xs">
                  <span>⚠️</span>
                  <span>{{ patientRestrictionsList.length + forbiddenFoodsList.length }} Restricted/Forbidden</span>
                </span>
              </div>
            </div>

            <!-- Chips Display: Constant Visibility of Allergies & Forbidden Foods -->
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

              <!-- Forbidden Foods & Restrictions -->
              <div class="flex items-start gap-2">
                <span class="text-[11px] font-black text-amber-900 uppercase tracking-wide shrink-0 mt-0.5">⚠️ Forbidden / Restricted:</span>
                <div v-if="patientRestrictionsList.length > 0 || forbiddenFoodsList.length > 0" class="flex flex-wrap gap-1.5">
                  <span
                    v-for="restriction in patientRestrictionsList"
                    :key="'r-' + restriction"
                    class="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-amber-100 text-amber-950 border border-amber-300 shadow-2xs"
                  >
                    ⚠️ {{ restriction }}
                  </span>
                  <span
                    v-for="forbidden in forbiddenFoodsList"
                    :key="'f-' + forbidden"
                    class="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-orange-100 text-orange-950 border border-orange-300 shadow-2xs"
                    title="Contraindicated for this prescribed diet"
                  >
                    ⛔ {{ forbidden }}
                  </span>
                </div>
                <span v-else class="text-[11px] text-gray-500 italic mt-0.5">No specific forbidden foods</span>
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

            <!-- Right Side: Sticky Calorie Ring -->
            <div class="md:w-1/3 bg-gray-50 p-6 flex flex-col items-center shrink-0 overflow-y-auto">
              <h3 class="text-sm font-bold text-gray-700 w-full mb-6 text-center uppercase tracking-wider">Daily Calorie Target</h3>
              
              <div class="relative w-40 h-40 mb-8">
                <!-- SVG Ring -->
                <svg class="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
                  <circle cx="50" cy="50" r="40" stroke="#E5E7EB" stroke-width="8" fill="none" />
                  <circle cx="50" cy="50" r="40" :stroke="calorieRingColor" stroke-width="8" fill="none" stroke-linecap="round"
                    :stroke-dasharray="251.2"
                    :stroke-dashoffset="251.2 - (251.2 * Math.min(100, caloriePercent)) / 100"
                    class="transition-all duration-700 ease-out" />
                </svg>
                <div class="absolute inset-0 flex flex-col items-center justify-center">
                  <span class="text-3xl font-black tracking-tighter" :class="calorieTextColor">{{ totalCalories }}</span>
                  <span class="text-[10px] text-gray-500 font-bold uppercase mt-1">/ 1,800 kcal</span>
                </div>
              </div>

              <div class="w-full space-y-3 mb-6 bg-white p-4 rounded-xl border border-gray-200 shadow-sm">
                <div class="flex justify-between items-center text-xs">
                  <span class="text-gray-500 font-semibold flex items-center"><span class="w-2 h-2 rounded-full bg-yellow-400 mr-2"></span>Breakfast</span>
                  <span class="font-bold text-gray-800">{{ bCals }} kcal</span>
                </div>
                <div class="flex justify-between items-center text-xs">
                  <span class="text-gray-500 font-semibold flex items-center"><span class="w-2 h-2 rounded-full bg-orange-400 mr-2"></span>Lunch</span>
                  <span class="font-bold text-gray-800">{{ lCals }} kcal</span>
                </div>
                <div class="flex justify-between items-center text-xs">
                  <span class="text-gray-500 font-semibold flex items-center"><span class="w-2 h-2 rounded-full bg-blue-400 mr-2"></span>Dinner</span>
                  <span class="font-bold text-gray-800">{{ dCals }} kcal</span>
                </div>
                <div class="border-t border-gray-100 pt-2 flex justify-between text-sm font-black">
                  <span class="text-gray-800">Total Intake</span>
                  <span :class="calorieTextColor">{{ totalCalories }} kcal</span>
                </div>
              </div>
              
              <div class="w-full mt-auto">
                <div class="flex items-center justify-between px-4 py-3 rounded-xl mb-3 shadow-sm border" :class="modalForm.totalCost > budgetLimit ? 'bg-rose-50 border-rose-200' : 'bg-emerald-50 border-emerald-200'">
                  <span class="text-xs font-bold uppercase tracking-wider" :class="modalForm.totalCost > budgetLimit ? 'text-rose-900' : 'text-emerald-900'">Daily Cost</span>
                  <span class="text-lg font-black" :class="modalForm.totalCost > budgetLimit ? 'text-rose-700' : 'text-emerald-700'">₱{{ modalForm.totalCost.toFixed(2) }}</span>
                </div>
                <div v-if="modalForm.totalCost > budgetLimit" class="mb-3 p-2.5 bg-rose-50 border border-rose-200 rounded-lg text-rose-800 text-xs font-bold flex items-start gap-1.5 shadow-2xs">
                  <AlertCircle :size="16" class="shrink-0 mt-0.5 text-rose-600" />
                  <span>Budget limit of ₱{{ budgetLimit.toFixed(2) }} exceeded! Cannot assign meal. Please adjust portions or choose lower cost dishes.</span>
                </div>
                <div v-else-if="modalForm.date < today" class="mb-3 p-2.5 bg-amber-50 border border-amber-200 rounded-lg text-amber-800 text-xs font-bold flex items-start gap-1.5 shadow-2xs">
                  <AlertTriangle :size="16" class="shrink-0 mt-0.5 text-amber-600" />
                  <span>Cannot assign meals for a past date. Please select today or a future date.</span>
                </div>
                <div v-else-if="mealValidationMessage" class="mb-3 p-2.5 bg-amber-50 border border-amber-300 rounded-lg text-amber-900 text-xs font-semibold flex items-start gap-1.5 shadow-2xs leading-relaxed">
                  <AlertTriangle :size="16" class="shrink-0 mt-0.5 text-amber-600" />
                  <span>{{ mealValidationMessage }}</span>
                </div>
                <p class="text-[11px] text-center font-bold px-2 py-1.5 rounded-lg border" :class="calorieMessageStyle">{{ calorieMessage }}</p>
              </div>
            </div>
          </div>

          <!-- Footer -->
          <div class="p-4 border-t border-gray-100 bg-white shrink-0">

            <div v-if="modalError" class="flex items-center space-x-2 px-3 py-2 bg-red-50 border border-red-200 rounded-lg text-sm text-red-800">
              <AlertCircle :size="14" class="shrink-0" /><span>{{ modalError }}</span>
            </div>

            <div v-if="modalSuccess" class="flex items-center space-x-2 px-3 py-2 bg-green-50 border border-green-200 rounded-lg text-sm text-green-800">
              <CheckCircle :size="14" /><span>Meal assigned successfully!</span>
            </div>

            <div class="flex justify-end space-x-3 pt-1">
              <button @click="closeModal" class="px-5 py-2 bg-gray-100 text-gray-700 rounded-lg font-semibold hover:bg-gray-200 text-sm">Cancel</button>
              <button 
                @click="handleModalSubmit" 
                :disabled="isMealLocked || modalForm.totalCost > budgetLimit || modalForm.date < today || isMealPlanInvalid" 
                class="px-5 py-2 text-white rounded-lg font-bold flex items-center space-x-2 text-sm shadow-sm transition-colors" 
                :class="(isMealLocked || modalForm.totalCost > budgetLimit || modalForm.date < today || isMealPlanInvalid) ? 'bg-gray-400 cursor-not-allowed text-gray-200' : 'bg-green-600 hover:bg-green-700'"
              >
                <Save :size="16" /><span>{{ editingMeal ? 'Update' : 'Assign' }} Meals</span>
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
                <span v-if="viewingPrescription" class="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-300">
                  ✓ Active Physician Order
                </span>
                <span v-else class="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-800 border border-amber-300">
                  ⚠ Pending Doctor Prescription
                </span>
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
            <button
              type="button"
              @click="closePatientProfile"
              class="px-5 py-2.5 bg-gray-100 hover:bg-gray-200 text-gray-700 text-xs font-bold rounded-xl transition-colors"
            >
              Close View
            </button>
          </div>

        </div>
      </div>
    </transition>
  </div>
</template>

<script setup>
const emit = defineEmits(['go-to-review']);

import { ref, computed, onMounted, watch, nextTick } from 'vue';
import { useDataStore, getLocalDateStr } from '@/stores/dataStore';
import { useAuthStore } from '@/stores/authStore';
import { 
  ShieldAlert,
  Utensils, Calendar, ChevronRight, X, UserX, AlertCircle, Link as LinkIcon, AlertTriangle, UserPlus, CheckCircle, Pencil, Search, ClipboardList, Save, Eye, Lock, Stethoscope, ShieldCheck, User,
  Sunrise, Sun, Moon
} from 'lucide-vue-next';
import SearchableSelect from '@/components/common/SearchableSelect.vue';

const props = defineProps({
  highlightPatientId: { type: [String, Number], default: null },
  hideHeader: { type: Boolean, default: false }
});

const dataStore = useDataStore();
const authStore = useAuthStore();

const searchQuery = ref('');
const isModalOpen = ref(false);
const modalSuccess = ref(false);
const modalError = ref('');
const viewingPatient = ref(null);
const isProfileModalOpen = ref(false);

function openPatientProfile(patient) {
  if (!patient) return;
  viewingPatient.value = patient;
  isProfileModalOpen.value = true;
}

function closePatientProfile() {
  isProfileModalOpen.value = false;
  setTimeout(() => { viewingPatient.value = null; }, 200);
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
    const d = new Date(dateStr);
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

const viewingPrescriptionAllergies = computed(() => {
  if (!viewingPrescription.value?.allergies) return [];
  if (Array.isArray(viewingPrescription.value.allergies)) return viewingPrescription.value.allergies;
  if (typeof viewingPrescription.value.allergies === 'string') {
    return viewingPrescription.value.allergies.split(',').map(s => s.trim()).filter(Boolean);
  }
  return [];
});

const viewingPrescriptionRestrictions = computed(() => {
  if (!viewingPrescription.value?.restrictions) return [];
  if (Array.isArray(viewingPrescription.value.restrictions)) return viewingPrescription.value.restrictions;
  if (typeof viewingPrescription.value.restrictions === 'string') {
    return viewingPrescription.value.restrictions.split(',').map(s => s.trim()).filter(Boolean);
  }
  return [];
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

const modalPatient = ref(null);
const editingMeal = ref(null);

onMounted(async () => {
  await dataStore.fetchSettings();
  if (props.highlightPatientId) {
    await nextTick();
    const highlighted = document.querySelector('.ring-emerald-400');
    if (highlighted) highlighted.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }
});

watch(() => props.highlightPatientId, async () => {
  if (props.highlightPatientId) {
    await nextTick();
    const highlighted = document.querySelector('.ring-emerald-400');
    if (highlighted) highlighted.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }
});

const today = getLocalDateStr();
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

const activePatients = computed(() => dataStore.patients.filter((p) => p.status === 'Active'));

function getPrescription(patientId) {
  return dataStore.prescriptions.find((rx) => rx.patientId === patientId && rx.status === 'Active');
}


const dietForbiddenFoodsMap = {
  'DM (Diabetic Mellitus) Diet': ['Refined Sugars & Syrups', 'Sweetened Drinks / Soda', 'High Glycemic Pastries & Candies'],
  'Low Salt/Low Fat': ['Patis, Soy Sauce & Bagoong', 'Canned Goods & Processed Meats', 'Deep-Fried Dishes & Chicharon'],
  'Renal Diet': ['High Potassium Fruits (Banana, Orange)', 'Instant Noodles & Canned Soups', 'High Sodium Seasonings'],
  'Low Purine': ['Organ Meats (Liver, Kidney, Isaw)', 'Sardines & Anchovies', 'Beer/Alcohol & Shellfish'],
  'Clear Liquid Diet': ['All Solid Foods', 'Dairy & Milk Products', 'Opaque Soups & Fiber Juices'],
  'Full Liquid Diet': ['All Solid Foods', 'Raw Vegetables & Meats', 'Fibrous Food Chunks'],
  'Pureed Diet': ['Solid/Hard Food Pieces', 'Nuts, Seeds & Husks', 'Stringy/Fibrous Vegetables'],
  'Soft Diet (Mechanical Soft Diet)': ['Tough/Chewy Meats', 'Hard Crunchy Foods', 'Raw Fibrous Vegetables'],
  'Bland Diet': ['Spicy Peppers & Chili', 'Highly Acidic Citruses', 'Caffeinated Beverages', 'Heavy Greasy Foods'],
  'Carbohydrate-Controlled Diet': ['White Sugar & Sweetened Drinks', 'Heavy Pastries & Desserts'],
  'High Protein Diet': ['Low Nutritional Value Fillers', 'Excessive Sugar'],
  'High Fiber Diet': ['Refined White Flour Products', 'Processed Fast Foods']
};

const patientAllergiesList = computed(() => {
  const list = new Set();
  if (modalPrescription.value?.allergies) {
    modalPrescription.value.allergies.forEach(a => a && list.add(a.trim()));
  }
  if (modalPatient.value?.allergies && modalPatient.value.allergies !== 'None') {
    modalPatient.value.allergies.split(',').forEach(a => a && list.add(a.trim()));
  }
  return Array.from(list);
});

const patientRestrictionsList = computed(() => {
  const list = new Set();
  if (modalPrescription.value?.restrictions) {
    modalPrescription.value.restrictions.forEach(r => r && list.add(r.trim()));
  }
  return Array.from(list);
});

const forbiddenFoodsList = computed(() => {
  const list = new Set();
  const diet = modalPrescription.value?.dietType || '';
  Object.keys(dietForbiddenFoodsMap).forEach(key => {
    if (diet.toLowerCase().includes(key.toLowerCase()) || key.toLowerCase().includes(diet.toLowerCase())) {
      dietForbiddenFoodsMap[key].forEach(f => list.add(f));
    }
  });
  return Array.from(list);
});

const modalPrescription = computed(() => {
  if (!modalPatient.value) return null;
  return dataStore.prescriptions.find((p) => p.patientId === modalPatient.value.id && p.status === 'Active');
});

const tableData = computed(() => {
  return activePatients.value.map((patient) => {
    const prescription = dataStore.prescriptions.find((rx) => rx.patientId === patient.id && rx.status === 'Active');
    const todayMeal = dataStore.mealAssignments.find((m) => m.patientId === patient.id && m.date === today);
    const patientAllergies = prescription?.allergies.join(', ') || 'None';
    return { patient, prescription, todayMeal, patientAllergies };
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
      (item.prescription?.dietType ?? '').toLowerCase().includes(q)
    );
  }
  return [...list].sort((a, b) => {
    const timeA = a.patient.updatedAt ? new Date(a.patient.updatedAt).getTime() : (a.patient.createdAt ? new Date(a.patient.createdAt).getTime() : 0);
    const timeB = b.patient.updatedAt ? new Date(b.patient.updatedAt).getTime() : (b.patient.createdAt ? new Date(b.patient.createdAt).getTime() : 0);
    return timeB - timeA;
  });
});

// Helper to detect allergen conflicts (case-insensitive & matches custom allergens like 'Mangoes')
function isDishAllergenConflict(dish, allergies) {
  if (!dish || !allergies || allergies.length === 0) return null;
  const normAllergies = allergies.map(a => a.toLowerCase().trim()).filter(Boolean);
  if (normAllergies.length === 0) return null;

  // 1. Check dish.allergens
  const dishAllergens = (dish.allergens || []).map(a => a.toLowerCase().trim());
  for (const a of normAllergies) {
    if (dishAllergens.includes(a)) return a;
  }

  // 2. Check dish name for keyword (e.g. "Mango" matches "Mangoes")
  const dishName = (dish.name || '').toLowerCase();
  for (const a of normAllergies) {
    if (a.length >= 3) {
      const baseA = a.endsWith('s') && a.length > 4 ? a.slice(0, -1) : a;
      if (dishName.includes(a) || dishName.includes(baseA)) return a;
    }
  }

  // 3. Check ingredients list if available
  if (Array.isArray(dish.ingredients)) {
    for (const ing of dish.ingredients) {
      const ingName = (ing.name || '').toLowerCase();
      for (const a of normAllergies) {
        if (a.length >= 3) {
          const baseA = a.endsWith('s') && a.length > 4 ? a.slice(0, -1) : a;
          if (ingName.includes(a) || ingName.includes(baseA)) return a;
        }
      }
    }
  }

  return null;
}

function getComponentOptions(opts, componentType) {
  let filteredOpts = opts.filter(o => o.componentType === componentType);
  
  // Hard block: filter out dishes containing allergens the patient is allergic to (including custom ones)
  if (modalPrescription.value && modalPrescription.value.allergies && modalPrescription.value.allergies.length > 0) {
    filteredOpts = filteredOpts.filter(dish => !isDishAllergenConflict(dish, modalPrescription.value.allergies));
  }

  // Filter or prioritize by prescribed diet if matching dishes exist
  if (modalPrescription.value && modalPrescription.value.dietType) {
    const prescribedDiets = modalPrescription.value.dietType.split(', ').map(d => d.trim().toLowerCase()).filter(Boolean);
    const dietFiltered = filteredOpts.filter(dish => 
      (dish.dietCategories || []).some(cat => prescribedDiets.includes(cat.toLowerCase().trim()))
    );
    if (dietFiltered.length > 0) {
      filteredOpts = dietFiltered;
    }
  }
  
  return filteredOpts;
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
const totalCalories = computed(() => bCals.value + lCals.value + dCals.value);
const caloriePercent = computed(() => (totalCalories.value / 1800) * 100);

const calorieStatus = computed(() => {
  if (totalCalories.value === 0) return 'empty';
  if (totalCalories.value > 1980) return 'over'; // +10%
  if (totalCalories.value < 1620) return 'under'; // -10%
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
  return m.status === 'ready' || m.status === 'served' || m.breakfastStatus === 'ready' || m.lunchStatus === 'ready' || m.dinnerStatus === 'ready';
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

  // 2. Menu Fatigue / Repetition from Yesterday Check
  if (modalPatient.value && modalForm.value.date) {
    const checkDate = new Date(modalForm.value.date);
    checkDate.setDate(checkDate.getDate() - 1);
    const yesterday = getLocalDateStr(checkDate);

    const yesterdayMeal = dataStore.mealAssignments.find(
      (m) => m.patientId === modalPatient.value.id && m.date === yesterday
    );
    if (yesterdayMeal) {
      const yesterdayViands = [
        yesterdayMeal.breakfastProtein, yesterdayMeal.lunchProtein, yesterdayMeal.dinnerProtein
      ].filter(Boolean).map(v => v.trim().toLowerCase());

      const todayViands = [
        { slot: 'Breakfast', name: bP },
        { slot: 'Lunch', name: lP },
        { slot: 'Dinner', name: dP }
      ].filter(item => Boolean(item.name));

      for (const item of todayViands) {
        if (yesterdayViands.includes(item.name.toLowerCase())) {
          return `Cannot assign meals: Menu fatigue detected. Patient already had "${item.name}" yesterday as a viand. Please choose a different viand for ${item.slot}.`;
        }
      }
    }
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

function openAssignModal(patient, existingMeal) {
  modalPatient.value = patient;
  editingMeal.value = existingMeal ?? null;
  modalSuccess.value = false;
  modalError.value = '';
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
  isModalOpen.value = false;
  setTimeout(() => {modalPatient.value = null;editingMeal.value = null;}, 200);
}

function validateMealPlan(patientId, selectedDishesList, totalCost, assignDate) {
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

  // 🚨 Rule 2 & 🍽️ Rule 3: Allergen + Dietary Prescription Rules
  const rx = getPrescription(patientId);
  if (rx) {
    const selectedDishes = selectedDishesList
      .map(name => dataStore.dishes.find(d => d.name === name))
      .filter(Boolean);

    for (const dish of selectedDishes) {
      // 🚨 Allergen Rule - Hard block validation (case-insensitive & custom keywords)
      if (rx.allergies && rx.allergies.length > 0) {
        const conflict = isDishAllergenConflict(dish, rx.allergies);
        if (conflict) {
          const pName = selectedPatient.value?.name || 'the patient';
          return `Cannot assign ${dish.name} because ${pName} is allergic to ${conflict.charAt(0).toUpperCase() + conflict.slice(1)}. Please choose an alternative dish.`;
        }
      }
      // 🍽️ Prescription Rule (Dietary Category Match)
      if (rx.dietType) {
        const prescribedDiets = rx.dietType.split(', ').map((d) => d.trim().toLowerCase()).filter(Boolean);
        if (prescribedDiets.length > 0) {
          const dishCats = (dish.dietCategories || []).map(c => c.trim().toLowerCase());
          const hasMatch = prescribedDiets.some(diet => dishCats.includes(diet));
          if (!hasMatch) {
            return `Cannot assign ${dish.name} because it does not match the patient's prescribed ${rx.dietType} diet. Please choose a suitable dish.`;
          }
        }
      }
    }
  }

  // 🔄 Rule 4: Menu Fatigue / Repetition Warning
  const checkDate = new Date(dateToCheck);
  checkDate.setDate(checkDate.getDate() - 1);
  const yesterday = getLocalDateStr(checkDate);

  const yesterdayMeal = dataStore.mealAssignments.find(
    (m) => m.patientId === patientId && m.date === yesterday
  );
  if (yesterdayMeal) {
    const todayItems = selectedDishesList.filter(Boolean);
    const yesterdayItems = [
      yesterdayMeal.breakfastProtein, yesterdayMeal.lunchProtein, yesterdayMeal.dinnerProtein
    ].filter(Boolean);

    for (const todayItem of todayItems) {
      if (yesterdayItems.includes(todayItem)) {
        return `🔄 Menu Fatigue Warning: Patient already had "${todayItem}" as a main dish yesterday. Please choose a different dish!`;
      }
    }
  }

  return null;
}

async function handleModalSubmit() {
  if (!modalPatient.value) return;

  modalError.value = '';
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
    feedingInstructions: modalForm.value.feedingInstructions || undefined
  };

  try {
    await dataStore.addMealAssignment(assignment);
    modalSuccess.value = true;
    setTimeout(() => {
      modalSuccess.value = false;
      closeModal();
      emit('go-to-review');
    }, 1200);
  } catch (err) {
    console.error('Failed to save meal assignment:', err);
    modalError.value = err.response?.data?.message || 'Failed to save meal assignment. Please try again.';
  }
}

function toTitleCase(str) {
  if (!str) return '';
  return str.split(' ').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');
}
</script>

<style scoped>
.fade-enter-active, .fade-leave-active { transition: opacity 0.2s ease; }
.fade-enter-from, .fade-leave-to { opacity: 0; }
</style>
