<template>
  <div class="space-y-5 flex flex-col">
    <!-- Standalone Header (when hideHeader is false) -->
    <div v-if="!props.hideHeader" class="flex items-center justify-between shrink-0">
      <div class="flex items-center space-x-4">
        <div class="w-12 h-12 bg-[#3b8c66] rounded-xl flex items-center justify-center text-white shadow-sm shrink-0">
          <UtensilsCrossed :size="24" />
        </div>
        <div>
          <h1 class="text-2xl font-bold text-gray-800 tracking-tight">Daily Production</h1>
          <p class="text-sm text-gray-500">Assign bulk meals per diet group and dispatch to kitchen</p>
        </div>
      </div>
      <div class="flex items-center space-x-3 bg-white p-2 rounded-xl border border-gray-200 shadow-sm">
        <label class="text-sm font-semibold text-gray-600 pl-2">Production Date:</label>
        <input v-model="selectedDate" type="date" :min="todayStr" class="border-none bg-gray-50 rounded-lg px-3 py-1.5 text-sm font-semibold text-gray-800 outline-none focus:ring-2 focus:ring-[#3b8c66]/20 transition-shadow" />
        <button @click="loadCycleMenu" class="ml-2 px-3 py-1.5 bg-[#f3faf5] hover:bg-[#e5f4ea] text-[#2c6b4d] border border-[#cfe8d7] rounded-lg text-sm font-semibold flex items-center space-x-1.5 transition-colors cursor-pointer">
          <CalendarCheck :size="16" />
          <span>Load Cycle Menu</span>
        </button>
      </div>
    </div>

    <!-- Step 2 Guided Banner (100% Matching Step 1 Design) -->
    <div v-else class="bg-[#f3faf5] border border-[#cfe8d7] rounded-2xl p-4 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-3 shrink-0">
      <div class="flex items-start sm:items-center space-x-3">
        <div class="w-9 h-9 rounded-xl bg-[#3b8c66] text-white flex items-center justify-center font-bold text-sm shadow-xs shrink-0 mt-0.5 sm:mt-0">
          2
        </div>
        <div>
          <div class="flex flex-wrap items-center gap-x-3 gap-y-1">
            <h2 class="text-sm font-bold text-gray-900">
              Step 2: Bulk Production & Kitchen Prep
            </h2>
            <span class="inline-flex items-center text-xs font-semibold text-[#2f7353]">
              <span class="w-2 h-2 rounded-full bg-[#3b8c66] mr-1.5 shrink-0"></span>
              {{ unassignedBulkCount }} for Bulk · {{ individualAssignedTodayCount }} Individual Saved
            </span>
          </div>
          <p class="text-xs text-gray-600 mt-0.5">
            Select each diet group below to assign bulk meals for remaining inpatients. Individual custom trays are protected.
          </p>
        </div>
      </div>

      <div class="flex items-center gap-2 shrink-0">
        <button
          type="button"
          @click="emit('go-to-assignment')"
          class="inline-flex items-center justify-center space-x-1.5 px-3.5 py-2.5 rounded-xl text-xs sm:text-sm font-semibold bg-white hover:bg-gray-50 text-gray-700 border border-[#cfe8d7] transition-colors cursor-pointer shrink-0"
          title="Return to Step 1: Individual Meal Assignment"
        >
          <ChevronLeft :size="15" />
          <span>Step 1</span>
        </button>
        <button
          type="button"
          @click="emit('go-to-review')"
          class="inline-flex items-center justify-center space-x-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold bg-[#3b8c66] hover:bg-[#2f7353] text-white shadow-sm transition-all duration-150 active:scale-95 cursor-pointer shrink-0"
          title="Proceed to Step 3: Meal Review"
        >
          <span>Proceed to Meal Review</span>
          <ChevronRight :size="16" />
        </button>
      </div>
    </div>

    <!-- Main Diet Groups Card (Clean Full-Width Overview) -->
    <div class="bg-white rounded-2xl border border-gray-200/90 shadow-sm overflow-hidden">
      <!-- Toolbar Header -->
      <div class="px-6 py-4 border-b border-gray-100 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div>
          <div class="flex flex-wrap items-center gap-x-3 gap-y-1">
            <h2 class="text-base font-bold text-gray-900">Select a Diet Group</h2>
            <span v-if="dietGroups.length > 0" class="inline-flex items-center text-xs font-semibold text-gray-500">
              <span class="w-2 h-2 rounded-full mr-1.5 shrink-0" :class="completedGroupsCount === dietGroups.length ? 'bg-[#3b8c66]' : 'bg-amber-400'"></span>
              {{ completedGroupsCount }} of {{ dietGroups.length }} Groups Ready
            </span>
          </div>
          <p class="text-xs text-gray-500 mt-0.5">
            Choose a diet group to assign Breakfast, Lunch, and Dinner for all patients in that group
          </p>
        </div>

        <!-- Compact Controls: Date, Cycle Menu, Include Assigned -->
        <div class="flex flex-wrap items-center gap-2.5">
          <div class="inline-flex items-center space-x-2 bg-slate-50 px-3 py-1.5 rounded-xl border border-gray-200/90">
            <label class="text-[11px] font-semibold text-gray-500 uppercase tracking-wider">Date</label>
            <input
              v-model="selectedDate"
              type="date"
              :min="todayStr"
              class="bg-transparent text-xs font-semibold text-gray-800 outline-none cursor-pointer"
            />
          </div>

          <button
            type="button"
            @click="loadCycleMenu"
            class="inline-flex items-center space-x-1.5 px-3 py-2 bg-[#f3faf5] hover:bg-[#e5f4ea] text-[#2c6b4d] border border-[#cfe8d7] rounded-xl text-xs font-semibold transition-colors cursor-pointer"
          >
            <CalendarCheck :size="14" />
            <span>Load Cycle Menu</span>
          </button>

          <label for="toggleAssigned" class="inline-flex items-center space-x-2 px-3 py-2 bg-white hover:bg-gray-50 border border-gray-200 rounded-xl text-xs text-gray-600 font-medium cursor-pointer select-none transition-colors">
            <input
              type="checkbox"
              id="toggleAssigned"
              v-model="includeAssignedPatients"
              class="w-3.5 h-3.5 text-[#3b8c66] rounded border-gray-300 focus:ring-[#3b8c66] cursor-pointer"
            />
            <span>Include assigned</span>
          </label>
        </div>
      </div>

      <!-- Diet Group Cards Grid -->
      <div class="p-6">
        <!-- Clinical Safety Notice: Active NPO patients excluded from meal production -->
        <div
          v-if="npoExcludedPatients.length > 0"
          class="mb-4 p-3.5 rounded-xl bg-red-50 border border-red-200 text-xs text-red-900 flex items-start gap-2.5"
        >
          <ShieldAlert :size="16" class="text-red-600 shrink-0 mt-0.5" />
          <div>
            <p class="font-bold text-red-800">
              {{ npoExcludedPatients.length }} Active Patient{{ npoExcludedPatients.length === 1 ? '' : 's' }} on NPO (Nothing by Mouth) Excluded from Meal Production
            </p>
            <p class="text-[11px] text-red-700 mt-0.5">
              No oral intake permitted: {{ npoExcludedPatients.map(p => p.name).join(', ') }}
            </p>
          </div>
        </div>

        <div v-if="dietGroups.length > 0" class="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          <div
            v-for="group in dietGroups"
            :key="group.dietType"
            @click="openGroupModal(group)"
            class="group bg-white rounded-2xl border p-5 transition-all duration-150 cursor-pointer flex flex-col justify-between hover:shadow-md"
            :class="(hasGroupDuplicateViand(group.dietType) || isGroupOverBudget(group.dietType))
              ? 'border-rose-200 hover:border-rose-300'
              : getGroupFilledSlotsCount(group.dietType) === 3
                ? 'border-[#cfe8d7] hover:border-[#3b8c66]'
                : 'border-gray-200/90 hover:border-[#3b8c66]/60'"
          >
            <!-- Top: Diet Title + Status Dot -->
            <div>
              <div class="flex items-start justify-between gap-3">
                <div class="min-w-0">
                  <h3 class="text-sm font-bold text-gray-900 group-hover:text-[#2c6b4d] transition-colors leading-snug">
                    {{ group.dietType }}
                  </h3>
                  <p class="text-xs text-gray-500 mt-0.5">
                    {{ group.patients.length }} {{ group.patients.length === 1 ? 'patient' : 'patients' }}
                  </p>
                </div>

                <!-- Minimalist Status Dot -->
                <span
                  v-if="isGroupOverBudget(group.dietType)"
                  class="inline-flex items-center gap-1.5 text-[11px] font-semibold text-rose-600 shrink-0 mt-0.5"
                >
                  <span class="w-2 h-2 rounded-full bg-rose-500"></span>
                  Over Budget
                </span>
                <span
                  v-else-if="hasGroupDuplicateViand(group.dietType)"
                  class="inline-flex items-center gap-1.5 text-[11px] font-semibold text-rose-600 shrink-0 mt-0.5"
                >
                  <span class="w-2 h-2 rounded-full bg-rose-500"></span>
                  Repeated
                </span>
                <span
                  v-else-if="getGroupFilledSlotsCount(group.dietType) === 3"
                  class="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#2c6b4d] shrink-0 mt-0.5"
                >
                  <span class="w-2 h-2 rounded-full bg-[#3b8c66]"></span>
                  Ready
                </span>
                <span
                  v-else-if="getGroupFilledSlotsCount(group.dietType) > 0"
                  class="inline-flex items-center gap-1.5 text-[11px] font-semibold text-amber-700 shrink-0 mt-0.5"
                >
                  <span class="w-2 h-2 rounded-full bg-amber-500"></span>
                  {{ getGroupFilledSlotsCount(group.dietType) }}/3 Meals
                </span>
                <span
                  v-else
                  class="inline-flex items-center gap-1.5 text-[11px] font-medium text-gray-400 shrink-0 mt-0.5"
                >
                  <span class="w-2 h-2 rounded-full bg-gray-300"></span>
                  Pending
                </span>
              </div>

              <!-- Mini Meal Progress Strip -->
              <div class="mt-4 flex items-center gap-4 text-[11px] text-gray-500">
                <span class="inline-flex items-center gap-1.5">
                  <span class="w-1.5 h-1.5 rounded-full" :class="getSlotDotClass(group.dietType, 'breakfast')"></span>
                  Breakfast
                </span>
                <span class="inline-flex items-center gap-1.5">
                  <span class="w-1.5 h-1.5 rounded-full" :class="getSlotDotClass(group.dietType, 'lunch')"></span>
                  Lunch
                </span>
                <span class="inline-flex items-center gap-1.5">
                  <span class="w-1.5 h-1.5 rounded-full" :class="getSlotDotClass(group.dietType, 'dinner')"></span>
                  Dinner
                </span>
              </div>

              <!-- Concise Safety Line (Icon ONLY if allergies exist) -->
              <div class="mt-3 flex items-center gap-1.5 text-xs min-h-[18px]">
                <template v-if="getGroupAllergies(group).length > 0">
                  <ShieldAlert :size="13" class="text-red-500 shrink-0" />
                  <span class="text-red-600 font-medium truncate" :title="getGroupAllergies(group).join(', ')">
                    Blocked: {{ getGroupAllergies(group).join(', ') }}
                  </span>
                </template>
                <template v-else-if="getGroupPatientsWithAllergies(group).length > 0">
                  <span class="w-1.5 h-1.5 rounded-full bg-amber-500 shrink-0"></span>
                  <span class="text-amber-700 font-medium truncate">
                    {{ getGroupPatientsWithAllergies(group).length }} patient dietary restriction(s)
                  </span>
                </template>
                <span v-else class="text-gray-400 text-[11px]">No allergy alerts in this group</span>
              </div>
            </div>

            <!-- Footer Row: Cost + Assign CTA -->
            <div class="mt-4 pt-3.5 border-t border-gray-100 flex items-center justify-between">
              <div class="text-xs text-gray-500">
                <template v-if="isGroupOverBudget(group.dietType)">
                  <strong class="text-rose-600 font-semibold">₱{{ calculateGroupPerPatientCost(group.dietType).toFixed(2) }} / pt</strong>
                  <span class="text-rose-500 text-[11px] ml-1">(Limit ₱{{ budgetCap.toFixed(2) }})</span>
                </template>
                <template v-else>
                  Group Cost: <strong class="text-gray-900 font-semibold">₱{{ calculateGroupTotalCost(group).toFixed(2) }}</strong>
                </template>
              </div>
              <span class="inline-flex items-center gap-1 text-xs font-semibold text-[#3b8c66] group-hover:text-[#2f7353] transition-colors">
                <span>{{ getGroupFilledSlotsCount(group.dietType) > 0 ? 'Edit Meals' : 'Assign Meals' }}</span>
                <ChevronRight :size="14" class="transform group-hover:translate-x-0.5 transition-transform" />
              </span>
            </div>
          </div>
        </div>

        <!-- Empty State -->
        <div v-else class="text-center py-14">
          <div class="w-14 h-14 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-3 border border-gray-200">
            <Users :size="24" class="text-gray-300" />
          </div>
          <h3 class="text-sm font-bold text-gray-700">No Diet Groups Remaining</h3>
          <p class="text-xs text-gray-500 max-w-sm mx-auto mt-1">
            All active patients with prescriptions are already assigned individually, or enable "Include assigned" to review them.
          </p>
        </div>
      </div>
    </div>

    <!-- Sleek Sticky Financial Summary & Dispatch Bar -->
    <div class="bg-white border border-gray-200/90 rounded-2xl shadow-sm py-3.5 px-5 shrink-0 flex flex-col sm:flex-row sm:items-center justify-between gap-4 z-10 sticky bottom-0">
      <div class="flex-1 max-w-xl">
        <div class="flex flex-wrap justify-between items-center gap-2 mb-1.5">
          <div class="flex items-center gap-3 text-xs">
            <span class="font-bold text-gray-900">Production Summary</span>
            <span class="text-gray-300">·</span>
            <span class="text-gray-500">Total Cost: <strong class="text-gray-900 font-semibold">₱{{ grandTotalCost.toFixed(2) }}</strong></span>
          </div>
          <div class="flex items-center gap-1.5 text-xs">
            <span class="text-gray-400">Avg / Patient:</span>
            <span class="font-bold" :class="budgetStatus.textColor">
              ₱{{ averageCostPerPatient.toFixed(2) }}
            </span>
            <span class="text-gray-400">/ ₱{{ budgetCap.toFixed(2) }}</span>
          </div>
        </div>

        <!-- Slim Budget Health Meter -->
        <div class="h-2 bg-gray-100 rounded-full overflow-hidden">
          <div
            class="h-full transition-all duration-500 rounded-full"
            :class="budgetStatus.barColor"
            :style="{ width: `${Math.min(100, budgetPercent)}%` }"
          ></div>
        </div>

        <!-- Budget Exceeded Warning (Per-group OR hospital average) -->
        <p v-if="budgetStatus.status === 'danger'" class="text-xs text-rose-600 font-semibold mt-1.5 flex items-center gap-1.5">
          <AlertTriangle :size="13" class="shrink-0" />
          <span v-if="overBudgetGroupsList.length > 0">
            Daily limit (₱{{ budgetCap.toFixed(2) }}/patient) exceeded in: {{ overBudgetGroupsList.map(g => `${g.dietType} (₱${g.costPerPatient.toFixed(2)}/pt)`).join(', ') }}. Swap a dish to lower cost.
          </span>
          <span v-else>Budget cap exceeded. Swap a dish to lower the average patient cost.</span>
        </p>
      </div>

      <div class="shrink-0 flex items-center space-x-2.5">
        <button
          type="button"
          @click="saveDraftManually"
          class="px-4 py-2 bg-white hover:bg-gray-50 text-gray-700 rounded-xl font-semibold text-xs transition-colors border border-gray-200 cursor-pointer"
        >
          Save Draft
        </button>
        <button
          type="button"
          @click="showPrepSheetPreview"
          :disabled="budgetStatus.status === 'danger'"
          class="px-4 py-2 rounded-xl font-semibold text-xs transition-colors flex items-center space-x-1.5"
          :class="budgetStatus.status === 'danger' ? 'bg-gray-200 text-gray-400 cursor-not-allowed' : 'bg-[#3b8c66] hover:bg-[#2f7353] text-white shadow-xs cursor-pointer'"
        >
          <UtensilsCrossed :size="14" />
          <span>Dispatch & Preview</span>
        </button>
      </div>
    </div>

    <!-- ═══════════════════════════════════════════════════════ -->
    <!-- Bulk Group Meal Assignment Modal (Minimalist & Spacious) -->
    <!-- ═══════════════════════════════════════════════════════ -->
    <transition name="fade">
      <div
        v-if="isGroupModalOpen && selectedGroup"
        @mousedown.self="closeGroupModal"
        class="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4"
      >
        <div class="bg-white rounded-2xl shadow-xl w-full max-w-4xl max-h-[90vh] flex flex-col overflow-hidden" @click.stop>
          <!-- Modal Header (Diet Name Highlighted — Matching Step 1 Modal) -->
          <div class="px-6 py-4 border-b border-gray-200/80 bg-white flex justify-between items-center shrink-0">
            <div class="flex items-center space-x-3.5 min-w-0">
              <div class="w-11 h-11 rounded-full bg-[#f3faf5] text-[#3b8c66] border border-[#cfe8d7] flex items-center justify-center font-bold text-sm shrink-0">
                {{ selectedGroup.patients.length }}
              </div>
              <div class="min-w-0">
                <p class="text-[11px] font-semibold uppercase tracking-wider text-[#3b8c66] leading-none">
                  Bulk Meal Assignment
                </p>
                <h2 class="text-lg font-bold text-gray-900 mt-1 leading-tight truncate">
                  {{ selectedGroup.dietType }}
                </h2>
                <p class="text-xs text-gray-500 mt-0.5">
                  {{ selectedGroup.patients.length }} {{ selectedGroup.patients.length === 1 ? 'patient' : 'patients' }} · Per Patient:
                  <strong :class="isGroupOverBudget(selectedGroup.dietType) ? 'text-rose-600' : 'text-gray-800'">
                    ₱{{ calculateGroupPerPatientCost(selectedGroup.dietType).toFixed(2) }}
                  </strong>
                  <span class="text-gray-400"> / ₱{{ budgetCap.toFixed(2) }}</span>
                  · Group Total: <strong class="text-gray-800">₱{{ calculateGroupTotalCost(selectedGroup).toFixed(2) }}</strong>
                </p>
              </div>
            </div>
            <button
              type="button"
              @click="closeGroupModal"
              class="text-gray-400 hover:text-gray-600 p-1.5 rounded-full hover:bg-gray-100 transition-colors cursor-pointer shrink-0"
            >
              <X :size="20" />
            </button>
          </div>

          <!-- Compact Sticky Info & Safety Strip (Collapsible Patients + Safety Details) -->
          <div class="bg-slate-50/90 border-b border-gray-200/80 px-6 py-2.5 shrink-0">
            <div class="flex flex-wrap items-center justify-between gap-2 text-xs">
              <!-- Left: Concise Allergy / Safety Summary -->
              <div class="flex flex-wrap items-center gap-x-4 gap-y-1 min-w-0">
                <div v-if="getGroupAllergies(selectedGroup).length > 0" class="flex items-center gap-1.5">
                  <ShieldAlert :size="14" class="text-red-500 shrink-0" />
                  <span class="text-[11px] font-semibold text-red-600 uppercase tracking-wider">Blocked</span>
                  <span class="font-semibold text-red-700">{{ getGroupAllergies(selectedGroup).join(', ') }}</span>
                </div>
                <div v-else-if="getDietForbiddenFoods(selectedGroup.dietType).length > 0" class="flex items-center gap-1.5">
                  <span class="w-2 h-2 rounded-full bg-amber-500 shrink-0"></span>
                  <span class="text-gray-600 font-medium">Diet restrictions active for this group</span>
                </div>
                <span v-else class="text-gray-400">No allergy alerts recorded in this group</span>
              </div>

              <!-- Right: Clean Collapsible Toggles -->
              <div class="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  @click="isPatientsExpanded = !isPatientsExpanded"
                  class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-medium border transition-colors cursor-pointer"
                  :class="isPatientsExpanded ? 'bg-[#f3faf5] text-[#2c6b4d] border-[#cfe8d7]' : 'bg-white text-gray-600 border-gray-200 hover:bg-gray-50'"
                >
                  <Users :size="12" />
                  <span>Patients ({{ selectedGroup.patients.length }})</span>
                  <ChevronDown :size="13" class="transition-transform duration-150" :class="{ 'rotate-180': isPatientsExpanded }" />
                </button>

                <button
                  v-if="getGroupAllergies(selectedGroup).length > 0 || getDietForbiddenFoods(selectedGroup.dietType).length > 0 || getGroupPatientsWithAllergies(selectedGroup).length > 0"
                  type="button"
                  @click="isModalSafetyOpen = !isModalSafetyOpen"
                  class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-medium border transition-colors cursor-pointer"
                  :class="isModalSafetyOpen ? 'bg-red-50 text-red-700 border-red-200' : 'bg-white text-gray-600 border-gray-200 hover:bg-gray-50'"
                >
                  <span>Safety Details</span>
                  <ChevronDown :size="13" class="transition-transform duration-150" :class="{ 'rotate-180': isModalSafetyOpen }" />
                </button>
              </div>
            </div>

            <!-- Collapsible Included Patients List -->
            <div v-if="isPatientsExpanded" class="mt-2.5 pt-2.5 border-t border-gray-200/70 max-h-32 overflow-y-auto">
              <div class="flex flex-wrap gap-1.5">
                <span
                  v-for="p in selectedGroup.patients"
                  :key="p.id"
                  class="text-[11px] font-medium bg-white border border-gray-200/90 px-2.5 py-1 rounded-lg text-gray-700"
                >
                  {{ p.name }}<span v-if="p.ward || p.room" class="text-gray-400 font-normal"> · {{ p.ward || p.room }}</span>
                </span>
              </div>
            </div>

            <!-- Collapsible Safety Details Panel -->
            <div v-if="isModalSafetyOpen" class="mt-2.5 pt-2.5 border-t border-gray-200/70 max-h-44 overflow-y-auto grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
              <!-- Forbidden Foods -->
              <div class="p-3 bg-white rounded-xl border border-gray-200/90">
                <p class="text-[11px] font-bold text-gray-600 uppercase tracking-wider mb-1.5">
                  Avoid for {{ selectedGroup.dietType }}
                </p>
                <div v-if="getDietForbiddenFoods(selectedGroup.dietType).length > 0" class="flex flex-wrap gap-x-3 gap-y-1">
                  <span
                    v-for="f in getDietForbiddenFoods(selectedGroup.dietType)"
                    :key="f"
                    class="inline-flex items-center gap-1.5 text-xs text-gray-700"
                  >
                    <span class="w-1.5 h-1.5 rounded-full bg-amber-500 shrink-0"></span>
                    {{ f }}
                  </span>
                </div>
                <p v-else class="text-xs text-gray-400 italic">Standard hospital diet guidelines apply.</p>
              </div>

              <!-- Flagged Patients -->
              <div class="p-3 bg-white rounded-xl border border-gray-200/90">
                <p class="text-[11px] font-bold text-red-600 uppercase tracking-wider mb-1.5">
                  Flagged Patients ({{ getGroupPatientsWithAllergies(selectedGroup).length }})
                </p>
                <div v-if="getGroupPatientsWithAllergies(selectedGroup).length > 0" class="space-y-1.5">
                  <div
                    v-for="item in getGroupPatientsWithAllergies(selectedGroup)"
                    :key="item.patient.id"
                    class="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs"
                  >
                    <span class="font-semibold text-gray-800">{{ item.patient.name }}</span>
                    <span v-for="a in item.allergies" :key="a" class="inline-flex items-center gap-1 text-red-600 font-medium">
                      <span class="w-1.5 h-1.5 rounded-full bg-red-500"></span>{{ a }}
                    </span>
                    <span v-for="r in item.restrictions" :key="r" class="inline-flex items-center gap-1 text-amber-700">
                      <span class="w-1.5 h-1.5 rounded-full bg-amber-500"></span>{{ r }}
                    </span>
                  </div>
                </div>
                <p v-else class="text-xs text-gray-400 italic">No individual allergies or restrictions flagged.</p>
              </div>
            </div>
          </div>

          <!-- Modal Body: Clean Full-Width Breakfast / Lunch / Dinner Cards -->
          <div class="p-6 overflow-y-auto flex-1 space-y-4 bg-white">
            <!-- Live Per-Patient Budget Limit Warning -->
            <div v-if="isGroupOverBudget(selectedGroup.dietType)" class="p-3 bg-rose-50/80 border border-rose-200 rounded-xl text-rose-800 text-xs flex items-start gap-2 leading-relaxed">
              <AlertTriangle :size="15" class="shrink-0 mt-0.5 text-rose-500" />
              <div>
                <span class="font-semibold">Daily Budget Limit Exceeded:</span>
                This diet group costs <strong>₱{{ calculateGroupPerPatientCost(selectedGroup.dietType).toFixed(2) }}</strong> per patient, exceeding the hospital daily limit of <strong>₱{{ budgetCap.toFixed(2) }}</strong>. Please swap to lower-cost dishes before dispatching.
              </div>
            </div>

            <!-- Repeated Viand Alert Banner -->
            <div v-if="selectedGroupDuplicateViandWarning" class="p-3 bg-rose-50/80 border border-rose-200 rounded-xl text-rose-800 text-xs flex items-start gap-2 leading-relaxed">
              <AlertTriangle :size="15" class="shrink-0 mt-0.5 text-rose-500" />
              <div>
                <span class="font-semibold">Viand Repetition Warning:</span> {{ selectedGroupDuplicateViandWarning }}
              </div>
            </div>

            <!-- Breakfast Slot -->
            <div class="bg-white border border-gray-200/90 hover:border-gray-300 rounded-xl p-4 transition-colors">
              <div class="flex items-center justify-between mb-3">
                <div class="flex items-center space-x-2">
                  <Sunrise :size="15" class="text-amber-500" />
                  <h3 class="text-xs font-bold text-gray-800 uppercase tracking-wider">Breakfast</h3>
                </div>
                <span v-if="isGroupViandDuplicate(selectedGroup.dietType, 'breakfast')" class="inline-flex items-center gap-1.5 text-[11px] font-semibold text-rose-600">
                  <span class="w-1.5 h-1.5 rounded-full bg-rose-500"></span>
                  Repeated Viand
                </span>
                <span v-else-if="groupSelections[selectedGroup.dietType]?.breakfastCarb && groupSelections[selectedGroup.dietType]?.breakfastProtein" class="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#2c6b4d]">
                  <span class="w-1.5 h-1.5 rounded-full bg-[#3b8c66]"></span>
                  Complete
                </span>
                <span v-else-if="groupSelections[selectedGroup.dietType]?.breakfastCarb || groupSelections[selectedGroup.dietType]?.breakfastProtein" class="inline-flex items-center gap-1.5 text-[11px] font-semibold text-amber-700">
                  <span class="w-1.5 h-1.5 rounded-full bg-amber-500"></span>
                  Incomplete
                </span>
                <span v-else class="inline-flex items-center gap-1.5 text-[11px] font-medium text-gray-400">
                  <span class="w-1.5 h-1.5 rounded-full bg-gray-300"></span>
                  Unassigned
                </span>
              </div>
              <div class="grid grid-cols-1 md:grid-cols-3 gap-3">
                <div>
                  <span class="text-[11px] font-medium text-gray-500">Carb</span>
                  <SearchableSelect
                    v-model="groupSelections[selectedGroup.dietType].breakfastCarb"
                    :options="getDishesByComponent('Breakfast', selectedGroup.dietType, 'Carbohydrate-Controlled Diet')"
                    placeholder="Select carb..."
                    class="mt-1"
                  />
                </div>
                <div>
                  <span class="text-[11px] font-medium text-gray-500">Viand</span>
                  <SearchableSelect
                    v-model="groupSelections[selectedGroup.dietType].breakfastProtein"
                    :options="getDishesByComponent('Breakfast', selectedGroup.dietType, 'Protein/Viand')"
                    placeholder="Select viand..."
                    class="mt-1"
                  />
                </div>
                <div>
                  <span class="text-[11px] font-medium text-gray-500">Side / Fruit</span>
                  <SearchableSelect
                    v-model="groupSelections[selectedGroup.dietType].breakfastSide"
                    :options="getDishesByComponent('Breakfast', selectedGroup.dietType, 'Side/Fruit')"
                    placeholder="Optional..."
                    class="mt-1"
                  />
                </div>
              </div>
            </div>

            <!-- Lunch Slot -->
            <div class="bg-white border border-gray-200/90 hover:border-gray-300 rounded-xl p-4 transition-colors">
              <div class="flex items-center justify-between mb-3">
                <div class="flex items-center space-x-2">
                  <Sun :size="15" class="text-orange-500" />
                  <h3 class="text-xs font-bold text-gray-800 uppercase tracking-wider">Lunch</h3>
                </div>
                <span v-if="isGroupViandDuplicate(selectedGroup.dietType, 'lunch')" class="inline-flex items-center gap-1.5 text-[11px] font-semibold text-rose-600">
                  <span class="w-1.5 h-1.5 rounded-full bg-rose-500"></span>
                  Repeated Viand
                </span>
                <span v-else-if="groupSelections[selectedGroup.dietType]?.lunchCarb && groupSelections[selectedGroup.dietType]?.lunchProtein" class="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#2c6b4d]">
                  <span class="w-1.5 h-1.5 rounded-full bg-[#3b8c66]"></span>
                  Complete
                </span>
                <span v-else-if="groupSelections[selectedGroup.dietType]?.lunchCarb || groupSelections[selectedGroup.dietType]?.lunchProtein" class="inline-flex items-center gap-1.5 text-[11px] font-semibold text-amber-700">
                  <span class="w-1.5 h-1.5 rounded-full bg-amber-500"></span>
                  Incomplete
                </span>
                <span v-else class="inline-flex items-center gap-1.5 text-[11px] font-medium text-gray-400">
                  <span class="w-1.5 h-1.5 rounded-full bg-gray-300"></span>
                  Unassigned
                </span>
              </div>
              <div class="grid grid-cols-1 md:grid-cols-3 gap-3">
                <div>
                  <span class="text-[11px] font-medium text-gray-500">Carb</span>
                  <SearchableSelect
                    v-model="groupSelections[selectedGroup.dietType].lunchCarb"
                    :options="getDishesByComponent('Lunch', selectedGroup.dietType, 'Carbohydrate-Controlled Diet')"
                    placeholder="Select carb..."
                    class="mt-1"
                  />
                </div>
                <div>
                  <span class="text-[11px] font-medium text-gray-500">Viand</span>
                  <SearchableSelect
                    v-model="groupSelections[selectedGroup.dietType].lunchProtein"
                    :options="getDishesByComponent('Lunch', selectedGroup.dietType, 'Protein/Viand')"
                    placeholder="Select viand..."
                    class="mt-1"
                  />
                </div>
                <div>
                  <span class="text-[11px] font-medium text-gray-500">Side / Fruit</span>
                  <SearchableSelect
                    v-model="groupSelections[selectedGroup.dietType].lunchSide"
                    :options="getDishesByComponent('Lunch', selectedGroup.dietType, 'Side/Fruit')"
                    placeholder="Optional..."
                    class="mt-1"
                  />
                </div>
              </div>
            </div>

            <!-- Dinner Slot -->
            <div class="bg-white border border-gray-200/90 hover:border-gray-300 rounded-xl p-4 transition-colors">
              <div class="flex items-center justify-between mb-3">
                <div class="flex items-center space-x-2">
                  <Moon :size="15" class="text-indigo-500" />
                  <h3 class="text-xs font-bold text-gray-800 uppercase tracking-wider">Dinner</h3>
                </div>
                <span v-if="isGroupViandDuplicate(selectedGroup.dietType, 'dinner')" class="inline-flex items-center gap-1.5 text-[11px] font-semibold text-rose-600">
                  <span class="w-1.5 h-1.5 rounded-full bg-rose-500"></span>
                  Repeated Viand
                </span>
                <span v-else-if="groupSelections[selectedGroup.dietType]?.dinnerCarb && groupSelections[selectedGroup.dietType]?.dinnerProtein" class="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#2c6b4d]">
                  <span class="w-1.5 h-1.5 rounded-full bg-[#3b8c66]"></span>
                  Complete
                </span>
                <span v-else-if="groupSelections[selectedGroup.dietType]?.dinnerCarb || groupSelections[selectedGroup.dietType]?.dinnerProtein" class="inline-flex items-center gap-1.5 text-[11px] font-semibold text-amber-700">
                  <span class="w-1.5 h-1.5 rounded-full bg-amber-500"></span>
                  Incomplete
                </span>
                <span v-else class="inline-flex items-center gap-1.5 text-[11px] font-medium text-gray-400">
                  <span class="w-1.5 h-1.5 rounded-full bg-gray-300"></span>
                  Unassigned
                </span>
              </div>
              <div class="grid grid-cols-1 md:grid-cols-3 gap-3">
                <div>
                  <span class="text-[11px] font-medium text-gray-500">Carb</span>
                  <SearchableSelect
                    v-model="groupSelections[selectedGroup.dietType].dinnerCarb"
                    :options="getDishesByComponent('Dinner', selectedGroup.dietType, 'Carbohydrate-Controlled Diet')"
                    placeholder="Select carb..."
                    class="mt-1"
                  />
                </div>
                <div>
                  <span class="text-[11px] font-medium text-gray-500">Viand</span>
                  <SearchableSelect
                    v-model="groupSelections[selectedGroup.dietType].dinnerProtein"
                    :options="getDishesByComponent('Dinner', selectedGroup.dietType, 'Protein/Viand')"
                    placeholder="Select viand..."
                    class="mt-1"
                  />
                </div>
                <div>
                  <span class="text-[11px] font-medium text-gray-500">Side / Fruit</span>
                  <SearchableSelect
                    v-model="groupSelections[selectedGroup.dietType].dinnerSide"
                    :options="getDishesByComponent('Dinner', selectedGroup.dietType, 'Side/Fruit')"
                    placeholder="Optional..."
                    class="mt-1"
                  />
                </div>
              </div>
            </div>
          </div>

          <!-- Modal Footer: Quick Group Switcher + Done -->
          <div class="px-6 py-3.5 border-t border-gray-200/80 bg-white flex items-center justify-between gap-3 shrink-0">
            <div class="flex items-center gap-2">
              <button
                type="button"
                @click="goToAdjacentGroup(-1)"
                :disabled="selectedGroupIndex <= 0"
                class="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-semibold border border-gray-200 bg-white hover:bg-gray-50 text-gray-700 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer transition-colors"
              >
                <ChevronLeft :size="14" />
                <span>Prev</span>
              </button>
              <span class="text-xs text-gray-500 font-medium px-1">
                Group {{ selectedGroupIndex + 1 }} of {{ dietGroups.length }}
              </span>
              <button
                type="button"
                @click="goToAdjacentGroup(1)"
                :disabled="selectedGroupIndex >= dietGroups.length - 1"
                class="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-semibold border border-gray-200 bg-white hover:bg-gray-50 text-gray-700 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer transition-colors"
              >
                <span>Next</span>
                <ChevronRight :size="14" />
              </button>
            </div>

            <button
              type="button"
              @click="closeGroupModal"
              class="px-5 py-2 bg-[#3b8c66] hover:bg-[#2f7353] text-white rounded-xl text-xs font-semibold shadow-xs transition-colors cursor-pointer"
            >
              Done
            </button>
          </div>
        </div>
      </div>
    </transition>

    <!-- ═══════════════════════════════════════════════════════ -->
    <!-- Kitchen Prep Sheet Preview Modal -->
    <!-- ═══════════════════════════════════════════════════════ -->
    <transition name="fade">
      <div v-if="isPreviewModalOpen" class="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
        <div class="bg-white rounded-2xl shadow-2xl w-full max-w-lg flex flex-col overflow-hidden" @click.stop>
          <div class="p-5 border-b border-gray-100 flex justify-between items-center bg-gray-50">
            <div>
              <h2 class="text-lg font-bold text-gray-900">Confirm Kitchen Production Dispatch</h2>
              <p class="text-sm text-gray-500">Verify the aggregated ingredient list for the kitchen pull sheet</p>
            </div>
            <button type="button" @click="closePreviewModal" :disabled="isDispatching" class="text-gray-400 hover:text-gray-600 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer" aria-label="Close modal"><X :size="22" /></button>
          </div>
          
          <div class="p-6 bg-white flex-1 overflow-y-auto max-h-[60vh]">
            <div class="flex items-center justify-between mb-3">
              <h3 class="text-xs font-bold text-gray-500 uppercase tracking-wider">Ingredient Pull Checklist</h3>
              <button
                v-if="aggregatedIngredients.length > 0 && !isChecklistLoading"
                type="button"
                @click="toggleAllCheckboxes"
                :disabled="isDispatching"
                class="text-xs font-semibold text-emerald-600 hover:text-emerald-700 bg-emerald-50 hover:bg-emerald-100 px-2.5 py-1 rounded-md transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {{ isChecklistComplete ? 'Uncheck All' : 'Check All' }}
              </button>
            </div>

            <!-- Compact Checklist Completion Indicator -->
            <div
              v-if="isChecklistLoading"
              class="mb-4 p-3 rounded-xl border border-amber-200 bg-amber-50/80 flex items-center gap-2.5 text-xs text-amber-900"
            >
              <span class="w-4 h-4 border-2 border-amber-400 border-t-amber-700 rounded-full animate-spin shrink-0"></span>
              <span class="font-semibold">Loading required ingredients for kitchen pull checklist...</span>
            </div>

            <div
              v-else-if="totalRequiredIngredients > 0"
              class="mb-4 p-3 rounded-xl border transition-colors"
              :class="isChecklistComplete
                ? 'bg-emerald-50/80 border-emerald-200'
                : 'bg-amber-50/80 border-amber-200'"
            >
              <div class="flex items-center justify-between gap-2 text-xs">
                <div class="flex items-center gap-1.5 font-bold" :class="isChecklistComplete ? 'text-emerald-800' : 'text-amber-900'">
                  <CheckCircle v-if="isChecklistComplete" :size="15" class="text-emerald-600 shrink-0" />
                  <AlertTriangle v-else :size="15" class="text-amber-600 shrink-0" />
                  <span>{{ checkedIngredientsCount }} of {{ totalRequiredIngredients }} ingredients checked — {{ checklistCompletionPercent }}% complete</span>
                </div>
                <span
                  v-if="!isChecklistComplete"
                  class="px-2 py-0.5 rounded-full text-[11px] font-bold bg-amber-100 text-amber-800 border border-amber-300 shrink-0"
                >
                  {{ uncheckedIngredientsCount }} {{ uncheckedIngredientsCount === 1 ? 'ingredient' : 'ingredients' }} remaining
                </span>
                <span
                  v-else
                  class="px-2 py-0.5 rounded-full text-[11px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-300 shrink-0"
                >
                  Complete
                </span>
              </div>

              <!-- Compact Progress Bar -->
              <div
                class="mt-2 h-2 w-full rounded-full overflow-hidden"
                :class="isChecklistComplete ? 'bg-emerald-200/70' : 'bg-amber-200/70'"
                role="progressbar"
                :aria-valuenow="checklistCompletionPercent"
                aria-valuemin="0"
                aria-valuemax="100"
              >
                <div
                  class="h-full rounded-full transition-all duration-200"
                  :class="isChecklistComplete ? 'bg-emerald-500' : 'bg-amber-500'"
                  :style="{ width: `${checklistCompletionPercent}%` }"
                ></div>
              </div>

              <p
                v-if="isChecklistComplete"
                class="mt-2 text-xs font-semibold text-emerald-700"
              >
                All ingredients have been checked. Ready for kitchen production dispatch.
              </p>
            </div>

            <div
              v-else
              class="mb-4 p-3 rounded-xl border border-amber-200 bg-amber-50/80 flex items-start gap-2 text-xs text-amber-900"
            >
              <AlertTriangle :size="15" class="text-amber-600 mt-0.5 shrink-0" />
              <span class="font-semibold">No required ingredients are mapped for the selected dishes. Kitchen production dispatch is unavailable until ingredients are mapped.</span>
            </div>
            
            <div v-if="!isChecklistLoading && aggregatedIngredients.length > 0" class="space-y-2">
              <label
                v-for="ing in aggregatedIngredients"
                :key="ing.key"
                class="flex items-center justify-between p-3 border rounded-lg transition-colors cursor-pointer select-none"
                :class="[
                  ing.isLowStock
                    ? 'bg-red-50 border-red-200'
                    : isIngredientChecked(ing)
                      ? 'bg-emerald-50/50 border-emerald-200'
                      : 'border-gray-200 hover:border-gray-300 hover:bg-gray-50/60',
                  isDispatching ? 'opacity-70 pointer-events-none' : ''
                ]"
              >
                <div class="flex items-center space-x-3">
                  <input
                    type="checkbox"
                    :checked="isIngredientChecked(ing)"
                    :disabled="isDispatching"
                    @change="toggleIngredientCheck(ing)"
                    class="w-5 h-5 rounded border-gray-300 text-emerald-600 focus:ring-emerald-500 cursor-pointer"
                  />
                  <span class="font-semibold text-gray-800 text-sm">{{ ing.name }}</span>
                </div>
                <div class="text-right">
                  <span class="font-bold text-gray-900">{{ ing.totalQty.toFixed(2) }}</span>
                  <span class="text-gray-500 text-xs ml-1">{{ ing.unit }}</span>
                </div>
              </label>
            </div>
            
            <div v-else-if="!isChecklistLoading" class="text-center py-6 border border-dashed border-gray-200 rounded-lg">
              <p class="text-sm text-gray-500">No ingredients mapped for the selected dishes.</p>
            </div>

            <div v-if="hasLowStock" class="mt-4 p-3 bg-red-50 border border-red-200 rounded-lg flex items-start space-x-2">
              <AlertTriangle :size="16" class="text-red-600 mt-0.5 shrink-0" />
              <p class="text-xs text-red-700 font-semibold leading-relaxed">
                ⚠️ WARNING: Inventory for some ingredients is currently Low. Please notify purchasing.
              </p>
            </div>
          </div>
          
          <div class="p-4 border-t border-gray-100 bg-gray-50 space-y-3">
            <!-- Helper Message When Checklist Is Incomplete -->
            <div
              v-if="!isChecklistComplete"
              class="flex items-center gap-2 px-3 py-2 rounded-lg bg-amber-50 border border-amber-200 text-xs font-medium text-amber-800"
              role="status"
            >
              <AlertTriangle :size="14" class="text-amber-600 shrink-0" />
              <span>Please check all ingredients before confirming and dispatching the kitchen production records.</span>
            </div>

            <div class="flex flex-wrap justify-between items-center gap-3">
              <PrintDownloadActions
                print-label="Print Prep Sheet"
                download-label="Download PDF"
                print-tooltip="Print Kitchen Prep Sheet"
                download-tooltip="Download Kitchen Prep Sheet as PDF"
                theme="neutral"
                size="sm"
                :loading="isGeneratingPdf"
                @print="printPrepSheet"
                @download="downloadPrepSheetPdf"
              />
              <div class="flex space-x-3">
                <button
                  type="button"
                  @click="closePreviewModal"
                  :disabled="isDispatching"
                  class="px-4 py-2 bg-white border border-gray-200 text-gray-700 rounded-lg text-sm font-semibold hover:bg-gray-50 transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  @click="confirmDispatch"
                  :disabled="!canConfirmDispatch"
                  :aria-disabled="!canConfirmDispatch"
                  class="px-5 py-2 rounded-lg text-sm font-bold transition-colors inline-flex items-center space-x-2"
                  :class="canConfirmDispatch
                    ? 'bg-emerald-500 hover:bg-emerald-600 text-white cursor-pointer shadow-xs'
                    : 'bg-gray-300 text-gray-500 cursor-not-allowed opacity-75'"
                >
                  <span v-if="isDispatching" class="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin"></span>
                  <span>{{ isDispatching ? 'Dispatching...' : 'Confirm & Dispatch' }}</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </transition>

    <!-- Download PDF Toast Notification -->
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
const emit = defineEmits(['go-to-review', 'go-to-assignment']);
import { ref, computed, reactive, watch } from 'vue';
import { useDataStore, getLocalDateStr } from '@/stores/dataStore';
import { useAuthStore } from '@/stores/authStore';
import { useDialog } from '@/composables/useDialog';
import { useToast } from '@/composables/useToast';

