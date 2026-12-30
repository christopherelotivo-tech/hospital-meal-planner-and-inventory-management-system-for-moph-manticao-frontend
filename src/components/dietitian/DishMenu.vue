<template>
  <div class="space-y-6">
    <!-- Header -->
    <div class="flex items-center justify-between">
      <div class="flex items-center space-x-4">
        <div class="w-12 h-12 bg-[#3b8c66] rounded-xl flex items-center justify-center text-white shadow-sm shrink-0">
          <ChefHat :size="24" />
        </div>
        <div>
          <h1 class="text-2xl font-bold text-gray-800 tracking-tight">Dish Menu</h1>
          <p class="text-sm text-gray-500">Manage hospital meal options and nutritional information</p>
        </div>
      </div>
      <button
        @click="openAddModal"
        class="inline-flex items-center space-x-2 px-4 py-2.5 bg-[#3b8c66] hover:bg-[#2f7353] text-white rounded-xl font-semibold text-sm shadow-sm transition-colors cursor-pointer"
      >
        <Plus :size="18" />
        <span>Add Dish</span>
      </button>
    </div>

    <!-- Stats Cards -->
    <div class="grid grid-cols-2 md:grid-cols-4 gap-4">
      <div class="bg-[#f3faf5] rounded-xl p-4 border border-[#cfe8d7] shadow-sm">
        <div class="flex items-center space-x-2 mb-1">
          <Utensils :size="14" class="text-[#3b8c66]" />
          <span class="text-xs font-semibold text-[#2f7353] uppercase tracking-wide">Total Dishes</span>
        </div>
        <p class="text-3xl font-bold text-gray-900">{{ dishes.length }}</p>
      </div>
      <div class="bg-emerald-50/35 rounded-xl p-4 border border-emerald-200/70 shadow-sm">
        <div class="flex items-center space-x-2 mb-1">
          <Sun :size="14" class="text-emerald-600" />
          <span class="text-xs font-semibold text-emerald-700 uppercase tracking-wide">Breakfast</span>
        </div>
        <p class="text-3xl font-bold text-emerald-700">{{ countByType('Breakfast') }}</p>
      </div>
      <div class="bg-amber-50/35 rounded-xl p-4 border border-amber-200/70 shadow-sm">
        <div class="flex items-center space-x-2 mb-1">
          <Coffee :size="14" class="text-amber-600" />
          <span class="text-xs font-semibold text-amber-700 uppercase tracking-wide">Lunch</span>
        </div>
        <p class="text-3xl font-bold text-amber-700">{{ countByType('Lunch') }}</p>
      </div>
      <div class="bg-blue-50/35 rounded-xl p-4 border border-blue-200/70 shadow-sm">
        <div class="flex items-center space-x-2 mb-1">
          <Moon :size="14" class="text-blue-600" />
          <span class="text-xs font-semibold text-blue-700 uppercase tracking-wide">Dinner</span>
        </div>
        <p class="text-3xl font-bold text-blue-700">{{ countByType('Dinner') }}</p>
      </div>
    </div>

    <!-- Filter & Search Bar -->
    <div class="bg-white rounded-2xl border border-gray-200 shadow-sm p-4 flex flex-col md:flex-row items-stretch md:items-center gap-3">
      <div class="relative flex-1">
        <div class="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
          <Search :size="15" class="text-gray-400" />
        </div>
        <input v-model="searchQuery" @input="searchQuery = toTitleCase($event.target.value)" type="text"
          placeholder="Search dishes..."
          class="w-full h-[42px] pl-9 pr-9 py-2 border border-gray-200 rounded-xl focus:border-[#3b8c66] focus:ring-2 focus:ring-[#3b8c66]/15 outline-none text-sm transition-all"
        />
        <button
          v-if="searchQuery"
          type="button"
          @click="searchQuery = ''"
          class="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400 hover:text-gray-600 cursor-pointer"
          aria-label="Clear search"
        >
          <X :size="14" />
        </button>
      </div>
      <div class="w-full md:w-72 shrink-0">
        <SearchableFilterDropdown
          v-model="dietFilter"
          :options="dietTypeOptions"
          default-label="All Diets"
          search-placeholder="Search diet categories..."
          :icon="Filter"
          accent="emerald"
          :sort-options="false"
          :teleport-menu="true"
        />
      </div>
    </div>

    <!-- Tabbed Meal Slots Organizer -->
    <div class="flex border-b border-gray-200 bg-white rounded-t-2xl shadow-sm">
      <button
        @click="typeFilter = ''"
        :class="['flex-1 py-4 text-center font-semibold text-sm transition-all border-b-2 outline-none flex items-center justify-center gap-2 cursor-pointer',
          typeFilter === '' ? 'border-[#3b8c66] text-[#2f7353] bg-[#f3faf5]/60' : 'border-transparent text-slate-500 hover:text-slate-700 hover:bg-slate-50']"
      >
        <Utensils :size="15" />
        <span>All Dishes ({{ dishes.length }})</span>
      </button>
      <button
        @click="typeFilter = 'Breakfast'"
        :class="['flex-1 py-4 text-center font-semibold text-sm transition-all border-b-2 outline-none flex items-center justify-center gap-2 cursor-pointer',
          typeFilter === 'Breakfast' ? 'border-[#3b8c66] text-[#2f7353] bg-[#f3faf5]/60' : 'border-transparent text-slate-500 hover:text-slate-700 hover:bg-slate-50']"
      >
        <Sunrise :size="16" class="text-amber-500" />
        <span>Breakfast ({{ countByType('Breakfast') }})</span>
      </button>
      <button
        @click="typeFilter = 'Lunch'"
        :class="['flex-1 py-4 text-center font-semibold text-sm transition-all border-b-2 outline-none flex items-center justify-center gap-2 cursor-pointer',
          typeFilter === 'Lunch' ? 'border-[#3b8c66] text-[#2f7353] bg-[#f3faf5]/60' : 'border-transparent text-slate-500 hover:text-slate-700 hover:bg-slate-50']"
      >
        <Sun :size="16" class="text-emerald-600" />
        <span>Lunch ({{ countByType('Lunch') }})</span>
      </button>
      <button
        @click="typeFilter = 'Dinner'"
        :class="['flex-1 py-4 text-center font-semibold text-sm transition-all border-b-2 outline-none flex items-center justify-center gap-2 cursor-pointer',
          typeFilter === 'Dinner' ? 'border-[#3b8c66] text-[#2f7353] bg-[#f3faf5]/60' : 'border-transparent text-slate-500 hover:text-slate-700 hover:bg-slate-50']"
      >
        <Moon :size="16" class="text-blue-500" />
        <span>Dinner ({{ countByType('Dinner') }})</span>
      </button>
    </div>

    <!-- Dish Table -->
    <div class="bg-white rounded-b-2xl border border-t-0 border-gray-200 shadow-sm overflow-hidden">
      <div class="overflow-x-auto">
        <table class="w-full text-left border-collapse">
          <thead>
            <tr class="bg-gray-50/95 border-b border-gray-200 text-[10px] font-bold text-gray-600 uppercase tracking-wider">
              <th class="pl-5 pr-3 py-3">Dish Name</th>
              <th class="px-3 py-3 whitespace-nowrap">Meal Type</th>
              <th class="px-3 py-3">Component Type</th>
              <th class="px-3 py-3 min-w-[175px]">Diet Category</th>
              <th class="px-3 py-3 whitespace-nowrap">Nutrition</th>
              <th class="px-3 py-3 whitespace-nowrap">Cost</th>
              <th class="px-3 py-3 min-w-[135px]">Ingredients</th>
              <th class="px-3 py-3 whitespace-nowrap">Allergens</th>
              <th class="pl-3 pr-5 py-3 text-center whitespace-nowrap">Actions</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-gray-100">
            <tr v-for="dish in paginatedDishes" :key="dish.id" class="hover:bg-gray-50/60 transition-colors group">
              <td class="pl-5 pr-3 py-3 align-top">
                <div>
                  <button
                    type="button"
                    @click="openEditModal(dish)"
                    class="font-bold text-gray-900 text-[13px] hover:text-[#2f7353] transition-colors cursor-pointer text-left flex items-center space-x-1.5 group/name leading-snug"
                    title="Click to edit dish"
                  >
                    <span>{{ dish.name }}</span>
                    <Pencil :size="11" class="text-gray-400 group-hover/name:text-[#2f7353] transition-colors shrink-0 opacity-60 group-hover/name:opacity-100" />
                  </button>
                  <p class="text-[11px] text-gray-400 mt-0.5 max-w-[180px] truncate">{{ dish.description }}</p>
                </div>
              </td>
              <td class="px-3 py-3 align-top whitespace-nowrap">
                <span class="inline-flex items-center gap-1.5 text-xs font-medium text-gray-700">
                  <component :is="getMealTypeIcon(dish.mealType)" :size="13" class="text-gray-400 shrink-0" />
                  <span>{{ dish.mealType }}</span>
                </span>
              </td>
              <td class="px-3 py-3 align-top max-w-[135px]">
                <span class="inline-flex items-start text-xs font-semibold text-gray-800 leading-snug">
                  <span class="w-1.5 h-1.5 rounded-full bg-indigo-500 mr-1.5 mt-1.5 shrink-0"></span>
                  <span>{{ dish.componentType || 'Unknown' }}</span>
                </span>
              </td>
              <td class="px-3 py-3 align-top min-w-[175px]">
                <div class="space-y-1">
                  <div
                    v-for="d in (expandedDietIds[dish.id] ? dish.dietCategories : (dish.dietCategories || []).slice(0, 3))"
                    :key="d"
                    class="flex items-start text-[11px] font-medium text-gray-700 leading-snug"
                  >
                    <span class="w-1.5 h-1.5 rounded-full mr-1.5 mt-1 shrink-0" :class="getDietCategoryDotClass(d)"></span>
                    <span>{{ d }}</span>
                  </div>
                  <button
                    v-if="(dish.dietCategories || []).length > 3"
                    type="button"
                    @click="toggleDietDetails(dish.id)"
                    class="inline-flex items-center gap-0.5 text-[11px] font-medium text-[#3b8c66] hover:text-[#2f7353] cursor-pointer pt-0.5"
                  >
                    <span>{{ expandedDietIds[dish.id] ? 'Show less' : `+${dish.dietCategories.length - 3} more` }}</span>
                    <ChevronDown :size="11" class="transition-transform duration-200" :class="{ 'rotate-180': expandedDietIds[dish.id] }" />
                  </button>
                </div>
              </td>
              <td class="px-3 py-3 align-top whitespace-nowrap">
                <div class="font-semibold text-gray-900 text-xs">{{ dish.calories }} kcal</div>
                <button
                  type="button"
                  @click="toggleNutritionDetails(dish.id)"
                  class="mt-1 inline-flex items-center gap-0.5 text-[11px] font-medium text-[#3b8c66] hover:text-[#2f7353] transition-colors cursor-pointer"
                >
                  <span>{{ expandedNutritionIds[dish.id] ? 'Hide details' : 'Show details' }}</span>
                  <ChevronDown
                    :size="11"
                    class="transition-transform duration-200"
                    :class="{ 'rotate-180': expandedNutritionIds[dish.id] }"
                  />
                </button>
                <div
                  v-if="expandedNutritionIds[dish.id]"
                  class="mt-1.5 pt-1.5 border-t border-gray-100 space-y-0.5 text-[11px] text-gray-500"
                >
                  <div>Protein: <strong class="text-gray-800 font-semibold">{{ dish.protein }}g</strong></div>
                  <div>Carbs: <strong class="text-gray-800 font-semibold">{{ dish.carbs }}g</strong></div>
                  <div>Fat: <strong class="text-gray-800 font-semibold">{{ dish.fat }}g</strong></div>
                  <div>Sodium: <strong class="text-gray-800 font-semibold">{{ dish.sodium }}mg</strong></div>
                </div>
              </td>
              <td class="px-3 py-3 align-top whitespace-nowrap">
                <span class="text-xs font-bold text-[#2f7353]">₱{{ dish.cost.toFixed(2) }}</span>
              </td>
              <td class="px-3 py-3 align-top">
                <div v-if="dish.ingredients && dish.ingredients.length > 0" class="space-y-0.5">
                  <div v-for="ing in dish.ingredients.slice(0, 3)" :key="ing.name" class="text-[11px] text-gray-600 flex items-start space-x-1.5 leading-snug">
                    <span class="w-1.5 h-1.5 rounded-full bg-[#3b8c66] mt-1 shrink-0"></span>
                    <span>{{ ing.name }} <strong class="text-gray-800">{{ ing.qty }}{{ ing.unit }}</strong></span>
                  </div>
                  <span v-if="dish.ingredients.length > 3" class="text-[11px] text-[#3b8c66] font-medium">+{{ dish.ingredients.length - 3 }} more</span>
                </div>
                <span v-else class="text-xs text-gray-400 italic">Not mapped</span>
              </td>
              <td class="px-3 py-3 align-top whitespace-nowrap">
                <div class="space-y-1">
                  <span v-if="dish.allergens.length === 0" class="text-xs text-gray-400 italic">None</span>
                  <div
                    v-for="a in dish.allergens"
                    :key="a"
                    class="flex items-center text-[11px] font-medium text-red-600"
                  >
                    <span class="w-1.5 h-1.5 rounded-full bg-red-500 mr-1.5 shrink-0"></span>
                    <span>{{ a }}</span>
                  </div>
                </div>
              </td>
              <!-- Actions Column -->
              <td class="pl-3 pr-5 py-3 align-top whitespace-nowrap">
                <div class="flex items-center justify-center space-x-1.5">
                  <button
                    type="button"
                    @click="openEditModal(dish)"
                    class="inline-flex items-center space-x-1 px-2.5 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs transition-all shadow-xs active:scale-95 cursor-pointer"
                    title="Edit Dish Information & Recipe"
                  >
                    <Pencil :size="12" />
                    <span>Edit</span>
                  </button>
                  <button
                    type="button"
                    @click="openDeleteConfirm(dish)"
                    class="p-1.5 rounded-lg bg-red-600 hover:bg-red-700 text-white transition-colors shadow-xs active:scale-95 cursor-pointer"
                    title="Delete Dish"
                  >
                    <Trash2 :size="12" />
                  </button>
                </div>
              </td>
            </tr>
            <tr v-if="filteredDishes.length === 0">
              <td colspan="9" class="px-6 py-14 text-center">
                <ChefHat :size="48" class="mx-auto mb-3 text-gray-300" />
                <p class="text-gray-500 text-sm font-medium">No dishes found</p>
                <p class="text-gray-400 text-xs mt-1">Try adjusting your filters or add a new dish</p>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
      <TablePagination
        :current-page="currentPage"
        :per-page="perPage"
        :total-records="filteredDishes.length"
        :total-pages="totalPages"
        :page-size-options="[5, 10, 15, 25, 50]"
        accent="emerald"
        select-id="dietitian-dish-menu-per-page"
        @update:current-page="currentPage = $event"
        @update:per-page="handlePerPageChange"
      />
    </div>

    <!-- ═══════════════════════════════════════════════════════ -->
    <!-- Add/Edit Dish Modal -->
    <!-- ═══════════════════════════════════════════════════════ -->
    <transition name="fade">
      <div v-if="isModalOpen" class="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
        <div class="bg-white rounded-2xl shadow-xl w-full max-w-2xl max-h-[92vh] flex flex-col overflow-hidden" @click.stop>

          <!-- Modal Header -->
          <div class="p-5 border-b border-gray-100 flex justify-between items-center bg-gray-50 shrink-0">
            <div>
              <h2 class="text-lg font-bold text-gray-900">{{ editingDish ? 'Edit Dish' : 'Add New Dish' }}</h2>
              <p class="text-sm text-gray-500">{{ editingDish ? 'Update dish information and recipe ingredients' : 'Add a new dish with full ingredient mapping' }}</p>
            </div>
            <div class="flex items-center space-x-2">
              <button
                @click="openImportModal"
                type="button"
                class="flex items-center space-x-1.5 px-3 py-1.5 text-xs font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-lg hover:bg-emerald-100 transition-colors"
              >
                <BookOpen :size="13" />
                <span>Import Template</span>
              </button>
              <button @click="closeModal" class="text-gray-400 hover:text-gray-600"><X :size="22" /></button>
            </div>
          </div>

          <!-- Modal Body -->
          <div class="p-5 overflow-y-auto flex-1 space-y-4">
            <div class="grid grid-cols-2 gap-4">
              <!-- Dish Name -->
              <div class="col-span-2">
                <label class="block text-sm font-semibold text-gray-700 mb-2">Dish Name <span class="text-red-500">*</span></label>
                <input v-model="form.name" @input="form.name = toTitleCase($event.target.value); validateDishField('name')" @blur="validateDishField('name')" type="text" required placeholder="e.g. Tinolang Manok with Rice" class="w-full px-4 py-2.5 border rounded-xl outline-none text-sm transition-all" :class="dishFieldErrors.name ? 'border-red-400 bg-red-50/30 focus:border-red-500' : 'border-gray-200 focus:border-orange-500 focus:ring-2 focus:ring-orange-100'" />
                <p v-if="dishFieldErrors.name" class="text-[11px] font-medium text-red-600 mt-1">{{ dishFieldErrors.name }}</p>
              </div>

              <!-- Meal Type -->
              <div>
                <label class="block text-sm font-semibold text-gray-700 mb-2">Meal Type <span class="text-red-500">*</span></label>
                <select v-model="form.mealType" @change="validateDishField('mealType')" class="w-full px-3 py-2.5 border rounded-xl outline-none text-sm bg-white" :class="dishFieldErrors.mealType ? 'border-red-400 bg-red-50/30 focus:border-red-500' : 'border-gray-200 focus:border-orange-500'">
                  <option value="">Select type</option>
                  <option>Breakfast</option>
                  <option>Lunch</option>
                  <option>Dinner</option>
                  <option>All Meals</option>
                </select>
                <p v-if="dishFieldErrors.mealType" class="text-[11px] font-medium text-red-600 mt-1">{{ dishFieldErrors.mealType }}</p>
              </div>

              <!-- Component Type -->
              <div>
                <label class="block text-sm font-semibold text-gray-700 mb-2">Component Type <span class="text-red-500">*</span></label>
                <select v-model="form.componentType" @change="validateDishField('componentType')" class="w-full px-3 py-2.5 border rounded-xl outline-none text-sm bg-white" :class="dishFieldErrors.componentType ? 'border-red-400 bg-red-50/30 focus:border-red-500' : 'border-gray-200 focus:border-orange-500'">
                  <option value="">Select component</option>
                  <option value="Carbohydrate-Controlled Diet">Carbohydrate</option>
                  <option value="Protein/Viand">Protein/Viand</option>
                  <option value="Side/Fruit">Side/Fruit</option>
                </select>
                <p v-if="dishFieldErrors.componentType" class="text-[11px] font-medium text-red-600 mt-1">{{ dishFieldErrors.componentType }}</p>
              </div>

              <!-- Cost -->
              <div>
                <label class="block text-sm font-semibold text-gray-700 mb-2">Cost (₱) <span class="text-red-500">*</span></label>
                <input v-model.number="form.cost" type="number" min="0" max="10000" step="0.01" @input="validateDishField('cost')" @blur="validateDishField('cost')" placeholder="0.00" class="w-full px-4 py-2.5 border rounded-xl outline-none text-sm" :class="dishFieldErrors.cost ? 'border-red-400 bg-red-50/30 focus:border-red-500' : 'border-gray-200 focus:border-orange-500'" />
                <p v-if="dishFieldErrors.cost" class="text-[11px] font-medium text-red-600 mt-1">{{ dishFieldErrors.cost }}</p>
              </div>

              <!-- Diet Categories -->
              <div class="col-span-2">
                <label class="block text-sm font-semibold text-gray-700 mb-2">
                  Diet Categories <span class="text-red-500">*</span> <span class="text-xs text-gray-400 font-normal ml-1">(Select at least one)</span>
                </label>
                <div class="border border-gray-200 rounded-xl p-3 focus-within:border-orange-500 transition-all bg-white">
                  <div class="flex flex-wrap gap-2">
                    <button
                      v-for="diet in dietTypeOptions"
                      :key="diet"
                      type="button"
                      @click="toggleDietCategory(diet)"
                      class="px-2.5 py-1 rounded-md text-xs font-medium border transition-all"
                      :class="form.dietCategories.includes(diet)
                        ? 'bg-orange-500 text-white border-orange-500 shadow-sm'
                        : 'bg-gray-50 text-gray-600 border-gray-200 hover:border-orange-300 hover:bg-orange-50'"
                    >
                      {{ diet }}
                    </button>
                  </div>
                </div>
                <p v-if="form.dietCategories.length === 0" class="text-xs text-red-500 mt-1">Please select at least one diet category.</p>
              </div>

              <!-- Nutrition Information Section -->
              <div class="col-span-2 bg-gray-50/50 rounded-xl p-4 border border-gray-200/60">
                <h3 class="text-xs font-bold text-gray-500 uppercase tracking-wider mb-3">Nutrition Information (per serving)</h3>
                <div class="grid grid-cols-2 sm:grid-cols-5 gap-3">
                  <div>
                    <label class="block text-xs font-semibold text-gray-600 mb-1">Calories (kcal)</label>
                    <input v-model.number="form.calories" type="number" min="0" max="5000" step="1" @input="validateDishField('calories')" @blur="validateDishField('calories')" placeholder="0" class="w-full px-3 py-1.5 border rounded-lg outline-none text-xs" :class="dishFieldErrors.calories ? 'border-red-400 bg-red-50/30 focus:border-red-500' : 'border-gray-200 focus:border-orange-500'" />
                    <p v-if="dishFieldErrors.calories" class="text-[10px] font-medium text-red-600 mt-1">{{ dishFieldErrors.calories }}</p>
                  </div>
                  <div>
                    <label class="block text-xs font-semibold text-gray-600 mb-1">Protein (g)</label>
                    <input v-model.number="form.protein" type="number" min="0" max="500" step="0.1" @input="validateDishField('protein')" @blur="validateDishField('protein')" placeholder="0" class="w-full px-3 py-1.5 border rounded-lg outline-none text-xs" :class="dishFieldErrors.protein ? 'border-red-400 bg-red-50/30 focus:border-red-500' : 'border-gray-200 focus:border-orange-500'" />
                    <p v-if="dishFieldErrors.protein" class="text-[10px] font-medium text-red-600 mt-1">{{ dishFieldErrors.protein }}</p>
                  </div>
                  <div>
                    <label class="block text-xs font-semibold text-gray-600 mb-1">Carbs (g)</label>
                    <input v-model.number="form.carbs" type="number" min="0" max="500" step="0.1" @input="validateDishField('carbs')" @blur="validateDishField('carbs')" placeholder="0" class="w-full px-3 py-1.5 border rounded-lg outline-none text-xs" :class="dishFieldErrors.carbs ? 'border-red-400 bg-red-50/30 focus:border-red-500' : 'border-gray-200 focus:border-orange-500'" />
                    <p v-if="dishFieldErrors.carbs" class="text-[10px] font-medium text-red-600 mt-1">{{ dishFieldErrors.carbs }}</p>
                  </div>
                  <div>
                    <label class="block text-xs font-semibold text-gray-600 mb-1">Fat (g)</label>
                    <input v-model.number="form.fat" type="number" min="0" max="500" step="0.1" @input="validateDishField('fat')" @blur="validateDishField('fat')" placeholder="0" class="w-full px-3 py-1.5 border rounded-lg outline-none text-xs" :class="dishFieldErrors.fat ? 'border-red-400 bg-red-50/30 focus:border-red-500' : 'border-gray-200 focus:border-orange-500'" />
                    <p v-if="dishFieldErrors.fat" class="text-[10px] font-medium text-red-600 mt-1">{{ dishFieldErrors.fat }}</p>
                  </div>
                  <div class="col-span-2 sm:col-span-1">
                    <label class="block text-xs font-semibold text-gray-600 mb-1">Sodium (mg)</label>
                    <input v-model.number="form.sodium" type="number" min="0" max="20000" step="0.1" @input="validateDishField('sodium')" @blur="validateDishField('sodium')" placeholder="0" class="w-full px-3 py-1.5 border rounded-lg outline-none text-xs" :class="dishFieldErrors.sodium ? 'border-red-400 bg-red-50/30 focus:border-red-500' : 'border-gray-200 focus:border-orange-500'" />
                    <p v-if="dishFieldErrors.sodium" class="text-[10px] font-medium text-red-600 mt-1">{{ dishFieldErrors.sodium }}</p>
                  </div>
                </div>
              </div>

              <!-- ═══ RECIPE INGREDIENTS BOM SECTION ═══ -->
              <div class="col-span-2">
                <div class="border border-gray-200 rounded-xl overflow-hidden">
                  <!-- BOM Section Header (collapsible) -->
                  <div
                    class="flex items-center justify-between px-4 py-3 bg-amber-50 border-b border-amber-100 cursor-pointer select-none"
                    @click="bomOpen = !bomOpen"
                  >
                    <div class="flex items-center space-x-2">
                      <Receipt :size="15" class="text-amber-600" />
                      <span class="text-sm font-bold text-gray-700">Recipe Ingredients <span class="text-red-500">*</span></span>
                      <span class="text-xs text-gray-400 font-normal">(Bill of Materials — per 1 serving)</span>
                      <span class="px-2 py-0.5 text-[10px] font-bold rounded-full" :class="form.ingredients.length > 0 ? 'bg-amber-200 text-amber-800' : 'bg-gray-200 text-gray-500'">
                        {{ form.ingredients.length }} items
                      </span>
                    </div>
                    <ChevronDown :size="16" class="text-gray-400 transition-transform duration-200" :class="{'rotate-180': bomOpen}" />
                  </div>

                  <!-- BOM Table Body -->
                  <div v-show="bomOpen" class="p-4 bg-white">
                    <!-- Empty state -->
                    <div v-if="form.ingredients.length === 0" class="text-center py-5 border border-dashed border-gray-200 rounded-lg mb-3">
                      <Package :size="28" class="mx-auto mb-2 text-gray-300" />
                      <p class="text-sm text-gray-400 font-medium">No ingredients mapped yet</p>
                      <p class="text-xs text-gray-400 mt-0.5">Click "+ Add Row" below, or use "Import Template" for instant setup</p>
                    </div>

                    <!-- Ingredient rows -->
                    <div v-if="form.ingredients.length > 0" class="space-y-2 mb-3">
                      <!-- Column headers -->
                      <div class="grid grid-cols-[1fr_80px_80px_32px] gap-2 px-1">
                        <span class="text-[10px] font-bold text-gray-500 uppercase tracking-wide">Ingredient</span>
                        <span class="text-[10px] font-bold text-gray-500 uppercase tracking-wide text-center">Qty</span>
                        <span class="text-[10px] font-bold text-gray-500 uppercase tracking-wide text-center">Unit</span>
                        <span></span>
                      </div>
                      <!-- Each row -->
                      <div
                        v-for="(ing, idx) in form.ingredients"
                        :key="idx"
                        class="p-2.5 rounded-xl border border-gray-100 bg-gray-50/50 space-y-1.5"
                      >
                        <div class="grid grid-cols-[1fr_80px_80px_32px] gap-2 items-center">
                          <input
                            v-model="ing.name" @input="ing.name = toTitleCase($event.target.value)"
                            type="text"
                            :list="'inv-list-' + idx"
                            placeholder="Type ingredient name..."
                            class="w-full px-3 py-2 border border-gray-200 rounded-lg focus:border-orange-400 focus:ring-1 focus:ring-orange-100 outline-none text-xs bg-white"
                          />
                          <datalist :id="'inv-list-' + idx">
                            <option v-for="item in inventoryItems" :key="item.id" :value="item.name" />
                          </datalist>
                          <input
                            v-model.number="ing.qty"
                            type="number"
                            min="0.01"
                            max="10000"
                            step="0.01"
                            placeholder="0.00"
                            class="w-full px-2 py-2 border rounded-lg outline-none text-xs text-center transition-colors"
                            :class="ing.name && ing.name.trim() && (!(Number(ing.qty) > 0) || Number(ing.qty) > 10000)
                              ? 'border-red-400 bg-red-50/50 text-red-700 focus:border-red-500 ring-1 ring-red-200'
                              : 'border-gray-200 focus:border-orange-400 bg-white'"
                          />
                          <select
                            v-model="ing.unit"
                            class="w-full px-1 py-2 border border-gray-200 rounded-lg focus:border-orange-400 outline-none text-xs bg-white"
                          >
                            <option>kg</option>
                            <option>g</option>
                            <option>liters</option>
                            <option>ml</option>
                            <option>pcs</option>
                            <option>tbsp</option>
                            <option>cups</option>
                            <option>bundles</option>
                          </select>
                          <button
                            @click="removeIngredient(idx)"
                            type="button"
                            class="w-8 h-8 flex items-center justify-center text-red-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors cursor-pointer"
                          >
                            <Trash2 :size="13" />
                          </button>
                        </div>

                        <!-- Inline Quantity Range Reminder -->
                        <p
                          v-if="ing.name && ing.name.trim() && (!(Number(ing.qty) > 0) || Number(ing.qty) > 10000)"
                          class="text-[11px] text-red-600 font-medium flex items-center gap-1 px-0.5"
                        >
                          <AlertCircle :size="12" class="shrink-0" />
                          <span>{{ Number(ing.qty) > 10000 ? 'Quantity (QTY) cannot exceed 10,000.' : `Quantity (QTY) must be greater than 0 (e.g. 0.10 ${ing.unit || 'kg'} per serving).` }}</span>
                        </p>

                        <!-- Mandatory Dietary Restriction & Allergen Mapping Status for this Ingredient -->
                        <div v-if="ing.name && ing.name.trim()" class="flex items-center justify-between gap-2 pt-1 border-t border-gray-200/50 text-[11px]">
                          <div class="flex items-center flex-wrap gap-1.5 min-w-0">
                            <span class="text-gray-500 font-medium shrink-0">Restrictions:</span>
                            <span
                              :class="getIngredientMappingSummary(ing.name).badgeClass"
                              class="px-2 py-0.5 rounded-md font-semibold border inline-flex items-center gap-1 shrink-0"
                            >
                              <CheckCircle2 v-if="getIngredientMappingSummary(ing.name).iconType === 'check'" :size="12" class="shrink-0" />
                              <AlertTriangle v-else-if="getIngredientMappingSummary(ing.name).iconType === 'warning'" :size="12" class="shrink-0" />
                              <AlertCircle v-else-if="getIngredientMappingSummary(ing.name).iconType === 'error'" :size="12" class="shrink-0" />
                              <span>{{ getIngredientMappingSummary(ing.name).label }}</span>
                            </span>
                            <span
                              v-if="getIngredientMappingSummary(ing.name).status === 'mapped_verified' && getIngredientMappingSummary(ing.name).categories.length > 0"
                              class="text-[10px] text-gray-600 font-medium truncate max-w-[220px]"
                              :title="getIngredientMappingSummary(ing.name).categories.join(', ')"
                            >
                              ({{ getIngredientMappingSummary(ing.name).categories.join(', ') }})
                            </span>
                          </div>
                          <button
                            type="button"
                            @click="openMappingModal(ing.name)"
                            class="text-orange-600 hover:text-orange-800 font-bold hover:underline cursor-pointer shrink-0"
                          >
                            {{ getIngredientMappingSummary(ing.name).isVerified ? 'Edit Mapping' : '+ Map / Verify' }}
                          </button>
                        </div>
                      </div>
                    </div>

                    <!-- Add Row button -->
                    <button
                      @click="addIngredient"
                      type="button"
                      class="flex items-center space-x-1.5 text-xs font-semibold text-amber-600 hover:text-amber-700 hover:bg-amber-50 px-2 py-1.5 rounded-lg transition-colors"
                    >
                      <Plus :size="13" />
                      <span>Add Row</span>
                    </button>
                  </div>
                </div>
              </div>

              <!-- Description -->
              <div class="col-span-2">
                <label class="block text-sm font-semibold text-gray-700 mb-2">Description</label>
                <textarea v-model="form.description" @input="form.description = $event.target.value.charAt(0).toUpperCase() + $event.target.value.slice(1)" rows="2" placeholder="Brief description of the dish..." class="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:border-orange-500 outline-none text-sm resize-none transition-all"></textarea>
              </div>

              <!-- Auto-Detected Ingredient Allergen & Restriction Notices -->
              <div v-if="allergenAnalysis.hasSuggested || recipeMappingSummary.hasBlockingIngredients || form.allergens.length > 0" class="col-span-2">
                <!-- Suggested Allergen / Restriction Mappings Banner -->
                <div v-if="allergenAnalysis.hasSuggested" class="p-3 bg-blue-50 border border-blue-200 rounded-xl text-xs text-blue-900 space-y-2">
                  <div class="flex items-center justify-between">
                    <div class="flex items-center space-x-1.5">
                      <Sparkles :size="15" class="text-blue-600 shrink-0" />
                      <span class="font-bold text-blue-900">Suggested Mappings (Review & Confirm):</span>
                    </div>
                    <span class="text-[11px] text-blue-600 font-medium hidden sm:inline">Approved mappings are saved permanently</span>
                  </div>
                  <div class="flex flex-wrap gap-2 pt-0.5">
                    <div
                      v-for="(sug, sIdx) in allergenAnalysis.suggestedList"
                      :key="sIdx"
                      class="inline-flex items-center gap-1.5 bg-white border border-blue-200 shadow-2xs rounded-lg px-2.5 py-1 text-xs"
                    >
                      <span class="font-semibold text-gray-800">{{ sug.ingredient }}</span>
                      <span class="text-blue-500 font-bold">&rarr;</span>
                      <span class="font-bold text-blue-700">{{ sug.category }}</span>
                      <span class="text-[10px] text-gray-400">({{ sug.type === 'dietary_restriction' ? 'Restriction' : 'Allergen' }})</span>
                      <button
                        type="button"
                        @click="approveMapping(sug)"
                        :disabled="isApprovingMapping"
                        class="ml-1 px-2 py-0.5 bg-blue-600 hover:bg-blue-700 text-white rounded font-bold text-[11px] transition-colors shadow-2xs cursor-pointer disabled:opacity-45"
                        title="Approve and save mapping permanently"
                      >
                        ✓ Approve
                      </button>
                      <button
                        type="button"
                        @click="openMappingModal(sug.ingredient, sug.category, sug.type)"
                        class="px-1.5 py-0.5 text-gray-500 hover:text-gray-800 hover:bg-gray-100 rounded text-[11px] cursor-pointer"
                        title="Edit or customize mapping"
                      >
                        ✎ Edit
                      </button>
                    </div>
                  </div>
                </div>

                <!-- Blocking Mandatory Ingredient Mapping Validation Warning -->
                <div
                  v-if="recipeMappingSummary.hasBlockingIngredients"
                  class="flex flex-col p-3.5 mt-3 bg-red-50 border border-red-200 rounded-xl text-xs text-red-900 space-y-2.5"
                  role="alert"
                >
                  <div class="flex items-start space-x-2.5">
                    <AlertCircle :size="17" class="text-red-600 shrink-0 mt-0.5" />
                    <div class="flex-1 space-y-1">
                      <p class="font-bold text-red-900 text-xs">Ingredient Mapping Required</p>
                      <p class="text-[11px] text-red-800 leading-relaxed">
                        This dish cannot be saved because one or more recipe ingredients have missing or unverified allergen and dietary restriction information. Please complete the required ingredient mappings before proceeding.
                      </p>
                    </div>
                  </div>

                  <!-- Dynamic Recipe Verification Counters -->
                  <div class="flex flex-wrap items-center gap-2 pl-6">
                    <span class="inline-flex items-center px-2 py-0.5 rounded-md bg-white border border-red-200 text-[11px] font-semibold text-gray-700">
                      Total Recipe Ingredients: <strong class="ml-1 text-gray-900">{{ recipeMappingSummary.totalIngredients }}</strong>
                    </span>
                    <span class="inline-flex items-center px-2 py-0.5 rounded-md bg-emerald-50 border border-emerald-200 text-[11px] font-semibold text-emerald-800">
                      Mapped &amp; Verified: <strong class="ml-1">{{ recipeMappingSummary.verifiedCount }}</strong>
                    </span>
                    <span class="inline-flex items-center px-2 py-0.5 rounded-md bg-red-100 border border-red-300 text-[11px] font-semibold text-red-800">
                      Unmapped / Unverified: <strong class="ml-1">{{ recipeMappingSummary.unverifiedOrUnmappedCount }}</strong>
                    </span>
                  </div>

                  <!-- Dynamic List of Ingredients Requiring Mapping or Verification -->
                  <div class="pl-6 text-[11px] text-red-800">
                    <span class="font-semibold">Requires Mapping / Verification: </span>
                    <span class="font-bold">{{ recipeMappingSummary.blockingNames.join(', ') }}</span>
                  </div>

                  <!-- Quick Action Buttons to Map / Verify Directly -->
                  <div class="flex flex-wrap items-center gap-2 pt-2 border-t border-red-200/70 pl-6">
                    <span class="text-[11px] font-semibold text-red-900">Add Missing Mapping:</span>
                    <button
                      v-for="item in recipeMappingSummary.blockingItems"
                      :key="item.name"
                      type="button"
                      @click="openMappingModal(item.name)"
                      :class="item.status === 'unverified'
                        ? 'bg-amber-100 hover:bg-amber-200 border-amber-300 text-amber-900'
                        : 'bg-white hover:bg-red-100 border-red-300 text-red-800'"
                      class="inline-flex items-center space-x-1.5 px-2.5 py-1 border rounded-lg text-[11px] font-bold transition-colors cursor-pointer shadow-2xs"
                    >
                      <span>+ Map / Verify "{{ item.name }}"</span>
                      <span class="text-[10px] font-medium opacity-75">({{ item.label }})</span>
                    </button>
                  </div>
                </div>

                <!-- Auto-Detected Allergens & Restrictions Tags -->
                <div v-if="form.allergens.length > 0" class="flex flex-wrap gap-2 mt-3">
                  <span
                    v-for="allergy in form.allergens"
                    :key="allergy"
                    :class="allergenAnalysis.detectedMap[allergy]?.type === 'dietary_restriction'
                      ? 'bg-purple-50 text-purple-700 border-purple-200'
                      : 'bg-red-50 text-red-700 border-red-200'"
                    class="inline-flex items-center space-x-1.5 border px-3 py-1 rounded-full text-xs font-semibold shadow-2xs"
                  >
                    <span v-if="allergenAnalysis.detectedMap[allergy]">
                      <span v-if="allergenAnalysis.detectedMap[allergy].type === 'dietary_restriction'">ℹ️ {{ allergy }} — Source: {{ allergenAnalysis.detectedMap[allergy].sources.join(', ') }}</span>
                      <span v-else>🚫 {{ allergy }} — Source: {{ allergenAnalysis.detectedMap[allergy].sources.join(', ') }}</span>
                      <span class="text-[10px] text-gray-500 font-normal ml-1 select-none">
                        ({{ allergenAnalysis.detectedMap[allergy].type === 'dietary_restriction' ? 'Confirmed Restriction' : 'Confirmed' }})
                      </span>
                    </span>
                    <span v-else>🚫 {{ allergy }}</span>
                    <button
                      v-if="!allergenAnalysis.detectedMap[allergy]"
                      type="button"
                      @click="removeAllergen(allergy)"
                      class="hover:text-red-900 transition-colors ml-1 p-0.5 rounded-full hover:bg-red-100"
                      title="Remove allergen"
                    >
                      <X :size="12" />
                    </button>
                    <span
                      v-else
                      class="text-[10px] opacity-70 font-normal ml-0.5 select-none"
                      :title="'Automatically detected from ' + allergenAnalysis.detectedMap[allergy].sources.join(', ')"
                    >
                      (Auto)
                    </span>
                  </span>
                </div>
              </div>
            </div>

            <div v-if="formError" class="flex items-center space-x-2 px-3 py-2 bg-red-50 border border-red-200 rounded-lg text-sm text-red-800 font-medium">
              <AlertTriangle :size="14" class="shrink-0 text-red-600" /><span>{{ formError }}</span>
            </div>

            <div v-if="formSuccess" class="flex items-center space-x-2 px-3 py-2 bg-green-50 border border-green-200 rounded-lg text-sm text-green-800">
              <CheckCircle :size="14" /><span>Dish {{ editingDish ? 'updated' : 'added' }} successfully!</span>
            </div>

            <div
              v-if="!isSavingDish && isSaveButtonDisabled && dishFormMissingReasons.length > 0 && !formError"
              class="flex items-start space-x-2 px-3.5 py-2.5 bg-amber-50 border border-amber-200 rounded-xl text-xs text-amber-900"
            >
              <Info :size="15" class="shrink-0 text-amber-600 mt-0.5" />
              <div>
                <span class="font-bold">To {{ editingDish ? 'update' : 'add' }} this dish, please complete:</span>
                <span class="ml-1 font-medium text-amber-800">{{ dishFormMissingReasons.join(' • ') }}</span>
              </div>
            </div>

            <div class="flex justify-end space-x-3 pt-2 border-t border-gray-100">
              <button @click="closeModal" type="button" :disabled="isSavingDish" class="px-5 py-2 bg-gray-100 text-gray-700 rounded-lg font-semibold hover:bg-gray-200 text-sm cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed">Cancel</button>
              <button
                @click="handleSubmit"
                type="button"
                :disabled="isSaveButtonDisabled"
                :title="dishFormMissingReasons.length > 0 ? 'Complete required fields: ' + dishFormMissingReasons.join(', ') : ''"
                class="px-5 py-2 bg-orange-500 hover:bg-orange-600 text-white rounded-lg font-bold flex items-center space-x-2 text-sm shadow-sm transition-colors cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed disabled:hover:bg-orange-500"
              >
                <Loader2 v-if="isSavingDish" :size="16" class="animate-spin" />
                <Save v-else :size="16" />
                <span>{{ isSavingDish ? (editingDish ? 'Updating...' : 'Adding...') : (editingDish ? 'Update Dish' : 'Add Dish') }}</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </transition>

    <!-- ═══════════════════════════════════════════════════════ -->
    <!-- Import Standard Recipe Template Modal -->
    <!-- ═══════════════════════════════════════════════════════ -->
    <transition name="fade">
      <div v-if="isImportModalOpen" class="fixed inset-0 z-[60] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
        <div class="bg-white rounded-2xl shadow-2xl w-full max-w-lg max-h-[85vh] flex flex-col overflow-hidden" @click.stop>

          <!-- Header -->
          <div class="p-5 border-b border-gray-100 flex justify-between items-center bg-gray-50 shrink-0">
            <div>
              <h2 class="text-lg font-bold text-gray-900">📋 Import Standard Recipe</h2>
              <p class="text-sm text-gray-500">Pre-built Filipino hospital dishes — ingredients included</p>
            </div>
            <button @click="isImportModalOpen = false" class="text-gray-400 hover:text-gray-600"><X :size="22" /></button>
          </div>

          <!-- Search -->
          <div class="p-4 border-b border-gray-100 shrink-0">
            <div class="relative">
              <Search :size="14" class="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input v-model="importSearch" @input="importSearch = toTitleCase($event.target.value)" type="text"
                placeholder="Search recipes (e.g. tinola, lugaw, adobo)..."
                class="w-full pl-8 pr-4 py-2 border border-gray-200 rounded-xl focus:border-orange-400 outline-none text-sm"
              />
            </div>
          </div>

          <!-- Template List -->
          <div class="overflow-y-auto flex-1 p-3 space-y-2">
            <div
              v-for="t in filteredTemplates"
              :key="t.name"
              @click="selectedTemplate = t"
              class="p-4 rounded-xl border-2 cursor-pointer transition-all group"
              :class="selectedTemplate?.name === t.name
                ? 'border-orange-400 bg-orange-50 shadow-sm'
                : 'border-gray-200 hover:border-orange-200 hover:bg-orange-50/30'"
            >
              <div class="flex items-start justify-between">
                <div class="flex-1">
                  <p class="font-semibold text-sm text-gray-900">{{ t.name }}</p>
                  <p class="text-xs text-gray-500 mt-0.5">{{ t.mealType }} &nbsp;|&nbsp; {{ t.dietCategories.slice(0, 2).join(', ') }}<span v-if="t.dietCategories.length > 2"> +{{ t.dietCategories.length - 2 }} more</span></p>
                </div>
                <div class="text-right shrink-0 ml-3">
                  <span class="text-xs font-bold text-orange-600 bg-orange-100 px-2 py-0.5 rounded-full">{{ t.calories }} kcal</span>
                  <p class="text-xs text-green-700 font-semibold mt-1">₱{{ t.cost }}</p>
                </div>
              </div>
              <!-- Ingredient preview tags -->
              <div class="mt-2.5 flex flex-wrap gap-1">
                <span
                  v-for="ing in t.ingredients"
                  :key="ing.name"
                  class="text-[10px] bg-amber-50 border border-amber-100 text-amber-700 px-1.5 py-0.5 rounded font-medium"
                >
                  {{ ing.name }} {{ ing.qty }}{{ ing.unit }}
                </span>
              </div>
            </div>

            <div v-if="filteredTemplates.length === 0" class="text-center py-10">
              <Search :size="32" class="mx-auto mb-2 text-gray-300" />
              <p class="text-sm text-gray-400">No templates match your search.</p>
            </div>
          </div>

          <!-- Footer -->
          <div class="p-4 border-t border-gray-100 flex items-center justify-between shrink-0 bg-gray-50">
            <p class="text-xs text-gray-400">Based on FNRI standard Filipino hospital menus</p>
            <div class="flex space-x-3">
              <button @click="isImportModalOpen = false" class="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg text-sm font-semibold hover:bg-gray-200 transition-colors">Cancel</button>
              <button
                @click="loadTemplate"
                :disabled="!selectedTemplate"
                class="px-4 py-2 bg-orange-500 hover:bg-orange-600 text-white rounded-lg text-sm font-bold transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
              >
                Load Template
              </button>
            </div>
          </div>
        </div>
      </div>
    </transition>

    <!-- ═══════════════════════════════════════════════════════ -->
    <!-- Create / Edit Allergen & Restriction Mapping Modal -->
    <!-- ═══════════════════════════════════════════════════════ -->
    <transition name="fade">
      <div v-if="isMappingModalOpen" class="fixed inset-0 z-[70] flex items-center justify-center bg-black/60 backdrop-blur-xs p-4" @mousedown.self="isMappingModalOpen = false">
        <div class="bg-white rounded-2xl shadow-2xl w-full max-w-2xl overflow-hidden border border-gray-100 flex flex-col max-h-[90vh]" @click.stop>
          
          <!-- Modal Header -->
          <div class="p-4 bg-gradient-to-r from-orange-50 via-amber-50 to-orange-50 border-b border-orange-100 flex items-center justify-between shrink-0">
            <div class="flex items-center space-x-2.5">
              <div class="w-8 h-8 rounded-xl bg-orange-500 text-white flex items-center justify-center shadow-xs">
                <ChefHat :size="18" />
              </div>
              <div>
                <h3 class="font-bold text-gray-900 text-sm">Ingredient Restriction Mapping & Verification</h3>
                <p class="text-[11px] text-gray-500">Dietitians can select both Food Allergens and Dietary Restrictions simultaneously</p>
              </div>
            </div>
            <button @click="isMappingModalOpen = false" class="text-gray-400 hover:text-gray-600 p-1.5 rounded-lg hover:bg-white/60 transition-colors cursor-pointer" title="Close"><X :size="18" /></button>
          </div>

          <!-- Modal Scrollable Content -->
          <div class="p-5 space-y-4 overflow-y-auto flex-1 custom-scrollbar">
            
            <!-- Ingredient Info Banner -->
            <div class="bg-gray-50 p-3.5 rounded-xl border border-gray-200 flex items-center justify-between gap-3">
              <div>
                <span class="text-[10px] text-gray-500 font-bold uppercase tracking-wider block">Ingredient Under Review</span>
                <p class="text-base font-extrabold text-gray-900 mt-0.5">{{ mappingForm.ingredient_name }}</p>
              </div>
              <div class="text-right">
                <span :class="getIngredientMappingSummary(mappingForm.ingredient_name).badgeClass" class="text-xs font-bold px-2.5 py-1 rounded-lg border shadow-2xs inline-flex items-center gap-1.5">
                  <CheckCircle2 v-if="getIngredientMappingSummary(mappingForm.ingredient_name).iconType === 'check'" :size="13" />
                  <AlertTriangle v-else-if="getIngredientMappingSummary(mappingForm.ingredient_name).iconType === 'warning'" :size="13" />
                  <AlertCircle v-else-if="getIngredientMappingSummary(mappingForm.ingredient_name).iconType === 'error'" :size="13" />
                  <span>{{ getIngredientMappingSummary(mappingForm.ingredient_name).label }}</span>
                </span>
              </div>
            </div>

            <!-- Inline Mapping Error Message -->
            <div v-if="mappingModalError" class="flex items-start space-x-2 px-3 py-2 bg-red-50 border border-red-200 rounded-xl text-xs text-red-800 font-medium">
              <AlertCircle :size="14" class="text-red-600 shrink-0 mt-0.5" />
              <span>{{ mappingModalError }}</span>
            </div>

            <!-- Quick Action: Verified Safe (No Recorded Restrictions) -->
            <div class="p-3 bg-emerald-50/70 border border-emerald-200 rounded-xl space-y-2.5">
              <div class="flex items-center justify-between gap-3">
                <div class="flex items-center space-x-2.5">
                  <div class="w-7 h-7 rounded-lg bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0">
                    <Check :size="16" />
                  </div>
                  <div>
                    <p class="text-xs font-bold text-emerald-900">Verified Safe (No Recorded Restrictions)</p>
                    <p class="text-[11px] text-emerald-700 mt-0.2">Explicitly confirm after reviewing that this ingredient has no known food allergens or dietary restrictions.</p>
                  </div>
                </div>
                <button
                  type="button"
                  @click="handleVerifySafe"
                  :disabled="isSavingMapping || !confirmNoRestrictionsReview"
                  class="px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold shrink-0 transition-colors shadow-2xs cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed disabled:hover:bg-emerald-600"
                >
                  {{ isSavingMapping ? 'Saving...' : '✓ Mark Verified Safe' }}
                </button>
              </div>
              <label class="flex items-start space-x-2 pt-1.5 border-t border-emerald-200/70 cursor-pointer select-none">
                <input
                  v-model="confirmNoRestrictionsReview"
                  type="checkbox"
                  class="mt-0.5 rounded border-emerald-400 text-emerald-600 focus:ring-emerald-500 cursor-pointer"
                />
                <span class="text-[11px] text-emerald-900 font-medium leading-snug">
                  I have reviewed this ingredient's composition and explicitly confirm it has no known food allergens or dietary restrictions.
                </span>
              </label>
            </div>

            <!-- Concurrent Selection Instructions -->
            <div class="flex items-center justify-between pt-1">
              <div class="flex items-center space-x-1.5">
                <Sparkles :size="14" class="text-orange-500" />
                <span class="text-xs font-bold text-gray-800">Select Applicable Classifications:</span>
              </div>
              <span class="text-[11px] text-gray-400 font-medium">Click tags to toggle on/off</span>
            </div>

            <!-- Section 1: 🚫 Food Allergens -->
            <div class="p-3.5 bg-rose-50/40 border border-rose-200/80 rounded-2xl space-y-2.5">
              <div class="flex items-center justify-between">
                <div class="flex items-center space-x-1.5">
                  <span class="text-sm">🚫</span>
                  <label class="text-xs font-bold text-rose-950">Food Allergens</label>
                  <span class="text-[10px] text-rose-500 font-medium">(Immune & Clinical Allergies)</span>
                </div>
                <span
                  class="text-[11px] font-extrabold px-2 py-0.5 rounded-full"
                  :class="selectedAllergens.length > 0 ? 'bg-rose-100 text-rose-800 border border-rose-300' : 'bg-gray-100 text-gray-500'"
                >
                  {{ selectedAllergens.length }} Selected
                </span>
              </div>

              <!-- Allergen Preset Toggle Chips -->
              <div class="flex flex-wrap gap-1.5">
                <div
                  v-for="preset in availableAllergenPresets"
                  :key="preset.id ? `cat-${preset.id}` : preset.name"
                  :class="selectedAllergens.some(a => a.toLowerCase() === preset.name.toLowerCase())
                    ? 'bg-rose-600 text-white border-rose-700 shadow-2xs font-bold'
                    : 'bg-white hover:bg-rose-50 text-gray-700 border-gray-200 hover:border-rose-300 font-medium'"
                  class="inline-flex items-center rounded-xl text-xs border transition-all overflow-hidden"
                >
                  <button
                    type="button"
                    @click="toggleAllergen(preset.name)"
                    :class="preset.deletable ? 'pl-2.5 pr-1.5 py-1' : 'px-2.5 py-1'"
                    class="cursor-pointer flex items-center space-x-1"
                  >
                    <span v-if="selectedAllergens.some(a => a.toLowerCase() === preset.name.toLowerCase())" class="text-[10px]">✓</span>
                    <span>{{ preset.label }}</span>
                  </button>
                  <button
                    v-if="preset.deletable"
                    type="button"
                    @click.stop="handleDeleteCategory(preset)"
                    :disabled="deletingCategoryId === preset.id"
                    :title="`Remove '${preset.label}' from Food Allergens`"
                    :class="selectedAllergens.some(a => a.toLowerCase() === preset.name.toLowerCase())
                      ? 'text-rose-200 hover:text-white hover:bg-rose-700'
                      : 'text-gray-400 hover:text-rose-600 hover:bg-rose-100'"
                    class="pr-2 pl-1 py-1 transition-colors cursor-pointer disabled:opacity-40 flex items-center"
                  >
                    <Loader2 v-if="deletingCategoryId === preset.id" :size="11" class="animate-spin" />
                    <X v-else :size="12" />
                  </button>
                </div>
              </div>

              <!-- Custom Allergen Input -->
              <div class="flex items-center gap-2 pt-1 border-t border-rose-100">
                <input
                  v-model="customAllergenModalInput"
                  @keydown.enter.prevent="addCustomModalAllergen"
                  type="text"
                  placeholder="+ Add custom food allergen (e.g. Mustard, Sulfites)..."
                  class="flex-1 px-3 py-1.5 bg-white border border-rose-200 rounded-xl text-xs focus:border-rose-500 outline-none placeholder-gray-400"
                />
                <button
                  type="button"
                  @click="addCustomModalAllergen"
                  :disabled="!customAllergenModalInput.trim()"
                  class="px-3 py-1.5 bg-rose-600 hover:bg-rose-700 disabled:opacity-40 text-white rounded-xl text-xs font-bold transition-colors cursor-pointer shrink-0"
                >
                  + Add
                </button>
              </div>

              <!-- Active Selected Allergens Tag Pills -->
              <div v-if="selectedAllergens.length > 0" class="flex flex-wrap items-center gap-1.5 pt-1">
                <span class="text-[10px] text-rose-800 font-bold uppercase">Active Allergens:</span>
                <span
                  v-for="a in selectedAllergens"
                  :key="a"
                  class="inline-flex items-center space-x-1 px-2 py-0.5 bg-rose-100 border border-rose-300 text-rose-800 rounded-lg text-xs font-bold"
                >
                  <span>🚫 {{ a }}</span>
                  <button type="button" @click="removeSelectedAllergen(a)" class="text-rose-500 hover:text-rose-900 ml-1 cursor-pointer font-extrabold">&times;</button>
                </span>
              </div>
            </div>

            <!-- Section 2: ℹ️ Dietary Restrictions -->
            <div class="p-3.5 bg-purple-50/40 border border-purple-200/80 rounded-2xl space-y-2.5">
              <div class="flex items-center justify-between">
                <div class="flex items-center space-x-1.5">
                  <span class="text-sm">ℹ️</span>
                  <label class="text-xs font-bold text-purple-950">Dietary Restrictions</label>
                  <span class="text-[10px] text-purple-500 font-medium">(Religious, Medical & Lifestyle)</span>
                </div>
                <span
                  class="text-[11px] font-extrabold px-2 py-0.5 rounded-full"
                  :class="selectedRestrictions.length > 0 ? 'bg-purple-100 text-purple-800 border border-purple-300' : 'bg-gray-100 text-gray-500'"
                >
                  {{ selectedRestrictions.length }} Selected
                </span>
              </div>

              <!-- Restriction Preset Toggle Chips -->
              <div class="flex flex-wrap gap-1.5">
                <div
                  v-for="preset in availableRestrictionPresets"
                  :key="preset.id ? `cat-${preset.id}` : preset.name"
                  :class="selectedRestrictions.some(r => r.toLowerCase() === preset.name.toLowerCase())
                    ? 'bg-purple-600 text-white border-purple-700 shadow-2xs font-bold'
                    : 'bg-white hover:bg-purple-50 text-gray-700 border-gray-200 hover:border-purple-300 font-medium'"
                  class="inline-flex items-center rounded-xl text-xs border transition-all overflow-hidden"
                >
                  <button
                    type="button"
                    @click="toggleRestriction(preset.name)"
                    :class="preset.deletable ? 'pl-2.5 pr-1.5 py-1' : 'px-2.5 py-1'"
                    class="cursor-pointer flex items-center space-x-1"
                  >
                    <span v-if="selectedRestrictions.some(r => r.toLowerCase() === preset.name.toLowerCase())" class="text-[10px]">✓</span>
                    <span>{{ preset.label }}</span>
                  </button>
                  <button
                    v-if="preset.deletable"
                    type="button"
                    @click.stop="handleDeleteCategory(preset)"
                    :disabled="deletingCategoryId === preset.id"
                    :title="`Remove '${preset.label}' from Dietary Restrictions`"
                    :class="selectedRestrictions.some(r => r.toLowerCase() === preset.name.toLowerCase())
                      ? 'text-purple-200 hover:text-white hover:bg-purple-700'
                      : 'text-gray-400 hover:text-purple-700 hover:bg-purple-100'"
                    class="pr-2 pl-1 py-1 transition-colors cursor-pointer disabled:opacity-40 flex items-center"
                  >
                    <Loader2 v-if="deletingCategoryId === preset.id" :size="11" class="animate-spin" />
                    <X v-else :size="12" />
                  </button>
                </div>
              </div>

              <!-- Custom Restriction Input -->
              <div class="flex items-center gap-2 pt-1 border-t border-purple-100">
                <input
                  v-model="customRestrictionModalInput"
                  @keydown.enter.prevent="addCustomModalRestriction"
                  type="text"
                  placeholder="+ Add custom restriction (e.g. No Seafood, Low Sodium, Halal)..."
                  class="flex-1 px-3 py-1.5 bg-white border border-purple-200 rounded-xl text-xs focus:border-purple-500 outline-none placeholder-gray-400"
                />
                <button
                  type="button"
                  @click="addCustomModalRestriction"
                  :disabled="!customRestrictionModalInput.trim()"
                  class="px-3 py-1.5 bg-purple-600 hover:bg-purple-700 disabled:opacity-40 text-white rounded-xl text-xs font-bold transition-colors cursor-pointer shrink-0"
                >
                  + Add
                </button>
              </div>

              <!-- Active Selected Restrictions Tag Pills -->
              <div v-if="selectedRestrictions.length > 0" class="flex flex-wrap items-center gap-1.5 pt-1">
                <span class="text-[10px] text-purple-800 font-bold uppercase">Active Restrictions:</span>
                <span
                  v-for="r in selectedRestrictions"
                  :key="r"
                  class="inline-flex items-center space-x-1 px-2 py-0.5 bg-purple-100 border border-purple-300 text-purple-800 rounded-lg text-xs font-bold"
                >
                  <span>ℹ️ {{ r }}</span>
                  <button type="button" @click="removeSelectedRestriction(r)" class="text-purple-500 hover:text-purple-900 ml-1 cursor-pointer font-extrabold">&times;</button>
                </span>
              </div>
            </div>

            <!-- Live Combined Summary Highlight -->
            <div
              v-if="selectedAllergens.length > 0 && selectedRestrictions.length > 0"
              class="p-3 bg-gradient-to-r from-rose-50 via-purple-50 to-blue-50 border border-purple-200 rounded-xl text-xs text-purple-950 flex items-start space-x-2"
            >
              <Sparkles :size="16" class="text-purple-600 shrink-0 mt-0.5" />
              <div>
                <p class="font-bold text-gray-900">
                  Both Allergen & Dietary Restriction Selected:
                </p>
                <p class="text-[11px] text-gray-700 mt-0.5">
                  This ingredient will be mapped to <strong class="text-rose-700">{{ selectedAllergens.length }} Food Allergen(s)</strong> ({{ selectedAllergens.join(', ') }})
                  and <strong class="text-purple-700">{{ selectedRestrictions.length }} Dietary Restriction(s)</strong> ({{ selectedRestrictions.join(', ') }}).
                </p>
              </div>
            </div>
            <div
              v-else-if="selectedAllergens.length > 0"
              class="p-2.5 bg-rose-50 border border-rose-200 rounded-xl text-xs text-rose-900 flex items-center space-x-2"
            >
              <span class="font-bold">🚫 {{ selectedAllergens.length }} Food Allergen(s) selected:</span>
              <span class="font-medium">{{ selectedAllergens.join(', ') }}</span>
            </div>
            <div
              v-else-if="selectedRestrictions.length > 0"
              class="p-2.5 bg-purple-50 border border-purple-200 rounded-xl text-xs text-purple-900 flex items-center space-x-2"
            >
              <span class="font-bold">ℹ️ {{ selectedRestrictions.length }} Dietary Restriction(s) selected:</span>
              <span class="font-medium">{{ selectedRestrictions.join(', ') }}</span>
            </div>

            <!-- Product Composition / Verification Source (Optional) -->
            <div class="space-y-1 pt-1">
              <label class="block text-xs font-semibold text-gray-700">Product Composition / Verification Source (Optional)</label>
              <input
                v-model="mappingForm.composition"
                type="text"
                placeholder="e.g. Verified from packaging: Dehydrated shrimp extract, pork bouillon, wheat starch..."
                class="w-full px-3.5 py-2 border border-gray-200 rounded-xl text-xs focus:border-orange-500 outline-none bg-white transition-all"
              />
            </div>

            <!-- Existing Saved Mappings List with Delete Option -->
            <div v-if="activeIngredientMappings.length > 0" class="pt-2 border-t border-gray-100 space-y-2">
              <label class="block text-[11px] font-bold text-gray-500 uppercase">Existing Saved Database Records:</label>
              <div class="space-y-1.5">
                <div
                  v-for="mapItem in activeIngredientMappings"
                  :key="mapItem.id"
                  class="flex items-center justify-between p-2 rounded-xl border text-xs"
                  :class="mapItem.category_type === 'none' ? 'bg-green-50 border-green-200 text-green-900' : (mapItem.category_type === 'dietary_restriction' ? 'bg-purple-50 border-purple-200 text-purple-900' : 'bg-rose-50 border-rose-200 text-rose-900')"
                >
                  <div class="flex items-center space-x-2">
                    <span v-if="mapItem.category_type === 'none' || ['none', 'no restrictions', 'unrestricted', 'safe'].includes(mapItem.category_name?.toLowerCase())">✓ Safe / No Restrictions</span>
                    <span v-else-if="mapItem.category_type === 'dietary_restriction'">ℹ️ Dietary Restriction: <strong>{{ mapItem.category_name }}</strong></span>
                    <span v-else>🚫 Allergen: <strong>{{ mapItem.category_name }}</strong></span>
                    <span class="text-[10px] opacity-75">({{ mapItem.status }})</span>
                  </div>
                  <button
                    type="button"
                    @click="handleDeleteMapping(mapItem.id)"
                    :disabled="isDeletingMapping"
                    class="p-1 text-red-500 hover:text-red-700 hover:bg-red-100 rounded-lg transition-colors cursor-pointer"
                    title="Remove this database mapping record"
                  >
                    <Trash2 :size="13" />
                  </button>
                </div>
              </div>
            </div>

          </div>

          <!-- Modal Footer -->
          <div class="p-4 bg-gray-50 border-t border-gray-100 flex items-center justify-between gap-3 shrink-0">
            <p class="text-[11px] text-gray-500">
              {{ (selectedAllergens.length + selectedRestrictions.length) > 0
                ? 'Changes persist permanently for all dishes using this ingredient'
                : 'Select at least one allergen/restriction above, or explicitly confirm Verified Safe' }}
            </p>
            <div class="flex space-x-2 shrink-0">
              <button
                type="button"
                @click="isMappingModalOpen = false"
                class="px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-xl text-xs font-semibold cursor-pointer transition-colors"
              >
                Close
              </button>
              <button
                type="button"
                @click="handleSaveMapping"
                :disabled="isSavingMapping || (selectedAllergens.length + selectedRestrictions.length) === 0"
                class="px-5 py-2 bg-orange-500 hover:bg-orange-600 text-white rounded-xl text-xs font-bold transition-all shadow-sm disabled:opacity-45 disabled:cursor-not-allowed disabled:hover:bg-orange-500 cursor-pointer flex items-center space-x-1.5"
              >
                <Save :size="14" v-if="!isSavingMapping" />
                <span>
                  {{ isSavingMapping ? 'Saving...' : ((selectedAllergens.length + selectedRestrictions.length) > 0 ? `Confirm & Save ${selectedAllergens.length + selectedRestrictions.length} Mapping(s)` : 'Select Restrictions to Save') }}
                </span>
              </button>
            </div>
          </div>

        </div>
      </div>
    </transition>

    <!-- Custom Card-Style Delete Dish Confirmation Modal -->
    <ConfirmDialog
      :show="showDeleteConfirm"
      title="Delete Dish?"
      :message="`Are you sure you want to delete “${dishToDelete?.name || 'this dish'}” from the Dish Menu?`"
      confirmText="Delete Dish"
      cancelText="Cancel"
      loadingText="Deleting..."
      variant="danger"
      maxWidth="max-w-md"
      :showClose="true"
      :showConfirmIcon="true"
      :loading="isDeletingDish"
      @cancel="closeDeleteConfirm"
      @confirm="handleConfirmDeleteDish"
    >
      <template #details>
        <div class="space-y-3 text-left">
          <p class="text-xs text-gray-500 leading-relaxed text-center">
            This action will remove the dish from the Dish Menu and its availability for future meal planning.
          </p>

          <!-- Dynamic Dish Verification Details -->
          <div v-if="dishToDelete" class="rounded-xl bg-gray-50 border border-gray-200/80 p-3.5 space-y-2 text-xs">
            <div class="flex items-center justify-between gap-3">
              <span class="font-semibold text-gray-500 shrink-0">Dish Name</span>
              <span class="font-bold text-gray-800 text-right truncate">{{ dishToDelete.name || 'N/A' }}</span>
            </div>
            <div class="flex items-center justify-between gap-3 border-t border-gray-200/60 pt-2">
              <span class="font-semibold text-gray-500 shrink-0">Meal Type</span>
              <span class="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold border" :class="getMealTypeBadge(dishToDelete.mealType)">
                <component :is="getMealTypeIcon(dishToDelete.mealType)" :size="11" />
                <span>{{ dishToDelete.mealType || 'N/A' }}</span>
              </span>
            </div>
            <div class="flex items-center justify-between gap-3 border-t border-gray-200/60 pt-2">
              <span class="font-semibold text-gray-500 shrink-0">Component Type</span>
              <span class="font-semibold text-indigo-700 text-right truncate">{{ dishToDelete.componentType || 'N/A' }}</span>
            </div>
            <div class="flex items-start justify-between gap-3 border-t border-gray-200/60 pt-2">
              <span class="font-semibold text-gray-500 shrink-0">Diet Category</span>
              <span class="font-semibold text-gray-700 text-right leading-snug">
                {{ Array.isArray(dishToDelete.dietCategories) && dishToDelete.dietCategories.length > 0 ? dishToDelete.dietCategories.join(', ') : 'N/A' }}
              </span>
            </div>
            <div class="flex items-center justify-between gap-3 border-t border-gray-200/60 pt-2">
              <span class="font-semibold text-gray-500 shrink-0">Cost per Serving</span>
              <span class="font-bold text-green-700 text-right">₱{{ Number(dishToDelete.cost || 0).toFixed(2) }}</span>
            </div>
          </div>

          <!-- Deletion Strategy & Consequence Warning -->
          <div class="flex items-start gap-2 p-3 rounded-xl bg-amber-50/80 border border-amber-200 text-amber-900 text-[11px] leading-relaxed">
            <AlertTriangle :size="15" class="text-amber-600 shrink-0 mt-0.5" />
            <span>
              Deleting this dish permanently removes it from the Dish Menu. Dishes referenced by existing meal assignments, menu calendar schedules, or meal service history cannot be deleted to preserve dietary records.
            </span>
          </div>

          <!-- Inline Feedback on Restricted or Failed Deletion -->
          <div
            v-if="deleteDishError"
            class="p-3 rounded-xl border text-xs font-medium leading-relaxed"
            :class="deleteDishErrorVariant === 'warning'
              ? 'bg-amber-50 border-amber-300 text-amber-900'
              : 'bg-red-50 border-red-200 text-red-700'"
          >
            {{ deleteDishError }}
          </div>
        </div>
      </template>
    </ConfirmDialog>

    <!-- System-Wide Unified Toast Notification -->
    <ToastNotification
      :show="toast.show"
      :title="toast.title"
      :message="toast.message"
      :variant="toast.variant"
      :duration="5000"
      :toast-key="toast.key"
      @close="toast.show = false"
    />

  </div>
