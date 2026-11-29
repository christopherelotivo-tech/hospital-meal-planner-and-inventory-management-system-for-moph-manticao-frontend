<template>
  <div class="space-y-6">
    <!-- Header -->
    <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
      <div class="flex items-center space-x-3.5">
        <div class="w-11 h-11 bg-[#3b8c66] rounded-xl flex items-center justify-center text-white shadow-sm shrink-0">
          <History :size="22" />
        </div>
        <div>
          <h1 class="text-xl font-bold text-gray-900 tracking-tight">Meal Service History</h1>
          <p class="text-xs text-gray-500 mt-0.5">Track meals served by food servers with timestamps and verification</p>
        </div>
      </div>

      <!-- Header Quick Actions -->
      <div class="flex flex-wrap items-center gap-2 print:hidden">
        <button
          @click="refreshData"
          :disabled="isRefreshing"
          class="px-3.5 py-2 rounded-xl border border-gray-200 bg-white hover:bg-gray-50 text-gray-700 text-xs font-semibold flex items-center space-x-2 transition-colors disabled:opacity-50 cursor-pointer"
          title="Refresh Data"
        >
          <RefreshCw :size="14" :class="{ 'animate-spin': isRefreshing }" />
          <span>{{ isRefreshing ? 'Refreshing...' : 'Refresh' }}</span>
        </button>

        <button
          @click="exportCSV"
          :disabled="filteredAssignments.length === 0"
          class="px-3.5 py-2 rounded-xl border border-[#cfe8d7] bg-[#f3faf5] hover:bg-[#e5f4ea] text-[#2c6b4d] text-xs font-semibold flex items-center space-x-2 transition-colors disabled:opacity-50 cursor-pointer"
          title="Export CSV"
        >
          <Download :size="14" />
          <span>Export CSV</span>
        </button>

        <PrintDownloadActions
          print-label="Print"
          download-label="Download PDF"
          print-tooltip="Print Meal Service History Report"
          download-tooltip="Download Meal Service History Report as PDF"
          theme="emerald"
          size="xs"
          :loading="isGeneratingPdf"
          @print="printReport"
          @download="downloadMealHistoryPdf"
        />
      </div>
    </div>

    <!-- Stats Cards (5-column minimalist grid) -->
    <div class="grid grid-cols-2 md:grid-cols-5 gap-4">
      <div class="bg-blue-50/35 rounded-2xl p-4 border border-blue-200/70">
        <span class="inline-flex items-center gap-1.5 text-[11px] font-semibold text-blue-700 uppercase tracking-wider">
          <span class="w-1.5 h-1.5 rounded-full bg-blue-500"></span>Total Records
        </span>
        <p class="text-2xl font-bold text-gray-900 mt-1">{{ allAssignments.length }}</p>
        <p class="text-[11px] text-gray-500 mt-0.5">Assigned patient days</p>
      </div>

      <div class="bg-[#f3faf5]/70 rounded-2xl p-4 border border-[#cfe8d7]">
        <span class="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#2c6b4d] uppercase tracking-wider">
          <span class="w-1.5 h-1.5 rounded-full bg-[#3b8c66]"></span>Today's Census
        </span>
        <p class="text-2xl font-bold text-gray-900 mt-1">{{ todayCount }}</p>
        <p class="text-[11px] text-[#2c6b4d] font-medium mt-0.5">{{ todayServedPercent }}% served</p>
      </div>

      <div class="bg-emerald-50/35 rounded-2xl p-4 border border-emerald-200/70">
        <span class="inline-flex items-center gap-1.5 text-[11px] font-semibold text-emerald-700 uppercase tracking-wider">
          <span class="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>Fully Served
        </span>
        <p class="text-2xl font-bold text-gray-900 mt-1">{{ fullyServedCount }}</p>
        <p class="text-[11px] text-gray-500 mt-0.5">3/3 meals delivered</p>
      </div>

      <div class="bg-amber-50/35 rounded-2xl p-4 border border-amber-200/70">
        <span class="inline-flex items-center gap-1.5 text-[11px] font-semibold text-amber-700 uppercase tracking-wider">
          <span class="w-1.5 h-1.5 rounded-full bg-amber-500"></span>In Progress
        </span>
        <p class="text-2xl font-bold text-gray-900 mt-1">{{ inProgressCount }}</p>
        <p class="text-[11px] text-gray-500 mt-0.5">1 or 2 meals served</p>
      </div>

      <div class="bg-slate-50/70 rounded-2xl p-4 border border-gray-200/90 col-span-2 md:col-span-1">
        <span class="inline-flex items-center gap-1.5 text-[11px] font-semibold text-gray-600 uppercase tracking-wider">
          <span class="w-1.5 h-1.5 rounded-full bg-gray-400"></span>Pending Delivery
        </span>
        <p class="text-2xl font-bold text-gray-900 mt-1">{{ pendingCount }}</p>
        <p class="text-[11px] text-gray-500 mt-0.5">Awaiting meal service</p>
      </div>
    </div>

    <!-- Filters Section -->
    <div class="bg-white rounded-2xl border border-gray-200/90 shadow-xs p-5 print:hidden">
      <div class="flex items-center justify-between mb-3.5">
        <span class="text-sm font-bold text-gray-900">Filter Service Records</span>
        <button
          v-if="hasActiveFilters"
          @click="resetFilters"
          class="text-xs font-semibold text-[#2c6b4d] hover:text-[#3b8c66] flex items-center space-x-1 cursor-pointer"
        >
          <RotateCcw :size="12" />
          <span>Reset Filters</span>
        </button>
      </div>

      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3.5">
        <!-- Search -->
        <div>
          <label class="block text-xs font-medium text-gray-500 mb-1.5">Search</label>
          <div class="relative">
            <div class="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <Search :size="14" class="text-gray-400" />
            </div>
            <input
              v-model="searchQuery"
              type="text"
              placeholder="Patient, ward, dish..."
              class="w-full pl-8 pr-7 py-2 border border-gray-200 rounded-xl focus:border-[#3b8c66] focus:ring-2 focus:ring-[#3b8c66]/15 outline-none text-xs transition-all"
            />
            <button
              v-if="searchQuery"
              @click="searchQuery = ''"
              class="absolute inset-y-0 right-0 pr-2.5 flex items-center text-gray-400 hover:text-gray-600 cursor-pointer"
            >
              <X :size="12" />
            </button>
          </div>
        </div>

        <!-- Date Range -->
        <div class="col-span-1" :class="dateRange === 'custom' ? 'sm:col-span-2' : ''">
          <label class="block text-xs font-medium text-gray-500 mb-1.5">Date Range</label>
          <select
            v-model="dateRange"
            @change="handleDateRangeChange"
            class="w-full px-3 py-2 border border-gray-200 rounded-xl focus:border-[#3b8c66] focus:ring-2 focus:ring-[#3b8c66]/15 outline-none text-xs bg-white cursor-pointer"
          >
            <option value="all">All Dates (All Time)</option>
            <option value="today">Today</option>
            <option value="yesterday">Yesterday</option>
            <option value="week">This Week (Last 7 Days)</option>
            <option value="month">This Month (Last 30 Days)</option>
            <option value="custom">Custom Date Range (From &ndash; To)</option>
          </select>

          <!-- Custom Date Range: From & To -->
          <div v-if="dateRange === 'custom'" class="grid grid-cols-2 gap-2 mt-2">
            <div>
              <span class="block text-[10px] text-gray-500 font-semibold mb-0.5">From:</span>
              <input
                v-model="customStartDate"
                type="date"
                @change="currentPage = 1"
                class="w-full px-2 py-1.5 border border-gray-200 rounded-lg focus:border-[#3b8c66] outline-none text-xs bg-white"
              />
            </div>
            <div>
              <span class="block text-[10px] text-gray-500 font-semibold mb-0.5">To:</span>
              <input
                v-model="customEndDate"
                type="date"
                @change="currentPage = 1"
                class="w-full px-2 py-1.5 border border-gray-200 rounded-lg focus:border-[#3b8c66] outline-none text-xs bg-white"
              />
            </div>
          </div>
        </div>

        <!-- Ward Filter -->
        <div>
          <label class="block text-xs font-medium text-gray-500 mb-1.5">Ward / Location</label>
          <select
            v-model="wardFilter"
            class="w-full px-3 py-2 border border-gray-200 rounded-xl focus:border-[#3b8c66] focus:ring-2 focus:ring-[#3b8c66]/15 outline-none text-xs bg-white cursor-pointer"
          >
            <option value="">All Wards</option>
            <option v-for="w in distinctWards" :key="w" :value="w">{{ w }}</option>
          </select>
        </div>

        <!-- Service Progress -->
        <div>
          <label class="block text-xs font-medium text-gray-500 mb-1.5">Service Progress</label>
          <select
            v-model="progressFilter"
            class="w-full px-3 py-2 border border-gray-200 rounded-xl focus:border-[#3b8c66] focus:ring-2 focus:ring-[#3b8c66]/15 outline-none text-xs bg-white cursor-pointer"
          >
            <option value="">All Progress Statuses</option>
            <option value="3">All Meals Served (3/3)</option>
            <option value="progress">In Progress (1 or 2 Served)</option>
            <option value="0">Pending / Unserved (0/3)</option>
          </select>
        </div>

        <!-- Meal Shift -->
        <div>
          <label class="block text-xs font-medium text-gray-500 mb-1.5">Shift Served</label>
          <select
            v-model="mealTypeFilter"
            class="w-full px-3 py-2 border border-gray-200 rounded-xl focus:border-[#3b8c66] focus:ring-2 focus:ring-[#3b8c66]/15 outline-none text-xs bg-white cursor-pointer"
          >
            <option value="">All Shifts</option>
            <option value="breakfast">Breakfast Served</option>
            <option value="lunch">Lunch Served</option>
            <option value="dinner">Dinner Served</option>
          </select>
        </div>
      </div>
    </div>

    <!-- History Table (Clean Minimalist — No Circle Initials, Dot-Only Statuses) -->
    <div class="bg-white rounded-2xl border border-gray-200/90 shadow-sm overflow-hidden">
      <div class="overflow-x-auto">
        <table class="w-full text-left border-collapse">
          <thead>
            <tr class="bg-gray-50/80 border-b border-gray-200 text-[11px] font-bold text-gray-600 uppercase tracking-wider">
              <th class="px-5 py-3.5">Date</th>
              <th class="px-5 py-3.5">Patient & Location</th>
              <th class="px-4 py-3.5"><span class="inline-flex items-center gap-1.5"><Sunrise :size="13" class="text-amber-500" /> Breakfast</span></th>
              <th class="px-4 py-3.5"><span class="inline-flex items-center gap-1.5"><Sun :size="13" class="text-orange-500" /> Lunch</span></th>
              <th class="px-4 py-3.5"><span class="inline-flex items-center gap-1.5"><Moon :size="13" class="text-indigo-500" /> Dinner</span></th>
              <th class="px-4 py-3.5">Service Progress</th>
              <th class="px-4 py-3.5">Total Cost</th>
              <th class="px-4 py-3.5">Assigned By</th>
              <th class="px-5 py-3.5 text-right print:hidden">Audit</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-gray-100 text-xs">
            <tr
              v-for="item in paginatedAssignments"
              :key="item.id"
              class="hover:bg-gray-50/70 transition-colors cursor-pointer group"
              @click="openDetailsModal(item)"
            >
              <!-- Date -->
              <td class="px-5 py-3.5 whitespace-nowrap align-top">
                <div class="font-semibold text-gray-900">{{ formatDate(item.date) }}</div>
                <div class="text-[11px] text-gray-400 mt-0.5">
                  <span v-if="item.date === todayLocal" class="text-[#2c6b4d] font-semibold">Today</span>
                  <span v-else>{{ getRelativeDays(item.date) }}</span>
                </div>
              </td>

              <!-- Patient (Clean Plain Text — No Circle Avatar Icon) -->
              <td class="px-5 py-3.5 align-top">
                <p class="font-semibold text-gray-900 group-hover:text-[#2c6b4d] transition-colors text-[13px] leading-snug">
                  {{ item.patientName }}
                </p>
                <p class="text-[11px] text-gray-500 mt-0.5 leading-snug">
                  {{ getPatientWardDisplay(item) }}
                </p>
              </td>

              <!-- Breakfast (Minimalist Dot Status) -->
              <td class="px-4 py-3.5 align-top">
                <div v-if="hasMeal(item.breakfast)" class="space-y-0.5">
                  <span class="inline-flex items-center gap-1.5 text-[11px] font-semibold" :class="getStatusTextClass(item.breakfastStatus)">
                    <span class="w-1.5 h-1.5 rounded-full shrink-0" :class="getStatusDotClass(item.breakfastStatus)"></span>
                    <span>{{ getStatusLabel(item.breakfastStatus) }}</span>
                  </span>
                  <p class="text-xs font-medium text-gray-800 leading-snug line-clamp-1 max-w-[140px]" :title="item.breakfast">{{ item.breakfast }}</p>
                  <p class="text-[11px] text-gray-400">&#8369;{{ Number(item.breakfastCost || 0).toFixed(2) }}</p>
                </div>
                <div v-else class="text-xs text-gray-400 italic">
                  None
                </div>
              </td>

              <!-- Lunch (Minimalist Dot Status) -->
              <td class="px-4 py-3.5 align-top">
                <div v-if="hasMeal(item.lunch)" class="space-y-0.5">
                  <span class="inline-flex items-center gap-1.5 text-[11px] font-semibold" :class="getStatusTextClass(item.lunchStatus)">
                    <span class="w-1.5 h-1.5 rounded-full shrink-0" :class="getStatusDotClass(item.lunchStatus)"></span>
                    <span>{{ getStatusLabel(item.lunchStatus) }}</span>
                  </span>
                  <p class="text-xs font-medium text-gray-800 leading-snug line-clamp-1 max-w-[140px]" :title="item.lunch">{{ item.lunch }}</p>
                  <p class="text-[11px] text-gray-400">&#8369;{{ Number(item.lunchCost || 0).toFixed(2) }}</p>
                </div>
                <div v-else class="text-xs text-gray-400 italic">
                  None
                </div>
              </td>

              <!-- Dinner (Minimalist Dot Status) -->
              <td class="px-4 py-3.5 align-top">
                <div v-if="hasMeal(item.dinner)" class="space-y-0.5">
                  <span class="inline-flex items-center gap-1.5 text-[11px] font-semibold" :class="getStatusTextClass(item.dinnerStatus)">
                    <span class="w-1.5 h-1.5 rounded-full shrink-0" :class="getStatusDotClass(item.dinnerStatus)"></span>
                    <span>{{ getStatusLabel(item.dinnerStatus) }}</span>
                  </span>
                  <p class="text-xs font-medium text-gray-800 leading-snug line-clamp-1 max-w-[140px]" :title="item.dinner">{{ item.dinner }}</p>
                  <p class="text-[11px] text-gray-400">&#8369;{{ Number(item.dinnerCost || 0).toFixed(2) }}</p>
                </div>
                <div v-else class="text-xs text-gray-400 italic">
                  None
                </div>
              </td>

              <!-- Progress (Clean Dot + Slim Progress Bar — No Pill Box) -->
              <td class="px-4 py-3.5 whitespace-nowrap align-top">
                <div class="flex flex-col space-y-1.5">
                  <span class="inline-flex items-center gap-1.5 text-xs font-semibold" :class="getProgressTextClass(getServiceProgress(item))">
                    <span class="w-1.5 h-1.5 rounded-full shrink-0" :class="getProgressDotClass(getServiceProgress(item))"></span>
                    <span>{{ getProgressLabel(getServiceProgress(item)) }}</span>
                  </span>
                  <div class="w-24 bg-gray-100 h-1.5 rounded-full overflow-hidden">
                    <div
                      class="h-full rounded-full transition-all"
                      :class="getProgressBarClass(getServiceProgress(item))"
                      :style="{ width: ((getServiceProgress(item) / 3) * 100) + '%' }"
                    ></div>
                  </div>
                </div>
              </td>

              <!-- Total Cost -->
              <td class="px-4 py-3.5 whitespace-nowrap align-top">
                <span class="text-xs font-bold" :class="Number(item.totalCost) > dailyBudgetCap ? 'text-rose-600' : 'text-gray-900'">
                  &#8369;{{ Number(item.totalCost || 0).toFixed(2) }}
                </span>
              </td>

              <!-- Assigned By -->
              <td class="px-4 py-3.5 whitespace-nowrap text-xs text-gray-500 align-top">
                {{ item.assignedBy || 'Dietitian' }}
              </td>

              <!-- Action (Clean Minimalist Button) -->
              <td class="px-5 py-3.5 whitespace-nowrap text-right align-top print:hidden" @click.stop>
                <button
                  @click="openDetailsModal(item)"
                  class="px-3 py-1.5 rounded-lg text-xs font-medium text-gray-600 hover:text-[#2c6b4d] bg-white hover:bg-[#f3faf5] border border-gray-200 hover:border-[#cfe8d7] transition-colors cursor-pointer"
                  title="View Service Details & Audit"
                >
                  Details
                </button>
              </td>
            </tr>

            <!-- Empty State -->
            <tr v-if="filteredAssignments.length === 0">
              <td colspan="9" class="px-6 py-16 text-center">
                <p class="text-gray-700 font-semibold text-sm">No meal service records found</p>
                <p class="text-gray-400 text-xs mt-1">Try clearing or adjusting your search filters above.</p>
                <button
                  v-if="hasActiveFilters"
                  @click="resetFilters"
                  class="mt-4 px-4 py-2 bg-[#3b8c66] hover:bg-[#2f7353] text-white rounded-xl text-xs font-semibold transition-colors cursor-pointer"
                >
                  Reset Filters
                </button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <!-- Footer Stats & Pagination -->
      <div v-if="filteredAssignments.length > 0" class="px-5 py-3.5 bg-gray-50/70 border-t border-gray-100 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs">
        <div class="flex flex-wrap items-center gap-6 text-gray-500">
          <span>Showing <strong class="text-gray-900 font-semibold">{{ paginationStart }} &ndash; {{ paginationEnd }}</strong> of <strong class="text-gray-900 font-semibold">{{ filteredAssignments.length }}</strong> records</span>
          <span>Total Cost: <strong class="text-gray-900 font-semibold">&#8369;{{ totalCostSum.toFixed(2) }}</strong></span>
          <span>Average Cost: <strong class="text-gray-900 font-semibold">&#8369;{{ averageCostVal.toFixed(2) }}</strong></span>
        </div>

        <!-- Pagination Controls -->
        <div class="flex items-center space-x-3 print:hidden">
          <div class="flex items-center space-x-1.5 text-gray-500">
            <span>Per page:</span>
            <select v-model="pageSize" class="px-2 py-1 bg-white border border-gray-200 rounded-lg text-xs outline-none cursor-pointer">
              <option :value="10">10</option>
              <option :value="25">25</option>
              <option :value="50">50</option>
            </select>
          </div>

          <div class="flex items-center space-x-1">
            <button
              @click="currentPage--"
              :disabled="currentPage === 1"
              class="p-1.5 rounded-lg border border-gray-200 bg-white hover:bg-gray-100 disabled:opacity-40 disabled:hover:bg-white text-gray-700 cursor-pointer"
              title="Previous Page"
            >
              <ChevronLeft :size="14" />
            </button>
            <span class="px-2 text-gray-700 font-semibold">{{ currentPage }} / {{ totalPages }}</span>
            <button
              @click="currentPage++"
              :disabled="currentPage === totalPages"
              class="p-1.5 rounded-lg border border-gray-200 bg-white hover:bg-gray-100 disabled:opacity-40 disabled:hover:bg-white text-gray-700 cursor-pointer"
              title="Next Page"
            >
              <ChevronRight :size="14" />
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- Service Audit & Verification Modal (Minimalist Clinical Design) -->
    <transition name="fade">
      <div
        v-if="isModalOpen && selectedItem"
        class="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4 print:hidden"
        @click="closeModal"
      >
        <div
          class="bg-white rounded-2xl shadow-xl w-full max-w-2xl max-h-[90vh] overflow-hidden flex flex-col animate-in fade-in zoom-in-95 duration-150"
          @click.stop
        >
          <!-- Modal Header (Clean White, Patient Name Highlighted, No Letter Icon) -->
          <div class="px-6 py-4 border-b border-gray-200/80 flex items-start justify-between bg-white shrink-0">
            <div class="min-w-0">
              <p class="text-[11px] font-semibold uppercase tracking-wider text-[#3b8c66] leading-none">Meal Service Record</p>
              <h3 class="text-lg font-bold text-gray-900 mt-1 leading-tight">{{ selectedItem.patientName }}</h3>
              <p class="text-xs text-gray-500 mt-0.5">
                {{ getPatientWardDisplay(selectedItem) }} &middot; ID: {{ selectedItem.patientId }}
              </p>
            </div>
            <button
              @click="closeModal"
              class="text-gray-400 hover:text-gray-600 p-1.5 rounded-full hover:bg-gray-100 transition-colors cursor-pointer"
            >
              <X :size="20" />
            </button>
          </div>

          <!-- Modal Body -->
          <div class="p-6 overflow-y-auto space-y-5 text-sm bg-slate-50/50">
            <!-- Service Schedule & Timestamp Verification Banner -->
            <div class="p-4 rounded-xl bg-white border border-gray-200/80 grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
              <div>
                <span class="block text-gray-400 font-semibold uppercase text-[10px]">Service Date</span>
                <span class="font-semibold text-gray-900">{{ formatDate(selectedItem.date) }}</span>
              </div>
              <div>
                <span class="block text-gray-400 font-semibold uppercase text-[10px]">Assigned By</span>
                <span class="font-semibold text-gray-900">{{ selectedItem.assignedBy || 'Dietitian' }}</span>
              </div>
              <div>
                <span class="block text-gray-400 font-semibold uppercase text-[10px]">Created</span>
                <span class="font-semibold text-gray-900">{{ formatDateTime(selectedItem.createdAt) }}</span>
              </div>
              <div>
                <span class="block text-gray-400 font-semibold uppercase text-[10px]">Last Update</span>
                <span class="font-semibold text-gray-900">{{ formatDateTime(selectedItem.updatedAt) }}</span>
              </div>
            </div>

            <!-- Service Progress Status -->
            <div class="p-4 rounded-xl bg-white border border-gray-200/80">
              <div class="flex items-center justify-between mb-2">
                <span class="inline-flex items-center gap-2 text-xs font-semibold" :class="getProgressTextClass(getServiceProgress(selectedItem))">
                  <span class="w-2 h-2 rounded-full" :class="getProgressDotClass(getServiceProgress(selectedItem))"></span>
                  <span>{{ getProgressLabel(getServiceProgress(selectedItem)) }}</span>
                </span>
                <span class="text-xs font-semibold text-gray-600">{{ getServiceProgress(selectedItem) }}/3 Meals Delivered</span>
              </div>
              <div class="w-full bg-gray-100 h-2 rounded-full overflow-hidden">
                <div
                  class="h-full rounded-full transition-all"
                  :class="getProgressBarClass(getServiceProgress(selectedItem))"
                  :style="{ width: ((getServiceProgress(selectedItem) / 3) * 100) + '%' }"
                ></div>
              </div>
            </div>

            <!-- Meal Breakdown -->
            <div class="space-y-3">
              <h4 class="font-bold text-gray-600 text-[11px] uppercase tracking-wider">Meal Time Breakdown</h4>

              <!-- Breakfast Card -->
              <div class="p-4 rounded-xl border border-gray-200/80 bg-white">
                <div class="flex items-center justify-between mb-2.5 pb-2 border-b border-gray-100">
                  <span class="inline-flex items-center gap-2 font-bold text-gray-800 text-xs uppercase tracking-wider">
                    <Sunrise :size="14" class="text-amber-500" /> Breakfast
                  </span>
                  <span class="inline-flex items-center gap-1.5 text-xs font-semibold" :class="getStatusTextClass(selectedItem.breakfastStatus)">
                    <span class="w-1.5 h-1.5 rounded-full" :class="getStatusDotClass(selectedItem.breakfastStatus)"></span>
                    <span>{{ getStatusLabel(selectedItem.breakfastStatus) }}</span>
                  </span>
                </div>
                <div v-if="hasMeal(selectedItem.breakfast)" class="grid grid-cols-2 sm:grid-cols-3 gap-2 text-xs">
                  <div>
                    <span class="text-[10px] text-gray-400 font-semibold uppercase">Carbohydrate</span>
                    <p class="font-medium text-gray-900 mt-0.5">{{ selectedItem.breakfastCarb || 'None' }}</p>
                  </div>
                  <div>
                    <span class="text-[10px] text-gray-400 font-semibold uppercase">Viand</span>
                    <p class="font-medium text-gray-900 mt-0.5">{{ selectedItem.breakfastProtein || 'None' }}</p>
                  </div>
                  <div>
                    <span class="text-[10px] text-gray-400 font-semibold uppercase">Side / Fruit</span>
                    <p class="font-medium text-gray-900 mt-0.5">{{ selectedItem.breakfastSide || 'None' }}</p>
                  </div>
                  <div class="sm:col-span-3 pt-1.5 border-t border-gray-100 flex justify-between text-gray-500">
                    <span>Portion: <strong class="text-gray-800">{{ selectedItem.breakfastPortion || 1.0 }}x</strong></span>
                    <span class="font-semibold text-gray-900">&#8369;{{ Number(selectedItem.breakfastCost || 0).toFixed(2) }}</span>
                  </div>
                </div>
                <p v-else class="text-xs text-gray-400 italic">No breakfast assigned for this schedule.</p>
              </div>

              <!-- Lunch Card -->
              <div class="p-4 rounded-xl border border-gray-200/80 bg-white">
                <div class="flex items-center justify-between mb-2.5 pb-2 border-b border-gray-100">
                  <span class="inline-flex items-center gap-2 font-bold text-gray-800 text-xs uppercase tracking-wider">
                    <Sun :size="14" class="text-orange-500" /> Lunch
                  </span>
                  <span class="inline-flex items-center gap-1.5 text-xs font-semibold" :class="getStatusTextClass(selectedItem.lunchStatus)">
                    <span class="w-1.5 h-1.5 rounded-full" :class="getStatusDotClass(selectedItem.lunchStatus)"></span>
                    <span>{{ getStatusLabel(selectedItem.lunchStatus) }}</span>
                  </span>
                </div>
                <div v-if="hasMeal(selectedItem.lunch)" class="grid grid-cols-2 sm:grid-cols-3 gap-2 text-xs">
                  <div>
                    <span class="text-[10px] text-gray-400 font-semibold uppercase">Carbohydrate</span>
                    <p class="font-medium text-gray-900 mt-0.5">{{ selectedItem.lunchCarb || 'None' }}</p>
                  </div>
                  <div>
                    <span class="text-[10px] text-gray-400 font-semibold uppercase">Viand</span>
                    <p class="font-medium text-gray-900 mt-0.5">{{ selectedItem.lunchProtein || 'None' }}</p>
                  </div>
                  <div>
                    <span class="text-[10px] text-gray-400 font-semibold uppercase">Side / Fruit</span>
                    <p class="font-medium text-gray-900 mt-0.5">{{ selectedItem.lunchSide || 'None' }}</p>
                  </div>
                  <div class="sm:col-span-3 pt-1.5 border-t border-gray-100 flex justify-between text-gray-500">
                    <span>Portion: <strong class="text-gray-800">{{ selectedItem.lunchPortion || 1.0 }}x</strong></span>
                    <span class="font-semibold text-gray-900">&#8369;{{ Number(selectedItem.lunchCost || 0).toFixed(2) }}</span>
                  </div>
                </div>
                <p v-else class="text-xs text-gray-400 italic">No lunch assigned for this schedule.</p>
              </div>

              <!-- Dinner Card -->
              <div class="p-4 rounded-xl border border-gray-200/80 bg-white">
                <div class="flex items-center justify-between mb-2.5 pb-2 border-b border-gray-100">
                  <span class="inline-flex items-center gap-2 font-bold text-gray-800 text-xs uppercase tracking-wider">
                    <Moon :size="14" class="text-indigo-500" /> Dinner
                  </span>
                  <span class="inline-flex items-center gap-1.5 text-xs font-semibold" :class="getStatusTextClass(selectedItem.dinnerStatus)">
                    <span class="w-1.5 h-1.5 rounded-full" :class="getStatusDotClass(selectedItem.dinnerStatus)"></span>
                    <span>{{ getStatusLabel(selectedItem.dinnerStatus) }}</span>
                  </span>
                </div>
                <div v-if="hasMeal(selectedItem.dinner)" class="grid grid-cols-2 sm:grid-cols-3 gap-2 text-xs">
                  <div>
                    <span class="text-[10px] text-gray-400 font-semibold uppercase">Carbohydrate</span>
                    <p class="font-medium text-gray-900 mt-0.5">{{ selectedItem.dinnerCarb || 'None' }}</p>
                  </div>
                  <div>
                    <span class="text-[10px] text-gray-400 font-semibold uppercase">Viand</span>
                    <p class="font-medium text-gray-900 mt-0.5">{{ selectedItem.dinnerProtein || 'None' }}</p>
                  </div>
                  <div>
                    <span class="text-[10px] text-gray-400 font-semibold uppercase">Side / Fruit</span>
                    <p class="font-medium text-gray-900 mt-0.5">{{ selectedItem.dinnerSide || 'None' }}</p>
                  </div>
                  <div class="sm:col-span-3 pt-1.5 border-t border-gray-100 flex justify-between text-gray-500">
                    <span>Portion: <strong class="text-gray-800">{{ selectedItem.dinnerPortion || 1.0 }}x</strong></span>
                    <span class="font-semibold text-gray-900">&#8369;{{ Number(selectedItem.dinnerCost || 0).toFixed(2) }}</span>
                  </div>
                </div>
                <p v-else class="text-xs text-gray-400 italic">No dinner assigned for this schedule.</p>
              </div>
            </div>

            <!-- Feeding Instructions & Notes -->
            <div v-if="selectedItem.feedingInstructions" class="p-4 rounded-xl bg-white border border-gray-200/80">
              <span class="block text-[10px] font-semibold text-gray-400 uppercase tracking-wider mb-1">Feeding Instructions</span>
              <p class="text-xs text-gray-700 leading-relaxed">{{ selectedItem.feedingInstructions }}</p>
            </div>

            <!-- Total Cost Summary -->
            <div class="flex items-center justify-between p-4 bg-[#f3faf5] rounded-xl border border-[#cfe8d7]">
              <span class="font-semibold text-[#2c6b4d] text-xs uppercase tracking-wider">Total Patient-Day Meal Cost</span>
              <span class="text-base font-bold text-gray-900">&#8369;{{ Number(selectedItem.totalCost || 0).toFixed(2) }}</span>
            </div>
          </div>

          <!-- Modal Footer -->
          <div class="px-6 py-3.5 border-t border-gray-200/80 bg-white flex justify-end">
            <button
              @click="closeModal"
              class="px-5 py-2 bg-[#3b8c66] hover:bg-[#2f7353] text-white rounded-xl text-xs font-semibold shadow-xs transition-colors cursor-pointer"
            >
              Close
            </button>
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
import { ref, computed, onMounted } from 'vue';
import { useDataStore, getLocalDateStr } from '@/stores/dataStore';
import { useAuthStore } from '@/stores/authStore';
import hospitalSealUrl from '@/assets/hospital-seal.png';
import PrintDownloadActions from '@/components/common/PrintDownloadActions.vue';
import ToastNotification from '@/components/common/ToastNotification.vue';
import { exportMealServiceHistoryPdf } from '@/utils/pdfDocuments';
import {
  Search,
  History,
  Utensils,
  Sunrise,
  Sun,
  Moon,
  TrendingUp,
  CheckCircle2,
  AlertCircle,
  Clock,
  XCircle,
  Filter,
  RefreshCw,
  Download,
  Printer,
  Eye,
  ChevronLeft,
  ChevronRight,
  RotateCcw,
  X
} from 'lucide-vue-next';

