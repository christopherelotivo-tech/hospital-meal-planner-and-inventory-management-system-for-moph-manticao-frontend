<template>
  <!-- Individual Meal Assignment Modal -->
  <transition name="fade">
    <div
      v-if="props.show"
      class="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-3 sm:p-4 overflow-y-auto"
      @click="handleBackdropClick"
    >
      <div
        class="bg-white rounded-2xl shadow-2xl w-full max-w-4xl max-h-[92vh] flex flex-col overflow-hidden border border-gray-200 my-auto"
        @click.stop
      >
        <!-- 1. UNAMBIGUOUS PATIENT IDENTITY HEADER -->
        <div class="px-6 py-4.5 border-b border-gray-200 bg-gradient-to-r from-emerald-700 via-emerald-800 to-green-800 text-white shrink-0">
          <div class="flex items-center justify-between gap-4">
            <!-- Left: Avatar + Clear Patient Context -->
            <div class="flex items-center space-x-3.5 min-w-0">
              <div class="w-12 h-12 rounded-xl bg-white/15 border border-white/20 text-white flex items-center justify-center font-black text-lg shrink-0 shadow-inner">
                {{ getPatientInitials(props.patient?.name) }}
              </div>
              <div class="min-w-0">
                <div class="flex flex-wrap items-center gap-2">
                  <span class="inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-black uppercase tracking-wider bg-emerald-500/30 text-emerald-100 border border-emerald-400/30">
                    <Utensils :size="12" class="mr-1" />
                    {{ isEditing ? 'Edit Meal Assignment' : 'New Individual Meal Assignment' }}
                  </span>
                  <span v-if="isEditing && isMealLocked" class="inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-black uppercase tracking-wider bg-rose-500 text-white border border-rose-300">
                    <Lock :size="11" class="mr-1" /> Locked (Produced)
                  </span>
                </div>
                <h2 class="text-xl font-black tracking-tight text-white truncate mt-0.5">
                  {{ props.patient?.name || 'Selected Patient' }}
                </h2>
                <div class="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-emerald-100 font-medium mt-0.5">
                  <span class="flex items-center">
                    <span class="font-bold text-white mr-1">ID:</span> {{ props.patient?.id }}
                  </span>
                  <span>•</span>
                  <span class="flex items-center">
                    <span class="font-bold text-white mr-1">Ward / Room:</span> {{ props.patient?.ward || props.patient?.room || 'N/A' }}
                  </span>
                  <span>•</span>
                  <span class="flex items-center">
                    <span class="font-bold text-white mr-1">Doctor:</span> {{ activePrescription?.doctorName || props.patient?.physician || 'Attending Physician' }}
                  </span>
                </div>
              </div>
            </div>

            <!-- Right: Action / Close Button -->
            <div class="flex items-center space-x-2 shrink-0">
              <button
                type="button"
                @click="emitViewProfile"
                class="hidden sm:inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-xs font-bold bg-white/15 hover:bg-white/25 text-white border border-white/20 transition-colors"
                title="View full medical profile & physician history"
              >
                <Eye :size="13" />
                <span>View Medical Profile</span>
              </button>
              <button
                type="button"
                @click="closeModal"
                class="w-8 h-8 rounded-lg bg-white/10 hover:bg-white/20 text-white/80 hover:text-white flex items-center justify-center transition-colors"
                title="Close Form"
              >
                <X :size="20" />
              </button>
            </div>
          </div>
        </div>

        <!-- 2. CONSTANT VISIBILITY SAFETY GUARD & CLINICAL REQUIREMENTS BAR -->
        <div class="bg-gradient-to-r from-red-50/90 via-amber-50/70 to-emerald-50/80 border-b border-gray-200 px-6 py-3.5 shrink-0">
          <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
            
            <!-- Item 1: Approved Diet Prescription -->
            <div class="p-2.5 rounded-xl bg-white border border-emerald-200 shadow-2xs">
              <div class="flex items-center justify-between mb-1">
                <span class="text-[10px] font-black uppercase tracking-wider text-emerald-700 flex items-center">
                  <Stethoscope :size="12" class="mr-1 text-emerald-600" /> Approved Diet
                </span>
                <span v-if="activePrescription" class="text-[9px] font-bold px-1.5 py-0.2 rounded bg-emerald-100 text-emerald-800">
                  Active Order
                </span>
              </div>
              <div v-if="activePrescription?.dietType" class="font-black text-gray-900 text-xs truncate" :title="activePrescription.dietType">
                {{ activePrescription.dietType }}
              </div>
              <div v-else class="text-[11px] font-bold text-amber-700 flex items-center">
                <AlertTriangle :size="12" class="mr-1 text-amber-600" /> Pending Doctor Rx
              </div>
            </div>

            <!-- Item 2: Allergies (Strictly Blocked Dishes) -->
            <div class="p-2.5 rounded-xl bg-white border border-red-200 shadow-2xs">
              <div class="flex items-center justify-between mb-1">
                <span class="text-[10px] font-black uppercase tracking-wider text-red-700 flex items-center">
                  <ShieldAlert :size="12" class="mr-1 text-red-600" /> Blocked Allergies
                </span>
                <span class="text-[9px] font-bold px-1.5 py-0.2 rounded bg-red-100 text-red-800">
                  {{ patientAllergiesList.length }}
                </span>
              </div>
              <div v-if="patientAllergiesList.length > 0" class="flex flex-wrap gap-1 max-h-12 overflow-y-auto">
                <span
                  v-for="allergy in patientAllergiesList"
                  :key="allergy"
                  class="inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-black bg-red-100 text-red-800 border border-red-200"
                >
                  🚫 {{ allergy }}
                </span>
              </div>
              <div v-else class="text-[11px] text-gray-500 italic">No food allergies</div>
            </div>

            <!-- Item 3: Dietary Restrictions -->
            <div class="p-2.5 rounded-xl bg-white border border-amber-200 shadow-2xs">
              <div class="flex items-center justify-between mb-1">
                <span class="text-[10px] font-black uppercase tracking-wider text-amber-800 flex items-center">
                  <AlertCircle :size="12" class="mr-1 text-amber-600" /> Dietary Restrictions
                </span>
                <span class="text-[9px] font-bold px-1.5 py-0.2 rounded bg-amber-100 text-amber-900">
                  {{ patientRestrictionsList.length }}
                </span>
              </div>
              <div v-if="patientRestrictionsList.length > 0" class="flex flex-wrap gap-1 max-h-12 overflow-y-auto">
                <span
                  v-for="r in patientRestrictionsList"
                  :key="r"
                  class="inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-bold bg-amber-100 text-amber-900 border border-amber-200"
                >
                  ⚠️ {{ r }}
                </span>
              </div>
              <div v-else class="text-[11px] text-gray-500 italic">No restrictions</div>
            </div>

            <!-- Item 4: Calorie Requirements / Target -->
            <div class="p-2.5 rounded-xl bg-white border border-blue-200 shadow-2xs">
              <div class="flex items-center justify-between mb-1">
                <span class="text-[10px] font-black uppercase tracking-wider text-blue-700 flex items-center">
                  <Flame :size="12" class="mr-1 text-blue-600" /> Calorie Goal (TER)
                </span>
                <span class="text-[9px] font-bold px-1.5 py-0.2 rounded bg-blue-100 text-blue-800">
                  Target
                </span>
              </div>
              <div class="font-black text-gray-900 text-xs">
                {{ targetCalories }} kcal / day
              </div>
              <div class="text-[10px] text-gray-500 truncate" :title="calorieTargetDescription">
                {{ calorieTargetDescription }}
              </div>
            </div>

          </div>
        </div>

        <!-- 3. MODAL BODY (Inputs + Calorie Ring Audit) -->
        <div class="flex flex-col md:flex-row flex-1 min-h-0 overflow-hidden">
          
          <!-- LEFT SIDE: FORM INPUTS -->
          <div class="md:w-2/3 p-5 sm:p-6 space-y-5 overflow-y-auto border-r border-gray-100 bg-white">
            
            <!-- Warning if patient has NO approved prescription -->
            <div v-if="!activePrescription" class="p-4 bg-amber-50 border-2 border-amber-300 rounded-xl text-xs text-amber-900 space-y-2">
              <div class="flex items-start space-x-2">
                <AlertTriangle :size="18" class="text-amber-600 shrink-0 mt-0.5" />
                <div>
                  <h4 class="font-bold text-sm">Doctor's Diet Prescription Required</h4>
                  <p class="mt-0.5 text-amber-800 leading-relaxed">
                    The attending physician (<strong>{{ props.patient?.physician || 'Attending Doctor' }}</strong>) has not authored an approved diet order for this patient yet. Dietitians have read-only clinical authority and cannot author prescriptions.
                  </p>
                </div>
              </div>
            </div>

            <!-- Clinical Safety Block if patient has an active NPO prescription -->
            <div v-else-if="isNpoPatient" class="p-4 bg-red-50 border-2 border-red-300 rounded-xl text-xs text-red-900 space-y-1.5">
              <div class="flex items-start space-x-2">
                <ShieldAlert :size="18" class="text-red-600 shrink-0 mt-0.5" />
                <div>
                  <h4 class="font-bold text-sm text-red-800">NPO (Nothing by Mouth) — Meal Assignment Blocked</h4>
                  <p class="mt-0.5 text-red-700 leading-relaxed">
                    This patient has an active Doctor order of <strong>{{ activePrescription.dietType }}</strong>. No oral food or liquid meal trays are permitted until the attending physician updates the prescription.
                  </p>
                </div>
              </div>
            </div>

            <!-- Date Picker & Clear Assignment Target Indicator -->
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label class="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5">
                  Meal Service Date <span class="text-red-500">*</span>
                </label>
                <div class="relative">
                  <input
                    v-model="modalForm.date"
                    type="date"
                    :min="today"
                    required
                    :disabled="isMealLocked || !activePrescription || isNpoPatient"
                    class="w-full px-3.5 py-2 border border-gray-200 rounded-xl focus:border-green-600 outline-none text-sm transition-all bg-white"
                  />
                </div>
              </div>

              <!-- Current Patient Badge Reminder -->
              <div>
                <label class="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1.5">
                  Current Target Patient
                </label>
                <div class="px-3.5 py-2 bg-emerald-50/70 border border-emerald-200 rounded-xl text-xs font-bold text-emerald-900 truncate flex items-center">
                  <User :size="14" class="mr-1.5 text-emerald-600 shrink-0" />
                  <span class="truncate">{{ props.patient?.name }}</span>
                  <span class="ml-auto text-[10px] font-normal text-emerald-700 shrink-0">({{ props.patient?.ward || props.patient?.room }})</span>
                </div>
              </div>
            </div>

            <!-- Physician Medical Orders (Read-Only Directives) -->
            <div v-if="activePrescription?.medicalOrders" class="p-3 bg-blue-50/70 border border-blue-200 rounded-xl text-xs text-blue-900 shadow-2xs">
              <div class="flex items-center space-x-1.5 font-bold text-blue-800 mb-0.5">
                <ClipboardList :size="14" class="text-blue-600 shrink-0" />
                <span>Doctor's Medical Orders (Strict Compliance):</span>
              </div>
              <p class="text-xs text-blue-950 italic pl-5 leading-relaxed">{{ activePrescription.medicalOrders }}</p>
            </div>

            <!-- Warning if locked or already stocked -->
            <div v-if="isEditing && mealWarningMessage" class="flex items-start space-x-2 px-3 py-2 bg-amber-50 border border-amber-200 rounded-xl text-xs text-amber-800 font-medium">
              <AlertTriangle :size="14" class="shrink-0 mt-0.5" />
              <span>{{ mealWarningMessage }}</span>
            </div>

            <!-- MEAL SLOTS: BREAKFAST, LUNCH, DINNER -->
            <div
              v-for="slot in modalSlots"
              :key="slot.key"
              class="rounded-xl p-4 border transition-colors space-y-3"
              :class="[slot.bg, (isMealLocked || !activePrescription || isNpoPatient) ? 'opacity-60 pointer-events-none' : '']"
            >
              <div class="flex items-center justify-between">
                <label class="flex items-center gap-1.5 text-xs font-black uppercase tracking-wide" :class="slot.label">
                  <component :is="slot.icon" :size="15" :class="slot.iconColor" />
                  <span>{{ slot.name }}</span>
                </label>
                
                <!-- Status Badges -->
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
                  <span>Required</span>
                </span>
              </div>

              <!-- Dish Selectors: Carb, Viand, Side -->
              <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <!-- Carb -->
                <div>
                  <span class="text-[10px] font-black text-gray-500 uppercase tracking-wider block mb-1">🌾 Carb</span>
                  <SearchableSelect
                    v-model="modalForm[slot.key + 'Carb']"
                    @change="calcModalCost"
                    :options="getComponentOptions(slot.items, 'Carbohydrate-Controlled Diet')"
                    placeholder="Select Carb..."
                    valueKey="name"
                  />
                </div>
                <!-- Viand -->
                <div>
                  <span class="text-[10px] font-black text-gray-500 uppercase tracking-wider block mb-1">🍗 Viand / Protein</span>
                  <SearchableSelect
                    v-model="modalForm[slot.key + 'Protein']"
                    @change="calcModalCost"
                    :options="getComponentOptions(slot.items, 'Protein/Viand')"
                    placeholder="Select Viand..."
                    valueKey="name"
                  />
                </div>
                <!-- Side -->
                <div>
                  <span class="text-[10px] font-black text-gray-500 uppercase tracking-wider block mb-1">🍎 Side / Fruit</span>
                  <SearchableSelect
                    v-model="modalForm[slot.key + 'Side']"
                    @change="calcModalCost"
                    :options="getComponentOptions(slot.items, 'Side/Fruit')"
                    placeholder="Select Side..."
                    valueKey="name"
                  />
                </div>
              </div>

              <!-- Portion Scaling & Calorie Subtotal -->
              <div
                v-if="modalForm[slot.key + 'Protein'] || modalForm[slot.key + 'Carb']"
                class="mt-3 pt-2.5 border-t border-gray-200/60 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs"
              >
                <div class="flex items-center space-x-2">
                  <span class="text-[11px] font-bold text-gray-500 uppercase tracking-wider">Portion:</span>
                  <div class="flex bg-white rounded-lg border border-gray-200 p-0.5 shadow-2xs">
                    <button
                      type="button"
                      @click="setPortion(slot.key, 0.8)"
                      class="px-2.5 py-0.5 text-xs font-bold rounded-md transition-colors"
                      :class="modalForm[slot.key + 'Portion'] === 0.8 ? 'bg-gray-800 text-white' : 'text-gray-600 hover:bg-gray-100'"
                    >
                      0.8x
                    </button>
                    <button
                      type="button"
                      @click="setPortion(slot.key, 1.0)"
                      class="px-2.5 py-0.5 text-xs font-bold rounded-md transition-colors"
                      :class="modalForm[slot.key + 'Portion'] === 1.0 ? 'bg-gray-800 text-white' : 'text-gray-600 hover:bg-gray-100'"
                    >
                      1.0x
                    </button>
                    <button
                      type="button"
                      @click="setPortion(slot.key, 1.2)"
                      class="px-2.5 py-0.5 text-xs font-bold rounded-md transition-colors"
                      :class="modalForm[slot.key + 'Portion'] === 1.2 ? 'bg-gray-800 text-white' : 'text-gray-600 hover:bg-gray-100'"
                    >
                      1.2x
                    </button>
                  </div>
                </div>

                <div class="text-right">
                  <span class="text-xs font-black text-gray-800 bg-white px-2.5 py-1 rounded-lg border border-gray-200 shadow-2xs">
                    {{ getMealCalories(slot.items, modalForm[slot.key + 'Carb'], modalForm[slot.key + 'Protein'], modalForm[slot.key + 'Side'], modalForm[slot.key + 'Portion']) }} kcal
                  </span>
                </div>
              </div>
            </div>

            <!-- Feeding & Preparation Instructions -->
            <div>
              <label class="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5">
                Dietary Feeding & Texture Instructions
              </label>
              <div v-if="activePrescription?.feedingInstructions" class="mb-2 text-xs text-gray-600 flex items-start space-x-1.5 bg-blue-50 border border-blue-200 rounded-lg px-3 py-2">
                <ClipboardList :size="13" class="text-blue-500 mt-0.5 shrink-0" />
                <span>Physician's Note: <em>{{ activePrescription.feedingInstructions }}</em></span>
              </div>
              <textarea
                v-model="modalForm.feedingInstructions"
                @input="modalForm.feedingInstructions = toSentenceCase($event.target.value)"
                rows="2"
                :disabled="isMealLocked || !activePrescription"
                placeholder="e.g. Small frequent meals, puree texture, monitor blood sugar, low sodium seasoning..."
                class="w-full px-3.5 py-2 border border-gray-200 rounded-xl focus:border-green-600 outline-none text-xs resize-none transition-all"
              ></textarea>
            </div>

          </div>

          <!-- RIGHT SIDE: STICKY CALORIE RING & BUDGET SUMMARY -->
          <div class="md:w-1/3 bg-gray-50/80 p-5 sm:p-6 flex flex-col items-center shrink-0 overflow-y-auto border-t md:border-t-0 border-gray-100">
            
            <h3 class="text-xs font-black text-gray-700 uppercase tracking-wider text-center mb-4">
              Calorie Requirements vs Intake
            </h3>

            <!-- SVG Calorie Ring -->
            <div class="relative w-36 h-36 mb-6">
              <svg class="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
                <circle cx="50" cy="50" r="40" stroke="#E5E7EB" stroke-width="8" fill="none" />
                <circle
                  cx="50"
                  cy="50"
                  r="40"
                  :stroke="calorieRingColor"
                  stroke-width="8"
                  fill="none"
                  stroke-linecap="round"
                  :stroke-dasharray="251.2"
                  :stroke-dashoffset="251.2 - (251.2 * Math.min(100, caloriePercent)) / 100"
                  class="transition-all duration-700 ease-out"
                />
              </svg>
              <div class="absolute inset-0 flex flex-col items-center justify-center">
                <span class="text-2xl font-black tracking-tight" :class="calorieTextColor">{{ totalCalories }}</span>
                <span class="text-[10px] text-gray-500 font-black uppercase mt-0.5">/ {{ targetCalories }} kcal</span>
              </div>
            </div>

            <!-- Calorie Breakdown Card -->
            <div class="w-full space-y-2 mb-4 bg-white p-3.5 rounded-xl border border-gray-200 shadow-2xs">
              <div class="flex justify-between items-center text-xs">
                <span class="text-gray-500 font-semibold flex items-center">
                  <span class="w-2 h-2 rounded-full bg-amber-400 mr-2"></span>Breakfast
                </span>
                <span class="font-bold text-gray-800">{{ bCals }} kcal</span>
              </div>
              <div class="flex justify-between items-center text-xs">
                <span class="text-gray-500 font-semibold flex items-center">
                  <span class="w-2 h-2 rounded-full bg-orange-400 mr-2"></span>Lunch
                </span>
                <span class="font-bold text-gray-800">{{ lCals }} kcal</span>
              </div>
              <div class="flex justify-between items-center text-xs">
                <span class="text-gray-500 font-semibold flex items-center">
                  <span class="w-2 h-2 rounded-full bg-indigo-400 mr-2"></span>Dinner
                </span>
                <span class="font-bold text-gray-800">{{ dCals }} kcal</span>
              </div>
              <div class="border-t border-gray-100 pt-2 flex justify-between text-xs font-black">
                <span class="text-gray-800">Total Calculated</span>
                <span :class="calorieTextColor">{{ totalCalories }} kcal</span>
              </div>
            </div>

            <!-- Calorie Evaluation Badge -->
            <div class="w-full mb-4">
              <p class="text-[11px] text-center font-bold px-2.5 py-1.5 rounded-xl border leading-relaxed" :class="calorieMessageStyle">
                {{ calorieMessage }}
              </p>
            </div>

            <!-- Cost & Daily Budget -->
            <div class="w-full mt-auto space-y-2.5">
              <div
                class="flex items-center justify-between px-3.5 py-2.5 rounded-xl shadow-2xs border"
                :class="modalForm.totalCost > budgetLimit ? 'bg-rose-50 border-rose-200 text-rose-900' : 'bg-emerald-50 border-emerald-200 text-emerald-900'"
              >
                <div>
                  <span class="text-[10px] font-black uppercase tracking-wider block">Estimated Daily Cost</span>
                  <span class="text-[10px] text-gray-500 font-semibold">Limit: ₱{{ budgetLimit.toFixed(2) }}</span>
                </div>
                <span class="text-base font-black" :class="modalForm.totalCost > budgetLimit ? 'text-rose-700' : 'text-emerald-700'">
                  ₱{{ modalForm.totalCost.toFixed(2) }}
                </span>
              </div>

              <!-- Budget Warning -->
              <div v-if="modalForm.totalCost > budgetLimit" class="p-2 bg-rose-50 border border-rose-200 rounded-lg text-rose-800 text-[11px] font-bold flex items-start gap-1.5">
                <AlertCircle :size="14" class="shrink-0 mt-0.5 text-rose-600" />
                <span>Budget limit of ₱{{ budgetLimit.toFixed(2) }} exceeded. Adjust portions or choose lower-cost viands.</span>
              </div>

              <!-- Date Warning -->
              <div v-else-if="modalForm.date < today" class="p-2 bg-amber-50 border border-amber-200 rounded-lg text-amber-800 text-[11px] font-bold flex items-start gap-1.5">
                <AlertTriangle :size="14" class="shrink-0 mt-0.5 text-amber-600" />
                <span>Cannot assign meals for a past date. Please select today or future date.</span>
              </div>

              <!-- Conflict Warning Banner (Allergies OR Dietary Restrictions) -->
              <div v-if="activeDishConflictsReason" class="p-2.5 bg-red-50 border-2 border-red-300 rounded-xl text-red-950 text-xs font-semibold flex items-start gap-2 shadow-2xs leading-relaxed">
                <ShieldAlert :size="16" class="shrink-0 mt-0.5 text-red-600" />
                <div class="whitespace-pre-line leading-relaxed text-left font-bold">{{ activeDishConflictsReason }}</div>
              </div>

              <!-- Non-blocking Ingredient Safety Advisory Banner -->
              <div v-else-if="activeDishReviewAdvisory" class="p-2.5 bg-amber-50 border border-amber-300 rounded-xl text-amber-900 text-xs font-medium flex items-center justify-between gap-2 shadow-2xs">
                <div class="flex items-start gap-1.5">
                  <AlertCircle :size="15" class="shrink-0 mt-0.5 text-amber-600" />
                  <div class="text-left leading-relaxed">
                    <span class="font-bold">Ingredient review needed:</span> {{ activeDishReviewAdvisory.ingredients.join(', ') }} has no recorded dietary restrictions.
                  </div>
                </div>
                <button
                  type="button"
                  @click="acknowledgeAdvisoryReview(activeDishReviewAdvisory.ingredients)"
                  :disabled="isAcknowledgingReview"
                  class="px-2 py-1 bg-amber-600 hover:bg-amber-700 text-white rounded-lg font-bold text-[10px] shrink-0 transition-colors shadow-2xs cursor-pointer"
                >
                  {{ isAcknowledgingReview ? 'Saving...' : '✓ Acknowledge' }}
                </button>
              </div>

              <!-- Validation Message -->
              <div v-else-if="mealValidationMessage" class="p-2 bg-amber-50 border border-amber-300 rounded-lg text-amber-900 text-[11px] font-semibold flex items-start gap-1.5 leading-relaxed">
                <AlertTriangle :size="14" class="shrink-0 mt-0.5 text-amber-600" />
                <span>{{ mealValidationMessage }}</span>
              </div>
            </div>

          </div>

        </div>

        <!-- 4. MODAL FOOTER WITH EXPLICIT CONFIRMATION BANNER & ACTION BUTTONS -->
        <div class="p-4 border-t border-gray-200 bg-white shrink-0 space-y-2">
          
          <!-- Error banner -->
          <div v-if="modalError" class="flex items-start space-x-2.5 px-3.5 py-2.5 bg-red-50 border border-red-300 rounded-xl text-xs text-red-900 font-medium shadow-2xs">
            <AlertCircle :size="16" class="shrink-0 text-red-600 mt-0.5" />
            <div class="whitespace-pre-line leading-relaxed font-semibold text-left">{{ modalError }}</div>
          </div>

          <!-- Success banner -->
          <div v-if="modalSuccess" class="flex items-center space-x-2 px-3.5 py-2.5 bg-emerald-50 border border-emerald-300 rounded-xl text-xs text-emerald-900 font-black shadow-xs">
            <CheckCircle :size="16" class="shrink-0 text-emerald-600" />
            <span>Meal assignment for {{ props.patient?.name }} was saved successfully! Returning...</span>
          </div>

          <div class="flex flex-col sm:flex-row items-center justify-between gap-3">
            <!-- Left: Current Patient Confirmation Marker -->
            <div class="text-xs text-gray-500 font-medium flex items-center">
              <span class="w-2 h-2 rounded-full bg-emerald-500 mr-2 shrink-0"></span>
              <span>Assigning to: <strong class="text-gray-900">{{ props.patient?.name }}</strong> ({{ props.patient?.ward || props.patient?.room || 'Ward' }})</span>
            </div>

            <!-- Right: Action Buttons -->
            <div class="flex items-center space-x-3 w-full sm:w-auto justify-end">
              <button
                type="button"
                @click="closeModal"
                class="px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 text-xs font-bold rounded-xl transition-colors"
              >
                Cancel
              </button>

              <button
                type="button"
                @click="handleSubmit"
                :disabled="isSubmitting || isMealLocked || modalForm.totalCost > budgetLimit || modalForm.date < today || isMealPlanInvalid || !activePrescription || !!activeDishConflictsReason"
                class="px-5 py-2.5 text-white text-xs font-black rounded-xl flex items-center space-x-2 shadow-sm transition-all"
                :class="(isSubmitting || isMealLocked || modalForm.totalCost > budgetLimit || modalForm.date < today || isMealPlanInvalid || !activePrescription || !!activeDishConflictsReason)
                  ? 'bg-gray-400 cursor-not-allowed text-gray-200'
                  : 'bg-emerald-600 hover:bg-emerald-700 active:scale-98'"
              >
                <Save :size="14" />
                <span>{{ isSubmitting ? 'Saving...' : (isEditing ? 'Update Meals for ' + (props.patient?.first_name || props.patient?.name?.split(' ')[0] || 'Patient') : 'Save Meals for ' + (props.patient?.first_name || props.patient?.name?.split(' ')[0] || 'Patient')) }}</span>
              </button>
            </div>
          </div>

        </div>

      </div>
    </div>
  </transition>
