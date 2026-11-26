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
          @click="refreshData"
          :disabled="isRefreshing"
          class="inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-indigo-600 text-white hover:bg-indigo-700 transition-all shadow-sm disabled:opacity-50"
        >
          <RefreshCw :size="14" :class="{ 'animate-spin': isRefreshing }" />
          <span>Refresh</span>
        </button>
      </div>
    </div>

    <!-- Compact Executive Summary Strip with Concise Status KPI Badges -->
    <div class="bg-white rounded-xl border border-gray-200 p-2.5 flex flex-col md:flex-row md:items-center justify-between gap-2 text-xs shadow-sm print:hidden">
      <div class="flex flex-wrap items-center gap-2 sm:gap-2.5">
        <span class="inline-flex items-center text-gray-700 font-semibold px-2 py-0.5 rounded-md bg-gray-50 border border-gray-200">
          <Users :size="13" class="mr-1 text-blue-600 shrink-0" />
          Inpatients: <strong class="ml-1 text-gray-900 font-bold">{{ auditStats.totalPatients }}</strong>
        </span>

        <span class="inline-flex items-center text-purple-700 font-semibold px-2 py-0.5 rounded-md bg-purple-50 border border-purple-200" title="Assigned individually in Step 1">
          👤 Individual: <strong class="ml-1 text-purple-900 font-bold">{{ individualAssignedCount }}</strong>
        </span>

        <span class="inline-flex items-center text-blue-700 font-semibold px-2 py-0.5 rounded-md bg-blue-50 border border-blue-200" title="Generated in bulk production in Step 2">
          📦 Bulk: <strong class="ml-1 text-blue-900 font-bold">{{ bulkAssignedCount }}</strong>
        </span>

        <!-- Concise Status Labels (Ready, Needs Review, Conflict Detected) -->
        <span class="inline-flex items-center text-emerald-800 font-bold px-2.5 py-0.5 rounded-md bg-emerald-50 border border-emerald-300">
          <CheckCircle2 :size="13" class="mr-1 text-emerald-600 shrink-0" />
          Ready: <strong class="ml-1 font-black">{{ auditStats.readyCount }}</strong>
        </span>

        <span class="inline-flex items-center text-amber-800 font-bold px-2.5 py-0.5 rounded-md bg-amber-50 border border-amber-300">
          <AlertCircle :size="13" class="mr-1 text-amber-600 shrink-0" />
          Needs Review: <strong class="ml-1 font-black">{{ auditStats.needsReviewCount }}</strong>
        </span>

        <span class="inline-flex items-center text-slate-700 font-bold px-2.5 py-0.5 rounded-md bg-slate-100 border border-slate-300">
          <CheckCheck :size="13" class="mr-1 text-slate-600 shrink-0" />
          Proceeded: <strong class="ml-1 font-black">{{ auditStats.proceededCount }}</strong>
        </span>
      </div>

      <div class="flex items-center space-x-2 text-xs border-t md:border-t-0 pt-1.5 md:pt-0 border-gray-100">
        <span class="text-gray-500">
          Food Cost: <strong class="text-gray-900 font-bold">₱{{ auditStats.totalCost.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) }}</strong>
        </span>
        <button
          type="button"
          @click="expandedRowIds.size === filteredRows.length ? collapseAllRows() : expandAllRows()"
          class="px-2 py-0.5 rounded text-[11px] font-bold text-indigo-700 bg-indigo-50 hover:bg-indigo-100 border border-indigo-200 transition-colors cursor-pointer"
        >
          {{ expandedRowIds.size === filteredRows.length ? 'Collapse All' : 'Expand All' }}
        </button>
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

        <!-- Status Filter (Simplified: Ready, Needs Review, Proceeded) -->
        <select
          v-model="filterStatus"
          class="px-2 py-1 border border-gray-200 rounded-lg text-xs font-bold text-gray-700 bg-white focus:outline-none focus:border-indigo-600 cursor-pointer"
        >
          <option value="all">All Status ({{ reviewRows.length }})</option>
          <option value="ready">✅ Ready ({{ auditStats.readyCount }})</option>
          <option value="needs_review">⏳ Needs Review ({{ auditStats.needsReviewCount }})</option>
          <option value="proceeded">🔒 Proceeded ({{ auditStats.proceededCount }})</option>
        </select>

        <!-- Assignment Type Filter (Individual vs Bulk) -->
        <select
          v-model="filterAssignmentType"
          class="px-2 py-1 border border-gray-200 rounded-lg text-xs font-bold text-gray-700 bg-white focus:outline-none focus:border-indigo-600 cursor-pointer"
          title="Filter meals by Assignment Type"
        >
          <option value="all">All Types ({{ reviewRows.length }})</option>
          <option value="individual">👤 Individual ({{ individualAssignedCount }})</option>
          <option value="bulk">📦 Bulk Production ({{ bulkAssignedCount }})</option>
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

        <!-- Refresh -->
        <button
          type="button"
          @click="refreshData"
          :disabled="isRefreshing"
          class="inline-flex items-center space-x-1 px-2.5 py-1 rounded-lg text-xs font-semibold bg-indigo-50 border border-indigo-200 text-indigo-700 hover:bg-indigo-100 transition-all shadow-sm shrink-0 cursor-pointer disabled:opacity-50"
          title="Refresh patient meal data"
        >
          <RefreshCw :size="13" :class="{ 'animate-spin': isRefreshing }" />
          <span>Refresh</span>
        </button>

        <!-- Back to Bulk Production navigation button -->
        <button
          type="button"
          @click="emit('go-to-production')"
          class="inline-flex items-center space-x-1 px-2.5 py-1 rounded-lg text-xs font-semibold bg-gray-100 text-gray-700 hover:bg-gray-200 transition-all border border-gray-200 shrink-0 cursor-pointer"
          title="Return to Step 2: Bulk Production"
        >
          <ChevronLeft :size="13" />
          <span>Back to Bulk</span>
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

    <!-- Master Meal Review Summary Roster Table (Revised: Essential-First, Clean & Readable) -->
    <div class="bg-white rounded-xl border border-gray-200 shadow-sm overflow-x-auto w-full">
      <table class="w-full min-w-[950px] table-fixed border-collapse text-xs">
        <colgroup>
          <col class="w-[20%]" />
          <col class="w-[11%]" />
          <col class="w-[15%]" />
          <col class="w-[10%]" />
          <col class="w-[11%]" />
          <col class="w-[13%]" />
          <col class="w-[20%]" />
        </colgroup>
        <thead class="bg-gray-50 text-gray-700 uppercase tracking-wider text-[10px] font-bold border-b border-gray-200 select-none">
          <tr>
            <th class="px-3.5 py-2.5 text-left">Patient Name</th>
            <th class="px-2.5 py-2.5 text-left">Room / Ward</th>
            <th class="px-2.5 py-2.5 text-left">Prescribed Diet</th>
            <th class="px-2 py-2.5 text-left">Assignment</th>
            <th class="px-2 py-2.5 text-center">Status</th>
            <th class="px-2 py-2.5 text-center">Warning Indicator</th>
            <th class="px-2 py-2.5 text-center print:hidden">Action</th>
          </tr>
        </thead>
        <tbody class="divide-y divide-gray-100">
          <template v-for="row in filteredRows" :key="row.patient.id">
            <!-- 1. ESSENTIAL SUMMARY ROW (Compact, High Readability) -->
            <tr
              class="hover:bg-indigo-50/20 transition-colors border-b border-gray-100/70"
              :class="{
                'bg-rose-50/25': row.audit.hasConflict,
                'bg-amber-50/15': !row.audit.hasConflict && (row.audit.isIncomplete || !row.assignment),
                'bg-indigo-50/10': isRowExpanded(row.patient.id)
              }"
            >
              <!-- Col 1: Patient Name (Clickable to view full details) -->
              <td class="px-3.5 py-2.5 align-middle">
                <div class="flex items-center space-x-2">
                  <button
                    type="button"
                    @click="toggleRowExpand(row.patient.id)"
                    class="p-1 rounded text-gray-400 hover:text-indigo-600 hover:bg-indigo-50 transition-colors cursor-pointer shrink-0"
                    :title="isRowExpanded(row.patient.id) ? 'Collapse meal details' : 'Expand full meal details'"
                  >
                    <ChevronDown v-if="isRowExpanded(row.patient.id)" :size="15" class="text-indigo-600" />
                    <ChevronRight v-else :size="15" />
                  </button>
                  <div class="min-w-0">
                    <button
                      type="button"
                      @click="toggleRowExpand(row.patient.id)"
                      class="font-bold text-gray-900 text-xs hover:text-indigo-600 hover:underline transition-colors text-left truncate block max-w-full cursor-pointer"
                      :title="'Click to view full meal details for ' + row.patient.name"
                    >
                      {{ row.patient.name }}
                    </button>
                    <div class="text-[10px] text-gray-400 truncate">
                      ID: {{ row.patient.id }} • {{ row.patient.condition || 'General Inpatient' }}
                    </div>
                  </div>
                </div>
              </td>

              <!-- Col 2: Room / Ward -->
              <td class="px-2.5 py-2.5 align-middle text-left">
                <span class="font-semibold text-gray-800 text-xs truncate block max-w-full text-left">
                  {{ row.patient.ward || row.patient.room || 'No Ward' }}
                </span>
                <div v-if="row.patient.bed" class="text-[10px] text-gray-500 font-medium mt-0.5">
                  Bed: {{ row.patient.bed }}
                </div>
              </td>

              <!-- Col 3: Prescribed Diet -->
              <td class="px-2.5 py-2.5 align-middle">
                <div v-if="row.prescription" class="space-y-0.5">
                  <span class="inline-flex items-center text-[11px] font-semibold text-gray-800 max-w-full">
                    <span class="w-2 h-2 rounded-full bg-emerald-500 mr-1.5 shrink-0"></span>
                    <span class="truncate">{{ row.prescription.dietType }}</span>
                  </span>
                  <div v-if="row.allergiesList.length > 0" class="truncate text-[10px] text-rose-600 font-bold" :title="'Allergies: ' + row.allergiesList.join(', ')">
                    🚫 {{ row.allergiesList.join(', ') }}
                  </div>
                  <div v-if="row.restrictionsList && row.restrictionsList.length > 0" class="truncate text-[10px] text-amber-700 font-bold" :title="'Dietary Restrictions: ' + row.restrictionsList.join(', ')">
                    ⚠️ {{ row.restrictionsList.join(', ') }}
                  </div>
                  <div v-if="row.allergiesList.length === 0 && (!row.restrictionsList || row.restrictionsList.length === 0)" class="text-[9px] text-gray-400 italic">No Allergies or Restrictions</div>
                </div>
                <div v-else class="text-[10px] text-gray-400 italic">
                  No Rx Ordered
                </div>
              </td>

              <!-- Col 4: Assignment Type (Individual vs Bulk) -->
              <td class="px-2 py-2.5 align-middle">
                <span 
                  v-if="row.assignment && (row.assignment.assignmentType === 'individual' || row.assignment.assignment_type === 'individual')"
                  class="inline-flex items-center text-[11px] font-semibold text-gray-700 shrink-0"
                  title="Assigned individually in Step 1"
                >
                  <span class="w-2 h-2 rounded-full bg-purple-500 mr-1.5 shrink-0"></span>
                  Individual
                </span>
                <span 
                  v-else-if="row.assignment && (row.assignment.assignmentType === 'bulk' || row.assignment.assignment_type === 'bulk')"
                  class="inline-flex items-center text-[11px] font-semibold text-gray-700 shrink-0"
                  title="Generated in Bulk Production in Step 2"
                >
                  <span class="w-2 h-2 rounded-full bg-blue-500 mr-1.5 shrink-0"></span>
                  Bulk
                </span>
                <span 
                  v-else
                  class="inline-flex items-center text-[11px] font-medium text-gray-400 shrink-0"
                >
                  <span class="w-2 h-2 rounded-full bg-gray-300 mr-1.5 shrink-0"></span>
                  Unassigned
                </span>
              </td>

              <!-- Col 5: Concise Status Labels (Ready, Needs Review, Conflict Detected, Proceeded) -->
              <td class="px-2 py-2.5 align-middle text-center">
                <span 
                  class="inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] border shadow-2xs"
                  :class="getRowStatus(row).badgeClass"
                >
                  <ShieldAlert v-if="getRowStatus(row).type === 'conflict'" :size="12" class="mr-1 shrink-0 text-rose-600" />
                  <CheckCheck v-else-if="getRowStatus(row).type === 'proceeded'" :size="12" class="mr-1 shrink-0 text-slate-600" />
                  <AlertCircle v-else-if="getRowStatus(row).type === 'needs_review'" :size="12" class="mr-1 shrink-0 text-amber-600" />
                  <CheckCircle2 v-else-if="getRowStatus(row).type === 'ready'" :size="12" class="mr-1 shrink-0 text-emerald-600" />
                  <span>{{ getRowStatus(row).label }}</span>
                </span>
              </td>

              <!-- Col 6: Warning Indicator (Clear Icon & Label) -->
              <td class="px-2 py-2.5 align-middle text-center">
                <span 
                  class="inline-flex items-center px-2 py-0.5 rounded-md text-[10px] border shadow-2xs truncate max-w-full"
                  :class="getWarningIndicator(row).badgeClass"
                  :title="getWarningIndicator(row).text"
                >
                  <ShieldAlert v-if="getWarningIndicator(row).type === 'conflict'" :size="12" class="mr-1 shrink-0 text-rose-600" />
                  <AlertCircle v-else-if="getWarningIndicator(row).type === 'incomplete'" :size="12" class="mr-1 shrink-0 text-amber-600" />
                  <CheckCircle2 v-else-if="getWarningIndicator(row).type === 'safe'" :size="12" class="mr-1 shrink-0 text-emerald-600" />
                  <Info v-else :size="12" class="mr-1 shrink-0 text-gray-400" />
                  <span class="truncate">{{ getWarningIndicator(row).text }}</span>
                </span>
              </td>

              <!-- Col 7: Actions (View Details, Edit, Proceed) -->
              <td class="px-2.5 py-2.5 align-middle text-center print:hidden">
                <div class="flex items-center justify-center space-x-1.5 whitespace-nowrap">
                  <!-- View Details Button -->
                  <button
                    type="button"
                    @click="toggleRowExpand(row.patient.id)"
                    class="px-2 py-1 rounded-md text-[11px] font-bold border transition-colors shadow-2xs cursor-pointer flex items-center space-x-1 shrink-0 whitespace-nowrap"
                    :class="isRowExpanded(row.patient.id) ? 'bg-indigo-600 text-white border-indigo-600' : 'bg-white text-indigo-700 border-indigo-200 hover:bg-indigo-50'"
                    :title="isRowExpanded(row.patient.id) ? 'Hide meal details' : 'View full meal details'"
                  >
                    <Eye v-if="!isRowExpanded(row.patient.id)" :size="12" />
                    <EyeOff v-else :size="12" />
                    <span>{{ isRowExpanded(row.patient.id) ? 'Hide' : 'Details' }}</span>
                  </button>

                  <!-- Edit Button -->
                  <template v-if="isRowProceeded(row)">
                    <button
                      type="button"
                      disabled
                      class="px-2 py-1 rounded-md text-[11px] font-bold bg-gray-100 text-gray-400 border border-gray-200 cursor-not-allowed select-none shrink-0"
                      title="Meal has already proceeded to kitchen. Locked."
                    >
                      <Lock :size="12" />
                    </button>
                  </template>
                  <template v-else-if="row.assignment">
                    <button
                      type="button"
                      @click="openQuickEdit(row)"
                      class="px-2.5 py-1 rounded-md text-[11px] font-bold transition-all shadow-2xs cursor-pointer shrink-0 whitespace-nowrap"
                      :class="row.audit.hasConflict 
                        ? 'bg-rose-600 text-white hover:bg-rose-700' 
                        : 'bg-white text-gray-700 border border-gray-200 hover:bg-gray-50'"
                      :title="row.audit.hasConflict ? 'Fix safety conflict' : 'Edit meal tray'"
                    >
                      {{ row.audit.hasConflict ? 'Fix' : 'Edit' }}
                    </button>
                  </template>

                  <!-- Proceed Button -->
                  <button
                    v-if="!isRowProceeded(row) && row.assignment && isRowEligibleToProceed(row)"
                    type="button"
                    @click="handleProceed(row)"
                    :disabled="isProceeding || isProceedingAll"
                    class="px-2.5 py-1 rounded-md text-[11px] font-bold transition-all shadow-2xs flex items-center space-x-1 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed shrink-0 whitespace-nowrap bg-emerald-600 text-white hover:bg-emerald-700"
                    title="Proceed to kitchen production"
                  >
                    <span>{{ proceedingRowId === row.assignment.id ? 'Proceeding...' : 'Proceed' }}</span>
                  </button>
                  <button
                    v-else-if="!isRowProceeded(row) && row.assignment"
                    type="button"
                    disabled
                    class="px-2.5 py-1 rounded-md text-[11px] font-bold transition-all shadow-2xs flex items-center space-x-1 disabled:opacity-50 disabled:cursor-not-allowed shrink-0 whitespace-nowrap bg-gray-100 text-gray-400 border border-gray-200"
                    :title="getProceedDisabledReason(row)"
                  >
                    <span>Proceed</span>
                  </button>
                </div>
              </td>
            </tr>

            <!-- 2. EXPANDED FULL MEAL DETAILS VIEW (Shown when Patient Name or Details button is clicked) -->
            <tr v-if="isRowExpanded(row.patient.id)" class="bg-indigo-50/20 border-b-2 border-indigo-200">
              <td colspan="7" class="p-4 sm:p-5">
                <div class="bg-white rounded-xl border border-indigo-150 p-4 shadow-sm space-y-4">
                  <!-- Header Strip inside Expanded View -->
                  <div class="flex flex-col sm:flex-row sm:items-center justify-between pb-3 border-b border-gray-150 gap-2">
                    <div class="flex items-center space-x-2.5">
                      <div class="w-8 h-8 rounded-lg bg-indigo-600 text-white flex items-center justify-center font-bold">
                        <Utensils :size="16" />
                      </div>
                      <div>
                        <div class="flex items-center space-x-2">
                          <h4 class="text-sm font-bold text-gray-900">
                            Full Meal Details: {{ row.patient.name }}
                          </h4>
                          <span class="px-2 py-0.5 rounded text-[10px] font-bold" :class="getRowStatus(row).badgeClass">
                            {{ getRowStatus(row).label }}
                          </span>
                        </div>
                        <p class="text-xs text-gray-500">
                          Ward: <strong class="text-gray-700">{{ row.patient.ward || row.patient.room }}</strong> (Bed {{ row.patient.bed || '—' }}) • Prescribed Diet: <strong class="text-emerald-700">{{ row.prescription?.dietType || 'Regular' }}</strong>
                        </p>
                      </div>
                    </div>

                    <div class="flex items-center space-x-2 shrink-0">
                      <!-- Total Calories Badge -->
                      <div class="px-3 py-1 rounded-lg bg-emerald-50 border border-emerald-200 text-xs">
                        <span class="text-emerald-800 font-medium">Daily Intake:</span>
                        <strong class="text-emerald-950 font-bold ml-1">{{ row.calories }} kcal</strong>
                        <span v-if="row.assignment?.calorieTarget" class="text-emerald-700 text-[11px] ml-1">
                          / {{ row.assignment.calorieTarget.toLocaleString() }} kcal target
                        </span>
                      </div>

                      <!-- Food Cost -->
                      <div class="px-3 py-1 rounded-lg bg-gray-50 border border-gray-200 text-xs font-bold text-gray-800">
                        ₱{{ (row.assignment?.totalCost || 0).toFixed(2) }}
                      </div>

                      <!-- Quick Edit Button inside Expanded Card -->
                      <button
                        v-if="!isRowProceeded(row) && row.assignment"
                        type="button"
                        @click="openQuickEdit(row)"
                        class="px-3 py-1 rounded-lg text-xs font-bold bg-indigo-600 hover:bg-indigo-700 text-white shadow-2xs transition-colors cursor-pointer"
                      >
                        ✏️ Quick Edit
                      </button>

                      <button
                        type="button"
                        @click="toggleRowExpand(row.patient.id)"
                        class="p-1 text-gray-400 hover:text-gray-600 rounded-md hover:bg-gray-100 transition-colors"
                        title="Close details"
                      >
                        <X :size="16" />
                      </button>
                    </div>
                  </div>

                  <!-- 3-Column Meal Cards (Breakfast, Lunch, Dinner) -->
                  <div class="grid grid-cols-1 md:grid-cols-3 gap-3">
                    <!-- Breakfast Card -->
                    <div class="p-3.5 rounded-xl border border-amber-200 bg-amber-50/30 space-y-2">
                      <div class="flex items-center justify-between pb-1.5 border-b border-amber-200/60 text-xs font-bold text-amber-900">
                        <span class="flex items-center">
                          <Sunrise :size="14" class="mr-1 text-amber-600" /> Breakfast
                        </span>
                        <span class="text-[11px] font-semibold text-gray-500">
                          {{ calculateMealSlotCalories(row.assignment?.breakfastCarb, row.assignment?.breakfastProtein, row.assignment?.breakfastSide, row.assignment?.breakfastPortion) }} kcal
                        </span>
                      </div>
                      <div v-if="row.assignment && (row.assignment.breakfastProtein || row.assignment.breakfastCarb)" class="space-y-1.5 text-xs">
                        <div>
                          <span class="text-[10px] uppercase font-bold text-gray-500 block">Main Viand / Protein</span>
                          <span class="font-bold text-gray-900" :class="{ 'text-rose-700 underline': row.audit.conflicts.breakfast }">
                            {{ row.assignment.breakfastProtein || 'None Assigned' }}
                          </span>
                        </div>
                        <div>
                          <span class="text-[10px] uppercase font-bold text-gray-500 block">Carbohydrate</span>
                          <span class="font-medium text-gray-800">{{ row.assignment.breakfastCarb || 'None Assigned' }}</span>
                        </div>
                        <div>
                          <span class="text-[10px] uppercase font-bold text-gray-500 block">Side / Beverage</span>
                          <span class="font-medium text-gray-800">{{ row.assignment.breakfastSide || 'None' }}</span>
                        </div>
                        <div class="pt-1 border-t border-amber-200/50 flex justify-between text-[11px] text-gray-500">
                          <span>Portion: <strong>{{ row.assignment.breakfastPortion || 1.0 }}x</strong></span>
                          <span>Cost: <strong>₱{{ (row.assignment.breakfastCost || 0).toFixed(2) }}</strong></span>
                        </div>
                        <!-- Breakfast Conflict Alert (Allergy AND/OR Dietary Restriction) -->
                        <div v-if="row.audit.conflicts.breakfast" class="p-2 bg-rose-100 border border-rose-300 rounded-lg text-rose-800 text-[11px] font-bold">
                          🚨 Clinical Safety Conflict:
                          <template v-if="row.audit.conflicts.breakfast_details">
                            <div v-for="(ac, i) in row.audit.conflicts.breakfast_details.allergyConflicts" :key="'ba'+i">
                              Allergy: {{ ac.requirement }} — Ingredient found: {{ ac.ingredients.join(', ') }}.
                            </div>
                            <div v-for="(rc, i) in row.audit.conflicts.breakfast_details.restrictionConflicts" :key="'br'+i">
                              Restriction: {{ rc.requirement }} — Ingredient found: {{ rc.ingredients.join(', ') }}.
                            </div>
                          </template>
                          <template v-else>{{ row.audit.conflicts.breakfast }}</template>
                        </div>
                      </div>
                      <div v-else class="text-xs text-amber-700 italic py-3 text-center">
                        — No breakfast items assigned —
                      </div>
                    </div>

                    <!-- Lunch Card -->
                    <div class="p-3.5 rounded-xl border border-orange-200 bg-orange-50/30 space-y-2">
                      <div class="flex items-center justify-between pb-1.5 border-b border-orange-200/60 text-xs font-bold text-orange-900">
                        <span class="flex items-center">
                          <Sun :size="14" class="mr-1 text-orange-600" /> Lunch
                        </span>
                        <span class="text-[11px] font-semibold text-gray-500">
                          {{ calculateMealSlotCalories(row.assignment?.lunchCarb, row.assignment?.lunchProtein, row.assignment?.lunchSide, row.assignment?.lunchPortion) }} kcal
                        </span>
                      </div>
                      <div v-if="row.assignment && (row.assignment.lunchProtein || row.assignment.lunchCarb)" class="space-y-1.5 text-xs">
                        <div>
                          <span class="text-[10px] uppercase font-bold text-gray-500 block">Main Viand / Protein</span>
                          <span class="font-bold text-gray-900" :class="{ 'text-rose-700 underline': row.audit.conflicts.lunch }">
                            {{ row.assignment.lunchProtein || 'None Assigned' }}
                          </span>
                        </div>
                        <div>
                          <span class="text-[10px] uppercase font-bold text-gray-500 block">Carbohydrate</span>
                          <span class="font-medium text-gray-800">{{ row.assignment.lunchCarb || 'None Assigned' }}</span>
                        </div>
                        <div>
                          <span class="text-[10px] uppercase font-bold text-gray-500 block">Side / Beverage</span>
                          <span class="font-medium text-gray-800">{{ row.assignment.lunchSide || 'None' }}</span>
                        </div>
                        <div class="pt-1 border-t border-orange-200/50 flex justify-between text-[11px] text-gray-500">
                          <span>Portion: <strong>{{ row.assignment.lunchPortion || 1.0 }}x</strong></span>
                          <span>Cost: <strong>₱{{ (row.assignment.lunchCost || 0).toFixed(2) }}</strong></span>
                        </div>
                        <!-- Lunch Conflict Alert (Allergy AND/OR Dietary Restriction) -->
                        <div v-if="row.audit.conflicts.lunch" class="p-2 bg-rose-100 border border-rose-300 rounded-lg text-rose-800 text-[11px] font-bold">
                          🚨 Clinical Safety Conflict:
                          <template v-if="row.audit.conflicts.lunch_details">
                            <div v-for="(ac, i) in row.audit.conflicts.lunch_details.allergyConflicts" :key="'la'+i">
                              Allergy: {{ ac.requirement }} — Ingredient found: {{ ac.ingredients.join(', ') }}.
                            </div>
                            <div v-for="(rc, i) in row.audit.conflicts.lunch_details.restrictionConflicts" :key="'lr'+i">
                              Restriction: {{ rc.requirement }} — Ingredient found: {{ rc.ingredients.join(', ') }}.
                            </div>
                          </template>
                          <template v-else>{{ row.audit.conflicts.lunch }}</template>
                        </div>
                      </div>
                      <div v-else class="text-xs text-orange-700 italic py-3 text-center">
                        — No lunch items assigned —
                      </div>
                    </div>

                    <!-- Dinner Card -->
                    <div class="p-3.5 rounded-xl border border-indigo-200 bg-indigo-50/30 space-y-2">
                      <div class="flex items-center justify-between pb-1.5 border-b border-indigo-200/60 text-xs font-bold text-indigo-900">
                        <span class="flex items-center">
                          <Moon :size="14" class="mr-1 text-indigo-600" /> Dinner
                        </span>
                        <span class="text-[11px] font-semibold text-gray-500">
                          {{ calculateMealSlotCalories(row.assignment?.dinnerCarb, row.assignment?.dinnerProtein, row.assignment?.dinnerSide, row.assignment?.dinnerPortion) }} kcal
                        </span>
                      </div>
                      <div v-if="row.assignment && (row.assignment.dinnerProtein || row.assignment.dinnerCarb)" class="space-y-1.5 text-xs">
                        <div>
                          <span class="text-[10px] uppercase font-bold text-gray-500 block">Main Viand / Protein</span>
                          <span class="font-bold text-gray-900" :class="{ 'text-rose-700 underline': row.audit.conflicts.dinner }">
                            {{ row.assignment.dinnerProtein || 'None Assigned' }}
                          </span>
                        </div>
                        <div>
                          <span class="text-[10px] uppercase font-bold text-gray-500 block">Carbohydrate</span>
                          <span class="font-medium text-gray-800">{{ row.assignment.dinnerCarb || 'None Assigned' }}</span>
                        </div>
                        <div>
                          <span class="text-[10px] uppercase font-bold text-gray-500 block">Side / Beverage</span>
                          <span class="font-medium text-gray-800">{{ row.assignment.dinnerSide || 'None' }}</span>
                        </div>
                        <div class="pt-1 border-t border-indigo-200/50 flex justify-between text-[11px] text-gray-500">
                          <span>Portion: <strong>{{ row.assignment.dinnerPortion || 1.0 }}x</strong></span>
                          <span>Cost: <strong>₱{{ (row.assignment.dinnerCost || 0).toFixed(2) }}</strong></span>
                        </div>
                        <!-- Dinner Conflict Alert (Allergy AND/OR Dietary Restriction) -->
                        <div v-if="row.audit.conflicts.dinner" class="p-2 bg-rose-100 border border-rose-300 rounded-lg text-rose-800 text-[11px] font-bold">
                          🚨 Clinical Safety Conflict:
                          <template v-if="row.audit.conflicts.dinner_details">
                            <div v-for="(ac, i) in row.audit.conflicts.dinner_details.allergyConflicts" :key="'da'+i">
                              Allergy: {{ ac.requirement }} — Ingredient found: {{ ac.ingredients.join(', ') }}.
                            </div>
                            <div v-for="(rc, i) in row.audit.conflicts.dinner_details.restrictionConflicts" :key="'dr'+i">
                              Restriction: {{ rc.requirement }} — Ingredient found: {{ rc.ingredients.join(', ') }}.
                            </div>
                          </template>
                          <template v-else>{{ row.audit.conflicts.dinner }}</template>
                        </div>
                      </div>
                      <div v-else class="text-xs text-indigo-700 italic py-3 text-center">
                        — No dinner items assigned —
                      </div>
                    </div>
                  </div>

                  <!-- Two-Column Clinical Metadata: Allergens & Audit/Review History -->
                  <div class="grid grid-cols-1 md:grid-cols-2 gap-3 pt-2">
                    <!-- Col 1: Allergens & Dietary Restrictions -->
                    <div class="p-3.5 bg-gray-50 rounded-xl border border-gray-200 space-y-2">
                      <h5 class="text-xs font-bold text-gray-900 flex items-center">
                        <ShieldAlert :size="14" class="mr-1.5 text-rose-600" /> Allergens & Dietary Restrictions
                      </h5>
                      <div class="text-xs space-y-1.5">
                        <div>
                          <span class="text-gray-500 font-semibold block text-[11px]">Recorded Allergies:</span>
                          <div v-if="row.allergiesList.length > 0" class="flex flex-wrap gap-1 mt-0.5">
                            <span v-for="alg in row.allergiesList" :key="alg" class="px-2 py-0.5 rounded text-[10px] font-bold bg-rose-100 text-rose-800 border border-rose-200">
                              ⚠️ {{ alg }}
                            </span>
                          </div>
                          <span v-else class="text-emerald-700 font-semibold text-[11px]">✓ No Known Allergies</span>
                        </div>
                        <div v-if="row.prescription?.restrictions">
                          <span class="text-gray-500 font-semibold block text-[11px]">Prescription Restrictions:</span>
                          <span class="text-gray-800 font-medium">{{ row.prescription.restrictions }}</span>
                        </div>
                        <div v-if="row.assignment?.feedingInstructions || row.prescription?.feedingInstructions">
                          <span class="text-gray-500 font-semibold block text-[11px]">Feeding Instructions:</span>
                          <span class="text-gray-800 font-medium italic">{{ row.assignment?.feedingInstructions || row.prescription?.feedingInstructions }}</span>
                        </div>
                      </div>
                    </div>

                    <!-- Col 2: Review History & Assignment Audit -->
                    <div class="p-3.5 bg-gray-50 rounded-xl border border-gray-200 space-y-2">
                      <h5 class="text-xs font-bold text-gray-900 flex items-center">
                        <Clock :size="14" class="mr-1.5 text-indigo-600" /> Review History & Assignment Audit
                      </h5>
                      <div class="text-xs space-y-1.5 text-gray-700">
                        <div class="flex justify-between">
                          <span class="text-gray-500">Assignment Type:</span>
                          <span class="font-bold text-gray-900">
                            {{ (row.assignment?.assignmentType === 'individual' || row.assignment?.assignment_type === 'individual') ? '👤 Individual Meal Assignment' : '📦 Bulk Production' }}
                          </span>
                        </div>
                        <div class="flex justify-between">
                          <span class="text-gray-500">Assigned By:</span>
                          <span class="font-bold text-gray-900">{{ row.assignment?.assignedBy || 'Dietitian' }}</span>
                        </div>
                        <div class="flex justify-between">
                          <span class="text-gray-500">Assigned / Updated:</span>
                          <span class="font-medium text-gray-900">{{ formatDateTime(row.assignment?.assignedAt || row.assignment?.updatedAt || row.assignment?.createdAt) }}</span>
                        </div>
                        <div v-if="row.assignment?.calorieTarget" class="flex justify-between">
                          <span class="text-gray-500">Calorie Target:</span>
                          <span class="font-bold text-gray-900">
                            {{ row.assignment.calorieTarget.toLocaleString() }} kcal ({{ row.assignment.targetSource === 'manual' ? 'Manually Adjusted' : 'Auto BMI' }})
                          </span>
                        </div>
                        <div v-if="row.assignment?.targetAdjustmentReason" class="text-[11px] p-2 bg-blue-50 border border-blue-200 rounded-lg text-blue-900">
                          <span class="font-bold block">Adjustment Reason:</span>
                          <span>{{ row.assignment.targetAdjustmentReason }}</span>
                        </div>
                        <div class="flex justify-between pt-1 border-t border-gray-200">
                          <span class="text-gray-500">Kitchen Dispatch:</span>
                          <span class="font-bold" :class="isRowProceeded(row) ? 'text-emerald-700' : 'text-amber-700'">
                            {{ isRowProceeded(row) ? 'Dispatched to Kitchen' : 'Pending Review' }}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </td>
            </tr>
          </template>

          <!-- Empty State -->
          <tr v-if="filteredRows.length === 0">
            <td colspan="7" class="px-4 py-10 text-center text-gray-500">
              <ClipboardCheck :size="28" class="mx-auto text-gray-300 mb-1.5" />
              <p class="text-xs font-semibold text-gray-700">No patient meal records match your filter criteria.</p>
              <p class="text-[11px] text-gray-400 mt-0.5">Try adjusting your search query, ward, or status filter.</p>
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
        @mousedown.self="closeQuickEdit"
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
              v-if="quickEditAllergenConflicts.length > 0"
              class="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-900 font-medium space-y-1 shadow-2xs"
            >
              <div class="flex items-center space-x-2 font-bold text-rose-800">
                <AlertCircle :size="16" class="text-rose-600 shrink-0" />
                <span>⚠️ Clinical Safety Conflict Detected in Selected Dishes</span>
              </div>
              <p class="text-[11px] text-rose-800">
                Patient has recorded:
                <template v-if="editingRow.allergiesList.length > 0">
                  Allergies: <strong class="font-bold">{{ editingRow.allergiesList.join(', ') }}</strong>.
                </template>
                <template v-if="editingRow.restrictionsList?.length > 0">
                  Dietary Restrictions: <strong class="font-bold">{{ editingRow.restrictionsList.join(', ') }}</strong>.
                </template>
              </p>
              <ul class="list-disc pl-5 text-[11px] text-rose-900 font-semibold space-y-0.5">
                <li v-for="(cf, idx) in quickEditAllergenConflicts" :key="idx">
                  <strong>{{ cf.dishName }}</strong> ({{ cf.slot }}) — 
                  <template v-if="cf.type === 'allergy'">🚫 Allergy: <strong>{{ cf.allergen }}</strong> found in {{ cf.ingredientFound }}!</template>
                  <template v-else>⚠️ Restriction: <strong>{{ cf.allergen }}</strong> found in {{ cf.ingredientFound }}!</template>
                </li>
              </ul>
              <p class="text-[10px] text-rose-700 italic">Please select an alternative dish to resolve the conflict before saving.</p>
            </div>
            <div 
              v-else-if="editingRow.allergiesList.length > 0 || (editingRow.restrictionsList && editingRow.restrictionsList.length > 0)"
              class="p-2.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900 flex items-center justify-between shadow-2xs"
            >
              <div class="flex items-center space-x-2">
                <CheckCircle2 :size="16" class="text-emerald-600 shrink-0" />
                <span class="text-xs">
                  <span v-if="editingRow.allergiesList.length > 0">Allergies: <strong class="font-bold text-gray-900">{{ editingRow.allergiesList.join(', ') }}</strong></span>
                  <span v-if="editingRow.allergiesList.length > 0 && editingRow.restrictionsList?.length > 0"> | </span>
                  <span v-if="editingRow.restrictionsList?.length > 0">Restrictions: <strong class="font-bold text-gray-900">{{ editingRow.restrictionsList.join(', ') }}</strong></span>
                </span>
              </div>
              <span class="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-300">
                ✅ Safe Selection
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
import { ref, computed, onMounted, onActivated, watch } from 'vue';
import { useDataStore, getLocalDateStr } from '@/stores/dataStore';
import { useAuthStore } from '@/stores/authStore';
import { useDialog } from '@/composables/useDialog';
import { useToast } from '@/composables/useToast';

