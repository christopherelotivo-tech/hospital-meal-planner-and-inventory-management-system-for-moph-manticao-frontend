<template>
  <div class="space-y-6 w-full max-w-full overflow-x-hidden pb-8">
    
    <!-- Zone 1: Top Context Header -->
    <div class="w-full rounded-2xl shadow-sm px-6 py-8 flex justify-between items-center text-white mb-6 bg-gradient-to-r from-orange-600 to-red-500">
      <div>
        <h2 class="text-2xl font-semibold tracking-tight">{{ greeting }}, Kitchen Staff {{ authStore.currentUser?.name ? authStore.currentUser.name : '' }}!</h2>
        <p class="text-orange-100 text-sm mt-1">Shift: Morning</p>
      </div>
      <div class="text-right hidden sm:block">
        <p class="text-xs uppercase tracking-wider text-orange-100 font-semibold">{{ currentDate }}</p>
        <p class="text-2xl font-bold font-mono tracking-tight mt-1 text-white flex items-center justify-end space-x-2">
          <Clock :size="20" class="text-orange-100" />
          <span>{{ currentTime }}</span>
        </p>
      </div>
    </div>

    <!-- Zone 2: KPI & Census Metric Cards -->
    <div class="grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-6">
      
      <!-- Card 1: Meal Production Headcount -->
      <div class="bg-orange-50/35 rounded-xl shadow-sm border border-orange-200/70 p-5 flex flex-col justify-center">
        <p class="text-sm font-semibold text-slate-500 uppercase tracking-wider mb-2">Meal Production Headcount</p>
        <div class="flex items-center space-x-2 md:space-x-4 mt-2">
          <div class="text-center">
            <p class="text-xs text-slate-500 mb-1">Breakfast</p>
            <h3 class="text-xl font-bold text-slate-800">{{ breakfastCount }}</h3>
          </div>
          <div class="h-8 w-px bg-orange-200/70"></div>
          <div class="text-center">
            <p class="text-xs text-slate-500 mb-1">Lunch</p>
            <h3 class="text-xl font-bold text-slate-800">{{ lunchCount }}</h3>
          </div>
          <div class="h-8 w-px bg-orange-200/70"></div>
          <div class="text-center">
            <p class="text-xs text-slate-500 mb-1">Dinner</p>
            <h3 class="text-xl font-bold text-slate-800">{{ dinnerCount }}</h3>
          </div>
        </div>
      </div>

      <!-- Card 2: In Progress -->
      <div class="bg-amber-50/35 rounded-xl shadow-sm border border-amber-200/70 p-5 flex flex-col justify-center">
        <div class="flex items-center justify-between">
          <div>
            <p class="text-sm font-semibold text-slate-500 uppercase tracking-wider mb-2">In Progress</p>
            <h3 class="text-3xl font-bold text-amber-600">{{ inProgressCount }}</h3>
            <p class="text-xs text-slate-400 mt-1">Meals being prepped</p>
          </div>
          <div class="w-12 h-12 rounded-full bg-white/90 border border-amber-100 flex items-center justify-center text-amber-500">
            <Clock :size="24" />
          </div>
        </div>
      </div>

      <!-- Card 3: Completed -->
      <div class="bg-emerald-50/35 rounded-xl shadow-sm border border-emerald-200/70 p-5 flex flex-col justify-center">
        <div class="flex items-center justify-between">
          <div>
            <p class="text-sm font-semibold text-slate-500 uppercase tracking-wider mb-2">Completed</p>
            <h3 class="text-3xl font-bold text-emerald-600">{{ completedCount }}</h3>
            <p class="text-xs text-slate-400 mt-1">Ready for dispatch</p>
          </div>
          <div class="w-12 h-12 rounded-full bg-white/90 border border-emerald-100 flex items-center justify-center text-emerald-500">
            <CheckCircle :size="24" />
          </div>
        </div>
      </div>

    </div>

    <!-- Zone 3: Quick Actions Row -->
    <div class="flex flex-wrap gap-3 mt-6">
      <button @click="openPrepSheetModal" class="px-5 py-2.5 rounded-xl text-white font-medium shadow-sm hover:shadow-md transition-all active:scale-95 bg-orange-600 hover:bg-orange-700 flex items-center space-x-2 cursor-pointer">
        <Printer :size="18" />
        <span>Print Kitchen Prep Sheet</span>
      </button>
      <button
        type="button"
        @click="downloadPrepSheetPdf(true)"
        :disabled="isGeneratingPdf"
        class="px-5 py-2.5 rounded-xl text-orange-700 font-semibold shadow-sm hover:shadow-md transition-all bg-white hover:bg-orange-50 border border-orange-300 flex items-center space-x-2 cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
        title="Download Daily Kitchen Prep Sheet as PDF"
      >
        <Loader2 v-if="isGeneratingPdf" :size="18" class="animate-spin" />
        <Download v-else :size="18" />
        <span>{{ isGeneratingPdf ? 'Generating PDF...' : 'Download PDF' }}</span>
      </button>
    </div>

    <!-- Zone 4: Primary Content Grid Workspace -->
    <div class="flex flex-col gap-6 mt-6">
      <!-- Purchasing Dependency Banner (Collapsible Dropdown, Collapsed by Default) -->
      <div
        v-if="!isInitialLoading && !purchasingComplete && (breakfastPendingCount > 0 || lunchPendingCount > 0 || dinnerPendingCount > 0)"
        class="bg-amber-50 border border-amber-200 rounded-xl shadow-sm overflow-hidden transition-all"
      >
        <button
          type="button"
          @click="isWaitingBannerExpanded = !isWaitingBannerExpanded"
          :aria-expanded="isWaitingBannerExpanded"
          class="w-full p-4 flex items-center justify-between text-left cursor-pointer hover:bg-amber-100/70 transition-colors"
          :class="{ 'border-b border-amber-200 bg-amber-100/60': isWaitingBannerExpanded }"
        >
          <div class="flex items-center space-x-2.5 text-amber-800">
            <AlertTriangle class="text-amber-500 shrink-0" :size="19" />
            <h4 class="font-bold text-sm sm:text-base">
              {{ pendingMarketListItems.length > 0
                ? `Waiting for Ingredients — ${pendingMarketListItems.length} Pending on Today's Market List`
                : `Waiting for Ingredients — ${insufficientStockItems.length} Insufficient Stock` }}
            </h4>
          </div>
          <div class="flex items-center space-x-1.5 text-amber-700 shrink-0 ml-3">
            <ChevronUp v-if="isWaitingBannerExpanded" :size="18" />
            <ChevronDown v-else :size="18" />
          </div>
        </button>

        <div v-show="isWaitingBannerExpanded" class="p-4 bg-white">
          <p class="text-sm text-amber-800">
            <template v-if="pendingMarketListItems.length > 0">
              {{ hasAnyPurchaseToday
                ? "Today's Market List in the Purchasing Portal still has pending items. Production cannot be completed until all required market purchases are logged."
                : "The Purchasing Officer has not completed logging purchases for today's menu. Production cannot be completed until all required ingredients arrive." }}
            </template>
            <template v-else>
              Some required ingredients do not have enough stock on hand in inventory to complete today's meal production.
            </template>
          </p>
          <div v-if="pendingMarketListItems.length > 0" class="flex flex-wrap gap-1.5 mt-3">
            <span
              v-for="item in pendingMarketListItems"
              :key="item.key"
              class="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold bg-amber-100 text-amber-800 border border-amber-200"
            >
              Pending Purchase: {{ item.name }} ({{ item.quantity.toFixed(2) }}{{ item.unit ? ` ${item.unit}` : '' }})
            </span>
          </div>
          <div v-else-if="insufficientStockItems.length > 0" class="flex flex-wrap gap-1.5 mt-3">
            <span
              v-for="item in insufficientStockItems"
              :key="item.key"
              class="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold bg-red-100 text-red-800 border border-red-200"
            >
              Insufficient: {{ item.name }} ({{ item.onHand.toFixed(2) }} / {{ item.required.toFixed(2) }}{{ item.unit ? ` ${item.unit}` : '' }})
            </span>
          </div>
        </div>
      </div>
      
      <!-- Breakfast Orders -->
      <div class="bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden">
        <div class="bg-orange-50 border-b border-orange-100 p-5 flex items-center justify-between">
          <div class="flex items-center space-x-3">
            <div class="w-10 h-10 bg-orange-100 rounded-lg flex items-center justify-center text-orange-600">
              <span class="text-xl">🍳</span>
            </div>
            <div>
              <h3 class="font-bold text-slate-800 text-lg">Breakfast Orders</h3>
              <p class="text-xs text-slate-500">{{ breakfastCompleted ? 'All completed' : '1 pending order' }}</p>
            </div>
          </div>
          <div class="text-right">
            <p class="text-xs text-slate-500 uppercase font-semibold">Servings</p>
            <p class="text-2xl font-bold text-orange-600">{{ breakfastCount }}</p>
          </div>
        </div>
        <div class="p-5" :class="{ 'bg-slate-50': breakfastCompleted }">
          
          <div v-if="!breakfastCompleted" class="flex flex-col p-4 border border-slate-200 rounded-lg bg-white shadow-sm transition-colors" :class="purchasingComplete && breakfastCount > 0 ? 'hover:border-orange-300 cursor-pointer' : 'opacity-75 cursor-not-allowed'" @click="purchasingComplete && breakfastCount > 0 && markBreakfastComplete()">
            <div class="flex items-start justify-between">
              <div class="flex items-center space-x-4">
                <div class="w-6 h-6 rounded border-2 border-slate-300 flex items-center justify-center group-hover:border-orange-500 transition-colors mt-0.5"></div>
                <div>
                  <h4 class="font-bold text-slate-800">Breakfast Preparation</h4>
                  <p class="text-xs" :class="purchasingComplete ? 'text-slate-500' : 'text-amber-600 font-medium'">{{ purchasingComplete ? 'Click to mark complete' : "Locked until all Today's Market List purchases are completed" }}</p>
                </div>
              </div>
              <span class="text-sm font-semibold text-slate-500">{{ breakfastCount }} Total Patients</span>
            </div>
            <div class="mt-4 pl-10 space-y-1.5">
              <div v-for="dish in breakfastMenu" :key="dish.name" class="flex justify-between items-center bg-orange-50/50 border border-orange-100 p-2 rounded-md">
                <span class="text-sm font-semibold text-slate-700">{{ dish.name }}</span>
                <span class="text-sm font-bold text-orange-600">{{ dish.totalServings.toFixed(1) }} <span class="text-[10px] font-medium text-slate-500 uppercase">servings</span></span>
              </div>
              <div v-if="breakfastMenu.length === 0" class="text-sm text-slate-500 italic p-2">No menu assigned.</div>
            </div>
          </div>
          
          <div v-else class="flex flex-col p-4 border border-green-200 rounded-lg bg-green-50 shadow-sm">
            <div class="flex items-center space-x-4">
              <div class="w-6 h-6 rounded bg-green-500 flex items-center justify-center text-white shrink-0">
                <CheckCircle :size="16" />
              </div>
              <div class="flex-1">
                <div class="flex items-center space-x-2">
                  <h4 class="font-bold text-slate-700">Breakfast Preparation</h4>
                  <span class="text-[10px] bg-green-200 text-green-800 px-2 py-0.5 rounded uppercase font-bold">Done</span>
                </div>
                <p class="text-sm text-slate-500 mt-0.5">{{ resolvedBreakfastTime ? `Completed at ${resolvedBreakfastTime}` : 'Completed' }}</p>
              </div>
            </div>
            
            <div class="mt-4 pl-10 space-y-1.5 opacity-80">
              <div v-for="dish in breakfastMenu" :key="dish.name" class="flex justify-between items-center bg-green-100/50 border border-green-200 p-2 rounded-md">
                <span class="text-sm font-semibold text-slate-600 line-through">{{ dish.name }}</span>
                <span class="text-sm font-bold text-green-700 line-through">{{ dish.totalServings.toFixed(1) }} <span class="text-[10px] font-medium text-slate-500 uppercase">servings</span></span>
              </div>
              <div v-if="breakfastMenu.length === 0" class="text-sm text-slate-500 italic p-2">No menu assigned.</div>
            </div>
          </div>

            <div v-if="breakfastCount > 0 && !breakfastCompleted && purchasingComplete" class="mt-4 flex justify-end">
              <button @click="markBreakfastComplete" :disabled="isProcessing" class="bg-orange-600 text-white px-5 py-2 rounded-lg font-medium shadow-sm hover:bg-orange-700 transition-colors flex items-center space-x-2 disabled:opacity-50 disabled:cursor-not-allowed">
                <CheckCircle v-if="!isProcessing" :size="18" />
                <span v-else class="w-4 h-4 rounded-full border-2 border-white border-t-transparent animate-spin"></span>
                <span>{{ isProcessing ? 'Processing...' : 'Complete Breakfast Production' }}</span>
              </button>
            </div>
            <div v-else-if="breakfastCount > 0 && breakfastCompleted" class="mt-4 text-sm text-green-700 bg-green-100 border border-green-200 p-3 rounded-lg flex items-center space-x-2">
            <CheckCircle :size="18" />
            <span>Breakfast production completed! Raw ingredients based on today's menu have been automatically deducted.</span>
          </div>
        </div>
      </div>

      <!-- Lunch Orders -->
      <div class="bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden">
        <div class="bg-blue-50 border-b border-blue-100 p-5 flex items-center justify-between">
          <div class="flex items-center space-x-3">
            <div class="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center text-blue-600">
              <span class="text-xl">🍗</span>
            </div>
            <div>
              <h3 class="font-bold text-slate-800 text-lg">Lunch Orders</h3>
              <p class="text-xs text-slate-500">{{ lunchCompleted ? 'All completed' : '1 pending order' }}</p>
            </div>
          </div>
          <div class="text-right">
            <p class="text-xs text-slate-500 uppercase font-semibold">Servings</p>
            <p class="text-2xl font-bold text-blue-600">{{ lunchCount }}</p>
          </div>
        </div>
        <div class="p-5" :class="{ 'bg-slate-50': lunchCompleted }">
          
          <div v-if="!lunchCompleted" class="flex flex-col p-4 border border-slate-200 rounded-lg bg-white shadow-sm transition-colors" :class="purchasingComplete && lunchCount > 0 ? 'hover:border-blue-300 cursor-pointer' : 'opacity-75 cursor-not-allowed'" @click="purchasingComplete && lunchCount > 0 && markLunchComplete()">
            <div class="flex items-start justify-between">
              <div class="flex items-center space-x-4">
                <div class="w-6 h-6 rounded border-2 border-slate-300 flex items-center justify-center group-hover:border-blue-500 transition-colors mt-0.5"></div>
                <div>
                  <h4 class="font-bold text-slate-800">Lunch Preparation</h4>
                  <p class="text-xs" :class="purchasingComplete ? 'text-slate-500' : 'text-amber-600 font-medium'">{{ purchasingComplete ? 'Click to mark complete' : "Locked until all Today's Market List purchases are completed" }}</p>
                </div>
              </div>
              <span class="text-sm font-semibold text-slate-500">{{ lunchCount }} Total Patients</span>
            </div>
            <div class="mt-4 pl-10 space-y-1.5">
              <div v-for="dish in lunchMenu" :key="dish.name" class="flex justify-between items-center bg-blue-50/50 border border-blue-100 p-2 rounded-md">
                <span class="text-sm font-semibold text-slate-700">{{ dish.name }}</span>
                <span class="text-sm font-bold text-blue-600">{{ dish.totalServings.toFixed(1) }} <span class="text-[10px] font-medium text-slate-500 uppercase">servings</span></span>
              </div>
              <div v-if="lunchMenu.length === 0" class="text-sm text-slate-500 italic p-2">No menu assigned.</div>
            </div>
          </div>
          
          <div v-else class="flex flex-col p-4 border border-green-200 rounded-lg bg-green-50 shadow-sm">
            <div class="flex items-center space-x-4">
              <div class="w-6 h-6 rounded bg-green-500 flex items-center justify-center text-white shrink-0">
                <CheckCircle :size="16" />
              </div>
              <div class="flex-1">
                <div class="flex items-center space-x-2">
                  <h4 class="font-bold text-slate-700">Lunch Preparation</h4>
                  <span class="text-[10px] bg-green-200 text-green-800 px-2 py-0.5 rounded uppercase font-bold">Done</span>
                </div>
                <p class="text-sm text-slate-500 mt-0.5">{{ resolvedLunchTime ? `Completed at ${resolvedLunchTime}` : 'Completed' }}</p>
              </div>
            </div>
            
            <div class="mt-4 pl-10 space-y-1.5 opacity-80">
              <div v-for="dish in lunchMenu" :key="dish.name" class="flex justify-between items-center bg-green-100/50 border border-green-200 p-2 rounded-md">
                <span class="text-sm font-semibold text-slate-600 line-through">{{ dish.name }}</span>
                <span class="text-sm font-bold text-green-700 line-through">{{ dish.totalServings.toFixed(1) }} <span class="text-[10px] font-medium text-slate-500 uppercase">servings</span></span>
              </div>
              <div v-if="lunchMenu.length === 0" class="text-sm text-slate-500 italic p-2">No menu assigned.</div>
            </div>
          </div>

            <div v-if="lunchCount > 0 && !lunchCompleted && purchasingComplete" class="mt-4 flex justify-end">
              <button @click="markLunchComplete" :disabled="isProcessing" class="bg-blue-600 text-white px-5 py-2 rounded-lg font-medium shadow-sm hover:bg-blue-700 transition-colors flex items-center space-x-2 disabled:opacity-50 disabled:cursor-not-allowed">
                <CheckCircle v-if="!isProcessing" :size="18" />
                <span v-else class="w-4 h-4 rounded-full border-2 border-white border-t-transparent animate-spin"></span>
                <span>{{ isProcessing ? 'Processing...' : 'Complete Lunch Production' }}</span>
              </button>
            </div>
            <div v-else-if="lunchCount > 0 && lunchCompleted" class="mt-4 text-sm text-green-700 bg-green-100 border border-green-200 p-3 rounded-lg flex items-center space-x-2">
            <CheckCircle :size="18" />
            <span>Lunch production completed! Raw ingredients based on today's menu have been automatically deducted.</span>
          </div>
        </div>
      </div>

      <!-- Dinner Orders -->
      <div class="bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden">
        <div class="bg-red-50 border-b border-red-100 p-5 flex items-center justify-between">
          <div class="flex items-center space-x-3">
            <div class="w-10 h-10 bg-red-100 rounded-lg flex items-center justify-center text-red-600">
              <span class="text-xl">🍽️</span>
            </div>
            <div>
              <h3 class="font-bold text-slate-800 text-lg">Dinner Orders</h3>
              <p class="text-xs text-slate-500">{{ dinnerCompleted ? 'All completed' : '1 pending order' }}</p>
            </div>
          </div>
          <div class="text-right">
            <p class="text-xs text-slate-500 uppercase font-semibold">Servings</p>
            <p class="text-2xl font-bold text-red-600">{{ dinnerCount }}</p>
          </div>
        </div>
        <div class="p-5" :class="{ 'bg-slate-50': dinnerCompleted }">
          
          <div v-if="!dinnerCompleted" class="flex flex-col p-4 border border-slate-200 rounded-lg bg-white shadow-sm transition-colors" :class="purchasingComplete && dinnerCount > 0 ? 'hover:border-red-300 cursor-pointer' : 'opacity-75 cursor-not-allowed'" @click="purchasingComplete && dinnerCount > 0 && markDinnerComplete()">
            <div class="flex items-start justify-between">
              <div class="flex items-center space-x-4">
                <div class="w-6 h-6 rounded border-2 border-slate-300 flex items-center justify-center group-hover:border-red-500 transition-colors mt-0.5"></div>
                <div>
                  <h4 class="font-bold text-slate-800">Dinner Preparation</h4>
                  <p class="text-xs" :class="purchasingComplete ? 'text-slate-500' : 'text-amber-600 font-medium'">{{ purchasingComplete ? 'Click to mark complete' : "Locked until all Today's Market List purchases are completed" }}</p>
                </div>
              </div>
              <span class="text-sm font-semibold text-slate-500">{{ dinnerCount }} Total Patients</span>
            </div>
            <div class="mt-4 pl-10 space-y-1.5">
              <div v-for="dish in dinnerMenu" :key="dish.name" class="flex justify-between items-center bg-red-50/50 border border-red-100 p-2 rounded-md">
                <span class="text-sm font-semibold text-slate-700">{{ dish.name }}</span>
                <span class="text-sm font-bold text-red-600">{{ dish.totalServings.toFixed(1) }} <span class="text-[10px] font-medium text-slate-500 uppercase">servings</span></span>
              </div>
              <div v-if="dinnerMenu.length === 0" class="text-sm text-slate-500 italic p-2">No menu assigned.</div>
            </div>
          </div>
          
          <div v-else class="flex flex-col p-4 border border-green-200 rounded-lg bg-green-50 shadow-sm">
            <div class="flex items-center space-x-4">
              <div class="w-6 h-6 rounded bg-green-500 flex items-center justify-center text-white shrink-0">
                <CheckCircle :size="16" />
              </div>
              <div class="flex-1">
                <div class="flex items-center space-x-2">
                  <h4 class="font-bold text-slate-700">Dinner Preparation</h4>
                  <span class="text-[10px] bg-green-200 text-green-800 px-2 py-0.5 rounded uppercase font-bold">Done</span>
                </div>
                <p class="text-sm text-slate-500 mt-0.5">{{ resolvedDinnerTime ? `Completed at ${resolvedDinnerTime}` : 'Completed' }}</p>
              </div>
            </div>
            
            <div class="mt-4 pl-10 space-y-1.5 opacity-80">
              <div v-for="dish in dinnerMenu" :key="dish.name" class="flex justify-between items-center bg-green-100/50 border border-green-200 p-2 rounded-md">
                <span class="text-sm font-semibold text-slate-600 line-through">{{ dish.name }}</span>
                <span class="text-sm font-bold text-green-700 line-through">{{ dish.totalServings.toFixed(1) }} <span class="text-[10px] font-medium text-slate-500 uppercase">servings</span></span>
              </div>
              <div v-if="dinnerMenu.length === 0" class="text-sm text-slate-500 italic p-2">No menu assigned.</div>
            </div>
          </div>

            <div v-if="dinnerCount > 0 && !dinnerCompleted && purchasingComplete" class="mt-4 flex justify-end">
              <button @click="markDinnerComplete" :disabled="isProcessing" class="bg-indigo-600 text-white px-5 py-2 rounded-lg font-medium shadow-sm hover:bg-indigo-700 transition-colors flex items-center space-x-2 disabled:opacity-50 disabled:cursor-not-allowed">
                <CheckCircle v-if="!isProcessing" :size="18" />
                <span v-else class="w-4 h-4 rounded-full border-2 border-white border-t-transparent animate-spin"></span>
                <span>{{ isProcessing ? 'Processing...' : 'Complete Dinner Production' }}</span>
              </button>
            </div>
            <div v-else-if="dinnerCount > 0 && dinnerCompleted" class="mt-4 text-sm text-green-700 bg-green-100 border border-green-200 p-3 rounded-lg flex items-center space-x-2">
            <CheckCircle :size="18" />
            <span>Dinner production completed! Raw ingredients based on today's menu have been automatically deducted.</span>
          </div>
        </div>
      </div>
    </div>
    <!-- ═══════════════════════════════════════════════════════ -->
    <!-- Kitchen Prep Sheet Modal -->
    <!-- ═══════════════════════════════════════════════════════ -->
    <transition name="fade">
      <div v-if="isPrepSheetModalOpen" class="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
        <div class="bg-white rounded-2xl shadow-2xl w-full max-w-lg flex flex-col overflow-hidden" @click.stop>
          <div class="p-5 border-b border-gray-100 flex justify-between items-center bg-orange-50">
            <div>
              <h2 class="text-lg font-bold text-gray-900">Daily Kitchen Prep Sheet</h2>
              <p class="text-sm text-gray-500">Aggregated pull list for today's production ({{ currentDate }})</p>
            </div>
            <button @click="isPrepSheetModalOpen = false" class="text-gray-400 hover:text-gray-600"><X :size="22" /></button>
          </div>
          
          <div class="p-6 bg-white flex-1 overflow-y-auto max-h-[60vh]">
            <!-- Menu / Dish Checklist -->
            <div class="flex items-center justify-between mb-4 border-b border-gray-100 pb-2 mt-2">
              <h3 class="text-xs font-bold text-gray-500 uppercase tracking-wider">Menu Cooking Checklist</h3>
              <span class="text-xs font-semibold bg-gray-100 text-gray-600 px-2 py-1 rounded">{{ aggregatedDishes.length }} Dishes to Cook</span>
            </div>
            
            <div v-if="aggregatedDishes.length > 0" class="space-y-2 mb-8">
              <div v-for="(dish, idx) in aggregatedDishes" :key="'dish'+idx" class="flex items-center justify-between p-3 border border-gray-200 rounded-lg bg-white shadow-sm hover:border-blue-200 transition-colors">
                <div>
                  <span class="font-bold text-gray-800 text-sm block">{{ dish.name }}</span>
                  <span class="text-xs text-blue-600 font-semibold uppercase">{{ dish.meal }}</span>
                </div>
                <div class="text-right">
                  <span class="font-bold text-lg text-gray-900">{{ formatServingsNumber(dish.totalServings) }}</span>
                  <span class="text-gray-500 text-xs ml-1 font-semibold uppercase tracking-wider">{{ Number(dish.totalServings.toFixed(1)) === 1 ? 'Serving' : 'Servings' }}</span>
                </div>
              </div>
            </div>
            
            <div v-else class="text-center py-6 border border-dashed border-gray-200 rounded-lg mb-8">
              <p class="text-sm text-gray-500">No dishes assigned yet.</p>
            </div>

            <!-- Ingredient Pull Checklist -->
            <div class="flex items-center justify-between mb-4 border-b border-gray-100 pb-2">
              <h3 class="text-xs font-bold text-gray-500 uppercase tracking-wider">Ingredient Pull Checklist (Pantry)</h3>
              <span class="text-xs font-semibold bg-gray-100 text-gray-600 px-2 py-1 rounded">{{ totalPatientsToPrep }} Patients</span>
            </div>
            
            <div v-if="aggregatedIngredients.length > 0" class="space-y-2">
              <div v-for="(ing, idx) in aggregatedIngredients" :key="idx" class="flex items-center justify-between p-3 border border-gray-200 rounded-lg" :class="{'bg-red-50 border-red-200': ing.isLowStock}">
                <div>
                  <span class="font-semibold text-gray-800 text-sm block">{{ ing.name }}</span>
                  <span class="text-[11px]" :class="ing.isLowStock ? 'text-red-600 font-semibold' : 'text-gray-400'">
                    {{ ing.invItem ? `On hand: ${Number(ing.invItem.quantity || 0).toFixed(2)} ${ing.unit}` : 'Not in inventory' }}{{ ing.isInsufficient ? ' • INSUFFICIENT STOCK' : (ing.isLowStock ? ' • LOW STOCK' : '') }}
                  </span>
                </div>
                <div class="text-right">
                  <span class="font-bold text-gray-900">{{ ing.totalQty.toFixed(2) }}</span>
                  <span class="text-gray-500 text-xs ml-1">{{ ing.unit }}</span>
                </div>
              </div>
            </div>
            
            <div v-else class="text-center py-6 border border-dashed border-gray-200 rounded-lg">
              <p class="text-sm text-gray-500">No ingredients required or meals not dispatched yet.</p>
            </div>

            <div v-if="hasLowStock" class="mt-4 p-3 bg-red-50 border border-red-200 rounded-lg flex items-start space-x-2">
              <AlertTriangle :size="16" class="text-red-600 mt-0.5 shrink-0" />
              <p class="text-xs text-red-700 font-semibold leading-relaxed">
                ⚠️ WARNING: Inventory for some items is Low. Request stock from Purchasing immediately.
              </p>
            </div>
          </div>
          
          <div class="p-4 border-t border-gray-100 flex flex-wrap justify-end items-center bg-gray-50 gap-2.5">
            <button @click="isPrepSheetModalOpen = false" class="px-4 py-2 bg-white border border-gray-200 text-gray-700 rounded-lg text-sm font-semibold hover:bg-gray-50 transition-colors cursor-pointer">Close</button>
            <PrintDownloadActions
              print-label="Print Sheet"
              download-label="Download PDF"
              print-tooltip="Print Daily Kitchen Prep Sheet"
              download-tooltip="Download Daily Kitchen Prep Sheet as PDF"
              theme="orange"
              size="sm"
              :loading="isGeneratingPdf"
              @print="printPrepSheet"
              @download="downloadPrepSheetPdf(false)"
            />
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
import { CalendarClock, ChefHat, CheckCircle, Printer, Download, Loader2, X, AlertTriangle, Clock, ChevronDown, ChevronUp } from 'lucide-vue-next';
import { useRealtimeClock } from '@/composables/useRealtimeClock';
import { useDialog } from '@/composables/useDialog';
import PrintDownloadActions from '@/components/common/PrintDownloadActions.vue';
import ToastNotification from '@/components/common/ToastNotification.vue';
import { exportKitchenPrepSheetPdf } from '@/utils/pdfDocuments';

