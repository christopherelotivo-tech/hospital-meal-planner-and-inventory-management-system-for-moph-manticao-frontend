<template>
  <div>
    <!-- Main Dashboard UI (Hidden during print) -->
    <div class="space-y-6 w-full max-w-full overflow-x-hidden pb-8 print:hidden">
    
    <!-- Zone 1: Top Context Header -->
    <div class="w-full rounded-2xl shadow-sm px-6 py-8 flex justify-between items-center text-white mb-6 bg-gradient-to-r from-purple-600 to-indigo-500">
      <div>
        <h2 class="text-2xl font-semibold tracking-tight">{{ greeting }}, Purchasing Officer {{ authStore.currentUser?.name ? authStore.currentUser.name : '' }}!</h2>
        <p class="text-purple-100 text-sm mt-1">Just-In-Time (JIT) Inventory Model</p>
      </div>
      <div class="text-right hidden sm:block">
        <p class="text-xs uppercase tracking-wider text-purple-100 font-semibold">{{ currentDate }}</p>
        <p class="text-2xl font-bold font-mono tracking-tight mt-1 text-white flex items-center justify-end space-x-2">
          <Clock :size="20" class="text-purple-100" />
          <span>{{ currentTime }}</span>
        </p>
      </div>
    </div>

    <!-- Zone 2: KPI & Census Metric Cards -->
    <div class="grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-6">
      
      <!-- Card 1: Total Items to Buy -->
      <div class="bg-purple-50/35 rounded-xl shadow-sm border border-purple-200/70 p-5 flex flex-col justify-center">
        <div class="flex items-center justify-between">
          <div>
            <p class="text-sm font-semibold text-slate-500 uppercase tracking-wider mb-2">Total Items to Buy Today</p>
            <h3 class="text-3xl font-bold text-purple-900">{{ totalItems }}</h3>
          </div>
          <div class="w-12 h-12 rounded-full bg-white/90 border border-purple-100 flex items-center justify-center text-purple-600">
            <ShoppingCart :size="24" />
          </div>
        </div>
      </div>

      <!-- Card 2: Items Purchased -->
      <div class="bg-emerald-50/35 rounded-xl shadow-sm border border-emerald-200/70 p-5 flex flex-col justify-center">
        <div class="flex items-center justify-between">
          <div>
            <p class="text-sm font-semibold text-slate-500 uppercase tracking-wider mb-2">Items Purchased</p>
            <h3 class="text-3xl font-bold text-emerald-600">{{ purchasedItems }}</h3>
          </div>
          <div class="w-12 h-12 rounded-full bg-white/90 border border-emerald-100 flex items-center justify-center text-emerald-500">
            <CheckCircle :size="24" />
          </div>
        </div>
      </div>

      <!-- Card 3: Items Pending -->
      <div class="bg-amber-50/40 rounded-xl shadow-sm border border-amber-200/70 p-5 flex flex-col justify-center">
        <div class="flex items-center justify-between">
          <div>
            <p class="text-sm font-semibold text-slate-500 uppercase tracking-wider mb-2">Items Pending</p>
            <h3 class="text-3xl font-bold text-amber-600">{{ pendingItems }}</h3>
          </div>
          <div class="w-12 h-12 rounded-full bg-white/90 border border-amber-100 flex items-center justify-center text-amber-500">
            <Clock :size="24" />
          </div>
        </div>
      </div>

    </div>

    <!-- Zone 3: Quick Actions Row -->
    <div class="flex flex-wrap gap-4 mt-6 items-center justify-between">
      <div class="flex-1 min-w-[200px] relative max-w-md">
        <Search class="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" :size="18" />
        <input type="text" v-model="searchQuery" @input="searchQuery = toTitleCase($event.target.value)" placeholder="Search Market List..." class="w-full pl-10 pr-4 py-2.5 rounded-lg border border-slate-200 focus:border-purple-500 focus:ring-1 focus:ring-purple-500 outline-none text-sm text-slate-700 shadow-sm transition-all bg-white" />
      </div>
      <div class="flex flex-wrap gap-2 md:space-x-3">
        <button type="button" @click="openBulkStockModal" class="px-4 md:px-6 py-2.5 rounded-lg text-emerald-700 font-medium shadow-sm hover:shadow-md transition-all active:scale-95 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 flex items-center space-x-2 cursor-pointer">
          <PackagePlus :size="18" />
          <span class="hidden sm:inline">Bulk Stock In</span>
          <span class="sm:hidden">Bulk</span>
        </button>
        <button @click="showUnplannedModal = true" class="px-4 md:px-6 py-2.5 rounded-lg text-purple-700 font-medium shadow-sm hover:shadow-md transition-all active:scale-95 bg-purple-50 hover:bg-purple-100 border border-purple-200 flex items-center space-x-2">
          <Plus :size="18" />
          <span class="hidden sm:inline">Unplanned</span>
        </button>
        <PrintDownloadActions
          print-label="Print"
          download-label="Download PDF"
          print-tooltip="Print Daily Market List"
          download-tooltip="Download Daily Market List as PDF"
          theme="slate"
          :compact-mobile-labels="true"
          :loading="isGeneratingPdf"
          @print="printList"
          @download="downloadMarketListPdf"
        />
      </div>
    </div>

    <!-- Zone 4: Primary Content Grid Workspace -->
    <div class="flex flex-col gap-6 mt-6">
      
      <!-- Smart Buy Alerts -->
      <div v-if="smartBuyList.length > 0" class="bg-red-50 border border-red-200 rounded-xl shadow-sm overflow-hidden transition-all">
         <div @click="isSmartBuyExpanded = !isSmartBuyExpanded" class="p-4 border-b border-red-200 bg-red-100 flex items-center justify-between cursor-pointer hover:bg-red-200/60 transition-colors">
           <div class="flex items-center space-x-2 text-red-800">
             <AlertTriangle :size="18" class="shrink-0" />
             <h3 class="font-bold text-sm">Smart Buy Alerts: <span class="font-medium ml-1">{{ smartBuyList.length }} items running low</span></h3>
           </div>
           <div class="text-red-700 shrink-0">
             <ChevronUp v-if="isSmartBuyExpanded" :size="18" />
             <ChevronDown v-else :size="18" />
           </div>
         </div>
         
         <div v-show="isSmartBuyExpanded" class="flex flex-col px-2 py-1 bg-white">
           <div v-for="item in smartBuyList" :key="item.id" class="flex items-center justify-between p-3 border-b border-slate-100 last:border-0 hover:bg-slate-50 transition-colors">
             <div class="flex-1 min-w-0 pr-3">
               <h4 class="font-bold text-slate-800 capitalize text-[15px] truncate">{{ item.name }}</h4>
               <div class="flex items-center text-xs mt-1">
                 <span class="text-red-600 font-bold">{{ item.quantity }} {{ item.unit }} left</span>
                 <span class="text-slate-300 mx-2">|</span>
                 <span class="text-slate-500">Reorder at {{ item.reorderLevel }}</span>
               </div>
             </div>
             <div class="flex items-center space-x-2 shrink-0">
               <button @click="dismissSmartBuyAlert(item)" :disabled="isDismissing" title="Stop monitoring this item" class="p-2 bg-slate-100 hover:bg-slate-200 text-slate-500 hover:text-slate-700 font-bold rounded-lg transition-colors border border-slate-200 shadow-sm active:scale-95 disabled:opacity-50">
                 <X :size="14" />
               </button>
               <button @click="buySmartItem(item)" class="px-4 py-2 bg-red-50 hover:bg-red-100 text-red-700 text-xs font-bold rounded-lg transition-colors border border-red-100 shadow-sm active:scale-95 whitespace-nowrap">
                 + Add
               </button>
             </div>
           </div>
         </div>
      </div>

      <!-- Ingredient Inventory Data Table -->
      <div class="bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden">
        <div class="p-5 border-b border-slate-100 bg-slate-50 flex items-center justify-between">
          <div>
            <h3 class="font-bold text-slate-800">Today's Market List</h3>
            <p class="text-xs text-slate-500 mt-1">Automatically calculated based on Dietitian's meal assignments for today.</p>
          </div>
        </div>
        <!-- Mobile Card Layout -->
        <div class="md:hidden flex flex-col gap-3 p-4 bg-slate-50">
          <div v-for="item in filteredList" :key="item.id" class="bg-white p-4 rounded-xl shadow-sm border border-slate-200 relative" :class="{'border-emerald-200 bg-emerald-50/20': item.status === 'Purchased', 'border-orange-200 bg-orange-50/20': item.isSubstitute}">
            
            <div class="flex justify-between items-start mb-2">
              <div>
                <h4 class="font-bold text-slate-800 text-lg" :class="item.status === 'Purchased' && !item.isSubstitute ? 'text-slate-400 line-through' : ''">{{ item.name }}</h4>
                <span v-if="item.isSubstitute" class="text-[10px] font-bold text-orange-600 mt-0.5 block">UNPLANNED / SUBSTITUTE</span>
              </div>
              <div class="text-right">
                <span class="text-lg font-bold" :class="item.netToBuy > 0 ? 'text-purple-700' : 'text-emerald-600'">
                  {{ item.isSubstitute ? item.quantity : (item.netToBuy ?? item.quantity) }} <span class="text-sm font-medium">{{ item.unit }}</span>
                </span>
                <span v-if="!item.isSubstitute" class="block text-[10px] text-slate-500">Net to Buy</span>
              </div>
            </div>

            <div v-if="!item.isSubstitute" class="grid grid-cols-3 gap-2 text-center bg-slate-50 rounded-lg p-2 my-2 border border-slate-100 text-xs">
              <div>
                <span class="block text-[10px] text-slate-400 uppercase font-semibold">Required</span>
                <span class="font-bold text-slate-700">{{ item.requiredQty ?? item.quantity }} {{ item.unit }}</span>
              </div>
              <div>
                <span class="block text-[10px] text-slate-400 uppercase font-semibold">On-Hand</span>
                <span class="font-bold text-slate-700">{{ item.onHandQty ?? 0 }} {{ item.unit }}</span>
              </div>
              <div>
                <span class="block text-[10px] text-slate-400 uppercase font-semibold">Bought</span>
                <span class="font-bold text-emerald-700">{{ item.purchasedTodayQty ?? 0 }} {{ item.unit }}</span>
              </div>
            </div>

            <div class="flex justify-between items-center mt-4 gap-2">
              <span v-if="item.status === 'Pending'" class="flex items-center space-x-1 text-amber-600 font-medium text-xs">
                <Clock :size="14" />
                <span>Pending Purchase</span>
              </span>
              <span v-else-if="item.status === 'Partial'" class="flex items-center space-x-1 text-orange-600 font-bold text-xs">
                <Clock :size="14" />
                <span>Partial ({{ item.netToBuy }} {{ item.unit }} left)</span>
              </span>
              <span v-else class="flex items-center space-x-1 text-emerald-600 font-bold text-xs">
                <CheckCircle :size="14" />
                <span>Purchased</span>
              </span>

              <div class="flex items-center gap-2">
                <button v-if="item.status === 'Pending'" @click="openReceiptModal(item)" class="text-xs font-semibold px-4 py-2 rounded-lg bg-purple-600 text-white shadow-sm">
                  Log Purchase
                </button>
                <template v-else-if="item.status === 'Partial'">
                  <button @click="openReceiptModal(item)" class="text-xs font-semibold px-3 py-2 rounded-lg bg-purple-600 text-white shadow-sm">
                    Log Remaining
                  </button>
                  <button @click="undoPurchase(item.id)" class="text-xs font-semibold px-3 py-2 rounded-lg bg-slate-200 text-slate-700 shadow-sm">
                    Undo
                  </button>
                </template>
                <button v-else-if="!item.isSubstitute" @click="undoPurchase(item.id)" class="text-xs font-semibold px-4 py-2 rounded-lg bg-slate-200 text-slate-700 shadow-sm">
                  Undo
                </button>
                <button v-else @click="removeSubstitute(item.id)" class="text-xs font-semibold px-4 py-2 rounded-lg bg-red-100 text-red-700 shadow-sm">
                  Remove
                </button>
              </div>
            </div>
          </div>
          <div v-if="filteredList.length === 0" class="text-center py-6 text-sm text-slate-500">
            No items needed for today.
          </div>
        </div>

        <!-- Desktop Table Layout -->
        <div class="overflow-x-auto hidden md:block">
          <table class="w-full text-left border-collapse">
            <thead>
              <tr class="bg-white border-b border-slate-100 text-xs font-semibold text-slate-500 uppercase tracking-wider">
                <th class="py-3 px-5">Ingredient Name</th>
                <th class="py-3 px-5">Required</th>
                <th class="py-3 px-5">On-Hand</th>
                <th class="py-3 px-5">Net to Buy</th>
                <th class="py-3 px-5">Status</th>
                <th class="py-3 px-5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-100">
              <tr v-for="item in filteredList" :key="item.id" class="hover:bg-slate-50 transition-colors" :class="{'bg-emerald-50/30': item.status === 'Purchased', 'bg-orange-50/30': item.isSubstitute || item.status === 'Partial'}">
                <td class="py-3 px-5">
                  <div class="flex flex-col">
                    <span class="text-sm font-medium" :class="item.status === 'Purchased' && !item.isSubstitute ? 'text-slate-500 line-through' : 'text-slate-800'">
                      {{ item.name }}
                    </span>
                    <span v-if="item.isSubstitute" class="text-[10px] font-bold text-orange-600 mt-0.5">UNPLANNED / SUBSTITUTE</span>
                  </div>
                </td>
                <td class="py-3 px-5 text-sm font-semibold text-slate-700">
                  {{ item.requiredQty ?? item.quantity }} {{ item.unit }}
                </td>
                <td class="py-3 px-5 text-sm font-semibold text-slate-600">
                  {{ item.isSubstitute ? '—' : `${item.onHandQty ?? 0} ${item.unit}` }}
                </td>
                <td class="py-3 px-5">
                  <span class="text-sm font-bold" :class="(item.netToBuy ?? 0) > 0 ? 'text-purple-700' : 'text-emerald-600'">
                    {{ item.isSubstitute ? `${item.quantity} ${item.unit}` : `${item.netToBuy ?? 0} ${item.unit}` }}
                  </span>
                  <span v-if="!item.isSubstitute && (item.purchasedTodayQty ?? 0) > 0" class="block text-[11px] text-emerald-700 font-medium">
                    Bought today: {{ item.purchasedTodayQty }} {{ item.unit }}
                  </span>
                </td>
                <td class="py-3 px-5 text-sm">
                  <span v-if="item.status === 'Pending'" class="flex items-center space-x-1 text-amber-600 font-medium text-xs">
                    <Clock :size="14" />
                    <span>Pending Purchase</span>
                  </span>
                  <span v-else-if="item.status === 'Partial'" class="flex items-center space-x-1 text-orange-600 font-bold text-xs">
                    <Clock :size="14" />
                    <span>Partial ({{ item.netToBuy }} {{ item.unit }} left)</span>
                  </span>
                  <span v-else class="flex items-center space-x-1 text-emerald-600 font-bold text-xs">
                    <CheckCircle :size="14" />
                    <span>Purchased</span>
                  </span>
                </td>
                <td class="py-3 px-5 text-right">
                  <div class="inline-flex items-center justify-end gap-2">
                    <button 
                      v-if="item.status === 'Pending'"
                      @click="openReceiptModal(item)" 
                      class="text-xs font-semibold px-4 py-2 rounded-lg bg-purple-600 hover:bg-purple-700 text-white shadow-sm transition-all active:scale-95">
                      Log Purchase
                    </button>
                    <template v-else-if="item.status === 'Partial'">
                      <button 
                        @click="openReceiptModal(item)" 
                        class="text-xs font-semibold px-3.5 py-2 rounded-lg bg-purple-600 hover:bg-purple-700 text-white shadow-sm transition-all active:scale-95">
                        Log Remaining
                      </button>
                      <button 
                        @click="undoPurchase(item.id)" 
                        class="text-xs font-semibold px-3.5 py-2 rounded-lg bg-slate-200 hover:bg-slate-300 text-slate-700 shadow-sm transition-all active:scale-95">
                        Undo
                      </button>
                    </template>
                    <button 
                      v-else-if="!item.isSubstitute"
                      @click="undoPurchase(item.id)" 
                      class="text-xs font-semibold px-4 py-2 rounded-lg bg-slate-200 hover:bg-slate-300 text-slate-700 shadow-sm transition-all active:scale-95">
                      Undo
                    </button>
                    <button 
                      v-else
                      @click="removeSubstitute(item.id)" 
                      class="text-xs font-semibold px-4 py-2 rounded-lg bg-red-100 hover:bg-red-200 text-red-700 shadow-sm transition-all active:scale-95">
                      Remove
                    </button>
                  </div>
                </td>
              </tr>
              <tr v-if="filteredList.length === 0">
                <td colspan="6" class="py-8 text-center text-sm text-slate-400">No items needed for today's market list.</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <!-- Ingredient Master List (with category management) -->
      <div class="bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden mt-6">
        <div class="p-5 border-b border-slate-100 bg-slate-50 flex items-center justify-between">
          <div>
            <h3 class="font-bold text-slate-800">Ingredient Master List & Inventory</h3>
            <p class="text-xs text-slate-500 mt-1">Manage ingredient details and view current stock levels.</p>
          </div>
        </div>
        
        <!-- Mobile Card Layout -->
        <div class="md:hidden flex flex-col gap-3 p-4 bg-slate-50">
          <div v-for="ing in dataStore.inventory" :key="ing.id" class="bg-white p-4 rounded-xl shadow-sm border border-slate-200">
            <div class="flex justify-between items-start mb-2">
              <h4 class="font-bold text-slate-800 capitalize text-lg">{{ ing.name }}</h4>
              <span class="inline-flex items-center text-xs font-semibold" :class="ing.status === 'Low Stock' ? 'text-red-700' : 'text-slate-700'">
                <span class="w-2 h-2 rounded-full mr-1.5 shrink-0" :class="ing.status === 'Low Stock' ? 'bg-red-500' : 'bg-emerald-500'"></span>
                {{ ing.status }}
              </span>
            </div>
            <div class="flex justify-between items-center mb-3">
              <span class="text-xs font-medium text-slate-500">{{ ing.category || 'Other' }}</span>
              <div class="text-right">
                <span class="text-sm font-bold text-purple-700">Stock: {{ ing.quantity }} {{ ing.unit }}</span>
              </div>
            </div>
            <div class="border-t border-slate-100 pt-3 text-right">
              <button @click="openEditIngredient(ing)" class="text-xs font-semibold px-3 py-2 rounded-lg bg-indigo-50 text-indigo-700 border border-indigo-200 flex items-center space-x-1 ml-auto">
                <Pencil :size="14" />
                <span>Edit</span>
              </button>
            </div>
          </div>
          <div v-if="dataStore.inventory.length === 0" class="text-center py-6 text-sm text-slate-500">
            No ingredients found.
          </div>
        </div>

        <!-- Desktop Table Layout -->
        <div class="overflow-x-auto hidden md:block">
          <table class="w-full text-left border-collapse">
            <thead>
              <tr class="bg-white border-b border-slate-100 text-xs font-semibold text-slate-500 uppercase tracking-wider">
                <th class="py-3 px-5">Ingredient Name</th>
                <th class="py-3 px-5">Category</th>
                <th class="py-3 px-5">Current Stock</th>
                <th class="py-3 px-5">Unit</th>
                <th class="py-3 px-5">Status</th>
                <th class="py-3 px-5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-100">
              <tr v-for="ing in dataStore.inventory" :key="ing.id" class="hover:bg-slate-50 transition-colors">
                <td class="py-3 px-5 text-sm font-semibold text-slate-800 capitalize">{{ ing.name }}</td>
                <td class="py-3 px-5 text-xs font-medium text-slate-600">
                  {{ ing.category || 'Other' }}
                </td>
                <td class="py-3 px-5 text-sm font-bold text-purple-700">{{ ing.quantity }}</td>
                <td class="py-3 px-5 text-sm text-slate-500">{{ ing.unit }}</td>
                <td class="py-3 px-5">
                  <span class="inline-flex items-center text-xs font-semibold" :class="ing.status === 'Low Stock' ? 'text-red-700' : 'text-slate-700'">
                    <span class="w-2 h-2 rounded-full mr-1.5 shrink-0" :class="ing.status === 'Low Stock' ? 'bg-red-500' : 'bg-emerald-500'"></span>
                    {{ ing.status }}
                  </span>
                </td>
                <td class="py-3 px-5 text-right">
                  <button
                    @click="openEditIngredient(ing)"
                    class="text-xs font-semibold px-3 py-2 rounded-lg bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border border-indigo-200 transition-all active:scale-95 flex items-center space-x-1 ml-auto"
                  >
                    <Pencil :size="14" />
                    <span>Edit</span>
                  </button>
                </td>
              </tr>
              <tr v-if="dataStore.inventory.length === 0">
                <td colspan="6" class="py-8 text-center text-sm text-slate-400">No ingredients found in the database.</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

    </div>

    <!-- Edit Ingredient Modal -->
    <div v-if="showEditIngredientModal" class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div class="bg-white rounded-xl shadow-2xl w-full max-w-md flex flex-col overflow-hidden">
        <div class="bg-gradient-to-r from-indigo-600 to-purple-600 text-white p-5 flex items-center justify-between shrink-0">
          <div class="flex items-center space-x-2">
            <Pencil :size="20" />
            <h3 class="text-lg font-bold">Edit Ingredient</h3>
          </div>
          <button @click="showEditIngredientModal = false" class="text-white hover:text-purple-100 transition-colors p-1 bg-white/10 rounded-lg">
            <X :size="18" />
          </button>
        </div>
        <form @submit.prevent="handleEditIngredientSubmit" novalidate class="p-6 space-y-4">
          <div>
            <label class="block text-sm font-bold text-slate-700 mb-1">Ingredient Name</label>
            <input type="text" v-model="editIngredientForm.name" @input="editIngredientForm.name = toTitleCase($event.target.value); editIngredientErrors.name = ''" required class="w-full px-4 py-2 border rounded-lg outline-none text-sm shadow-sm" :class="editIngredientErrors.name ? 'border-red-400 bg-red-50/30 focus:border-red-500' : 'border-slate-300 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500'" />
            <p v-if="editIngredientErrors.name" class="text-xs text-red-600 font-medium mt-1">{{ editIngredientErrors.name }}</p>
          </div>
          <div>
            <label class="block text-sm font-bold text-slate-700 mb-1">Report Category *</label>
            <p class="text-xs text-slate-500 mb-2">This category is used to group spending in the Provincial Capitol Report.</p>
            <select v-model="editIngredientForm.category" required class="w-full px-4 py-2 border border-slate-300 rounded-lg focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 outline-none text-sm shadow-sm bg-white">
              <option value="Cereals/Rice">🍚 Cereals/Rice</option>
              <option value="Meat/Poultry">🥩 Meat/Poultry</option>
              <option value="Fish/Seafood">🐟 Fish/Seafood</option>
              <option value="Vegetables/Fruits">🥦 Vegetables/Fruits</option>
              <option value="Condiments/Cooking Needs">🧂 Condiments/Cooking Needs</option>
              <option value="Dairy/Eggs">🥚 Dairy/Eggs</option>
              <option value="LPG/Fuel">🔥 LPG/Fuel</option>
              <option value="Other">📦 Other</option>
            </select>
          </div>
          <div class="grid grid-cols-2 gap-4">
            <div>
              <label class="block text-sm font-bold text-slate-700 mb-1">Reorder Level</label>
              <input type="number" step="any" v-model.number="editIngredientForm.reorderLevel" min="0" max="1000000" @input="editIngredientErrors.reorderLevel = ''" class="w-full px-4 py-2 border rounded-lg outline-none text-sm shadow-sm" :class="editIngredientErrors.reorderLevel ? 'border-red-400 bg-red-50/30 focus:border-red-500' : 'border-slate-300 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500'" />
              <p v-if="editIngredientErrors.reorderLevel" class="text-xs text-red-600 font-medium mt-1">{{ editIngredientErrors.reorderLevel }}</p>
            </div>
            <div>
              <label class="block text-sm font-bold text-slate-700 mb-1">Unit</label>
              <select v-model="editIngredientForm.unit" class="w-full px-4 py-2 border border-slate-300 rounded-lg focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 outline-none text-sm shadow-sm bg-white">
                <option value="kg">kg</option>
                <option value="g">g</option>
                <option value="liters">liters</option>
                <option value="pieces">pieces</option>
                <option value="tanks">tanks</option>
                <option value="packs">packs</option>
              </select>
            </div>
          </div>
          <div class="flex justify-end space-x-3 pt-2">
            <button type="button" @click="showEditIngredientModal = false" class="px-5 py-2 rounded-lg border border-slate-300 text-slate-600 text-sm font-semibold hover:bg-slate-50 transition-colors">Cancel</button>
            <button type="submit" :disabled="isSavingIngredient" class="px-5 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold shadow-sm transition-colors disabled:opacity-60">
              {{ isSavingIngredient ? 'Saving...' : 'Save Changes' }}
            </button>
          </div>
        </form>
      </div>
    </div>

    <!-- Log Receipt Modal -->
    <div v-if="showReceiptModal" class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div class="bg-white rounded-xl shadow-2xl w-full max-w-sm flex flex-col overflow-hidden">
        <!-- header -->
        <div class="bg-gradient-to-r from-purple-600 to-indigo-600 text-white p-5 flex items-center justify-between shrink-0">
          <div class="flex items-center space-x-2">
            <CheckCircle :size="20" />
            <h3 class="text-lg font-bold">Log Market Receipt</h3>
          </div>
          <button @click="showReceiptModal = false" class="text-white hover:text-purple-100 transition-colors p-1 bg-white/10 rounded-lg">
            <X :size="18" />
          </button>
        </div>

        <!-- modal body -->
        <form @submit.prevent="handleReceiptSubmit" novalidate class="p-6 space-y-5">
          <div v-if="selectedReceiptItem" class="bg-slate-50 p-4 rounded-lg border border-slate-100 space-y-2.5">
            <div>
              <p class="text-xs text-slate-500 uppercase font-bold tracking-wider mb-1">Purchasing</p>
              <h4 class="text-lg font-bold text-slate-800">{{ selectedReceiptItem.name }}</h4>
            </div>
            <div class="grid grid-cols-3 gap-2 text-center pt-2 border-t border-slate-200/70 text-xs">
              <div>
                <span class="block text-[10px] text-slate-400 uppercase font-semibold">Required</span>
                <span class="font-bold text-slate-700">{{ selectedReceiptItem.requiredQty ?? selectedReceiptItem.quantity }} {{ selectedReceiptItem.unit }}</span>
              </div>
              <div>
                <span class="block text-[10px] text-slate-400 uppercase font-semibold">On-Hand</span>
                <span class="font-bold text-slate-700">{{ selectedReceiptItem.onHandQty ?? 0 }} {{ selectedReceiptItem.unit }}</span>
              </div>
              <div>
                <span class="block text-[10px] text-slate-400 uppercase font-semibold">Net to Buy</span>
                <span class="font-bold text-purple-700">{{ selectedReceiptItem.netToBuy ?? selectedReceiptItem.quantity }} {{ selectedReceiptItem.unit }}</span>
              </div>
            </div>
          </div>

          <div>
            <label class="block text-sm font-bold text-slate-700 mb-2">
              Quantity Purchased ({{ selectedReceiptItem?.unit || 'unit' }}) *
            </label>
            <input
              type="number"
              step="any"
              v-model.number="receiptForm.quantity"
              required
              min="0.01"
              max="100000"
              @input="receiptError = ''"
              class="w-full px-4 py-2.5 border rounded-xl outline-none text-base font-bold text-slate-800 shadow-sm transition-all"
              :class="receiptError ? 'border-red-400 bg-red-50/30 focus:border-red-500' : 'border-slate-300 focus:border-purple-500 focus:ring-2 focus:ring-purple-200'"
            />
            <p
              v-if="selectedReceiptItem && Number(receiptForm.quantity) > 0 && Number(receiptForm.quantity) < Number(selectedReceiptItem.netToBuy || 0)"
              class="text-[11px] text-blue-700 bg-blue-50 border border-blue-200 rounded-lg px-2.5 py-1.5 mt-2 font-medium"
            >
              Partial purchase: logging {{ Number(receiptForm.quantity).toFixed(2) }} of {{ Number(selectedReceiptItem.netToBuy).toFixed(2) }} {{ selectedReceiptItem.unit }} needed will leave
              <strong>{{ Math.max(0, Number(selectedReceiptItem.netToBuy) - Number(receiptForm.quantity)).toFixed(2) }} {{ selectedReceiptItem.unit }}</strong> remaining on Today's Market List.
            </p>
          </div>

          <div>
            <label class="block text-sm font-bold text-slate-700 mb-2">Exact Amount Paid (Total) *</label>
            <div class="relative">
              <span class="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 font-bold">₱</span>
              <input type="number" step="0.01" v-model.number="receiptForm.totalCost" required placeholder="0.00" min="0.01" max="1000000" @input="receiptError = ''" class="w-full pl-9 pr-4 py-3 border rounded-xl outline-none text-lg font-bold text-slate-800 shadow-sm transition-all" :class="receiptError ? 'border-red-400 bg-red-50/30 focus:border-red-500' : 'border-slate-300 focus:border-purple-500 focus:ring-2 focus:ring-purple-200'" />
            </div>
            <p v-if="receiptError" class="text-xs text-red-600 font-semibold mt-2">{{ receiptError }}</p>
            <p class="text-[11px] text-slate-500 mt-2 leading-relaxed">Enter the total amount paid at the market.</p>
          </div>

          <!-- footer buttons -->
          <div class="border-t border-slate-100 pt-5 mt-6 flex gap-3 justify-end shrink-0">
            <button type="button" @click="showReceiptModal = false" class="px-5 py-2.5 text-slate-700 font-semibold bg-white border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors shadow-sm text-sm">
              Cancel
            </button>
            <button type="submit" class="px-5 py-2.5 bg-purple-600 text-white font-semibold rounded-lg hover:bg-purple-700 transition-colors shadow-sm text-sm flex items-center space-x-2">
              <CheckCircle :size="16" />
              <span>Confirm Purchase</span>
            </button>
          </div>
        </form>
      </div>
    </div>

    <!-- Bulk Stock In Modal (Teleported to body; no accidental backdrop dismissal) -->
    <Teleport to="body">
      <div
        v-if="showBulkStockModal"
        class="fixed inset-0 bg-black/50 backdrop-blur-[1px] flex items-center justify-center z-[60] p-4"
        @mousedown.self.stop
        @click.self.stop
      >
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="bulk-stock-modal-title"
          class="bg-white rounded-xl shadow-2xl w-full max-w-lg max-h-[90vh] flex flex-col overflow-hidden"
          @mousedown.stop
          @click.stop
        >
          <div class="bg-gradient-to-r from-emerald-500 to-teal-600 text-white p-5 flex items-center justify-between shrink-0">
            <div class="flex items-center space-x-2">
              <PackagePlus :size="24" />
              <h3 id="bulk-stock-modal-title" class="text-xl font-bold">Bulk Stock In / Consumables</h3>
            </div>
            <button
              type="button"
              @click="requestCloseBulkStockModal"
              :disabled="isLoggingBulk"
              aria-label="Close Bulk Stock In modal"
              class="text-white hover:text-emerald-100 transition-colors p-1 bg-white/10 rounded-lg cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <X :size="20" />
            </button>
          </div>

          <form @submit.prevent="handleBulkStockIn" novalidate class="p-6 space-y-4 overflow-y-auto flex-1">
            <div class="bg-emerald-50 p-3 rounded-lg border border-emerald-100">
              <p class="text-xs text-emerald-800">Use this to log bulk purchases (e.g. 25kg Rice, 1 Gallon Oil). The system will skip adding these items to the Daily Market List until the stock runs low.</p>
            </div>

            <div
              v-if="bulkError"
              role="alert"
              class="p-3 rounded-lg bg-red-50 border border-red-200 text-xs font-semibold text-red-700 flex items-start gap-2"
            >
              <AlertTriangle :size="15" class="text-red-500 shrink-0 mt-0.5" />
              <span>{{ bulkError }}</span>
            </div>

            <div class="space-y-4">
              <div
                v-for="(row, rowIdx) in bulkRows"
                :key="row.rowId"
                class="space-y-4"
                :class="bulkRows.length > 1 ? 'p-4 rounded-xl border border-slate-200 bg-slate-50/50' : ''"
              >
                <div v-if="bulkRows.length > 1" class="flex items-center justify-between border-b border-slate-200/80 pb-2">
                  <span class="text-xs font-bold uppercase tracking-wider text-emerald-700">Stock-In Entry #{{ rowIdx + 1 }}</span>
                  <button
                    type="button"
                    @click="removeBulkRow(row.rowId)"
                    :disabled="isLoggingBulk"
                    class="inline-flex items-center gap-1 text-xs font-semibold text-red-600 hover:text-red-700 hover:bg-red-50 px-2 py-1 rounded-md transition-colors cursor-pointer disabled:opacity-50"
                  >
                    <Trash2 :size="13" />
                    <span>Remove</span>
                  </button>
                </div>

                <div>
                  <label class="block text-sm font-bold text-slate-700 mb-1">Select Ingredient / Consumable *</label>
                  <FormSelectDropdown
                    v-model="row.name"
                    :options="bulkIngredientOptions"
                    :searchable="true"
                    :allow-custom="true"
                    :title-case-input="true"
                    :required="true"
                    :disabled="isLoggingBulk"
                    placeholder="Search or type new ingredient..."
                    empty-text="No matching ingredients found. Type a new name to add it."
                    @select="(item) => handleBulkIngredientSelect(row, item)"
                    @input-text="() => { row.ingredientId = null; bulkError = ''; }"
                    @clear="() => handleBulkIngredientClear(row)"
                  />
                </div>

                <div class="grid grid-cols-2 gap-4">
                  <div>
                    <label class="block text-sm font-bold text-slate-700 mb-1">Quantity Added *</label>
                    <input
                      type="number"
                      step="any"
                      v-model.number="row.quantity"
                      required
                      min="0.01"
                      max="100000"
                      :disabled="isLoggingBulk"
                      class="w-full px-4 py-2 border border-slate-300 rounded-lg focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 outline-none text-sm shadow-sm bg-white disabled:bg-slate-50"
                    />
                  </div>
                  <div>
                    <label class="block text-sm font-bold text-slate-700 mb-1">Unit *</label>
                    <FormSelectDropdown
                      v-model="row.unit"
                      :options="bulkUnitOptions"
                      :searchable="false"
                      :disabled="isLoggingBulk"
                      placeholder="Select unit..."
                      @select="() => handleBulkUnitSelect(row)"
                    />
                  </div>
                </div>

                <div>
                  <label class="block text-sm font-bold text-slate-700 mb-1">Total Cost (₱) *</label>
                  <input
                    type="number"
                    step="0.01"
                    v-model.number="row.totalCost"
                    required
                    min="0.01"
                    max="1000000"
                    placeholder="0.00"
                    :disabled="isLoggingBulk"
                    class="w-full px-4 py-2 border border-slate-300 rounded-lg focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 outline-none text-sm shadow-sm bg-white disabled:bg-slate-50"
                  />
                </div>
              </div>
            </div>

            <!-- Add Row Action & Multi-Item Cost Summary -->
            <div class="flex flex-wrap items-center justify-between gap-2 pt-1">
              <button
                type="button"
                @click="addBulkRow"
                :disabled="isLoggingBulk"
                class="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-700 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 px-3 py-1.5 rounded-lg transition-colors cursor-pointer disabled:opacity-50"
              >
                <Plus :size="14" />
                <span>Add Another Item</span>
              </button>
              <span v-if="bulkRows.length > 1" class="text-xs font-bold text-slate-600">
                {{ bulkRows.length }} entries • Combined Total: <span class="text-emerald-700">₱{{ bulkCombinedTotalCost.toFixed(2) }}</span>
              </span>
            </div>

            <div class="border-t border-slate-100 pt-5 mt-4 flex gap-3 justify-end shrink-0">
              <button
                type="button"
                @click="requestCloseBulkStockModal"
                :disabled="isLoggingBulk"
                class="px-6 py-2.5 text-slate-700 font-semibold bg-white border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors shadow-sm text-sm cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Cancel
              </button>
              <button
                type="submit"
                :disabled="isLoggingBulk"
                class="px-6 py-2.5 bg-emerald-600 text-white font-semibold rounded-lg hover:bg-emerald-700 transition-colors shadow-sm text-sm inline-flex items-center space-x-2 cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
              >
                <span v-if="isLoggingBulk" class="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin"></span>
                <PackagePlus v-else :size="16" />
                <span>{{ isLoggingBulk ? 'Saving...' : 'Log Bulk Stock In' }}</span>
              </button>
            </div>
          </form>
        </div>
      </div>
    </Teleport>

    <!-- Unplanned Purchase Modal -->
    <div v-if="showUnplannedModal" class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div class="bg-white rounded-xl shadow-2xl w-full max-w-lg flex flex-col overflow-hidden">
        <!-- header -->
        <div class="bg-gradient-to-r from-orange-500 to-amber-500 text-white p-5 flex items-center justify-between shrink-0">
          <div class="flex items-center space-x-2">
            <Plus :size="24" />
            <h3 class="text-xl font-bold">Log Unplanned Purchase</h3>
          </div>
          <button @click="showUnplannedModal = false" class="text-white hover:text-orange-100 transition-colors p-1 bg-white/10 rounded-lg">
            <X :size="20" />
          </button>
        </div>

        <!-- modal body -->
        <form @submit.prevent="handleUnplannedPurchase" novalidate class="p-6 space-y-4 overflow-y-auto">
          <div class="bg-orange-50 p-3 rounded-lg border border-orange-100 mb-4">
            <p class="text-xs text-orange-800">Use this form to log items you bought that were <strong>not on the Daily Market List</strong> (e.g. Budget adjustments, substitutions).</p>
          </div>

          <div>
            <label class="block text-sm font-bold text-slate-700 mb-1">Ingredient Name *</label>
            <input type="text" v-model="unplannedForm.name" @input="unplannedForm.name = toTitleCase($event.target.value); unplannedErrors.name = ''" required placeholder="e.g. Pork Belly" class="w-full px-4 py-2 border rounded-lg outline-none text-sm shadow-sm" :class="unplannedErrors.name ? 'border-red-400 bg-red-50/30 focus:border-red-500' : 'border-slate-300 focus:border-orange-500 focus:ring-1 focus:ring-orange-500'" />
            <p v-if="unplannedErrors.name" class="text-xs text-red-600 font-medium mt-1">{{ unplannedErrors.name }}</p>
          </div>

          <div>
            <label class="block text-sm font-bold text-slate-700 mb-1">Category *</label>
            <select v-model="unplannedForm.category" required class="w-full px-4 py-2 border border-slate-300 rounded-lg focus:border-orange-500 focus:ring-1 focus:ring-orange-500 outline-none text-sm shadow-sm bg-white">
              <option value="Meat">Meat</option>
              <option value="Seafood">Seafood</option>
              <option value="Vegetables">Vegetables</option>
              <option value="Grains">Grains</option>
              <option value="Pantry">Pantry / Condiments</option>
            </select>
          </div>

          <div class="grid grid-cols-2 gap-4">
            <div>
              <label class="block text-sm font-bold text-slate-700 mb-1">Quantity *</label>
              <input type="number" step="any" v-model.number="unplannedForm.quantity" required min="0.01" max="100000" @input="unplannedErrors.quantity = ''" class="w-full px-4 py-2 border rounded-lg outline-none text-sm shadow-sm" :class="unplannedErrors.quantity ? 'border-red-400 bg-red-50/30 focus:border-red-500' : 'border-slate-300 focus:border-orange-500 focus:ring-1 focus:ring-orange-500'" />
              <p v-if="unplannedErrors.quantity" class="text-xs text-red-600 font-medium mt-1">{{ unplannedErrors.quantity }}</p>
            </div>
            <div>
              <label class="block text-sm font-bold text-slate-700 mb-1">Unit *</label>
              <select v-model="unplannedForm.unit" required class="w-full px-4 py-2 border border-slate-300 rounded-lg focus:border-orange-500 focus:ring-1 focus:ring-orange-500 outline-none text-sm shadow-sm bg-white">
                <option value="kg">kg</option>
                <option value="g">g</option>
                <option value="liters">liters</option>
                <option value="pieces">pieces</option>
              </select>
            </div>
          </div>

          <div class="grid grid-cols-2 gap-4 mt-4">
            <div>
              <label class="block text-sm font-bold text-slate-700 mb-1">Total Cost (₱) *</label>
              <input type="number" step="0.01" v-model.number="unplannedForm.totalCost" required min="0.01" max="1000000" placeholder="0.00" @input="unplannedErrors.totalCost = ''" class="w-full px-4 py-2 border rounded-lg outline-none text-sm shadow-sm" :class="unplannedErrors.totalCost ? 'border-red-400 bg-red-50/30 focus:border-red-500' : 'border-slate-300 focus:border-orange-500 focus:ring-1 focus:ring-orange-500'" />
              <p v-if="unplannedErrors.totalCost" class="text-xs text-red-600 font-medium mt-1">{{ unplannedErrors.totalCost }}</p>
            </div>
            <div>
              <label class="block text-sm font-bold text-slate-700 mb-1">Reason *</label>
              <input type="text" v-model="unplannedForm.reason" @input="unplannedForm.reason = $event.target.value.charAt(0).toUpperCase() + $event.target.value.slice(1); unplannedErrors.reason = ''" required placeholder="e.g. Price adj." class="w-full px-4 py-2 border rounded-lg outline-none text-sm shadow-sm" :class="unplannedErrors.reason ? 'border-red-400 bg-red-50/30 focus:border-red-500' : 'border-slate-300 focus:border-orange-500 focus:ring-1 focus:ring-orange-500'" />
              <p v-if="unplannedErrors.reason" class="text-xs text-red-600 font-medium mt-1">{{ unplannedErrors.reason }}</p>
            </div>
          </div>

          <!-- footer buttons -->
          <div class="border-t border-slate-100 pt-5 mt-6 flex gap-3 justify-end shrink-0">
            <button type="button" @click="showUnplannedModal = false" class="px-6 py-2.5 text-slate-700 font-semibold bg-white border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors shadow-sm text-sm">
              Cancel
            </button>
            <button type="submit" class="px-6 py-2.5 bg-orange-500 text-white font-semibold rounded-lg hover:bg-orange-600 transition-colors shadow-sm text-sm">
              Log Unplanned Purchase
            </button>
          </div>
        </form>
      </div>
    </div>
    </div>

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
import { ref, computed, watch, onMounted, onUnmounted } from 'vue';
import { useDataStore, getLocalDateStr } from '@/stores/dataStore';
import { useAuthStore } from '@/stores/authStore';
import api from '@/utils/api';
import { ShoppingCart, CheckCircle, Clock, Search, Plus, X, Pencil, PackagePlus, AlertTriangle, ChevronDown, ChevronUp, Trash2 } from 'lucide-vue-next';
import { useRealtimeClock } from '@/composables/useRealtimeClock';
import { useDialog } from '@/composables/useDialog';
import PrintDownloadActions from '@/components/common/PrintDownloadActions.vue';
import ToastNotification from '@/components/common/ToastNotification.vue';
import FormSelectDropdown from '@/components/common/FormSelectDropdown.vue';
import { exportMarketListPdf } from '@/utils/pdfDocuments';
import {
  INGREDIENT_REORDER_MIN,
  INGREDIENT_REORDER_MAX,
  PURCHASE_QTY_MIN,
  PURCHASE_QTY_MAX,
  PURCHASE_COST_MIN,
  PURCHASE_COST_MAX,
  validateNumericRange,
  mapLaravelErrors
} from '@/utils/validationHelpers';

