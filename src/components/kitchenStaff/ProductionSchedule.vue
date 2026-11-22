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
      <div class="bg-white rounded-xl shadow-sm border border-slate-100 p-5 flex flex-col justify-center border-l-4 border-l-orange-500">
        <p class="text-sm font-semibold text-slate-500 uppercase tracking-wider mb-2">Meal Production Headcount</p>
        <div class="flex items-center space-x-2 md:space-x-4 mt-2">
          <div class="text-center">
            <p class="text-xs text-slate-500 mb-1">Breakfast</p>
            <h3 class="text-xl font-bold text-slate-800">{{ breakfastCount }}</h3>
          </div>
          <div class="h-8 w-px bg-slate-200"></div>
          <div class="text-center">
            <p class="text-xs text-slate-500 mb-1">Lunch</p>
            <h3 class="text-xl font-bold text-slate-800">{{ lunchCount }}</h3>
          </div>
          <div class="h-8 w-px bg-slate-200"></div>
          <div class="text-center">
            <p class="text-xs text-slate-500 mb-1">Dinner</p>
            <h3 class="text-xl font-bold text-slate-800">{{ dinnerCount }}</h3>
          </div>
        </div>
      </div>

      <!-- Card 2: In Progress -->
      <div class="bg-white rounded-xl shadow-sm border border-slate-100 p-5 flex flex-col justify-center">
        <div class="flex items-center justify-between">
          <div>
            <p class="text-sm font-semibold text-slate-500 uppercase tracking-wider mb-2">In Progress</p>
            <h3 class="text-3xl font-bold text-amber-600">{{ inProgressCount }}</h3>
            <p class="text-xs text-slate-400 mt-1">Meals being prepped</p>
          </div>
          <div class="w-12 h-12 rounded-full bg-amber-50 flex items-center justify-center text-amber-500">
            <Clock :size="24" />
          </div>
        </div>
      </div>

      <!-- Card 3: Completed -->
      <div class="bg-white rounded-xl shadow-sm border border-slate-100 p-5 flex flex-col justify-center">
        <div class="flex items-center justify-between">
          <div>
            <p class="text-sm font-semibold text-slate-500 uppercase tracking-wider mb-2">Completed</p>
            <h3 class="text-3xl font-bold text-green-600">{{ completedCount }}</h3>
            <p class="text-xs text-slate-400 mt-1">Ready for dispatch</p>
          </div>
          <div class="w-12 h-12 rounded-full bg-green-50 flex items-center justify-center text-green-500">
            <CheckCircle :size="24" />
          </div>
        </div>
      </div>

    </div>

    <!-- Zone 3: Quick Actions Row -->
    <div class="flex flex-wrap gap-4 mt-6">
      <button @click="isPrepSheetModalOpen = true" class="px-5 py-2.5 rounded-lg text-white font-medium shadow-sm hover:shadow-md transition-all active:scale-95 bg-orange-600 hover:bg-orange-700 flex items-center space-x-2">
        <Printer :size="18" />
        <span>Print Kitchen Prep Sheet</span>
      </button>
    </div>

    <!-- Zone 4: Primary Content Grid Workspace -->
    <div class="flex flex-col gap-6 mt-6">
      <!-- Purchasing Dependency Banner -->
      <div v-if="!purchasingComplete && (breakfastCount > 0 || lunchCount > 0 || dinnerCount > 0)" class="bg-amber-50 border border-amber-200 p-4 rounded-xl mb-6 flex items-start space-x-3">
        <AlertTriangle class="text-amber-500 mt-0.5 shrink-0" :size="20" />
        <div>
          <h4 class="font-bold text-amber-800">Waiting for Ingredients</h4>
          <p class="text-sm text-amber-700 mt-1">The Purchasing Officer has not logged any purchases for today's menu. Production cannot start until ingredients arrive.</p>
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
                  <p class="text-xs text-slate-500">Click to mark complete</p>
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
                <p class="text-sm text-slate-500 mt-0.5">Completed at {{ breakfastTime }}</p>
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
                  <p class="text-xs text-slate-500">Click to mark complete</p>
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
                <p class="text-sm text-slate-500 mt-0.5">Completed at {{ lunchTime }}</p>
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
                  <p class="text-xs text-slate-500">Click to mark complete</p>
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
                <p class="text-sm text-slate-500 mt-0.5">Completed at {{ dinnerTime }}</p>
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
                <div class="flex items-center space-x-3">
                  <div class="w-5 h-5 rounded border-2 border-gray-300"></div>
                  <div>
                    <span class="font-bold text-gray-800 text-sm block">{{ dish.name }}</span>
                    <span class="text-xs text-blue-600 font-semibold uppercase">{{ dish.meal }}</span>
                  </div>
                </div>
                <div class="text-right">
                  <span class="font-bold text-lg text-gray-900">{{ dish.totalServings.toFixed(1) }}</span>
                  <span class="text-gray-500 text-xs ml-1 font-semibold uppercase tracking-wider">Servings</span>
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
                <div class="flex items-center space-x-3">
                  <div class="w-5 h-5 rounded border-2 border-gray-300"></div>
                  <span class="font-semibold text-gray-800 text-sm">{{ ing.name }}</span>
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
          
          <div class="p-4 border-t border-gray-100 flex justify-end items-center bg-gray-50 space-x-3">
            <button @click="isPrepSheetModalOpen = false" class="px-4 py-2 bg-white border border-gray-200 text-gray-700 rounded-lg text-sm font-semibold hover:bg-gray-50 transition-colors">Close</button>
            <button @click="printPrepSheet" class="px-5 py-2 bg-orange-600 hover:bg-orange-700 text-white rounded-lg text-sm font-bold transition-colors flex items-center space-x-2">
              <Printer :size="16" />
              <span>Print Sheet</span>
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
import { useAuthStore } from '@/stores/authStore';
import { CalendarClock, ChefHat, CheckCircle, Printer, X, AlertTriangle, Clock } from 'lucide-vue-next';
import { useRealtimeClock } from '@/composables/useRealtimeClock';