const dataStore = useDataStore();
const authStore = useAuthStore();
const dialog = useDialog();
const { currentDate, currentTime, greeting } = useRealtimeClock();
const isProcessing = ref(false);
const isInitialLoading = ref(true);
const isWaitingBannerExpanded = ref(false);

onMounted(async () => {
  try {
    await Promise.all([
      dataStore.fetchPatients(),
      dataStore.fetchMealAssignments(getLocalDateStr()),
      dataStore.fetchIngredients(),
      dataStore.fetchDishes(),
      dataStore.fetchStockMovementLogs(),
      dataStore.fetchPurchaseHistory(),
      dataStore.fetchBackflushHistory()
    ]);
  } finally {
    isInitialLoading.value = false;
  }
});

// Active patients and assignments
const activePatients = computed(() => dataStore.patients.filter(p => p.status === 'Active' && p.admissionType !== 'Outpatient'));
const todayStr = getLocalDateStr();

const breakfastCount = computed(() => {
  return todaysAssignments.value.filter(m => m.breakfastStatus !== 'cancelled' && m.breakfast && m.breakfast !== 'None Assigned').length;
});

const lunchCount = computed(() => {
  return todaysAssignments.value.filter(m => m.lunchStatus !== 'cancelled' && m.lunch && m.lunch !== 'None Assigned').length;
});