const dialog = useDialog();
const toast = useToast();
const isDispatching = ref(false);
import { 
  UtensilsCrossed, Users, Sunrise, Sun, Moon, 
  CalendarCheck, AlertTriangle, FileText, CheckCircle, X,
  PanelLeftClose, PanelLeftOpen, Printer,
  ShieldAlert, ChevronDown, ChevronRight, ChevronLeft
} from 'lucide-vue-next';
import SearchableSelect from '@/components/common/SearchableSelect.vue';
import PrintDownloadActions from '@/components/common/PrintDownloadActions.vue';
import ToastNotification from '@/components/common/ToastNotification.vue';
import { exportDietitianPrepSheetPdf } from '@/utils/pdfDocuments';
import { 
  evaluateDishConflicts,
  extractPatientAllergies,
  extractPatientRestrictions,
  isNpoPrescription
} from '@/utils/conflictChecker';

const props = defineProps({
  hideHeader: { type: Boolean, default: false }
});

const dataStore = useDataStore();
const authStore = useAuthStore();

// State
const todayStr = getLocalDateStr();
const selectedDate = ref(getLocalDateStr());
const selectedGroup = ref(null);
const isSidebarOpen = ref(true);
const includeAssignedPatients = ref(false);
const isSafetyGuardOpen = ref(false);
const isGroupModalOpen = ref(false);
const isPatientsExpanded = ref(false);
const isModalSafetyOpen = ref(false);