const dialog = useDialog();
const toast = useToast();
import api from '@/utils/api';
import {
  evaluateDishConflicts,
  extractPatientAllergies,
  extractPatientRestrictions
} from '@/utils/conflictChecker';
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
  ChevronDown,
  ChevronUp,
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
  CheckCheck,
  Clock,
  Flame,
  Info,
  ExternalLink,
  Lock,
  Sunrise,
  Sun,
  Moon
} from 'lucide-vue-next';

const emit = defineEmits(['go-to-assignment', 'go-to-production']);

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
const filterAssignmentType = ref('all');
const expandedRowIds = ref(new Set());
const activeDetailModalRow = ref(null);

function isRowExpanded(patientId) {
  return expandedRowIds.value.has(patientId);
}

function toggleRowExpand(patientId) {
  if (expandedRowIds.value.has(patientId)) {
    expandedRowIds.value.delete(patientId);
  } else {
    expandedRowIds.value.add(patientId);
  }
}

function expandAllRows() {
  filteredRows.value.forEach(r => expandedRowIds.value.add(r.patient.id));
}

function collapseAllRows() {
  expandedRowIds.value.clear();
}

function openDetailModal(row) {
  activeDetailModalRow.value = row;
}

function closeDetailModal() {
  activeDetailModalRow.value = null;
}