const dataStore = useDataStore();
const authStore = useAuthStore();

const dailyBudgetCap = computed(() => {
  const raw = Number(dataStore.settings?.daily_budget_limit);
  return Number.isFinite(raw) && raw >= 0 ? raw : 150;
});

const isRefreshing = ref(false);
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
const searchQuery = ref('');
const dateRange = ref('all');
const customStartDate = ref('');
const customEndDate = ref('');
const wardFilter = ref('');
const progressFilter = ref('');
const mealTypeFilter = ref('');

// Pagination
const currentPage = ref(1);
const pageSize = ref(10);

// Modal state
const isModalOpen = ref(false);
const selectedItem = ref(null);

const todayLocal = getLocalDateStr();

onMounted(async () => {
  await Promise.all([
    dataStore.fetchAllMealAssignments(),
    dataStore.fetchPatients()
  ]);
});

async function refreshData() {
  isRefreshing.value = true;
  try {
    await Promise.all([
      dataStore.fetchAllMealAssignments(),
      dataStore.fetchPatients()
    ]);
  } finally {
    isRefreshing.value = false;
  }
}

// Extract distinct hospital wards
const distinctWards = computed(() => {
  const wards = new Set();
  (dataStore.patients || []).forEach(p => {
    if (p.ward) wards.add(p.ward);
  });
  (dataStore.allMealAssignments || []).forEach(a => {
    if (a.ward) wards.add(a.ward);
  });
  return Array.from(wards).sort();
});