const dinnerCount = computed(() => {
  return todaysAssignments.value.filter(m => m.dinnerStatus !== 'cancelled' && m.dinner && m.dinner !== 'None Assigned').length;
});

const breakfastPendingCount = computed(() => {
  return todaysAssignments.value.filter(m => m.breakfastStatus !== 'cancelled' && m.breakfastStatus !== 'ready' && m.breakfastStatus !== 'served' && m.breakfast && m.breakfast !== 'None Assigned').length;
});

const lunchPendingCount = computed(() => {
  return todaysAssignments.value.filter(m => m.lunchStatus !== 'cancelled' && m.lunchStatus !== 'ready' && m.lunchStatus !== 'served' && m.lunch && m.lunch !== 'None Assigned').length;
});

const dinnerPendingCount = computed(() => {
  return todaysAssignments.value.filter(m => m.dinnerStatus !== 'cancelled' && m.dinnerStatus !== 'ready' && m.dinnerStatus !== 'served' && m.dinner && m.dinner !== 'None Assigned').length;
});

// True if at least one purchase or stock-in was logged today (used for accurate status banner messaging)
const hasAnyPurchaseToday = computed(() => {
  const hasPo = (dataStore.purchaseOrders || []).some(po => {
    if (!po || !(po.date || po.purchased_at)) return false;
    return getLocalDateStr(new Date(po.date || po.purchased_at)) === todayStr;
  });
  if (hasPo) return true;

  return (dataStore.stockMovementLogs || []).some(log => {
    if (!log || !(log.timestamp || log.createdAt)) return false;
    return getLocalDateStr(new Date(log.timestamp || log.createdAt)) === todayStr && log.action === 'Stock In';
  });
});