// Concise status mapping: Ready, Needs Review, Proceeded
function getRowStatus(row) {
  if (isRowProceeded(row)) {
    return {
      label: 'Proceeded',
      code: 'proceeded',
      badgeClass: 'bg-slate-100 text-slate-700 border-slate-300 font-bold',
      iconClass: 'text-slate-600',
      type: 'proceeded'
    };
  }
  if (row.audit.hasConflict) {
    return {
      label: 'Needs Review',
      code: 'needs_review',
      badgeClass: 'bg-rose-100 text-rose-800 border-rose-300 font-bold',
      iconClass: 'text-rose-600',
      type: 'needs_review'
    };
  }
  if (!row.prescription) {
    return {
      label: 'Needs Review',
      code: 'needs_review',
      badgeClass: 'bg-gray-100 text-gray-700 border-gray-300 font-bold',
      iconClass: 'text-gray-500',
      type: 'needs_review'
    };
  }
  if (row.audit.isIncomplete || !row.assignment) {
    return {
      label: 'Needs Review',
      code: 'needs_review',
      badgeClass: 'bg-amber-100 text-amber-800 border-amber-300 font-bold',
      iconClass: 'text-amber-600',
      type: 'needs_review'
    };
  }
  if (row.audit.isComplete) {
    return {
      label: 'Ready',
      code: 'ready',
      badgeClass: 'bg-emerald-100 text-emerald-800 border-emerald-300 font-bold',
      iconClass: 'text-emerald-600',
      type: 'ready'
    };
  }
  return {
    label: 'Needs Review',
    code: 'needs_review',
    badgeClass: 'bg-gray-100 text-gray-700 border-gray-300 font-medium',
    iconClass: 'text-gray-500',
    type: 'needs_review'
  };
}