function openGroupModal(group) {
  if (!group) return;
  selectedGroup.value = group;
  isPatientsExpanded.value = false;
  isModalSafetyOpen.value = false;
  isGroupModalOpen.value = true;
}

function closeGroupModal() {
  isGroupModalOpen.value = false;
}

const selectedGroupIndex = computed(() => {
  if (!selectedGroup.value) return -1;
  return dietGroups.value.findIndex(g => g.dietType === selectedGroup.value.dietType);
});

function goToAdjacentGroup(delta) {
  const nextIdx = selectedGroupIndex.value + delta;
  if (nextIdx >= 0 && nextIdx < dietGroups.value.length) {
    selectedGroup.value = dietGroups.value[nextIdx];
    isPatientsExpanded.value = false;
    isModalSafetyOpen.value = false;
  }
}

function getGroupFilledSlotsCount(dietType) {
  const sel = groupSelections[dietType];
  if (!sel) return 0;
  let count = 0;
  if (sel.breakfastCarb && sel.breakfastProtein) count++;
  if (sel.lunchCarb && sel.lunchProtein) count++;
  if (sel.dinnerCarb && sel.dinnerProtein) count++;
  return count;
}

function getSlotDotClass(dietType, slotKey) {
  const sel = groupSelections[dietType];
  if (!sel) return 'bg-gray-200';
  if (isGroupViandDuplicate(dietType, slotKey)) return 'bg-rose-500';
  if (sel[slotKey + 'Carb'] && sel[slotKey + 'Protein']) return 'bg-[#3b8c66]';
  if (sel[slotKey + 'Carb'] || sel[slotKey + 'Protein']) return 'bg-amber-400';
  return 'bg-gray-200';
}

