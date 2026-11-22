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
      <div class="bg-white rounded-xl shadow-sm border border-slate-100 p-5 flex flex-col justify-center border-l-4 border-l-purple-500">
        <div class="flex items-center justify-between">
          <div>
            <p class="text-sm font-semibold text-slate-500 uppercase tracking-wider mb-2">Total Items to Buy Today</p>
            <h3 class="text-3xl font-bold text-purple-900">{{ totalItems }}</h3>
          </div>
          <div class="w-12 h-12 rounded-full bg-purple-50 flex items-center justify-center text-purple-600">
            <ShoppingCart :size="24" />
          </div>
        </div>
      </div>

      <!-- Card 2: Items Purchased -->
      <div class="bg-white rounded-xl shadow-sm border border-slate-100 p-5 flex flex-col justify-center border-l-4 border-l-emerald-500">
        <div class="flex items-center justify-between">
          <div>
            <p class="text-sm font-semibold text-slate-500 uppercase tracking-wider mb-2">Items Purchased</p>
            <h3 class="text-3xl font-bold text-emerald-600">{{ purchasedItems }}</h3>
          </div>
          <div class="w-12 h-12 rounded-full bg-emerald-50 flex items-center justify-center text-emerald-500">
            <CheckCircle :size="24" />
          </div>
        </div>
      </div>

      <!-- Card 3: Items Pending -->
      <div class="bg-white rounded-xl shadow-sm border border-slate-100 p-5 flex flex-col justify-center border-l-4 border-l-amber-500">
        <div class="flex items-center justify-between">
          <div>
            <p class="text-sm font-semibold text-slate-500 uppercase tracking-wider mb-2">Items Pending</p>
            <h3 class="text-3xl font-bold text-amber-600">{{ pendingItems }}</h3>
          </div>
          <div class="w-12 h-12 rounded-full bg-amber-50 flex items-center justify-center text-amber-500">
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
        <button @click="showBulkStockModal = true" class="px-4 md:px-6 py-2.5 rounded-lg text-emerald-700 font-medium shadow-sm hover:shadow-md transition-all active:scale-95 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 flex items-center space-x-2">
          <PackagePlus :size="18" />
          <span class="hidden sm:inline">Bulk Stock In</span>
          <span class="sm:hidden">Bulk</span>
        </button>
        <button @click="showUnplannedModal = true" class="px-4 md:px-6 py-2.5 rounded-lg text-purple-700 font-medium shadow-sm hover:shadow-md transition-all active:scale-95 bg-purple-50 hover:bg-purple-100 border border-purple-200 flex items-center space-x-2">
          <Plus :size="18" />
          <span class="hidden sm:inline">Unplanned</span>
        </button>
        <button @click="printList" class="px-4 md:px-6 py-2.5 rounded-lg text-white font-medium shadow-sm hover:shadow-md transition-all active:scale-95 bg-slate-600 hover:bg-slate-700 flex items-center space-x-2">
          <Printer :size="18" />
          <span class="hidden sm:inline">Print</span>
        </button>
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
          <div class="flex space-x-2">
            <button class="text-xs font-semibold px-3 py-1.5 rounded-md bg-white border border-slate-200 text-slate-600 shadow-sm">Filter</button>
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
                <span class="text-lg font-bold text-purple-700">{{ item.quantity }} <span class="text-sm font-medium text-purple-500">{{ item.unit }}</span></span>
              </div>
            </div>

            <div class="flex justify-between items-center mt-4">
              <span v-if="item.status === 'Pending'" class="flex items-center space-x-1 text-amber-600 font-medium text-xs">
                <Clock :size="14" />
                <span>Pending Purchase</span>
              </span>
              <span v-else class="flex items-center space-x-1 text-emerald-600 font-bold text-xs">
                <CheckCircle :size="14" />
                <span>Purchased</span>
              </span>

              <div>
                <button v-if="item.status === 'Pending'" @click="openReceiptModal(item)" class="text-xs font-semibold px-4 py-2 rounded-lg bg-purple-600 text-white shadow-sm">
                  Log Purchase
                </button>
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
                <th class="py-3 px-5">Required Quantity</th>
                <th class="py-3 px-5">Status</th>
                <th class="py-3 px-5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-100">
              <tr v-for="item in filteredList" :key="item.id" class="hover:bg-slate-50 transition-colors" :class="{'bg-emerald-50/30': item.status === 'Purchased', 'bg-orange-50/30': item.isSubstitute}">
                <td class="py-3 px-5">
                  <div class="flex flex-col">
                    <span class="text-sm font-medium" :class="item.status === 'Purchased' && !item.isSubstitute ? 'text-slate-500 line-through' : 'text-slate-800'">
                      {{ item.name }}
                    </span>
                    <span v-if="item.isSubstitute" class="text-[10px] font-bold text-orange-600 mt-0.5">UNPLANNED / SUBSTITUTE</span>
                  </div>
                </td>
                <td class="py-3 px-5 text-sm font-bold text-purple-700">
                  {{ item.quantity }} {{ item.unit }}
                </td>
                <td class="py-3 px-5 text-sm">
                  <span v-if="item.status === 'Pending'" class="flex items-center space-x-1 text-amber-600 font-medium text-xs">
                    <Clock :size="14" />
                    <span>Pending Purchase</span>
                  </span>
                  <span v-else class="flex items-center space-x-1 text-emerald-600 font-bold text-xs">
                    <CheckCircle :size="14" />
                    <span>Purchased</span>
                  </span>
                </td>
                <td class="py-3 px-5 text-right">
                  <button 
                    v-if="item.status === 'Pending'"
                    @click="openReceiptModal(item)" 
                    class="text-xs font-semibold px-4 py-2 rounded-lg bg-purple-600 hover:bg-purple-700 text-white shadow-sm transition-all active:scale-95">
                    Log Purchase
                  </button>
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
              <span class="text-xs font-bold px-2.5 py-1 rounded-full" :class="ing.status === 'Low Stock' ? 'bg-red-100 text-red-700' : 'bg-emerald-100 text-emerald-700'">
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
                <td class="py-3 px-5">
                  <span class="text-xs font-medium px-2.5 py-1 rounded-full bg-slate-100 text-slate-600">
                    {{ ing.category || 'Other' }}
                  </span>
                </td>
                <td class="py-3 px-5 text-sm font-bold text-purple-700">{{ ing.quantity }}</td>
                <td class="py-3 px-5 text-sm text-slate-500">{{ ing.unit }}</td>
                <td class="py-3 px-5">
                  <span class="text-xs font-bold px-2.5 py-1 rounded-full" :class="ing.status === 'Low Stock' ? 'bg-red-100 text-red-700' : 'bg-emerald-100 text-emerald-700'">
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
        <form @submit.prevent="handleEditIngredientSubmit" class="p-6 space-y-4">
          <div>
            <label class="block text-sm font-bold text-slate-700 mb-1">Ingredient Name</label>
            <input type="text" v-model="editIngredientForm.name" @input="editIngredientForm.name = toTitleCase($event.target.value)" required class="w-full px-4 py-2 border border-slate-300 rounded-lg focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 outline-none text-sm shadow-sm" />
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
              <input type="number" step="any" v-model.number="editIngredientForm.reorderLevel" min="0" class="w-full px-4 py-2 border border-slate-300 rounded-lg focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 outline-none text-sm shadow-sm" />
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
        <form @submit.prevent="handleReceiptSubmit" class="p-6 space-y-5">
          <div v-if="selectedReceiptItem" class="bg-slate-50 p-4 rounded-lg border border-slate-100">
            <p class="text-xs text-slate-500 uppercase font-bold tracking-wider mb-1">Purchasing</p>
            <h4 class="text-lg font-bold text-slate-800">{{ selectedReceiptItem.name }}</h4>
            <p class="text-sm font-medium text-purple-600 mt-1">Required: {{ selectedReceiptItem.quantity }} {{ selectedReceiptItem.unit }}</p>
          </div>

          <div>
            <label class="block text-sm font-bold text-slate-700 mb-2">Exact Amount Paid (Total) *</label>
            <div class="relative">
              <span class="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 font-bold">₱</span>
              <input type="number" step="0.01" v-model.number="receiptForm.totalCost" required placeholder="0.00" min="0.01" class="w-full pl-9 pr-4 py-3 border border-slate-300 rounded-xl focus:border-purple-500 focus:ring-2 focus:ring-purple-200 outline-none text-lg font-bold text-slate-800 shadow-sm transition-all" />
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

    <!-- Bulk Stock In Modal -->
    <div v-if="showBulkStockModal" class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div class="bg-white rounded-xl shadow-2xl w-full max-w-lg flex flex-col overflow-hidden">
        <div class="bg-gradient-to-r from-emerald-500 to-teal-600 text-white p-5 flex items-center justify-between shrink-0">
          <div class="flex items-center space-x-2">
            <PackagePlus :size="24" />
            <h3 class="text-xl font-bold">Bulk Stock In / Consumables</h3>
          </div>
          <button @click="showBulkStockModal = false" class="text-white hover:text-emerald-100 transition-colors p-1 bg-white/10 rounded-lg">
            <X :size="20" />
          </button>
        </div>

        <form @submit.prevent="handleBulkStockIn" class="p-6 space-y-4 overflow-y-auto">
          <div class="bg-emerald-50 p-3 rounded-lg border border-emerald-100 mb-4">
            <p class="text-xs text-emerald-800">Use this to log bulk purchases (e.g. 25kg Rice, 1 Gallon Oil). The system will skip adding these items to the Daily Market List until the stock runs low.</p>
          </div>

          <div>
            <label class="block text-sm font-bold text-slate-700 mb-1">Select Ingredient / Consumable *</label>
            <!-- Standard browser datalist for autocomplete, or just a text input for simplicity -->
            <input type="text" v-model="bulkForm.name" @input="bulkForm.name = toTitleCase($event.target.value)" required list="inventory-list" placeholder="Search or type new ingredient..." class="w-full px-4 py-2 border border-slate-300 rounded-lg focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 outline-none text-sm shadow-sm" />
            <datalist id="inventory-list">
              <option v-for="ing in dataStore.inventory" :key="ing.id" :value="ing.name"></option>
            </datalist>
          </div>

          <div class="grid grid-cols-2 gap-4">
            <div>
              <label class="block text-sm font-bold text-slate-700 mb-1">Quantity Added *</label>
              <input type="number" step="any" v-model.number="bulkForm.quantity" required min="0.1" class="w-full px-4 py-2 border border-slate-300 rounded-lg focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 outline-none text-sm shadow-sm" />
            </div>
            <div>
              <label class="block text-sm font-bold text-slate-700 mb-1">Unit *</label>
              <select v-model="bulkForm.unit" required class="w-full px-4 py-2 border border-slate-300 rounded-lg focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 outline-none text-sm shadow-sm bg-white">
                <option value="kg">kg</option>
                <option value="g">g</option>
                <option value="liters">liters</option>
                <option value="gallons">gallons</option>
                <option value="pieces">pieces</option>
                <option value="sacks">sacks</option>
                <option value="packs">packs</option>
              </select>
            </div>
          </div>

          <div>
            <label class="block text-sm font-bold text-slate-700 mb-1">Total Cost (₱) *</label>
            <input type="number" step="any" v-model.number="bulkForm.totalCost" required min="0" placeholder="0.00" class="w-full px-4 py-2 border border-slate-300 rounded-lg focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 outline-none text-sm shadow-sm" />
          </div>

          <div class="border-t border-slate-100 pt-5 mt-6 flex gap-3 justify-end shrink-0">
            <button type="button" @click="showBulkStockModal = false" class="px-6 py-2.5 text-slate-700 font-semibold bg-white border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors shadow-sm text-sm">
              Cancel
            </button>
            <button type="submit" class="px-6 py-2.5 bg-emerald-600 text-white font-semibold rounded-lg hover:bg-emerald-700 transition-colors shadow-sm text-sm flex items-center space-x-2">
              <PackagePlus :size="16" />
              <span>Log Bulk Stock In</span>
            </button>
          </div>
        </form>
      </div>
    </div>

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
        <form @submit.prevent="handleUnplannedPurchase" class="p-6 space-y-4 overflow-y-auto">
          <div class="bg-orange-50 p-3 rounded-lg border border-orange-100 mb-4">
            <p class="text-xs text-orange-800">Use this form to log items you bought that were <strong>not on the Daily Market List</strong> (e.g. Budget adjustments, substitutions).</p>
          </div>

          <div>
            <label class="block text-sm font-bold text-slate-700 mb-1">Ingredient Name *</label>
            <input type="text" v-model="unplannedForm.name" @input="unplannedForm.name = toTitleCase($event.target.value)" required placeholder="e.g. Pork Belly" class="w-full px-4 py-2 border border-slate-300 rounded-lg focus:border-orange-500 focus:ring-1 focus:ring-orange-500 outline-none text-sm shadow-sm" />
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
              <input type="number" step="any" v-model.number="unplannedForm.quantity" required min="0.1" class="w-full px-4 py-2 border border-slate-300 rounded-lg focus:border-orange-500 focus:ring-1 focus:ring-orange-500 outline-none text-sm shadow-sm" />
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
              <input type="number" step="any" v-model.number="unplannedForm.totalCost" required min="0" placeholder="0.00" class="w-full px-4 py-2 border border-slate-300 rounded-lg focus:border-orange-500 focus:ring-1 focus:ring-orange-500 outline-none text-sm shadow-sm" />
            </div>
            <div>
              <label class="block text-sm font-bold text-slate-700 mb-1">Reason *</label>
              <input type="text" v-model="unplannedForm.reason" @input="unplannedForm.reason = $event.target.value.charAt(0).toUpperCase() + $event.target.value.slice(1)" required placeholder="e.g. Price adj." class="w-full px-4 py-2 border border-slate-300 rounded-lg focus:border-orange-500 focus:ring-1 focus:ring-orange-500 outline-none text-sm shadow-sm" />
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

    <!-- Official Print Layout (Only visible during print) -->
    <div class="hidden print:block w-full bg-white text-black p-8">
      
      <!-- Formal Header -->
      <div class="text-center mb-8 border-b-[3px] border-black pb-6">
        <h1 class="text-2xl font-bold uppercase tracking-widest text-black mb-1">Misamis Oriental Provincial Hospital</h1>
        <p class="text-sm font-semibold uppercase text-slate-800">Manticao, Misamis Oriental</p>
        <h2 class="text-xl font-extrabold mt-6 uppercase tracking-wider">Daily Market List</h2>
        <p class="text-sm font-medium mt-1">Date: {{ currentDate }}</p>
      </div>

      <!-- Formal Table -->
      <table class="w-full border-collapse border border-black text-sm mb-16">
        <thead>
          <tr class="bg-slate-100">
            <th class="border border-black py-2.5 px-3 text-center w-12 font-bold">No.</th>
            <th class="border border-black py-2.5 px-3 text-left font-bold">Ingredient Name</th>
            <th class="border border-black py-2.5 px-3 text-center w-40 font-bold">Required Qty</th>
            <th class="border border-black py-2.5 px-3 text-center w-40 font-bold">Actual Price</th>
            <th class="border border-black py-2.5 px-3 text-left w-48 font-bold">Remarks</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="(item, idx) in filteredList" :key="item.id">
            <td class="border border-black py-2.5 px-3 text-center font-medium">{{ idx + 1 }}</td>
            <td class="border border-black py-2.5 px-3 font-semibold">{{ item.name }}</td>
            <td class="border border-black py-2.5 px-3 text-center font-semibold">{{ item.quantity }} {{ item.unit }}</td>
            <td class="border border-black py-2.5 px-3"></td>
            <td class="border border-black py-2.5 px-3"></td>
          </tr>
          <tr v-if="filteredList.length === 0">
            <td colspan="5" class="border border-black py-6 px-3 text-center italic text-slate-500">No items needed today</td>
          </tr>
        </tbody>
      </table>

      <!-- Signatures -->
      <div class="flex justify-between px-10">
        <div class="text-center">
          <div class="border-b border-black w-56 mb-2"></div>
          <p class="font-bold text-sm uppercase">Purchasing Officer</p>
          <p class="text-xs text-slate-600 mt-0.5">Prepared By</p>
        </div>
        <div class="text-center">
          <div class="border-b border-black w-56 mb-2"></div>
          <p class="font-bold text-sm uppercase">Dietitian / Administrator</p>
          <p class="text-xs text-slate-600 mt-0.5">Approved By</p>
        </div>
      </div>
      
    </div>
  </div>