</template>

<script setup>
import { ref, computed, watch, onMounted } from 'vue';
import { useDataStore } from '@/stores/dataStore';
import { useDialog } from '@/composables/useDialog';
import ConfirmDialog from '@/components/ConfirmDialog.vue';
import ToastNotification from '@/components/common/ToastNotification.vue';
import TablePagination from '@/components/common/TablePagination.vue';
import SearchableFilterDropdown from '@/components/common/SearchableFilterDropdown.vue';
import {
  evaluateIngredientMapping,
  evaluateRecipeMappingSummary,
  canSubmitDishForm,
  extractIngredientNameVariants,
  normalizeIngredientName,
  isCleanCategory
} from '@/utils/ingredientMappingValidation';
import {
  DISH_COST_MIN,
  DISH_COST_MAX,
  DISH_CALORIES_MIN,
  DISH_CALORIES_MAX,
  DISH_MACRO_MIN,
  DISH_MACRO_MAX,
  DISH_SODIUM_MIN,
  DISH_SODIUM_MAX,
  DISH_INGREDIENT_QTY_MAX,
  validateNumericRange,
  mapLaravelErrors
} from '@/utils/validationHelpers';
import {
  ChefHat, Plus, Search, Filter, Utensils, Sun, Coffee, Moon, Sunrise,
  Pencil, Trash2, X, Save, CheckCircle, CheckCircle2, BookOpen, Receipt, Package, ChevronDown,
  AlertTriangle, AlertCircle, Sparkles, Info, Check, Loader2
} from 'lucide-vue-next';