const dataStore = useDataStore();
const authStore = useAuthStore();
const { currentDate, currentTime, greeting } = useRealtimeClock();
const isProcessing = ref(false);

onMounted(async () => {
  await Promise.all([
    dataStore.fetchMealAssignments(getLocalDateStr()),
    dataStore.fetchIngredients(),
    dataStore.fetchDishes(),
    dataStore.fetchStockMovementLogs(),
    dataStore.fetchPurchaseHistory()
  ]);
});

// Active patients and assignments
const activePatients = computed(() => dataStore.patients.filter(p => p.status === 'Active' && p.admissionType !== 'Outpatient'));
const todayStr = getLocalDateStr();

const breakfastCount = computed(() => {
  return dataStore.mealAssignments.filter(m => m.date === todayStr && m.status !== 'pending' && m.status !== 'cancelled' && m.breakfastStatus !== 'cancelled' && m.breakfast && m.breakfast !== 'None Assigned').length;
});

const lunchCount = computed(() => {
  return dataStore.mealAssignments.filter(m => m.date === todayStr && m.status !== 'pending' && m.status !== 'cancelled' && m.lunchStatus !== 'cancelled' && m.lunch && m.lunch !== 'None Assigned').length;
});

const dinnerCount = computed(() => {
  return dataStore.mealAssignments.filter(m => m.date === todayStr && m.status !== 'pending' && m.status !== 'cancelled' && m.dinnerStatus !== 'cancelled' && m.dinner && m.dinner !== 'None Assigned').length;
});