// Check if any filter is active
const hasActiveFilters = computed(() => {
  return searchQuery.value !== '' ||
    dateRange.value !== 'all' ||
    customStartDate.value !== '' ||
    customEndDate.value !== '' ||
    wardFilter.value !== '' ||
    progressFilter.value !== '' ||
    mealTypeFilter.value !== '';
});

function handleDateRangeChange() {
  currentPage.value = 1;
  if (dateRange.value === 'custom') {
    if (!customStartDate.value) {
      const d = new Date();
      d.setDate(d.getDate() - 7);
      customStartDate.value = getLocalDateStr(d);
    }
    if (!customEndDate.value) {
      customEndDate.value = todayLocal;
    }
  }
}

function resetFilters() {
  searchQuery.value = '';
  dateRange.value = 'all';
  customStartDate.value = '';
  customEndDate.value = '';
  wardFilter.value = '';
  progressFilter.value = '';
  mealTypeFilter.value = '';
  currentPage.value = 1;
}

function hasMeal(str) {
  return Boolean(str && str.trim() && str !== 'None Assigned');
}

function getPatientWardDisplay(item) {
  if (item.ward) {
    return item.room ? `${item.ward} • Room ${item.room}` : item.ward;
  }
  const p = (dataStore.patients || []).find(pt => pt.id === item.patientId);
  if (p && p.ward) {
    return p.room_number ? `${p.ward} • Room ${p.room_number}` : p.ward;
  }
  return 'Ward Not Assigned';
}