const dataStore = useDataStore();
const dishes = computed(() => dataStore.dishes || []);
const inventoryItems = computed(() => dataStore.inventory || []);

// ── Unified Toast Notification State ───────────────────────────────────────
const toast = ref({
  show: false,
  title: '',
  message: '',
  variant: 'success',
  key: 0
});

function showToast(title, message, variant = 'success') {
  toast.value = {
    show: true,
    title,
    message,
    variant,
    key: toast.value.key + 1
  };
}

const allergenOptions = [
  'Crustacean', 'Shellfish', 'Peanut', 'Fish', 'Egg', 'Milk', 'Wheat', 'Gluten', 'Soy', 'Tree Nuts', 'Sesame',
  'Pork', 'Beef', 'Poultry', 'Non-Halal', 'Vegetarian', 'Vegan', 'Dairy', 'Eggs', 'Peanuts', 'Crustaceans'
];

// ── Default Form State ─────────────────────────────────────────────────────
const defaultForm = () => ({
  name: '',
  mealType: '',
  componentType: '',
  dietCategories: [],
  cost: 0,
  calories: 0,
  protein: 0,
  carbs: 0,
  fat: 0,
  sodium: 0,
  description: '',
  allergens: [],
  ingredients: []
});

const form = ref(defaultForm());
const allergenInput = ref('');
const customAllergenInput = ref('');
const manualAllergens = ref([]);