function hasGroupDuplicateViand(dietType) {
  return (
    isGroupViandDuplicate(dietType, 'breakfast') ||
    isGroupViandDuplicate(dietType, 'lunch') ||
    isGroupViandDuplicate(dietType, 'dinner')
  );
}

const completedGroupsCount = computed(() => {
  return dietGroups.value.filter(g => getGroupFilledSlotsCount(g.dietType) === 3).length;
});

const activePatientsTotal = computed(() => {
  return dataStore.patients.filter(p => p.status !== 'Discharged' && p.admissionType !== 'Outpatient').length;
});

const individualAssignedTodayCount = computed(() => {
  return dataStore.mealAssignments.filter(
    m => m.date === selectedDate.value && (m.assignmentType === 'individual' || m.assignment_type === 'individual')
  ).length;
});

const unassignedBulkCount = computed(() => {
  const individualSet = new Set(
    dataStore.mealAssignments
      .filter(m => m.date === selectedDate.value && (m.assignmentType === 'individual' || m.assignment_type === 'individual'))
      .map(m => String(m.patientId))
  );
  return dataStore.patients.filter(p => {
    if (p.status === 'Discharged' || p.admissionType === 'Outpatient' || individualSet.has(String(p.id))) return false;
    const rx = getPatientActivePrescription(p.id);
    if (rx && isNpoPrescription(rx)) return false;
    return true;
  }).length;
});