const hasAssignedDishesToday = computed(() => {
  return (dataStore.mealAssignments || []).some(ma => {
    if (!ma || ma.date !== todayStr || ma.status === 'pending' || ma.status === 'cancelled') return false;
    const uncompletedSlots = [];
    if (ma.breakfastStatus !== 'cancelled' && ma.breakfastStatus !== 'ready' && ma.breakfastStatus !== 'served') {
      uncompletedSlots.push(ma.breakfastCarb, ma.breakfastProtein, ma.breakfastSide);
    }
    if (ma.lunchStatus !== 'cancelled' && ma.lunchStatus !== 'ready' && ma.lunchStatus !== 'served') {
      uncompletedSlots.push(ma.lunchCarb, ma.lunchProtein, ma.lunchSide);
    }
    if (ma.dinnerStatus !== 'cancelled' && ma.dinnerStatus !== 'ready' && ma.dinnerStatus !== 'served') {
      uncompletedSlots.push(ma.dinnerCarb, ma.dinnerProtein, ma.dinnerSide);
    }
    return uncompletedSlots.some(d => d && d !== 'None' && d !== 'None Assigned');
  });
});

// Evaluate Today's Market List items (aligned with PurchasingOfficerDashboard Today's Market List)
const marketReadinessState = computed(() => {
  const todayActiveAssignments = (dataStore.mealAssignments || []).filter(
    ma => ma && ma.date === todayStr && ma.status !== 'pending' && ma.status !== 'cancelled'
  );

  if (todayActiveAssignments.length === 0) {
    return { pendingItems: [], insufficientItems: [] };
  }

  const aggregation = {};

  todayActiveAssignments.forEach(ma => {
    const shiftConfigs = [
      {
        status: ma.breakfastStatus || 'pending',
        portion: parseFloat(ma.breakfastPortion || 1.0),
        dishes: [ma.breakfastCarb, ma.breakfastProtein, ma.breakfastSide]
      },
      {
        status: ma.lunchStatus || 'pending',
        portion: parseFloat(ma.lunchPortion || 1.0),
        dishes: [ma.lunchCarb, ma.lunchProtein, ma.lunchSide]
      },
      {
        status: ma.dinnerStatus || 'pending',
        portion: parseFloat(ma.dinnerPortion || 1.0),
        dishes: [ma.dinnerCarb, ma.dinnerProtein, ma.dinnerSide]
      }
    ];

    shiftConfigs.forEach(shift => {
      if (shift.status === 'cancelled') return;
      const alreadyDeducted = shift.status === 'ready' || shift.status === 'served';

      shift.dishes.forEach(dishName => {
        if (!dishName || dishName === 'None' || dishName === 'None Assigned') return;
        const dish = (dataStore.dishes || []).find(d => d.name === dishName);
        if (!dish || !Array.isArray(dish.ingredients)) return;

        dish.ingredients.forEach(ing => {
          const ingName = String(ing.name || '').trim();
          if (!ingName) return;
          const qtyRequired = parseFloat(ing.qty || 0) * shift.portion;
          if (qtyRequired <= 0) return;

          const key = ingName.toLowerCase();
          if (!aggregation[key]) {
            aggregation[key] = {
              key,
              name: ingName,
              unit: ing.unit || ing.unit_of_measurement || '',
              totalDayQty: 0,
              uncompletedQty: 0
            };
          }
          aggregation[key].totalDayQty += qtyRequired;
          if (!alreadyDeducted) {
            aggregation[key].uncompletedQty += qtyRequired;
          }
        });
      });
    });
  });

  const todayPOs = (dataStore.purchaseOrders || []).filter(po => {
    if (!po || !(po.date || po.purchased_at)) return false;
    return getLocalDateStr(new Date(po.date || po.purchased_at)) === todayStr;
  });

  const pendingItems = [];
  const insufficientItems = [];

  Object.values(aggregation).forEach(item => {
    if (item.uncompletedQty <= 0) return;

    let alreadyPurchased = false;
    let purchasedQtyToday = 0;
    todayPOs.forEach(po => {
      (po.items || []).forEach(pi => {
        if (String(pi.name || '').trim().toLowerCase() === item.key) {
          alreadyPurchased = true;
          purchasedQtyToday += parseFloat(pi.qty || 0);
        }
      });
    });

    const invItem = (dataStore.inventory || []).find(
      i => String(i.name || '').trim().toLowerCase() === item.key
    );
    const onHand = invItem ? Number(invItem.quantity || 0) : 0;
    const reorderLevel = invItem ? Number(invItem.reorderLevel || 0) : 0;
    const unit = item.unit || invItem?.unit || '';
    const needsPurchase = !invItem || (onHand - item.uncompletedQty) <= reorderLevel;

    if (needsPurchase && !alreadyPurchased) {
      pendingItems.push({
        key: item.key,
        name: item.name,
        quantity: Number(item.totalDayQty.toFixed(2)),
        unit
      });
      return;
    }

    const reqRounded = Number(item.uncompletedQty.toFixed(2));
    const totalDayRounded = Number(item.totalDayQty.toFixed(2));
    const fullMarketListPurchased = alreadyPurchased && (purchasedQtyToday + 0.01 >= totalDayRounded);

    if (!fullMarketListPurchased && (onHand + 0.01 < reqRounded)) {
      insufficientItems.push({
        key: item.key,
        name: item.name,
        onHand: Number(onHand.toFixed(2)),
        required: reqRounded,
        unit
      });
    }
  });

  return { pendingItems, insufficientItems };
});