function addAllergen() {
  if (allergenInput.value && allergenInput.value !== 'Others') {
    const val = allergenInput.value.trim();
    if (!manualAllergens.value.includes(val)) {
      manualAllergens.value.push(val);
    }
  }
  allergenInput.value = '';
}

function addCustomAllergen() {
  const val = customAllergenInput.value.trim();
  if (val && !manualAllergens.value.includes(val)) {
    manualAllergens.value.push(val);
  }
  customAllergenInput.value = '';
  allergenInput.value = '';
}

function removeAllergen(allergenName) {
  manualAllergens.value = manualAllergens.value.filter(a => a.toLowerCase() !== allergenName.toLowerCase());
}

// ── Mapping Workflow State & Methods ───────────────────────────────────────
const isMappingModalOpen = ref(false);
const isSavingMapping = ref(false);
const isDeletingMapping = ref(false);
const deletingCategoryId = ref(null);
const isApprovingMapping = ref(false);
const isSavingDish = ref(false);
const confirmNoRestrictionsReview = ref(false);
const mappingModalError = ref('');

const mappingForm = ref({
  ingredient_name: '',
  composition: ''
});

const selectedAllergens = ref([]);
const selectedRestrictions = ref([]);
const customAllergenModalInput = ref('');
const customRestrictionModalInput = ref('');