</template>

<script setup>
import { ref, computed, watch, nextTick } from 'vue';
import { useDataStore, getLocalDateStr } from '@/stores/dataStore';
import { useAuthStore } from '@/stores/authStore';
import {
  Utensils,
  Lock,
  Eye,
  X,
  Stethoscope,
  ShieldAlert,
  AlertCircle,
  AlertTriangle,
  Flame,
  User,
  ClipboardList,
  CheckCircle,
  Save,
  Sunrise,
  Sun,
  Moon
} from 'lucide-vue-next';
import SearchableSelect from '@/components/common/SearchableSelect.vue';
import { 
  evaluateDishConflicts,
  checkPatientDishConflicts,
  extractPatientAllergies,
  extractPatientRestrictions,
  isNpoPrescription
} from '@/utils/conflictChecker';
import { useToast } from '@/composables/useToast';

const props = defineProps({
  show: {
    type: Boolean,
    default: false
  },
  patient: {
    type: Object,
    default: null
  },
  existingMeal: {
    type: Object,
    default: null
  }
});

const emit = defineEmits(['close', 'saved', 'view-profile']);

const dataStore = useDataStore();
const authStore = useAuthStore();
const toast = useToast();

const today = getLocalDateStr();
const isSubmitting = ref(false);
const modalSuccess = ref(false);
const modalError = ref('');