function isPatientIndividuallyAssigned(patientId) {
  return dataStore.mealAssignments.some(
    m => String(m.patientId) === String(patientId) && 
         m.date === selectedDate.value && 
         (m.assignmentType === 'individual' || m.assignment_type === 'individual')
  );
}


watch(selectedDate, (newVal) => {
  if (newVal < todayStr) {
    selectedDate.value = todayStr;
    dialog.warning({
      title: 'Invalid Date Selected',
      message: `Cannot select a past date (${newVal}).`,
      description: `The production schedule date has been reset to today (${todayStr}).`,
      confirmText: 'OK',
      variant: 'warning',
      blocking: true
    });
  }
});

// Ensure dropdown is closed by default when switching diet groups
watch(() => selectedGroup.value?.dietType, () => {
  isSafetyGuardOpen.value = false;
});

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

function getPatientActivePrescription(patientId) {
  return dataStore.prescriptions
    .filter(p => p.patientId === patientId && p.status === 'Active')
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))[0];
}

const placeholderKeywords = ['none', 'n/a', 'na', 'nil', 'null', '-', 'none reported', 'no allergies', 'no known allergies', 'nka', 'nkda', 'no restrictions', 'no specific restrictions'];
const isValidValue = (s) => s && !placeholderKeywords.includes(s.trim().toLowerCase());

function hasGroupAllergies(group) {
  if (!group?.patients) return false;
  return group.patients.some(p => {
    if (p.allergies && isValidValue(p.allergies)) return true;
    if (p.otherAllergies && isValidValue(p.otherAllergies)) return true;
    const rx = getPatientActivePrescription(p.id);
    if (rx?.allergies) {
      if (Array.isArray(rx.allergies) && rx.allergies.some(a => isValidValue(a))) return true;
      if (typeof rx.allergies === 'string' && isValidValue(rx.allergies)) return true;
    }
    return false;
  });
}

const openSafetyGuards = reactive({});

function isSafetyGuardOpenFor(dietType) {
  return !!openSafetyGuards[dietType];
}

function toggleSafetyGuard(dietType) {
  openSafetyGuards[dietType] = !openSafetyGuards[dietType];
}

function getDietForbiddenFoods(dietType) {
  if (!dietType) return [];
  const list = new Set();
  Object.keys(dietForbiddenFoodsMap).forEach(key => {
    if (dietType.toLowerCase().includes(key.toLowerCase()) || key.toLowerCase().includes(dietType.toLowerCase())) {
      dietForbiddenFoodsMap[key].forEach(f => list.add(f));
    }
  });
  return Array.from(list);
}

function getGroupPatientsWithAllergies(group) {
  if (!group?.patients) return [];
  const results = [];
  group.patients.forEach(patient => {
    const rx = getPatientActivePrescription(patient.id);
    const allergies = new Set();
    const restrictions = new Set();

    if (patient.allergies) {
      patient.allergies.split(',').forEach(a => a.trim() && isValidValue(a.trim()) && allergies.add(a.trim()));
    }
    if (patient.otherAllergies) {
      patient.otherAllergies.split(',').forEach(a => a.trim() && isValidValue(a.trim()) && allergies.add(a.trim()));
    }
    if (rx?.allergies) {
      if (Array.isArray(rx.allergies)) {
        rx.allergies.forEach(a => a && isValidValue(a.trim()) && allergies.add(a.trim()));
      } else if (typeof rx.allergies === 'string') {
        rx.allergies.split(',').forEach(a => a.trim() && isValidValue(a.trim()) && allergies.add(a.trim()));
      }
    }
    if (rx?.restrictions) {
      if (Array.isArray(rx.restrictions)) {
        rx.restrictions.forEach(r => r && isValidValue(r.trim()) && restrictions.add(r.trim()));
      } else if (typeof rx.restrictions === 'string') {
        rx.restrictions.split(',').forEach(r => r.trim() && isValidValue(r.trim()) && restrictions.add(r.trim()));
      }
    }

    if (allergies.size > 0 || restrictions.size > 0) {
      results.push({
        patient,
        allergies: Array.from(allergies),
        restrictions: Array.from(restrictions)
      });
    }
  });
  return results;
}

function getGroupAllergies(group) {
  const set = new Set();
  const withAllergies = getGroupPatientsWithAllergies(group);
  withAllergies.forEach(item => {
    item.allergies.forEach(a => set.add(a));
  });
  return Array.from(set);
}

const npoExcludedPatients = computed(() => {
  return (dataStore.patients || []).filter((p) => {
    if (!p || p.status === 'Discharged' || p.admissionType === 'Outpatient') return false;
    const rx = getPatientActivePrescription(p.id);
    return isNpoPrescription(rx);
  });
});

// ── Group Patients by Diet ──────────────────────────────────────────────
const dietGroups = computed(() => {
  const groups = {};
  
  // Only include active patients
  const activePatients = dataStore.patients.filter(p => p.status !== 'Discharged' && p.admissionType !== 'Outpatient').sort((a, b) => {
    const timeA = a.updatedAt ? new Date(a.updatedAt).getTime() : (a.createdAt ? new Date(a.createdAt).getTime() : 0);
    const timeB = b.updatedAt ? new Date(b.updatedAt).getTime() : (b.createdAt ? new Date(b.createdAt).getTime() : 0);
    return timeB - timeA;
  });
  
  // GAP 1 FIX: Exclude patients who already have individual meal assignments for selected date
  // This prevents double-counting patients who were assigned custom meals in MealAssignmentScreen
  const individuallyAssignedIds = new Set(
    dataStore.mealAssignments
      .filter(ma => ma.date === selectedDate.value)
      .map(ma => String(ma.patientId))
  );
  
  const unassignedPatients = activePatients.filter(p => {
    if (includeAssignedPatients.value) return true;
    return !individuallyAssignedIds.has(String(p.id));
  });
  
  unassignedPatients.forEach(patient => {
    // Find patient's latest prescription
    const rx = dataStore.prescriptions
      .filter(p => String(p.patientId) === String(patient.id) && p.status === 'Active')
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))[0];
    
    // Strict Clinical Guard: Only group patients who have an active doctor prescription!
    if (!rx || isNpoPrescription(rx)) return;
    
    const dietType = rx.dietType;
    if (!groups[dietType]) {
      groups[dietType] = { dietType, patients: [] };
    }
    groups[dietType].patients.push(patient);
  });
  
  return Object.values(groups).sort((a, b) => b.patients.length - a.patients.length);
});

const totalPatients = computed(() => dietGroups.value.reduce((sum, g) => sum + g.patients.length, 0));

// ── Meal Selections State ───────────────────────────────────────────────
// Keep track of the selected dishes for each diet group
const groupSelections = reactive({});

// Initialize selections object when diet groups change
watch(dietGroups, (newGroups) => {
  newGroups.forEach(group => {
    if (!groupSelections[group.dietType]) {
      groupSelections[group.dietType] = { 
        breakfastCarb: null, breakfastProtein: null, breakfastSide: null, 
        lunchCarb: null, lunchProtein: null, lunchSide: null, 
        dinnerCarb: null, dinnerProtein: null, dinnerSide: null 
      };
    }
  });

  // Try to load draft
  const draftStr = localStorage.getItem('moph_daily_production_draft');
  if (draftStr) {
    try {
      const draft = JSON.parse(draftStr);
      if (draft.date === selectedDate.value) {
        Object.assign(groupSelections, draft.selections);
      }
    } catch (e) { console.error('Error loading draft', e); }
  }
}, { immediate: true });

watch(groupSelections, (newSelections) => {
  localStorage.setItem('moph_daily_production_draft', JSON.stringify({
    date: selectedDate.value,
    selections: newSelections
  }));
}, { deep: true });