const commonAllergenPresets = [
  { name: 'Crustacean', label: 'Crustacean (Shrimp, Crab)' },
  { name: 'Shellfish', label: 'Shellfish (Clams, Oysters)' },
  { name: 'Fish', label: 'Fish (Fish Sauce, Patis)' },
  { name: 'Egg', label: 'Egg (Whole, Mayo)' },
  { name: 'Milk', label: 'Milk (Dairy, Butter, Cheese)' },
  { name: 'Wheat', label: 'Wheat (Flour, Bread, Pasta)' },
  { name: 'Gluten', label: 'Gluten (Oats, Barley)' },
  { name: 'Soy', label: 'Soy (Soy Sauce, Tofu, Toyo)' },
  { name: 'Peanut', label: 'Peanut (Mani, Peanut Butter)' },
  { name: 'Tree Nuts', label: 'Tree Nuts (Cashews, Kasoy)' },
  { name: 'Sesame', label: 'Sesame (Seeds, Sesame Oil)' },
];

const CLEAN_CATEGORY_SET = new Set(['none', 'no restrictions', 'unrestricted', 'safe', 'clean']);

const availableAllergenPresets = computed(() => {
  const combined = commonAllergenPresets.map(p => ({ ...p, id: null, deletable: false, type: 'allergen' }));
  const dynamic = (dataStore.allergenCategories || [])
    .filter(cat => cat && (cat.type === 'allergen' || !cat.type || cat.type === 'food_allergen'))
    .filter(cat => !CLEAN_CATEGORY_SET.has(String(cat.name || '').trim().toLowerCase()));

  dynamic.forEach(cat => {
    const cleanName = String(cat.name || '').trim();
    if (!cleanName) return;
    if (!combined.some(c => c.name.toLowerCase() === cleanName.toLowerCase())) {
      combined.push({
        id: cat.id,
        name: cleanName,
        label: cleanName,
        deletable: true,
        type: 'allergen'
      });
    }
  });
  return combined;
});

const commonRestrictionPresets = [
  { name: 'Pork', label: 'Pork (Baboy, Lard, Bacon)' },
  { name: 'Beef', label: 'Beef (Baka, Beef Cubes)' },
  { name: 'Poultry', label: 'Poultry (Chicken, Turkey)' },
  { name: 'Non-Halal', label: 'Non-Halal' },
  { name: 'Vegetarian', label: 'Vegetarian' },
  { name: 'Vegan', label: 'Vegan' },
];

const availableRestrictionPresets = computed(() => {
  const combined = commonRestrictionPresets.map(p => ({ ...p, id: null, deletable: false, type: 'dietary_restriction' }));
  const dynamic = (dataStore.allergenCategories || [])
    .filter(cat => cat && (cat.type === 'dietary_restriction' || cat.type === 'restriction'))
    .filter(cat => !CLEAN_CATEGORY_SET.has(String(cat.name || '').trim().toLowerCase()));

  dynamic.forEach(cat => {
    const cleanName = String(cat.name || '').trim();
    if (!cleanName) return;
    if (!combined.some(c => c.name.toLowerCase() === cleanName.toLowerCase())) {
      combined.push({
        id: cat.id,
        name: cleanName,
        label: cleanName,
        deletable: true,
        type: 'dietary_restriction'
      });
    }
  });
  return combined;
});

const activeIngredientMappings = computed(() => {
  const ingName = (mappingForm.value?.ingredient_name || '').trim();
  if (!ingName) return [];
  const variants = extractIngredientNameVariants(ingName);
  const mappings = dataStore.ingredientMappings || [];
  return mappings.filter(m => variants.includes(normalizeIngredientName(m.ingredient_name)));
});

function toggleAllergen(name) {
  const norm = name.trim();
  const idx = selectedAllergens.value.findIndex(a => a.toLowerCase() === norm.toLowerCase());
  if (idx >= 0) {
    selectedAllergens.value.splice(idx, 1);
  } else {
    selectedAllergens.value.push(norm);
  }
}

function toggleRestriction(name) {
  const norm = name.trim();
  const idx = selectedRestrictions.value.findIndex(r => r.toLowerCase() === norm.toLowerCase());
  if (idx >= 0) {
    selectedRestrictions.value.splice(idx, 1);
  } else {
    selectedRestrictions.value.push(norm);
  }
}

function addCustomModalAllergen() {
  const raw = (customAllergenModalInput.value || '').trim();
  if (!raw) return;
  const capitalized = raw.charAt(0).toUpperCase() + raw.slice(1);
  if (!selectedAllergens.value.some(a => a.toLowerCase() === capitalized.toLowerCase())) {
    selectedAllergens.value.push(capitalized);
  }
  customAllergenModalInput.value = '';
}

function addCustomModalRestriction() {
  const raw = (customRestrictionModalInput.value || '').trim();
  if (!raw) return;
  const capitalized = raw.charAt(0).toUpperCase() + raw.slice(1);
  if (!selectedRestrictions.value.some(r => r.toLowerCase() === capitalized.toLowerCase())) {
    selectedRestrictions.value.push(capitalized);
  }
  customRestrictionModalInput.value = '';
}

function removeSelectedAllergen(name) {
  selectedAllergens.value = selectedAllergens.value.filter(a => a.toLowerCase() !== name.toLowerCase());
}

function removeSelectedRestriction(name) {
  selectedRestrictions.value = selectedRestrictions.value.filter(r => r.toLowerCase() !== name.toLowerCase());
}

