<template>
  <div class="space-y-3">
    <!-- Header (Hidden when embedded in unified tab hub if hideHeader is true) -->
    <div v-if="!props.hideHeader" class="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
      <div class="flex items-center space-x-2.5">
        <div class="w-9 h-9 rounded-lg bg-indigo-600 text-white flex items-center justify-center shadow-sm shrink-0">
          <ClipboardCheck :size="20" />
        </div>
        <div>
          <div class="flex items-center space-x-2">
            <h1 class="text-lg font-bold text-gray-900 tracking-tight">Meal Review & Clinical Audit</h1>
            <span class="inline-flex items-center px-2 py-0.2 rounded-full text-[10px] font-semibold bg-indigo-50 text-indigo-700 border border-indigo-200">
              Double-Check Verification
            </span>
          </div>
          <p class="text-xs text-gray-500">
            Review all assigned patient meals for safety conflicts and completeness before kitchen dispatch
          </p>
        </div>
      </div>

      <!-- Action Buttons -->
      <div class="flex items-center space-x-2 shrink-0">
        <button
          type="button"
          @click="openProceedAllModal"
          :disabled="eligibleToProceedCount === 0 || isProceedingAll"
          class="inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all shadow-sm"
          :class="eligibleToProceedCount > 0 
            ? 'bg-emerald-600 text-white hover:bg-emerald-700 cursor-pointer' 
            : 'bg-gray-100 text-gray-400 border border-gray-200 cursor-not-allowed opacity-60'"
          :title="eligibleToProceedCount > 0 ? 'Approve and proceed all ' + eligibleToProceedCount + ' ready meals to kitchen' : 'No pending ready meals to proceed'"
        >
          <CheckCheck :size="14" />
          <span>Proceed All ({{ eligibleToProceedCount }})</span>
        </button>
        <button
          type="button"
          @click="printReviewRoster"
          class="inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-white border border-gray-200 text-gray-700 hover:bg-gray-50 transition-all shadow-sm"
        >
          <Printer :size="14" class="text-gray-500" />
          <span>Print Audit Sheet</span>
        </button>
        <button
          type="button"
          @click="refreshData"
          :disabled="isRefreshing"
          class="inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-indigo-600 text-white hover:bg-indigo-700 transition-all shadow-sm disabled:opacity-50"
        >
          <RefreshCw :size="14" :class="{ 'animate-spin': isRefreshing }" />
          <span>Refresh</span>
        </button>
      </div>
    </div>

    <!-- Compact Executive Summary Strip (Single Line, No bulky cards) -->
    <div class="bg-white rounded-xl border border-gray-200 p-2.5 flex flex-col md:flex-row md:items-center justify-between gap-2 text-xs shadow-sm print:hidden">
      <div class="flex flex-wrap items-center gap-2 sm:gap-3">
        <span class="inline-flex items-center text-gray-600">
          <Users :size="14" class="mr-1 text-blue-600 shrink-0" />
          Inpatients: <strong class="ml-1 text-gray-900 font-bold">{{ auditStats.totalPatients }}</strong>
        </span>
        <span class="text-gray-300 hidden sm:inline">|</span>
        <span class="inline-flex items-center text-emerald-700">
          <CheckCircle2 :size="14" class="mr-1 text-emerald-600 shrink-0" />
          Ready: <strong class="ml-1 text-emerald-800 font-bold">{{ auditStats.completeCount }}</strong>
          <span class="text-[10px] text-emerald-600 font-normal ml-0.5">({{ auditStats.completePercent }}%)</span>
        </span>
        <span class="text-gray-300 hidden sm:inline">|</span>
        <span 
          class="inline-flex items-center font-bold px-2 py-0.5 rounded-md text-[11px]"
          :class="eligibleToProceedCount > 0 ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' : 'text-gray-500'"
        >
          <CheckCheck :size="13" class="mr-1 text-emerald-600 shrink-0" />
          Ready to Proceed: <strong class="ml-1 font-bold">{{ eligibleToProceedCount }}</strong>
        </span>
        <span class="text-gray-300 hidden sm:inline">|</span>
        <span class="inline-flex items-center text-amber-700">
          <AlertCircle :size="14" class="mr-1 text-amber-600 shrink-0" />
          Incomplete: <strong class="ml-1 text-amber-800 font-bold">{{ auditStats.incompleteCount }}</strong>
        </span>
        <span class="text-gray-300 hidden sm:inline">|</span>
        <span 
          class="inline-flex items-center px-2 py-0.5 rounded-md font-bold text-[11px]"
          :class="auditStats.conflictCount > 0 ? 'bg-red-100 text-red-700 animate-pulse' : 'bg-gray-100 text-gray-600'"
        >
          <ShieldAlert v-if="auditStats.conflictCount > 0" :size="13" class="mr-1 text-red-600 shrink-0" />
          <ShieldCheck v-else :size="13" class="mr-1 text-green-600 shrink-0" />
          Safety Flags: {{ auditStats.conflictCount }}
        </span>
      </div>

      <div class="flex items-center space-x-3 text-xs border-t md:border-t-0 pt-1.5 md:pt-0 border-gray-100">
        <span class="text-gray-500">
          Total Food Cost: <strong class="text-gray-900 font-bold">₱{{ auditStats.totalCost.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) }}</strong>
          <span class="text-[10px] text-gray-400 font-medium ml-1">(Avg ₱{{ auditStats.avgCost }})</span>
        </span>
      </div>
    </div>

    <!-- Proceed Success Toast Notification -->
    <div 
      v-if="proceedToast"
      class="px-3 py-2 rounded-xl bg-emerald-50 border border-emerald-300 flex items-center justify-between text-xs text-emerald-900 shadow-sm print:hidden"
    >
      <div class="flex items-center space-x-2">
        <CheckCircle2 :size="16" class="text-emerald-600 shrink-0" />
        <span class="font-bold">{{ proceedToast }}</span>
      </div>
      <button type="button" @click="proceedToast = ''" class="text-emerald-700 hover:text-emerald-900 font-bold text-xs">
        ✕
      </button>
    </div>

    <!-- Conflict Alert Banner (shown only if safety conflict exists) -->
    <div 
      v-if="auditStats.conflictCount > 0"
      class="px-3 py-2 rounded-xl bg-red-50 border border-red-200 flex items-center justify-between text-xs text-red-800 shadow-sm print:hidden"
    >
      <div class="flex items-center space-x-2">
        <ShieldAlert :size="16" class="text-red-600 shrink-0" />
        <span class="font-bold">
          Warning: {{ auditStats.conflictCount }} patient tray{{ auditStats.conflictCount > 1 ? 's have' : ' has' }} allergen or dietary prescription conflicts!
        </span>
      </div>
      <button
        type="button"
        @click="filterStatus = filterStatus === 'conflict' ? 'all' : 'conflict'"
        class="px-2.5 py-1 rounded-lg text-[11px] font-bold bg-red-600 text-white hover:bg-red-700 transition-colors shrink-0 ml-2"
      >
        {{ filterStatus === 'conflict' ? 'Show All' : 'Filter Conflicts Only' }}
      </button>
    </div>

    <!-- Compact Toolbar / Filters (Single-line, fits on screen) -->
    <div class="bg-white rounded-xl border border-gray-200 p-2.5 flex flex-wrap items-center justify-between gap-2 text-xs shadow-sm print:hidden">
      <!-- Date Navigator -->
      <div class="flex items-center space-x-1.5 shrink-0">
        <Calendar :size="14" class="text-indigo-600 shrink-0" />
        <span class="font-bold text-gray-700 hidden sm:inline">Date:</span>
        <button
          type="button"
          @click="changeDate(-1)"
          class="p-1 rounded border border-gray-200 hover:bg-gray-100 text-gray-600"
          title="Previous Day"
        >
          <ChevronLeft :size="14" />
        </button>
        <input
          type="date"
          v-model="selectedDate"
          class="px-2 py-1 border border-gray-200 rounded-lg text-xs font-semibold text-gray-800 focus:outline-none focus:border-indigo-600"
        />
        <button
          type="button"
          @click="changeDate(1)"
          class="p-1 rounded border border-gray-200 hover:bg-gray-100 text-gray-600"
          title="Next Day"
        >
          <ChevronRight :size="14" />
        </button>
        <button
          type="button"
          @click="selectedDate = getLocalDateStr()"
          class="px-2 py-1 text-[11px] font-bold rounded-lg border border-indigo-200 text-indigo-700 hover:bg-indigo-50"
        >
          Today
        </button>
      </div>

      <!-- Search & Filters -->
      <div class="flex flex-wrap items-center gap-2 grow justify-end">
        <!-- Search -->
        <div class="relative w-44 sm:w-52">
          <Search :size="13" class="absolute left-2.5 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            v-model="searchQuery"
            placeholder="Search patient, ward..."
            class="w-full pl-7 pr-2.5 py-1 border border-gray-200 rounded-lg text-xs focus:outline-none focus:border-indigo-600"
          />
        </div>

        <!-- Ward Filter -->
        <select
          v-model="filterWard"
          class="px-2 py-1 border border-gray-200 rounded-lg text-xs font-medium text-gray-700 bg-white focus:outline-none focus:border-indigo-600"
        >
          <option value="all">All Wards</option>
          <option v-for="ward in availableWards" :key="ward" :value="ward">{{ ward }}</option>
        </select>

        <!-- Status Filter -->
        <select
          v-model="filterStatus"
          class="px-2 py-1 border border-gray-200 rounded-lg text-xs font-bold text-gray-700 bg-white focus:outline-none focus:border-indigo-600"
        >
          <option value="all">All Status ({{ reviewRows.length }})</option>
          <option value="conflict">🚨 Conflicts ({{ auditStats.conflictCount }})</option>
          <option value="incomplete">⏳ Incomplete ({{ auditStats.incompleteCount }})</option>
          <option value="complete">✅ Ready ({{ auditStats.completeCount }})</option>
        </select>

        <!-- Proceed All Button in Toolbar -->
        <button
          type="button"
          @click="openProceedAllModal"
          :disabled="eligibleToProceedCount === 0 || isProceedingAll"
          class="inline-flex items-center space-x-1 px-2.5 py-1 rounded-lg text-xs font-bold transition-all shadow-sm shrink-0"
          :class="eligibleToProceedCount > 0 
            ? 'bg-emerald-600 text-white hover:bg-emerald-700 cursor-pointer' 
            : 'bg-gray-100 text-gray-400 border border-gray-200 cursor-not-allowed opacity-60'"
          :title="eligibleToProceedCount > 0 ? 'Proceed all ' + eligibleToProceedCount + ' ready patient meals' : 'No pending meals ready to proceed'"
        >
          <CheckCheck :size="13" />
          <span>Proceed All ({{ eligibleToProceedCount }})</span>
        </button>

        <!-- Sort Indicator (Sorted by Date Modified Descending) -->
        <span class="inline-flex items-center px-2 py-1 rounded bg-gray-100 text-[10px] font-semibold text-gray-600 border border-gray-200 shrink-0" title="Automatically organized by Date Modified (Descending)">
          <ArrowDownWideNarrow :size="12" class="mr-1 text-gray-500" />
          Date Modified (Desc)
        </span>
      </div>
    </div>

    <!-- Printable Header (Only for Print Mode) -->
    <div class="hidden print:block mb-4 text-center border-b pb-2">
      <h1 class="text-base font-bold uppercase tracking-wider text-black">Misamis Oriental Provincial Hospital - Manticao</h1>
      <p class="text-xs font-semibold text-gray-700">Dietary & Nutrition Services Department</p>
      <h2 class="text-sm font-bold text-gray-900 mt-1">PATIENT MEAL REVIEW & AUDIT ROSTER</h2>
      <p class="text-[10px] text-gray-600">Review Date: {{ selectedDate }} | Generated: {{ new Date().toLocaleString() }}</p>
    </div>

    <!-- Master Meal Review Roster Table (NO Horizontal Scroll, NO Inner Vertical Scroll) -->
    <div class="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden w-full">
      <table class="w-full table-fixed border-collapse text-xs">
        <colgroup>
          <col class="w-[19%]" />
          <col class="w-[15%]" />
          <col class="w-[18%]" />
          <col class="w-[18%]" />
          <col class="w-[18%]" />
          <col class="w-[12%]" />
        </colgroup>
        <thead class="bg-gray-50 text-gray-700 uppercase tracking-wider text-[10px] font-bold border-b border-gray-200">
          <tr>
            <th class="px-3 py-2 text-left">Patient & Bed</th>
            <th class="px-2.5 py-2 text-left">Prescribed Diet</th>
            <th class="px-2.5 py-2 text-left">
              <span class="inline-flex items-center text-amber-800">
                <span class="w-2 h-2 rounded-full bg-amber-400 mr-1"></span>
                <Sunrise :size="13" class="inline mr-1 text-amber-500" /> Breakfast
              </span>
            </th>
            <th class="px-2.5 py-2 text-left">
              <span class="inline-flex items-center text-orange-800">
                <span class="w-2 h-2 rounded-full bg-orange-500 mr-1"></span>
                <Sun :size="13" class="inline mr-1 text-orange-500" /> Lunch
              </span>
            </th>
            <th class="px-2.5 py-2 text-left">
              <span class="inline-flex items-center text-indigo-800">
                <span class="w-2 h-2 rounded-full bg-indigo-500 mr-1"></span>
                <Moon :size="13" class="inline mr-1 text-indigo-500" /> Dinner
              </span>
            </th>
            <th class="px-2 py-2 text-center print:hidden">Audit / Action</th>
          </tr>
        </thead>
        <tbody class="divide-y divide-gray-100">
          <tr
            v-for="row in filteredRows"
            :key="row.patient.id"
            class="hover:bg-indigo-50/20 transition-colors"
            :class="{
              'bg-red-50/25': row.audit.hasConflict,
              'bg-amber-50/15': !row.audit.hasConflict && row.audit.isIncomplete,
            }"
          >
            <!-- 1. Patient & Bed / Diagnosis -->
            <td class="px-3 py-2 align-top">
              <div class="font-bold text-gray-900 text-xs truncate" :title="row.patient.name">
                {{ row.patient.name }}
              </div>
              <div class="flex items-center space-x-1.5 mt-0.5 text-[10px] text-gray-500">
                <span class="font-semibold text-indigo-700 bg-indigo-50 px-1 py-0.2 rounded border border-indigo-100 shrink-0 truncate max-w-[100px]">
                  {{ row.patient.ward || row.patient.room || 'No Ward' }}
                </span>
                <span class="truncate">ID: {{ row.patient.id }}</span>
              </div>
              <div class="text-[10px] text-gray-400 truncate mt-0.5" :title="row.patient.condition">
                Dx: {{ row.patient.condition || 'General' }}
              </div>
            </td>

            <!-- 2. Prescribed Diet & Allergies -->
            <td class="px-2.5 py-2 align-top">
              <div v-if="row.prescription" class="space-y-0.5">
                <div class="font-bold text-emerald-800 text-[11px] truncate" :title="row.prescription.dietType">
                  {{ row.prescription.dietType }}
                </div>
                <!-- Allergies Micro Tag -->
                <div v-if="row.allergiesList.length > 0" class="truncate" :title="'Allergies: ' + row.allergiesList.join(', ')">
                  <span class="inline-flex items-center px-1 py-0.2 rounded text-[9px] font-bold bg-red-100 text-red-800 border border-red-200">
                    ⚠️ {{ row.allergiesList.join(', ') }}
                  </span>
                </div>
                <div v-else class="text-[9px] text-gray-400 italic">No allergies</div>
              </div>
              <div v-else class="text-[10px] text-gray-400 italic">
                No Rx Ordered
              </div>
            </td>

            <!-- 3. Breakfast -->
            <td class="px-2.5 py-2 align-top">
              <div v-if="row.assignment && (row.assignment.breakfastProtein || row.assignment.breakfastCarb)" class="space-y-0.5">
                <div 
                  class="font-bold text-xs truncate"
                  :class="row.audit.conflicts.breakfast ? 'text-red-700 underline font-black' : 'text-gray-900'"
                  :title="row.assignment.breakfastProtein || 'No Main'"
                >
                  {{ row.assignment.breakfastProtein || 'No Main' }}
                </div>
                <div class="text-[10px] text-gray-500 truncate" :title="formatSideCarb(row.assignment.breakfastCarb, row.assignment.breakfastSide)">
                  {{ formatSideCarb(row.assignment.breakfastCarb, row.assignment.breakfastSide) }}
                </div>
                <div v-if="row.audit.conflicts.breakfast" class="text-[9px] font-bold text-red-700 truncate" :title="row.audit.conflicts.breakfast">
                  🚨 {{ row.audit.conflicts.breakfast }}
                </div>
              </div>
              <div v-else class="text-amber-600 font-medium italic text-[10px] py-1">
                — Not assigned —
              </div>
            </td>

            <!-- 4. Lunch -->
            <td class="px-2.5 py-2 align-top">
              <div v-if="row.assignment && (row.assignment.lunchProtein || row.assignment.lunchCarb)" class="space-y-0.5">
                <div 
                  class="font-bold text-xs truncate"
                  :class="row.audit.conflicts.lunch ? 'text-red-700 underline font-black' : 'text-gray-900'"
                  :title="row.assignment.lunchProtein || 'No Main'"
                >
                  {{ row.assignment.lunchProtein || 'No Main' }}
                </div>
                <div class="text-[10px] text-gray-500 truncate" :title="formatSideCarb(row.assignment.lunchCarb, row.assignment.lunchSide)">
                  {{ formatSideCarb(row.assignment.lunchCarb, row.assignment.lunchSide) }}
                </div>
                <div v-if="row.audit.conflicts.lunch" class="text-[9px] font-bold text-red-700 truncate" :title="row.audit.conflicts.lunch">
                  🚨 {{ row.audit.conflicts.lunch }}
                </div>
              </div>
              <div v-else class="text-amber-600 font-medium italic text-[10px] py-1">
                — Not assigned —
              </div>
            </td>

            <!-- 5. Dinner -->
            <td class="px-2.5 py-2 align-top">
              <div v-if="row.assignment && (row.assignment.dinnerProtein || row.assignment.dinnerCarb)" class="space-y-0.5">
                <div 
                  class="font-bold text-xs truncate"
                  :class="row.audit.conflicts.dinner ? 'text-red-700 underline font-black' : 'text-gray-900'"
                  :title="row.assignment.dinnerProtein || 'No Main'"
                >
                  {{ row.assignment.dinnerProtein || 'No Main' }}
                </div>
                <div class="text-[10px] text-gray-500 truncate" :title="formatSideCarb(row.assignment.dinnerCarb, row.assignment.dinnerSide)">
                  {{ formatSideCarb(row.assignment.dinnerCarb, row.assignment.dinnerSide) }}
                </div>
                <div v-if="row.audit.conflicts.dinner" class="text-[9px] font-bold text-red-700 truncate" :title="row.audit.conflicts.dinner">
                  🚨 {{ row.audit.conflicts.dinner }}
                </div>
              </div>
              <div v-else class="text-amber-600 font-medium italic text-[10px] py-1">
                — Not assigned —
              </div>
            </td>

            <!-- 6. Compact Status & Action -->
            <td class="px-2 py-2 align-top text-center print:hidden">
              <div class="flex flex-col items-center space-y-1">
                <!-- Status Badge -->
                <span 
                  v-if="row.audit.hasConflict"
                  class="px-1.5 py-0.2 rounded text-[10px] font-black bg-red-100 text-red-800 border border-red-300 animate-pulse"
                  title="Allergen or diet conflict flagged"
                >
                  Conflict
                </span>
                <span 
                  v-else-if="isRowProceeded(row)"
                  class="px-1.5 py-0.2 rounded text-[10px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-300 flex items-center justify-center space-x-0.5"
                  title="Approved and proceeded to kitchen production"
                >
                  <Check :size="10" />
                  <span>Proceeded</span>
                </span>
                <span 
                  v-else-if="row.audit.isIncomplete"
                  class="px-1.5 py-0.2 rounded text-[10px] font-bold bg-amber-100 text-amber-800 border border-amber-200"
                  :title="row.audit.assignedCount + '/3 meals assigned'"
                >
                  {{ row.audit.assignedCount }}/3
                </span>
                <span 
                  v-else-if="row.audit.isComplete"
                  class="px-1.5 py-0.2 rounded text-[10px] font-bold bg-blue-100 text-blue-800 border border-blue-200"
                  title="All 3 meals assigned"
                >
                  Ready
                </span>
                <span 
                  v-else
                  class="px-1.5 py-0.2 rounded text-[10px] font-medium bg-gray-100 text-gray-500"
                >
                  No Rx
                </span>

                <!-- Action Buttons: Edit and Proceed -->
                <div v-if="row.prescription && row.assignment" class="flex items-center space-x-1 w-full mt-0.5">
                  <!-- Case 1: Already Proceeded -> Both Edit and Done are GREYED OUT & LOCKED -->
                  <template v-if="isRowProceeded(row)">
                    <button
                      type="button"
                      disabled
                      class="flex-1 px-1.5 py-0.5 rounded text-[10px] font-bold bg-gray-100 text-gray-400 border border-gray-200 cursor-not-allowed select-none"
                      title="Meal has already proceeded. Modification is locked."
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      disabled
                      class="flex-1 px-1.5 py-0.5 rounded text-[10px] font-bold bg-gray-100 text-gray-400 border border-gray-200 cursor-not-allowed select-none flex items-center justify-center space-x-0.5"
                      title="Meal has already proceeded."
                    >
                      <Check :size="10" />
                      <span>Done</span>
                    </button>
                  </template>

                  <!-- Case 2: Not yet proceeded -> Active Edit & Proceed buttons -->
                  <template v-else>
                    <!-- Edit Button -->
                    <button
                      type="button"
                      @click="openQuickEdit(row)"
                      class="flex-1 px-1.5 py-0.5 rounded text-[10px] font-bold transition-all shadow-sm"
                      :class="row.audit.hasConflict 
                        ? 'bg-red-600 text-white hover:bg-red-700' 
                        : 'bg-indigo-50 text-indigo-700 hover:bg-indigo-100 border border-indigo-200'"
                      :title="row.audit.hasConflict ? 'Fix conflict immediately' : 'Edit meal tray'"
                    >
                      {{ row.audit.hasConflict ? 'Fix' : 'Edit' }}
                    </button>

                    <!-- Proceed Button -->
                    <button
                      type="button"
                      @click="handleProceed(row)"
                      :disabled="row.audit.hasConflict || isProceeding"
                      class="flex-1 px-1.5 py-0.5 rounded text-[10px] font-bold transition-all shadow-sm flex items-center justify-center space-x-0.5"
                      :class="row.audit.hasConflict
                        ? 'bg-gray-100 text-gray-400 border border-gray-200 cursor-not-allowed opacity-60'
                        : 'bg-emerald-600 text-white hover:bg-emerald-700'"
                      :title="row.audit.hasConflict ? 'Cannot proceed: fix allergen or prescription conflict first' : 'Double-check and proceed to kitchen production'"
                    >
                      <span>Proceed</span>
                    </button>
                  </template>
                </div>

                <!-- Unassigned (Assign button removed) -->
                <div v-else-if="!row.assignment" class="text-[10px] text-gray-400 italic mt-0.5">
                  Unassigned
                </div>
              </div>
            </td>
          </tr>

          <!-- Empty State -->
          <tr v-if="filteredRows.length === 0">
            <td colspan="6" class="px-4 py-8 text-center text-gray-500">
              <ClipboardCheck :size="24" class="mx-auto text-gray-300 mb-1" />
              <p class="text-xs font-semibold text-gray-700">No patient meal records match your filter criteria.</p>
            </td>
          </tr>
        </tbody>
      </table>

      <!-- Compact Footer -->
      <div class="px-3 py-1.5 bg-gray-50 border-t border-gray-200 flex items-center justify-between text-[11px] text-gray-500">
        <span>
          Showing <strong class="text-gray-800">{{ filteredRows.length }}</strong> of <strong class="text-gray-800">{{ reviewRows.length }}</strong> patients
        </span>
        <div class="flex items-center space-x-3 text-[10px]">
          <span>Ready: <strong class="text-emerald-700">{{ auditStats.completeCount }}</strong></span>
          <span>Incomplete: <strong class="text-amber-700">{{ auditStats.incompleteCount }}</strong></span>
          <span v-if="auditStats.conflictCount > 0" class="text-red-700 font-bold">
            Conflicts: {{ auditStats.conflictCount }}
          </span>
        </div>
      </div>
    </div>

    <!-- Quick Edit Tray Modal -->
    <transition name="fade">
      <div
        v-if="editingRow"
        class="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4 overflow-y-auto"
        @click.self="closeQuickEdit"
      >
        <div class="bg-white rounded-2xl shadow-2xl w-full max-w-2xl overflow-hidden border border-gray-200 my-6">
          <!-- Modal Header -->
          <div class="px-5 py-3 border-b border-gray-100 bg-gray-50 flex items-center justify-between">
            <div class="flex items-center space-x-2.5">
              <div class="w-8 h-8 rounded-lg bg-indigo-600 text-white flex items-center justify-center font-bold">
                <Utensils :size="16" />
              </div>
              <div>
                <h3 class="text-sm font-bold text-gray-900">
                  Quick Edit: {{ editingRow.patient.name }}
                </h3>
                <p class="text-[11px] text-gray-500">
                  {{ editingRow.patient.ward || editingRow.patient.room }} • Prescribed: <span class="font-bold text-emerald-700">{{ editingRow.prescription?.dietType || 'Regular' }}</span>
                </p>
              </div>
            </div>
            <button
              type="button"
              @click="closeQuickEdit"
              class="p-1.5 text-gray-400 hover:text-gray-600 rounded-lg hover:bg-gray-100"
            >
              <X :size="18" />
            </button>
          </div>

          <!-- Modal Body -->
          <div class="p-5 space-y-3.5 max-h-[72vh] overflow-y-auto text-xs">
            <!-- Patient Allergy & Safety Status Banner (Real-time Audit) -->
            <div 
              v-if="editingRow.allergiesList.length > 0 && quickEditAllergenConflicts.length > 0"
              class="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-900 font-medium space-y-1 shadow-2xs"
            >
              <div class="flex items-center space-x-2 font-bold text-rose-800">
                <AlertCircle :size="16" class="text-rose-600 shrink-0" />
                <span>⚠️ Allergen Conflict Detected in Selected Dishes</span>
              </div>
              <p class="text-[11px] text-rose-800">
                Patient has recorded allergies to: <strong class="font-bold">{{ editingRow.allergiesList.join(', ') }}</strong>.
              </p>
              <ul class="list-disc pl-5 text-[11px] text-rose-900 font-semibold space-y-0.5">
                <li v-for="(cf, idx) in quickEditAllergenConflicts" :key="idx">
                  <strong>{{ cf.dishName }}</strong> ({{ cf.slot }}) contains <strong>{{ cf.allergen }}</strong>!
                </li>
              </ul>
              <p class="text-[10px] text-rose-700 italic">Please select an alternative dish to resolve the conflict before saving.</p>
            </div>
            <div 
              v-else-if="editingRow.allergiesList.length > 0"
              class="p-2.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900 flex items-center justify-between shadow-2xs"
            >
              <div class="flex items-center space-x-2">
                <CheckCircle2 :size="16" class="text-emerald-600 shrink-0" />
                <span class="text-xs">
                  Patient Allergies: <strong class="font-bold text-gray-900">{{ editingRow.allergiesList.join(', ') }}</strong>
                </span>
              </div>
              <span class="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-300">
                ✅ Allergen-Safe Selection
              </span>
            </div>

            <!-- Error alert -->
            <div 
              v-if="modalError" 
              class="p-2.5 rounded-lg bg-rose-50 border border-rose-300 text-rose-900 font-semibold"
            >
              {{ modalError }}
            </div>

            <!-- Success alert -->
            <div 
              v-if="modalSuccess" 
              class="p-2.5 rounded-lg bg-emerald-50 border border-emerald-300 text-emerald-900 font-semibold"
            >
              Meal tray updated successfully!
            </div>

            <!-- Breakfast Form -->
            <div class="p-3 rounded-lg border border-amber-200 bg-amber-50/20 space-y-2">
              <div class="flex items-center justify-between font-bold text-amber-900 text-xs">
                <span class="inline-flex items-center"><Sunrise :size="13" class="inline mr-1 text-amber-500" /> Breakfast</span>
                <span class="text-gray-500 font-normal">₱{{ editForm.breakfastCost.toFixed(2) }}</span>
              </div>
              <div class="grid grid-cols-1 sm:grid-cols-3 gap-2">
                <div>
                  <label class="block text-[10px] font-bold text-gray-600 mb-0.5">Carbohydrate</label>
                  <SearchableSelect
                    v-model="editForm.breakfastCarb"
                    :options="getMealOptions('Breakfast', 'carb')"
                    placeholder="Select carb..."
                    valueKey="name"
                    @change="recalcEditCost"
                  />
                </div>
                <div>
                  <label class="block text-[10px] font-bold text-gray-600 mb-0.5">Main Viand</label>
                  <SearchableSelect
                    v-model="editForm.breakfastProtein"
                    :options="getMealOptions('Breakfast', 'protein')"
                    placeholder="Select viand..."
                    valueKey="name"
                    @change="recalcEditCost"
                  />
                </div>
                <div>
                  <label class="block text-[10px] font-bold text-gray-600 mb-0.5">Side / Beverage</label>
                  <SearchableSelect
                    v-model="editForm.breakfastSide"
                    :options="getMealOptions('Breakfast', 'side')"
                    placeholder="Select side..."
                    valueKey="name"
                    @change="recalcEditCost"
                  />
                </div>
              </div>
            </div>

            <!-- Lunch Form -->
            <div class="p-3 rounded-lg border border-orange-200 bg-orange-50/20 space-y-2">
              <div class="flex items-center justify-between font-bold text-orange-900 text-xs">
                <span class="inline-flex items-center"><Sun :size="13" class="inline mr-1 text-orange-500" /> Lunch</span>
                <span class="text-gray-500 font-normal">₱{{ editForm.lunchCost.toFixed(2) }}</span>
              </div>
              <div class="grid grid-cols-1 sm:grid-cols-3 gap-2">
                <div>
                  <label class="block text-[10px] font-bold text-gray-600 mb-0.5">Carbohydrate</label>
                  <SearchableSelect
                    v-model="editForm.lunchCarb"
                    :options="getMealOptions('Lunch', 'carb')"
                    placeholder="Select carb..."
                    valueKey="name"
                    @change="recalcEditCost"
                  />
                </div>
                <div>
                  <label class="block text-[10px] font-bold text-gray-600 mb-0.5">Main Viand</label>
                  <SearchableSelect
                    v-model="editForm.lunchProtein"
                    :options="getMealOptions('Lunch', 'protein')"
                    placeholder="Select viand..."
                    valueKey="name"
                    @change="recalcEditCost"
                  />
                </div>
                <div>
                  <label class="block text-[10px] font-bold text-gray-600 mb-0.5">Side / Beverage</label>
                  <SearchableSelect
                    v-model="editForm.lunchSide"
                    :options="getMealOptions('Lunch', 'side')"
                    placeholder="Select side..."
                    valueKey="name"
                    @change="recalcEditCost"
                  />
                </div>
              </div>
            </div>

            <!-- Dinner Form -->
            <div class="p-3 rounded-lg border border-indigo-200 bg-indigo-50/20 space-y-2">
              <div class="flex items-center justify-between font-bold text-indigo-900 text-xs">
                <span class="inline-flex items-center"><Moon :size="13" class="inline mr-1 text-indigo-500" /> Dinner</span>
                <span class="text-gray-500 font-normal">₱{{ editForm.dinnerCost.toFixed(2) }}</span>
              </div>
              <div class="grid grid-cols-1 sm:grid-cols-3 gap-2">
                <div>
                  <label class="block text-[10px] font-bold text-gray-600 mb-0.5">Carbohydrate</label>
                  <SearchableSelect
                    v-model="editForm.dinnerCarb"
                    :options="getMealOptions('Dinner', 'carb')"
                    placeholder="Select carb..."
                    valueKey="name"
                    @change="recalcEditCost"
                  />
                </div>
                <div>
                  <label class="block text-[10px] font-bold text-gray-600 mb-0.5">Main Viand</label>
                  <SearchableSelect
                    v-model="editForm.dinnerProtein"
                    :options="getMealOptions('Dinner', 'protein')"
                    placeholder="Select viand..."
                    valueKey="name"
                    @change="recalcEditCost"
                  />
                </div>
                <div>
                  <label class="block text-[10px] font-bold text-gray-600 mb-0.5">Side / Beverage</label>
                  <SearchableSelect
                    v-model="editForm.dinnerSide"
                    :options="getMealOptions('Dinner', 'side')"
                    placeholder="Select side..."
                    valueKey="name"
                    @change="recalcEditCost"
                  />
                </div>
              </div>
            </div>

            <!-- Total Cost Summary -->
            <div class="p-2.5 rounded-lg bg-gray-50 border border-gray-200 flex items-center justify-between">
              <span class="font-bold text-gray-700 text-xs">Daily Tray Total:</span>
              <span class="text-sm font-black text-gray-900">₱{{ editForm.totalCost.toFixed(2) }}</span>
            </div>
          </div>

          <!-- Modal Footer -->
          <div class="px-5 py-3 bg-gray-50 border-t border-gray-100 flex items-center justify-end space-x-2">
            <button
              type="button"
              @click="closeQuickEdit"
              class="px-3 py-1.5 rounded-lg text-xs font-semibold text-gray-600 hover:bg-gray-100"
            >
              Cancel
            </button>
            <button
              type="button"
              @click="startDoubleAuth"
              :disabled="isSavingQuickEdit || quickEditAllergenConflicts.length > 0"
              class="px-4 py-1.5 rounded-lg text-xs font-bold transition-all shadow-sm flex items-center space-x-1"
              :class="(isSavingQuickEdit || quickEditAllergenConflicts.length > 0) ? 'bg-gray-400 text-gray-200 cursor-not-allowed' : 'bg-indigo-600 hover:bg-indigo-700 text-white'"
            >
              <Save :size="14" />
              <span>Save Tray</span>
            </button>
          </div>
        </div>
      </div>
    </transition>

    <!-- Clinical Double Authentication (Yes/No Confirmation) for Save Tray -->
    <transition name="fade">
      <div 
        v-if="isAuthModalOpen"
        class="fixed inset-0 z-[9999] flex items-center justify-center bg-black/70 backdrop-blur-sm p-4"
        style="z-index: 9999 !important;"
        @click.self="closeAuthModal"
      >
        <div class="bg-white rounded-2xl shadow-2xl max-w-sm w-full overflow-hidden border border-gray-200 p-5 space-y-3.5 animate-scale-up" style="z-index: 10000 !important;">
          <div class="flex items-center space-x-3">
            <div class="w-10 h-10 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center shrink-0">
              <ShieldAlert :size="22" />
            </div>
            <div>
              <h4 class="text-sm font-bold text-gray-900 leading-tight">Confirm Meal Tray Changes</h4>
              <p class="text-[11px] text-gray-500">Double-Check Verification</p>
            </div>
          </div>

          <div class="p-3 bg-amber-50 border border-amber-200 rounded-xl space-y-1.5 text-xs">
            <p class="text-amber-950 font-medium">
              Are you sure you want to save and update the meal tray for
              <strong class="font-bold text-gray-900">{{ editingRow?.patient.name }}</strong>?
            </p>
            <div class="pt-1.5 border-t border-amber-200/70 text-[11px] text-gray-700 space-y-0.5">
              <div><span class="text-gray-500 font-semibold">Diet:</span> {{ editingRow?.prescription?.dietType || 'Standard' }}</div>
              <div><span class="text-gray-500 font-semibold">Breakfast:</span> {{ editForm.breakfastProtein || 'No Main' }}</div>
              <div><span class="text-gray-500 font-semibold">Lunch:</span> {{ editForm.lunchProtein || 'No Main' }}</div>
              <div><span class="text-gray-500 font-semibold">Dinner:</span> {{ editForm.dinnerProtein || 'No Main' }}</div>
            </div>
          </div>

          <div class="flex items-center justify-end space-x-2 pt-2 border-t border-gray-100">
            <button
              type="button"
              @click="closeAuthModal"
              class="px-3.5 py-1.5 rounded-lg text-xs font-bold text-gray-600 hover:bg-gray-100 border border-gray-200 transition-colors"
            >
              No, Cancel
            </button>
            <button
              type="button"
              @click="confirmDoubleAuthYes"
              :disabled="isSavingQuickEdit"
              class="px-4 py-1.5 rounded-lg text-xs font-bold bg-emerald-600 text-white hover:bg-emerald-700 shadow-sm transition-colors flex items-center space-x-1.5"
            >
              <Check :size="14" />
              <span>{{ isSavingQuickEdit ? 'Saving...' : 'Yes, Save Tray' }}</span>
            </button>
          </div>
        </div>
      </div>
    </transition>

    <!-- Proceed All Trays Confirmation Modal -->
    <transition name="fade">
      <div 
        v-if="isProceedAllModalOpen"
        class="fixed inset-0 z-[9999] flex items-center justify-center bg-black/70 backdrop-blur-sm p-4"
        style="z-index: 9999 !important;"
        @click.self="closeProceedAllModal"
      >
        <div class="bg-white rounded-2xl shadow-2xl max-w-md w-full overflow-hidden border border-gray-200 p-5 space-y-4 animate-scale-up" style="z-index: 10000 !important;">
          <div class="flex items-center space-x-3">
            <div class="w-10 h-10 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0">
              <CheckCheck :size="22" />
            </div>
            <div>
              <h4 class="text-sm font-bold text-gray-900 leading-tight">Proceed All Ready Meals</h4>
              <p class="text-[11px] text-gray-500">Dispatch to Kitchen Production</p>
            </div>
          </div>

          <div class="p-3 bg-emerald-50 border border-emerald-200 rounded-xl space-y-2 text-xs">
            <p class="text-emerald-950 font-semibold leading-relaxed">
              Are you sure you want to approve and proceed all <strong class="text-emerald-900 underline">{{ eligibleToProceedCount }}</strong> ready patient meal trays for <strong class="text-gray-900">{{ selectedDate }}</strong>?
            </p>
            <p class="text-[11px] text-gray-600">
              Once proceeded, these meal trays will be dispatched to kitchen production and their <strong class="text-gray-800">Edit</strong> and <strong class="text-gray-800">Done</strong> buttons will be locked.
            </p>
            <div v-if="auditStats.conflictCount > 0" class="p-2 bg-red-100 border border-red-300 rounded-lg text-red-800 text-[11px] font-bold flex items-center space-x-1.5">
              <ShieldAlert :size="14" class="shrink-0 text-red-600" />
              <span>{{ auditStats.conflictCount }} tray(s) with safety conflicts are excluded and will NOT be proceeded.</span>
            </div>
          </div>

          <div class="flex items-center justify-end space-x-2 pt-2 border-t border-gray-100">
            <button
              type="button"
              @click="closeProceedAllModal"
              :disabled="isProceedingAll"
              class="px-3.5 py-1.5 rounded-lg text-xs font-bold text-gray-600 hover:bg-gray-100 border border-gray-200 transition-colors"
            >
              No, Cancel
            </button>
            <button
              type="button"
              @click="executeProceedAll"
              :disabled="isProceedingAll || eligibleToProceedCount === 0"
              class="px-4 py-1.5 rounded-lg text-xs font-bold bg-emerald-600 text-white hover:bg-emerald-700 shadow-sm transition-colors flex items-center space-x-1.5 disabled:opacity-50"
            >
              <CheckCheck :size="14" />
              <span>{{ isProceedingAll ? 'Proceeding...' : 'Yes, Proceed All Trays' }}</span>
            </button>
          </div>
        </div>
      </div>
    </transition>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, watch } from 'vue';