</template>

<script setup>
import { ref, computed, watch, onMounted } from 'vue';
import { useDataStore, getLocalDateStr } from '@/stores/dataStore';
import { useAuthStore } from '@/stores/authStore';
import api from '@/utils/api';
import { ShoppingCart, CheckCircle, Clock, Search, Printer, Plus, X, Pencil, PackagePlus, AlertTriangle, ChevronDown, ChevronUp } from 'lucide-vue-next';
import { useRealtimeClock } from '@/composables/useRealtimeClock';

const dataStore = useDataStore();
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
watch([() => dataStore.mealAssignments, () => dataStore.dishes, () => dataStore.stockMovementLogs, () => dataStore.inventory], () => {
  const todayStr = getLocalDateStr();

  // 1. Filter today's assignments (exclude pending and cancelled)
  const todayAssignments = dataStore.mealAssignments.filter(ma => ma.date === todayStr && ma.status !== 'pending' && ma.status !== 'cancelled');
  const aggregation = {};

  // 2. Loop and aggregate ingredients
  todayAssignments.forEach(ma => {
    const slots = [
      { name: ma.breakfastCarb, portion: ma.breakfastPortion || 1.0 },
      { name: ma.breakfastProtein, portion: ma.breakfastPortion || 1.0 },
      { name: ma.breakfastSide, portion: ma.breakfastPortion || 1.0 },
      { name: ma.lunchCarb, portion: ma.lunchPortion || 1.0 },
      { name: ma.lunchProtein, portion: ma.lunchPortion || 1.0 },
      { name: ma.lunchSide, portion: ma.lunchPortion || 1.0 },
      { name: ma.dinnerCarb, portion: ma.dinnerPortion || 1.0 },
      { name: ma.dinnerProtein, portion: ma.dinnerPortion || 1.0 },
      { name: ma.dinnerSide, portion: ma.dinnerPortion || 1.0 },
    ];

    slots.forEach(slot => {
      if (!slot.name || slot.name === 'None') return;
      const dish = dataStore.dishes.find(d => d.name === slot.name);
      if (!dish) return;

      dish.ingredients.forEach(ing => {
        const qtyRequired = parseFloat(ing.qty || 0) * slot.portion;
        const ingName = ing.name;
        const unit = ing.unit;

        if (!aggregation[ingName]) {
          aggregation[ingName] = {
            name: ingName,
            category: ing.type || 'Pantry',
            quantity: 0,
            unit: unit
          };
        }
        aggregation[ingName].quantity += qtyRequired;
      });
    });
  });

  // 3. Format list for table rendering
  const generatedItems = [];
  Object.values(aggregation).forEach((item, index) => {
    // SMART INVENTORY CHECK: Check if there's enough stock
    let needsPurchase = true;
    const invItem = dataStore.inventory.find(i => i.name.toLowerCase() === item.name.toLowerCase());
    
    if (invItem) {
      // Compare units? We assume they align for simplicity, or we convert if needed. 
      // For now, assume unit parity.
      const remainingStock = invItem.quantity - item.quantity;
      if (remainingStock > invItem.reorderLevel) {
        // Sufficient stock exists! No need to purchase today.
        needsPurchase = false;
      }
    }

    if (needsPurchase) {
      // Check if already purchased today in the stock movement logs
      const alreadyPurchased = (dataStore.stockMovementLogs || []).some(log => {
        const logDate = getLocalDateStr(new Date(log.timestamp || log.createdAt));
        return logDate === todayStr && log.action === 'Stock In' && log.itemName.toLowerCase() === item.name.toLowerCase();
      });

      generatedItems.push({
        id: `M${String(index + 1).padStart(3, '0')}`,
        name: item.name,
        category: item.category,
        quantity: parseFloat(item.quantity.toFixed(2)),
        unit: item.unit,
        status: alreadyPurchased ? 'Purchased' : 'Pending',
        totalCost: null
      });
    }
  });
  
  dailyMarketList.value = generatedItems;
}, { immediate: true });