// Calculate service progress (number of served meals: 0 to 3)
function getServiceProgress(item) {
  let count = 0;
  if (item.breakfastStatus === 'served') count++;
  if (item.lunchStatus === 'served') count++;
  if (item.dinnerStatus === 'served') count++;
  return count;
}

function getProgressBadgeClass(count) {
  if (count === 3) return 'bg-emerald-100 text-emerald-800 border border-emerald-200';
  if (count === 2) return 'bg-blue-100 text-blue-800 border border-blue-200';
  if (count === 1) return 'bg-amber-100 text-amber-800 border border-amber-200';
  return 'bg-gray-100 text-gray-600 border border-gray-200';
}

function getProgressModalBg(count) {
  if (count === 3) return 'bg-emerald-50 border-emerald-200 text-emerald-900';
  if (count === 2) return 'bg-blue-50 border-blue-200 text-blue-900';
  if (count === 1) return 'bg-amber-50 border-amber-200 text-amber-900';
  return 'bg-gray-50 border-gray-200 text-gray-700';
}

function getProgressBarClass(count) {
  if (count === 3) return 'bg-[#3b8c66]';
  if (count === 2) return 'bg-blue-500';
  if (count === 1) return 'bg-amber-500';
  return 'bg-gray-300';
}

function getProgressDotClass(count) {
  if (count === 3) return 'bg-[#3b8c66]';
  if (count === 2) return 'bg-blue-500';
  if (count === 1) return 'bg-amber-500';
  return 'bg-gray-300';
}