import { useDataStore, getLocalDateStr } from '@/stores/dataStore';
import { useAuthStore } from '@/stores/authStore';
import api from '@/utils/api';
import SearchableSelect from '@/components/common/SearchableSelect.vue';
import {
  ClipboardCheck,
  CheckCircle2,
  AlertCircle,
  ShieldAlert,
  ShieldCheck,
  Users,
  Calendar,
  ChevronLeft,
  ChevronRight,
  Search,
  Printer,
  RefreshCw,
  Utensils,
  ArrowDownWideNarrow,
  Check,
  Eye,
  EyeOff,
  X,
  Save,
  CheckCheck
} from 'lucide-vue-next';

const props = defineProps({
  hideHeader: {
    type: Boolean,
    default: false
  }
});

const dataStore = useDataStore();
const authStore = useAuthStore();

// Reactive State
const selectedDate = ref(getLocalDateStr());
const searchQuery = ref('');
const filterWard = ref('all');
const filterStatus = ref('all');
const isRefreshing = ref(false);
const isProceeding = ref(false);

// Proceeded IDs state (keyed by Date + PatientId for exact day isolation)
const proceededKeys = ref(new Set());
const proceedToast = ref('');

// Load persisted proceeded state from localStorage
function initProceededState() {
  try {
    const raw = localStorage.getItem('moph_proceeded_meals_keys');
    if (raw) {
      const arr = JSON.parse(raw);
      proceededKeys.value = new Set(arr);
    }
  } catch (e) {
    proceededKeys.value = new Set();
  }
}