const dataStore = useDataStore();
const dialog = useDialog();
const authStore = useAuthStore();
const { currentDate, currentTime, greeting } = useRealtimeClock();
const searchQuery = ref('');
const isSmartBuyExpanded = ref(true);
const isDismissing = ref(false);

onMounted(async () => {
  await Promise.all([
    dataStore.fetchMealAssignments(getLocalDateStr()),
    dataStore.fetchIngredients(),
    dataStore.fetchDishes(),
    dataStore.fetchStockMovementLogs(),
    dataStore.fetchPurchaseHistory()
  ]);
});

// Dynamic JIT ingredients aggregation for today's menu
const dailyMarketList = ref([]); 
watch([() => dataStore.mealAssignments, () => dataStore.dishes, () => dataStore.stockMovementLogs, () => dataStore.inventory, () => dataStore.purchaseOrders], () => {
  const todayStr = getLocalDateStr();

  // 1. Filter today's assignments (exclude pending and cancelled)
  const todayAssignments = dataStore.mealAssignments.filter(ma => ma.date === todayStr && ma.status !== 'pending' && ma.status !== 'cancelled');
  const aggregation = {};

  // 2. Loop and aggregate ingredients (case-insensitive key)
  todayAssignments.forEach(ma => {
    const slots = [];
    if (ma.breakfastStatus !== 'cancelled') {
      const bDeducted = ma.breakfastStatus === 'ready' || ma.breakfastStatus === 'served';
      slots.push({ name: ma.breakfastCarb, portion: ma.breakfastPortion || 1.0, deducted: bDeducted });
      slots.push({ name: ma.breakfastProtein, portion: ma.breakfastPortion || 1.0, deducted: bDeducted });
      slots.push({ name: ma.breakfastSide, portion: ma.breakfastPortion || 1.0, deducted: bDeducted });
    }
    if (ma.lunchStatus !== 'cancelled') {
      const lDeducted = ma.lunchStatus === 'ready' || ma.lunchStatus === 'served';
      slots.push({ name: ma.lunchCarb, portion: ma.lunchPortion || 1.0, deducted: lDeducted });
      slots.push({ name: ma.lunchProtein, portion: ma.lunchPortion || 1.0, deducted: lDeducted });
      slots.push({ name: ma.lunchSide, portion: ma.lunchPortion || 1.0, deducted: lDeducted });
    }
    if (ma.dinnerStatus !== 'cancelled') {
      const dDeducted = ma.dinnerStatus === 'ready' || ma.dinnerStatus === 'served';
      slots.push({ name: ma.dinnerCarb, portion: ma.dinnerPortion || 1.0, deducted: dDeducted });
      slots.push({ name: ma.dinnerProtein, portion: ma.dinnerPortion || 1.0, deducted: dDeducted });
      slots.push({ name: ma.dinnerSide, portion: ma.dinnerPortion || 1.0, deducted: dDeducted });
    }

    slots.forEach(slot => {
      if (!slot.name || slot.name === 'None' || slot.name === 'None Assigned') return;
      const dish = dataStore.dishes.find(d => d.name === slot.name);
      if (!dish) return;

      (dish.ingredients || []).forEach(ing => {
        const qtyRequired = parseFloat(ing.qty || 0) * slot.portion;
        if (qtyRequired <= 0) return;
        const ingName = String(ing.name || '').trim();
        if (!ingName) return;
        const key = ingName.toLowerCase();
        const unit = ing.unit;

        if (!aggregation[key]) {
          aggregation[key] = {
            name: ingName,
            category: ing.type || 'Pantry',
            quantity: 0,
            uncompletedQuantity: 0,
            unit: unit
          };
        }
        aggregation[key].quantity += qtyRequired;
        if (!slot.deducted) {
          aggregation[key].uncompletedQuantity += qtyRequired;
        }
      });
    });
  });

  // Active (non-voided) purchase receipts from today
  const todayPOs = (dataStore.purchaseOrders || []).filter(po => {
    if (!po || !po.date) return false;
    return getLocalDateStr(new Date(po.date)) === todayStr;
  });

  // 3. Format list for table rendering
  const generatedItems = [];
  const includedNames = new Set();

  Object.values(aggregation).forEach((item, index) => {
    const itemKey = item.name.toLowerCase();

    // Sum ALL active (non-voided) purchase lines logged today for this ingredient
    let purchasedTodayQty = 0;
    let purchasedTodayCost = 0;
    todayPOs.forEach(po => {
      (po.items || []).forEach(pi => {
        if (String(pi.name || '').trim().toLowerCase() === itemKey) {
          purchasedTodayQty += Number(pi.qty || 0);
          purchasedTodayCost += Number(pi.cost || 0);
        }
      });
    });

    const invItem = dataStore.inventory.find(i => i.name.toLowerCase() === itemKey);
    const requiredQty = parseFloat(item.quantity.toFixed(2));
    const uncompletedQty = parseFloat(item.uncompletedQuantity.toFixed(2));
    const onHandQty = parseFloat(Number(invItem?.quantity ?? 0).toFixed(2));
    const netToBuy = parseFloat(Math.max(0, uncompletedQty - onHandQty).toFixed(2));
    const boughtQtyRounded = parseFloat(purchasedTodayQty.toFixed(2));

    // SMART INVENTORY CHECK: Check if there's enough stock above reorder level for remaining uncompleted shifts
    let needsPurchase = uncompletedQty > 0;
    if (needsPurchase && invItem) {
      const remainingStock = onHandQty - uncompletedQty;
      if (remainingStock > invItem.reorderLevel && netToBuy <= 0) {
        needsPurchase = false;
      }
    }

    // Keep item visible if there is still a deficit, reorder-buffer need, or any purchase logged today
    if (netToBuy > 0 || boughtQtyRounded > 0 || needsPurchase) {
      let itemStatus = 'Pending';
      if (netToBuy <= 0 && boughtQtyRounded > 0) {
        itemStatus = 'Purchased';
      } else if (netToBuy > 0 && boughtQtyRounded > 0) {
        itemStatus = 'Partial';
      } else if (netToBuy <= 0 && !needsPurchase) {
        itemStatus = 'Purchased';
      }

      includedNames.add(itemKey);
      generatedItems.push({
        id: `M${String(index + 1).padStart(3, '0')}`,
        name: item.name,
        category: invItem?.category || item.category,
        requiredQty,
        onHandQty,
        netToBuy,
        purchasedTodayQty: boughtQtyRounded,
        quantity: netToBuy > 0 ? netToBuy : requiredQty,
        unit: item.unit || invItem?.unit || '',
        status: itemStatus,
        totalCost: purchasedTodayCost > 0 ? purchasedTodayCost : null
      });
    }
  });

  // Also keep today's Unplanned / Substitute purchases visible on Today's Market List
  todayPOs.forEach((po) => {
    const notes = String(po.notes || '');
    if (!notes.toLowerCase().startsWith('unplanned purchase:')) return;
    const reason = notes.replace(/^unplanned purchase:\s*/i, '').trim();
    (po.items || []).forEach((pi, pIdx) => {
      const name = String(pi.name || '').trim();
      const key = name.toLowerCase();
      if (!name || includedNames.has(key)) return;
      includedNames.add(key);
      generatedItems.push({
        id: `U-${po.id}-${pIdx}`,
        name,
        category: 'Unplanned',
        quantity: parseFloat(Number(pi.qty || 0).toFixed(2)),
        unit: pi.unit || '',
        status: 'Purchased',
        isSubstitute: true,
        totalCost: Number(pi.cost || po.totalCost || 0),
        reason
      });
    });
  });
  
  dailyMarketList.value = generatedItems;
}, { immediate: true });