// Dependency state: Purchasing is complete if:
// 1. A Stock In was logged today (purchases arrived)
// 2. OR a Purchase Order was logged today
// 3. OR all ingredients required for today's menu are already in stock in inventory (sufficient quantity)
// 4. OR there are no meal assignments today
const purchasingComplete = computed(() => {
  if (todaysAssignments.value.length === 0) return true;

  // 1. Stock In logged today
  const hasStockInToday = (dataStore.stockMovementLogs || []).some(log => {
    const logDate = getLocalDateStr(new Date(log.timestamp || log.createdAt));
    return logDate === todayStr && log.action === 'Stock In';
  });
  if (hasStockInToday) return true;

  // 2. Purchase Order logged today
  const hasPurchaseToday = (dataStore.purchaseOrders || []).some(po => {
    const poDate = getLocalDateStr(new Date(po.date || po.purchased_at));
    return poDate === todayStr;
  });
  if (hasPurchaseToday) return true;

  // 3. Check if all required ingredients are in stock in inventory
  const requiredIngredientNames = new Set();
  todaysAssignments.value.forEach(assignment => {
    const dishes = [
      assignment.breakfastCarb, assignment.breakfastProtein, assignment.breakfastSide,
      assignment.lunchCarb, assignment.lunchProtein, assignment.lunchSide,
      assignment.dinnerCarb, assignment.dinnerProtein, assignment.dinnerSide
    ];
    dishes.filter(Boolean).forEach(dishName => {
      if (dishName === 'None' || dishName === 'None Assigned') return;
      const dish = dataStore.dishes.find(d => d.name === dishName);
      if (dish && dish.ingredients) {
        dish.ingredients.forEach(ing => {
          if (ing.name) requiredIngredientNames.add(ing.name.toLowerCase());
        });
      }
    });
  });

  if (requiredIngredientNames.size === 0) return true;

  if (dataStore.inventory && dataStore.inventory.length > 0) {
    const hasOutOfStock = Array.from(requiredIngredientNames).some(name => {
      const invItem = dataStore.inventory.find(i => i.name.toLowerCase() === name);
      return !invItem || invItem.quantity <= 0;
    });
    if (!hasOutOfStock) return true;
  }

  return false;
});

// Production states
const breakfastCompleted = computed(() => {
  const assignments = dataStore.mealAssignments.filter(m => m.date === todayStr && m.status !== 'pending' && m.status !== 'cancelled' && m.breakfastStatus !== 'cancelled' && m.breakfast && m.breakfast !== 'None Assigned');
  return assignments.length > 0 && assignments.every(m => m.breakfastStatus === 'ready' || m.breakfastStatus === 'served');
});
const breakfastTime = ref('');

const lunchCompleted = computed(() => {
  const assignments = dataStore.mealAssignments.filter(m => m.date === todayStr && m.status !== 'pending' && m.status !== 'cancelled' && m.lunchStatus !== 'cancelled' && m.lunch && m.lunch !== 'None Assigned');
  return assignments.length > 0 && assignments.every(m => m.lunchStatus === 'ready' || m.lunchStatus === 'served');
});
const lunchTime = ref('');

const dinnerCompleted = computed(() => {
  const assignments = dataStore.mealAssignments.filter(m => m.date === todayStr && m.status !== 'pending' && m.status !== 'cancelled' && m.dinnerStatus !== 'cancelled' && m.dinner && m.dinner !== 'None Assigned');
  return assignments.length > 0 && assignments.every(m => m.dinnerStatus === 'ready' || m.dinnerStatus === 'served');
});
const dinnerTime = ref('');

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