// Clear Warning Indicator helper
function getWarningIndicator(row) {
  if (row.audit.hasConflict) {
    const list = [
      row.audit.conflicts.breakfast,
      row.audit.conflicts.lunch,
      row.audit.conflicts.dinner
    ].filter(Boolean);
    const summary = list.length > 0 ? list.join('; ') : 'Allergen Conflict';
    return {
      type: 'conflict',
      text: `Conflict (${summary})`,
      badgeClass: 'bg-rose-50 text-rose-700 border-rose-200 font-bold',
      icon: 'ShieldAlert',
      iconColor: 'text-rose-600'
    };
  }
  if (!row.prescription) {
    return {
      type: 'no_rx',
      text: 'No Active Rx',
      badgeClass: 'bg-gray-100 text-gray-600 border-gray-200 font-medium',
      icon: 'AlertCircle',
      iconColor: 'text-gray-500'
    };
  }
  if (row.audit.isIncomplete) {
    return {
      type: 'incomplete',
      text: `Incomplete (${row.audit.assignedCount}/3)`,
      badgeClass: 'bg-amber-50 text-amber-700 border-amber-200 font-semibold',
      icon: 'AlertCircle',
      iconColor: 'text-amber-600'
    };
  }
  return {
    type: 'safe',
    text: 'Safe & Clear',
    badgeClass: 'bg-emerald-50 text-emerald-700 border-emerald-200 font-semibold',
    icon: 'CheckCircle2',
    iconColor: 'text-emerald-600'
  };
}