const totalItems = computed(() => dailyMarketList.value.length);
const purchasedItems = computed(() => dailyMarketList.value.filter(i => i.status === 'Purchased').length);
const pendingItems = computed(() => dailyMarketList.value.filter(i => i.status === 'Pending' || i.status === 'Partial').length);

const filteredList = computed(() => {
  let list = [...dailyMarketList.value];
  if (searchQuery.value) {
    const q = searchQuery.value.toLowerCase();
    list = list.filter(item => 
      item.name.toLowerCase().includes(q)
    );
  }
  return list;
});

// Log Receipt Modal Logic
const showReceiptModal = ref(false);
const selectedReceiptItem = ref(null);
const receiptForm = ref({ quantity: null, totalCost: null });
const receiptError = ref('');
const isLoggingReceipt = ref(false);
const isLoggingUnplanned = ref(false);
const isLoggingBulk = ref(false);

function openReceiptModal(item) {
  selectedReceiptItem.value = item;
  receiptForm.value.quantity = item.netToBuy > 0 ? item.netToBuy : item.quantity;
  receiptForm.value.totalCost = null;
  receiptError.value = '';
  showReceiptModal.value = true;
}

async function handleReceiptSubmit() {
  if (isLoggingReceipt.value) return;
  receiptError.value = '';
  const qtyErr = validateNumericRange(receiptForm.value.quantity, {
    label: 'Quantity purchased',
    min: PURCHASE_QTY_MIN,
    max: PURCHASE_QTY_MAX,
    required: true
  });
  if (!selectedReceiptItem.value || qtyErr) {
    receiptError.value = qtyErr || 'Please select a valid item.';
    return;
  }
  const costErr = validateNumericRange(receiptForm.value.totalCost, {
    label: 'Amount paid',
    min: PURCHASE_COST_MIN,
    max: PURCHASE_COST_MAX,
    required: true,
    unit: '₱'
  });
  if (costErr) {
    receiptError.value = costErr;
    return;
  }
  const qty = Number(receiptForm.value.quantity);
  const cost = Number(receiptForm.value.totalCost);

  const itemName = selectedReceiptItem.value.name;
  const itemUnit = selectedReceiptItem.value.unit;
  isLoggingReceipt.value = true;
  try {
    await dataStore.addPurchaseOrder({
      id: `MP${Date.now()}`,
      marketLocation: 'Manticao Public Market',
      date: getLocalDateStr(),
      items: [{ 
        name: selectedReceiptItem.value.name, 
        qty: qty, 
        unit: selectedReceiptItem.value.unit, 
        cost: cost 
      }],
      totalCost: cost,
      notes: 'Logged directly from Daily Market List'
    });

    await Promise.all([
      dataStore.fetchIngredients(),
      dataStore.fetchPurchaseHistory()
    ]);

    showReceiptModal.value = false;
    showToast({
      title: 'Purchase Record Saved Successfully',
      message: `Logged ${qty} ${itemUnit} of ${itemName}. Today's Market List has been refreshed.`,
      variant: 'success'
    });
  } catch (e) {
    receiptError.value = e.response?.data?.message || 'Failed to log purchase receipt. Please try again.';
    showToast({
      title: 'Stock-In Failed',
      message: 'Unable to record the purchase receipt. Please try again.',
      variant: 'error'
    });
  } finally {
    isLoggingReceipt.value = false;
  }
}