const totalItems = computed(() => dailyMarketList.value.length);
const purchasedItems = computed(() => dailyMarketList.value.filter(i => i.status === 'Purchased').length);
const pendingItems = computed(() => dailyMarketList.value.filter(i => i.status === 'Pending').length);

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
const receiptForm = ref({ totalCost: null });
const receiptError = ref('');

function openReceiptModal(item) {
  selectedReceiptItem.value = item;
  receiptForm.value.totalCost = null;
  receiptError.value = '';
  showReceiptModal.value = true;
}

async function handleReceiptSubmit() {
  receiptError.value = '';
  const cost = Number(receiptForm.value.totalCost);
  if (!selectedReceiptItem.value || isNaN(cost) || cost <= 0) {
    receiptError.value = 'Please enter a valid positive purchase amount greater than ₱0.00.';
    return;
  }

  try {
    await dataStore.addPurchaseOrder({
      id: `MP${Date.now()}`,
      marketLocation: 'Manticao Public Market',
      date: getLocalDateStr(),
      items: [{ 
        name: selectedReceiptItem.value.name, 
        qty: selectedReceiptItem.value.quantity, 
        unit: selectedReceiptItem.value.unit, 
        cost: cost 
      }],
      totalCost: cost,
      notes: 'Logged directly from Daily Market List'
    });

    selectedReceiptItem.value.status = 'Purchased';
    selectedReceiptItem.value.totalCost = cost;
    showReceiptModal.value = false;
  } catch (e) {
    receiptError.value = e.response?.data?.message || 'Failed to log purchase receipt. Please try again.';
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
    alert('No matching purchase receipt from today was found to reverse. Please check Purchase History.');
    return;
  }

  if (!window.confirm(`Undo purchase for ${item.name}? This will void receipt ${matchingPo.id}, reverse the stock addition, and log an Adjustment.`)) {
    return;
  }

  try {
    await dataStore.voidPurchaseOrder(matchingPo.id);
    item.status = 'Pending';
    item.totalCost = null;
  } catch (e) {
    alert(e.response?.data?.message || 'Failed to undo purchase.');
  }
}