function calculateMealSlotCalories(carbName, proteinName, sideName, portion = 1.0) {
  const items = [carbName, proteinName, sideName].filter(Boolean);
  let cals = 0;
  items.forEach(name => {
    const d = dataStore.dishes.find(dish => dish.name === name);
    if (d && d.calories) {
      cals += Number(d.calories);
    }
  });
  return Math.round(cals * (Number(portion) || 1.0));
}

function formatDateTime(dateStr) {
  if (!dateStr) return '—';
  try {
    const d = new Date(dateStr);
    return d.toLocaleString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  } catch (e) {
    return dateStr;
  }
}


const individualAssignedCount = computed(() => {
  return reviewRows.value.filter(
    row => row.assignment && (row.assignment.assignmentType === 'individual' || row.assignment.assignment_type === 'individual')
  ).length;
});

const bulkAssignedCount = computed(() => {
  return reviewRows.value.filter(
    row => row.assignment && (row.assignment.assignmentType === 'bulk' || row.assignment.assignment_type === 'bulk')
  ).length;
});
const isRefreshing = ref(false);
const isProceeding = ref(false);
const proceedingRowId = ref(null);

function isPersistedAssignmentId(id) {
  if (id === null || id === undefined) return false;
  if (String(id).startsWith('MA')) return false;
  const num = Number(id);
  return Number.isInteger(num) && num > 0;
}