async function undoPurchase(id) {
  const item = dailyMarketList.value.find(i => i.id === id);
  if (!item) return;

  const todayStr = getLocalDateStr();
  const matchingPo = (dataStore.purchaseOrders || []).find(po => {
    const poDate = getLocalDateStr(new Date(po.date));
    return poDate === todayStr && (po.items || []).some(i => i.name.toLowerCase() === item.name.toLowerCase());
  });

  if (!matchingPo) {
    showToast({
      title: 'No Matching Receipt Found',
      message: 'No matching purchase receipt from today was found to reverse. Please check Purchase History.',
      variant: 'info'
    });
    return;
  }

  const confirmed = await dialog.confirm({
    title: 'Undo Purchase?',
    message: `Undo purchase for ${item.name}?`,
    description: `This will void receipt ${matchingPo.id}, reverse the stock addition, and log an Adjustment.`,
    confirmText: 'Undo Purchase',
    cancelText: 'Cancel',
    variant: 'danger',
    showConfirmIcon: true
  });
  if (!confirmed) {
    return;
  }

  try {
    await dataStore.voidPurchaseOrder(matchingPo.id);
    item.status = 'Pending';
    item.totalCost = null;
    showToast({
      title: 'Stock Adjustment Saved Successfully',
      message: `Purchase receipt ${matchingPo.id} for ${item.name} has been reversed and inventory adjusted.`,
      variant: 'success'
    });
  } catch (e) {
    showToast({
      title: 'Inventory Update Failed',
      message: e?.response?.status === 422 && e?.response?.data?.message
        ? e.response.data.message
        : 'Unable to reverse the purchase receipt. Please try again.',
      variant: 'error'
    });
  }
}