const modalForm = ref({
  date: today,
  breakfastCarb: '',
  breakfastProtein: '',
  breakfastSide: '',
  lunchCarb: '',
  lunchProtein: '',
  lunchSide: '',
  dinnerCarb: '',
  dinnerProtein: '',
  dinnerSide: '',
  breakfastPortion: 1.0,
  lunchPortion: 1.0,
  dinnerPortion: 1.0,
  breakfastCost: 0,
  lunchCost: 0,
  dinnerCost: 0,
  totalCost: 0,
  feedingInstructions: ''
});

const isEditing = computed(() => !!props.existingMeal);

// Active prescription for this patient
const activePrescription = computed(() => {
  if (!props.patient?.id) return null;
  return dataStore.prescriptions.find(rx => rx.patientId === props.patient.id && rx.status === 'Active');
});

const isNpoPatient = computed(() => isNpoPrescription(activePrescription.value));

// Calorie calculations
const targetCalories = computed(() => {
  // Clinical standard baseline is 1,800 kcal (Philippine hospital standard resting adult)
  // If patient has weight recorded, estimated TER is weight * 30 kcal/kg
  if (props.patient?.weight && Number(props.patient.weight) > 0) {
    const calculated = Math.round(Number(props.patient.weight) * 30);
    // Keep within reasonable hospital range
    if (calculated >= 1400 && calculated <= 2400) {
      return calculated;
    }
  }
  return 1800;
});