// Complete Breakfast — triggers real JIT backflush via backend
async function markBreakfastComplete() {
    if (!purchasingComplete.value || breakfastCount.value === 0 || breakfastCompleted.value || isProcessing.value) return;
    if (!window.confirm("Are you sure you want to mark Breakfast as completed? This will deduct ingredients from the inventory.")) return;
    isProcessing.value = true;
    
    try {
      const breakfastAssignments = dataStore.mealAssignments.filter(
        m => m.date === todayStr && m.status !== 'pending' && m.status !== 'cancelled' && m.breakfastStatus !== 'cancelled' && m.breakfast && m.breakfast !== 'None Assigned' && m.breakfastStatus !== 'ready' && m.breakfastStatus !== 'served'
      );
    
      for (const assignment of breakfastAssignments) {
        await dataStore.updateMealAssignmentStatus(assignment.id, 'ready', 'breakfast');
      }
    
      // Log actual backflushed raw ingredients to Production History
      const backflushedItems = buildBackflushIngredientsForAssignments(breakfastAssignments, 'breakfast');
      if (backflushedItems.length > 0) {
        await dataStore.addBackflushHistory({
          id: Date.now(),
          mealName: 'Breakfast Production',
          completedAt: new Date().toISOString(),
          ingredients: backflushedItems
        });
      }
    
      breakfastTime.value = new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
    } finally {
      isProcessing.value = false;
    }
  }

// Complete Lunch — triggers real JIT backflush via backend
async function markLunchComplete() {
    if (!purchasingComplete.value || lunchCount.value === 0 || lunchCompleted.value || isProcessing.value) return;
    if (!window.confirm("Are you sure you want to mark Lunch as completed? This will deduct ingredients from the inventory.")) return;
    isProcessing.value = true;
    
    try {
      const lunchAssignments = dataStore.mealAssignments.filter(
        m => m.date === todayStr && m.status !== 'pending' && m.status !== 'cancelled' && m.lunchStatus !== 'cancelled' && m.lunch && m.lunch !== 'None Assigned' && m.lunchStatus !== 'ready' && m.lunchStatus !== 'served'
      );
    
      for (const assignment of lunchAssignments) {
        await dataStore.updateMealAssignmentStatus(assignment.id, 'ready', 'lunch');
      }
    
      // Log actual backflushed raw ingredients to Production History
      const backflushedItems = buildBackflushIngredientsForAssignments(lunchAssignments, 'lunch');
      if (backflushedItems.length > 0) {
        await dataStore.addBackflushHistory({
          id: Date.now(),
          mealName: 'Lunch Production',
          completedAt: new Date().toISOString(),
          ingredients: backflushedItems
        });
      }
    
      lunchTime.value = new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
    } finally {
      isProcessing.value = false;
    }
  }

// Complete Dinner — triggers real JIT backflush via backend
async function markDinnerComplete() {
  if (!purchasingComplete.value || dinnerCount.value === 0 || dinnerCompleted.value || isProcessing.value) return;
  if (!window.confirm("Are you sure you want to mark Dinner as completed? This will deduct ingredients from the inventory.")) return;
  isProcessing.value = true;
  
  try {
    const dinnerAssignments = dataStore.mealAssignments.filter(
      m => m.date === todayStr && m.status !== 'pending' && m.status !== 'cancelled' && m.dinnerStatus !== 'cancelled' && m.dinner && m.dinner !== 'None Assigned' && m.dinnerStatus !== 'ready' && m.dinnerStatus !== 'served'
    );
  
    for (const assignment of dinnerAssignments) {
      await dataStore.updateMealAssignmentStatus(assignment.id, 'ready', 'dinner');
    }
  
    // Log actual backflushed raw ingredients to Production History
    const backflushedItems = buildBackflushIngredientsForAssignments(dinnerAssignments, 'dinner');
    if (backflushedItems.length > 0) {
      await dataStore.addBackflushHistory({
        id: Date.now(),
        mealName: 'Dinner Production',
        completedAt: new Date().toISOString(),
        ingredients: backflushedItems
      });
    }
  
    dinnerTime.value = new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
  } finally {
    isProcessing.value = false;
  }
}

// ── Kitchen Prep Sheet Logic ──────────────────────────────────────────────
const isPrepSheetModalOpen = ref(false);