function openMappingModal(ingName, prefillCat = '', prefillType = 'allergen') {
  mappingForm.value = {
    ingredient_name: String(ingName || '').trim(),
    composition: ''
  };
  selectedAllergens.value = [];
  selectedRestrictions.value = [];
  customAllergenModalInput.value = '';
  customRestrictionModalInput.value = '';
  confirmNoRestrictionsReview.value = false;
  mappingModalError.value = '';

  const variants = extractIngredientNameVariants(ingName);

  // 1. Existing mappings in dataStore
  const existing = (dataStore.ingredientMappings || []).filter(m =>
    variants.includes(normalizeIngredientName(m.ingredient_name))
  );
  existing.forEach(m => {
    const cName = (m.category_name || '').trim();
    if (!cName || isCleanCategory(cName, m.category_type)) return;
    if (m.category_type === 'dietary_restriction') {
      if (!selectedRestrictions.value.some(r => r.toLowerCase() === cName.toLowerCase())) {
        selectedRestrictions.value.push(cName);
      }
    } else {
      if (!selectedAllergens.value.some(a => a.toLowerCase() === cName.toLowerCase())) {
        selectedAllergens.value.push(cName);
      }
    }
  });

  // 2. Inventory item allergens & composition
  const inv = (inventoryItems.value || []).find(i => {
    if (!i || !i.name) return false;
    const invVars = extractIngredientNameVariants(i.name);
    return variants.some(v => invVars.includes(v));
  });
  if (inv) {
    mappingForm.value.composition = inv.product_composition || inv.productComposition || '';
    if (Array.isArray(inv.allergens)) {
      inv.allergens.forEach(al => {
        const aClean = String(al).trim();
        if (!aClean || isCleanCategory(aClean, '')) return;
        const isDietary = ['pork', 'beef', 'poultry', 'non-halal', 'vegetarian', 'vegan'].includes(aClean.toLowerCase());
        if (isDietary) {
          if (!selectedRestrictions.value.some(r => r.toLowerCase() === aClean.toLowerCase())) {
            selectedRestrictions.value.push(aClean);
          }
        } else {
          if (!selectedAllergens.value.some(a => a.toLowerCase() === aClean.toLowerCase())) {
            selectedAllergens.value.push(aClean);
          }
        }
      });
    }
  }

  // 3. Prefill parameter (from suggested mapping banner if any)
  if (prefillCat && prefillCat.trim()) {
    const pCat = prefillCat.trim();
    if (prefillType === 'dietary_restriction') {
      if (!selectedRestrictions.value.some(r => r.toLowerCase() === pCat.toLowerCase())) {
        selectedRestrictions.value.push(pCat);
      }
    } else {
      if (!selectedAllergens.value.some(a => a.toLowerCase() === pCat.toLowerCase())) {
        selectedAllergens.value.push(pCat);
      }
    }
  }

  // If mapping had composition notes
  if (!mappingForm.value.composition && existing.length > 0) {
    const withComp = existing.find(m => m.composition);
    if (withComp) mappingForm.value.composition = withComp.composition;
  }

  isMappingModalOpen.value = true;
}

async function handleSaveMapping() {
  const ingName = String(mappingForm.value.ingredient_name || '').trim();
  if (!ingName || isSavingMapping.value) return;

  mappingModalError.value = '';
  const categories = [];
  selectedAllergens.value.forEach(a => {
    categories.push({ name: a, type: 'allergen' });
  });
  selectedRestrictions.value.forEach(r => {
    categories.push({ name: r, type: 'dietary_restriction' });
  });

  if (categories.length === 0) {
    mappingModalError.value = 'Please select at least one applicable allergen or dietary restriction, or explicitly confirm Verified Safe (No Recorded Restrictions) after reviewing the ingredient.';
    return;
  }

  isSavingMapping.value = true;
  try {
    await dataStore.saveIngredientMapping({
      ingredient_name: ingName,
      categories,
      composition: mappingForm.value.composition || null,
      sync_existing: true
    });
    isMappingModalOpen.value = false;
    formError.value = '';
    showToast(
      'Ingredient Mapping Saved Successfully',
      `${ingName} has been successfully mapped and verified.`,
      'success'
    );
  } catch (e) {
    mappingModalError.value = e.response?.data?.message || 'Unable to save the ingredient mapping. Please review the information and try again.';
    showToast(
      'Ingredient Mapping Failed',
      'Unable to save the ingredient mapping. Please review the information and try again.',
      'error'
    );
  } finally {
    isSavingMapping.value = false;
  }
}

async function handleVerifySafe() {
  const ingName = String(mappingForm.value.ingredient_name || '').trim();
  if (!ingName || isSavingMapping.value) return;

  mappingModalError.value = '';
  if (!confirmNoRestrictionsReview.value) {
    mappingModalError.value = 'Please check the review confirmation box before marking this ingredient as having no recorded restrictions.';
    return;
  }

  isSavingMapping.value = true;
  try {
    selectedAllergens.value = [];
    selectedRestrictions.value = [];
    await dataStore.saveIngredientMapping({
      ingredient_name: ingName,
      categories: [{ name: 'No Restrictions', type: 'none' }],
      composition: mappingForm.value.composition || 'Dietitian verified: No recorded restrictions',
      sync_existing: true
    });
    isMappingModalOpen.value = false;
    formError.value = '';
    showToast(
      'Ingredient Mapping Saved Successfully',
      `${ingName} has been successfully mapped and verified.`,
      'success'
    );
  } catch (e) {
    mappingModalError.value = e.response?.data?.message || 'Unable to save the ingredient mapping. Please review the information and try again.';
    showToast(
      'Ingredient Mapping Failed',
      'Unable to save the ingredient mapping. Please review the information and try again.',
      'error'
    );
  } finally {
    isSavingMapping.value = false;
  }
}

async function handleDeleteMapping(mappingId) {
  const targetMap = (dataStore.ingredientMappings || []).find(m => m.id === mappingId);
  const confirmed = await useDialog().confirm({
    title: 'Delete Ingredient Mapping?',
    message: `Are you sure you want to remove the "${targetMap?.category_name || 'selected'}" restriction mapping for "${mappingForm.value?.ingredient_name || 'this ingredient'}"?`,
    description: 'Removing this mapping may require re-verifying the ingredient before saving dishes that use it.',
    confirmText: 'Remove Mapping',
    cancelText: 'Cancel',
    variant: 'danger',
    showConfirmIcon: true
  });
  if (!confirmed) return;
  isDeletingMapping.value = true;
  mappingModalError.value = '';
  try {
    if (targetMap?.category_name) {
      const c = targetMap.category_name.toLowerCase();
      selectedAllergens.value = selectedAllergens.value.filter(a => a.toLowerCase() !== c);
      selectedRestrictions.value = selectedRestrictions.value.filter(r => r.toLowerCase() !== c);
    }
    await dataStore.deleteIngredientMapping(mappingId);
    showToast(
      'Ingredient Mapping Removed',
      'The selected mapping record has been removed. Re-verify the ingredient before saving dishes.',
      'info'
    );
  } catch (e) {
    mappingModalError.value = e.response?.data?.message || 'Unable to remove the ingredient mapping. Please try again.';
    showToast(
      'Ingredient Mapping Failed',
      'Unable to save the ingredient mapping. Please review the information and try again.',
      'error'
    );
  } finally {
    isDeletingMapping.value = false;
  }
}

async function handleDeleteCategory(preset) {
  if (!preset || !preset.deletable || !preset.id || deletingCategoryId.value) return;

  const normName = String(preset.name || '').trim().toLowerCase();
  const linkedCount = (dataStore.ingredientMappings || []).filter(
    m => Number(m.allergen_category_id) === Number(preset.id) || String(m.category_name || '').trim().toLowerCase() === normName
  ).length;

  const typeLabel = preset.type === 'dietary_restriction' ? 'Dietary Restriction' : 'Food Allergen';
  const confirmed = await useDialog().confirm({
    title: `Delete ${typeLabel}?`,
    message: `Are you sure you want to permanently remove "${preset.name}" from the ${typeLabel} options?`,
    description: linkedCount > 0
      ? `This will remove "${preset.name}" from the selection list and clean up ${linkedCount} linked ingredient mapping(s).`
      : `This will remove "${preset.name}" from the selection list across the system.`,
    confirmText: `Delete ${typeLabel}`,
    cancelText: 'Cancel',
    variant: 'danger',
    showConfirmIcon: true
  });
  if (!confirmed) return;

  deletingCategoryId.value = preset.id;
  mappingModalError.value = '';
  try {
    await dataStore.deleteAllergenCategory(preset.id);
    selectedAllergens.value = selectedAllergens.value.filter(a => a.toLowerCase() !== normName);
    selectedRestrictions.value = selectedRestrictions.value.filter(r => r.toLowerCase() !== normName);
    manualAllergens.value = manualAllergens.value.filter(a => a.toLowerCase() !== normName);

    showToast(
      `${typeLabel} Deleted`,
      `"${preset.name}" has been removed from the ${typeLabel.toLowerCase()} options.`,
      'info'
    );
  } catch (e) {
    mappingModalError.value = e.response?.data?.message || `Unable to delete "${preset.name}". Please try again.`;
    showToast(
      `Failed to Delete ${typeLabel}`,
      e.response?.data?.message || `Unable to delete "${preset.name}". Please try again.`,
      'error'
    );
  } finally {
    deletingCategoryId.value = null;
  }
}

async function approveMapping(sug) {
  if (!sug || isApprovingMapping.value) return;
  isApprovingMapping.value = true;
  try {
    const payload = {
      ingredient_name: sug.ingredient,
      category_name: sug.category
    };
    if (sug.mapping_id) {
      payload.mapping_id = sug.mapping_id;
    }
    await dataStore.approveIngredientMapping(payload);
    formError.value = '';
    showToast(
      'Ingredient Mapping Saved Successfully',
      `${sug.ingredient} has been successfully mapped and verified.`,
      'success'
    );
  } catch (e) {
    showToast(
      'Ingredient Mapping Failed',
      'Unable to save the ingredient mapping. Please review the information and try again.',
      'error'
    );
  } finally {
    isApprovingMapping.value = false;
  }
}

// ── Known Root Stems for Keyword & Synonym Recognition ─────────────────────
const allergenRoots = {
  'Crustacean': ['shrimp', 'crab', 'prawn', 'lobster', 'alamang', 'hipon', 'aligue', 'krill'],
  'Shellfish':  ['clam', 'mussel', 'oyster', 'squid', 'octopus', 'tahong', 'talaba', 'pusit'],
  'Peanut':     ['peanut', 'peanuts', 'mani', 'groundnut'],
  'Fish':       ['fish', 'tilapia', 'bangus', 'tuyo', 'salmon', 'tuna', 'patis', 'anchovy', 'sardine'],
  'Egg':        ['egg', 'eggs', 'itlog', 'mayo', 'mayonnaise'],
  'Milk':       ['milk', 'dairy', 'butter', 'cheese', 'gatas', 'whey', 'casein'],
  'Wheat':      ['wheat', 'flour', 'bread', 'pasta', 'noodle', 'noodles', 'trigo'],
  'Gluten':     ['gluten', 'wheat', 'oat', 'oats', 'oatmeal', 'barley', 'rye'],
  'Soy':        ['soy', 'soya', 'tofu', 'tokwa', 'toyo', 'miso'],
  'Tree Nuts':  ['cashew', 'almond', 'walnut', 'pecan', 'kasoy'],
  'Sesame':     ['sesame', 'tahini', 'linga'],
};

const restrictionRoots = {
  'Pork':       ['pork', 'baboy', 'lard', 'bacon', 'ham'],
  'Beef':       ['beef', 'baka', 'tallow'],
  'Poultry':    ['chicken', 'manok', 'turkey', 'duck'],
};

function extractVariants(name) {
  return extractIngredientNameVariants(name);
}

function getIngredientMappingSummary(name) {
  return evaluateIngredientMapping(name, inventoryItems.value, dataStore.ingredientMappings);
}

// ── Reactive Mandatory Recipe Mapping Summary & Save Button Guard ──────────
const recipeMappingSummary = computed(() =>
  evaluateRecipeMappingSummary(
    form.value?.ingredients || [],
    inventoryItems.value,
    dataStore.ingredientMappings
  )
);

const isDishFormReady = computed(() =>
  canSubmitDishForm(form.value, inventoryItems.value, dataStore.ingredientMappings)
);

const dishFormMissingReasons = computed(() => {
  const f = form.value;
  if (!f) return [];
  const reasons = [];
  if (!String(f.name || '').trim()) reasons.push('Dish Name');
  if (!f.mealType) reasons.push('Meal Type');
  if (!f.componentType) reasons.push('Component Type');
  if (f.cost === '' || f.cost === null || isNaN(Number(f.cost)) || Number(f.cost) < 0) {
    reasons.push('Valid Cost (₱)');
  }
  if (!Array.isArray(f.dietCategories) || f.dietCategories.length === 0) {
    reasons.push('At least 1 Diet Category');
  }

  const namedIngredients = (f.ingredients || []).filter(
    (ing) => ing && String(ing.name || '').trim() !== ''
  );
  if (namedIngredients.length === 0) {
    reasons.push('At least 1 Recipe Ingredient');
  } else {
    const zeroQtyNames = namedIngredients
      .filter((ing) => !(Number(ing.qty) > 0))
      .map((ing) => String(ing.name).trim());
    if (zeroQtyNames.length > 0) {
      reasons.push(`QTY > 0 for ${zeroQtyNames.join(', ')}`);
    }
    if (recipeMappingSummary.value.hasBlockingIngredients) {
      reasons.push(`Map & verify ${recipeMappingSummary.value.blockingNames.join(', ')}`);
    }
  }
  return reasons;
});

const isSaveButtonDisabled = computed(() =>
  isSavingDish.value || recipeMappingSummary.value.hasBlockingIngredients || !isDishFormReady.value
);

// ── Smart Multi-Layered Allergen & Restriction Detection ───────────────────
const allergenAnalysis = computed(() => {
  const detectedMap = {};
  const unverifiedList = [];
  const suggestedList = [];

  const invList = inventoryItems.value || [];
  const mappingsList = dataStore.ingredientMappings || [];

  (form.value?.ingredients || []).forEach(ing => {
    const rawName = (ing.name || '').trim();
    if (!rawName) return;

    const variants = extractIngredientNameVariants(rawName);
    const primary = variants[0];
    const evalResult = evaluateIngredientMapping(rawName, invList, mappingsList);

    if (!evalResult.isVerified && !unverifiedList.includes(rawName)) {
      unverifiedList.push(rawName);
    }

    // 1. Check persistent database mappings
    const foundMappings = mappingsList.filter(m => {
      const mName = normalizeIngredientName(m.ingredient_name);
      if (mName && variants.includes(mName)) return true;
      if (evalResult.matchedInventory?.id && m.ingredient_id && Number(m.ingredient_id) === Number(evalResult.matchedInventory.id)) {
        return true;
      }
      return false;
    });

    if (foundMappings.length > 0) {
      foundMappings.forEach(m => {
        if (m.status === 'confirmed') {
          const cName = m.category_name;
          if (!isCleanCategory(cName, m.category_type)) {
            if (!detectedMap[cName]) {
              detectedMap[cName] = {
                name: cName,
                type: m.category_type || 'allergen',
                sources: []
              };
            }
            if (!detectedMap[cName].sources.includes(rawName)) {
              detectedMap[cName].sources.push(rawName);
            }
          }
        } else if (m.status === 'suggested' || m.status === 'needs_review') {
          const exists = suggestedList.some(
            s => s.ingredient.toLowerCase() === rawName.toLowerCase() && s.category.toLowerCase() === (m.category_name || '').toLowerCase()
          );
          if (!exists) {
            suggestedList.push({
              mapping_id: m.id,
              ingredient: rawName,
              category: m.category_name,
              type: m.category_type || 'allergen',
              notes: m.notes
            });
          }
        }
      });
    }

    // 2. Check verified inventory database items
    const invItem = evalResult.matchedInventory;
    if (invItem && (invItem.isAllergenVerified || invItem.is_allergen_verified)) {
      if (Array.isArray(invItem.allergens) && invItem.allergens.length > 0) {
        invItem.allergens.forEach(allergen => {
          const aClean = String(allergen || '').trim();
          if (!aClean || isCleanCategory(aClean, '')) return;
          const isRestriction = ['pork', 'beef', 'poultry', 'non-halal', 'vegetarian', 'vegan'].includes(aClean.toLowerCase());
          if (!detectedMap[aClean]) {
            detectedMap[aClean] = {
              name: aClean,
              type: isRestriction ? 'dietary_restriction' : 'allergen',
              sources: []
            };
          }
          if (!detectedMap[aClean].sources.includes(invItem.name)) {
            detectedMap[aClean].sources.push(invItem.name);
          }
        });
      }
    }

    // 3. Smart Root Word suggestion hints for unmapped/unverified ingredients (never auto-confirms!)
    if (!evalResult.isVerified && primary) {
      let rootMatched = false;

      for (const [cat, stems] of Object.entries(allergenRoots)) {
        for (const stem of stems) {
          const reg = new RegExp('\\b' + stem + '\\b', 'i');
          if (reg.test(primary)) {
            rootMatched = true;
            const exists = suggestedList.some(
              s => s.ingredient.toLowerCase() === rawName.toLowerCase() && s.category.toLowerCase() === cat.toLowerCase()
            );
            if (!exists) {
              suggestedList.push({
                ingredient: rawName,
                category: cat,
                type: 'allergen',
                notes: `Keyword '${stem}' indicates possible ${cat}`
              });
            }
            break;
          }
        }
        if (rootMatched) break;
      }

      if (!rootMatched) {
        for (const [cat, stems] of Object.entries(restrictionRoots)) {
          for (const stem of stems) {
            const reg = new RegExp('\\b' + stem + '\\b', 'i');
            if (reg.test(primary)) {
              rootMatched = true;
              const exists = suggestedList.some(
                s => s.ingredient.toLowerCase() === rawName.toLowerCase() && s.category.toLowerCase() === cat.toLowerCase()
              );
              if (!exists) {
                suggestedList.push({
                  ingredient: rawName,
                  category: cat,
                  type: 'dietary_restriction',
                  notes: `Identified dietary restriction '${cat}'`
                });
              }
              break;
            }
          }
          if (rootMatched) break;
        }
      }
    }
  });

  return {
    detectedMap,
    detectedCategories: Object.values(detectedMap),
    detectedAllergenNames: Object.keys(detectedMap),
    unverifiedList,
    suggestedList,
    hasUnverified: unverifiedList.length > 0,
    hasSuggested: suggestedList.length > 0
  };
});