function printList() {
  window.print();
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

async function handleUnplannedPurchase() {
  if (!unplannedForm.value.name || !unplannedForm.value.quantity) return;
  const cost = Number(unplannedForm.value.totalCost);
  if (isNaN(cost) || cost <= 0) {
    alert('Please enter a valid positive purchase amount greater than ₱0.00.');
    return;
  }
  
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
    dailyMarketList.value.push(newItem);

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
  } catch (e) {
    alert(e.response?.data?.message || 'Failed to log unplanned purchase. Please try again.');
  }
}

const smartBuyList = computed(() => {
  return dataStore.inventory.filter(item => item.reorderLevel > 0 && item.quantity <= item.reorderLevel);
});

async function dismissSmartBuyAlert(item) {
  if (!confirm(`Are you sure you want to stop tracking low stock alerts for ${item.name}? You can turn it back on anytime by editing the ingredient and setting a Reorder Level > 0.`)) {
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
  } catch (e) {
    console.error('Failed to dismiss alert:', e);
    alert('Failed to remove alert. Please try again.');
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

// Bulk Stock In Logic
const showBulkStockModal = ref(false);
const bulkForm = ref({
  name: '',
  quantity: 1,
  unit: 'kg',
  totalCost: null
});

async function handleBulkStockIn() {
  if (!bulkForm.value.name || !bulkForm.value.quantity) return;
  const cost = Number(bulkForm.value.totalCost);
  if (isNaN(cost) || cost < 0) {
    alert('Please enter a valid non-negative total cost.');
    return;
  }
  
  try {
    // Save to global history and update inventory stock
    await dataStore.addPurchaseOrder({
      id: `PO${Date.now()}`,
      marketLocation: 'Bulk Supplier',
      date: getLocalDateStr(),
      items: [{ 
        name: bulkForm.value.name, 
        qty: bulkForm.value.quantity, 
        unit: bulkForm.value.unit, 
        cost: cost 
      }],
      totalCost: cost,
      notes: `Bulk Stock In`
    });
    
    bulkForm.value = {
      name: '',
      quantity: 1,
      unit: 'kg',
      totalCost: null
    };
    showBulkStockModal.value = false;
    alert('Bulk stock logged successfully. It has been added to inventory.');
  } catch (e) {
    alert(e.response?.data?.message || 'Failed to log bulk stock in. Please try again.');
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
    if (!window.confirm(`Remove unplanned purchase "${item.name}"? This will void receipt ${matchingPo.id} and reverse the stock addition.`)) {
      return;
    }
    try {
      await dataStore.voidPurchaseOrder(matchingPo.id);
    } catch (e) {
      alert(e.response?.data?.message || 'Failed to reverse unplanned purchase.');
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

function openEditIngredient(ing) {
  editIngredientForm.value = {
    id: ing.id,
    name: ing.name,
    category: ing.category || 'Other',
    reorderLevel: ing.reorderLevel || 0,
    unit: ing.unit || 'kg'
  };
  showEditIngredientModal.value = true;
}

async function handleEditIngredientSubmit() {
  if (!editIngredientForm.value.id) return;
  isSavingIngredient.value = true;
  try {
    await api.put(`/ingredients/${editIngredientForm.value.id}`, {
      name: editIngredientForm.value.name,
      category: editIngredientForm.value.category,
      reorder_level: editIngredientForm.value.reorderLevel,
      unit_of_measurement: editIngredientForm.value.unit
    });
    await dataStore.fetchIngredients();
    showEditIngredientModal.value = false;
  } catch (e) {
    console.error('Failed to update ingredient:', e);
    alert('Failed to save. Please try again.');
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