function isRowEligibleToProceed(row) {
  if (!row || !row.prescription || !row.assignment) return false;
  if (!isPersistedAssignmentId(row.assignment.id)) return false;
  const status = (row.assignment.status || '').toLowerCase();
  if (status !== 'pending' && status !== 'draft') return false;
  if (!row.audit.isComplete || row.audit.hasConflict || isRowProceeded(row)) return false;
  return true;
}

function getProceedDisabledReason(row) {
  if (!row?.prescription) return 'Cannot proceed: patient has no active Doctor diet prescription';
  if (row?.audit?.hasConflict) return 'Cannot proceed: fix clinical safety conflict first';
  if (!row?.audit?.isComplete) return 'Cannot proceed: Breakfast, Lunch, and Dinner each require both Carb and Viand';
  if (!isPersistedAssignmentId(row?.assignment?.id)) return 'Cannot proceed: refresh to sync meal assignment record';
  return 'Meal tray is not eligible to proceed';
}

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

// Eligible to Proceed rows for selectedDate (Active Rx, Persisted Pending/Draft, Complete, Not Proceeded, No Conflict)
const eligibleToProceedRows = computed(() => {
  return reviewRows.value.filter(row => isRowEligibleToProceed(row));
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
    isRefreshing.value = false;
  }
}

// Print Handler
function printReviewRoster() {
  window.print();
}

// Handle Proceed action (Locks meal, greys out edit & done buttons)
async function handleProceed(row) {
  if (!isRowEligibleToProceed(row) || isProceeding.value || isProceedingAll.value) return;

  isProceeding.value = true;
  proceedingRowId.value = row.assignment.id;
  const key = `${selectedDate.value}_${row.patient.id}`;

  try {
    // Update assignment status to 'preparing' in backend (re-verifies eligibility, completeness & conflicts)
    await api.patch(`/meal-assignments/${row.assignment.id}/status`, { status: 'preparing' });

    // Update local reactive state only after backend confirms
    row.assignment.status = 'preparing';
    row.assignment.breakfastStatus = 'preparing';
    row.assignment.lunchStatus = 'preparing';
    row.assignment.dinnerStatus = 'preparing';
    proceededKeys.value.add(key);
    saveProceededState();

    toast.success(
      'Production Dispatched Successfully',
      `Meal tray for ${row.patient.name} has been approved and dispatched to kitchen production.`
    );
  } catch (err) {
    console.error('Failed to proceed meal:', err);
    if (err.response?.status === 422 && err.response?.data?.message) {
      await dialog.warning({
        title: 'Unable to Proceed Meal Tray',
        message: err.response.data.message,
        variant: 'danger',
        confirmText: 'OK',
        blocking: true
      });
      await dataStore.fetchMealAssignments(selectedDate.value);
    } else {
      toast.error(
        'Production Dispatch Failed',
        'Unable to dispatch the meal tray to kitchen production. Please try again.'
      );
    }
  } finally {
    isProceeding.value = false;
    proceedingRowId.value = null;
  }
}