function printPrepSheet() {
  const dishesRows = aggregatedDishes.value.length > 0
    ? aggregatedDishes.value.map(d => `<tr><td>${d.meal}</td><td>${d.name}</td><td style="text-align:right;font-weight:bold;">${d.totalServings.toFixed(1)} servings</td></tr>`).join('')
    : '<tr><td colspan="3" style="text-align:center;color:#666;">No dishes assigned.</td></tr>';

  const ingRows = aggregatedIngredients.value.length > 0
    ? aggregatedIngredients.value.map(i => `<tr style="${i.isLowStock ? 'background:#fef2f2;color:#b91c1c;' : ''}"><td>${i.name}${i.isLowStock ? ' (LOW STOCK)' : ''}</td><td style="text-align:right;font-weight:bold;">${i.totalQty.toFixed(2)} ${i.unit}</td></tr>`).join('')
    : '<tr><td colspan="2" style="text-align:center;color:#666;">No ingredients required.</td></tr>';

  const html = `<!DOCTYPE html><html><head><title>Daily Kitchen Prep Sheet</title><style>body{font-family:Arial,sans-serif;padding:24px;color:#111;} h1{font-size:18px;margin:0 0 4px;} h2{font-size:14px;margin:20px 0 8px;text-transform:uppercase;border-bottom:1px solid #ccc;padding-bottom:4px;} table{width:100%;border-collapse:collapse;font-size:13px;} th,td{border:1px solid #ccc;padding:6px 8px;text-align:left;} th{background:#f3f4f6;}</style></head><body><h1>MOPH-Manticao — Daily Kitchen Prep Sheet</h1><p style="font-size:12px;color:#555;margin:0 0 16px;">Date: ${currentDate.value} | Active Patients: ${totalPatientsToPrep.value}</p><h2>Menu Cooking Checklist</h2><table><thead><tr><th>Shift</th><th>Dish Name</th><th style="text-align:right;">Total Servings</th></tr></thead><tbody>${dishesRows}</tbody></table><h2>Ingredient Pull Checklist (Pantry)</h2><table><thead><tr><th>Ingredient</th><th style="text-align:right;">Quantity Needed</th></tr></thead><tbody>${ingRows}</tbody></table></body></html>`;

  const iframe = document.createElement('iframe');
  iframe.style.position = 'fixed';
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
  }, 150);
}

const todaysAssignments = computed(() => {
  return dataStore.mealAssignments.filter(m => m.date === todayStr && m.status !== 'pending' && m.status !== 'cancelled');
});

const totalPatientsToPrep = computed(() => todaysAssignments.value.length);

