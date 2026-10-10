<template>
  <div class="space-y-6">
    <!-- Header -->
    <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
      <div class="flex items-center space-x-4">
        <div class="w-12 h-12 bg-emerald-600 rounded-xl flex items-center justify-center text-white shadow-sm shrink-0">
          <History :size="24" />
        </div>
        <div>
          <h1 class="text-2xl font-bold text-gray-800 tracking-tight">Meal Service History</h1>
          <p class="text-sm text-gray-500">Track meals served by food servers with timestamps and verification</p>
        </div>
      </div>

      <!-- Header Quick Actions -->
      <div class="flex items-center space-x-2.5 print:hidden">
        <button
          @click="refreshData"
          :disabled="isRefreshing"
          class="px-3.5 py-2 rounded-xl border border-gray-200 bg-white hover:bg-gray-50 text-gray-700 text-xs font-semibold flex items-center space-x-2 shadow-sm transition-all disabled:opacity-50"
          title="Refresh Data"
        >
          <RefreshCw :size="14" :class="{ 'animate-spin': isRefreshing }" />
          <span>{{ isRefreshing ? 'Refreshing...' : 'Refresh' }}</span>
        </button>

        <button
          @click="exportCSV"
          :disabled="filteredAssignments.length === 0"
          class="px-3.5 py-2 rounded-xl border border-emerald-200 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 text-xs font-semibold flex items-center space-x-2 shadow-sm transition-all disabled:opacity-50"
          title="Export CSV"
        >
          <Download :size="14" />
          <span>Export CSV</span>
        </button>

        <button
          @click="printReport"
          class="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold flex items-center space-x-2 shadow-sm transition-all"
          title="Print Report"
        >
          <Printer :size="14" />
          <span>Print</span>
        </button>
      </div>
    </div>

    <!-- Stats Cards (5-column balanced grid) -->
    <div class="grid grid-cols-2 md:grid-cols-5 gap-4">
      <div class="bg-white rounded-xl p-4 border border-gray-200 shadow-sm">
        <div class="flex items-center space-x-2 mb-1">
          <Utensils :size="14" class="text-blue-600" />
          <span class="text-xs font-semibold text-blue-600 uppercase tracking-wide">Total Records</span>
        </div>
        <p class="text-2xl font-bold text-gray-900">{{ allAssignments.length }}</p>
        <p class="text-[11px] text-gray-400 mt-0.5">Assigned patient days</p>
      </div>

      <div class="bg-white rounded-xl p-4 border border-gray-200 shadow-sm">
        <div class="flex items-center space-x-2 mb-1">
          <TrendingUp :size="14" class="text-purple-600" />
          <span class="text-xs font-semibold text-purple-600 uppercase tracking-wide">Today's Census</span>
        </div>
        <p class="text-2xl font-bold text-gray-900">{{ todayCount }}</p>
        <p class="text-[11px] text-purple-600 font-medium mt-0.5">{{ todayServedPercent }}% served</p>
      </div>

      <div class="bg-white rounded-xl p-4 border border-gray-200 shadow-sm">
        <div class="flex items-center space-x-2 mb-1">
          <CheckCircle2 :size="14" class="text-emerald-600" />
          <span class="text-xs font-semibold text-emerald-600 uppercase tracking-wide">Fully Served</span>
        </div>
        <p class="text-2xl font-bold text-gray-900">{{ fullyServedCount }}</p>
        <p class="text-[11px] text-gray-400 mt-0.5">3/3 meals delivered</p>
      </div>

      <div class="bg-white rounded-xl p-4 border border-gray-200 shadow-sm">
        <div class="flex items-center space-x-2 mb-1">
          <AlertCircle :size="14" class="text-amber-500" />
          <span class="text-xs font-semibold text-amber-600 uppercase tracking-wide">In Progress</span>
        </div>
        <p class="text-2xl font-bold text-gray-900">{{ inProgressCount }}</p>
        <p class="text-[11px] text-gray-400 mt-0.5">1 or 2 meals served</p>
      </div>

      <div class="bg-white rounded-xl p-4 border border-gray-200 shadow-sm col-span-2 md:col-span-1">
        <div class="flex items-center space-x-2 mb-1">
          <Clock :size="14" class="text-slate-500" />
          <span class="text-xs font-semibold text-slate-600 uppercase tracking-wide">Pending Delivery</span>
        </div>
        <p class="text-2xl font-bold text-gray-900">{{ pendingCount }}</p>
        <p class="text-[11px] text-gray-400 mt-0.5">Awaiting meal service</p>
      </div>
    </div>

    <!-- Filters Section -->
    <div class="bg-white rounded-2xl border border-gray-200 shadow-sm p-5 print:hidden">
      <div class="flex items-center justify-between mb-4">
        <div class="flex items-center space-x-2">
          <Filter :size="16" class="text-emerald-600" />
          <span class="text-sm font-bold text-gray-800">Filter Service Records</span>
        </div>
        <button
          v-if="hasActiveFilters"
          @click="resetFilters"
          class="text-xs font-semibold text-emerald-700 hover:text-emerald-800 flex items-center space-x-1"
        >
          <RotateCcw :size="12" />
          <span>Reset Filters</span>
        </button>
      </div>

      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3.5">
        <!-- Search -->
        <div>
          <label class="block text-xs font-semibold text-gray-500 mb-1.5">Search</label>
          <div class="relative">
            <div class="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <Search :size="14" class="text-gray-400" />
            </div>
            <input
              v-model="searchQuery"
              type="text"
              placeholder="Patient, ward, dish..."
              class="w-full pl-8 pr-7 py-2 border border-gray-200 rounded-lg focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100 outline-none text-xs transition-all"
            />
            <button
              v-if="searchQuery"
              @click="searchQuery = ''"
              class="absolute inset-y-0 right-0 pr-2.5 flex items-center text-gray-400 hover:text-gray-600"
            >
              <X :size="12" />
            </button>
          </div>
        </div>

        <!-- Date Range -->
        <div class="col-span-1" :class="dateRange === 'custom' ? 'sm:col-span-2' : ''">
          <label class="block text-xs font-semibold text-gray-500 mb-1.5">Date Range</label>
          <select
            v-model="dateRange"
            @change="handleDateRangeChange"
            class="w-full px-3 py-2 border border-gray-200 rounded-lg focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100 outline-none text-xs bg-white"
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
                class="w-full px-2 py-1.5 border border-gray-200 rounded-lg focus:border-emerald-600 outline-none text-xs bg-white"
              />
            </div>
            <div>
              <span class="block text-[10px] text-gray-500 font-semibold mb-0.5">To:</span>
              <input
                v-model="customEndDate"
                type="date"
                @change="currentPage = 1"
                class="w-full px-2 py-1.5 border border-gray-200 rounded-lg focus:border-emerald-600 outline-none text-xs bg-white"
              />
            </div>
          </div>
        </div>

        <!-- Ward Filter -->
        <div>
          <label class="block text-xs font-semibold text-gray-500 mb-1.5">Ward / Location</label>
          <select
            v-model="wardFilter"
            class="w-full px-3 py-2 border border-gray-200 rounded-lg focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100 outline-none text-xs bg-white"
          >
            <option value="">All Wards</option>
            <option v-for="w in distinctWards" :key="w" :value="w">{{ w }}</option>
          </select>
        </div>

        <!-- Service Progress -->
        <div>
          <label class="block text-xs font-semibold text-gray-500 mb-1.5">Service Progress</label>
          <select
            v-model="progressFilter"
            class="w-full px-3 py-2 border border-gray-200 rounded-lg focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100 outline-none text-xs bg-white"
          >
            <option value="">All Progress Statuses</option>
            <option value="3">All Meals Served (3/3)</option>
            <option value="progress">In Progress (1 or 2 Served)</option>
            <option value="0">Pending / Unserved (0/3)</option>
          </select>
        </div>

        <!-- Meal Shift -->
        <div>
          <label class="block text-xs font-semibold text-gray-500 mb-1.5">Shift Served</label>
          <select
            v-model="mealTypeFilter"
            class="w-full px-3 py-2 border border-gray-200 rounded-lg focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100 outline-none text-xs bg-white"
          >
            <option value="">All Shifts</option>
            <option value="breakfast">Breakfast Served</option>
            <option value="lunch">Lunch Served</option>
            <option value="dinner">Dinner Served</option>
          </select>
        </div>
      </div>
    </div>

    <!-- History Table -->
    <div class="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
      <div class="overflow-x-auto">
        <table class="w-full text-left border-collapse">
          <thead>
            <tr class="bg-gray-50/70 border-b border-gray-200 text-xs font-bold text-gray-700 uppercase tracking-wider">
              <th class="px-5 py-3.5">Date</th>
              <th class="px-5 py-3.5">Patient & Location</th>
              <th class="px-5 py-3.5"><span class="inline-flex items-center gap-1.5"><Sunrise :size="14" class="text-amber-500" /> Breakfast</span></th>
              <th class="px-5 py-3.5"><span class="inline-flex items-center gap-1.5"><Sun :size="14" class="text-orange-500" /> Lunch</span></th>
              <th class="px-5 py-3.5"><span class="inline-flex items-center gap-1.5"><Moon :size="14" class="text-indigo-500" /> Dinner</span></th>
              <th class="px-5 py-3.5">Service Progress</th>
              <th class="px-5 py-3.5">Total Cost</th>
              <th class="px-5 py-3.5">Assigned By</th>
              <th class="px-5 py-3.5 text-center print:hidden">Audit</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-gray-100 text-sm">
            <tr
              v-for="item in paginatedAssignments"
              :key="item.id"
              class="hover:bg-emerald-50/30 transition-colors cursor-pointer group"
              @click="openDetailsModal(item)"
            >
              <!-- Date -->
              <td class="px-5 py-4 whitespace-nowrap">
                <div class="font-semibold text-gray-800">{{ formatDate(item.date) }}</div>
                <div class="text-[11px] text-gray-400 mt-0.5">
                  <span v-if="item.date === todayLocal" class="text-emerald-600 font-bold">Today</span>
                  <span v-else>{{ getRelativeDays(item.date) }}</span>
                </div>
              </td>

              <!-- Patient -->
              <td class="px-5 py-4">
                <div class="flex items-center space-x-2.5">
                  <div class="w-8 h-8 rounded-full bg-emerald-100 text-emerald-800 flex items-center justify-center font-bold text-xs shrink-0">
                    {{ (item.patientName || 'P')[0] }}
                  </div>
                  <div>
                    <p class="font-bold text-gray-900 group-hover:text-emerald-700 transition-colors">{{ item.patientName }}</p>
                    <p class="text-xs text-gray-500 flex items-center space-x-1 mt-0.5">
                      <span>{{ getPatientWardDisplay(item) }}</span>
                    </p>
                  </div>
                </div>
              </td>

              <!-- Breakfast -->
              <td class="px-5 py-4">
                <div v-if="hasMeal(item.breakfast)" class="space-y-1">
                  <div class="flex items-center space-x-1.5">
                    <span :class="getStatusBadgeClass(item.breakfastStatus)" class="inline-flex items-center space-x-1 px-2 py-0.5 rounded-full text-[10px] font-bold">
                      <component :is="getStatusIcon(item.breakfastStatus)" :size="10" />
                      <span>{{ getStatusLabel(item.breakfastStatus) }}</span>
                    </span>
                  </div>
                  <p class="text-xs font-semibold text-gray-800 leading-snug line-clamp-1" :title="item.breakfast">{{ item.breakfast }}</p>
                  <p class="text-[11px] text-gray-500 font-medium">&#8369;{{ Number(item.breakfastCost || 0).toFixed(2) }}</p>
                </div>
                <div v-else class="text-xs text-gray-400 italic">
                  &mdash; None Assigned &mdash;
                </div>
              </td>

              <!-- Lunch -->
              <td class="px-5 py-4">
                <div v-if="hasMeal(item.lunch)" class="space-y-1">
                  <div class="flex items-center space-x-1.5">
                    <span :class="getStatusBadgeClass(item.lunchStatus)" class="inline-flex items-center space-x-1 px-2 py-0.5 rounded-full text-[10px] font-bold">
                      <component :is="getStatusIcon(item.lunchStatus)" :size="10" />
                      <span>{{ getStatusLabel(item.lunchStatus) }}</span>
                    </span>
                  </div>
                  <p class="text-xs font-semibold text-gray-800 leading-snug line-clamp-1" :title="item.lunch">{{ item.lunch }}</p>
                  <p class="text-[11px] text-gray-500 font-medium">&#8369;{{ Number(item.lunchCost || 0).toFixed(2) }}</p>
                </div>
                <div v-else class="text-xs text-gray-400 italic">
                  &mdash; None Assigned &mdash;
                </div>
              </td>

              <!-- Dinner -->
              <td class="px-5 py-4">
                <div v-if="hasMeal(item.dinner)" class="space-y-1">
                  <div class="flex items-center space-x-1.5">
                    <span :class="getStatusBadgeClass(item.dinnerStatus)" class="inline-flex items-center space-x-1 px-2 py-0.5 rounded-full text-[10px] font-bold">
                      <component :is="getStatusIcon(item.dinnerStatus)" :size="10" />
                      <span>{{ getStatusLabel(item.dinnerStatus) }}</span>
                    </span>
                  </div>
                  <p class="text-xs font-semibold text-gray-800 leading-snug line-clamp-1" :title="item.dinner">{{ item.dinner }}</p>
                  <p class="text-[11px] text-gray-500 font-medium">&#8369;{{ Number(item.dinnerCost || 0).toFixed(2) }}</p>
                </div>
                <div v-else class="text-xs text-gray-400 italic">
                  &mdash; None Assigned &mdash;
                </div>
              </td>

              <!-- Progress -->
              <td class="px-5 py-4 whitespace-nowrap">
                <div class="flex flex-col space-y-1">
                  <span class="inline-flex items-center space-x-1.5 px-2.5 py-1 rounded-full text-xs font-bold" :class="getProgressBadgeClass(getServiceProgress(item))">
                    <component :is="getProgressIcon(getServiceProgress(item))" :size="12" />
                    <span>{{ getProgressLabel(getServiceProgress(item)) }}</span>
                  </span>
                  <!-- Mini Progress Bar -->
                  <div class="w-24 bg-gray-200 h-1.5 rounded-full overflow-hidden">
                    <div
                      class="h-full rounded-full transition-all"
                      :class="getProgressBarClass(getServiceProgress(item))"
                      :style="{ width: ((getServiceProgress(item) / 3) * 100) + '%' }"
                    ></div>
                  </div>
                </div>
              </td>

              <!-- Total Cost -->
              <td class="px-5 py-4 whitespace-nowrap">
                <span class="text-sm font-bold" :class="Number(item.totalCost) > 150 ? 'text-red-600' : 'text-emerald-700'">
                  &#8369;{{ Number(item.totalCost || 0).toFixed(2) }}
                </span>
              </td>

              <!-- Assigned By -->
              <td class="px-5 py-4 whitespace-nowrap text-xs text-gray-500 font-medium">
                {{ item.assignedBy || 'Dietitian' }}
              </td>

              <!-- Action -->
              <td class="px-5 py-4 whitespace-nowrap text-center print:hidden" @click.stop>
                <button
                  @click="openDetailsModal(item)"
                  class="inline-flex items-center space-x-1 px-3 py-1.5 rounded-lg text-xs font-semibold text-emerald-700 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 transition-colors shadow-sm"
                  title="View Service Details & Audit"
                >
                  <Eye :size="13" />
                  <span>Details</span>
                </button>
              </td>
            </tr>

            <!-- Empty State -->
            <tr v-if="filteredAssignments.length === 0">
              <td colspan="9" class="px-6 py-16 text-center">
                <History :size="44" class="mx-auto mb-3 text-gray-300" />
                <p class="text-gray-700 font-semibold text-base">No meal service records found</p>
                <p class="text-gray-400 text-xs mt-1">Try clearing or adjusting your search filters above.</p>
                <button
                  v-if="hasActiveFilters"
                  @click="resetFilters"
                  class="mt-4 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-bold transition-all shadow-sm"
                >
                  Reset Filters
                </button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <!-- Footer Stats & Pagination -->
      <div v-if="filteredAssignments.length > 0" class="px-6 py-4 bg-gray-50 border-t border-gray-200 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs">
        <div class="flex flex-wrap items-center gap-6 text-gray-600">
          <span>Showing <strong class="text-gray-900 font-bold">{{ paginationStart }} &ndash; {{ paginationEnd }}</strong> of <strong class="text-gray-900 font-bold">{{ filteredAssignments.length }}</strong> records</span>
          <span>Total Cost: <strong class="text-emerald-800 font-bold">&#8369;{{ totalCostSum.toFixed(2) }}</strong></span>
          <span>Average Cost: <strong class="text-gray-900 font-bold">&#8369;{{ averageCostVal.toFixed(2) }}</strong></span>
        </div>

        <!-- Pagination Controls -->
        <div class="flex items-center space-x-3 print:hidden">
          <div class="flex items-center space-x-1.5 text-gray-500">
            <span>Per page:</span>
            <select v-model="pageSize" class="px-2 py-1 bg-white border border-gray-200 rounded text-xs outline-none">
              <option :value="10">10</option>
              <option :value="25">25</option>
              <option :value="50">50</option>
            </select>
          </div>

          <div class="flex items-center space-x-1">
            <button
              @click="currentPage--"
              :disabled="currentPage === 1"
              class="p-1.5 rounded border border-gray-200 bg-white hover:bg-gray-100 disabled:opacity-40 disabled:hover:bg-white text-gray-700"
              title="Previous Page"
            >
              <ChevronLeft :size="14" />
            </button>
            <span class="px-2 text-gray-700 font-bold">{{ currentPage }} / {{ totalPages }}</span>
            <button
              @click="currentPage++"
              :disabled="currentPage === totalPages"
              class="p-1.5 rounded border border-gray-200 bg-white hover:bg-gray-100 disabled:opacity-40 disabled:hover:bg-white text-gray-700"
              title="Next Page"
            >
              <ChevronRight :size="14" />
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- Service Audit & Verification Modal -->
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
          <!-- Modal Header -->
          <div class="p-5 border-b border-gray-100 flex items-start justify-between bg-gradient-to-r from-emerald-50 to-teal-50 shrink-0">
            <div class="flex items-center space-x-3.5">
              <div class="w-11 h-11 rounded-xl bg-emerald-600 text-white flex items-center justify-center font-bold text-base shadow-sm">
                {{ (selectedItem.patientName || 'P')[0] }}
              </div>
              <div>
                <h3 class="text-lg font-bold text-gray-900">{{ selectedItem.patientName }}</h3>
                <p class="text-xs text-emerald-800 font-medium">
                  {{ getPatientWardDisplay(selectedItem) }} &bull; ID: {{ selectedItem.patientId }}
                </p>
              </div>
            </div>
            <button
              @click="closeModal"
              class="text-gray-400 hover:text-gray-600 p-1.5 rounded-full hover:bg-white/80 transition-colors"
            >
              <X :size="20" />
            </button>
          </div>

          <!-- Modal Body -->
          <div class="p-6 overflow-y-auto space-y-5 text-sm">
            <!-- Service Schedule & Timestamp Verification Banner -->
            <div class="p-4 rounded-xl bg-slate-50 border border-slate-200 grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
              <div>
                <span class="block text-gray-400 font-semibold uppercase text-[10px]">Service Date</span>
                <span class="font-bold text-gray-800">{{ formatDate(selectedItem.date) }}</span>
              </div>
              <div>
                <span class="block text-gray-400 font-semibold uppercase text-[10px]">Assigned By</span>
                <span class="font-bold text-gray-800">{{ selectedItem.assignedBy || 'Dietitian' }}</span>
              </div>
              <div>
                <span class="block text-gray-400 font-semibold uppercase text-[10px]">Created Timestamp</span>
                <span class="font-bold text-gray-800">{{ formatDateTime(selectedItem.createdAt) }}</span>
              </div>
              <div>
                <span class="block text-gray-400 font-semibold uppercase text-[10px]">Last Status Update</span>
                <span class="font-bold text-gray-800">{{ formatDateTime(selectedItem.updatedAt) }}</span>
              </div>
            </div>

            <!-- Service Progress Status -->
            <div class="p-4 rounded-xl border" :class="getProgressModalBg(getServiceProgress(selectedItem))">
              <div class="flex items-center justify-between mb-2">
                <div class="flex items-center space-x-2">
                  <component :is="getProgressIcon(getServiceProgress(selectedItem))" :size="18" />
                  <span class="font-bold text-sm">{{ getProgressLabel(getServiceProgress(selectedItem)) }}</span>
                </div>
                <span class="text-xs font-bold">{{ getServiceProgress(selectedItem) }}/3 Meals Delivered</span>
              </div>
              <div class="w-full bg-white/70 h-2 rounded-full overflow-hidden">
                <div
                  class="h-full rounded-full transition-all"
                  :class="getProgressBarClass(getServiceProgress(selectedItem))"
                  :style="{ width: ((getServiceProgress(selectedItem) / 3) * 100) + '%' }"
                ></div>
              </div>
            </div>

            <!-- Meal Breakdown -->
            <div class="space-y-3">
              <h4 class="font-bold text-gray-800 text-xs uppercase tracking-wider">Meal Time Breakdown & Verification</h4>

              <!-- Breakfast Card -->
              <div class="p-3.5 rounded-xl border border-gray-100 bg-white hover:border-emerald-200 transition-colors shadow-sm">
                <div class="flex items-center justify-between mb-2 pb-2 border-b border-gray-100">
                  <div class="flex items-center space-x-2">
                    <div class="w-6 h-6 rounded-lg bg-amber-50 border border-amber-200 flex items-center justify-center text-amber-600">
                      <Sunrise :size="14" />
                    </div>
                    <span class="font-bold text-gray-800 text-sm">Breakfast</span>
                  </div>
                  <span :class="getStatusBadgeClass(selectedItem.breakfastStatus)" class="inline-flex items-center space-x-1 px-2.5 py-0.5 rounded-full text-xs font-bold">
                    <component :is="getStatusIcon(selectedItem.breakfastStatus)" :size="12" />
                    <span>{{ getStatusLabel(selectedItem.breakfastStatus) }}</span>
                  </span>
                </div>
                <div v-if="hasMeal(selectedItem.breakfast)" class="grid grid-cols-2 sm:grid-cols-3 gap-2 text-xs">
                  <div>
                    <span class="text-[10px] text-gray-400 font-bold uppercase">Carbohydrate</span>
                    <p class="font-semibold text-gray-800">{{ selectedItem.breakfastCarb || 'None' }}</p>
                  </div>
                  <div>
                    <span class="text-[10px] text-gray-400 font-bold uppercase">Protein / Viand</span>
                    <p class="font-semibold text-gray-800">{{ selectedItem.breakfastProtein || 'None' }}</p>
                  </div>
                  <div>
                    <span class="text-[10px] text-gray-400 font-bold uppercase">Side / Soup</span>
                    <p class="font-semibold text-gray-800">{{ selectedItem.breakfastSide || 'None' }}</p>
                  </div>
                  <div class="sm:col-span-3 pt-1 flex justify-between text-gray-500 font-medium">
                    <span>Portion: {{ selectedItem.breakfastPortion || 1.0 }}x</span>
                    <span class="font-bold text-gray-800">Cost: &#8369;{{ Number(selectedItem.breakfastCost || 0).toFixed(2) }}</span>
                  </div>
                </div>
                <p v-else class="text-xs text-gray-400 italic">No breakfast assigned for this schedule.</p>
              </div>

              <!-- Lunch Card -->
              <div class="p-3.5 rounded-xl border border-gray-100 bg-white hover:border-emerald-200 transition-colors shadow-sm">
                <div class="flex items-center justify-between mb-2 pb-2 border-b border-gray-100">
                  <div class="flex items-center space-x-2">
                    <div class="w-6 h-6 rounded-lg bg-orange-50 border border-orange-200 flex items-center justify-center text-orange-600">
                      <Sun :size="14" />
                    </div>
                    <span class="font-bold text-gray-800 text-sm">Lunch</span>
                  </div>
                  <span :class="getStatusBadgeClass(selectedItem.lunchStatus)" class="inline-flex items-center space-x-1 px-2.5 py-0.5 rounded-full text-xs font-bold">
                    <component :is="getStatusIcon(selectedItem.lunchStatus)" :size="12" />
                    <span>{{ getStatusLabel(selectedItem.lunchStatus) }}</span>
                  </span>
                </div>
                <div v-if="hasMeal(selectedItem.lunch)" class="grid grid-cols-2 sm:grid-cols-3 gap-2 text-xs">
                  <div>
                    <span class="text-[10px] text-gray-400 font-bold uppercase">Carbohydrate</span>
                    <p class="font-semibold text-gray-800">{{ selectedItem.lunchCarb || 'None' }}</p>
                  </div>
                  <div>
                    <span class="text-[10px] text-gray-400 font-bold uppercase">Protein / Viand</span>
                    <p class="font-semibold text-gray-800">{{ selectedItem.lunchProtein || 'None' }}</p>
                  </div>
                  <div>
                    <span class="text-[10px] text-gray-400 font-bold uppercase">Side / Soup</span>
                    <p class="font-semibold text-gray-800">{{ selectedItem.lunchSide || 'None' }}</p>
                  </div>
                  <div class="sm:col-span-3 pt-1 flex justify-between text-gray-500 font-medium">
                    <span>Portion: {{ selectedItem.lunchPortion || 1.0 }}x</span>
                    <span class="font-bold text-gray-800">Cost: &#8369;{{ Number(selectedItem.lunchCost || 0).toFixed(2) }}</span>
                  </div>
                </div>
                <p v-else class="text-xs text-gray-400 italic">No lunch assigned for this schedule.</p>
              </div>

              <!-- Dinner Card -->
              <div class="p-3.5 rounded-xl border border-gray-100 bg-white hover:border-emerald-200 transition-colors shadow-sm">
                <div class="flex items-center justify-between mb-2 pb-2 border-b border-gray-100">
                  <div class="flex items-center space-x-2">
                    <div class="w-6 h-6 rounded-lg bg-indigo-50 border border-indigo-200 flex items-center justify-center text-indigo-600">
                      <Moon :size="14" />
                    </div>
                    <span class="font-bold text-gray-800 text-sm">Dinner</span>
                  </div>
                  <span :class="getStatusBadgeClass(selectedItem.dinnerStatus)" class="inline-flex items-center space-x-1 px-2.5 py-0.5 rounded-full text-xs font-bold">
                    <component :is="getStatusIcon(selectedItem.dinnerStatus)" :size="12" />
                    <span>{{ getStatusLabel(selectedItem.dinnerStatus) }}</span>
                  </span>
                </div>
                <div v-if="hasMeal(selectedItem.dinner)" class="grid grid-cols-2 sm:grid-cols-3 gap-2 text-xs">
                  <div>
                    <span class="text-[10px] text-gray-400 font-bold uppercase">Carbohydrate</span>
                    <p class="font-semibold text-gray-800">{{ selectedItem.dinnerCarb || 'None' }}</p>
                  </div>
                  <div>
                    <span class="text-[10px] text-gray-400 font-bold uppercase">Protein / Viand</span>
                    <p class="font-semibold text-gray-800">{{ selectedItem.dinnerProtein || 'None' }}</p>
                  </div>
                  <div>
                    <span class="text-[10px] text-gray-400 font-bold uppercase">Side / Soup</span>
                    <p class="font-semibold text-gray-800">{{ selectedItem.dinnerSide || 'None' }}</p>
                  </div>
                  <div class="sm:col-span-3 pt-1 flex justify-between text-gray-500 font-medium">
                    <span>Portion: {{ selectedItem.dinnerPortion || 1.0 }}x</span>
                    <span class="font-bold text-gray-800">Cost: &#8369;{{ Number(selectedItem.dinnerCost || 0).toFixed(2) }}</span>
                  </div>
                </div>
                <p v-else class="text-xs text-gray-400 italic">No dinner assigned for this schedule.</p>
              </div>
            </div>

            <!-- Feeding Instructions & Notes -->
            <div v-if="selectedItem.feedingInstructions" class="p-4 rounded-xl bg-amber-50/70 border border-amber-200">
              <span class="block text-[10px] font-bold text-amber-900 uppercase mb-1">Feeding Instructions & Logistics</span>
              <p class="text-xs text-amber-900">{{ selectedItem.feedingInstructions }}</p>
            </div>

            <!-- Total Cost Summary -->
            <div class="flex items-center justify-between p-4 bg-emerald-50/60 rounded-xl border border-emerald-200">
              <span class="font-bold text-emerald-900">Total Patient-Day Meal Cost</span>
              <span class="text-lg font-extrabold text-emerald-800">&#8369;{{ Number(selectedItem.totalCost || 0).toFixed(2) }}</span>
            </div>
          </div>

          <!-- Modal Footer -->
          <div class="p-4 border-t border-gray-100 bg-gray-50 flex justify-end">
            <button
              @click="closeModal"
              class="px-5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-bold shadow-sm transition-all"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </transition>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue';
import { useDataStore, getLocalDateStr } from '@/stores/dataStore';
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

const isRefreshing = ref(false);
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
  if (count === 3) return 'bg-emerald-500';
  if (count === 2) return 'bg-blue-500';
  if (count === 1) return 'bg-amber-500';
  return 'bg-gray-300';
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
  const clean = dateString.split('T')[0];
  const parts = clean.split('-');
  if (parts.length === 3) {
    const y = parseInt(parts[0], 10);
    const m = parseInt(parts[1], 10) - 1;
    const d = parseInt(parts[2], 10);
    return new Date(y, m, d).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  }
  return dateString;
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

  const csvContent = [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.setAttribute('href', url);
  link.setAttribute('download', `Meal_Service_History_${todayLocal}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

function printReport() {
  window.print();
}
</script>

<style scoped>
@media print {
  body {
    background: white !important;
  }
}
</style>