function saveDraftManually() {
  try {
    localStorage.setItem('moph_daily_production_draft', JSON.stringify({
      date: selectedDate.value,
      selections: groupSelections
    }));
    toast.success(
      'Draft Saved Successfully',
      'Your daily meal production draft has been saved. You can safely return later.'
    );
  } catch (err) {
    console.error('Failed to save production draft:', err);
    toast.error(
      'Draft Saving Failed',
      'Unable to save the production draft. Please try again.'
    );
  }
}

// Auto-select first group if none selected
watch(dietGroups, (newGroups) => {
  if (newGroups.length > 0 && !selectedGroup.value) {
    selectedGroup.value = newGroups[0];
  }
}, { immediate: true });

function isGroupViandDuplicate(dietType, slotKey) {
  const sel = groupSelections[dietType];
  if (!sel) return false;
  const current = sel[slotKey + 'Protein']?.name?.trim()?.toLowerCase();
  if (!current) return false;
  const otherKeys = ['breakfast', 'lunch', 'dinner'].filter(k => k !== slotKey);
  return otherKeys.some(k => sel[k + 'Protein']?.name?.trim()?.toLowerCase() === current);
}

const selectedGroupDuplicateViandWarning = computed(() => {
  if (!selectedGroup.value) return null;
  const sel = groupSelections[selectedGroup.value.dietType];
  if (!sel) return null;

  const bP = sel.breakfastProtein?.name?.trim();
  const lP = sel.lunchProtein?.name?.trim();
  const dP = sel.dinnerProtein?.name?.trim();

  const duplicates = [];
  if (bP && lP && bP.toLowerCase() === lP.toLowerCase()) duplicates.push(`Breakfast and Lunch ("${bP}")`);
  if (lP && dP && lP.toLowerCase() === dP.toLowerCase()) duplicates.push(`Lunch and Dinner ("${lP}")`);
  if (bP && dP && bP.toLowerCase() === dP.toLowerCase()) duplicates.push(`Breakfast and Dinner ("${bP}")`);

  if (duplicates.length > 0) {
    return `The same viand is selected for ${duplicates.join(', ')}. Hospital meal standards require distinct viands for Breakfast, Lunch, and Dinner.`;
  }
  return null;
});

function getDishesByComponent(mealType, dietCategory, componentType) {
  const prescribedDiets = dietCategory.split(', ').map(s => s.trim());
  let dishes = dataStore.dishes.filter(d => 
    (d.mealType === mealType || d.mealType.toLowerCase() === 'all meals') && 
    d.componentType === componentType &&
    (
      d.dietCategories.some(cat => prescribedDiets.includes(cat)) || 
      d.dietCategories.includes('Normal Diet (Regular Diet)')
    )
  );

  // Filter out any dishes that conflict with any active patient in this diet group
  if (selectedGroup.value && selectedGroup.value.patients) {
    const groupPatients = selectedGroup.value.patients;
    const inventory = dataStore.inventory || [];
    
    dishes = dishes.filter(dish => {
      for (const pt of groupPatients) {
        const rx = dataStore.prescriptions.find(p => String(p.patientId) === String(pt.id) && p.status === 'Active');
        const allergies = extractPatientAllergies(pt, rx);
        const restrictions = extractPatientRestrictions(pt, rx);
        if (allergies.length > 0 || restrictions.length > 0) {
          const evalResult = evaluateDishConflicts(dish, allergies, restrictions, inventory, dataStore.ingredientMappings || []);
          if (evalResult.hasHardConflict) {
            return false;
          }
        }
      }
      return true;
    });
  }

  return dishes;
}

function loadCycleMenu() {
  const todayMenu = dataStore.menuCalendar.filter(m => m.date === selectedDate.value);
  if (todayMenu.length === 0) {
    toast.info(
      'No Cycle Menu Scheduled',
      'No dishes are scheduled for this date in the Meal Calendar.'
    );
    return;
  }
  
  let loadedCount = 0;

  dietGroups.value.forEach(group => {
    const prescribedDiets = group.dietType.split(', ').map(s => s.trim());
    
    // Find all dishes scheduled for today that match ANY of this group's diets OR 'Normal Diet (Regular Diet)'
    const matchedMenu = todayMenu.filter(m => 
      prescribedDiets.includes(m.dietCategory) || m.dietCategory === 'Normal Diet (Regular Diet)'
    );

    matchedMenu.forEach(m => {
      const dish = dataStore.dishes.find(d => (m.dishId && String(d.id) === String(m.dishId)) || (m.dishName && (d.name || '').toLowerCase() === m.dishName.toLowerCase()));
      if (!dish) return;
      loadedCount++;

      const mealType = m.mealType; 
      const compType = dish.componentType;

      const isBfast = mealType === 'Breakfast' || mealType.toLowerCase() === 'all meals';
      const isLunch = mealType === 'Lunch' || mealType.toLowerCase() === 'all meals';
      const isDinner = mealType === 'Dinner' || mealType.toLowerCase() === 'all meals';
      
      const isCarb = compType === 'Carbohydrate-Controlled Diet' || compType.toLowerCase().includes('carb');
      const isProtein = compType === 'Protein/Viand' || compType.toLowerCase().includes('protein') || compType.toLowerCase().includes('viand');
      const isSide = compType === 'Side/Fruit' || compType.toLowerCase().includes('side') || compType.toLowerCase().includes('fruit');

      if (isBfast) {
        if (isCarb) groupSelections[group.dietType].breakfastCarb = dish;
        if (isProtein) groupSelections[group.dietType].breakfastProtein = dish;
        if (isSide) groupSelections[group.dietType].breakfastSide = dish;
      }
      
      if (isLunch) {
        if (isCarb) groupSelections[group.dietType].lunchCarb = dish;
        if (isProtein) groupSelections[group.dietType].lunchProtein = dish;
        if (isSide) groupSelections[group.dietType].lunchSide = dish;
      }
      
      if (isDinner) {
        if (isCarb) groupSelections[group.dietType].dinnerCarb = dish;
        if (isProtein) groupSelections[group.dietType].dinnerProtein = dish;
        if (isSide) groupSelections[group.dietType].dinnerSide = dish;
      }
    });
  });

  if (loadedCount > 0) {
    toast.success(
      'Menu Template Applied Successfully',
      `Cycle menu loaded (${loadedCount} scheduled dish assignment(s) applied).`
    );
  } else {
    toast.info(
      'No Matching Menu Items',
      'No matching cycle menu items were found for the current diet groups.'
    );
  }
}

// ── Authoritative Dish & Inventory Lookup Maps ──────────────────────────
const dishesByIdMap = computed(() => {
  const m = new Map();
  for (const d of dataStore.dishes || []) {
    if (d && d.id != null) m.set(String(d.id), d);
  }
  return m;
});

const dishesByNameMap = computed(() => {
  const m = new Map();
  for (const d of dataStore.dishes || []) {
    if (d && d.name) m.set(String(d.name).trim().toLowerCase(), d);
  }
  return m;
});

const inventoryByNameMap = computed(() => {
  const m = new Map();
  for (const inv of dataStore.inventory || []) {
    if (inv && inv.name) m.set(String(inv.name).trim().toLowerCase(), inv);
  }
  return m;
});

// Always resolve live dish cost from authoritative Dish Menu store (never stale draft cost)
function getLiveDishCost(rawDish) {
  if (!rawDish) return 0;
  const liveDish = (rawDish.id != null ? dishesByIdMap.value.get(String(rawDish.id)) : null)
    || (rawDish.name ? dishesByNameMap.value.get(String(rawDish.name).trim().toLowerCase()) : null)
    || rawDish;
  const parsed = Number(liveDish?.cost);
  return Number.isFinite(parsed) ? parsed : 0;
}

// ── Financial Calculations ──────────────────────────────────────────────
function calculateGroupPerPatientCost(dietType) {
  const sel = groupSelections[dietType];
  if (!sel) return 0;
  const bCost = getLiveDishCost(sel.breakfastCarb) + getLiveDishCost(sel.breakfastProtein) + getLiveDishCost(sel.breakfastSide);
  const lCost = getLiveDishCost(sel.lunchCarb) + getLiveDishCost(sel.lunchProtein) + getLiveDishCost(sel.lunchSide);
  const dCost = getLiveDishCost(sel.dinnerCarb) + getLiveDishCost(sel.dinnerProtein) + getLiveDishCost(sel.dinnerSide);
  return bCost + lCost + dCost;
}

function calculateGroupTotalCost(group) {
  if (!group || !groupSelections[group.dietType]) return 0;
  return calculateGroupPerPatientCost(group.dietType) * group.patients.length;
}

const grandTotalCost = computed(() => {
  return dietGroups.value.reduce((sum, group) => sum + calculateGroupTotalCost(group), 0);
});

const averageCostPerPatient = computed(() => {
  if (totalPatients.value === 0) return 0;
  return grandTotalCost.value / totalPatients.value;
});

const budgetCap = computed(() => dataStore.settings?.daily_budget_limit ? Number(dataStore.settings.daily_budget_limit) : 150.00);
const budgetPercent = computed(() => (averageCostPerPatient.value / budgetCap.value) * 100);

function isGroupOverBudget(dietType) {
  return calculateGroupPerPatientCost(dietType) > budgetCap.value + 0.0001;
}

const overBudgetGroupsList = computed(() => {
  return dietGroups.value
    .filter(g => isGroupOverBudget(g.dietType))
    .map(g => ({
      dietType: g.dietType,
      costPerPatient: calculateGroupPerPatientCost(g.dietType)
    }));
});

const budgetStatus = computed(() => {
  const avg = averageCostPerPatient.value;
  if (overBudgetGroupsList.value.length > 0 || avg > budgetCap.value) {
    return { status: 'danger', barColor: 'bg-red-500', textColor: 'text-red-600' };
  } else if (avg > budgetCap.value * 0.9) {
    return { status: 'warning', barColor: 'bg-amber-400', textColor: 'text-amber-600' };
  } else {
    return { status: 'safe', barColor: 'bg-[#3b8c66]', textColor: 'text-[#2c6b4d]' };
  }
});

// ── Dispatch to Kitchen & Prep Sheet Preview ────────────────────────────
const isPreviewModalOpen = ref(false);
const isChecklistLoading = ref(false);

const aggregatedIngredients = computed(() => {
  const map = {};
  dietGroups.value.forEach(group => {
    const sel = groupSelections[group.dietType];
    if (!sel) return;
    const pax = group.patients.length;
    
    const selectedDishes = [
      sel.breakfastCarb, sel.breakfastProtein, sel.breakfastSide,
      sel.lunchCarb, sel.lunchProtein, sel.lunchSide,
      sel.dinnerCarb, sel.dinnerProtein, sel.dinnerSide
    ].filter(Boolean);
    
    selectedDishes.forEach(rawDish => {
      // Resolve authoritative dish record from store so ingredient IDs and quantities are always current
      const dish = (rawDish?.id != null ? dishesByIdMap.value.get(String(rawDish.id)) : null)
        || (rawDish?.name ? dishesByNameMap.value.get(String(rawDish.name).trim().toLowerCase()) : null)
        || rawDish;

      if (dish && dish.ingredients) {
        dish.ingredients.forEach(ing => {
          const invItem = inventoryByNameMap.value.get(String(ing.name || '').trim().toLowerCase());
          const resolvedId = ing.id != null ? Number(ing.id) : (invItem?.id != null ? Number(invItem.id) : null);
          const unit = ing.unit || ing.unit_of_measurement || '';
          const key = resolvedId != null && !Number.isNaN(resolvedId)
            ? `id_${resolvedId}`
            : `name_${String(ing.name || '').trim().toLowerCase()}_${String(unit).trim().toLowerCase()}`;

          if (!map[key]) {
            const isLowStock = invItem ? (invItem.quantity - (ing.qty * pax) <= invItem.reorderLevel) : true;
            
            map[key] = {
              key,
              ingredientId: resolvedId,
              name: ing.name,
              unit,
              totalQty: 0,
              isLowStock: isLowStock
            };
          }
          map[key].totalQty += (ing.qty * pax);
        });
      }
    });
  });

  return Object.values(map)
    .map(item => {
      const roundedQty = Number(item.totalQty.toFixed(2));
      return {
        ...item,
        roundedQty,
        signature: `${item.key}|${String(item.unit || '').trim().toLowerCase()}|${roundedQty.toFixed(2)}`
      };
    })
    .sort((a, b) => b.totalQty - a.totalQty);
});