function getDishesForMeal(mealName) {
  const map = {};
  todaysAssignments.value.forEach(assignment => {
    const dishes = [];
    if (mealName === 'breakfast' && assignment.breakfast && assignment.breakfast !== 'None Assigned') {
      dishes.push({ name: assignment.breakfastCarb, portion: assignment.breakfastPortion || 1.0 });
      dishes.push({ name: assignment.breakfastProtein, portion: assignment.breakfastPortion || 1.0 });
      dishes.push({ name: assignment.breakfastSide, portion: assignment.breakfastPortion || 1.0 });
    } else if (mealName === 'lunch' && assignment.lunch && assignment.lunch !== 'None Assigned') {
      dishes.push({ name: assignment.lunchCarb, portion: assignment.lunchPortion || 1.0 });
      dishes.push({ name: assignment.lunchProtein, portion: assignment.lunchPortion || 1.0 });
      dishes.push({ name: assignment.lunchSide, portion: assignment.lunchPortion || 1.0 });
    } else if (mealName === 'dinner' && assignment.dinner && assignment.dinner !== 'None Assigned') {
      dishes.push({ name: assignment.dinnerCarb, portion: assignment.dinnerPortion || 1.0 });
      dishes.push({ name: assignment.dinnerProtein, portion: assignment.dinnerPortion || 1.0 });
      dishes.push({ name: assignment.dinnerSide, portion: assignment.dinnerPortion || 1.0 });
    }
    
    const validDishes = dishes.filter(d => d.name && d.name !== 'None');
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
    if (!breakfastCompleted.value) {
      dishes.push({ name: assignment.breakfastCarb, portion: assignment.breakfastPortion || 1.0, meal: 'Breakfast' });
      dishes.push({ name: assignment.breakfastProtein, portion: assignment.breakfastPortion || 1.0, meal: 'Breakfast' });
      dishes.push({ name: assignment.breakfastSide, portion: assignment.breakfastPortion || 1.0, meal: 'Breakfast' });
    }
    if (!lunchCompleted.value) {
      dishes.push({ name: assignment.lunchCarb, portion: assignment.lunchPortion || 1.0, meal: 'Lunch' });
      dishes.push({ name: assignment.lunchProtein, portion: assignment.lunchPortion || 1.0, meal: 'Lunch' });
      dishes.push({ name: assignment.lunchSide, portion: assignment.lunchPortion || 1.0, meal: 'Lunch' });
    }
    if (!dinnerCompleted.value) {
      dishes.push({ name: assignment.dinnerCarb, portion: assignment.dinnerPortion || 1.0, meal: 'Dinner' });
      dishes.push({ name: assignment.dinnerProtein, portion: assignment.dinnerPortion || 1.0, meal: 'Dinner' });
      dishes.push({ name: assignment.dinnerSide, portion: assignment.dinnerPortion || 1.0, meal: 'Dinner' });
    }
    const validDishes = dishes.filter(d => d.name);
    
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
    if (!breakfastCompleted.value) {
      dishes.push({ name: assignment.breakfastCarb, portion: assignment.breakfastPortion || 1.0 });
      dishes.push({ name: assignment.breakfastProtein, portion: assignment.breakfastPortion || 1.0 });
      dishes.push({ name: assignment.breakfastSide, portion: assignment.breakfastPortion || 1.0 });
    }
    if (!lunchCompleted.value) {
      dishes.push({ name: assignment.lunchCarb, portion: assignment.lunchPortion || 1.0 });
      dishes.push({ name: assignment.lunchProtein, portion: assignment.lunchPortion || 1.0 });
      dishes.push({ name: assignment.lunchSide, portion: assignment.lunchPortion || 1.0 });
    }
    if (!dinnerCompleted.value) {
      dishes.push({ name: assignment.dinnerCarb, portion: assignment.dinnerPortion || 1.0 });
      dishes.push({ name: assignment.dinnerProtein, portion: assignment.dinnerPortion || 1.0 });
      dishes.push({ name: assignment.dinnerSide, portion: assignment.dinnerPortion || 1.0 });
    }
    const validDishes = dishes.filter(d => d.name);
    
    validDishes.forEach(item => {
      // Find the dish in dataStore
      const dish = dataStore.dishes.find(d => d.name === item.name);
      if (dish && dish.ingredients) {
        dish.ingredients.forEach(ing => {
          const key = `${ing.name}_${ing.unit}`;
          if (!map[key]) {
            // Check inventory status
            const invItem = dataStore.inventory.find(i => i.name.toLowerCase() === ing.name.toLowerCase());
            map[key] = {
              name: ing.name,
              unit: ing.unit,
              totalQty: 0,
              isLowStock: false,
              invItem
            };
          }
          map[key].totalQty += (ing.qty * item.portion); // Scale by portion multiplier!
        });
      }
    });
  });

  // Second pass: compute low stock after all qty is aggregated
  Object.values(map).forEach(ingObj => {
    if (ingObj.invItem) {
      ingObj.isLowStock = (ingObj.invItem.quantity - ingObj.totalQty) <= ingObj.invItem.reorderLevel;
    } else {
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