const pendingMarketListItems = computed(() => marketReadinessState.value.pendingItems);
const insufficientStockItems = computed(() => marketReadinessState.value.insufficientItems);

// Dependency state: Purchasing is complete ONLY when:
// 1. Initial data has finished loading, AND
// 2. Every item on Today's Market List is Purchased (zero Pending Purchase items), AND
// 3. Physical inventory stock is sufficient for remaining uncompleted meal shifts
const purchasingComplete = computed(() => {
  if (isInitialLoading.value) return false;
  if (todaysAssignments.value.length === 0) return true;
  if (hasAssignedDishesToday.value && (!dataStore.dishes || dataStore.dishes.length === 0)) {
    return false;
  }
  return pendingMarketListItems.value.length === 0 && insufficientStockItems.value.length === 0;
});

// Production states
const breakfastCompleted = computed(() => {
  const assignments = todaysAssignments.value.filter(m => m.breakfastStatus !== 'cancelled' && m.breakfast && m.breakfast !== 'None Assigned');
  return assignments.length > 0 && assignments.every(m => m.breakfastStatus === 'ready' || m.breakfastStatus === 'served');
});
const breakfastTime = ref('');

const lunchCompleted = computed(() => {
  const assignments = todaysAssignments.value.filter(m => m.lunchStatus !== 'cancelled' && m.lunch && m.lunch !== 'None Assigned');
  return assignments.length > 0 && assignments.every(m => m.lunchStatus === 'ready' || m.lunchStatus === 'served');
});
const lunchTime = ref('');

const dinnerCompleted = computed(() => {
  const assignments = todaysAssignments.value.filter(m => m.dinnerStatus !== 'cancelled' && m.dinner && m.dinner !== 'None Assigned');
  return assignments.length > 0 && assignments.every(m => m.dinnerStatus === 'ready' || m.dinnerStatus === 'served');
});
const dinnerTime = ref('');

function resolveShiftCompletionTime(shiftLabel, statusField, manualTime) {
  if (manualTime) return manualTime;
  const targetName = `${shiftLabel} Production`.toLowerCase();
  const matchingHistory = (dataStore.backflushHistory || []).find(entry => {
    if (!entry) return false;
    const entryName = String(entry.mealName || entry.meal_name || '').trim().toLowerCase();
    if (entryName !== targetName) return false;
    const ts = entry.completedAt || entry.completed_at || entry.createdAt || entry.created_at;
    if (!ts) return false;
    return getLocalDateStr(new Date(ts)) === todayStr;
  });
  if (matchingHistory) {
    const ts = matchingHistory.completedAt || matchingHistory.completed_at || matchingHistory.createdAt || matchingHistory.created_at;
    const d = new Date(ts);
    if (!isNaN(d.getTime())) {
      return d.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
    }
  }
  const completedAssignments = todaysAssignments.value.filter(
    m => (m[statusField] === 'ready' || m[statusField] === 'served') && m.updatedAt
  );
  if (completedAssignments.length > 0) {
    const latest = completedAssignments
      .map(m => new Date(m.updatedAt))
      .filter(d => !isNaN(d.getTime()))
      .sort((a, b) => b - a)[0];
    if (latest) {
      return latest.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
    }
  }
  return '';
}

const resolvedBreakfastTime = computed(() => resolveShiftCompletionTime('Breakfast', 'breakfastStatus', breakfastTime.value));
const resolvedLunchTime = computed(() => resolveShiftCompletionTime('Lunch', 'lunchStatus', lunchTime.value));
const resolvedDinnerTime = computed(() => resolveShiftCompletionTime('Dinner', 'dinnerStatus', dinnerTime.value));

const inProgressCount = computed(() => {
  if (!purchasingComplete.value) return 0;
  let count = 0;
  if (!breakfastCompleted.value && breakfastCount.value > 0) count++;
  if (!lunchCompleted.value && lunchCount.value > 0) count++;
  if (!dinnerCompleted.value && dinnerCount.value > 0) count++;
  return count;
});

const completedCount = computed(() => {
  let count = 0;
  if (breakfastCompleted.value) count++;
  if (lunchCompleted.value) count++;
  if (dinnerCompleted.value) count++;
  return count;
});

function getAggregatedIngredientsForMeal(mealSlotKey) {
  const map = {};
  todaysAssignments.value.forEach(assignment => {
    const dishes = [];
    if (mealSlotKey === 'breakfast') {
      dishes.push({ name: assignment.breakfastCarb, portion: assignment.breakfastPortion || 1.0 });
      dishes.push({ name: assignment.breakfastProtein, portion: assignment.breakfastPortion || 1.0 });
      dishes.push({ name: assignment.breakfastSide, portion: assignment.breakfastPortion || 1.0 });
    } else if (mealSlotKey === 'lunch') {
      dishes.push({ name: assignment.lunchCarb, portion: assignment.lunchPortion || 1.0 });
      dishes.push({ name: assignment.lunchProtein, portion: assignment.lunchPortion || 1.0 });
      dishes.push({ name: assignment.lunchSide, portion: assignment.lunchPortion || 1.0 });
    } else if (mealSlotKey === 'dinner') {
      dishes.push({ name: assignment.dinnerCarb, portion: assignment.dinnerPortion || 1.0 });
      dishes.push({ name: assignment.dinnerProtein, portion: assignment.dinnerPortion || 1.0 });
      dishes.push({ name: assignment.dinnerSide, portion: assignment.dinnerPortion || 1.0 });
    }
    
    dishes.filter(d => d.name).forEach(item => {
      const dish = dataStore.dishes.find(d => d.name === item.name);
      if (dish && dish.ingredients) {
        dish.ingredients.forEach(ing => {
          const key = `${ing.name}_${ing.unit}`;
          if (!map[key]) {
            map[key] = {
              name: ing.name,
              unit: ing.unit,
              quantity: 0
            };
          }
          map[key].quantity += (ing.qty * item.portion);
        });
      }
    });
  });
  return Object.values(map);
}

function buildBackflushIngredientsForAssignments(assignments, mealSlotKey) {
  const ingMap = {};
  const fallbackDishes = new Set();

  assignments.forEach(assignment => {
    const slots = [];
    if (mealSlotKey === 'breakfast') {
      slots.push({ name: assignment.breakfastCarb, portion: assignment.breakfastPortion || 1.0 });
      slots.push({ name: assignment.breakfastProtein, portion: assignment.breakfastPortion || 1.0 });
      slots.push({ name: assignment.breakfastSide, portion: assignment.breakfastPortion || 1.0 });
    } else if (mealSlotKey === 'lunch') {
      slots.push({ name: assignment.lunchCarb, portion: assignment.lunchPortion || 1.0 });
      slots.push({ name: assignment.lunchProtein, portion: assignment.lunchPortion || 1.0 });
      slots.push({ name: assignment.lunchSide, portion: assignment.lunchPortion || 1.0 });
    } else if (mealSlotKey === 'dinner') {
      slots.push({ name: assignment.dinnerCarb, portion: assignment.dinnerPortion || 1.0 });
      slots.push({ name: assignment.dinnerProtein, portion: assignment.dinnerPortion || 1.0 });
      slots.push({ name: assignment.dinnerSide, portion: assignment.dinnerPortion || 1.0 });
    }

    slots.filter(s => s.name && s.name !== 'None').forEach(slot => {
      fallbackDishes.add(slot.name);
      const dish = dataStore.dishes.find(d => d.name === slot.name);
      if (dish && Array.isArray(dish.ingredients) && dish.ingredients.length > 0) {
        dish.ingredients.forEach(ing => {
          const unit = ing.unit || 'unit';
          const key = `${ing.name}_${unit}`;
          if (!ingMap[key]) {
            ingMap[key] = { name: ing.name, unit: unit, quantity: 0 };
          }
          ingMap[key].quantity += (parseFloat(ing.qty || 0) * slot.portion);
        });
      }
    });
  });

  const rawIngredients = Object.values(ingMap)
    .filter(item => item.quantity > 0)
    .map((item, i) => ({
      id: i,
      name: item.name,
      quantity: Number(item.quantity.toFixed(2)),
      unit: item.unit,
      deductedBy: 'System (Auto)'
    }));

  if (rawIngredients.length > 0) return rawIngredients;

  return Array.from(fallbackDishes).map((name, i) => ({
    id: i,
    name: name,
    quantity: assignments.length,
    unit: 'servings',
    deductedBy: 'System (Auto)'
  }));
}