// Update form.allergens whenever ingredients, manual allergens, or detected mappings change
watch([() => form.value?.ingredients, manualAllergens, () => allergenAnalysis.value.detectedAllergenNames], () => {
  if (!form.value) return;
  const detectedNames = allergenAnalysis.value.detectedAllergenNames;
  const combined = [...manualAllergens.value];

  detectedNames.forEach(a => {
    const exists = combined.some(m => m.toLowerCase() === a.toLowerCase());
    if (!exists) {
      combined.push(a);
    }
  });

  form.value.allergens = combined;
}, { deep: true, immediate: true });

onMounted(async () => {
  await Promise.all([
    dataStore.fetchIngredients(),
    dataStore.fetchIngredientMappings(),
    dataStore.fetchAllergenCategories()
  ]);
});

const searchQuery = ref('');
const typeFilter = ref('');
const dietFilter = ref('');
const isModalOpen = ref(false);
const editingDish = ref(null);
const formSuccess = ref(false);
const formError = ref('');
const bomOpen = ref(true);

const emptyDishFieldErrors = () => ({
  name: '',
  mealType: '',
  componentType: '',
  cost: '',
  calories: '',
  protein: '',
  carbs: '',
  fat: '',
  sodium: '',
  dietCategories: '',
  ingredients: ''
});
const dishFieldErrors = ref(emptyDishFieldErrors());

function validateDishField(field) {
  let err = '';
  const f = form.value;
  if (!f) return '';
  switch (field) {
    case 'name':
      err = !String(f.name || '').trim() ? 'Dish Name is required.' : '';
      break;
    case 'mealType':
      err = !f.mealType ? 'Meal Type is required.' : '';
      break;
    case 'componentType':
      err = !f.componentType ? 'Component Type is required.' : '';
      break;
    case 'cost':
      err = validateNumericRange(f.cost, { label: 'Dish cost', min: DISH_COST_MIN, max: DISH_COST_MAX, required: true, unit: '₱' });
      break;
    case 'calories':
      err = validateNumericRange(f.calories, { label: 'Calories', min: DISH_CALORIES_MIN, max: DISH_CALORIES_MAX, integer: true, required: true, unit: 'kcal' });
      break;
    case 'protein':
      err = validateNumericRange(f.protein, { label: 'Protein', min: DISH_MACRO_MIN, max: DISH_MACRO_MAX, unit: 'g' });
      break;
    case 'carbs':
      err = validateNumericRange(f.carbs, { label: 'Carbs', min: DISH_MACRO_MIN, max: DISH_MACRO_MAX, unit: 'g' });
      break;
    case 'fat':
      err = validateNumericRange(f.fat, { label: 'Fat', min: DISH_MACRO_MIN, max: DISH_MACRO_MAX, unit: 'g' });
      break;
    case 'sodium':
      err = validateNumericRange(f.sodium, { label: 'Sodium', min: DISH_SODIUM_MIN, max: DISH_SODIUM_MAX, unit: 'mg' });
      break;
    default:
      break;
  }
  dishFieldErrors.value = { ...dishFieldErrors.value, [field]: err };
  return err;
}

// Import Template Modal state
const isImportModalOpen = ref(false);
const importSearch = ref('');
const selectedTemplate = ref(null);

const dietTypeOptions = [
  'Normal Diet (Regular Diet)',
  'Light Diet',
  'Clear Liquid Diet',
  'Full Liquid Diet',
  'Pureed Diet',
  'Soft Diet (Mechanical Soft Diet)',
  'Bland Diet',
  'DM (Diabetic Mellitus) Diet',
  'Renal Diet',
  'Low Salt/Low Fat',
  'Low Purine',
  'Carbohydrate-Controlled Diet',
  'High Protein Diet',
  'High Fiber Diet'
];

// ── Pre-built Standard Filipino Hospital Recipe Templates ──────────────────
const recipeTemplates = [
  {
    emoji: '🍗',
    name: 'Chicken Tinola',
    mealType: 'Lunch',
    dietCategories: ['Normal Diet (Regular Diet)', 'Soft Diet (Mechanical Soft Diet)', 'Bland Diet', 'Low Salt/Low Fat'],
    calories: 350, protein: 28, carbs: 18, fat: 8, sodium: 300, cost: 55,
    description: 'Ginger-based chicken soup with sayote and malunggay leaves',
    allergens: [],
    ingredients: [
      { name: 'Chicken', qty: 0.25, unit: 'kg' },
      { name: 'Sayote', qty: 0.10, unit: 'kg' },
      { name: 'Vegetables', qty: 0.05, unit: 'kg' },
      { name: 'Cooking Oil', qty: 0.01, unit: 'liters' },
      { name: 'Rice', qty: 0.15, unit: 'kg' }
    ]
  },
  {
    emoji: '🍚',
    name: 'Lugaw (Rice Gruel)',
    mealType: 'Breakfast',
    dietCategories: ['Normal Diet (Regular Diet)', 'Soft Diet (Mechanical Soft Diet)', 'Full Liquid Diet', 'Bland Diet'],
    calories: 180, protein: 4, carbs: 38, fat: 1, sodium: 80, cost: 25,
    description: 'Plain rice porridge, easily digestible for all diet types',
    allergens: [],
    ingredients: [
      { name: 'Rice', qty: 0.20, unit: 'kg' },
      { name: 'Chicken', qty: 0.05, unit: 'kg' }
    ]
  },
  {
    emoji: '🐟',
    name: 'Steamed Tilapia with Ginger',
    mealType: 'Lunch',
    dietCategories: ['Normal Diet (Regular Diet)', 'Soft Diet (Mechanical Soft Diet)', 'Low Salt/Low Fat', 'DM (Diabetic Mellitus) Diet'],
    calories: 220, protein: 30, carbs: 5, fat: 5, sodium: 120, cost: 65,
    description: 'Fresh tilapia steamed with ginger, spring onion and light soy',
    allergens: ['Fish'],
    ingredients: [
      { name: 'Vegetables', qty: 0.02, unit: 'kg' },
      { name: 'Cooking Oil', qty: 0.01, unit: 'liters' },
      { name: 'Rice', qty: 0.15, unit: 'kg' }
    ]
  },
  {
    emoji: '🥘',
    name: 'Adobong Manok',
    mealType: 'Lunch',
    dietCategories: ['Normal Diet (Regular Diet)', 'High Protein Diet'],
    calories: 420, protein: 35, carbs: 10, fat: 22, sodium: 580, cost: 60,
    description: 'Classic Filipino braised chicken in vinegar, soy sauce, and garlic',
    allergens: ['Soy'],
    ingredients: [
      { name: 'Chicken', qty: 0.25, unit: 'kg' },
      { name: 'Cooking Oil', qty: 0.02, unit: 'liters' },
      { name: 'Rice', qty: 0.15, unit: 'kg' }
    ]
  },
  {
    emoji: '🥬',
    name: 'Pinakbet (Mixed Vegetables)',
    mealType: 'Lunch',
    dietCategories: ['Normal Diet (Regular Diet)', 'High Fiber Diet', 'DM (Diabetic Mellitus) Diet'],
    calories: 180, protein: 8, carbs: 22, fat: 6, sodium: 410, cost: 55,
    description: 'Local vegetables sautéed with shrimp paste (bagoong)',
    allergens: ['Shellfish'],
    ingredients: [
      { name: 'Vegetables', qty: 0.30, unit: 'kg' },
      { name: 'Cooking Oil', qty: 0.02, unit: 'liters' },
      { name: 'Rice', qty: 0.15, unit: 'kg' }
    ]
  },
  {
    emoji: '🍫',
    name: 'Champorado with Tuyo',
    mealType: 'Breakfast',
    dietCategories: ['Normal Diet (Regular Diet)', 'Carbohydrate-Controlled Diet'],
    calories: 350, protein: 12, carbs: 65, fat: 8, sodium: 420, cost: 45,
    description: 'Sweet chocolate rice porridge paired with salted dried fish',
    allergens: ['Fish', 'Dairy', 'Gluten'],
    ingredients: [
      { name: 'Rice', qty: 0.15, unit: 'kg' },
      { name: 'Milk', qty: 0.10, unit: 'liters' },
      { name: 'Butter', qty: 0.01, unit: 'kg' }
    ]
  },
  {
    emoji: '🥚',
    name: 'Scrambled Eggs with Toast',
    mealType: 'Breakfast',
    dietCategories: ['Normal Diet (Regular Diet)', 'Soft Diet (Mechanical Soft Diet)', 'High Protein Diet'],
    calories: 280, protein: 16, carbs: 22, fat: 12, sodium: 340, cost: 40,
    description: 'Fluffy scrambled eggs served with lightly buttered toast',
    allergens: ['Eggs', 'Gluten', 'Dairy'],
    ingredients: [
      { name: 'Eggs', qty: 2, unit: 'pcs' },
      { name: 'Butter', qty: 0.01, unit: 'kg' },
      { name: 'Cooking Oil', qty: 0.01, unit: 'liters' }
    ]
  },
  {
    emoji: '🍲',
    name: 'Nilagang Baka',
    mealType: 'Dinner',
    dietCategories: ['Normal Diet (Regular Diet)', 'Soft Diet (Mechanical Soft Diet)', 'Low Purine'],
    calories: 380, protein: 28, carbs: 20, fat: 18, sodium: 350, cost: 80,
    description: 'Tender boiled beef with potatoes, cabbage, and pechay',
    allergens: [],
    ingredients: [
      { name: 'Potatoes', qty: 0.10, unit: 'kg' },
      { name: 'Vegetables', qty: 0.10, unit: 'kg' },
      { name: 'Rice', qty: 0.15, unit: 'kg' }
    ]
  },
  {
    emoji: '🍵',
    name: 'Sopas (Macaroni Soup)',
    mealType: 'Breakfast',
    dietCategories: ['Normal Diet (Regular Diet)', 'Soft Diet (Mechanical Soft Diet)', 'Full Liquid Diet'],
    calories: 280, protein: 10, carbs: 35, fat: 8, sodium: 380, cost: 40,
    description: 'Warm creamy macaroni soup with vegetables and chicken',
    allergens: ['Gluten', 'Dairy'],
    ingredients: [
      { name: 'Chicken', qty: 0.08, unit: 'kg' },
      { name: 'Milk', qty: 0.15, unit: 'liters' },
      { name: 'Vegetables', qty: 0.05, unit: 'kg' },
      { name: 'Butter', qty: 0.01, unit: 'kg' }
    ]
  },
  {
    emoji: '🐠',
    name: 'Steamed Lapu-Lapu with Ginger',
    mealType: 'Dinner',
    dietCategories: ['Normal Diet (Regular Diet)', 'Soft Diet (Mechanical Soft Diet)', 'Low Salt/Low Fat', 'DM (Diabetic Mellitus) Diet', 'Low Purine'],
    calories: 240, protein: 32, carbs: 5, fat: 6, sodium: 120, cost: 95,
    description: 'Fresh white fish steamed with ginger and light soy sauce',
    allergens: ['Fish'],
    ingredients: [
      { name: 'Vegetables', qty: 0.05, unit: 'kg' },
      { name: 'Cooking Oil', qty: 0.005, unit: 'liters' },
      { name: 'Rice', qty: 0.15, unit: 'kg' }
    ]
  }
];

const filteredTemplates = computed(() => {
  if (!importSearch.value.trim()) return recipeTemplates;
  const q = importSearch.value.toLowerCase();
  return recipeTemplates.filter(t =>
    t.name.toLowerCase().includes(q) ||
    t.mealType.toLowerCase().includes(q) ||
    t.dietCategories.some(d => d.toLowerCase().includes(q))
  );
});

function toggleDietCategory(diet) {
  const idx = form.value.dietCategories.indexOf(diet);
  if (idx === -1) {
    form.value.dietCategories.push(diet);
  } else {
    form.value.dietCategories.splice(idx, 1);
  }
}

// ── BOM Management Functions ───────────────────────────────────────────────
function addIngredient() {
  form.value.ingredients.push({ name: '', qty: '', unit: 'kg' });
}

function removeIngredient(idx) {
  form.value.ingredients.splice(idx, 1);
}

// ── Import Template Functions ──────────────────────────────────────────────
function openImportModal() {
  importSearch.value = '';
  selectedTemplate.value = null;
  isImportModalOpen.value = true;
}

function loadTemplate() {
  if (!selectedTemplate.value) return;
  const t = selectedTemplate.value;
  form.value.name = t.name;
  form.value.mealType = t.mealType;
  form.value.dietCategories = [...t.dietCategories];
  form.value.calories = t.calories;
  form.value.protein = t.protein;
  form.value.carbs = t.carbs;
  form.value.fat = t.fat;
  form.value.sodium = t.sodium;
  form.value.cost = t.cost;
  form.value.description = t.description;
  form.value.ingredients = t.ingredients.map(i => ({ ...i }));

  // Distinguish template manual allergens vs allergens detected from template ingredients
  const tDetected = [];
  form.value.ingredients.forEach(ing => {
    const invItem = inventoryItems.value.find(i => i.name.toLowerCase() === (ing.name || '').trim().toLowerCase());
    if (invItem && Array.isArray(invItem.allergens)) {
      invItem.allergens.forEach(a => tDetected.push(a.toLowerCase()));
    }
  });
  const tAllergens = Array.isArray(t.allergens) ? t.allergens : [];
  manualAllergens.value = tAllergens.filter(a => !tDetected.includes(a.toLowerCase()));

  bomOpen.value = true;
  isImportModalOpen.value = false;
}

// Auto-calculate nutrition based on ingredients mapping
watch(() => form.value.ingredients, (ingredients) => {
  // Only auto-populate when creating a new dish (not editing) to avoid overwriting dietitian adjustments
  if (editingDish.value) return;

  let totalCalories = 0;
  let totalProtein = 0;
  let totalCarbs = 0;
  let totalFat = 0;
  let totalSodium = 0;

  ingredients.forEach(ing => {
    if (!ing.name || !ing.qty) return;
    
    // Find the ingredient in the inventory
    const inventoryItem = inventoryItems.value.find(i => i.name.toLowerCase() === ing.name.toLowerCase());
    
    if (inventoryItem) {
      const multiplier = parseFloat(ing.qty);
      totalCalories += (inventoryItem.calories || 0) * multiplier;
      totalProtein += (inventoryItem.protein || 0) * multiplier;
      totalCarbs += (inventoryItem.carbs || 0) * multiplier;
      totalFat += (inventoryItem.fat || 0) * multiplier;
      totalSodium += (inventoryItem.sodium || 0) * multiplier;
    }
  });

  form.value.calories = Math.round(totalCalories);
  form.value.protein = Math.round(totalProtein * 10) / 10;
  form.value.carbs = Math.round(totalCarbs * 10) / 10;
  form.value.fat = Math.round(totalFat * 10) / 10;
  form.value.sodium = Math.round(totalSodium);
}, { deep: true });