const hasLowStock = computed(() => aggregatedIngredients.value.some(i => i.isLowStock));

// Checklist verification state keyed strictly by unique ingredient key + quantity/unit signature
const confirmedChecklistMap = reactive({});

function clearChecklistSelections() {
  Object.keys(confirmedChecklistMap).forEach(k => {
    delete confirmedChecklistMap[k];
  });
}

function isIngredientChecked(ing) {
  if (!ing || !ing.key) return false;
  const entry = confirmedChecklistMap[ing.key];
  return Boolean(entry && entry.signature === ing.signature);
}

function toggleIngredientCheck(ing) {
  if (!ing || !ing.key || isDispatching.value) return;
  if (isIngredientChecked(ing)) {
    delete confirmedChecklistMap[ing.key];
  } else {
    confirmedChecklistMap[ing.key] = {
      signature: ing.signature,
      ingredientId: ing.ingredientId,
      name: ing.name,
      unit: ing.unit,
      quantity: ing.roundedQty
    };
  }
}

const totalRequiredIngredients = computed(() => aggregatedIngredients.value.length);

const checkedIngredientItems = computed(() =>
  aggregatedIngredients.value.filter(ing => isIngredientChecked(ing))
);

const uncheckedIngredientItems = computed(() =>
  aggregatedIngredients.value.filter(ing => !isIngredientChecked(ing))
);

const checkedIngredientsCount = computed(() => checkedIngredientItems.value.length);
const uncheckedIngredientsCount = computed(() => uncheckedIngredientItems.value.length);

const checklistCompletionPercent = computed(() => {
  if (totalRequiredIngredients.value === 0) return 0;
  return Math.round((checkedIngredientsCount.value / totalRequiredIngredients.value) * 100);
});

const isChecklistComplete = computed(() =>
  !isChecklistLoading.value &&
  totalRequiredIngredients.value > 0 &&
  checkedIngredientsCount.value === totalRequiredIngredients.value &&
  uncheckedIngredientsCount.value === 0
);

const canConfirmDispatch = computed(() =>
  isChecklistComplete.value &&
  budgetStatus.value.status !== 'danger' &&
  dietGroups.value.length > 0 &&
  !isDispatching.value
);

function toggleAllCheckboxes() {
  if (isDispatching.value || isChecklistLoading.value || totalRequiredIngredients.value === 0) return;
  if (isChecklistComplete.value) {
    clearChecklistSelections();
  } else {
    // Check EVERY required ingredient in the full list (including items outside scroll viewport)
    aggregatedIngredients.value.forEach(ing => {
      confirmedChecklistMap[ing.key] = {
        signature: ing.signature,
        ingredientId: ing.ingredientId,
        name: ing.name,
        unit: ing.unit,
        quantity: ing.roundedQty
      };
    });
  }
}

function closePreviewModal() {
  if (isDispatching.value) return;
  isPreviewModalOpen.value = false;
  clearChecklistSelections();
}

// Clear checklist confirmations whenever the production date changes (no cross-date leakage)
watch(selectedDate, () => {
  clearChecklistSelections();
});

// Invalidate affected confirmations automatically if ingredient list or quantities change before dispatch
watch(aggregatedIngredients, (newList) => {
  const validSignatures = new Map();
  newList.forEach(ing => {
    validSignatures.set(ing.key, ing.signature);
  });

  Object.keys(confirmedChecklistMap).forEach(key => {
    const currentSig = validSignatures.get(key);
    if (!currentSig || confirmedChecklistMap[key]?.signature !== currentSig) {
      delete confirmedChecklistMap[key];
    }
  });
});

function checkDishAllergen(dish, allergies) {
  if (!dish || !allergies || allergies.length === 0) return null;
  const dName = (dish.name || '').toLowerCase();
  for (const rawA of allergies) {
    const a = rawA.toLowerCase().trim();
    if (!a || a === 'none') continue;
    if (Array.isArray(dish.allergens)) {
      for (const da of dish.allergens) {
        if (typeof da === 'string' && da.toLowerCase().trim() === a) return rawA;
      }
    }
    const baseA = a.endsWith('s') && a.length > 4 ? a.slice(0, -1) : a;
    if (dName.includes(a) || dName.includes(baseA)) return rawA;
    if (Array.isArray(dish.ingredients)) {
      for (const ing of dish.ingredients) {
        const ingName = (typeof ing === 'string' ? ing : (ing.name || '')).toLowerCase();
        if (ingName.includes(a) || ingName.includes(baseA)) return rawA;
      }
    }
  }
  return null;
}

function getPatientCombinedAllergies(patient) {
  const allSet = new Set();
  if (patient.allergies && patient.allergies !== 'None' && patient.allergies.trim()) {
    patient.allergies.split(',').forEach(a => a.trim() && allSet.add(a.trim()));
  }
  const rx = dataStore.prescriptions.find(p => p.patientId === patient.id && p.status === 'Active');
  if (rx?.allergies) {
    if (Array.isArray(rx.allergies)) {
      rx.allergies.forEach(a => a && allSet.add(a.trim()));
    } else if (typeof rx.allergies === 'string' && rx.allergies !== 'None') {
      rx.allergies.split(',').forEach(a => a.trim() && allSet.add(a.trim()));
    }
  }
  return Array.from(allSet);
}

function showPrepSheetPreview() {
  // Validate that all groups have meals assigned (both Carb and Viand)
  let incomplete = false;
  dietGroups.value.forEach(group => {
    const sel = groupSelections[group.dietType];
    if (!sel.breakfastProtein || !sel.lunchProtein || !sel.dinnerProtein || !sel.breakfastCarb || !sel.lunchCarb || !sel.dinnerCarb) {
      incomplete = true;
    }
  });

  if (incomplete) {
    dialog.warning({
      title: 'Dispatch Requirements Incomplete',
      message: 'Please ensure that all active diet groups have both Carb and Viand selected for Breakfast, Lunch, and Dinner before dispatching.',
      description: 'Complete all required meal selections for each active diet group, then try again.',
      confirmText: 'OK',
      variant: 'warning',
      blocking: true
    });
    return;
  }

  // Validate no repeated viands within the same day for each diet group
  for (const group of dietGroups.value) {
    const sel = groupSelections[group.dietType];
    const bP = sel.breakfastProtein?.name?.trim();
    const lP = sel.lunchProtein?.name?.trim();
    const dP = sel.dinnerProtein?.name?.trim();

    const duplicates = [];
    if (bP && lP && bP.toLowerCase() === lP.toLowerCase()) duplicates.push(`Breakfast & Lunch ("${bP}")`);
    if (lP && dP && lP.toLowerCase() === dP.toLowerCase()) duplicates.push(`Lunch & Dinner ("${lP}")`);
    if (bP && dP && bP.toLowerCase() === dP.toLowerCase()) duplicates.push(`Breakfast & Dinner ("${bP}")`);

    if (duplicates.length > 0) {
      dialog.warning({
        title: 'Repeated Viand Detected',
        message: `Repeated viand detected in "${group.dietType}".`,
        issues: duplicates,
        description: 'Hospital meal standards require distinct viands for Breakfast, Lunch, and Dinner. Please select different viands for each meal.',
        confirmText: 'OK',
        variant: 'warning',
        blocking: true
      });
      return;
    }
  }

  // 1. Locked / Cooked Meal Check
  const lockedWarnings = [];
  dietGroups.value.forEach(group => {
    group.patients.forEach(patient => {
      const existingMeal = dataStore.mealAssignments.find(m => m.patientId === patient.id && m.date === selectedDate.value);
      if (existingMeal) {
        if (existingMeal.status === 'ready' || existingMeal.status === 'served' || existingMeal.breakfastStatus === 'ready' || existingMeal.lunchStatus === 'ready' || existingMeal.dinnerStatus === 'ready') {
          lockedWarnings.push(`${patient.name} (${group.dietType}): Meal already produced by Kitchen`);
        }
      }
    });
  });

  if (lockedWarnings.length > 0) {
    dialog.warning({
      title: 'Cannot Overwrite Produced Meals',
      message: 'The following patients have meals that the Kitchen has already produced or served:',
      issues: lockedWarnings,
      description: 'You cannot overwrite these meals. Please uncheck "Include already assigned" or contact Admin.',
      confirmText: 'OK',
      variant: 'danger',
      blocking: true
    });
    return; // Hard block bulk overwrite of cooked meals
  }

  // 2. Clinical Safety Check: Allergies AND Dietary Restrictions across all patients
  const conflictWarnings = [];
  dietGroups.value.forEach(group => {
    const sel = groupSelections[group.dietType];
    const groupDishes = [
      sel.breakfastCarb, sel.breakfastProtein, sel.breakfastSide,
      sel.lunchCarb, sel.lunchProtein, sel.lunchSide,
      sel.dinnerCarb, sel.dinnerProtein, sel.dinnerSide
    ].filter(Boolean);
    
    group.patients.forEach(patient => {
      const rx = dataStore.prescriptions.find(p => p.patientId === patient.id && p.status === 'Active');
      const allergies = extractPatientAllergies(patient, rx);
      const restrictions = extractPatientRestrictions(patient, rx);

      groupDishes.forEach(dish => {
        const evalResult = evaluateDishConflicts(dish, allergies, restrictions, dataStore.inventory || [], dataStore.ingredientMappings || []);
        if (evalResult.hasHardConflict) {
          evalResult.allergyConflicts.forEach(ac => {
            conflictWarnings.push(`Allergy Conflict: ${patient.name} (${group.dietType}) is allergic to ${ac.requirement} — Ingredient found: ${ac.ingredients.join(', ')} (in "${dish.name}").`);
          });
          evalResult.restrictionConflicts.forEach(rc => {
            conflictWarnings.push(`Dietary Restriction Conflict: ${patient.name} (${group.dietType}) has restriction ${rc.requirement} — Ingredient found: ${rc.ingredients.join(', ')} (in "${dish.name}").`);
          });
        }
      });
    });
  });

  if (conflictWarnings.length > 0) {
    const uniqueWarnings = [...new Set(conflictWarnings)];
    dialog.warning({
      title: 'Clinical Conflicts Detected',
      message: 'The following patients have confirmed Allergy or Dietary Restriction conflicts with the selected dishes:',
      issues: uniqueWarnings,
      description: 'Hospital safety policy strictly blocks assigning dishes with patient allergy or dietary restriction conflicts. Please adjust the viands or assign these patients individually.',
      confirmText: 'OK',
      variant: 'danger',
      blocking: true
    });
    return;
  }

  // Validate per-patient daily budget limit for each diet group (using live Dish Menu prices)
  const overBudgetGroups = [];
  dietGroups.value.forEach(group => {
    const groupCost = calculateGroupPerPatientCost(group.dietType);
    if (groupCost > budgetCap.value + 0.0001) {
      overBudgetGroups.push(`${group.dietType}: ₱${groupCost.toFixed(2)} (Limit: ₱${budgetCap.value.toFixed(2)})`);
    }
  });

  if (overBudgetGroups.length > 0) {
    dialog.warning({
      title: 'Daily Budget Limit Exceeded',
      message: 'The following diet group(s) exceed the hospital daily budget limit:',
      issues: overBudgetGroups,
      description: 'Please swap to lower-cost dishes before dispatching.',
      confirmText: 'OK',
      variant: 'warning',
      blocking: true
    });
    return;
  }

  // Always start with all checklist checkboxes unchecked when opening the modal
  clearChecklistSelections();
  isPreviewModalOpen.value = true;

  // Ensure dishes are loaded before allowing checklist confirmation & dispatch
  if (!dataStore.dishes || dataStore.dishes.length === 0) {
    isChecklistLoading.value = true;
    dataStore.fetchDishes().finally(() => {
      isChecklistLoading.value = false;
    });
  }
}

