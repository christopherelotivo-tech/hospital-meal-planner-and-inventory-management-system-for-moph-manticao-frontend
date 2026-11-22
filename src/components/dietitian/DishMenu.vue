<template>
  <div class="space-y-6">
    <!-- Header -->
    <div class="flex items-center justify-between">
      <div class="flex items-center space-x-4">
        <div class="w-12 h-12 bg-orange-500 rounded-xl flex items-center justify-center text-white shadow-sm shrink-0">
          <ChefHat :size="24" />
        </div>
        <div>
          <h1 class="text-2xl font-bold text-gray-800 tracking-tight">Dish Menu</h1>
          <p class="text-sm text-gray-500">Manage hospital meal options and nutritional information</p>
        </div>
      </div>
      <button
        @click="openAddModal"
        class="inline-flex items-center space-x-2 px-4 py-2.5 bg-orange-500 hover:bg-orange-600 text-white rounded-xl font-semibold text-sm shadow-sm transition-colors"
      >
        <Plus :size="18" />
        <span>Add Dish</span>
      </button>
    </div>

    <!-- Stats Cards -->
    <div class="grid grid-cols-2 md:grid-cols-4 gap-4">
      <div class="bg-white rounded-xl p-4 border border-gray-200 shadow-sm">
        <div class="flex items-center space-x-2 mb-1">
          <Utensils :size="14" class="text-orange-500" />
          <span class="text-xs font-semibold text-orange-500 uppercase tracking-wide">Total Dishes</span>
        </div>
        <p class="text-3xl font-bold text-gray-900">{{ dishes.length }}</p>
      </div>
      <div class="bg-[#f0fdf4] rounded-xl p-4 border border-[#dcfce7] shadow-sm">
        <div class="flex items-center space-x-2 mb-1">
          <Sun :size="14" class="text-green-600" />
          <span class="text-xs font-semibold text-green-600 uppercase tracking-wide">Breakfast</span>
        </div>
        <p class="text-3xl font-bold text-green-700">{{ countByType('Breakfast') }}</p>
      </div>
      <div class="bg-[#fffbeb] rounded-xl p-4 border border-[#fef3c7] shadow-sm">
        <div class="flex items-center space-x-2 mb-1">
          <Coffee :size="14" class="text-yellow-600" />
          <span class="text-xs font-semibold text-yellow-600 uppercase tracking-wide">Lunch</span>
        </div>
        <p class="text-3xl font-bold text-yellow-700">{{ countByType('Lunch') }}</p>
      </div>
      <div class="bg-[#eff6ff] rounded-xl p-4 border border-[#dbeafe] shadow-sm">
        <div class="flex items-center space-x-2 mb-1">
          <Moon :size="14" class="text-blue-600" />
          <span class="text-xs font-semibold text-blue-600 uppercase tracking-wide">Dinner</span>
        </div>
        <p class="text-3xl font-bold text-blue-700">{{ countByType('Dinner') }}</p>
      </div>
    </div>

    <!-- Filter & Search Bar -->
    <div class="bg-white rounded-2xl border border-gray-200 shadow-sm p-4 flex flex-col md:flex-row gap-3">
      <div class="relative flex-1">
        <div class="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
          <Search :size="15" class="text-gray-400" />
        </div>
        <input v-model="searchQuery" @input="searchQuery = toTitleCase($event.target.value)" type="text"
          placeholder="Search dishes..."
          class="w-full pl-9 pr-4 py-2 border border-gray-200 rounded-xl focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100 outline-none text-sm transition-all"
        />
      </div>
      <div class="flex items-center gap-3">
        <select v-model="dietFilter" class="px-3 py-2 border border-gray-200 rounded-xl focus:border-emerald-600 outline-none text-sm bg-white">
          <option value="">All Diets</option>
          <option v-for="diet in dietTypeOptions" :key="diet" :value="diet">{{ diet }}</option>
        </select>
      </div>
    </div>

    <!-- Tabbed Meal Slots Organizer -->
    <div class="flex border-b border-gray-200 bg-white rounded-t-2xl shadow-sm">
      <button
        @click="typeFilter = ''"
        :class="['flex-1 py-4 text-center font-semibold text-sm transition-all border-b-2 outline-none flex items-center justify-center gap-2',
          typeFilter === '' ? 'border-emerald-600 text-emerald-700 bg-emerald-50/20' : 'border-transparent text-slate-500 hover:text-slate-700 hover:bg-slate-50']"
      >
        <Utensils :size="15" />
        <span>All Dishes ({{ dishes.length }})</span>
      </button>
      <button
        @click="typeFilter = 'Breakfast'"
        :class="['flex-1 py-4 text-center font-semibold text-sm transition-all border-b-2 outline-none flex items-center justify-center gap-2',
          typeFilter === 'Breakfast' ? 'border-amber-600 text-amber-700 bg-amber-50/30' : 'border-transparent text-slate-500 hover:text-slate-700 hover:bg-slate-50']"
      >
        <Sunrise :size="16" class="text-amber-500" />
        <span>Breakfast ({{ countByType('Breakfast') }})</span>
      </button>
      <button
        @click="typeFilter = 'Lunch'"
        :class="['flex-1 py-4 text-center font-semibold text-sm transition-all border-b-2 outline-none flex items-center justify-center gap-2',
          typeFilter === 'Lunch' ? 'border-orange-600 text-orange-700 bg-orange-50/30' : 'border-transparent text-slate-500 hover:text-slate-700 hover:bg-slate-50']"
      >
        <Sun :size="16" class="text-orange-500" />
        <span>Lunch ({{ countByType('Lunch') }})</span>
      </button>
      <button
        @click="typeFilter = 'Dinner'"
        :class="['flex-1 py-4 text-center font-semibold text-sm transition-all border-b-2 outline-none flex items-center justify-center gap-2',
          typeFilter === 'Dinner' ? 'border-indigo-600 text-indigo-700 bg-indigo-50/30' : 'border-transparent text-slate-500 hover:text-slate-700 hover:bg-slate-50']"
      >
        <Moon :size="16" class="text-indigo-500" />
        <span>Dinner ({{ countByType('Dinner') }})</span>
      </button>
    </div>

    <!-- Dish Table -->
    <div class="bg-white rounded-b-2xl border border-t-0 border-gray-200 shadow-sm overflow-hidden">
      <div class="overflow-x-auto">
        <table class="w-full text-left border-collapse">
          <thead>
            <tr class="bg-gray-50/95 border-b border-gray-100 text-xs font-bold text-gray-700 uppercase tracking-wide">
              <th class="px-4 py-3">Dish Name</th>
              <th class="px-4 py-3">Meal Type</th>
              <th class="px-4 py-3">Component Type</th>
              <th class="px-4 py-3">Diet Category</th>
              <th class="px-4 py-3">Nutrition</th>
              <th class="px-4 py-3">Cost</th>
              <th class="px-4 py-3">Ingredients</th>
              <th class="px-4 py-3">Allergens</th>
              <th class="px-4 py-3 text-center sticky right-0 z-20 bg-gray-50 border-l border-gray-200/80 shadow-[-6px_0_10px_-3px_rgba(0,0,0,0.06)] min-w-[130px]">Actions</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-gray-100">
            <tr v-for="dish in filteredDishes" :key="dish.id" class="hover:bg-gray-50/60 transition-colors group">
              <td class="px-4 py-3">
                <div>
                  <button
                    type="button"
                    @click="openEditModal(dish)"
                    class="font-bold text-gray-900 text-sm hover:text-blue-600 transition-colors cursor-pointer text-left flex items-center space-x-1.5 group/name"
                    title="Click to edit dish"
                  >
                    <span>{{ dish.name }}</span>
                    <Pencil :size="12" class="text-gray-400 group-hover/name:text-blue-600 transition-colors shrink-0 opacity-60 group-hover/name:opacity-100" />
                  </button>
                  <p class="text-xs text-gray-400 mt-0.5 max-w-[220px] truncate">{{ dish.description }}</p>
                </div>
              </td>
              <td class="px-4 py-3">
                <span class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border shadow-2xs" :class="getMealTypeBadge(dish.mealType)">
                  <component :is="getMealTypeIcon(dish.mealType)" :size="13" />
                  <span>{{ dish.mealType }}</span>
                </span>
              </td>
              <td class="px-4 py-3">
                <span class="px-2.5 py-1 rounded-full text-[10px] font-semibold bg-indigo-50 text-indigo-700 border border-indigo-200 uppercase tracking-wider">
                  {{ dish.componentType || 'Unknown' }}
                </span>
              </td>
              <td class="px-4 py-3">
                <div class="flex flex-wrap gap-1">
                  <span
                    v-for="d in dish.dietCategories"
                    :key="d"
                    :class="getDietCategoryClass(d)"
                  >{{ d }}</span>
                </div>
              </td>
              <td class="px-4 py-3 whitespace-nowrap">
                <div class="font-semibold text-gray-800 text-sm">{{ dish.calories }} kcal</div>
                <div class="mt-1 flex items-center space-x-1.5 text-[10px] text-gray-400">
                  <span>P: <strong class="text-gray-600 font-bold">{{ dish.protein }}g</strong></span>
                  <span>•</span>
                  <span>C: <strong class="text-gray-600 font-bold">{{ dish.carbs }}g</strong></span>
                  <span>•</span>
                  <span>F: <strong class="text-gray-600 font-bold">{{ dish.fat }}g</strong></span>
                </div>
                <div class="text-[10px] text-gray-400 mt-0.5">Sodium: <strong class="text-gray-600 font-bold">{{ dish.sodium }}mg</strong></div>
              </td>
              <td class="px-4 py-3">
                <span class="text-sm font-bold text-green-700">₱{{ dish.cost.toFixed(2) }}</span>
              </td>
              <td class="px-4 py-3">
                <div v-if="dish.ingredients && dish.ingredients.length > 0" class="space-y-0.5">
                  <div v-for="ing in dish.ingredients.slice(0, 3)" :key="ing.name" class="text-[10px] text-gray-600 flex items-center space-x-1">
                    <span class="w-1 h-1 rounded-full bg-orange-400 shrink-0"></span>
                    <span>{{ ing.name }} <strong>{{ ing.qty }}{{ ing.unit }}</strong></span>
                  </div>
                  <span v-if="dish.ingredients.length > 3" class="text-[10px] text-orange-500 font-medium">+{{ dish.ingredients.length - 3 }} more</span>
                </div>
                <span v-else class="text-xs text-gray-400 italic">Not mapped</span>
              </td>
              <td class="px-4 py-3">
                <div class="flex flex-wrap gap-1">
                  <span v-if="dish.allergens.length === 0" class="text-xs text-gray-400 italic">None</span>
                  <span
                    v-for="a in dish.allergens"
                    :key="a"
                    class="px-2 py-0.5 bg-red-50 text-red-700 border border-red-200 rounded-full text-[10px] font-semibold"
                  >{{ a }}</span>
                </div>
              </td>
              <!-- Pinned & Always-Visible Actions Column with prominent Edit button -->
              <td class="px-4 py-3 sticky right-0 z-10 bg-white group-hover:bg-gray-50 border-l border-gray-100 shadow-[-6px_0_10px_-3px_rgba(0,0,0,0.06)] min-w-[130px]">
                <div class="flex items-center justify-center space-x-2">
                  <button
                    type="button"
                    @click="openEditModal(dish)"
                    class="inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-lg bg-blue-50 hover:bg-blue-100 text-blue-700 border border-blue-200 font-bold text-xs transition-all shadow-2xs active:scale-95 cursor-pointer"
                    title="Edit Dish Information & Recipe"
                  >
                    <Pencil :size="13" />
                    <span>Edit</span>
                  </button>
                  <button
                    type="button"
                    @click="deleteDish(dish.id)"
                    class="p-1.5 rounded-lg bg-red-50 hover:bg-red-100 text-red-500 border border-red-200 transition-colors cursor-pointer"
                    title="Delete Dish"
                  >
                    <Trash2 :size="13" />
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
                <input v-model="form.name" @input="form.name = toTitleCase($event.target.value)" type="text" required placeholder="e.g. Tinolang Manok with Rice" class="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:border-orange-500 focus:ring-2 focus:ring-orange-100 outline-none text-sm transition-all" />
              </div>

              <!-- Meal Type -->
              <div>
                <label class="block text-sm font-semibold text-gray-700 mb-2">Meal Type <span class="text-red-500">*</span></label>
                <select v-model="form.mealType" class="w-full px-3 py-2.5 border border-gray-200 rounded-xl focus:border-orange-500 outline-none text-sm bg-white">
                  <option value="">Select type</option>
                  <option>Breakfast</option>
                  <option>Lunch</option>
                  <option>Dinner</option>
                  <option>All Meals</option>
                </select>
              </div>

              <!-- Component Type -->
              <div>
                <label class="block text-sm font-semibold text-gray-700 mb-2">Component Type <span class="text-red-500">*</span></label>
                <select v-model="form.componentType" class="w-full px-3 py-2.5 border border-gray-200 rounded-xl focus:border-orange-500 outline-none text-sm bg-white">
                  <option value="">Select component</option>
                  <option value="Carbohydrate-Controlled Diet">Carbohydrate</option>
                  <option value="Protein/Viand">Protein/Viand</option>
                  <option value="Side/Fruit">Side/Fruit</option>
                </select>
              </div>

              <!-- Cost -->
              <div>
                <label class="block text-sm font-semibold text-gray-700 mb-2">Cost (₱) <span class="text-red-500">*</span></label>
                <input v-model.number="form.cost" type="number" min="0" step="0.01" placeholder="0.00" class="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:border-orange-500 outline-none text-sm" />
              </div>

              <!-- Diet Categories -->
              <div class="col-span-2">
                <label class="block text-sm font-semibold text-gray-700 mb-2">
                  Diet Categories <span class="text-xs text-gray-400 font-normal ml-1">(Select multiple)</span>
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
                    <input v-model.number="form.calories" type="number" min="0" placeholder="0" class="w-full px-3 py-1.5 border border-gray-200 rounded-lg focus:border-orange-500 outline-none text-xs" />
                  </div>
                  <div>
                    <label class="block text-xs font-semibold text-gray-600 mb-1">Protein (g)</label>
                    <input v-model.number="form.protein" type="number" min="0" placeholder="0" class="w-full px-3 py-1.5 border border-gray-200 rounded-lg focus:border-orange-500 outline-none text-xs" />
                  </div>
                  <div>
                    <label class="block text-xs font-semibold text-gray-600 mb-1">Carbs (g)</label>
                    <input v-model.number="form.carbs" type="number" min="0" placeholder="0" class="w-full px-3 py-1.5 border border-gray-200 rounded-lg focus:border-orange-500 outline-none text-xs" />
                  </div>
                  <div>
                    <label class="block text-xs font-semibold text-gray-600 mb-1">Fat (g)</label>
                    <input v-model.number="form.fat" type="number" min="0" placeholder="0" class="w-full px-3 py-1.5 border border-gray-200 rounded-lg focus:border-orange-500 outline-none text-xs" />
                  </div>
                  <div class="col-span-2 sm:col-span-1">
                    <label class="block text-xs font-semibold text-gray-600 mb-1">Sodium (mg)</label>
                    <input v-model.number="form.sodium" type="number" min="0" placeholder="0" class="w-full px-3 py-1.5 border border-gray-200 rounded-lg focus:border-orange-500 outline-none text-xs" />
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
                      <span class="text-sm font-bold text-gray-700">Recipe Ingredients</span>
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
                            min="0"
                            step="0.01"
                            placeholder="0.00"
                            class="w-full px-2 py-2 border border-gray-200 rounded-lg focus:border-orange-400 outline-none text-xs text-center bg-white"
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

                        <!-- Optional Dietary Restriction & Allergen Mapping for this Ingredient -->
                        <div v-if="ing.name && ing.name.trim()" class="flex items-center justify-between pt-1 border-t border-gray-200/50 text-[11px]">
                          <div class="flex items-center space-x-1.5">
                            <span class="text-gray-500 font-medium">Restrictions:</span>
                            <span
                              :class="getIngredientMappingSummary(ing.name).badgeClass"
                              class="px-2 py-0.5 rounded-md font-semibold border inline-flex items-center gap-1"
                            >
                              {{ getIngredientMappingSummary(ing.name).label }}
                            </span>
                          </div>
                          <button
                            type="button"
                            @click="openMappingModal(ing.name)"
                            class="text-orange-600 hover:text-orange-800 font-bold hover:underline cursor-pointer"
                          >
                            {{ getIngredientMappingSummary(ing.name).isMapped ? 'Edit Mapping' : '+ Map / Verify' }}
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

              <!-- Allergens & Dietary Restrictions -->
              <div class="col-span-2">
                <label class="block text-sm font-semibold text-gray-700 mb-2">Allergens & Dietary Restrictions</label>
                <select
                  v-model="allergenInput"
                  @change="allergenInput !== 'Others' && addAllergen()"
                  class="w-full px-4 py-2.5 border-2 border-gray-200 rounded-xl focus:border-orange-500 focus:ring-2 focus:ring-orange-100 outline-none transition-all text-sm bg-white"
                >
                  <option value="" disabled>Select an allergen or dietary restriction to add</option>
                  <optgroup label="Food Allergens">
                    <option value="Crustaceans">Crustaceans</option>
                    <option value="Dairy">Dairy / Milk</option>
                    <option value="Eggs">Eggs</option>
                    <option value="Fish">Fish</option>
                    <option value="Gluten">Gluten</option>
                    <option value="Peanuts">Peanuts</option>
                    <option value="Seafood">Seafood</option>
                    <option value="Shellfish">Shellfish</option>
                    <option value="Soy">Soy</option>
                    <option value="Tree Nuts">Tree Nuts</option>
                    <option value="Wheat">Wheat</option>
                  </optgroup>
                  <optgroup label="Dietary Restrictions">
                    <option value="Pork">Pork</option>
                    <option value="Beef">Beef</option>
                    <option value="Poultry">Poultry</option>
                    <option value="Non-Halal">Non-Halal</option>
                    <option value="Vegetarian">Vegetarian</option>
                    <option value="Vegan">Vegan</option>
                  </optgroup>
                  <option value="Others">Others (specify below)</option>
                </select>

                <!-- Custom allergy input shown when 'Others' is selected -->
                <div v-if="allergenInput === 'Others'" class="mt-2.5 flex gap-2">
                  <input
                    v-model="customAllergenInput"
                    @input="customAllergenInput = customAllergenInput.charAt(0).toUpperCase() + customAllergenInput.slice(1)"
                    type="text"
                    @keydown.enter.prevent="addCustomAllergen"
                    class="flex-1 px-4 py-2 border-2 border-orange-300 rounded-xl focus:border-orange-500 focus:ring-2 focus:ring-orange-100 outline-none transition-all text-sm"
                    placeholder="e.g. Mangoes, Durian, Chicken, Beef..."
                    autofocus
                  />
                  <button
                    type="button"
                    @click="addCustomAllergen"
                    class="px-5 py-2 bg-orange-500 hover:bg-orange-600 text-white text-sm font-bold rounded-xl transition-colors shadow-sm"
                  >
                    Add
                  </button>
                </div>

                <!-- Suggested Allergen / Restriction Mappings Banner -->
                <div v-if="allergenAnalysis.hasSuggested" class="p-3 mt-3 bg-blue-50 border border-blue-200 rounded-xl text-xs text-blue-900 space-y-2">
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
                        class="ml-1 px-2 py-0.5 bg-blue-600 hover:bg-blue-700 text-white rounded font-bold text-[11px] transition-colors shadow-2xs"
                        title="Approve and save mapping permanently"
                      >
                        ✓ Approve
                      </button>
                      <button
                        type="button"
                        @click="openMappingModal(sug.ingredient, sug.category, sug.type)"
                        class="px-1.5 py-0.5 text-gray-500 hover:text-gray-800 hover:bg-gray-100 rounded text-[11px]"
                        title="Edit or customize mapping"
                      >
                        ✎ Edit
                      </button>
                    </div>
                  </div>
                </div>

                <!-- Missing / Unverified Allergen Information Warning Banner -->
                <div v-if="allergenAnalysis.hasUnverified" class="flex flex-col p-3 mt-3 bg-amber-50 border border-amber-200 rounded-xl text-xs text-amber-900 space-y-2">
                  <div class="flex items-start space-x-2.5">
                    <AlertTriangle :size="16" class="text-amber-600 shrink-0 mt-0.5" />
                    <div class="flex-1">
                      <p class="font-semibold text-amber-900">Some ingredients have missing or unverified allergen information. Please review before saving.</p>
                      <p class="text-[11px] text-amber-700 mt-0.5">
                        Unverified: <span class="font-medium">{{ allergenAnalysis.unverifiedList.join(', ') }}</span>
                      </p>
                    </div>
                  </div>
                  <!-- Quick action buttons to map each unverified ingredient -->
                  <div class="flex flex-wrap items-center gap-2 pt-1 border-t border-amber-200/60 pl-6">
                    <span class="text-[11px] font-semibold text-amber-800">Add missing mapping:</span>
                    <button
                      v-for="unv in allergenAnalysis.unverifiedList"
                      :key="unv"
                      type="button"
                      @click="openMappingModal(unv)"
                      class="inline-flex items-center space-x-1 px-2.5 py-1 bg-amber-100 hover:bg-amber-200 border border-amber-300 text-amber-900 rounded-lg text-[11px] font-bold transition-colors cursor-pointer"
                    >
                      <span>+ Map "{{ unv }}"</span>
                    </button>
                  </div>
                </div>

                <!-- Selected & Detected Allergens Tags -->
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
                      title="Remove manual allergen"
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
                <p v-else class="text-xs text-gray-400 italic mt-2">No allergens selected for this dish.</p>
              </div>
            </div>

            <div v-if="formError" class="flex items-center space-x-2 px-3 py-2 bg-red-50 border border-red-200 rounded-lg text-sm text-red-800 font-medium">
              <AlertTriangle :size="14" class="shrink-0 text-red-600" /><span>{{ formError }}</span>
            </div>

            <div v-if="formSuccess" class="flex items-center space-x-2 px-3 py-2 bg-green-50 border border-green-200 rounded-lg text-sm text-green-800">
              <CheckCircle :size="14" /><span>Dish {{ editingDish ? 'updated' : 'added' }} successfully!</span>
            </div>

            <div class="flex justify-end space-x-3 pt-2 border-t border-gray-100">
              <button @click="closeModal" class="px-5 py-2 bg-gray-100 text-gray-700 rounded-lg font-semibold hover:bg-gray-200 text-sm">Cancel</button>
              <button @click="handleSubmit" class="px-5 py-2 bg-orange-500 hover:bg-orange-600 text-white rounded-lg font-bold flex items-center space-x-2 text-sm shadow-sm transition-colors">
                <Save :size="16" /><span>{{ editingDish ? 'Update' : 'Add' }} Dish</span>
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
      <div v-if="isMappingModalOpen" class="fixed inset-0 z-[70] flex items-center justify-center bg-black/60 backdrop-blur-xs p-4" @click="isMappingModalOpen = false">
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
            <div class="bg-gray-50 p-3.5 rounded-xl border border-gray-200 flex items-center justify-between">
              <div>
                <span class="text-[10px] text-gray-500 font-bold uppercase tracking-wider block">Ingredient Under Review</span>
                <p class="text-base font-extrabold text-gray-900 mt-0.5">{{ mappingForm.ingredient_name }}</p>
              </div>
              <div class="text-right">
                <span :class="getIngredientMappingSummary(mappingForm.ingredient_name).badgeClass" class="text-xs font-bold px-2.5 py-1 rounded-lg border shadow-2xs inline-block">
                  {{ getIngredientMappingSummary(mappingForm.ingredient_name).label }}
                </span>
              </div>
            </div>

            <!-- Quick Action: Verified Safe (No Restrictions) -->
            <div class="p-3 bg-emerald-50/70 border border-emerald-200 rounded-xl flex items-center justify-between gap-3">
              <div class="flex items-center space-x-2.5">
                <div class="w-7 h-7 rounded-lg bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0">
                  <Check :size="16" />
                </div>
                <div>
                  <p class="text-xs font-bold text-emerald-900">Verified Safe (No Dietary Restrictions / Allergens)</p>
                  <p class="text-[11px] text-emerald-700 mt-0.2">Mark this ingredient as clean and safe for all patient meal types.</p>
                </div>
              </div>
              <button
                type="button"
                @click="handleVerifySafe"
                :disabled="isSavingMapping"
                class="px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold shrink-0 transition-colors shadow-2xs cursor-pointer"
              >
                {{ isSavingMapping ? 'Saving...' : '✓ Mark Verified Safe' }}
              </button>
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
                <button
                  v-for="preset in availableAllergenPresets"
                  :key="preset.name"
                  type="button"
                  @click="toggleAllergen(preset.name)"
                  :class="selectedAllergens.some(a => a.toLowerCase() === preset.name.toLowerCase())
                    ? 'bg-rose-600 text-white border-rose-700 shadow-2xs font-bold'
                    : 'bg-white hover:bg-rose-50 text-gray-700 border-gray-200 hover:border-rose-300 font-medium'"
                  class="px-2.5 py-1 rounded-xl text-xs border transition-all cursor-pointer flex items-center space-x-1"
                >
                  <span v-if="selectedAllergens.some(a => a.toLowerCase() === preset.name.toLowerCase())" class="text-[10px]">✓</span>
                  <span>{{ preset.label }}</span>
                </button>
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
                <button
                  v-for="preset in availableRestrictionPresets"
                  :key="preset.name"
                  type="button"
                  @click="toggleRestriction(preset.name)"
                  :class="selectedRestrictions.some(r => r.toLowerCase() === preset.name.toLowerCase())
                    ? 'bg-purple-600 text-white border-purple-700 shadow-2xs font-bold'
                    : 'bg-white hover:bg-purple-50 text-gray-700 border-gray-200 hover:border-purple-300 font-medium'"
                  class="px-2.5 py-1 rounded-xl text-xs border transition-all cursor-pointer flex items-center space-x-1"
                >
                  <span v-if="selectedRestrictions.some(r => r.toLowerCase() === preset.name.toLowerCase())" class="text-[10px]">✓</span>
                  <span>{{ preset.label }}</span>
                </button>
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
          <div class="p-4 bg-gray-50 border-t border-gray-100 flex items-center justify-between shrink-0">
            <p class="text-[11px] text-gray-500">Changes persist for all dishes using this ingredient</p>
            <div class="flex space-x-2">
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
                :disabled="isSavingMapping"
                class="px-5 py-2 bg-orange-500 hover:bg-orange-600 text-white rounded-xl text-xs font-bold transition-all shadow-sm disabled:opacity-40 cursor-pointer flex items-center space-x-1.5"
              >
                <Save :size="14" v-if="!isSavingMapping" />
                <span>
                  {{ isSavingMapping ? 'Saving...' : ((selectedAllergens.length + selectedRestrictions.length) > 0 ? `Save ${selectedAllergens.length + selectedRestrictions.length} Restriction(s)` : 'Save / Confirm') }}
                </span>
              </button>
            </div>
          </div>

        </div>
      </div>
    </transition>

  </div>