const calorieTargetDescription = computed(() => {
  if (props.patient?.weight && Number(props.patient.weight) > 0) {
    return `TER: ${props.patient.weight}kg × 30 kcal/kg (±10% tolerance)`;
  }
  return `Hospital Baseline: 1,800 kcal (1,620 - 1,980 kcal optimal)`;
});

const placeholderKeywords = ['none', 'n/a', 'na', 'nil', 'null', '-', 'none reported', 'no restrictions', 'no specific restrictions', 'no allergies', 'no known allergies', 'nka', 'nkda'];

const patientAllergiesList = computed(() => {
  return extractPatientAllergies(props.patient, activePrescription.value);
});

const patientRestrictionsList = computed(() => {
  return extractPatientRestrictions(props.patient, activePrescription.value);
});

const dishesByName = computed(() => {
  const map = new Map();
  for (const d of (dataStore.dishes || [])) {
    if (d && d.name) map.set(d.name, d);
  }
  return map;
});

// Single unified evaluation of all selected meal slots (eliminates duplicate conflict evaluations)
const selectedDishesEvaluation = computed(() => {
  if (!props.show) {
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

const budgetLimit = computed(() => {
  return dataStore.settings?.daily_budget_limit ? Number(dataStore.settings.daily_budget_limit) : 150;
});

const breakfastOptions = computed(() => dataStore.dishes.filter(d => d.mealType === 'Breakfast' || d.mealType?.toLowerCase() === 'all meals'));
const lunchOptions = computed(() => dataStore.dishes.filter(d => d.mealType === 'Lunch' || d.mealType?.toLowerCase() === 'all meals'));
const dinnerOptions = computed(() => dataStore.dishes.filter(d => d.mealType === 'Dinner' || d.mealType?.toLowerCase() === 'all meals'));

const modalSlots = computed(() => [
  { key: 'breakfast', name: 'Breakfast', icon: Sunrise, iconColor: 'text-amber-500', items: breakfastOptions.value, bg: 'bg-amber-50/50 border-amber-200', label: 'text-amber-900' },
  { key: 'lunch', name: 'Lunch', icon: Sun, iconColor: 'text-orange-500', items: lunchOptions.value, bg: 'bg-orange-50/50 border-orange-200', label: 'text-orange-900' },
  { key: 'dinner', name: 'Dinner', icon: Moon, iconColor: 'text-indigo-500', items: dinnerOptions.value, bg: 'bg-indigo-50/50 border-indigo-200', label: 'text-indigo-900' }
]);

// Helper to detect allergen conflicts
function isDishAllergenConflict(dish, allergies) {
  return checkPatientDishConflicts(dish, allergies, [], dataStore.inventory || []);
}

function getComponentOptions(opts, componentType) {
  let filteredOpts = opts.filter(o => o.componentType === componentType);

  // Filter or prioritize by prescribed diet if matching dishes exist
  if (activePrescription.value?.dietType) {
    const prescribedDiets = activePrescription.value.dietType.split(', ').map(d => d.trim().toLowerCase()).filter(Boolean);
    const dietFiltered = filteredOpts.filter(dish =>
      (dish.dietCategories || []).some(cat => prescribedDiets.includes(cat.toLowerCase().trim()))
    );
    if (dietFiltered.length > 0) {
      filteredOpts = dietFiltered;
    }
  }

  // Annotate options with hasConflict flag for SearchableSelect visual badge
  const allergies = patientAllergiesList.value;
  const restrictions = patientRestrictionsList.value;
  const inventory = dataStore.inventory || [];
  const mappings = dataStore.ingredientMappings || [];

  return filteredOpts.map(dish => {
    const conflictMsg = checkPatientDishConflicts(dish, allergies, restrictions, inventory, mappings);
    return {
      ...dish,
      hasConflict: !!conflictMsg,
      conflictDetails: conflictMsg
    };
  });
}

function getMealCost(opts, carb, protein, side, portion = 1.0) {
  const cCost = opts.find(m => m.name === carb)?.cost ?? 0;
  const pCost = opts.find(m => m.name === protein)?.cost ?? 0;
  const sCost = opts.find(m => m.name === side)?.cost ?? 0;
  return (cCost + pCost + sCost) * portion;
}

function getMealCalories(opts, carb, protein, side, portion = 1.0) {
  const cCals = opts.find(m => m.name === carb)?.calories ?? 0;
  const pCals = opts.find(m => m.name === protein)?.calories ?? 0;
  const sCals = opts.find(m => m.name === side)?.calories ?? 0;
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

// Calorie computed properties
const bCals = computed(() => getMealCalories(breakfastOptions.value, modalForm.value.breakfastCarb, modalForm.value.breakfastProtein, modalForm.value.breakfastSide, modalForm.value.breakfastPortion));
const lCals = computed(() => getMealCalories(lunchOptions.value, modalForm.value.lunchCarb, modalForm.value.lunchProtein, modalForm.value.lunchSide, modalForm.value.lunchPortion));
const dCals = computed(() => getMealCalories(dinnerOptions.value, modalForm.value.dinnerCarb, modalForm.value.dinnerProtein, modalForm.value.dinnerSide, modalForm.value.dinnerPortion));
const totalCalories = computed(() => bCals.value + lCals.value + dCals.value);
const caloriePercent = computed(() => (totalCalories.value / targetCalories.value) * 100);

const calorieStatus = computed(() => {
  if (totalCalories.value === 0) return 'empty';
  const highThreshold = targetCalories.value * 1.1;
  const lowThreshold = targetCalories.value * 0.9;
  if (totalCalories.value > highThreshold) return 'over';
  if (totalCalories.value < lowThreshold) return 'under';
  return 'target';
});

const calorieRingColor = computed(() => {
  switch (calorieStatus.value) {
    case 'over': return '#EF4444';
    case 'under': return '#F59E0B';
    case 'target': return '#10B981';
    default: return '#E5E7EB';
  }
});

const calorieTextColor = computed(() => {
  switch (calorieStatus.value) {
    case 'over': return 'text-red-600';
    case 'under': return 'text-amber-600';
    case 'target': return 'text-emerald-600';
    default: return 'text-gray-400';
  }
});

const calorieMessageStyle = computed(() => {
  switch (calorieStatus.value) {
    case 'over': return 'bg-red-50 border-red-200 text-red-700';
    case 'under': return 'bg-amber-50 border-amber-200 text-amber-700';
    case 'target': return 'bg-emerald-50 border-emerald-200 text-emerald-700';
    default: return 'bg-gray-100 border-gray-200 text-gray-500';
  }
});

const calorieMessage = computed(() => {
  switch (calorieStatus.value) {
    case 'over': return '⚠️ Over calorie target. Consider 0.8x portions or lighter viands.';
    case 'under': return '⚠️ Under calorie target. Consider 1.2x portions.';
    case 'target': return '✅ Optimal: Within ±10% clinical target range.';
    default: return 'Select dishes to calculate calories.';
  }
});

const isMealLocked = computed(() => {
  if (!props.existingMeal) return false;
  const m = props.existingMeal;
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
    return 'This meal has already been produced or served by the kitchen. Editing is locked to prevent inventory discrepancies.';
  }
  if (purchasingComplete.value && props.existingMeal) {
    return 'Warning: The Purchasing Officer has already stocked in ingredients for today. Changing this meal will require an additional purchase.';
  }
  return '';
});

// Duplicate viand check
const duplicateViandReason = computed(() => {
  const bP = modalForm.value.breakfastProtein?.trim();
  const lP = modalForm.value.lunchProtein?.trim();
  const dP = modalForm.value.dinnerProtein?.trim();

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
    return `Cannot assign meals: Duplicate viand detected in ${duplicates.join(', ')}. Hospital meal standards require distinct viands for each meal.`;
  }
  return null;
});

function slotHasDuplicateViand(slotKey) {
  const current = modalForm.value[slotKey + 'Protein']?.trim()?.toLowerCase();
  if (!current) return false;
  const otherKeys = ['breakfast', 'lunch', 'dinner'].filter(k => k !== slotKey);
  return otherKeys.some(k => modalForm.value[k + 'Protein']?.trim()?.toLowerCase() === current);
}

// Incomplete meal check
const incompleteMealReason = computed(() => {
  const hasAnyDish = !!(
    modalForm.value.breakfastCarb || modalForm.value.breakfastProtein || modalForm.value.breakfastSide ||
    modalForm.value.lunchCarb || modalForm.value.lunchProtein || modalForm.value.lunchSide ||
    modalForm.value.dinnerCarb || modalForm.value.dinnerProtein || modalForm.value.dinnerSide
  );
  if (!hasAnyDish) {
    return 'Cannot assign meals: Please select dishes for Breakfast, Lunch, and Dinner.';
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
    return `Cannot assign meals: Missing ${missingParts.join(', ')}. Each meal requires both a Carb and a Viand.`;
  }

  return null;
});

const mealValidationMessage = computed(() => {
  return duplicateViandReason.value || incompleteMealReason.value;
});

const isMealPlanInvalid = computed(() => {
  return !!mealValidationMessage.value;
});

// Watch props to initialize form when opened
watch(
  () => props.show,
  (isOpen) => {
    if (isOpen) {
      modalSuccess.value = false;
      modalError.value = '';
      const existing = props.existingMeal;
      modalForm.value = {
        date: existing?.date ?? today,
        breakfastCarb: existing?.breakfastCarb ?? '',
        breakfastProtein: existing?.breakfastProtein ?? '',
        breakfastSide: existing?.breakfastSide ?? '',
        lunchCarb: existing?.lunchCarb ?? '',
        lunchProtein: existing?.lunchProtein ?? '',
        lunchSide: existing?.lunchSide ?? '',
        dinnerCarb: existing?.dinnerCarb ?? '',
        dinnerProtein: existing?.dinnerProtein ?? '',
        dinnerSide: existing?.dinnerSide ?? '',
        breakfastPortion: existing?.breakfastPortion ?? 1.0,
        lunchPortion: existing?.lunchPortion ?? 1.0,
        dinnerPortion: existing?.dinnerPortion ?? 1.0,
        breakfastCost: existing?.breakfastCost ?? 0,
        lunchCost: existing?.lunchCost ?? 0,
        dinnerCost: existing?.dinnerCost ?? 0,
        totalCost: existing?.totalCost ?? 0,
        feedingInstructions: existing?.feedingInstructions ?? activePrescription.value?.feedingInstructions ?? ''
      };
      calcModalCost();
    }
  },
  { immediate: true }
);

function closeModal() {
  modalSuccess.value = false;
  modalError.value = '';
  emit('close');
}

function handleBackdropClick() {
  if (!isSubmitting.value) {
    closeModal();
  }
}

function emitViewProfile() {
  emit('view-profile', props.patient);
}

function validateMealPlan(patientId, selectedDishesList, totalCost, assignDate) {
  if (isNpoPatient.value) {
    return `Clinical Safety Block: Cannot assign meals to ${props.patient?.name || 'this patient'} because their active Doctor prescription is "${activePrescription.value?.dietType}" (No oral intake permitted).`;
  }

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

  if (isMealPlanInvalid.value) {
    return mealValidationMessage.value;
  }

  const dateToCheck = assignDate || modalForm.value.date || today;
  if (dateToCheck < today) {
    return `Cannot assign meals for a past date (${dateToCheck}). Please select today (${today}) or an upcoming date.`;
  }

  if (totalCost > budgetLimit.value) {
    return `This meal plan costs ₱${totalCost.toFixed(2)}, which exceeds the daily budget limit of ₱${budgetLimit.value.toFixed(2)}.`;
  }

  const rx = activePrescription.value;
  if (rx && rx.dietType) {
    const prescribedDiets = rx.dietType.split(', ').map(d => d.trim().toLowerCase()).filter(Boolean);
    if (prescribedDiets.length > 0) {
      for (const dish of selectedDishes) {
        const dishCats = (dish.dietCategories || []).map(c => c.trim().toLowerCase());
        const hasMatch = prescribedDiets.some(diet => dishCats.includes(diet));
        if (!hasMatch) {
          return `Cannot assign ${dish.name} because it does not match the patient's prescribed ${rx.dietType} diet.`;
        }
      }
    }
  }

  return null;
}

async function handleSubmit() {
  if (!props.patient?.id || isSubmitting.value) return;

  modalError.value = '';
  if (isNpoPatient.value) {
    modalError.value = `Clinical Safety Block: Cannot assign meals to ${props.patient?.name || 'this patient'} because their active Doctor prescription is "${activePrescription.value?.dietType}" (No oral intake permitted).`;
    return;
  }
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

  const errorMsg = validateMealPlan(props.patient.id, selectedDishesList, modalForm.value.totalCost, modalForm.value.date);
  if (errorMsg) {
    modalError.value = errorMsg;
    return;
  }

  isSubmitting.value = true;

  const assignment = {
    id: props.existingMeal?.id ?? `MA${String(dataStore.mealAssignments.length + 1).padStart(3, '0')}`,
    patientId: props.patient.id,
    patientName: props.patient.name,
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

  const wasEditing = Boolean(props.existingMeal?.id);

  try {
    await dataStore.addMealAssignment(assignment);
    isSubmitting.value = false;
    emit('saved', { patient: props.patient, assignment });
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
    isSubmitting.value = false;
  }
}

function getPatientInitials(name) {
  if (!name) return 'PT';
  return name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase();
}

function toSentenceCase(str) {
  if (!str) return '';
  return str.charAt(0).toUpperCase() + str.slice(1);
}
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