async function showIncompleteChecklistCard(uncheckedList = null) {
  const remaining = Array.isArray(uncheckedList)
    ? uncheckedList
    : uncheckedIngredientItems.value;
  const remainingCount = remaining.length;
  const issueLines = remaining.map(item => {
    const qtyVal = item.totalQty !== undefined ? Number(item.totalQty) : Number(item.quantity || 0);
    const unitStr = item.unit ? ` ${item.unit}` : '';
    return qtyVal > 0 ? `${item.name} (${qtyVal.toFixed(2)}${unitStr})` : item.name;
  });

  await dialog.warning({
    title: 'Ingredient Checklist Incomplete',
    message: 'Please review and check all required ingredients before dispatching the kitchen production records.',
    description: remainingCount > 0
      ? `${remainingCount} ingredient(s) remain unchecked.`
      : 'No required ingredients were found in the Ingredient Pull Checklist. Ensure selected dishes have mapped recipe ingredients.',
    issues: issueLines,
    confirmText: 'OK',
    variant: 'warning',
    blocking: true
  });
}

async function confirmDispatch() {
  if (isDispatching.value) return;

  // Defensive frontend validation: block incomplete, empty, or loading checklists
  if (isChecklistLoading.value || totalRequiredIngredients.value === 0 || !isChecklistComplete.value) {
    await showIncompleteChecklistCard();
    return;
  }

  if (budgetStatus.value.status === 'danger') {
    await dialog.warning({
      title: 'Daily Budget Limit Exceeded',
      message: 'The projected meal plan exceeds the hospital daily budget limit.',
      description: 'Please swap to lower-cost dishes before dispatching.',
      confirmText: 'OK',
      variant: 'warning',
      blocking: true
    });
    return;
  }

  const assignments = [];

  dietGroups.value.forEach(group => {
    const sel = groupSelections[group.dietType];
    group.patients.forEach(patient => {
      const payload = {
        patientId: patient.id,
        patientName: patient.name,
        date: selectedDate.value,
        breakfastCarb: sel.breakfastCarb?.name || null,
        breakfastProtein: sel.breakfastProtein?.name || null,
        breakfastSide: sel.breakfastSide?.name || null,
        lunchCarb: sel.lunchCarb?.name || null,
        lunchProtein: sel.lunchProtein?.name || null,
        lunchSide: sel.lunchSide?.name || null,
        dinnerCarb: sel.dinnerCarb?.name || null,
        dinnerProtein: sel.dinnerProtein?.name || null,
        dinnerSide: sel.dinnerSide?.name || null,
        breakfastPortion: 1.0,
        lunchPortion: 1.0,
        dinnerPortion: 1.0,
        breakfastCost: getLiveDishCost(sel.breakfastCarb) + getLiveDishCost(sel.breakfastProtein) + getLiveDishCost(sel.breakfastSide),
        lunchCost: getLiveDishCost(sel.lunchCarb) + getLiveDishCost(sel.lunchProtein) + getLiveDishCost(sel.lunchSide),
        dinnerCost: getLiveDishCost(sel.dinnerCarb) + getLiveDishCost(sel.dinnerProtein) + getLiveDishCost(sel.dinnerSide),
        totalCost: calculateGroupPerPatientCost(group.dietType),
        assignmentType: 'bulk',
        assignment_type: 'bulk',
        assignedBy: authStore.currentUser?.name || "Dietitian",
        assignedAt: new Date().toISOString()
      };
      assignments.push(payload);
    });
  });

  if (assignments.length === 0) {
    toast.error(
      'Production Dispatch Failed',
      'Unable to dispatch the kitchen production records. Please try again.'
    );
    return;
  }

  // Submit authoritative itemized checklist verification using unique ingredient IDs
  const ingredientChecklistPayload = {
    production_date: selectedDate.value,
    items: aggregatedIngredients.value.map(ing => ({
      ingredient_id: ing.ingredientId,
      name: ing.name,
      unit: ing.unit,
      quantity: ing.roundedQty,
      confirmed: isIngredientChecked(ing)
    }))
  };

  isDispatching.value = true;
  try {
    await dataStore.addMealAssignmentsBulk(assignments, ingredientChecklistPayload);
    isPreviewModalOpen.value = false;
    clearChecklistSelections();
    localStorage.removeItem('moph_daily_production_draft');
    toast.success(
      'Kitchen Production Dispatched Successfully',
      'All required ingredients have been confirmed, and the kitchen production records have been successfully dispatched.'
    );
    emit('go-to-review');
  } catch (error) {
    const errData = error?.response?.data || {};
    const errCode = errData.error_code || '';

    if (errCode === 'CHECKLIST_INCOMPLETE') {
      toast.error(
        'Production Dispatch Failed',
        'Unable to dispatch the kitchen production records. Please try again.'
      );
      await showIncompleteChecklistCard(errData.unchecked_ingredients || null);
    } else if (
      errCode === 'CHECKLIST_QUANTITY_CHANGED' ||
      errCode === 'CHECKLIST_OUTDATED' ||
      errCode === 'CHECKLIST_DATE_MISMATCH'
    ) {
      // Invalidate affected confirmations (or entire checklist on date mismatch) and refresh requirements
      if (errCode === 'CHECKLIST_DATE_MISMATCH') {
        clearChecklistSelections();
      } else {
        const invalidatedIds = new Set([
          ...(Array.isArray(errData.changed_ingredients) ? errData.changed_ingredients.map(i => `id_${i.ingredient_id}`) : []),
          ...(Array.isArray(errData.outdated_ingredients) ? errData.outdated_ingredients.map(i => `id_${i.ingredient_id}`) : [])
        ]);
        if (invalidatedIds.size > 0) {
          invalidatedIds.forEach(k => delete confirmedChecklistMap[k]);
        } else {
          clearChecklistSelections();
        }
      }
      Promise.allSettled([dataStore.fetchDishes(), dataStore.fetchIngredients()]);
      toast.error(
        'Production Dispatch Failed',
        'Unable to dispatch the kitchen production records. Please try again.'
      );
      await dialog.warning({
        title: 'Ingredient Checklist Updated',
        message: errData.message || 'The required ingredient list or quantities have changed. Please review and re-confirm the updated checklist before dispatching.',
        confirmText: 'OK',
        variant: 'warning',
        blocking: true
      });
    } else {
      toast.error(
        'Production Dispatch Failed',
        'Unable to dispatch the kitchen production records. Please try again.'
      );
    }
  } finally {
    isDispatching.value = false;
  }
}

function printPrepSheet() {
  const printWindow = window.open('', '_blank');
  
  let rows = '';
  aggregatedIngredients.value.forEach(ing => {
    rows += `
      <tr>
        <td style="padding: 10px; border-bottom: 1px solid #ddd;">${ing.name}</td>
        <td style="padding: 10px; border-bottom: 1px solid #ddd; text-align: right; font-weight: bold;">${ing.totalQty.toFixed(2)} ${ing.unit}</td>
      </tr>
    `;
  });

  printWindow.document.write(`
    <html>
      <head>
        <title>Kitchen Prep Sheet - ${selectedDate.value}</title>
        <style>
          body { font-family: sans-serif; color: #333; padding: 20px; max-width: 800px; margin: 0 auto; }
          table { width: 100%; border-collapse: collapse; margin-top: 20px; }
          th { padding: 12px; background-color: #f8f9fa; border-bottom: 2px solid #ddd; text-align: left; }
          th:last-child { text-align: right; }
          h2 { color: #059669; margin-bottom: 5px; }
          p { margin-top: 0; color: #666; font-size: 14px; }
          .status-banner { display: inline-block; padding: 4px 10px; border-radius: 6px; background: #fef3c7; color: #92400e; border: 1px solid #fcd34d; font-size: 12px; font-weight: bold; margin-bottom: 12px; }
          @media print {
            body { padding: 0; }
          }
        </style>
      </head>
      <body>
        <h2>Kitchen Prep Sheet (Pull List)</h2>
        <div class="status-banner">Draft Preview — Not Yet Dispatched (${checkedIngredientsCount.value} of ${totalRequiredIngredients.value} ingredients reviewed)</div>
        <p>Production Date: <strong>${selectedDate.value}</strong></p>
        <p>Total Patients: <strong>${totalPatients.value}</strong></p>
        <hr style="border: none; border-top: 1px solid #eee; margin: 20px 0;" />
        <table>
          <thead>
            <tr>
              <th>Ingredient Name</th>
              <th>Total Quantity Required</th>
            </tr>
          </thead>
          <tbody>
            ${rows || '<tr><td colspan="2" style="text-align: center; padding: 20px; color: #999;">No ingredients mapped</td></tr>'}
          </tbody>
        </table>
        <script>
          setTimeout(() => {
            window.print();
            window.close();
          }, 500);
        <\/script>
      </body>
    </html>
  `);
  printWindow.document.close();
}

const isGeneratingPdf = ref(false);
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

async function downloadPrepSheetPdf() {
  if (isGeneratingPdf.value) return;
  isGeneratingPdf.value = true;

  try {
    await exportDietitianPrepSheetPdf({
      selectedDate: selectedDate.value,
      totalPatients: totalPatients.value,
      ingredients: aggregatedIngredients.value,
      hasLowStock: hasLowStock.value,
      preparedBy: authStore.currentUser?.name || 'Dietitian',
      dispatchStatus: 'Draft Preview — Not Yet Dispatched',
      checklistProgress: `${checkedIngredientsCount.value} of ${totalRequiredIngredients.value} ingredients reviewed`
    });

    showToast({
      title: 'PDF Generated Successfully',
      message: 'Your Kitchen Prep Sheet PDF is ready. The download has been initiated.',
      variant: 'success'
    });
  } catch (err) {
    console.error('Failed to generate Kitchen Prep Sheet PDF:', err);
    showToast({
      title: 'Download Failed',
      message: 'Unable to generate the PDF document. Please try again.',
      variant: 'error'
    });
  } finally {
    isGeneratingPdf.value = false;
  }
}
</script>

<style scoped>
.fade-enter-active, .fade-leave-active { transition: opacity 0.2s ease; }
.fade-enter-from, .fade-leave-to { opacity: 0; }

/* Custom scrollbar for inner panes */
::-webkit-scrollbar {
  width: 6px;
  height: 6px;
}
::-webkit-scrollbar-track {
  background: transparent;
}
::-webkit-scrollbar-thumb {
  background: #e2e8f0;
  border-radius: 10px;
}
::-webkit-scrollbar-thumb:hover {
  background: #cbd5e1;
}
</style>