// Unified atomic shift completion — replaces 4*N sequential API calls with ONE atomic batch request
async function completeShiftProduction(mealSlotKey, shiftLabel, timeRef) {
  if (!purchasingComplete.value) {
    const pendingList = pendingMarketListItems.value.map(i => i.name).join(', ');
    showToast({
      title: "Incomplete Today's Market List",
      message: pendingList
        ? `Cannot complete ${shiftLabel} production yet. Pending purchases on Today's Market List: ${pendingList}.`
        : `Cannot complete ${shiftLabel} production until all required ingredients have sufficient inventory stock.`,
      variant: 'warning'
    });
    return;
  }

  const statusField = `${mealSlotKey}Status`;
  const confirmed = await dialog.confirm({
    title: `Complete ${shiftLabel} Production?`,
    message: `Are you sure you want to mark ${shiftLabel} as completed?`,
    description: 'This will mark ready meal trays for distribution and automatically deduct required ingredients from inventory.',
    confirmText: 'Mark Completed',
    cancelText: 'Cancel',
    variant: 'primary'
  });
  if (!confirmed) return;
  isProcessing.value = true;

  try {
    // Re-sync latest purchase receipts & inventory right before completing so cross-tab changes are enforced
    await Promise.all([
      dataStore.fetchIngredients(),
      dataStore.fetchPurchaseHistory(),
      dataStore.fetchMealAssignments(todayStr)
    ]);

    if (!purchasingComplete.value) {
      const pendingList = pendingMarketListItems.value.map(i => `${i.name} (${i.quantity.toFixed(2)}${i.unit ? ` ${i.unit}` : ''})`).join(', ');
      showToast({
        title: "Incomplete Today's Market List",
        message: pendingList
          ? `Cannot complete ${shiftLabel} production yet. Today's Market List still has pending purchases: ${pendingList}.`
          : `Cannot complete ${shiftLabel} production because some required ingredients lack sufficient inventory stock.`,
        variant: 'error'
      });
      return;
    }

    const shiftAssignments = dataStore.mealAssignments.filter(
      m =>
        m.date === todayStr &&
        m.status !== 'pending' &&
        m.status !== 'cancelled' &&
        m[statusField] !== 'cancelled' &&
        m[mealSlotKey] &&
        m[mealSlotKey] !== 'None Assigned' &&
        m[statusField] !== 'ready' &&
        m[statusField] !== 'served'
    );

    if (shiftAssignments.length === 0) {
      return;
    }

    const assignmentIds = shiftAssignments.map(a => a.id);
    const result = await dataStore.batchUpdateMealAssignmentStatus(assignmentIds, 'ready', mealSlotKey);
    const succeeded = Number(result?.updated_count ?? shiftAssignments.length);
    const skipped = Number(result?.skipped_count ?? 0);

    if (succeeded > 0) {
      timeRef.value = new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
      if (result?.backflush_history_recorded) {
        dataStore.fetchBackflushHistory().catch(err => console.error(`Failed to refresh ${shiftLabel} backflush history:`, err));
      } else {
        const backflushedItems = buildBackflushIngredientsForAssignments(shiftAssignments, mealSlotKey);
        if (backflushedItems.length > 0) {
          // Fallback only if backend did not record backflush history atomically
          dataStore.addBackflushHistory({
            id: Date.now(),
            mealName: `${shiftLabel} Production`,
            completedAt: new Date().toISOString(),
            ingredients: backflushedItems
          }).catch(err => console.error(`Failed to log ${shiftLabel} backflush history:`, err));
        }
      }

      if (skipped > 0) {
        showToast({
          title: 'Production Partially Completed',
          message: `${shiftLabel} production updated ${succeeded} tray(s), while ${skipped} tray(s) were skipped or already locked.`,
          variant: 'warning'
        });
      } else {
        showToast({
          title: 'Production Batch Completed Successfully',
          message: `${shiftLabel} production completed (${succeeded} meal tray(s)) and automatic ingredient deduction recorded.`,
          variant: 'success'
        });
      }
    } else if (skipped > 0) {
      showToast({
        title: 'Production Update Failed',
        message: `Unable to complete ${shiftLabel} production because all selected trays were already locked or cancelled.`,
        variant: 'error'
      });
    }
  } catch (err) {
    console.error(`${shiftLabel} completion error:`, err);
    const serverMessage = err?.response?.data?.message;
    showToast({
      title: 'Production Update Failed',
      message: serverMessage || `Unable to complete ${shiftLabel} production. Please try again.`,
      variant: 'error'
    });
  } finally {
    isProcessing.value = false;
  }
}

// Complete Breakfast — triggers atomic JIT backflush via backend
async function markBreakfastComplete() {
  if (!purchasingComplete.value || breakfastCount.value === 0 || breakfastCompleted.value || isProcessing.value) return;
  await completeShiftProduction('breakfast', 'Breakfast', breakfastTime);
}

// Complete Lunch — triggers atomic JIT backflush via backend
async function markLunchComplete() {
  if (!purchasingComplete.value || lunchCount.value === 0 || lunchCompleted.value || isProcessing.value) return;
  await completeShiftProduction('lunch', 'Lunch', lunchTime);
}

// Complete Dinner — triggers atomic JIT backflush via backend
async function markDinnerComplete() {
  if (!purchasingComplete.value || dinnerCount.value === 0 || dinnerCompleted.value || isProcessing.value) return;
  await completeShiftProduction('dinner', 'Dinner', dinnerTime);
}

// ── Kitchen Prep Sheet Logic ──────────────────────────────────────────────
const isPrepSheetModalOpen = ref(false);

async function openPrepSheetModal() {
  isPrepSheetModalOpen.value = true;
  await Promise.all([
    dataStore.fetchPatients(),
    dataStore.fetchMealAssignments(todayStr),
    dataStore.fetchIngredients(),
    dataStore.fetchDishes()
  ]);
}

function formatServingsNumber(n) {
  const rounded = Number(Number(n || 0).toFixed(1));
  return Number.isInteger(rounded) ? String(rounded) : rounded.toFixed(1);
}

function formatServingsLabel(n) {
  const rounded = Number(Number(n || 0).toFixed(1));
  const numStr = Number.isInteger(rounded) ? String(rounded) : rounded.toFixed(1);
  return `${numStr} ${rounded === 1 ? 'serving' : 'servings'}`;
}