function getProgressTextClass(count) {
  if (count === 3) return 'text-[#2c6b4d]';
  if (count === 2) return 'text-blue-700';
  if (count === 1) return 'text-amber-700';
  return 'text-gray-500';
}

function getStatusDotClass(status) {
  if (status === 'served') return 'bg-[#3b8c66]';
  if (status === 'ready') return 'bg-blue-500';
  if (status === 'preparing') return 'bg-amber-500';
  if (status === 'cancelled') return 'bg-rose-500';
  return 'bg-gray-300';
}

function getStatusTextClass(status) {
  if (status === 'served') return 'text-[#2c6b4d]';
  if (status === 'ready') return 'text-blue-700';
  if (status === 'preparing') return 'text-amber-700';
  if (status === 'cancelled') return 'text-rose-600';
  return 'text-gray-500';
}

function getProgressLabel(count) {
  if (count === 3) return 'All Meals Served (3/3)';
  if (count === 2) return '2 of 3 Served';
  if (count === 1) return '1 of 3 Served';
  return 'Pending Service (0/3)';
}

function getProgressIcon(count) {
  if (count === 3) return CheckCircle2;
  if (count > 0) return Clock;
  return AlertCircle;
}

function getStatusLabel(status) {
  if (status === 'served') return 'Served';
  if (status === 'ready') return 'Ready';
  if (status === 'preparing') return 'Preparing';
  if (status === 'cancelled') return 'Cancelled';
  return 'Pending';
}

function getStatusBadgeClass(status) {
  if (status === 'served') return 'bg-emerald-100 text-emerald-800 border border-emerald-200';
  if (status === 'ready') return 'bg-blue-100 text-blue-800 border border-blue-200';
  if (status === 'preparing') return 'bg-amber-100 text-amber-800 border border-amber-200';
  if (status === 'cancelled') return 'bg-red-100 text-red-800 border border-red-200';
  return 'bg-gray-100 text-gray-600 border border-gray-200';
}

function getStatusIcon(status) {
  if (status === 'served') return CheckCircle2;
  if (status === 'ready') return Clock;
  if (status === 'preparing') return Clock;
  if (status === 'cancelled') return XCircle;
  return Clock;
}

// All assignments in memory
const allAssignments = computed(() => {
  return dataStore.allMealAssignments || [];
});

// Overall Stats Cards
const todayAssignments = computed(() => {
  return allAssignments.value.filter(a => (a.date || '').startsWith(todayLocal));
});
const todayCount = computed(() => todayAssignments.value.length);

const todayServedPercent = computed(() => {
  if (todayCount.value === 0) return 0;
  const fullyServedToday = todayAssignments.value.filter(a => getServiceProgress(a) === 3).length;
  return Math.round((fullyServedToday / todayCount.value) * 100);
});

const fullyServedCount = computed(() => {
  return allAssignments.value.filter(a => getServiceProgress(a) === 3).length;
});

const inProgressCount = computed(() => {
  return allAssignments.value.filter(a => {
    const c = getServiceProgress(a);
    return c === 1 || c === 2;
  }).length;
});

const pendingCount = computed(() => {
  return allAssignments.value.filter(a => getServiceProgress(a) === 0).length;
});

// Filtered assignments
const filteredAssignments = computed(() => {
  let items = [...allAssignments.value];

  // Date range filter
  if (dateRange.value === 'today') {
    items = items.filter(a => (a.date || '').startsWith(todayLocal));
  } else if (dateRange.value === 'yesterday') {
    const yDate = new Date();
    yDate.setDate(yDate.getDate() - 1);
    const yesterdayStr = getLocalDateStr(yDate);
    items = items.filter(a => (a.date || '').startsWith(yesterdayStr));
  } else if (dateRange.value === 'week') {
    const weekAgo = new Date();
    weekAgo.setDate(weekAgo.getDate() - 7);
    const weekAgoStr = getLocalDateStr(weekAgo);
    items = items.filter(a => (a.date || '') >= weekAgoStr && (a.date || '') <= todayLocal);
  } else if (dateRange.value === 'month') {
    const monthAgo = new Date();
    monthAgo.setDate(monthAgo.getDate() - 30);
    const monthAgoStr = getLocalDateStr(monthAgo);
    items = items.filter(a => (a.date || '') >= monthAgoStr && (a.date || '') <= todayLocal);
  } else if (dateRange.value === 'custom') {
    if (customStartDate.value) {
      items = items.filter(a => (a.date || '') >= customStartDate.value);
    }
    if (customEndDate.value) {
      items = items.filter(a => (a.date || '') <= customEndDate.value);
    }
  }

  // Ward filter
  if (wardFilter.value) {
    items = items.filter(a => {
      const ward = a.ward || getPatientWardDisplay(a);
      return ward.toLowerCase().includes(wardFilter.value.toLowerCase());
    });
  }

  // Search filter
  if (searchQuery.value) {
    const q = searchQuery.value.toLowerCase().trim();
    items = items.filter(a => {
      const name = (a.patientName || '').toLowerCase();
      const b = (a.breakfast || '').toLowerCase();
      const l = (a.lunch || '').toLowerCase();
      const d = (a.dinner || '').toLowerCase();
      const loc = getPatientWardDisplay(a).toLowerCase();
      const by = (a.assignedBy || '').toLowerCase();
      return name.includes(q) || b.includes(q) || l.includes(q) || d.includes(q) || loc.includes(q) || by.includes(q);
    });
  }

  // Progress filter
  if (progressFilter.value === '3') {
    items = items.filter(a => getServiceProgress(a) === 3);
  } else if (progressFilter.value === 'progress') {
    items = items.filter(a => {
      const c = getServiceProgress(a);
      return c === 1 || c === 2;
    });
  } else if (progressFilter.value === '0') {
    items = items.filter(a => getServiceProgress(a) === 0);
  }

  // Shift served filter
  if (mealTypeFilter.value === 'breakfast') {
    items = items.filter(a => a.breakfastStatus === 'served');
  } else if (mealTypeFilter.value === 'lunch') {
    items = items.filter(a => a.lunchStatus === 'served');
  } else if (mealTypeFilter.value === 'dinner') {
    items = items.filter(a => a.dinnerStatus === 'served');
  }

  // Sort descending by date
  return items.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
});

// Summary stats of filtered data
const totalCostSum = computed(() => {
  return filteredAssignments.value.reduce((sum, a) => sum + (Number(a.totalCost) || 0), 0);
});

const averageCostVal = computed(() => {
  if (filteredAssignments.value.length === 0) return 0;
  return totalCostSum.value / filteredAssignments.value.length;
});

// Pagination calculations
const totalPages = computed(() => {
  return Math.max(1, Math.ceil(filteredAssignments.value.length / pageSize.value));
});

const paginatedAssignments = computed(() => {
  const start = (currentPage.value - 1) * pageSize.value;
  return filteredAssignments.value.slice(start, start + pageSize.value);
});

const paginationStart = computed(() => {
  if (filteredAssignments.value.length === 0) return 0;
  return (currentPage.value - 1) * pageSize.value + 1;
});

const paginationEnd = computed(() => {
  return Math.min(currentPage.value * pageSize.value, filteredAssignments.value.length);
});

// Details Modal
function openDetailsModal(item) {
  selectedItem.value = item;
  isModalOpen.value = true;
}

function closeModal() {
  isModalOpen.value = false;
  selectedItem.value = null;
}

// Date helpers
function formatDate(dateString) {
  if (!dateString) return '—';
  try {
    const str = String(dateString).includes(' ') && !String(dateString).includes('T') ? String(dateString).replace(' ', 'T') : dateString;
    const d = new Date(str);
    if (isNaN(d.getTime())) return dateString;
    return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  } catch {
    return dateString;
  }
}

function formatDateTime(isoString) {
  if (!isoString) return 'Not recorded';
  try {
    const d = new Date(isoString);
    return d.toLocaleString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  } catch {
    return 'Invalid date';
  }
}