// ─────────────────────────────────────────────────────────────────────────
// Clinical Conflict Detection — checks BOTH allergies AND dietary restrictions
// Uses evaluateDishConflicts from conflictChecker.js
// ─────────────────────────────────────────────────────────────────────────
const dishesByName = computed(() => {
  const map = new Map();
  for (const d of (dataStore.dishes || [])) {
    if (d && d.name) map.set(d.name, d);
  }
  return map;
});

function getDishConflictResult(dishName, patientAllergies, patientRestrictions) {
  if (!dishName) return null;
  const dish = dishesByName.value.get(dishName);
  if (!dish) return null;
  const inventory = dataStore.inventory || [];
  const mappings = dataStore.ingredientMappings || [];
  return evaluateDishConflicts(dish, patientAllergies, patientRestrictions, inventory, mappings);
}

// Dish calorie calculator (portion-scaled across Breakfast, Lunch, and Dinner)
function calculateTotalCalories(assignment) {
  if (!assignment) return 0;
  const bCals = calculateMealSlotCalories(assignment.breakfastCarb, assignment.breakfastProtein, assignment.breakfastSide, assignment.breakfastPortion);
  const lCals = calculateMealSlotCalories(assignment.lunchCarb, assignment.lunchProtein, assignment.lunchSide, assignment.lunchPortion);
  const dCals = calculateMealSlotCalories(assignment.dinnerCarb, assignment.dinnerProtein, assignment.dinnerSide, assignment.dinnerPortion);
  return bCals + lCals + dCals;
}