function escapeHtml(value) {
  return String(value ?? '').replace(/[&<>"']/g, (c) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[c]));
}

function printPrepSheet() {
  const now = new Date();
  const pad = (n) => String(n).padStart(2, '0');
  const refNo = `KPS-${now.getFullYear()}${pad(now.getMonth() + 1)}${pad(now.getDate())}`;
  const printedTime = now.toLocaleTimeString('en-PH', { hour: '2-digit', minute: '2-digit' });
  const staffName = authStore.currentUser?.name || 'Kitchen Staff';

  const dishesRows = aggregatedDishes.value.length > 0
    ? aggregatedDishes.value.map((d, idx) => `
      <tr>
        <td class="center"><span class="box">&nbsp;</span></td>
        <td class="center muted">${idx + 1}</td>
        <td><span class="shift shift-${d.meal.toLowerCase()}">${escapeHtml(d.meal)}</span></td>
        <td class="strong">${escapeHtml(d.name)}</td>
        <td class="right strong nowrap">${formatServingsLabel(d.totalServings)}</td>
      </tr>`).join('')
    : '<tr><td colspan="5" class="empty">No remaining dishes to cook for today.</td></tr>';

  const ingRows = aggregatedIngredients.value.length > 0
    ? aggregatedIngredients.value.map((i, idx) => {
        const unitLabel = i.unit ? ` ${escapeHtml(i.unit)}` : '';
        const onHandText = i.invItem
          ? `${Number(i.invItem.quantity || 0).toFixed(2)}${unitLabel}`
          : 'Not in inventory';
        const statusBadge = !i.invItem
          ? '<span class="status status-low">NOT IN STOCK</span>'
          : (i.isInsufficient
              ? '<span class="status status-low">INSUFFICIENT</span>'
              : (i.isLowStock ? '<span class="status status-low">LOW STOCK</span>' : '<span class="status status-ok">OK</span>'));
        return `
          <tr class="${i.isLowStock ? 'low-row' : ''}">
            <td class="center"><span class="box">&nbsp;</span></td>
            <td class="center muted">${idx + 1}</td>
            <td class="strong">${escapeHtml(i.name)}</td>
            <td class="right strong nowrap">${i.totalQty.toFixed(2)}${unitLabel}</td>
            <td class="right nowrap">${onHandText}</td>
            <td class="center">${statusBadge}</td>
          </tr>`;
      }).join('')
    : '<tr><td colspan="6" class="empty">No ingredients required for remaining shifts.</td></tr>';

  const shiftStatusHtml = [
    { label: 'Breakfast', done: breakfastCompleted.value, count: breakfastPendingCount.value },
    { label: 'Lunch', done: lunchCompleted.value, count: lunchPendingCount.value },
    { label: 'Dinner', done: dinnerCompleted.value, count: dinnerPendingCount.value }
  ].map(s => `<span class="pill ${s.done ? 'pill-done' : 'pill-pend'}">${s.label}: ${s.done ? 'Done' : `${s.count} to prep`}</span>`).join('');

  const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<title>Daily Kitchen Prep Sheet - ${refNo}</title>
<style>
  @page {
    size: A4 portrait;
    margin: 13mm 13mm 15mm 13mm;
    @bottom-left { content: "MOPH–Manticao • Daily Kitchen Prep Sheet • ${refNo}"; font-family: Arial, sans-serif; font-size: 7.5pt; color: #64748b; }
    @bottom-right { content: "Page " counter(page) " of " counter(pages); font-family: Arial, sans-serif; font-size: 7.5pt; color: #64748b; }
  }
  * { box-sizing: border-box; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
  html, body { margin: 0; padding: 0; }
  body { font-family: "Segoe UI", Arial, Helvetica, sans-serif; color: #1e293b; font-size: 9pt; line-height: 1.4; background: #fff; }

  .header { border-bottom: 3px solid #c2410c; padding-bottom: 10px; margin-bottom: 12px; display: flex; justify-content: space-between; align-items: flex-end; gap: 12px; }
  .header .hosp { font-size: 8pt; font-weight: 700; text-transform: uppercase; letter-spacing: 1px; color: #c2410c; }
  .header h1 { font-size: 15pt; margin: 2px 0 0; color: #0f172a; letter-spacing: .3px; }
  .header .meta-right { text-align: right; font-size: 8pt; color: #475569; }
  .header .ref { font-weight: 800; color: #0f172a; font-size: 9pt; }

  .info-bar { display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 8px; background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 6px; padding: 7px 10px; margin-bottom: 14px; font-size: 8.2pt; }
  .pills { display: flex; gap: 6px; flex-wrap: wrap; }
  .pill { padding: 2px 8px; border-radius: 10px; font-size: 7.4pt; font-weight: 700; }
  .pill-done { background: #dcfce7; color: #166534; border: 1px solid #bbf7d0; }
  .pill-pend { background: #ffedd5; color: #9a3412; border: 1px solid #fed7aa; }

  .sec-head { display: flex; justify-content: space-between; align-items: baseline; border-bottom: 1.5px solid #0f172a; padding-bottom: 3px; margin: 14px 0 7px; break-after: avoid; page-break-after: avoid; }
  .sec-head h2 { margin: 0; font-size: 10pt; text-transform: uppercase; letter-spacing: .7px; color: #0f172a; }
  .sec-head span { font-size: 7.8pt; color: #64748b; }

  table { width: 100%; border-collapse: collapse; font-size: 8.6pt; }
  thead { display: table-header-group; }
  th { background: #1e293b; color: #fff; font-size: 7.4pt; text-transform: uppercase; letter-spacing: .5px; padding: 6px 7px; text-align: left; border: 1px solid #1e293b; }
  th.center, td.center { text-align: center; }
  th.right, td.right { text-align: right; }
  td { padding: 5.5px 7px; border: 1px solid #e2e8f0; vertical-align: middle; }
  tbody tr:nth-child(even) td { background: #f8fafc; }
  tr { break-inside: avoid; page-break-inside: avoid; }
  tr.low-row td { background: #fef2f2 !important; color: #991b1b; }

  .box { display: inline-block; width: 13px; height: 13px; border: 1.5px solid #475569; border-radius: 2px; vertical-align: middle; }
  .strong { font-weight: 700; }
  .muted { color: #64748b; }
  .nowrap { white-space: nowrap; }
  .empty { text-align: center; color: #64748b; padding: 14px; font-style: italic; }

  .shift { display: inline-block; padding: 1px 7px; border-radius: 9px; font-size: 7.2pt; font-weight: 700; text-transform: uppercase; }
  .shift-breakfast { background: #fef3c7; color: #92400e; }
  .shift-lunch { background: #ffedd5; color: #9a3412; }
  .shift-dinner { background: #e0e7ff; color: #3730a3; }

  .status { display: inline-block; padding: 1px 7px; border-radius: 9px; font-size: 7pt; font-weight: 800; white-space: nowrap; }
  .status-ok { background: #dcfce7; color: #166534; }
  .status-low { background: #fee2e2; color: #991b1b; border: 1px solid #fecaca; }

  .warn-box { margin-top: 12px; padding: 8px 10px; background: #fef2f2; border: 1px solid #fecaca; border-left: 4px solid #dc2626; border-radius: 4px; color: #991b1b; font-size: 8.2pt; font-weight: 600; break-inside: avoid; }
</style>
</head>
<body>
  <div class="header">
    <div>
      <div class="hosp">Misamis Oriental Provincial Hospital – Manticao • Dietary Kitchen</div>
      <h1>Daily Kitchen Prep Sheet</h1>
    </div>
    <div class="meta-right">
      <div class="ref">${refNo}</div>
      <div>${escapeHtml(currentDate.value)} • ${escapeHtml(printedTime)}</div>
      <div>Prepared by: ${escapeHtml(staffName)}</div>
    </div>
  </div>

  <div class="info-bar">
    <div><strong>Active Dispatched Patients:</strong> ${totalPatientsToPrep.value}</div>
    <div class="pills">${shiftStatusHtml}</div>
  </div>

  <div class="sec-head">
    <h2>I. Menu Cooking Checklist</h2>
    <span>${aggregatedDishes.value.length} dish${aggregatedDishes.value.length === 1 ? '' : 'es'} for remaining uncompleted shifts</span>
  </div>
  <table>
    <thead>
      <tr>
        <th class="center" style="width:6%">[ ]</th>
        <th class="center" style="width:6%">#</th>
        <th style="width:16%">Shift</th>
        <th>Dish Name</th>
        <th class="right" style="width:20%">Total Servings</th>
      </tr>
    </thead>
    <tbody>${dishesRows}</tbody>
  </table>

  <div class="sec-head">
    <h2>II. Ingredient Pull Checklist (Pantry)</h2>
    <span>${aggregatedIngredients.value.length} raw ingredient${aggregatedIngredients.value.length === 1 ? '' : 's'} needed</span>
  </div>
  <table>
    <thead>
      <tr>
        <th class="center" style="width:6%">[ ]</th>
        <th class="center" style="width:6%">#</th>
        <th>Ingredient</th>
        <th class="right" style="width:20%">Quantity Needed</th>
        <th class="right" style="width:20%">Current Stock</th>
        <th class="center" style="width:16%">Stock Status</th>
      </tr>
    </thead>
    <tbody>${ingRows}</tbody>
  </table>

  ${hasLowStock.value ? '<div class="warn-box">LOW STOCK NOTICE: Highlighted pantry items will fall at or below their reorder level (or are missing from inventory). Coordinate with the Purchasing Officer for restocking.</div>' : ''}
</body>
</html>`;

  const iframe = document.createElement('iframe');
  iframe.setAttribute('aria-hidden', 'true');
  iframe.style.position = 'fixed';
  iframe.style.right = '0';
  iframe.style.bottom = '0';
  iframe.style.width = '0';
  iframe.style.height = '0';
  iframe.style.border = '0';
  document.body.appendChild(iframe);
  iframe.contentDocument.open();
  iframe.contentDocument.write(html);
  iframe.contentDocument.close();
  setTimeout(() => {
    iframe.contentWindow.focus();
    iframe.contentWindow.print();
    setTimeout(() => {
      if (document.body.contains(iframe)) document.body.removeChild(iframe);
    }, 1500);
  }, 200);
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

async function downloadPrepSheetPdf(refreshFirst = false) {
  if (isGeneratingPdf.value) return;
  isGeneratingPdf.value = true;

  try {
    if (refreshFirst) {
      await Promise.all([
        dataStore.fetchPatients(),
        dataStore.fetchMealAssignments(todayStr),
        dataStore.fetchIngredients(),
        dataStore.fetchDishes()
      ]);
    }

    const now = new Date();
    const pad = (n) => String(n).padStart(2, '0');
    const refNo = `KPS-${now.getFullYear()}${pad(now.getMonth() + 1)}${pad(now.getDate())}`;
    const printedTime = now.toLocaleTimeString('en-PH', { hour: '2-digit', minute: '2-digit' });
    const staffName = authStore.currentUser?.name || 'Kitchen Staff';

    await exportKitchenPrepSheetPdf({
      refNo,
      currentDate: currentDate.value,
      printedTime,
      staffName,
      totalPatients: totalPatientsToPrep.value,
      shiftStatuses: [
        { label: 'Breakfast', done: breakfastCompleted.value },
        { label: 'Lunch', done: lunchCompleted.value },
        { label: 'Dinner', done: dinnerCompleted.value }
      ],
      dishes: aggregatedDishes.value.map((d) => ({
        shift: d.meal,
        name: d.name,
        servings: formatServingsNumber(d.totalServings)
      })),
      ingredients: aggregatedIngredients.value.map((i) => ({
        name: i.name,
        totalQty: i.totalQty,
        unit: i.unit || '',
        currentStock: i.invItem ? Number(i.invItem.quantity || 0) : null,
        isLow: Boolean(i.isLowStock || i.isInsufficient || !i.invItem)
      })),
      hasLowStock: hasLowStock.value
    });

    showToast({
      title: 'PDF Generated Successfully',
      message: 'Your Daily Kitchen Prep Sheet PDF is ready. The download has been initiated.',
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

const todaysAssignments = computed(() => {
  const activePatientIds = new Set(
    (dataStore.patients || [])
      .filter(p => p && p.status === 'Active' && p.admissionType !== 'Outpatient')
      .map(p => p.id)
  );
  const filterByActive = activePatientIds.size > 0;
  return dataStore.mealAssignments.filter(m =>
    m.date === todayStr &&
    m.status !== 'pending' &&
    m.status !== 'cancelled' &&
    (!filterByActive || activePatientIds.has(m.patientId))
  );
});

const totalPatientsToPrep = computed(() => todaysAssignments.value.length);

function getDishesForMeal(mealName) {
  const map = {};
  todaysAssignments.value.forEach(assignment => {
    const dishes = [];
    if (mealName === 'breakfast' && assignment.breakfastStatus !== 'cancelled' && assignment.breakfast && assignment.breakfast !== 'None Assigned') {
      dishes.push({ name: assignment.breakfastCarb, portion: assignment.breakfastPortion || 1.0 });
      dishes.push({ name: assignment.breakfastProtein, portion: assignment.breakfastPortion || 1.0 });
      dishes.push({ name: assignment.breakfastSide, portion: assignment.breakfastPortion || 1.0 });
    } else if (mealName === 'lunch' && assignment.lunchStatus !== 'cancelled' && assignment.lunch && assignment.lunch !== 'None Assigned') {
      dishes.push({ name: assignment.lunchCarb, portion: assignment.lunchPortion || 1.0 });
      dishes.push({ name: assignment.lunchProtein, portion: assignment.lunchPortion || 1.0 });
      dishes.push({ name: assignment.lunchSide, portion: assignment.lunchPortion || 1.0 });
    } else if (mealName === 'dinner' && assignment.dinnerStatus !== 'cancelled' && assignment.dinner && assignment.dinner !== 'None Assigned') {
      dishes.push({ name: assignment.dinnerCarb, portion: assignment.dinnerPortion || 1.0 });
      dishes.push({ name: assignment.dinnerProtein, portion: assignment.dinnerPortion || 1.0 });
      dishes.push({ name: assignment.dinnerSide, portion: assignment.dinnerPortion || 1.0 });
    }
    
    const validDishes = dishes.filter(d => d.name && d.name !== 'None' && d.name !== 'None Assigned');
    validDishes.forEach(item => {
      if (!map[item.name]) {
        map[item.name] = { name: item.name, totalServings: 0 };
      }
      map[item.name].totalServings += item.portion;
    });
  });
  return Object.values(map).sort((a, b) => b.totalServings - a.totalServings);
}

const breakfastMenu = computed(() => getDishesForMeal('breakfast'));
const lunchMenu = computed(() => getDishesForMeal('lunch'));
const dinnerMenu = computed(() => getDishesForMeal('dinner'));

const aggregatedDishes = computed(() => {
  const map = {};
  
  todaysAssignments.value.forEach(assignment => {
    const dishes = [];
    if (!breakfastCompleted.value && assignment.breakfastStatus !== 'cancelled' && assignment.breakfastStatus !== 'ready' && assignment.breakfastStatus !== 'served') {
      dishes.push({ name: assignment.breakfastCarb, portion: assignment.breakfastPortion || 1.0, meal: 'Breakfast' });
      dishes.push({ name: assignment.breakfastProtein, portion: assignment.breakfastPortion || 1.0, meal: 'Breakfast' });
      dishes.push({ name: assignment.breakfastSide, portion: assignment.breakfastPortion || 1.0, meal: 'Breakfast' });
    }
    if (!lunchCompleted.value && assignment.lunchStatus !== 'cancelled' && assignment.lunchStatus !== 'ready' && assignment.lunchStatus !== 'served') {
      dishes.push({ name: assignment.lunchCarb, portion: assignment.lunchPortion || 1.0, meal: 'Lunch' });
      dishes.push({ name: assignment.lunchProtein, portion: assignment.lunchPortion || 1.0, meal: 'Lunch' });
      dishes.push({ name: assignment.lunchSide, portion: assignment.lunchPortion || 1.0, meal: 'Lunch' });
    }
    if (!dinnerCompleted.value && assignment.dinnerStatus !== 'cancelled' && assignment.dinnerStatus !== 'ready' && assignment.dinnerStatus !== 'served') {
      dishes.push({ name: assignment.dinnerCarb, portion: assignment.dinnerPortion || 1.0, meal: 'Dinner' });
      dishes.push({ name: assignment.dinnerProtein, portion: assignment.dinnerPortion || 1.0, meal: 'Dinner' });
      dishes.push({ name: assignment.dinnerSide, portion: assignment.dinnerPortion || 1.0, meal: 'Dinner' });
    }
    const validDishes = dishes.filter(d => d.name && d.name !== 'None' && d.name !== 'None Assigned');
    
    validDishes.forEach(item => {
      const key = `${item.name}_${item.meal}`;
      if (!map[key]) {
        map[key] = {
          name: item.name,
          meal: item.meal,
          totalServings: 0
        };
      }
      map[key].totalServings += item.portion;
    });
  });
  
  return Object.values(map).sort((a, b) => {
    const mealOrder = { 'Breakfast': 1, 'Lunch': 2, 'Dinner': 3 };
    if (mealOrder[a.meal] !== mealOrder[b.meal]) return mealOrder[a.meal] - mealOrder[b.meal];
    return b.totalServings - a.totalServings;
  });
});

const aggregatedIngredients = computed(() => {
  const map = {};
  
  todaysAssignments.value.forEach(assignment => {
    // Collect dish names assigned to this patient along with their portion multipliers
    const dishes = [];
    if (!breakfastCompleted.value && assignment.breakfastStatus !== 'cancelled' && assignment.breakfastStatus !== 'ready' && assignment.breakfastStatus !== 'served') {
      dishes.push({ name: assignment.breakfastCarb, portion: assignment.breakfastPortion || 1.0 });
      dishes.push({ name: assignment.breakfastProtein, portion: assignment.breakfastPortion || 1.0 });
      dishes.push({ name: assignment.breakfastSide, portion: assignment.breakfastPortion || 1.0 });
    }
    if (!lunchCompleted.value && assignment.lunchStatus !== 'cancelled' && assignment.lunchStatus !== 'ready' && assignment.lunchStatus !== 'served') {
      dishes.push({ name: assignment.lunchCarb, portion: assignment.lunchPortion || 1.0 });
      dishes.push({ name: assignment.lunchProtein, portion: assignment.lunchPortion || 1.0 });
      dishes.push({ name: assignment.lunchSide, portion: assignment.lunchPortion || 1.0 });
    }
    if (!dinnerCompleted.value && assignment.dinnerStatus !== 'cancelled' && assignment.dinnerStatus !== 'ready' && assignment.dinnerStatus !== 'served') {
      dishes.push({ name: assignment.dinnerCarb, portion: assignment.dinnerPortion || 1.0 });
      dishes.push({ name: assignment.dinnerProtein, portion: assignment.dinnerPortion || 1.0 });
      dishes.push({ name: assignment.dinnerSide, portion: assignment.dinnerPortion || 1.0 });
    }
    const validDishes = dishes.filter(d => d.name && d.name !== 'None' && d.name !== 'None Assigned');
    
    validDishes.forEach(item => {
      const dish = dataStore.dishes.find(d => d.name === item.name);
      if (dish && dish.ingredients) {
        dish.ingredients.forEach(ing => {
          const ingName = String(ing.name || '').trim();
          if (!ingName) return;
          const invItem = dataStore.inventory.find(i => i.name.toLowerCase() === ingName.toLowerCase());
          const resolvedUnit = ing.unit || ing.unit_of_measurement || invItem?.unit || '';
          const key = ingName.toLowerCase();
          if (!map[key]) {
            map[key] = {
              name: ingName,
              unit: resolvedUnit,
              totalQty: 0,
              isLowStock: false,
              invItem
            };
          } else if (!map[key].unit && resolvedUnit) {
            map[key].unit = resolvedUnit;
          }
          map[key].totalQty += (parseFloat(ing.qty || 0) * item.portion);
        });
      }
    });
  });

  // Second pass: compute low stock & insufficient stock after all qty is aggregated
  Object.values(map).forEach(ingObj => {
    if (ingObj.invItem) {
      const onHand = Number(ingObj.invItem.quantity || 0);
      const reorderLvl = Number(ingObj.invItem.reorderLevel || 0);
      ingObj.isInsufficient = onHand < ingObj.totalQty;
      ingObj.isLowStock = ingObj.isInsufficient || (onHand - ingObj.totalQty) <= reorderLvl;
    } else {
      ingObj.isInsufficient = true;
      ingObj.isLowStock = true; // Not in inventory
    }
  });

  return Object.values(map).sort((a, b) => b.totalQty - a.totalQty);
});

const hasLowStock = computed(() => aggregatedIngredients.value.some(i => i.isLowStock));

</script>

<style scoped>
.fade-enter-active, .fade-leave-active { transition: opacity 0.2s ease; }
.fade-enter-from, .fade-leave-to { opacity: 0; }
</style>