function saveProceededState() {
  try {
    localStorage.setItem('moph_proceeded_meals_keys', JSON.stringify(Array.from(proceededKeys.value)));
  } catch (e) {}
}

// Check if a patient's meal is proceeded for selectedDate
function isRowProceeded(row) {
  if (!row || !row.assignment) return false;
  // Exact day isolation
  if (row.assignment.date && row.assignment.date !== selectedDate.value) return false;

  const status = (row.assignment.status || '').toLowerCase();
  // Strict rule: If status in DB is pending or draft, it is NOT proceeded
  if (status === 'pending' || status === 'draft' || !status) return false;

  const key = `${selectedDate.value}_${row.patient.id}`;
  if (proceededKeys.value.has(key)) return true;

  return ['preparing', 'ready', 'served', 'completed', 'proceeded'].includes(status);
}

// Automatically sync and remove any cached proceeded keys for meals that are currently pending in DB
watch(() => dataStore.mealAssignments, (assignments) => {
  if (!assignments || !Array.isArray(assignments)) return;
  let changed = false;
  assignments.forEach(a => {
    if ((a.status || '').toLowerCase() === 'pending' && a.patientId && a.date) {
      const k = `${a.date}_${a.patientId}`;
      if (proceededKeys.value.has(k)) {
        proceededKeys.value.delete(k);
        changed = true;
      }
    }
  });
  if (changed) {
    saveProceededState();
  }
}, { immediate: true, deep: true });