function getRelativeDays(dateString) {
  if (!dateString) return '';
  const clean = dateString.split('T')[0];
  const today = new Date(todayLocal);
  const target = new Date(clean);
  const diffTime = today - target;
  const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));
  if (diffDays === 1) return 'Yesterday';
  if (diffDays > 1) return `${diffDays} days ago`;
  if (diffDays < 0) return `In ${Math.abs(diffDays)} days`;
  return '';
}

// Export CSV
function exportCSV() {
  if (filteredAssignments.value.length === 0) return;

  const headers = [
    'Date',
    'Patient ID',
    'Patient Name',
    'Ward / Location',
    'Breakfast Dishes',
    'Breakfast Status',
    'Breakfast Cost',
    'Lunch Dishes',
    'Lunch Status',
    'Lunch Cost',
    'Dinner Dishes',
    'Dinner Status',
    'Dinner Cost',
    'Meals Served (Count)',
    'Total Day Cost',
    'Assigned By'
  ];

  const rows = filteredAssignments.value.map(a => [
    a.date || '',
    a.patientId || '',
    `"${(a.patientName || '').replace(/"/g, '""')}"`,
    `"${getPatientWardDisplay(a).replace(/"/g, '""')}"`,
    `"${(a.breakfast || '').replace(/"/g, '""')}"`,
    a.breakfastStatus || 'pending',
    Number(a.breakfastCost || 0).toFixed(2),
    `"${(a.lunch || '').replace(/"/g, '""')}"`,
    a.lunchStatus || 'pending',
    Number(a.lunchCost || 0).toFixed(2),
    `"${(a.dinner || '').replace(/"/g, '""')}"`,
    a.dinnerStatus || 'pending',
    Number(a.dinnerCost || 0).toFixed(2),
    `${getServiceProgress(a)}/3`,
    Number(a.totalCost || 0).toFixed(2),
    `"${(a.assignedBy || 'Dietitian').replace(/"/g, '""')}"`
  ]);

  const csvContent = '\uFEFF' + [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.setAttribute('href', url);
  link.setAttribute('download', `Meal_Service_History_${todayLocal}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

// ---------------------------------------------------------------------------
// Printable Meal Service History & Delivery Audit Report
// Renders an isolated, A4 landscape official MOPH-Manticao document so all
// 8 columns and every filtered record print cleanly with zero truncation.
// ---------------------------------------------------------------------------
function escapeHtml(value) {
  return String(value ?? '').replace(/[&<>"']/g, (c) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[c]));
}

function formatCurrency(val) {
  return Number(val || 0).toLocaleString('en-PH', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

function getPrintStatusClass(status) {
  if (status === 'served') return 'badge-served';
  if (status === 'ready') return 'badge-ready';
  if (status === 'preparing') return 'badge-preparing';
  if (status === 'cancelled') return 'badge-cancelled';
  return 'badge-pending';
}

function getPrintProgressClass(count) {
  if (count === 3) return 'badge-served';
  if (count === 2) return 'badge-ready';
  if (count === 1) return 'badge-preparing';
  return 'badge-pending';
}

function getActiveFilterSummary() {
  const parts = [];
  const rangeMap = {
    all: 'All Dates (All Time)',
    today: `Today (${todayLocal})`,
    yesterday: 'Yesterday',
    week: 'This Week (Last 7 Days)',
    month: 'This Month (Last 30 Days)',
    custom: `Custom (${customStartDate.value || 'Start'} to ${customEndDate.value || 'End'})`
  };
  parts.push(rangeMap[dateRange.value] || 'All Dates');
  if (wardFilter.value) parts.push(`Ward: ${wardFilter.value}`);
  if (progressFilter.value === '3') parts.push('Progress: Fully Served (3/3)');
  else if (progressFilter.value === 'progress') parts.push('Progress: In Progress (1–2/3)');
  else if (progressFilter.value === '0') parts.push('Progress: Pending (0/3)');
  if (mealTypeFilter.value) {
    parts.push(`Shift Served: ${mealTypeFilter.value.charAt(0).toUpperCase() + mealTypeFilter.value.slice(1)}`);
  }
  if (searchQuery.value.trim()) parts.push(`Search: "${searchQuery.value.trim()}"`);
  return parts.join(' • ');
}

function renderShiftCell(dishes, status, cost, portion) {
  if (!hasMeal(dishes)) {
    return `<div class="muted italic">— None Assigned —</div>`;
  }
  const portionNum = Number(portion || 1);
  const portionTag = portionNum !== 1 ? ` <span class="portion">(${portionNum}x)</span>` : '';
  return `
    <div class="shift-top">
      <span class="badge ${getPrintStatusClass(status)}">${escapeHtml(getStatusLabel(status))}</span>
      <span class="shift-cost">&#8369;${formatCurrency(cost)}</span>
    </div>
    <div class="dish-text">${escapeHtml(dishes)}${portionTag}</div>`;
}

function buildMealHistoryHtml() {
  const now = new Date();
  const pad = (n) => String(n).padStart(2, '0');
  const referenceNo = `MSH-${now.getFullYear()}${pad(now.getMonth() + 1)}${pad(now.getDate())}-${pad(now.getHours())}${pad(now.getMinutes())}`;
  const generatedDate = now.toLocaleDateString('en-PH', { year: 'numeric', month: 'long', day: 'numeric' });
  const generatedTime = now.toLocaleTimeString('en-PH', { hour: '2-digit', minute: '2-digit' });
  const preparedBy = authStore.currentUser?.name || 'Nutritionist-Dietitian II';
  const sealSrc = new URL(hospitalSealUrl, window.location.href).href;
  const budgetCap = dailyBudgetCap.value;

  const records = filteredAssignments.value;
  const totalRecs = records.length;
  const allTotal = allAssignments.value.length;
  const servedFull = records.filter((a) => getServiceProgress(a) === 3).length;
  const inProg = records.filter((a) => { const c = getServiceProgress(a); return c === 1 || c === 2; }).length;
  const pend = records.filter((a) => getServiceProgress(a) === 0).length;
  const totalShiftsServed = records.reduce((sum, a) => sum + getServiceProgress(a), 0);
  const totalPossibleShifts = totalRecs * 3;
  const costTotal = totalCostSum.value;
  const avgCost = averageCostVal.value;
  const filterSummary = getActiveFilterSummary();

  const rowsHtml = records.length === 0
    ? `<tr><td colspan="8" class="empty">No meal service records match the selected filters.</td></tr>`
    : records.map((item, idx) => {
        const prog = getServiceProgress(item);
        const pct = Math.round((prog / 3) * 100);
        const barColor = prog === 3 ? '#00a67e' : prog === 2 ? '#3b82f6' : prog === 1 ? '#f59e0b' : '#cbd5e1';
        const overBudget = Number(item.totalCost || 0) > budgetCap;
        return `
          <tr>
            <td class="num muted">${idx + 1}</td>
            <td class="nowrap">
              <div class="strong">${escapeHtml(formatDate(item.date))}</div>
              <div class="muted small">${escapeHtml(item.date === todayLocal ? 'Today' : (getRelativeDays(item.date) || ''))}</div>
            </td>
            <td>
              <div class="strong">${escapeHtml(item.patientName || 'Unknown Patient')}</div>
              <div class="muted small">${escapeHtml(getPatientWardDisplay(item))}</div>
            </td>
            <td>${renderShiftCell(item.breakfast, item.breakfastStatus, item.breakfastCost, item.breakfastPortion)}</td>
            <td>${renderShiftCell(item.lunch, item.lunchStatus, item.lunchCost, item.lunchPortion)}</td>
            <td>${renderShiftCell(item.dinner, item.dinnerStatus, item.dinnerCost, item.dinnerPortion)}</td>
            <td class="num">
              <span class="badge ${getPrintProgressClass(prog)}">${prog}/3 Served</span>
              <div class="mini-bar"><span style="width:${pct}%;background:${barColor}"></span></div>
            </td>
            <td class="right nowrap">
              <div class="strong ${overBudget ? 'cost-over' : 'cost-ok'}">&#8369;${formatCurrency(item.totalCost)}</div>
              <div class="muted small">${escapeHtml(item.assignedBy || 'Dietitian')}</div>
            </td>
          </tr>`;
      }).join('');

  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<title>Meal Service History Report - ${referenceNo}</title>
<style>
  @page {
    size: A4 landscape;
    margin: 12mm 11mm 14mm 11mm;
    @bottom-left { content: "MOPH–Manticao • Meal Service History & Delivery Audit Report • ${referenceNo}"; font-family: Arial, sans-serif; font-size: 7.5pt; color: #64748b; }
    @bottom-right { content: "Page " counter(page) " of " counter(pages); font-family: Arial, sans-serif; font-size: 7.5pt; color: #64748b; }
  }
  * { box-sizing: border-box; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
  html, body { margin: 0; padding: 0; }
  body { font-family: "Segoe UI", Arial, Helvetica, sans-serif; color: #1e293b; font-size: 8.6pt; line-height: 1.4; background: #fff; }

  /* Letterhead */
  .letterhead { display: table; width: 100%; padding-bottom: 8px; }
  .letterhead > div { display: table-cell; vertical-align: middle; }
  .lh-seal { width: 72px; }
  .lh-seal img { width: 66px; height: 66px; object-fit: contain; display: block; }
  .lh-text { text-align: center; }
  .lh-text .r1 { font-size: 8.5pt; color: #334155; letter-spacing: .3px; }
  .lh-text .r2 { font-size: 9pt; font-weight: 700; text-transform: uppercase; color: #334155; letter-spacing: .6px; }
  .lh-text .r3 { font-size: 13pt; font-weight: 800; text-transform: uppercase; color: #065f46; margin-top: 1px; letter-spacing: .4px; }
  .lh-text .r4 { font-size: 8.2pt; color: #475569; }
  .lh-text .r5 { font-size: 7.8pt; color: #00a67e; font-weight: 700; text-transform: uppercase; letter-spacing: 1.4px; margin-top: 2px; }
  .lh-spacer { width: 72px; }
  .rule { height: 3.5px; background: linear-gradient(90deg, #065f46, #00a67e 60%, #34d399); border-radius: 2px; }
  .rule-thin { height: 1px; background: #cbd5e1; margin-top: 2px; }

  /* Title */
  .doc-title { text-align: center; margin: 12px 0 10px; }
  .doc-title h1 { font-size: 13.5pt; margin: 0; letter-spacing: 1.1px; text-transform: uppercase; color: #0f172a; }
  .doc-title p { margin: 2px 0 0; font-size: 8.5pt; color: #475569; }

  /* Metadata Table */
  .meta { width: 100%; border-collapse: collapse; margin-bottom: 12px; border: 1px solid #cbd5e1; }
  .meta td { padding: 5px 9px; font-size: 8.2pt; border: 1px solid #e2e8f0; vertical-align: top; }
  .meta .k { width: 14%; background: #f1f5f9; color: #475569; font-weight: 700; text-transform: uppercase; font-size: 7.2pt; letter-spacing: .5px; white-space: nowrap; }
  .meta .v { width: 36%; color: #0f172a; font-weight: 600; }

  /* Section Header */
  .section { margin-top: 12px; }
  .section-avoid { break-inside: avoid; page-break-inside: avoid; }
  .section-head { display: table; width: 100%; margin-bottom: 6px; border-bottom: 1.5px solid #065f46; padding-bottom: 3px; break-after: avoid; page-break-after: avoid; }
  .section-head > div { display: table-cell; vertical-align: middle; }
  .section-no { width: 26px; }
  .section-no span { display: inline-block; min-width: 20px; height: 18px; line-height: 18px; padding: 0 4px; text-align: center; border-radius: 4px; background: #065f46; color: #fff; font-weight: 800; font-size: 7.8pt; }
  .section-head h2 { margin: 0; font-size: 9.8pt; text-transform: uppercase; letter-spacing: .8px; color: #065f46; }
  .section-head .hint { text-align: right; font-size: 7.6pt; color: #64748b; }

  /* 5-Card Horizontal KPI Bar */
  .kpis { display: flex; gap: 8px; width: 100%; }
  .kpi { flex: 1; border: 1px solid #cbd5e1; border-radius: 6px; padding: 8px 10px; border-top: 3.5px solid #00a67e; background: #fff; }
  .kpi.blue { border-top-color: #3b82f6; }
  .kpi.amber { border-top-color: #f59e0b; }
  .kpi.slate { border-top-color: #64748b; }
  .kpi.purple { border-top-color: #7c3aed; }
  .kpi .label { font-size: 7pt; text-transform: uppercase; letter-spacing: .6px; color: #475569; font-weight: 700; }
  .kpi .value { font-size: 16pt; font-weight: 800; line-height: 1.15; margin-top: 2px; color: #065f46; }
  .kpi.blue .value { color: #1d4ed8; }
  .kpi.amber .value { color: #b45309; }
  .kpi.slate .value { color: #334155; }
  .kpi.purple .value { color: #6d28d9; }
  .kpi .desc { font-size: 7.2pt; color: #64748b; margin-top: 1px; }

  /* Main Data Table */
  table.data { width: 100%; border-collapse: collapse; font-size: 8pt; table-layout: fixed; }
  table.data thead { display: table-header-group; }
  table.data th { background: #065f46; color: #fff; text-align: left; font-size: 7.2pt; text-transform: uppercase; letter-spacing: .5px; padding: 6px 6px; border: 1px solid #065f46; }
  table.data th.num { text-align: center; }
  table.data th.right { text-align: right; }
  table.data td { padding: 5.5px 6px; border: 1px solid #e2e8f0; vertical-align: top; word-break: break-word; overflow-wrap: anywhere; }
  table.data tbody tr:nth-child(even) td { background: #f8fafc; }
  table.data tr { break-inside: avoid; page-break-inside: avoid; }
  table.data tfoot td { background: #ecfdf5; font-weight: 800; color: #065f46; border-top: 1.5px solid #065f46; padding: 6px 6px; }

  .num { text-align: center; }
  .right { text-align: right; }
  .nowrap { white-space: nowrap; }
  .strong { font-weight: 700; color: #0f172a; }
  .muted { color: #64748b; }
  .small { font-size: 7.1pt; }
  .italic { font-style: italic; font-size: 7.4pt; }
  .empty { text-align: center; color: #64748b; padding: 16px; font-style: italic; }

  .shift-top { display: flex; justify-content: space-between; align-items: center; gap: 4px; margin-bottom: 2px; }
  .shift-cost { font-size: 7.3pt; font-weight: 700; color: #475569; white-space: nowrap; }
  .dish-text { font-size: 7.6pt; color: #1e293b; line-height: 1.3; }
  .portion { font-size: 7pt; color: #0f766e; font-weight: 700; }

  .cost-ok { color: #065f46; font-size: 8.5pt; }
  .cost-over { color: #dc2626; font-size: 8.5pt; }

  .badge { display: inline-block; padding: 1px 6px; border-radius: 9px; font-size: 6.8pt; font-weight: 700; white-space: nowrap; border: 1px solid transparent; }
  .badge-served { background: #dcfce7; color: #166534; border-color: #bbf7d0; }
  .badge-ready { background: #dbeafe; color: #1e40af; border-color: #bfdbfe; }
  .badge-preparing { background: #fef3c7; color: #92400e; border-color: #fde68a; }
  .badge-cancelled { background: #fee2e2; color: #991b1b; border-color: #fecaca; }
  .badge-pending { background: #f1f5f9; color: #475569; border-color: #cbd5e1; }

  .mini-bar { width: 100%; max-width: 64px; height: 5px; background: #e2e8f0; border-radius: 3px; overflow: hidden; margin: 4px auto 0; }
  .mini-bar span { display: block; height: 100%; border-radius: 3px; }

  /* Certification & Signatures */
  .certify { margin-top: 18px; break-inside: avoid; page-break-inside: avoid; }
  .certify p { font-size: 8.2pt; color: #334155; margin: 0 0 22px; text-align: justify; }
  .signs { width: 100%; border-collapse: collapse; table-layout: fixed; }
  .signs td { vertical-align: bottom; padding: 0 32px; }
  .signs .cap { font-size: 7.8pt; color: #475569; margin-bottom: 26px; }
  .signs .line { border-top: 1px solid #0f172a; padding-top: 4px; text-align: center; }
  .signs .name { font-weight: 800; text-transform: uppercase; font-size: 8.6pt; color: #0f172a; }
  .signs .role { font-size: 7.5pt; color: #475569; }
  .end-note { margin-top: 14px; text-align: center; font-size: 7.3pt; color: #94a3b8; border-top: 1px dashed #cbd5e1; padding-top: 5px; }
</style>
</head>
<body>

  <div class="letterhead">
    <div class="lh-seal"><img src="${sealSrc}" alt="MOPH Seal"></div>
    <div class="lh-text">
      <div class="r1">Republic of the Philippines</div>
      <div class="r2">Province of Misamis Oriental</div>
      <div class="r3">Misamis Oriental Provincial Hospital – Manticao</div>
      <div class="r4">Manticao, Misamis Oriental</div>
      <div class="r5">Nutrition &amp; Dietetics Section</div>
    </div>
    <div class="lh-spacer"></div>
  </div>
  <div class="rule"></div>
  <div class="rule-thin"></div>

  <div class="doc-title">
    <h1>Meal Service History &amp; Delivery Audit Report</h1>
    <p>Inpatient Meal Distribution Log, Shift Delivery Status, and Patient-Day Cost Summary</p>
  </div>

  <table class="meta">
    <tr>
      <td class="k">Reference No.</td><td class="v">${referenceNo}</td>
      <td class="k">Date &amp; Time Generated</td><td class="v">${generatedDate} at ${generatedTime}</td>
    </tr>
    <tr>
      <td class="k">Prepared By</td><td class="v">${escapeHtml(preparedBy)}</td>
      <td class="k">Records Included</td><td class="v">${totalRecs} record${totalRecs === 1 ? '' : 's'}${totalRecs !== allTotal ? ` (filtered from ${allTotal} total)` : ' (complete history)'}</td>
    </tr>
    <tr>
      <td class="k">Applied Scope</td><td class="v" colspan="3">${escapeHtml(filterSummary)}</td>
    </tr>
  </table>

  <div class="section section-avoid">
    <div class="section-head">
      <div class="section-no"><span>I</span></div>
      <div><h2>Service &amp; Cost Summary</h2></div>
      <div class="hint">${totalShiftsServed} of ${totalPossibleShifts} meal shifts served (${totalPossibleShifts > 0 ? Math.round((totalShiftsServed / totalPossibleShifts) * 100) : 0}%)</div>
    </div>
    <div class="kpis">
      <div class="kpi blue">
        <div class="label">Total Records</div>
        <div class="value">${totalRecs}</div>
        <div class="desc">Assigned patient-days</div>
      </div>
      <div class="kpi">
        <div class="label">Fully Served</div>
        <div class="value">${servedFull}</div>
        <div class="desc">3/3 meals delivered</div>
      </div>
      <div class="kpi amber">
        <div class="label">In Progress</div>
        <div class="value">${inProg}</div>
        <div class="desc">1 or 2 meals served</div>
      </div>
      <div class="kpi slate">
        <div class="label">Pending Delivery</div>
        <div class="value">${pend}</div>
        <div class="desc">0/3 awaiting service</div>
      </div>
      <div class="kpi purple">
        <div class="label">Total Meal Cost</div>
        <div class="value">&#8369;${formatCurrency(costTotal)}</div>
        <div class="desc">Avg &#8369;${formatCurrency(avgCost)} / patient-day</div>
      </div>
    </div>
  </div>

  <div class="section">
    <div class="section-head">
      <div class="section-no"><span>II</span></div>
      <div><h2>Detailed Meal Service Log</h2></div>
      <div class="hint">Sorted newest first • All filtered records included</div>
    </div>
    <table class="data">
      <thead>
        <tr>
          <th class="num" style="width:3.5%">No.</th>
          <th style="width:9%">Date</th>
          <th style="width:14.5%">Patient &amp; Ward</th>
          <th style="width:18.5%">Breakfast</th>
          <th style="width:18.5%">Lunch</th>
          <th style="width:18.5%">Dinner</th>
          <th class="num" style="width:8.5%">Progress</th>
          <th class="right" style="width:9%">Total / Staff</th>
        </tr>
      </thead>
      <tbody>${rowsHtml}</tbody>
      ${totalRecs > 0 ? `
      <tfoot>
        <tr>
          <td colspan="6">GRAND TOTAL (${totalRecs} Patient-Day Record${totalRecs === 1 ? '' : 's'} &nbsp;•&nbsp; Average: &#8369;${formatCurrency(avgCost)} / patient-day)</td>
          <td class="num">${totalShiftsServed}/${totalPossibleShifts} Shifts</td>
          <td class="right nowrap">&#8369;${formatCurrency(costTotal)}</td>
        </tr>
      </tfoot>` : ''}
    </table>
  </div>

  <div class="certify">
    <p>I hereby certify that this Meal Service History &amp; Delivery Audit Report was generated from the Hospital Meal Planner and Inventory Management System of Misamis Oriental Provincial Hospital – Manticao and accurately reflects the recorded inpatient meal assignments and delivery statuses as of the date and time indicated above.</p>
    <table class="signs">
      <tr>
        <td>
          <div class="cap">Prepared by:</div>
          <div class="line"><div class="name">${escapeHtml(preparedBy)}</div><div class="role">Nutritionist-Dietitian II</div></div>
        </td>
        <td>
          <div class="cap">Noted by:</div>
          <div class="line"><div class="name">Chief of Hospital / MO IV</div><div class="role">Misamis Oriental Provincial Hospital – Manticao</div></div>
        </td>
      </tr>
    </table>
  </div>

  <div class="end-note">*** End of Report *** &nbsp;•&nbsp; System-generated document &nbsp;•&nbsp; ${referenceNo}</div>
</body>
</html>`;
}

function printReport() {
  const iframe = document.createElement('iframe');
  iframe.setAttribute('aria-hidden', 'true');
  iframe.style.position = 'fixed';
  iframe.style.right = '0';
  iframe.style.bottom = '0';
  iframe.style.width = '0';
  iframe.style.height = '0';
  iframe.style.border = '0';
  document.body.appendChild(iframe);

  const doc = iframe.contentDocument || iframe.contentWindow.document;
  doc.open();
  doc.write(buildMealHistoryHtml());
  doc.close();

  const cleanup = () => {
    setTimeout(() => {
      if (document.body.contains(iframe)) document.body.removeChild(iframe);
    }, 1500);
  };

  const triggerPrint = () => {
    try {
      iframe.contentWindow.focus();
      iframe.contentWindow.print();
    } finally {
      cleanup();
    }
  };

  const pending = Array.from(doc.images || []).filter((img) => !img.complete);
  if (pending.length === 0) {
    setTimeout(triggerPrint, 250);
    return;
  }
  let remaining = pending.length;
  let printed = false;
  const finish = () => {
    if (printed) return;
    printed = true;
    setTimeout(triggerPrint, 150);
  };
  pending.forEach((img) => {
    const onDone = () => { remaining -= 1; if (remaining <= 0) finish(); };
    img.addEventListener('load', onDone, { once: true });
    img.addEventListener('error', onDone, { once: true });
  });
  setTimeout(finish, 2500);
}

function formatShiftPdfCell(dishes, status, cost, portion) {
  if (!hasMeal(dishes)) {
    return '— None Assigned —';
  }
  const portionNum = Number(portion || 1);
  const portionTag = portionNum !== 1 ? ` (${portionNum}x)` : '';
  return `[${getStatusLabel(status)}] ₱${formatCurrency(cost)}\n${dishes}${portionTag}`;
}

async function downloadMealHistoryPdf() {
  if (isGeneratingPdf.value) return;
  isGeneratingPdf.value = true;

  try {
    const now = new Date();
    const pad = (n) => String(n).padStart(2, '0');
    const referenceNo = `MSH-${now.getFullYear()}${pad(now.getMonth() + 1)}${pad(now.getDate())}-${pad(now.getHours())}${pad(now.getMinutes())}`;
    const generatedDate = now.toLocaleDateString('en-PH', { year: 'numeric', month: 'long', day: 'numeric' });
    const generatedTime = now.toLocaleTimeString('en-PH', { hour: '2-digit', minute: '2-digit' });
    const preparedBy = authStore.currentUser?.name || 'Nutritionist-Dietitian II';
    const budgetCap = dailyBudgetCap.value;

    // Always use ALL matching filtered records (never just the current table page)
    const records = filteredAssignments.value;
    const totalRecs = records.length;
    const servedFull = records.filter((a) => getServiceProgress(a) === 3).length;
    const inProg = records.filter((a) => { const c = getServiceProgress(a); return c === 1 || c === 2; }).length;
    const pend = records.filter((a) => getServiceProgress(a) === 0).length;
    const totalShiftsServed = records.reduce((sum, a) => sum + getServiceProgress(a), 0);

    let dateSlug = todayLocal;
    if (dateRange.value === 'custom' && customStartDate.value && customEndDate.value) {
      dateSlug = `${customStartDate.value}_to_${customEndDate.value}`;
    } else if (dateRange.value === 'today') {
      dateSlug = todayLocal;
    }

    await exportMealServiceHistoryPdf({
      referenceNo,
      generatedDate,
      generatedTime,
      preparedBy,
      filterSummary: getActiveFilterSummary(),
      dateSlug,
      totalRecs,
      allTotal: allAssignments.value.length,
      servedFull,
      inProg,
      pend,
      totalShiftsServed,
      totalPossibleShifts: totalRecs * 3,
      costTotal: totalCostSum.value,
      avgCost: averageCostVal.value,
      budgetCap,
      records: records.map((a) => ({
        formattedDate: formatDate(a.date),
        patientName: a.patientName || 'Unknown',
        ward: a.ward || 'Unassigned',
        dietType: a.dietType || 'Regular Diet',
        breakfastText: formatShiftPdfCell(a.breakfast, a.breakfastStatus, a.breakfastCost, a.breakfastPortion),
        lunchText: formatShiftPdfCell(a.lunch, a.lunchStatus, a.lunchCost, a.lunchPortion),
        dinnerText: formatShiftPdfCell(a.dinner, a.dinnerStatus, a.dinnerCost, a.dinnerPortion),
        progress: getServiceProgress(a),
        totalCost: Number(a.totalCost || 0)
      }))
    });

    showToast({
      title: 'PDF Generated Successfully',
      message: 'Your Meal Service History Report PDF is ready. The download has been initiated.',
      variant: 'success'
    });
  } catch (err) {
    console.error('Failed to generate Meal Service History PDF:', err);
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
@media print {
  body {
    background: white !important;
  }
}
</style>