</template>

<script setup>
import { ref, computed, watch, onMounted } from 'vue';
import { useDataStore } from '@/stores/dataStore';
import {
  ChefHat, Plus, Search, Utensils, Sun, Coffee, Moon, Sunrise,
  Pencil, Trash2, X, Save, CheckCircle, BookOpen, Receipt, Package, ChevronDown,
  AlertTriangle, Sparkles, Info, Check
} from 'lucide-vue-next';

const dataStore = useDataStore();
const dishes = computed(() => dataStore.dishes || []);
const inventoryItems = computed(() => dataStore.inventory || []);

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
const isApprovingMapping = ref(false);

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

const availableAllergenPresets = computed(() => {
  const dynamic = (dataStore.allergenCategories || [])
    .filter(cat => cat && (cat.type === 'allergen' || !cat.type || cat.type === 'food_allergen'))
    .map(cat => ({ name: cat.name, label: cat.name }));

  const combined = [...commonAllergenPresets];
  dynamic.forEach(dyn => {
    if (!combined.some(c => c.name.toLowerCase() === dyn.name.toLowerCase())) {
      combined.push(dyn);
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
  const dynamic = (dataStore.allergenCategories || [])
    .filter(cat => cat && (cat.type === 'dietary_restriction' || cat.type === 'restriction'))
    .map(cat => ({ name: cat.name, label: cat.name }));

  const combined = [...commonRestrictionPresets];
  dynamic.forEach(dyn => {
    if (!combined.some(c => c.name.toLowerCase() === dyn.name.toLowerCase())) {
      combined.push(dyn);
    }
  });
  return combined;
});

const activeIngredientMappings = computed(() => {
  const ingName = (mappingForm.value?.ingredient_name || '').toLowerCase().trim();
  if (!ingName) return [];
  const mappings = dataStore.ingredientMappings || [];
  return mappings.filter(m => (m.ingredient_name || '').toLowerCase().trim() === ingName);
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
    ingredient_name: ingName,
    composition: ''
  };
  selectedAllergens.value = [];
  selectedRestrictions.value = [];
  customAllergenModalInput.value = '';
  customRestrictionModalInput.value = '';

  const norm = (ingName || '').toLowerCase().trim();
  const variants = extractVariants(norm);

  // 1. Existing mappings in dataStore
  const existing = (dataStore.ingredientMappings || []).filter(m =>
    variants.includes((m.ingredient_name || '').toLowerCase().trim())
  );
  existing.forEach(m => {
    const cName = (m.category_name || '').trim();
    if (!cName || ['none', 'no restrictions', 'unrestricted', 'safe', 'clean'].includes(cName.toLowerCase())) return;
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
    const invVars = extractVariants(i.name);
    return variants.some(v => invVars.includes(v) || i.name.toLowerCase() === v);
  });
  if (inv) {
    mappingForm.value.composition = inv.product_composition || inv.productComposition || '';
    if (Array.isArray(inv.allergens)) {
      inv.allergens.forEach(al => {
        const aClean = String(al).trim();
        if (!aClean || ['none', 'no restrictions', 'unrestricted', 'safe', 'clean'].includes(aClean.toLowerCase())) return;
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
  if (!mappingForm.value.ingredient_name) return;

  const categories = [];
  selectedAllergens.value.forEach(a => {
    categories.push({ name: a, type: 'allergen' });
  });
  selectedRestrictions.value.forEach(r => {
    categories.push({ name: r, type: 'dietary_restriction' });
  });

  isSavingMapping.value = true;
  try {
    if (categories.length === 0) {
      // If none selected, mark safe
      await handleVerifySafe();
      return;
    }

    await dataStore.saveIngredientMapping({
      ingredient_name: mappingForm.value.ingredient_name,
      categories,
      composition: mappingForm.value.composition || null,
      sync_existing: true
    });
    isMappingModalOpen.value = false;
  } catch (e) {
    alert('Failed to save mappings: ' + (e.response?.data?.message || e.message));
  } finally {
    isSavingMapping.value = false;
  }
}

async function handleVerifySafe() {
  if (!mappingForm.value.ingredient_name) return;
  isSavingMapping.value = true;
  try {
    selectedAllergens.value = [];
    selectedRestrictions.value = [];
    await dataStore.saveIngredientMapping({
      ingredient_name: mappingForm.value.ingredient_name,
      categories: [{ name: 'No Restrictions', type: 'none' }],
      composition: mappingForm.value.composition || 'Dietitian verified: No restrictions',
      sync_existing: true
    });
    const inv = (inventoryItems.value || []).find(i => (i.name || '').toLowerCase().trim() === mappingForm.value.ingredient_name.toLowerCase().trim());
    if (inv?.id) {
      await dataStore.verifyIngredient(inv.id);
    }
    isMappingModalOpen.value = false;
  } catch (e) {
    alert('Failed to mark verified safe: ' + (e.response?.data?.message || e.message));
  } finally {
    isSavingMapping.value = false;
  }
}

async function handleDeleteMapping(mappingId) {
  if (!confirm('Are you sure you want to remove this restriction mapping?')) return;
  isDeletingMapping.value = true;
  try {
    const targetMap = (dataStore.ingredientMappings || []).find(m => m.id === mappingId);
    if (targetMap?.category_name) {
      const c = targetMap.category_name.toLowerCase();
      selectedAllergens.value = selectedAllergens.value.filter(a => a.toLowerCase() !== c);
      selectedRestrictions.value = selectedRestrictions.value.filter(r => r.toLowerCase() !== c);
    }
    await dataStore.deleteIngredientMapping(mappingId);
  } catch (e) {
    alert('Failed to delete mapping: ' + (e.response?.data?.message || e.message));
  } finally {
    isDeletingMapping.value = false;
  }
}

async function approveMapping(sug) {
  isApprovingMapping.value = true;
  try {
    await dataStore.approveIngredientMapping({
      ingredient_name: sug.ingredient,
      category_name: sug.category
    });
  } catch (e) {
    alert('Failed to approve mapping: ' + (e.response?.data?.message || e.message));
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
  const norm = (name || '').toLowerCase().trim();
  const variants = [norm];
  const m = norm.match(/^(.*?)\s*\((.*?)\)$/);
  if (m) {
    if (m[1].trim() && !variants.includes(m[1].trim())) variants.push(m[1].trim());
    if (m[2].trim() && !variants.includes(m[2].trim())) variants.push(m[2].trim());
  }
  return variants;
}

function getIngredientMappingSummary(name) {
  if (!name || !name.trim()) {
    return { label: 'Unspecified', badgeClass: 'bg-gray-100 text-gray-500 border-gray-200', isMapped: false };
  }
  const norm = name.toLowerCase().trim();
  const variants = extractVariants(norm);

  const inv = (inventoryItems.value || []).find(i => {
    if (!i?.name) return false;
    const invVars = extractVariants(i.name);
    return variants.some(v => invVars.includes(v) || i.name.toLowerCase() === v);
  });
  const isInvVerified = inv ? !!(inv.isAllergenVerified || inv.is_allergen_verified) : false;

  const mappings = (dataStore.ingredientMappings || []).filter(m =>
    variants.includes((m.ingredient_name || '').toLowerCase().trim())
  );

  const confirmedMappings = mappings.filter(m => m.status === 'confirmed');

  if (confirmedMappings.length > 0) {
    const nonClean = confirmedMappings.filter(m =>
      !['none', 'no restrictions', 'unrestricted', 'safe', 'clean'].includes((m.category_name || '').toLowerCase().trim()) &&
      m.category_type !== 'none'
    );
    if (nonClean.length > 0) {
      const cats = nonClean.map(m => m.category_name).join(', ');
      return {
        label: `Mapped: ${cats}`,
        badgeClass: 'bg-amber-100 text-amber-800 border-amber-200',
        isMapped: true
      };
    }
    return {
      label: '✓ Verified Safe (No Restrictions)',
      badgeClass: 'bg-emerald-100 text-emerald-800 border-emerald-200',
      isMapped: true
    };
  }

  if (isInvVerified) {
    if (Array.isArray(inv.allergens) && inv.allergens.length > 0) {
      const realAllergens = inv.allergens.filter(a => !['none', 'no restrictions', 'unrestricted', 'safe'].includes(a.toLowerCase()));
      if (realAllergens.length > 0) {
        return {
          label: `Allergens: ${realAllergens.join(', ')}`,
          badgeClass: 'bg-red-100 text-red-800 border-red-200',
          isMapped: true
        };
      }
    }
    return {
      label: '✓ Verified Safe',
      badgeClass: 'bg-emerald-100 text-emerald-800 border-emerald-200',
      isMapped: true
    };
  }

  return {
    label: 'None Recorded (Unrestricted)',
    badgeClass: 'bg-blue-50 text-blue-700 border-blue-200',
    isMapped: false
  };
}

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

    const variants = extractVariants(rawName);
    const primary = variants[0];
    let matchedInMapping = false;
    let matchedInInventory = false;
    let isInvVerified = false;

    // 1. Check persistent database mappings
    const foundMappings = mappingsList.filter(m =>
      variants.includes((m.ingredient_name || '').toLowerCase().trim())
    );

    if (foundMappings.length > 0) {
      foundMappings.forEach(m => {
        if (m.status === 'confirmed') {
          matchedInMapping = true;
          const cName = m.category_name;
          const isCleanCat = ['none', 'no restrictions', 'unrestricted', 'safe', 'clean'].includes(cName.toLowerCase().trim()) || m.category_type === 'none';
          if (!isCleanCat) {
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
        } else if (m.status === 'suggested') {
          const exists = suggestedList.some(s => s.ingredient === rawName && s.category === m.category_name);
          if (!exists) {
            suggestedList.push({
              ingredient: rawName,
              category: m.category_name,
              type: m.category_type || 'allergen',
              notes: m.notes
            });
          }
        }
      });
    }

    // 2. Check inventory database items
    const invItem = invList.find(i => {
      if (!i || !i.name) return false;
      const invVariants = extractVariants(i.name);
      return variants.some(v => invVariants.includes(v) || i.name.toLowerCase() === v);
    });

    if (invItem) {
      matchedInInventory = true;
      isInvVerified = !!(invItem.isAllergenVerified || invItem.is_allergen_verified);
      if (isInvVerified) {
        if (Array.isArray(invItem.allergens) && invItem.allergens.length > 0) {
          invItem.allergens.forEach(allergen => {
            const aClean = allergen.trim();
            if (!aClean || ['none', 'no restrictions', 'unrestricted', 'safe', 'clean'].includes(aClean.toLowerCase())) return;
            const isRestriction = ['pork', 'beef', 'poultry'].includes(aClean.toLowerCase());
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
        // If invItem is verified and allergens is empty, it is a confirmed clean item (e.g. Sitaw, Sayote, Rice)
      } else {
        // Not verified yet and no approved mapping
        if (!matchedInMapping) {
          if (!unverifiedList.includes(rawName)) {
            unverifiedList.push(rawName);
          }
        }
      }
    }

    // 3. Smart Root Word recognition (fallback if no confirmed mapping yet)
    if (!matchedInMapping && !isInvVerified) {
      let rootMatched = false;

      // Check allergen roots
      for (const [cat, stems] of Object.entries(allergenRoots)) {
        for (const stem of stems) {
          const reg = new RegExp('\\b' + stem + '\\b', 'i');
          if (reg.test(primary)) {
            rootMatched = true;
            const exists = suggestedList.some(s => s.ingredient === rawName && s.category === cat);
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

      // Check restriction roots
      if (!rootMatched) {
        for (const [cat, stems] of Object.entries(restrictionRoots)) {
          for (const stem of stems) {
            const reg = new RegExp('\\b' + stem + '\\b', 'i');
            if (reg.test(primary)) {
              rootMatched = true;
              const exists = suggestedList.some(s => s.ingredient === rawName && s.category === cat);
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

      // If neither mapping, inventory, nor root matched
      if (!rootMatched && !matchedInInventory) {
        if (!unverifiedList.includes(rawName)) {
          unverifiedList.push(rawName);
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
  form.value.ingredients.push({ name: '', qty: 0, unit: 'kg' });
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
  if (dietFilter.value) list = list.filter((d) => d.dietCategories.includes(dietFilter.value));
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
  bomOpen.value = true;
  isModalOpen.value = true;
}

function openEditModal(dish) {
  editingDish.value = dish;
  const ings = dish.ingredients ? dish.ingredients.map(i => ({ ...i })) : [];

  // Determine which existing allergens are manual vs detected from ingredients
  const detectedFromIngs = [];
  ings.forEach(ing => {
    const invItem = inventoryItems.value.find(i => i.name.toLowerCase() === (ing.name || '').trim().toLowerCase());
    if (invItem && Array.isArray(invItem.allergens)) {
      invItem.allergens.forEach(a => detectedFromIngs.push(a.toLowerCase()));
    }
  });

  const dishAllergens = Array.isArray(dish.allergens) ? dish.allergens : [];
  manualAllergens.value = dishAllergens.filter(a => !detectedFromIngs.includes(a.toLowerCase()));

  form.value = {
    ...dish,
    componentType: dish.componentType || '',
    allergens: [...dishAllergens],
    dietCategories: [...dish.dietCategories],
    ingredients: ings
  };
  formSuccess.value = false;
  formError.value = '';
  bomOpen.value = true;
  isModalOpen.value = true;
}

function closeModal() {
  isModalOpen.value = false;
  formError.value = '';
  setTimeout(() => { editingDish.value = null; }, 200);
}

async function handleSubmit() {
  formError.value = '';
  const missing = [];
  if (!form.value.name || !form.value.name.trim()) missing.push('Dish Name');
  if (!form.value.mealType) missing.push('Meal Type');
  if (!form.value.componentType) missing.push('Component Type');
  if (form.value.cost === '' || form.value.cost === null || isNaN(Number(form.value.cost)) || Number(form.value.cost) < 0) missing.push('Valid non-negative Cost');
  if (!form.value.dietCategories || form.value.dietCategories.length === 0) missing.push('at least one Diet Category');

  if (missing.length > 0) {
    formError.value = `Please fill in the required fields: ${missing.join(', ')}.`;
    return;
  }

  try {
    if (editingDish.value) {
      await dataStore.updateDish(editingDish.value.id, form.value);
    } else {
      await dataStore.addDish({ id: `D${String(dishes.value.length + 1).padStart(3, '0')}`, ...form.value });
    }
    formSuccess.value = true;
    setTimeout(() => { formSuccess.value = false; closeModal(); }, 1200);
  } catch (e) {
    formError.value = e.response?.data?.message || 'Failed to save dish. Please check all required fields and try again.';
  }
}

async function deleteDish(id) {
  const dish = dishes.value.find(d => d.id === id);
  const label = dish ? `"${dish.name}"` : 'this dish';
  if (!window.confirm(`Are you sure you want to delete ${label} from the Dish Menu?`)) return;
  try {
    await dataStore.deleteDish(id);
  } catch (e) {
    alert(e.response?.data?.message || 'Failed to delete dish.');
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