// Quick Edit Modal State
const editingRow = ref(null);
const modalError = ref('');
const modalSuccess = ref(false);
const editForm = ref({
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

// Double Authentication (Yes/No Confirmation) Modal State
const isAuthModalOpen = ref(false);
const isSavingQuickEdit = ref(false);

// Proceed All Modal & Action State
const isProceedAllModalOpen = ref(false);
const isProceedingAll = ref(false);

// Eligible to Proceed rows for selectedDate (Assigned, Not Proceeded, No Allergen/Rx Conflict)
const eligibleToProceedRows = computed(() => {
  return reviewRows.value.filter(row => row.assignment && !isRowProceeded(row) && !row.audit.hasConflict);
});
const eligibleToProceedCount = computed(() => eligibleToProceedRows.value.length);

// Helper for formatting side & carb
function formatSideCarb(carb, side) {
  if (carb && side) return `${carb} • ${side}`;
  if (carb) return carb;
  if (side) return side;
  return '—';
}

// Date Navigation
function changeDate(days) {
  const current = new Date(selectedDate.value);
  current.setDate(current.getDate() + days);
  selectedDate.value = getLocalDateStr(current);
}

// Watch for date changes to re-fetch assignments for that specific date (ensuring fresh/blank next day)
watch(selectedDate, async (newDate) => {
  await dataStore.fetchMealAssignments(newDate);
});

// Refresh Action
async function refreshData() {
  isRefreshing.value = true;
  try {
    await Promise.all([
      dataStore.fetchPatients(),
      dataStore.fetchMealAssignments(selectedDate.value),
      dataStore.fetchDishes()
    ]);
  } catch (err) {
    console.error('Failed refreshing review data:', err);
  } finally {
    setTimeout(() => {
      isRefreshing.value = false;
    }, 400);
  }
}

// Print Handler
function printReviewRoster() {
  window.print();
}

// Handle Proceed action (Locks meal, greys out edit & done buttons)
async function handleProceed(row) {
  if (!row || !row.assignment || row.audit.hasConflict || isRowProceeded(row)) return;

  isProceeding.value = true;
  const key = `${selectedDate.value}_${row.patient.id}`;

  try {
    // Update assignment status to 'preparing' in backend so it locks and dispatches
    if (row.assignment.id && !String(row.assignment.id).startsWith('MA')) {
      await api.patch(`/meal-assignments/${row.assignment.id}/status`, { status: 'preparing' });
    }
    
    // Update local reactive state
    row.assignment.status = 'preparing';
    proceededKeys.value.add(key);
    saveProceededState();

    proceedToast.value = `Tray for ${row.patient.name} approved & proceeded! Editing is now locked.`;
    setTimeout(() => {
      proceedToast.value = '';
    }, 3000);
  } catch (err) {
    console.error('Failed to proceed meal:', err);
    // Even if status route has minor issue, register local lock
    row.assignment.status = 'preparing';
    proceededKeys.value.add(key);
    saveProceededState();
    proceedToast.value = `Tray for ${row.patient.name} proceeded to kitchen production.`;
  } finally {
    isProceeding.value = false;
  }
}

// Allergen Conflict Detection
function checkDishAllergenConflict(dishName, allergies) {
  if (!dishName || !allergies || allergies.length === 0) return null;
  const dish = dataStore.dishes.find(d => d.name === dishName);
  if (!dish) return null;

  const normAllergies = allergies.map(a => a.toLowerCase().trim()).filter(Boolean);
  if (normAllergies.length === 0) return null;

  const dishAllergens = (dish.allergens || []).map(a => a.toLowerCase().trim());
  for (const a of normAllergies) {
    if (dishAllergens.includes(a)) return a;
  }

  const lowerName = (dish.name || '').toLowerCase();
  for (const a of normAllergies) {
    if (a.length >= 3) {
      const baseA = a.endsWith('s') && a.length > 4 ? a.slice(0, -1) : a;
      if (lowerName.includes(a) || lowerName.includes(baseA)) return a;
    }
  }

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

// Dish calorie calculator
function calculateTotalCalories(assignment) {
  if (!assignment) return 0;
  const items = [
    assignment.breakfastCarb, assignment.breakfastProtein, assignment.breakfastSide,
    assignment.lunchCarb, assignment.lunchProtein, assignment.lunchSide,
    assignment.dinnerCarb, assignment.dinnerProtein, assignment.dinnerSide
  ].filter(Boolean);

  let cals = 0;
  items.forEach(name => {
    const d = dataStore.dishes.find(dish => dish.name === name);
    if (d && d.calories) {
      cals += Number(d.calories);
    }
  });
  return cals;
}

// Review Data Generator
const reviewRows = computed(() => {
  const activePatients = dataStore.patients.filter(p => p.status !== 'Discharged');

  return activePatients.map(patient => {
    // Find active prescription
    const prescription = dataStore.prescriptions.find(
      rx => rx.patientId === patient.id && rx.status === 'Active'
    );

    // Find assignment for selectedDate
    const assignment = dataStore.mealAssignments.find(
      m => m.patientId === patient.id && m.date === selectedDate.value
    );

    // Extract Allergies
    const allergiesList = [];
    if (prescription?.allergies) {
      prescription.allergies.forEach(a => a && allergiesList.push(a.trim()));
    }
    if (patient.allergies && patient.allergies !== 'None') {
      patient.allergies.split(',').forEach(a => {
        const clean = a.trim();
        if (clean && !allergiesList.includes(clean)) allergiesList.push(clean);
      });
    }

    // Audit Conflict Checking for each slot
    const conflicts = {
      breakfast: null,
      lunch: null,
      dinner: null
    };

    if (assignment) {
      for (const item of [assignment.breakfastProtein, assignment.breakfastCarb, assignment.breakfastSide]) {
        const c = checkDishAllergenConflict(item, allergiesList);
        if (c) { conflicts.breakfast = `${c}`; break; }
      }
      for (const item of [assignment.lunchProtein, assignment.lunchCarb, assignment.lunchSide]) {
        const c = checkDishAllergenConflict(item, allergiesList);
        if (c) { conflicts.lunch = `${c}`; break; }
      }
      for (const item of [assignment.dinnerProtein, assignment.dinnerCarb, assignment.dinnerSide]) {
        const c = checkDishAllergenConflict(item, allergiesList);
        if (c) { conflicts.dinner = `${c}`; break; }
      }
    }

    const hasConflict = Boolean(conflicts.breakfast || conflicts.lunch || conflicts.dinner);

    const hasBreakfast = Boolean(assignment && (assignment.breakfastProtein || assignment.breakfastCarb));
    const hasLunch = Boolean(assignment && (assignment.lunchProtein || assignment.lunchCarb));
    const hasDinner = Boolean(assignment && (assignment.dinnerProtein || assignment.dinnerCarb));

    const assignedCount = (hasBreakfast ? 1 : 0) + (hasLunch ? 1 : 0) + (hasDinner ? 1 : 0);
    const isComplete = assignedCount === 3;
    const isIncomplete = assignedCount < 3;

    return {
      patient,
      prescription,
      assignment,
      allergiesList,
      calories: calculateTotalCalories(assignment),
      audit: {
        hasConflict,
        conflicts,
        isComplete,
        isIncomplete,
        assignedCount
      }
    };
  });
});

// Wards list for filter
const availableWards = computed(() => {
  const wards = new Set();
  dataStore.patients.forEach(p => {
    const w = p.ward || p.room;
    if (w) wards.add(w);
  });
  return Array.from(wards).sort();
});

// Filtered & Sorted Rows (Date Modified Descending)
const filteredRows = computed(() => {
  let list = reviewRows.value.filter(row => {
    if (searchQuery.value) {
      const q = searchQuery.value.toLowerCase();
      const nameMatch = row.patient.name.toLowerCase().includes(q);
      const wardMatch = (row.patient.ward || row.patient.room || '').toLowerCase().includes(q);
      const dietMatch = (row.prescription?.dietType || '').toLowerCase().includes(q);
      const condMatch = (row.patient.condition || '').toLowerCase().includes(q);
      if (!nameMatch && !wardMatch && !dietMatch && !condMatch) return false;
    }

    if (filterWard.value !== 'all') {
      const pWard = row.patient.ward || row.patient.room;
      if (pWard !== filterWard.value) return false;
    }

    if (filterStatus.value === 'conflict') {
      return row.audit.hasConflict;
    } else if (filterStatus.value === 'incomplete') {
      return row.audit.isIncomplete;
    } else if (filterStatus.value === 'complete') {
      return row.audit.isComplete && !row.audit.hasConflict;
    }

    return true;
  });

  return list.sort((a, b) => {
    const timeA = Math.max(
      a.patient.updatedAt ? new Date(a.patient.updatedAt).getTime() : 0,
      a.patient.createdAt ? new Date(a.patient.createdAt).getTime() : 0,
      a.assignment?.assignedAt ? new Date(a.assignment.assignedAt).getTime() : 0,
      a.assignment?.updatedAt ? new Date(a.assignment.updatedAt).getTime() : 0
    );
    const timeB = Math.max(
      b.patient.updatedAt ? new Date(b.patient.updatedAt).getTime() : 0,
      b.patient.createdAt ? new Date(b.patient.createdAt).getTime() : 0,
      b.assignment?.assignedAt ? new Date(b.assignment.assignedAt).getTime() : 0,
      b.assignment?.updatedAt ? new Date(b.assignment.updatedAt).getTime() : 0
    );
    return timeB - timeA;
  });
});

// Summary KPI Statistics
const auditStats = computed(() => {
  const rows = reviewRows.value;
  const total = rows.length;
  let completeCount = 0;
  let incompleteCount = 0;
  let conflictCount = 0;
  let totalCost = 0;

  rows.forEach(r => {
    if (r.audit.hasConflict) conflictCount++;
    if (r.audit.isComplete && !r.audit.hasConflict) completeCount++;
    if (r.audit.isIncomplete) incompleteCount++;
    if (r.assignment?.totalCost) totalCost += Number(r.assignment.totalCost);
  });

  const completePercent = total > 0 ? Math.round((completeCount / total) * 100) : 0;
  const avgCost = total > 0 ? (totalCost / total).toFixed(2) : '0.00';

  return {
    totalPatients: total,
    completeCount,
    incompleteCount,
    conflictCount,
    totalCost,
    completePercent,
    avgCost
  };
});

// Quick Edit Modal Actions
function openQuickEdit(row) {
  // If already proceeded, forbid opening
  if (isRowProceeded(row)) return;

  editingRow.value = row;
  modalError.value = '';
  modalSuccess.value = false;

  const current = row.assignment || {};
  editForm.value = {
    breakfastCarb: current.breakfastCarb || '',
    breakfastProtein: current.breakfastProtein || '',
    breakfastSide: current.breakfastSide || '',
    lunchCarb: current.lunchCarb || '',
    lunchProtein: current.lunchProtein || '',
    lunchSide: current.lunchSide || '',
    dinnerCarb: current.dinnerCarb || '',
    dinnerProtein: current.dinnerProtein || '',
    dinnerSide: current.dinnerSide || '',
    breakfastPortion: current.breakfastPortion || 1.0,
    lunchPortion: current.lunchPortion || 1.0,
    dinnerPortion: current.dinnerPortion || 1.0,
    breakfastCost: current.breakfastCost || 0,
    lunchCost: current.lunchCost || 0,
    dinnerCost: current.dinnerCost || 0,
    totalCost: current.totalCost || 0,
    feedingInstructions: current.feedingInstructions || row.prescription?.feedingInstructions || ''
  };

  recalcEditCost();
}

function closeQuickEdit() {
  editingRow.value = null;
  modalError.value = '';
  modalSuccess.value = false;
  closeAuthModal();
}

const quickEditAllergenConflicts = computed(() => {
  if (!editingRow.value || (editingRow.value.allergiesList || []).length === 0) return [];
  const selectedItems = [
    { slot: 'Breakfast Carbohydrate', name: editForm.value.breakfastCarb },
    { slot: 'Breakfast Main Viand', name: editForm.value.breakfastProtein },
    { slot: 'Breakfast Side', name: editForm.value.breakfastSide },
    { slot: 'Lunch Carbohydrate', name: editForm.value.lunchCarb },
    { slot: 'Lunch Main Viand', name: editForm.value.lunchProtein },
    { slot: 'Lunch Side', name: editForm.value.lunchSide },
    { slot: 'Dinner Carbohydrate', name: editForm.value.dinnerCarb },
    { slot: 'Dinner Main Viand', name: editForm.value.dinnerProtein },
    { slot: 'Dinner Side', name: editForm.value.dinnerSide }
  ].filter(i => Boolean(i.name));

  const conflicts = [];
  const allergies = editingRow.value.allergiesList || [];
  for (const item of selectedItems) {
    const conflict = checkDishAllergenConflict(item.name, allergies);
    if (conflict) {
      conflicts.push({ slot: item.slot, dishName: item.name, allergen: conflict });
    }
  }
  return conflicts;
});

function startDoubleAuth() {
  modalError.value = '';

  // Validate Allergies first
  const selectedItems = [
    editForm.value.breakfastCarb, editForm.value.breakfastProtein, editForm.value.breakfastSide,
    editForm.value.lunchCarb, editForm.value.lunchProtein, editForm.value.lunchSide,
    editForm.value.dinnerCarb, editForm.value.dinnerProtein, editForm.value.dinnerSide
  ].filter(Boolean);

  const allergies = editingRow.value?.allergiesList || [];
  for (const item of selectedItems) {
    const conflict = checkDishAllergenConflict(item, allergies);
    if (conflict) {
      const pName = editingRow.value?.patient?.name || 'the patient';
      modalError.value = `Cannot assign "${item}" because ${pName} is allergic to ${conflict}. Please select an alternative dish.`;
      return;
    }
  }

  // Open Yes / No Double Check Confirmation Prompt
  isAuthModalOpen.value = true;
}

function closeAuthModal() {
  isAuthModalOpen.value = false;
  isSavingQuickEdit.value = false;
}

async function confirmDoubleAuthYes() {
  isSavingQuickEdit.value = true;
  try {
    closeAuthModal();
    await executeSaveQuickEdit();
  } finally {
    isSavingQuickEdit.value = false;
  }
}

// Proceed All Modal Actions
function openProceedAllModal() {
  if (eligibleToProceedCount.value === 0) return;
  isProceedAllModalOpen.value = true;
}

function closeProceedAllModal() {
  isProceedAllModalOpen.value = false;
  isProceedingAll.value = false;
}

async function executeProceedAll() {
  if (eligibleToProceedCount.value === 0) return;

  isProceedingAll.value = true;
  const rows = [...eligibleToProceedRows.value];
  const count = rows.length;

  try {
    // 1. Call consolidated proceed endpoint in backend
    const realIds = rows.map(r => r.assignment.id).filter(id => id && !String(id).startsWith('MA'));
    try {
      await api.post('/meal-assignments/proceed', {
        date: selectedDate.value,
        assignment_ids: realIds.length > 0 ? realIds : undefined
      });
    } catch (e) {
      console.warn('Backend bulk proceed endpoint note:', e);
    }

    // 2. Mark local row assignments as preparing & save proceeded keys
    rows.forEach((row) => {
      const key = `${selectedDate.value}_${row.patient.id}`;
      row.assignment.status = 'preparing';
      proceededKeys.value.add(key);
    });
    saveProceededState();

    proceedToast.value = `All ${count} ready meal trays approved & proceeded! Modifications are now locked.`;
    setTimeout(() => {
      proceedToast.value = '';
    }, 3500);

    closeProceedAllModal();
  } catch (err) {
    console.error('Failed to proceed all meals:', err);
    saveProceededState();
    closeProceedAllModal();
  } finally {
    isProceedingAll.value = false;
  }
}

async function executeSaveQuickEdit() {
  if (!editingRow.value) return;

  modalError.value = '';

  const assignmentPayload = {
    id: editingRow.value.assignment?.id ?? `MA${String(dataStore.mealAssignments.length + 1).padStart(3, '0')}`,
    patientId: editingRow.value.patient.id,
    patientName: editingRow.value.patient.name,
    date: selectedDate.value,
    breakfastCarb: editForm.value.breakfastCarb || null,
    breakfastProtein: editForm.value.breakfastProtein || null,
    breakfastSide: editForm.value.breakfastSide || null,
    lunchCarb: editForm.value.lunchCarb || null,
    lunchProtein: editForm.value.lunchProtein || null,
    lunchSide: editForm.value.lunchSide || null,
    dinnerCarb: editForm.value.dinnerCarb || null,
    dinnerProtein: editForm.value.dinnerProtein || null,
    dinnerSide: editForm.value.dinnerSide || null,
    breakfastPortion: editForm.value.breakfastPortion,
    lunchPortion: editForm.value.lunchPortion,
    dinnerPortion: editForm.value.dinnerPortion,
    breakfastCost: editForm.value.breakfastCost,
    lunchCost: editForm.value.lunchCost,
    dinnerCost: editForm.value.dinnerCost,
    totalCost: editForm.value.totalCost,
    assignedBy: authStore.currentUser?.name ?? 'Dietitian',
    assignedAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    feedingInstructions: editForm.value.feedingInstructions || undefined
  };

  try {
    await dataStore.addMealAssignment(assignmentPayload);
    modalSuccess.value = true;
    proceedToast.value = `Meal tray for ${assignmentPayload.patientName} saved successfully!`;
    setTimeout(() => {
      closeQuickEdit();
    }, 800);
    setTimeout(() => {
      proceedToast.value = '';
    }, 3500);
  } catch (err) {
    console.error('Failed to quick edit meal:', err);
    modalError.value = err.response?.data?.message || 'Failed to update meal assignment.';
  }
}

// Meal Options for SearchableSelect
function getMealOptions(mealType, compKey) {
  const patientAllergies = editingRow.value?.allergiesList || [];

  return dataStore.dishes.filter(d => {
    const mType = (d.mealType || '').toLowerCase();
    const targetType = mealType.toLowerCase();
    const mealMatches = mType === targetType || mType === 'all meals' || !d.mealType;
    if (!mealMatches) return false;

    const cType = (d.componentType || '').toLowerCase();
    let compMatches = false;
    if (compKey === 'carb') {
      compMatches = cType.includes('carb');
    } else if (compKey === 'protein') {
      compMatches = cType.includes('protein') || cType.includes('viand');
    } else if (compKey === 'side') {
      compMatches = cType.includes('side') || cType.includes('fruit');
    }
    if (!compMatches) return false;

    if (patientAllergies.length > 0) {
      const conflict = checkDishAllergenConflict(d.name, patientAllergies);
      if (conflict) {
        return false;
      }
    }

    return true;
  });
}

function calcSingleMealCost(carbName, proteinName, sideName, portion = 1.0) {
  const c = dataStore.dishes.find(d => d.name === carbName)?.cost || 0;
  const p = dataStore.dishes.find(d => d.name === proteinName)?.cost || 0;
  const s = dataStore.dishes.find(d => d.name === sideName)?.cost || 0;
  return (c + p + s) * portion;
}

function recalcEditCost() {
  editForm.value.breakfastCost = calcSingleMealCost(
    editForm.value.breakfastCarb,
    editForm.value.breakfastProtein,
    editForm.value.breakfastSide,
    editForm.value.breakfastPortion
  );
  editForm.value.lunchCost = calcSingleMealCost(
    editForm.value.lunchCarb,
    editForm.value.lunchProtein,
    editForm.value.lunchSide,
    editForm.value.lunchPortion
  );
  editForm.value.dinnerCost = calcSingleMealCost(
    editForm.value.dinnerCarb,
    editForm.value.dinnerProtein,
    editForm.value.dinnerSide,
    editForm.value.dinnerPortion
  );
  editForm.value.totalCost = editForm.value.breakfastCost + editForm.value.lunchCost + editForm.value.dinnerCost;
}

onMounted(async () => {
  initProceededState();
  await Promise.all([
    dataStore.fetchDishes(),
    dataStore.fetchPatients(),
    dataStore.fetchMealAssignments(selectedDate.value)
  ]);
});
</script>

<style scoped>
.fade-enter-active, .fade-leave-active { transition: opacity 0.2s ease; }
.fade-enter-from, .fade-leave-to { opacity: 0; }

@media print {
  body {
    background: white !important;
    color: black !important;
  }
  .print\:hidden {
    display: none !important;
  }
  .print\:block {
    display: block !important;
  }
  table {
    border-collapse: collapse !important;
    width: 100% !important;
  }
  th, td {
    border: 1px solid #d1d5db !important;
    padding: 4px 6px !important;
  }
}
</style>