function escapeHtml(value) {
  return String(value ?? '').replace(/[&<>"']/g, (c) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[c]));
}

function buildMarketListHtml() {
  const now = new Date();
  const pad = (n) => String(n).padStart(2, '0');
  const slipNo = `DML-${now.getFullYear()}${pad(now.getMonth() + 1)}${pad(now.getDate())}`;
  const dateLabel = currentDate.value || now.toLocaleDateString('en-PH', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });
  const timeLabel = now.toLocaleTimeString('en-PH', { hour: '2-digit', minute: '2-digit' });
  const buyerName = authStore.currentUser?.name || 'Purchasing Officer';

  const items = filteredList.value;
  const totalCount = items.length;
  const boughtCount = items.filter((i) => i.status === 'Purchased').length;
  const pendingCount = totalCount - boughtCount;
  const loggedTotal = items.reduce((sum, i) => sum + (Number(i.totalCost) || 0), 0);

  const itemsHtml = items.length === 0
    ? `<tr><td colspan="6" class="empty">-- No menu items needed to buy today --</td></tr>`
    : items.map((item, idx) => {
        const isDone = item.status === 'Purchased';
        const priceCell = item.totalCost != null && Number(item.totalCost) > 0
          ? `&#8369;${Number(item.totalCost).toLocaleString('en-PH', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
          : `<span class="write-line">&#8369; ____________</span>`;
        const tag = item.isSubstitute
          ? `<span class="tag">[SUBSTITUTE]</span>`
          : (item.category ? `<span class="cat">[${escapeHtml(item.category)}]</span>` : '');
        const noteText = item.reason ? escapeHtml(item.reason) : (isDone ? 'Logged' : '');
        return `
          <tr class="${isDone ? 'done-row' : ''}">
            <td class="center"><span class="box">${isDone ? 'X' : '&nbsp;'}</span></td>
            <td class="center muted">${idx + 1}</td>
            <td>
              <span class="item-name">${escapeHtml(item.name)}</span>
              ${tag ? `<div class="sub">${tag}</div>` : ''}
            </td>
            <td class="center qty">${escapeHtml(item.quantity)} ${escapeHtml(item.unit || '')}</td>
            <td class="right nowrap">${priceCell}</td>
            <td class="notes">${noteText}</td>
          </tr>`;
      }).join('');

  const blankRowsHtml = [1, 2, 3].map(() => `
    <tr class="blank-row">
      <td class="center"><span class="box">&nbsp;</span></td>
      <td class="center muted">+</td>
      <td></td>
      <td></td>
      <td class="right muted">&#8369;</td>
      <td></td>
    </tr>`).join('');

  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<title>Daily Market List - ${slipNo}</title>
<style>
  @page {
    size: A4 portrait;
    margin: 14mm 14mm 15mm 14mm;
    @bottom-left { content: "MOPH-MANTICAO • DAILY MARKET LIST (${slipNo})"; font-family: "Courier New", Courier, monospace; font-size: 7.5pt; color: #555; }
    @bottom-right { content: "PAGE " counter(page) " / " counter(pages); font-family: "Courier New", Courier, monospace; font-size: 7.5pt; color: #555; }
  }
  * { box-sizing: border-box; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
  html, body { margin: 0; padding: 0; }
  body {
    font-family: "Courier New", Courier, "Liberation Mono", monospace;
    color: #111;
    background: #fff;
    font-size: 9.8pt;
    line-height: 1.45;
  }

  /* Compact Typewriter Slip Header */
  .slip-head { border-top: 2px solid #111; border-bottom: 2px solid #111; padding: 10px 0; margin-bottom: 12px; }
  .slip-top { display: flex; justify-content: space-between; align-items: baseline; gap: 12px; }
  .slip-title { font-size: 16pt; font-weight: 700; letter-spacing: 1.5px; text-transform: uppercase; margin: 0; }
  .slip-no { font-size: 9.5pt; font-weight: 700; }
  .slip-sub { font-size: 8.8pt; letter-spacing: .8px; text-transform: uppercase; color: #444; margin-top: 2px; }

  /* Info Strip */
  .info { width: 100%; border-collapse: collapse; margin-bottom: 14px; font-size: 8.8pt; }
  .info td { padding: 3px 0; vertical-align: top; }
  .info .k { font-weight: 700; width: 13%; white-space: nowrap; }
  .info .v { width: 37%; padding-right: 10px; }

  /* Section Label */
  .sec-label { font-size: 9.2pt; font-weight: 700; text-transform: uppercase; letter-spacing: 1px; margin: 12px 0 6px; display: flex; justify-content: space-between; }
  .sec-label span.hint { font-size: 8pt; font-weight: 400; color: #555; text-transform: none; letter-spacing: 0; }

  /* Checklist Table */
  table.list { width: 100%; border-collapse: collapse; font-size: 9.2pt; }
  table.list thead { display: table-header-group; }
  table.list th {
    border-top: 1.5px solid #111;
    border-bottom: 1.5px solid #111;
    padding: 7px 6px;
    text-align: left;
    font-size: 8.2pt;
    font-weight: 700;
    text-transform: uppercase;
    letter-spacing: .6px;
    background: #f4f4f4;
  }
  table.list th.center, table.list td.center { text-align: center; }
  table.list th.right, table.list td.right { text-align: right; }
  table.list td {
    border-bottom: 1px dashed #bbb;
    padding: 8px 6px;
    vertical-align: middle;
  }
  table.list tr { break-inside: avoid; page-break-inside: avoid; }
  table.list tr.done-row td { color: #555; }
  table.list tr.done-row .item-name { text-decoration: line-through; }
  table.list tr.blank-row td { height: 28px; border-bottom: 1px dashed #bbb; }

  .box {
    display: inline-block;
    width: 15px;
    height: 15px;
    line-height: 13px;
    border: 1.5px solid #111;
    text-align: center;
    font-weight: 700;
    font-size: 9pt;
    vertical-align: middle;
  }
  .item-name { font-weight: 700; font-size: 9.8pt; }
  .sub { margin-top: 1px; }
  .cat { font-size: 7.6pt; color: #555; text-transform: uppercase; }
  .tag { font-size: 7.6pt; font-weight: 700; color: #111; }
  .qty { font-weight: 700; white-space: nowrap; }
  .nowrap { white-space: nowrap; }
  .write-line { color: #666; font-size: 8.8pt; }
  .notes { font-size: 8.2pt; color: #444; word-break: break-word; }
  .muted { color: #666; }
  .empty { text-align: center; padding: 18px 8px !important; color: #555; font-style: italic; }

  /* Tally Footer */
  .tally {
    margin-top: 16px;
    border-top: 2px solid #111;
    border-bottom: 2px solid #111;
    padding: 10px 6px;
    break-inside: avoid;
    page-break-inside: avoid;
  }
  .tally-row { display: flex; justify-content: space-between; align-items: baseline; padding: 3px 0; font-size: 9.5pt; }
  .tally-row.grand { font-size: 10.8pt; font-weight: 700; padding-top: 6px; margin-top: 4px; border-top: 1px dashed #888; }

  /* Minimal Buyer Return Line */
  .foot-line {
    margin-top: 20px;
    display: flex;
    justify-content: space-between;
    gap: 24px;
    font-size: 8.4pt;
    color: #333;
    break-inside: avoid;
    page-break-inside: avoid;
  }
  .foot-line > div { flex: 1; }
  .line-slot { display: inline-block; border-bottom: 1px solid #333; min-width: 140px; }
  .tip { margin-top: 14px; font-size: 7.6pt; color: #666; text-align: center; }
</style>
</head>
<body>

  <div class="slip-head">
    <div class="slip-top">
      <h1 class="slip-title">DAILY MARKET LIST</h1>
      <span class="slip-no">${slipNo}</span>
    </div>
    <div class="slip-sub">MOPH-MANTICAO &nbsp;|&nbsp; TO-BUY SHOPPING CHECKLIST</div>
  </div>

  <table class="info">
    <tr>
      <td class="k">DATE:</td><td class="v">${escapeHtml(dateLabel)}</td>
      <td class="k">PRINTED:</td><td class="v">${escapeHtml(timeLabel)}</td>
    </tr>
    <tr>
      <td class="k">BUYER:</td><td class="v">${escapeHtml(buyerName)}</td>
      <td class="k">TO BUY:</td><td class="v">${pendingCount} pending (${totalCount} total on list)</td>
    </tr>
    <tr>
      <td class="k">MARKET:</td><td class="v">Manticao Public Market</td>
      <td class="k">SEARCH:</td><td class="v">${searchQuery.value.trim() ? `"${escapeHtml(searchQuery.value.trim())}"` : 'All needed items'}</td>
    </tr>
  </table>

  <div class="sec-label">
    <span>ITEMS TO BUY</span>
    <span class="hint">Check [X] as bought &amp; write actual price</span>
  </div>

  <table class="list">
    <thead>
      <tr>
        <th class="center" style="width:7%">[ ]</th>
        <th class="center" style="width:6%">#</th>
        <th style="width:35%">INGREDIENT / ITEM</th>
        <th class="center" style="width:16%">QTY</th>
        <th class="right" style="width:18%">PRICE (&#8369;)</th>
        <th style="width:18%">NOTES</th>
      </tr>
    </thead>
    <tbody>
      ${itemsHtml}
    </tbody>
  </table>

  <div class="sec-label" style="margin-top:16px">
    <span>EXTRA / SUBSTITUTE ITEMS (WRITE-IN)</span>
    <span class="hint">For urgent or substitute market buys</span>
  </div>

  <table class="list">
    <tbody>
      ${blankRowsHtml}
    </tbody>
  </table>

  <div class="tally">
    <div class="tally-row">
      <span>ITEMS BOUGHT:</span>
      <span>${boughtCount > 0 ? `${boughtCount}` : '____'} / ${totalCount} &nbsp;(+ ____ extra)</span>
    </div>
    <div class="tally-row grand">
      <span>TOTAL CASH SPENT:</span>
      <span>${loggedTotal > 0 && pendingCount === 0 ? `&#8369;${loggedTotal.toLocaleString('en-PH', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}` : '&#8369; ____________________'}</span>
    </div>
  </div>

  <div class="foot-line">
    <div>Buyer: <span class="line-slot">${escapeHtml(buyerName)}</span></div>
    <div style="text-align:right">Returned Time: <span class="line-slot">&nbsp;</span></div>
  </div>

  <div class="tip">--- Clip to market board • Log actual receipts in system upon return ---</div>
</body>
</html>`;
}

function printList() {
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
  doc.write(buildMarketListHtml());
  doc.close();

  setTimeout(() => {
    try {
      iframe.contentWindow.focus();
      iframe.contentWindow.print();
    } finally {
      setTimeout(() => {
        if (document.body.contains(iframe)) document.body.removeChild(iframe);
      }, 1500);
    }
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

async function downloadMarketListPdf() {
  if (isGeneratingPdf.value) return;
  isGeneratingPdf.value = true;

  try {
    const now = new Date();
    const pad = (n) => String(n).padStart(2, '0');
    const slipNo = `DML-${now.getFullYear()}${pad(now.getMonth() + 1)}${pad(now.getDate())}`;
    const dateLabel = currentDate.value || now.toLocaleDateString('en-PH', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });
    const timeLabel = now.toLocaleTimeString('en-PH', { hour: '2-digit', minute: '2-digit' });
    const buyerName = authStore.currentUser?.name || 'Purchasing Officer';

    const items = filteredList.value;
    const totalCount = items.length;
    const boughtCount = items.filter((i) => i.status === 'Purchased').length;
    const pendingCount = totalCount - boughtCount;
    const loggedTotal = items.reduce((sum, i) => sum + (Number(i.totalCost) || 0), 0);

    await exportMarketListPdf({
      slipNo,
      dateLabel,
      timeLabel,
      buyerName,
      pendingCount,
      boughtCount,
      totalCount,
      loggedTotal,
      searchFilter: searchQuery.value.trim(),
      items: items.map((item) => ({
        name: item.name,
        category: item.isSubstitute ? 'SUBSTITUTE' : (item.category || ''),
        isCritical: Boolean(item.isCritical),
        qtyDisplay: `${item.quantity} ${item.unit || ''}`.trim(),
        bought: item.status === 'Purchased',
        cost: Number(item.totalCost || 0),
        notesDisplay: item.reason ? item.reason : (item.status === 'Purchased' ? 'Logged' : '')
      }))
    });

    showToast({
      title: 'PDF Generated Successfully',
      message: 'Your Daily Market List PDF is ready. The download has been initiated.',
      variant: 'success'
    });
  } catch (err) {
    console.error('Failed to generate Daily Market List PDF:', err);
    showToast({
      title: 'Download Failed',
      message: 'Unable to generate the PDF document. Please try again.',
      variant: 'error'
    });
  } finally {
    isGeneratingPdf.value = false;
  }
}

// Unplanned Purchase Modal Logic
const showUnplannedModal = ref(false);
const unplannedForm = ref({
  name: '',
  category: 'Meat',
  quantity: 1,
  unit: 'kg',
  totalCost: null,
  reason: ''
});
const unplannedErrors = ref({
  name: '',
  quantity: '',
  totalCost: '',
  reason: ''
});

async function handleUnplannedPurchase() {
  if (isLoggingUnplanned.value) return;
  const errors = {
    name: !String(unplannedForm.value.name || '').trim() ? 'Ingredient Name is required.' : '',
    quantity: validateNumericRange(unplannedForm.value.quantity, {
      label: 'Quantity',
      min: PURCHASE_QTY_MIN,
      max: PURCHASE_QTY_MAX,
      required: true
    }),
    totalCost: validateNumericRange(unplannedForm.value.totalCost, {
      label: 'Total Cost',
      min: PURCHASE_COST_MIN,
      max: PURCHASE_COST_MAX,
      required: true,
      unit: '₱'
    }),
    reason: !String(unplannedForm.value.reason || '').trim() ? 'Reason is required.' : ''
  };
  unplannedErrors.value = errors;
  if (Object.values(errors).some(Boolean)) {
    return;
  }
  const cost = Number(unplannedForm.value.totalCost);
  
  const newItem = {
    id: `U${Date.now()}`,
    name: unplannedForm.value.name,
    category: unplannedForm.value.category,
    quantity: unplannedForm.value.quantity,
    unit: unplannedForm.value.unit,
    status: 'Purchased',
    isSubstitute: true,
    totalCost: cost,
    reason: unplannedForm.value.reason
  };

  isLoggingUnplanned.value = true;
  try {
    // Save to global history and update inventory stock first
    await dataStore.addPurchaseOrder({
      id: `MP${Date.now()}`,
      marketLocation: 'Manticao Public Market',
      date: getLocalDateStr(),
      items: [{ 
        name: newItem.name, 
        qty: newItem.quantity, 
        unit: newItem.unit, 
        cost: newItem.totalCost 
      }],
      totalCost: newItem.totalCost,
      notes: `Unplanned Purchase: ${newItem.reason}`
    });
    if (!dailyMarketList.value.some(i => i.name.toLowerCase() === newItem.name.toLowerCase())) {
      dailyMarketList.value.push(newItem);
    }

    // Reset and close
    unplannedForm.value = {
      name: '',
      category: 'Meat',
      quantity: 1,
      unit: 'kg',
      totalCost: null,
      reason: ''
    };
    showUnplannedModal.value = false;
    showToast({
      title: 'Procurement Record Saved Successfully',
      message: `Purchase record for ${newItem.name} has been saved and added to inventory.`,
      variant: 'success'
    });
  } catch (e) {
    showToast({
      title: 'Stock-In Failed',
      message: 'Unable to log the unplanned purchase. Please try again.',
      variant: 'error'
    });
  } finally {
    isLoggingUnplanned.value = false;
  }
}

const smartBuyList = computed(() => {
  return dataStore.inventory.filter(item => item.reorderLevel > 0 && item.quantity <= item.reorderLevel);
});

async function dismissSmartBuyAlert(item) {
  const confirmed = await dialog.confirm({
    title: 'Stop Low Stock Alerts?',
    message: `Are you sure you want to stop tracking low stock alerts for ${item.name}?`,
    description: 'You can turn it back on anytime by editing the ingredient and setting a Reorder Level > 0.',
    confirmText: 'Stop Tracking',
    cancelText: 'Cancel',
    variant: 'warning'
  });
  if (!confirmed) {
    return;
  }
  
  isDismissing.value = true;
  try {
    await api.put(`/ingredients/${item.id}`, {
      name: item.name,
      category: item.category,
      reorder_level: 0,
      unit_of_measurement: item.unit
    });
    await dataStore.fetchIngredients();
    showToast({
      title: 'Inventory Updated Successfully',
      message: `Low stock alert tracking has been disabled for ${item.name}.`,
      variant: 'success'
    });
  } catch (e) {
    console.error('Failed to dismiss alert:', e);
    showToast({
      title: 'Inventory Update Failed',
      message: 'Unable to update low stock alert settings. Please try again.',
      variant: 'error'
    });
  } finally {
    isDismissing.value = false;
  }
}

function buySmartItem(item) {
  let suggestedQty = item.reorderLevel > 0 ? (item.reorderLevel * 2) - item.quantity : 5;
  if (suggestedQty <= 0) suggestedQty = 1;
  
  unplannedForm.value = {
    name: item.name,
    category: item.category || 'Other',
    quantity: suggestedQty,
    unit: item.unit,
    totalCost: null,
    reason: 'Restock Low Inventory'
  };
  showUnplannedModal.value = true;
}

// Bulk Stock In Logic (Stable multi-row entries, viewport-safe dropdowns, unsaved changes protection)
const showBulkStockModal = ref(false);
const bulkError = ref('');
const bulkUnitOptions = ['kg', 'g', 'liters', 'gallons', 'pieces', 'sacks', 'packs'];

let bulkRowSeq = 0;
function createBulkRow() {
  return {
    rowId: `bulk-row-${++bulkRowSeq}`,
    ingredientId: null,
    name: '',
    quantity: 1,
    unit: 'kg',
    unitTouched: false,
    totalCost: null
  };
}

const bulkRows = ref([createBulkRow()]);

const bulkIngredientOptions = computed(() => {
  return [...(dataStore.inventory || [])]
    .filter(ing => ing && ing.name)
    .sort((a, b) => String(a.name).localeCompare(String(b.name), undefined, { sensitivity: 'base' }))
    .map(ing => ({
      id: ing.id,
      value: ing.name,
      label: ing.name,
      unit: ing.unit || 'kg',
      meta: `Current stock: ${ing.quantity ?? 0} ${ing.unit || ''}`.trim(),
      badge: ing.status === 'Low Stock' ? 'Low Stock' : '',
      badgeClass: ing.status === 'Low Stock' ? 'bg-red-100 text-red-700' : ''
    }));
});

const bulkCombinedTotalCost = computed(() =>
  bulkRows.value.reduce((sum, row) => sum + (Number(row.totalCost) || 0), 0)
);

const hasBulkUnsavedChanges = computed(() => {
  if (bulkRows.value.length > 1) return true;
  const first = bulkRows.value[0];
  if (!first) return false;
  return (
    String(first.name || '').trim() !== '' ||
    (first.totalCost !== null && first.totalCost !== '' && first.totalCost !== undefined) ||
    Number(first.quantity) !== 1 ||
    String(first.unit || 'kg') !== 'kg'
  );
});

function openBulkStockModal() {
  bulkError.value = '';
  bulkRows.value = [createBulkRow()];
  showBulkStockModal.value = true;
}

function closeBulkStockModalAndReset() {
  showBulkStockModal.value = false;
  bulkError.value = '';
  bulkRows.value = [createBulkRow()];
}

async function requestCloseBulkStockModal() {
  if (isLoggingBulk.value) return;
  if (!hasBulkUnsavedChanges.value) {
    closeBulkStockModalAndReset();
    return;
  }

  const shouldDiscard = await dialog.confirm({
    title: 'Discard Unsaved Changes?',
    message: 'You have unsaved bulk stock-in information. Are you sure you want to close this form? Your unsaved changes will be lost.',
    cancelText: 'Continue Editing',
    confirmText: 'Discard Changes',
    variant: 'danger'
  });

  if (shouldDiscard) {
    closeBulkStockModalAndReset();
  }
}

function addBulkRow() {
  if (isLoggingBulk.value) return;
  bulkError.value = '';
  bulkRows.value.push(createBulkRow());
}

function removeBulkRow(rowId) {
  if (isLoggingBulk.value || bulkRows.value.length <= 1) return;
  bulkRows.value = bulkRows.value.filter(r => r.rowId !== rowId);
}

function handleBulkIngredientSelect(row, item) {
  if (!row) return;
  bulkError.value = '';
  row.ingredientId = item && item.id !== undefined ? item.id : null;
  if (!row.unitTouched && item?.unit && bulkUnitOptions.includes(item.unit)) {
    row.unit = item.unit;
  }
}

function handleBulkIngredientClear(row) {
  if (!row) return;
  row.ingredientId = null;
}

function handleBulkUnitSelect(row) {
  if (!row) return;
  bulkError.value = '';
  row.unitTouched = true;
}

function handleBulkModalKeydown(event) {
  if (!showBulkStockModal.value || event.key !== 'Escape') return;
  // If any dropdown portal or system confirmation dialog is open, let that close first
  if (dialog.state.active) return;
  if (typeof document !== 'undefined' && document.querySelector('[data-modal-dropdown-portal="true"]')) {
    return;
  }
  event.preventDefault();
  requestCloseBulkStockModal();
}

onMounted(() => {
  window.addEventListener('keydown', handleBulkModalKeydown);
});

onUnmounted(() => {
  window.removeEventListener('keydown', handleBulkModalKeydown);
});

async function handleBulkStockIn() {
  if (isLoggingBulk.value) return;
  bulkError.value = '';

  const preparedItems = [];
  for (let i = 0; i < bulkRows.value.length; i++) {
    const row = bulkRows.value[i];
    const cleanName = String(row.name || '').trim();
    const qty = Number(row.quantity);
    const cost = row.totalCost === '' || row.totalCost === null || row.totalCost === undefined
      ? NaN
      : Number(row.totalCost);
    const entryLabel = bulkRows.value.length > 1 ? `Entry #${i + 1}: ` : '';

    if (!cleanName) {
      bulkError.value = `${entryLabel}Please select or enter an ingredient or consumable name.`;
      return;
    }
    const qtyErr = validateNumericRange(row.quantity, {
      label: 'Quantity',
      min: PURCHASE_QTY_MIN,
      max: PURCHASE_QTY_MAX,
      required: true
    });
    if (qtyErr) {
      bulkError.value = `${entryLabel}${qtyErr}`;
      return;
    }
    if (!row.unit) {
      bulkError.value = `${entryLabel}Please select a measurement unit.`;
      return;
    }
    const costErr = validateNumericRange(row.totalCost, {
      label: 'Total cost',
      min: PURCHASE_COST_MIN,
      max: PURCHASE_COST_MAX,
      required: true,
      unit: '₱'
    });
    if (costErr) {
      bulkError.value = `${entryLabel}${costErr}`;
      return;
    }

    // Resolve database ingredient ID cleanly without modifying other rows (verify name still matches ID)
    let matchedInv = (row.ingredientId !== null && row.ingredientId !== undefined)
      ? (dataStore.inventory || []).find(inv => String(inv.id) === String(row.ingredientId))
      : null;
    if (matchedInv && String(matchedInv.name || '').trim().toLowerCase() !== cleanName.toLowerCase()) {
      matchedInv = null;
    }
    if (!matchedInv) {
      matchedInv = (dataStore.inventory || []).find(inv => String(inv.name || '').trim().toLowerCase() === cleanName.toLowerCase()) || null;
    }

    preparedItems.push({
      ingredientId: matchedInv ? matchedInv.id : null,
      name: cleanName,
      qty,
      unit: row.unit,
      cost
    });
  }

  if (preparedItems.length === 0) {
    bulkError.value = 'Please add at least one bulk stock-in item before submitting.';
    return;
  }

  const grandCost = preparedItems.reduce((sum, item) => sum + item.cost, 0);

  isLoggingBulk.value = true;
  try {
    await dataStore.addPurchaseOrder({
      id: `PO${Date.now()}`,
      marketLocation: 'Bulk Supplier',
      date: getLocalDateStr(),
      items: preparedItems,
      totalCost: grandCost,
      notes: 'Bulk Stock In'
    });

    closeBulkStockModalAndReset();
    showToast({
      title: 'Bulk Stock-In Recorded Successfully',
      message: 'All submitted stock-in entries have been successfully recorded and inventory quantities have been updated.',
      variant: 'success'
    });
  } catch (e) {
    bulkError.value = e?.response?.data?.message || 'Unable to save the bulk stock-in records. Please review the entered information and try again.';
    showToast({
      title: 'Bulk Stock-In Failed',
      message: 'Unable to save the bulk stock-in records. Please review the entered information and try again.',
      variant: 'error'
    });
  } finally {
    isLoggingBulk.value = false;
  }
}

async function removeSubstitute(id) {
  const item = dailyMarketList.value.find(i => i.id === id);
  if (!item) return;

  const todayStr = getLocalDateStr();
  const matchingPo = (dataStore.purchaseOrders || []).find(po => {
    const poDate = getLocalDateStr(new Date(po.date));
    return poDate === todayStr && (po.items || []).some(i => i.name.toLowerCase() === item.name.toLowerCase());
  });

  if (matchingPo) {
    const confirmed = await dialog.confirm({
      title: 'Remove Unplanned Purchase?',
      message: `Remove unplanned purchase "${item.name}"?`,
      description: `This will void receipt ${matchingPo.id} and reverse the stock addition.`,
      confirmText: 'Remove Purchase',
      cancelText: 'Cancel',
      variant: 'danger',
      showConfirmIcon: true
    });
    if (!confirmed) {
      return;
    }
    try {
      await dataStore.voidPurchaseOrder(matchingPo.id);
      showToast({
        title: 'Stock Adjustment Saved Successfully',
        message: `Purchase receipt ${matchingPo.id} for ${item.name} has been voided and inventory reversed.`,
        variant: 'success'
      });
    } catch (e) {
      showToast({
        title: 'Inventory Update Failed',
        message: e?.response?.status === 422 && e?.response?.data?.message
          ? e.response.data.message
          : 'Unable to reverse the unplanned purchase. Please try again.',
        variant: 'error'
      });
      return;
    }
  }
  dailyMarketList.value = dailyMarketList.value.filter(i => i.id !== id);
}

// Edit Ingredient Modal Logic
const showEditIngredientModal = ref(false);
const isSavingIngredient = ref(false);
const editIngredientForm = ref({
  id: null,
  name: '',
  category: 'Other',
  reorderLevel: 0,
  unit: 'kg'
});
const editIngredientErrors = ref({
  name: '',
  reorderLevel: ''
});

function openEditIngredient(ing) {
  editIngredientForm.value = {
    id: ing.id,
    name: ing.name,
    category: ing.category || 'Other',
    reorderLevel: ing.reorderLevel ?? 0,
    unit: ing.unit || 'kg'
  };
  editIngredientErrors.value = { name: '', reorderLevel: '' };
  showEditIngredientModal.value = true;
}

async function handleEditIngredientSubmit() {
  if (isSavingIngredient.value || !editIngredientForm.value.id) return;
  const errors = {
    name: !String(editIngredientForm.value.name || '').trim() ? 'Ingredient Name is required.' : '',
    reorderLevel: validateNumericRange(editIngredientForm.value.reorderLevel, {
      label: 'Reorder Level',
      min: INGREDIENT_REORDER_MIN,
      max: INGREDIENT_REORDER_MAX,
      required: true
    })
  };
  editIngredientErrors.value = errors;
  if (Object.values(errors).some(Boolean)) {
    return;
  }

  const updatedName = editIngredientForm.value.name.trim();
  isSavingIngredient.value = true;
  try {
    await api.put(`/ingredients/${editIngredientForm.value.id}`, {
      name: updatedName,
      category: editIngredientForm.value.category,
      reorder_level: Number(editIngredientForm.value.reorderLevel),
      unit_of_measurement: editIngredientForm.value.unit
    });
    await dataStore.fetchIngredients();
    showEditIngredientModal.value = false;
    showToast({
      title: 'Ingredient Updated Successfully',
      message: `${updatedName} inventory details have been successfully updated.`,
      variant: 'success'
    });
  } catch (e) {
    console.error('Failed to update ingredient:', e);
    if (e?.response?.data?.errors) {
      editIngredientErrors.value = {
        ...editIngredientErrors.value,
        ...mapLaravelErrors(e.response.data.errors, { name: 'name', reorder_level: 'reorderLevel' })
      };
    }
    showToast({
      title: 'Inventory Update Failed',
      message: e?.response?.data?.message || 'Unable to save the ingredient changes. Please try again.',
      variant: 'error'
    });
  } finally {
    isSavingIngredient.value = false;
  }
}

function toTitleCase(str) {
  if (!str) return '';
  return str.split(' ').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');
}
</script>

<style scoped>
@media print {
  @page { margin: 1cm; }
  body {
    -webkit-print-color-adjust: exact;
    print-color-adjust: exact;
    background: white !important;
  }
  :deep(.sidebar), :deep(header), :deep(nav) {
    display: none !important;
  }
}
</style>