// Review Data Generator
const reviewRows = computed(() => {
  const activePatients = dataStore.patients.filter(p => p.status !== 'Discharged' && p.admissionType !== 'Outpatient');

  return activePatients.map(patient => {
    // Find active prescription
    const prescription = dataStore.prescriptions.find(
      rx => rx.patientId === patient.id && rx.status === 'Active'
    );

    // Find active (non-cancelled) assignment for selectedDate
    const assignment = dataStore.mealAssignments.find(
      m => m.patientId === patient.id && m.date === selectedDate.value && (m.status || '').toLowerCase() !== 'cancelled'
    );

    // Extract BOTH allergies and dietary restrictions using conflictChecker helpers
    const allergiesList = extractPatientAllergies(patient, prescription);
    const restrictionsList = extractPatientRestrictions(patient, prescription);
    const inventory = dataStore.inventory || [];

    // Audit Conflict Checking for BOTH allergies AND dietary restrictions per meal slot
    const conflicts = {
      breakfast: null,
      breakfast_details: null,
      lunch: null,
      lunch_details: null,
      dinner: null,
      dinner_details: null
    };

    if (assignment) {
      // Breakfast slots
      for (const dishName of [assignment.breakfastProtein, assignment.breakfastCarb, assignment.breakfastSide]) {
        const result = getDishConflictResult(dishName, allergiesList, restrictionsList);
        if (result?.hasHardConflict) {
          const labels = [
            ...result.allergyConflicts.map(ac => `Allergy: ${ac.requirement} (${ac.ingredients.join(', ')})`),
            ...result.restrictionConflicts.map(rc => `Restriction: ${rc.requirement} (${rc.ingredients.join(', ')})`)
          ];
          conflicts.breakfast = labels.join(' | ');
          conflicts.breakfast_details = result;
          break;
        }
      }
      // Lunch slots
      for (const dishName of [assignment.lunchProtein, assignment.lunchCarb, assignment.lunchSide]) {
        const result = getDishConflictResult(dishName, allergiesList, restrictionsList);
        if (result?.hasHardConflict) {
          const labels = [
            ...result.allergyConflicts.map(ac => `Allergy: ${ac.requirement} (${ac.ingredients.join(', ')})`),
            ...result.restrictionConflicts.map(rc => `Restriction: ${rc.requirement} (${rc.ingredients.join(', ')})`)
          ];
          conflicts.lunch = labels.join(' | ');
          conflicts.lunch_details = result;
          break;
        }
      }
      // Dinner slots
      for (const dishName of [assignment.dinnerProtein, assignment.dinnerCarb, assignment.dinnerSide]) {
        const result = getDishConflictResult(dishName, allergiesList, restrictionsList);
        if (result?.hasHardConflict) {
          const labels = [
            ...result.allergyConflicts.map(ac => `Allergy: ${ac.requirement} (${ac.ingredients.join(', ')})`),
            ...result.restrictionConflicts.map(rc => `Restriction: ${rc.requirement} (${rc.ingredients.join(', ')})`)
          ];
          conflicts.dinner = labels.join(' | ');
          conflicts.dinner_details = result;
          break;
        }
      }
    }

    const hasConflict = Boolean(conflicts.breakfast || conflicts.lunch || conflicts.dinner);

    const hasBreakfast = Boolean(assignment && assignment.breakfastCarb && assignment.breakfastProtein);
    const hasLunch = Boolean(assignment && assignment.lunchCarb && assignment.lunchProtein);
    const hasDinner = Boolean(assignment && assignment.dinnerCarb && assignment.dinnerProtein);

    const assignedCount = (hasBreakfast ? 1 : 0) + (hasLunch ? 1 : 0) + (hasDinner ? 1 : 0);
    const isComplete = assignedCount === 3;
    const isIncomplete = assignedCount < 3;

    return {
      patient,
      prescription,
      assignment,
      allergiesList,
      restrictionsList,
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
  dataStore.patients.filter(p => p.admissionType !== 'Outpatient').forEach(p => {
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

    if (filterAssignmentType.value === 'individual') {
      const isInd = row.assignment && (row.assignment.assignmentType === 'individual' || row.assignment.assignment_type === 'individual');
      if (!isInd) return false;
    } else if (filterAssignmentType.value === 'bulk') {
      const isBulk = row.assignment && (row.assignment.assignmentType === 'bulk' || row.assignment.assignment_type === 'bulk');
      if (!isBulk) return false;
    }

    const rowSt = getRowStatus(row);
    if (filterStatus.value === 'conflict') {
      return row.audit.hasConflict;
    } else if (filterStatus.value === 'needs_review') {
      return rowSt.code === 'needs_review';
    } else if (filterStatus.value === 'ready') {
      return rowSt.code === 'ready';
    } else if (filterStatus.value === 'proceeded') {
      return rowSt.code === 'proceeded';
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

// Summary KPI Statistics (Simplified: Ready, Needs Review, Proceeded, Conflict Count)
const auditStats = computed(() => {
  const rows = reviewRows.value;
  const total = rows.length;
  let readyCount = 0;
  let needsReviewCount = 0;
  let proceededCount = 0;
  let conflictCount = 0;
  let totalCost = 0;

  rows.forEach(r => {
    if (r.audit.hasConflict) {
      conflictCount++;
    }
    const st = getRowStatus(r);
    if (st.code === 'proceeded') {
      proceededCount++;
    } else if (st.code === 'ready') {
      readyCount++;
    } else {
      needsReviewCount++;
    }

    if (r.assignment?.totalCost) totalCost += Number(r.assignment.totalCost);
  });

  const completePercent = total > 0 ? Math.round((readyCount / total) * 100) : 0;
  const avgCost = total > 0 ? (totalCost / total).toFixed(2) : '0.00';

  return {
    totalPatients: total,
    readyCount,
    needsReviewCount,
    proceededCount,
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
  const allergies = editingRow.value?.allergiesList || [];
  const restrictions = editingRow.value?.restrictionsList || [];
  if (allergies.length === 0 && restrictions.length === 0) return [];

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

  const inventory = dataStore.inventory || [];
  const conflicts = [];
  for (const item of selectedItems) {
    const result = getDishConflictResult(item.name, allergies, restrictions);
    if (result?.hasHardConflict) {
      // Allergy conflicts
      result.allergyConflicts.forEach(ac => {
        conflicts.push({
          slot: item.slot,
          dishName: item.name,
          allergen: ac.requirement,
          ingredientFound: ac.ingredients.join(', '),
          type: 'allergy'
        });
      });
      // Dietary restriction conflicts
      result.restrictionConflicts.forEach(rc => {
        conflicts.push({
          slot: item.slot,
          dishName: item.name,
          allergen: rc.requirement,
          ingredientFound: rc.ingredients.join(', '),
          type: 'restriction'
        });
      });
    }
  }
  return conflicts;
});

function startDoubleAuth() {
  modalError.value = '';

  // Validate BOTH allergies AND dietary restrictions before confirming save
  const selectedItems = [
    editForm.value.breakfastCarb, editForm.value.breakfastProtein, editForm.value.breakfastSide,
    editForm.value.lunchCarb, editForm.value.lunchProtein, editForm.value.lunchSide,
    editForm.value.dinnerCarb, editForm.value.dinnerProtein, editForm.value.dinnerSide
  ].filter(Boolean);

  const allergies = editingRow.value?.allergiesList || [];
  const restrictions = editingRow.value?.restrictionsList || [];
  const pName = editingRow.value?.patient?.name || 'the patient';

  for (const dishName of selectedItems) {
    const result = getDishConflictResult(dishName, allergies, restrictions);
    if (result?.hasHardConflict) {
      const lines = [`Cannot assign "${dishName}" for ${pName}:`];
      result.allergyConflicts.forEach(ac => {
        lines.push(`- Allergy Conflict: ${ac.requirement} — Ingredient found: ${ac.ingredients.join(', ')}.`);
      });
      result.restrictionConflicts.forEach(rc => {
        lines.push(`- Dietary Restriction Conflict: ${rc.requirement} — Ingredient found: ${rc.ingredients.join(', ')}.`);
      });
      lines.push('Please select an alternative dish to resolve the conflict.');
      modalError.value = lines.join('\n');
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
  if (eligibleToProceedCount.value === 0 || isProceedingAll.value || isProceeding.value) return;

  isProceedingAll.value = true;
  const rows = [...eligibleToProceedRows.value];
  const realIds = rows.map(r => Number(r.assignment.id)).filter(id => Number.isInteger(id) && id > 0);

  if (realIds.length === 0) {
    isProceedingAll.value = false;
    closeProceedAllModal();
    toast.warning(
      'No Eligible Meals to Dispatch',
      'Refresh the review roster to sync pending meal assignments before proceeding.'
    );
    return;
  }

  try {
    // 1. Call consolidated proceed endpoint in backend (re-verifies eligibility, completeness & safety conflicts)
    const response = await api.post('/meal-assignments/proceed', {
      date: selectedDate.value,
      assignment_ids: realIds
    });

    const proceededCount = Number(response.data?.proceeded_count ?? 0);
    const proceededIdSet = new Set(
      (Array.isArray(response.data?.proceeded_ids) ? response.data.proceeded_ids : realIds).map(id => Number(id))
    );

    if (proceededCount <= 0) {
      closeProceedAllModal();
      toast.warning(
        'No Meals Dispatched',
        response.data?.message || 'No eligible pending meal trays required dispatching.'
      );
      await dataStore.fetchMealAssignments(selectedDate.value);
      return;
    }

    // 2. Mark ONLY backend-confirmed assignments as preparing (including shift statuses)
    rows.forEach((row) => {
      if (!proceededIdSet.has(Number(row.assignment.id))) return;
      const key = `${selectedDate.value}_${row.patient.id}`;
      row.assignment.status = 'preparing';
      row.assignment.breakfastStatus = 'preparing';
      row.assignment.lunchStatus = 'preparing';
      row.assignment.dinnerStatus = 'preparing';
      proceededKeys.value.add(key);
    });
    saveProceededState();

    toast.success(
      'Production Dispatched Successfully',
      `All ${proceededCount} ready meal tray(s) have been approved and dispatched to kitchen production.`
    );

    closeProceedAllModal();
  } catch (err) {
    console.error('Failed to proceed all meals:', err);
    closeProceedAllModal();
    if (err.response?.status === 422 && err.response?.data?.message) {
      await dialog.warning({
        title: 'Unable to Proceed Meals',
        message: err.response.data.message,
        variant: 'danger',
        confirmText: 'OK',
        blocking: true
      });
      await dataStore.fetchMealAssignments(selectedDate.value);
    } else {
      toast.error(
        'Production Dispatch Failed',
        'Unable to dispatch the production records. Please try again.'
      );
    }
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
    closeQuickEdit();
    toast.success(
      'Meals Updated Successfully',
      "The patient's meal assignment has been successfully updated."
    );
  } catch (err) {
    console.error('Failed to quick edit meal:', err);
    if (err?.isTimeout) {
      modalError.value = 'The request timed out before a confirmation was received. Checking current assignment status — please verify before retrying.';
      dataStore.fetchMealAssignments(selectedDate.value);
    } else {
      modalError.value = err.response?.data?.message || 'Unable to update the meal assignment. Please try again.';
    }
    toast.error(
      'Meal Update Failed',
      'Unable to update the meal assignment. Please try again.'
    );
  }
}

// Meal Options for SearchableSelect — filters out dishes conflicting with BOTH allergies AND restrictions
function getMealOptions(mealType, compKey) {
  const allergies = editingRow.value?.allergiesList || [];
  const restrictions = editingRow.value?.restrictionsList || [];
  const hasRequirements = allergies.length > 0 || restrictions.length > 0;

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

    // Block dishes that conflict with patient allergies OR dietary restrictions
    if (hasRequirements) {
      const result = getDishConflictResult(d.name, allergies, restrictions);
      if (result?.hasHardConflict) return false;
    }

    return true;
  });
}

function calcSingleMealCost(carbName, proteinName, sideName, portion = 1.0) {
  const map = dishesByName.value;
  const c = map.get(carbName)?.cost || 0;
  const p = map.get(proteinName)?.cost || 0;
  const s = map.get(sideName)?.cost || 0;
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

async function loadReviewData() {
  initProceededState();
  const savedToast = sessionStorage.getItem('moph_review_toast');
  if (savedToast) {
    proceedToast.value = savedToast;
    sessionStorage.removeItem('moph_review_toast');
    setTimeout(() => {
      proceedToast.value = '';
    }, 4500);
  }
  const fetches = [];
  if (!dataStore.dishes || dataStore.dishes.length === 0) {
    fetches.push(dataStore.fetchDishes());
  }
  if (!dataStore.patients || dataStore.patients.length === 0) {
    fetches.push(dataStore.fetchPatients());
  }
  if (dataStore.activeMealDate !== selectedDate.value || !dataStore.mealAssignments || dataStore.mealAssignments.length === 0) {
    fetches.push(dataStore.fetchMealAssignments(selectedDate.value));
  }
  if (fetches.length > 0) {
    await Promise.all(fetches);
  }
}

onMounted(async () => {
  await loadReviewData();
});

onActivated(async () => {
  await loadReviewData();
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