const filteredDishes = computed(() => {
  let list = [...dishes.value];
  if (typeFilter.value) list = list.filter((d) => d.mealType === typeFilter.value);
  if (dietFilter.value) {
    const targetDiet = dietFilter.value.trim().toLowerCase();
    list = list.filter((d) =>
      Array.isArray(d.dietCategories) &&
      d.dietCategories.some((cat) => String(cat || '').trim().toLowerCase() === targetDiet)
    );
  }
  if (searchQuery.value) {
    const q = searchQuery.value.toLowerCase();
    list = list.filter((d) =>
      d.name.toLowerCase().includes(q) ||
      (d.description && d.description.toLowerCase().includes(q)) ||
      d.dietCategories.some((cat) => cat.toLowerCase().includes(q))
    );
  }
  return list.sort((a, b) => {
    const timeA = a.updatedAt ? new Date(a.updatedAt).getTime() : (a.createdAt ? new Date(a.createdAt).getTime() : 0);
    const timeB = b.updatedAt ? new Date(b.updatedAt).getTime() : (b.createdAt ? new Date(b.createdAt).getTime() : 0);
    return timeB - timeA;
  });
});

const currentPage = ref(1);
const perPage = ref(10);
const totalPages = computed(() => Math.max(1, Math.ceil(filteredDishes.value.length / perPage.value)));
const paginatedDishes = computed(() => {
  const start = (currentPage.value - 1) * perPage.value;
  return filteredDishes.value.slice(start, start + perPage.value);
});

function handlePerPageChange(nextSize) {
  perPage.value = nextSize;
  currentPage.value = 1;
}

watch([searchQuery, typeFilter, dietFilter], () => {
  currentPage.value = 1;
});

watch(totalPages, (nextTotal) => {
  if (currentPage.value > nextTotal) currentPage.value = nextTotal;
});

function countByType(type) {
  return dishes.value.filter((d) => d.mealType === type).length;
}

function getMealTypeIcon(type) {
  const map = {
    Breakfast: Sunrise,
    Lunch: Sun,
    Dinner: Moon
  };
  return map[type] || Utensils;
}

function getMealTypeIconColor(type) {
  const map = {
    Breakfast: 'text-amber-600',
    Lunch: 'text-orange-600',
    Dinner: 'text-indigo-600'
  };
  return map[type] || 'text-slate-600';
}

function getMealTypeBg(type) {
  const map = {
    Breakfast: 'bg-amber-50 border-amber-200/80',
    Lunch: 'bg-orange-50 border-orange-200/80',
    Dinner: 'bg-indigo-50 border-indigo-200/80'
  };
  return map[type] || 'bg-gray-50 border-gray-200';
}

function getMealTypeBadge(type) {
  const map = {
    Breakfast: 'bg-amber-50 text-amber-900 border-amber-200',
    Lunch: 'bg-orange-50 text-orange-900 border-orange-200',
    Dinner: 'bg-indigo-50 text-indigo-900 border-indigo-200'
  };
  return map[type] || 'bg-gray-100 text-gray-700 border-gray-200';
}

const expandedNutritionIds = ref({});
const expandedDietIds = ref({});

function toggleNutritionDetails(dishId) {
  expandedNutritionIds.value = {
    ...expandedNutritionIds.value,
    [dishId]: !expandedNutritionIds.value[dishId]
  };
}

function toggleDietDetails(dishId) {
  expandedDietIds.value = {
    ...expandedDietIds.value,
    [dishId]: !expandedDietIds.value[dishId]
  };
}

function getDietCategoryDotClass(category) {
  const cat = String(category || '').toLowerCase();
  if (cat.includes('regular') || cat.includes('normal')) return 'bg-emerald-500';
  if (cat.includes('soft')) return 'bg-teal-500';
  if (cat.includes('liquid')) return 'bg-cyan-500';
  if (cat.includes('bland')) return 'bg-slate-400';
  if (cat.includes('diabetic') || cat.includes('dm ')) return 'bg-rose-500';
  if (cat.includes('renal')) return 'bg-purple-500';
  if (cat.includes('low salt') || cat.includes('low fat') || cat.includes('cardiac')) return 'bg-amber-500';
  if (cat.includes('purine')) return 'bg-yellow-500';
  if (cat.includes('carb')) return 'bg-fuchsia-500';
  if (cat.includes('protein')) return 'bg-indigo-500';
  if (cat.includes('fiber')) return 'bg-lime-500';
  return 'bg-gray-400';
}

function getDietCategoryClass(category) {
  const cat = category.toLowerCase();
  if (cat.includes('regular') || cat.includes('normal')) {
    return 'px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200';
  }
  if (cat.includes('soft')) {
    return 'px-2 py-0.5 rounded-full text-[10px] font-semibold bg-teal-50 text-teal-700 border border-teal-200';
  }
  if (cat.includes('liquid')) {
    return 'px-2 py-0.5 rounded-full text-[10px] font-semibold bg-cyan-50 text-cyan-700 border border-cyan-200';
  }
  if (cat.includes('bland')) {
    return 'px-2 py-0.5 rounded-full text-[10px] font-semibold bg-slate-50 text-slate-700 border border-slate-200';
  }
  if (cat.includes('diabetic') || cat.includes('dm ')) {
    return 'px-2 py-0.5 rounded-full text-[10px] font-semibold bg-rose-50 text-rose-700 border border-rose-200';
  }
  if (cat.includes('renal')) {
    return 'px-2 py-0.5 rounded-full text-[10px] font-semibold bg-purple-50 text-purple-700 border border-purple-200';
  }
  if (cat.includes('low salt') || cat.includes('low fat') || cat.includes('cardiac')) {
    return 'px-2 py-0.5 rounded-full text-[10px] font-semibold bg-amber-50 text-amber-700 border border-amber-200';
  }
  if (cat.includes('purine')) {
    return 'px-2 py-0.5 rounded-full text-[10px] font-semibold bg-yellow-50 text-yellow-700 border border-yellow-200';
  }
  if (cat.includes('carb')) {
    return 'px-2 py-0.5 rounded-full text-[10px] font-semibold bg-fuchsia-50 text-fuchsia-700 border border-fuchsia-200';
  }
  if (cat.includes('protein')) {
    return 'px-2 py-0.5 rounded-full text-[10px] font-semibold bg-indigo-50 text-indigo-700 border border-indigo-200';
  }
  if (cat.includes('fiber')) {
    return 'px-2 py-0.5 rounded-full text-[10px] font-semibold bg-lime-50 text-lime-700 border border-lime-200';
  }
  return 'px-2 py-0.5 rounded-full text-[10px] font-semibold bg-gray-50 text-gray-700 border border-gray-200';
}

function openAddModal() {
  editingDish.value = null;
  form.value = defaultForm();
  manualAllergens.value = [];
  formSuccess.value = false;
  formError.value = '';
  dishFieldErrors.value = emptyDishFieldErrors();
  bomOpen.value = true;
  isModalOpen.value = true;
}

function openEditModal(dish) {
  editingDish.value = dish;
  const ings = dish.ingredients ? dish.ingredients.map(i => ({ ...i })) : [];

  // Determine which existing allergens are manual vs detected from verified ingredient mappings
  const detectedFromIngs = [];
  ings.forEach(ing => {
    const evalResult = evaluateIngredientMapping(ing.name, inventoryItems.value, dataStore.ingredientMappings);
    evalResult.categories.forEach(c => detectedFromIngs.push(c.toLowerCase()));
    const invItem = evalResult.matchedInventory;
    if (invItem && Array.isArray(invItem.allergens)) {
      invItem.allergens.forEach(a => detectedFromIngs.push(String(a).toLowerCase()));
    }
  });

  const dishAllergens = Array.isArray(dish.allergens) ? dish.allergens : [];
  manualAllergens.value = dishAllergens.filter(a => !detectedFromIngs.includes(String(a).toLowerCase()));

  form.value = {
    ...dish,
    componentType: dish.componentType || '',
    allergens: [...dishAllergens],
    dietCategories: [...dish.dietCategories],
    ingredients: ings
  };
  formSuccess.value = false;
  formError.value = '';
  dishFieldErrors.value = emptyDishFieldErrors();
  bomOpen.value = true;
  isModalOpen.value = true;
}

function closeModal() {
  if (isSavingDish.value) return;
  isModalOpen.value = false;
  formError.value = '';
  setTimeout(() => { editingDish.value = null; }, 200);
}

async function handleSubmit() {
  if (isSavingDish.value) return;
  formError.value = '';

  // 1. Strict frontend guard: block whenever any recipe ingredient is unmapped or unverified
  if (recipeMappingSummary.value.hasBlockingIngredients) {
    bomOpen.value = true;
    formError.value = 'Please map and verify all recipe ingredients before saving this dish.';
    showToast(
      'Ingredient Mapping Required',
      'Please map and verify all recipe ingredients before saving this dish.',
      'warning'
    );
    return;
  }

  const numericFields = ['name', 'mealType', 'componentType', 'cost', 'calories', 'protein', 'carbs', 'fat', 'sodium'];
  let firstErr = '';
  for (const field of numericFields) {
    const e = validateDishField(field);
    if (e && !firstErr) firstErr = e;
  }

  if (!form.value.dietCategories || form.value.dietCategories.length === 0) {
    const dietErr = 'Please select at least one Diet Category.';
    dishFieldErrors.value = { ...dishFieldErrors.value, dietCategories: dietErr };
    if (!firstErr) firstErr = dietErr;
  }

  const namedIngredients = (form.value.ingredients || []).filter(
    (ing) => ing && String(ing.name || '').trim() !== ''
  );
  const validIngredients = namedIngredients.filter(
    (ing) => Number(ing.qty) > 0 && Number(ing.qty) <= DISH_INGREDIENT_QTY_MAX
  );
  if (namedIngredients.length === 0 || validIngredients.length !== namedIngredients.length) {
    const ingErr = 'Each recipe ingredient must have a name and quantity between 0.01 and 10,000.';
    dishFieldErrors.value = { ...dishFieldErrors.value, ingredients: ingErr };
    if (!firstErr) firstErr = ingErr;
    bomOpen.value = true;
  }

  if (firstErr) {
    formError.value = firstErr;
    return;
  }

  const cleanPayload = {
    ...form.value,
    name: form.value.name.trim(),
    ingredients: validIngredients.map((ing) => ({
      ...ing,
      name: String(ing.name).trim(),
      qty: Number(ing.qty)
    }))
  };

  const isUpdate = Boolean(editingDish.value);
  const fallbackDishName = cleanPayload.name;

  isSavingDish.value = true;
  try {
    if (isUpdate) {
      const updatedRecord = await dataStore.updateDish(editingDish.value.id, cleanPayload);
      const savedDishName = updatedRecord?.name || fallbackDishName;
      isSavingDish.value = false;
      closeModal();
      showToast(
        'Dish Updated Successfully',
        `${savedDishName} has been successfully updated and saved.`,
        'success'
      );
    } else {
      const createdRecord = await dataStore.addDish({ id: `D${String(dishes.value.length + 1).padStart(3, '0')}`, ...cleanPayload });
      const savedDishName = createdRecord?.name || fallbackDishName;
      isSavingDish.value = false;
      closeModal();
      showToast(
        'Dish Added Successfully',
        `${savedDishName} has been successfully added and all recipe ingredient mappings have been verified.`,
        'success'
      );
    }
  } catch (e) {
    const errData = e.response?.data || {};
    if (errData.errors) {
      dishFieldErrors.value = {
        ...dishFieldErrors.value,
        ...mapLaravelErrors(errData.errors, {
          name: 'name',
          category: 'mealType',
          component_type: 'componentType',
          cost: 'cost',
          calories: 'calories',
          protein: 'protein',
          carbs: 'carbs',
          fat: 'fat',
          sodium: 'sodium',
          ingredients: 'ingredients'
        })
      };
    }
    const isMappingBlock =
      e.response?.status === 422 &&
      (errData.code === 'INGREDIENT_MAPPING_REQUIRED' ||
        (Array.isArray(errData.blocking_ingredients) && errData.blocking_ingredients.length > 0) ||
        (Array.isArray(errData.unmapped_ingredients) && errData.unmapped_ingredients.length > 0) ||
        (Array.isArray(errData.unverified_ingredients) && errData.unverified_ingredients.length > 0));

    if (isMappingBlock) {
      bomOpen.value = true;
      formError.value = 'Please map and verify all recipe ingredients before saving this dish.';
      showToast(
        'Ingredient Mapping Required',
        'Please map and verify all recipe ingredients before saving this dish.',
        'warning'
      );
      // Sync latest backend verification status without discarding form entries
      Promise.allSettled([
        dataStore.fetchIngredients(),
        dataStore.fetchIngredientMappings()
      ]);
    } else if (isUpdate) {
      formError.value = errData.message || 'Unable to update the dish. Please try again.';
      showToast(
        'Dish Update Failed',
        'Unable to update the dish. Please try again.',
        'error'
      );
    } else {
      const msg = errData.message || 'Failed to save dish. Please check all required fields and try again.';
      formError.value = msg;
      showToast(
        'Dish Creation Failed',
        msg,
        'error'
      );
    }
  } finally {
    isSavingDish.value = false;
  }
}

// ── Custom Delete Dish Confirmation Modal State & Handlers ─────────────────
const showDeleteConfirm = ref(false);
const dishToDelete = ref(null);
const isDeletingDish = ref(false);
const deleteDishError = ref('');
const deleteDishErrorVariant = ref('error');

function openDeleteConfirm(dish) {
  if (isDeletingDish.value || !dish) return;
  dishToDelete.value = dish;
  deleteDishError.value = '';
  deleteDishErrorVariant.value = 'error';
  showDeleteConfirm.value = true;
}

function closeDeleteConfirm() {
  if (isDeletingDish.value) return;
  showDeleteConfirm.value = false;
  dishToDelete.value = null;
  deleteDishError.value = '';
  deleteDishErrorVariant.value = 'error';
}

async function handleConfirmDeleteDish() {
  if (isDeletingDish.value || !dishToDelete.value) return;

  const targetDish = dishToDelete.value;
  isDeletingDish.value = true;
  deleteDishError.value = '';
  deleteDishErrorVariant.value = 'error';

  try {
    const result = await dataStore.deleteDish(targetDish.id);
    const deletedDishName = result?.deleted_dish?.name || targetDish.name || 'Dish';

    showDeleteConfirm.value = false;
    dishToDelete.value = null;
    deleteDishError.value = '';

    showToast(
      'Dish Deleted Successfully',
      `${deletedDishName} has been successfully removed from the Dish Menu.`,
      'success'
    );
  } catch (e) {
    const status = e.response?.status;
    const errData = e.response?.data || {};
    const errMessage = errData.message || '';
    const errDetail = errData.detail || '';

    const isDependencyRestricted =
      status === 422 &&
      (errData.code === 'DISH_HAS_DEPENDENCIES' ||
        (Array.isArray(errData.dependencies) && errData.dependencies.length > 0) ||
        errMessage.toLowerCase().includes('associated with existing') ||
        errMessage.toLowerCase().includes('referenced in'));

    if (isDependencyRestricted) {
      deleteDishErrorVariant.value = 'warning';
      deleteDishError.value = errDetail
        ? `This dish is currently associated with existing meal records and cannot be deleted. ${errDetail}`
        : (errMessage || 'This dish is currently associated with existing meal records and cannot be deleted.');

      showToast(
        'Dish Cannot Be Deleted',
        errDetail
          ? `This dish is currently associated with existing meal records and cannot be deleted. ${errDetail}`
          : 'This dish is currently associated with existing meal records and cannot be deleted.',
        'warning'
      );
    } else {
      deleteDishErrorVariant.value = 'error';
      deleteDishError.value = errMessage || 'Unable to delete the dish. Please try again.';

      showToast(
        'Dish Deletion Failed',
        'Unable to delete the dish. Please try again.',
        'error'
      );
    }
  } finally {
    isDeletingDish.value = false;
  }
}

function toTitleCase(str) {
  if (!str) return '';
  return str.split(' ').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');
}
</script>

<style scoped>
.fade-enter-active, .fade-leave-active { transition: opacity 0.2s ease; }
.fade-enter-from, .fade-leave-to { opacity: 0; }
</style>
