<template>
  <div class="space-y-6 max-w-full overflow-hidden pb-8">
    <div class="bg-white rounded-2xl p-6 md:p-8 shadow-sm border border-gray-100 flex flex-col min-h-[calc(100vh-200px)]">

      <!-- Top Header -->
      <div class="flex flex-col md:flex-row md:items-center justify-between mb-6 gap-4 border-b border-gray-100 pb-5">
        <div>
          <div class="flex items-center space-x-2.5">
            <div class="w-9 h-9 rounded-xl bg-[#e6f4f1] text-[#00a67e] flex items-center justify-center">
              <DoorOpen :size="20" />
            </div>
            <h2 class="text-xl font-bold text-gray-800">Ward & Room Management</h2>
            <span class="px-2.5 py-0.5 rounded-full text-xs font-bold bg-[#e6f4f1] text-[#00a67e] border border-[#b0dfd3]">
              {{ summary.active_wards || 10 }} Active Wards
            </span>
          </div>
          <p class="text-xs text-gray-500 mt-1 pl-11">
            Monitor real-time hospital bed capacity, inpatient census, and configure ward allocations.
          </p>
        </div>

        <div class="flex items-center space-x-3 shrink-0">
          <button
            @click="refreshWards"
            :disabled="isLoading"
            class="px-4 py-2.5 rounded-xl border border-gray-200 bg-white hover:bg-gray-50 text-gray-600 text-xs font-bold transition-all shadow-xs flex items-center space-x-1.5"
            title="Refresh Census"
          >
            <RotateCw :size="15" :class="{ 'animate-spin': isLoading }" />
            <span>Refresh</span>
          </button>
          <button
            @click="openAddModal"
            class="bg-[#00a67e] hover:bg-[#008a61] text-white px-5 py-2.5 rounded-xl text-sm font-bold transition-colors shadow-sm flex items-center space-x-2"
          >
            <Plus :size="18" />
            <span>Add New Ward</span>
          </button>
        </div>
      </div>

      <!-- KPI Census Metric Cards -->
      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <!-- Card 1: Total Wards -->
        <div class="bg-gradient-to-br from-emerald-50/40 to-white rounded-xl p-4 border border-emerald-100/80 shadow-xs flex items-center justify-between">
          <div>
            <p class="text-[11px] font-bold text-emerald-800 uppercase tracking-wider">Total Wards</p>
            <h3 class="text-2xl font-bold text-gray-800 mt-0.5">{{ summary.total_wards || wards.length }}</h3>
            <p class="text-[11px] text-gray-500 mt-0.5">{{ summary.active_wards || 0 }} Active · {{ summary.inactive_wards || 0 }} Inactive</p>
          </div>
          <div class="w-11 h-11 rounded-xl bg-emerald-100/70 text-[#00a67e] flex items-center justify-center">
            <Building2 :size="22" />
          </div>
        </div>

        <!-- Card 2: Total Bed Capacity -->
        <div class="bg-gradient-to-br from-blue-50/40 to-white rounded-xl p-4 border border-blue-100/80 shadow-xs flex items-center justify-between">
          <div>
            <p class="text-[11px] font-bold text-blue-800 uppercase tracking-wider">Total Bed Capacity</p>
            <h3 class="text-2xl font-bold text-gray-800 mt-0.5">{{ summary.total_hospital_beds || 80 }} Beds</h3>
            <p class="text-[11px] text-gray-500 mt-0.5">8 beds standard per ward</p>
          </div>
          <div class="w-11 h-11 rounded-xl bg-blue-100/70 text-blue-600 flex items-center justify-center">
            <Bed :size="22" />
          </div>
        </div>

        <!-- Card 3: Occupied Beds (Active Census) -->
        <div class="bg-gradient-to-br from-amber-50/40 to-white rounded-xl p-4 border border-amber-100/80 shadow-xs flex items-center justify-between">
          <div>
            <p class="text-[11px] font-bold text-amber-800 uppercase tracking-wider">Occupied Beds</p>
            <h3 class="text-2xl font-bold text-amber-700 mt-0.5">{{ summary.total_occupied_beds || 0 }} Admitted</h3>
            <p class="text-[11px] text-gray-500 mt-0.5">{{ summary.overall_occupancy_rate || 0 }}% Occupancy Rate</p>
          </div>
          <div class="w-11 h-11 rounded-xl bg-amber-100/70 text-amber-600 flex items-center justify-center">
            <Users :size="22" />
          </div>
        </div>

        <!-- Card 4: Available Beds -->
        <div class="bg-gradient-to-br from-teal-50/40 to-white rounded-xl p-4 border border-teal-100/80 shadow-xs flex items-center justify-between">
          <div>
            <p class="text-[11px] font-bold text-teal-800 uppercase tracking-wider">Available Beds</p>
            <h3 class="text-2xl font-bold text-[#00a67e] mt-0.5">{{ summary.total_available_beds || 0 }} Vacant</h3>
            <p class="text-[11px] text-gray-500 mt-0.5">Ready for admission</p>
          </div>
          <div class="w-11 h-11 rounded-xl bg-teal-100/70 text-teal-600 flex items-center justify-center">
            <CheckCircle2 :size="22" />
          </div>
        </div>
      </div>

      <!-- Search & Filter Toolbar -->
      <div class="bg-gray-50/70 border border-gray-100 rounded-xl p-4 mb-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div class="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 flex-1 max-w-2xl">
          <!-- Search input -->
          <div class="relative flex-1">
            <div class="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <Search :size="16" class="text-gray-400" />
            </div>
            <input
              v-model="searchQuery"
              @input="searchQuery = $event.target.value.toUpperCase()"
              type="text"
              placeholder="Search ward by name or description..."
              class="w-full pl-9 pr-4 py-2 border border-gray-200 rounded-xl text-sm uppercase placeholder:normal-case focus:outline-none focus:border-[#00a67e] focus:ring-1 focus:ring-[#00a67e] transition-colors bg-white shadow-xs"
            />
            <button v-if="searchQuery" @click="searchQuery = ''" class="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
              <X :size="15" />
            </button>
          </div>

          <!-- Filter Dropdown -->
          <div class="relative min-w-[210px]">
            <div class="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <Filter :size="15" class="text-gray-400" />
            </div>
            <select
              v-model="filterStatus"
              class="w-full pl-9 pr-8 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-[#00a67e] focus:ring-1 focus:ring-[#00a67e] transition-colors bg-white text-gray-700 font-semibold cursor-pointer shadow-xs"
            >
              <option value="all">All Wards</option>
              <option value="available">With Available Beds</option>
              <option value="full">Fully Occupied (Full)</option>
              <option value="active">Active Only</option>
              <option value="inactive">Inactive Only</option>
            </select>
          </div>
        </div>

        <!-- Filter Count & Status -->
        <div class="flex items-center space-x-2 text-xs text-gray-500 self-end md:self-center shrink-0">
          <span>Showing <strong class="text-gray-800">{{ filteredWards.length }}</strong> of {{ wards.length }} wards</span>
          <span class="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-medium bg-[#e6f4f1] text-[#00a67e] border border-[#b0dfd3]">
            Standard Capacity: 8 Beds / Ward
          </span>
        </div>
      </div>

      <!-- Best Practice Compliance Banner -->
      <div class="bg-[#f0faf7] border border-[#c4e8de] rounded-xl p-3.5 mb-6 flex items-start space-x-3 text-xs text-gray-600">
        <div class="w-6 h-6 rounded-lg bg-[#d5f1e8] text-[#00a67e] flex items-center justify-center shrink-0 mt-0.5">
          <ShieldCheck :size="15" />
        </div>
        <div class="leading-relaxed">
          <span class="font-bold text-gray-800">Healthcare Audit Best Practice:</span>
          Use the <strong>Deactivate</strong> toggle to hide a ward from admission selection when closed or unused. This preserves all previous medical records, patient assignments, and DOH statistical reports. Permanent deletion is only allowed for empty, deactivated wards with no active admissions.
        </div>
      </div>

      <!-- Wards Grid -->
      <div v-if="filteredWards.length > 0" class="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
        <div
          v-for="ward in filteredWards"
          :key="ward.id"
          class="bg-white rounded-2xl border transition-all duration-200 shadow-xs hover:shadow-md flex flex-col justify-between overflow-hidden"
          :class="[
            ward.status === 'Inactive' ? 'border-gray-200 bg-gray-50/40 opacity-80' : (ward.is_full ? 'border-red-200 ring-1 ring-red-100' : 'border-gray-200/80')
          ]"
        >
          <!-- Card Header & Content -->
          <div class="p-5">
            <!-- Header Row -->
            <div class="flex items-start justify-between gap-3 mb-3">
              <div class="flex items-start space-x-3">
                <div
                  class="w-10 h-10 rounded-xl flex items-center justify-center shrink-0 font-bold"
                  :class="ward.status === 'Active' ? 'bg-[#e6f4f1] text-[#00a67e]' : 'bg-gray-100 text-gray-400'"
                >
                  <Building2 :size="20" />
                </div>
                <div>
                  <h3 class="font-bold text-base text-gray-800 leading-snug">{{ ward.name }}</h3>
                  <p class="text-xs text-gray-400 mt-0.5 line-clamp-1">{{ ward.description || 'Standard Inpatient Ward' }}</p>
                </div>
              </div>

              <!-- Status Badges -->
              <div class="flex flex-col items-end gap-1.5 shrink-0">
                <span
                  class="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-bold"
                  :class="ward.status === 'Active' ? 'bg-emerald-100 text-emerald-700' : 'bg-gray-200 text-gray-600'"
                >
                  <span class="w-1.5 h-1.5 rounded-full mr-1.5" :class="ward.status === 'Active' ? 'bg-emerald-500' : 'bg-gray-400'"></span>
                  {{ ward.status }}
                </span>

                <span
                  v-if="ward.status === 'Active'"
                  class="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider"
                  :class="isClinicName(ward.name) ? 'bg-blue-100 text-blue-700' : (ward.is_full ? 'bg-red-100 text-red-700' : (ward.occupied_beds > 0 ? 'bg-amber-100 text-amber-700' : 'bg-emerald-100 text-emerald-700'))"
                >
                  {{ isClinicName(ward.name) ? 'Consultation (No Beds)' : (ward.is_full ? 'Full (0 Vacant)' : `${ward.available_beds} Vacant`) }}
                </span>
              </div>
            </div>

            <!-- Clinic Consultation Facility (No Beds Required / Allowed) -->
            <div v-if="isClinicName(ward.name)" class="bg-blue-50/70 rounded-xl p-3.5 border border-blue-200/70 my-3.5">
              <div class="flex items-center space-x-2 text-xs font-bold text-blue-800">
                <Stethoscope :size="16" class="text-blue-600 shrink-0" />
                <span>Consultation & Check-up Facility</span>
              </div>
              <p class="text-[11px] text-blue-700/80 mt-1 leading-relaxed">
                Hospital bed assignment is neither required nor allowed for the Clinic. Designated for consultations, check-ups, and outpatient triage.
              </p>
            </div>

            <!-- Inpatient Census Statistics Box (Wards with Beds) -->
            <div v-else class="bg-gray-50/80 rounded-xl p-3 border border-gray-100 my-3.5">
              <div class="grid grid-cols-3 text-center divide-x divide-gray-200">
                <div>
                  <p class="text-[10px] uppercase font-bold text-gray-400">Total Beds</p>
                  <p class="text-base font-bold text-gray-800 mt-0.5">{{ ward.bed_capacity }}</p>
                </div>
                <div>
                  <p class="text-[10px] uppercase font-bold text-gray-400">Occupied</p>
                  <p class="text-base font-bold text-amber-600 mt-0.5">{{ ward.occupied_beds }}</p>
                </div>
                <div>
                  <p class="text-[10px] uppercase font-bold text-gray-400">Available</p>
                  <p class="text-base font-bold text-[#00a67e] mt-0.5">{{ ward.available_beds }}</p>
                </div>
              </div>

              <!-- Progress Bar -->
              <div class="mt-3">
                <div class="w-full bg-gray-200 h-2 rounded-full overflow-hidden">
                  <div
                    class="h-full rounded-full transition-all duration-500"
                    :class="ward.is_full ? 'bg-red-500' : (ward.occupancy_rate >= 75 ? 'bg-amber-500' : 'bg-[#00a67e]')"
                    :style="{ width: `${Math.min(100, ward.occupancy_rate)}%` }"
                  ></div>
                </div>
                <div class="flex justify-between items-center text-[10px] text-gray-400 mt-1 font-medium">
                  <span>{{ ward.occupancy_rate }}% Occupied</span>
                  <span>{{ ward.bed_capacity }} Beds Max</span>
                </div>
              </div>
            </div>

            <!-- Visual Bed Layout Matrix (Slots B1 to B8) -->
            <div v-if="!isClinicName(ward.name)" class="mt-3">
              <div class="flex items-center justify-between text-[11px] font-semibold text-gray-500 mb-2">
                <span>Bed Allocation Matrix</span>
                <span class="text-[10px] text-gray-400">{{ ward.bed_capacity }} Bed Slots</span>
              </div>
              <div class="grid grid-cols-4 sm:grid-cols-8 gap-1.5">
                <div
                  v-for="index in Math.min(ward.bed_capacity, 16)"
                  :key="index"
                  class="h-8 rounded-lg border flex flex-col items-center justify-center text-[10px] font-bold transition-all"
                  :class="[
                    index <= ward.occupied_beds
                      ? 'bg-amber-50 border-amber-300 text-amber-700 shadow-xs'
                      : 'bg-white border-dashed border-gray-300 text-gray-300 hover:border-emerald-300'
                  ]"
                  :title="index <= ward.occupied_beds ? `Bed ${index}: Occupied by Admitted Patient` : `Bed ${index}: Vacant / Ready`"
                >
                  <Bed :size="12" :class="index <= ward.occupied_beds ? 'text-amber-600' : 'text-gray-300'" />
                  <span class="text-[8px] leading-none mt-0.5 font-mono">B{{ index }}</span>
                </div>
              </div>
              <p v-if="ward.bed_capacity > 16" class="text-[10px] text-gray-400 text-right mt-1">
                +{{ ward.bed_capacity - 16 }} more bed slots
              </p>
            </div>

            <!-- Active Patients Row -->
            <div v-if="ward.active_patients && ward.active_patients.length > 0" class="mt-3.5 pt-3 border-t border-gray-100">
              <button
                @click="openPatientsModal(ward)"
                class="w-full py-1.5 px-3 rounded-lg bg-[#e6f4f1]/60 hover:bg-[#e6f4f1] text-[#007a5e] text-xs font-semibold flex items-center justify-between transition-colors"
              >
                <span class="flex items-center space-x-1.5">
                  <Users :size="14" />
                  <span>{{ ward.active_patients.length }} Admitted Patient{{ ward.active_patients.length > 1 ? 's' : '' }}</span>
                </span>
                <span class="text-[11px] font-bold">View Patients →</span>
              </button>
            </div>
            <div v-else class="mt-3.5 pt-3 border-t border-gray-100 text-center">
              <p class="text-[11px] text-gray-400 italic">No patients currently admitted</p>
            </div>
          </div>

          <!-- Card Actions Footer -->
          <div class="px-5 py-3 border-t border-gray-100 bg-gray-50/50 flex items-center justify-between gap-2">
            <!-- Activate / Deactivate Toggle -->
            <button
              @click="handleToggleStatus(ward)"
              :disabled="ward.status === 'Active' && hasActivePatients(ward)"
              class="px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors flex items-center space-x-1.5"
              :class="[
                ward.status === 'Active' && hasActivePatients(ward)
                  ? 'opacity-40 cursor-not-allowed bg-gray-100 text-gray-400 border border-gray-200 select-none shadow-none'
                  : (ward.status === 'Active' ? 'text-amber-700 hover:bg-amber-100 cursor-pointer' : 'text-emerald-700 hover:bg-emerald-100 cursor-pointer')
              ]"
              :title="getDeactivateTooltip(ward)"
            >
              <Lock v-if="ward.status === 'Active' && hasActivePatients(ward)" :size="12" class="text-gray-400 shrink-0" />
              <Power v-else :size="13" />
              <span>{{ ward.status === 'Active' ? 'Deactivate' : 'Activate' }}</span>
            </button>

            <div class="flex items-center space-x-1.5">
              <!-- Edit Ward Button -->
              <button
                @click="openEditModal(ward)"
                class="p-2 rounded-lg text-gray-600 hover:text-[#00a67e] hover:bg-white border border-transparent hover:border-gray-200 transition-all shadow-xs cursor-pointer"
                title="Edit Ward Details & Bed Capacity"
              >
                <Edit2 :size="15" />
              </button>

              <!-- Delete Ward Button (Only allowed once deactivated and has no active patients) -->
              <button
                @click="handleDeleteWard(ward)"
                :disabled="!canDeleteWard(ward)"
                class="p-2 rounded-lg transition-colors"
                :class="[
                  !canDeleteWard(ward)
                    ? 'opacity-30 cursor-not-allowed text-gray-300 hover:text-gray-300 hover:bg-transparent select-none'
                    : 'text-gray-400 hover:text-red-600 hover:bg-red-50 cursor-pointer shadow-2xs'
                ]"
                :title="getDeleteTooltip(ward)"
              >
                <Trash2 :size="15" />
              </button>
            </div>
          </div>
        </div>
      </div>

      <!-- Empty State -->
      <div v-else class="text-center py-16">
        <div class="w-16 h-16 rounded-full bg-gray-100 text-gray-400 flex items-center justify-center mx-auto mb-4">
          <DoorClosed :size="28" />
        </div>
        <h3 class="text-base font-bold text-gray-800">No Wards Found</h3>
        <p class="text-xs text-gray-500 max-w-sm mx-auto mt-1">
          {{ searchQuery || filterStatus !== 'all' ? 'Walang tumutugmang ward sa iyong filter o search query.' : 'Walang naka-register na wards sa kasalukuyan.' }}
        </p>
        <div class="mt-4 flex justify-center gap-2">
          <button
            v-if="searchQuery || filterStatus !== 'all'"
            @click="resetFilters"
            class="px-4 py-2 text-xs font-semibold text-gray-600 bg-gray-100 hover:bg-gray-200 rounded-xl transition-colors"
          >
            Reset Filters
          </button>
          <button
            @click="openAddModal"
            class="px-4 py-2 text-xs font-bold text-white bg-[#00a67e] hover:bg-[#008a61] rounded-xl transition-colors shadow-sm"
          >
            + Add New Ward
          </button>
        </div>
      </div>

    </div>

    <!-- ADD / EDIT WARD MODAL -->
    <Teleport to="body">
      <transition
        enter-active-class="transition duration-200 ease-out"
        enter-from-class="opacity-0 scale-95"
        enter-to-class="opacity-100 scale-100"
        leave-active-class="transition duration-150 ease-in"
        leave-from-class="opacity-100 scale-100"
        leave-to-class="opacity-0 scale-95"
      >
        <div v-if="showModal" class="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6">
          <div class="fixed inset-0 bg-gray-900/40 backdrop-blur-sm" @click="closeModal"></div>

          <div class="bg-white rounded-2xl shadow-xl w-full max-w-lg relative z-10 overflow-hidden border border-gray-100">
            <!-- Modal Header -->
            <div class="px-6 py-5 border-b border-gray-100 flex items-center justify-between bg-white">
              <div class="flex items-center space-x-3">
                <div class="w-10 h-10 rounded-xl bg-[#e6f4f1] text-[#00a67e] flex items-center justify-center">
                  <Bed :size="20" />
                </div>
                <div>
                  <h3 class="text-lg font-bold text-gray-800">{{ isEditing ? 'Edit Ward Details' : 'Add New Hospital Ward' }}</h3>
                  <p class="text-xs text-gray-400 mt-0.5">I-configure ang ward name, bed capacity, at status.</p>
                </div>
              </div>
              <button @click="closeModal" class="text-gray-400 hover:text-gray-600 p-1.5 rounded-full hover:bg-gray-100">
                <X :size="20" />
              </button>
            </div>

            <!-- Modal Form -->
            <form @submit.prevent="saveWard" novalidate class="p-6 space-y-4">
              <div v-if="modalError" class="p-3.5 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700 flex items-start space-x-2">
                <AlertCircle :size="16" class="shrink-0 mt-0.5 text-red-600" />
                <span>{{ modalError }}</span>
              </div>

              <!-- Ward Name -->
              <div>
                <label class="block text-xs font-semibold text-gray-700 mb-1.5">
                  Ward Name <span class="text-red-500">*</span>
                </label>
                <input
                  v-model="wardForm.name"
                  @input="wardForm.name = $event.target.value.toUpperCase(); validateWardField('name')"
                  @blur="validateWardField('name')"
                  type="text"
                  required
                  placeholder="e.g. ISOLATION WARD, ICU, RECOVERY WARD"
                  class="w-full px-4 py-2.5 border rounded-xl text-sm uppercase placeholder:normal-case outline-none transition-all font-semibold"
                  :class="wardFieldErrors.name ? 'border-red-400 bg-red-50/30 focus:border-red-500 focus:ring-1 focus:ring-red-400' : 'border-gray-300 focus:border-[#00a67e] focus:ring-1 focus:ring-[#00a67e]'"
                />
                <p v-if="wardFieldErrors.name" class="text-[11px] font-medium text-red-600 mt-1">{{ wardFieldErrors.name }}</p>
              </div>

              <!-- Bed Capacity (Clinic Bed Restrictions - Requirement 4.1) -->
              <div v-if="isClinicName(wardForm.name)">
                <div class="bg-blue-50/80 border border-blue-200 rounded-xl p-4 text-xs text-blue-900 flex items-start space-x-3">
                  <div class="w-8 h-8 rounded-lg bg-blue-100 text-blue-600 flex items-center justify-center shrink-0 mt-0.5">
                    <Stethoscope :size="18" />
                  </div>
                  <div>
                    <p class="font-bold text-blue-950">Clinic Bed Restriction (Consultation / Outpatient Only)</p>
                    <p class="text-blue-700 mt-0.5 leading-relaxed">
                      The Clinic does not require or allow the assignment of beds. Patients visiting the Clinic receive consultation or check-ups without bed allocation.
                    </p>
                  </div>
                </div>
              </div>
              <div v-else>
                <div class="flex items-center justify-between mb-1.5">
                  <label class="block text-xs font-semibold text-gray-700">
                    Bed Capacity (Number of Beds) <span class="text-red-500">*</span>
                  </label>
                  <span v-if="isEditing && editingWardActivePatients > 0" class="text-[11px] font-bold text-amber-700 bg-amber-50 px-2 py-0.5 rounded-full border border-amber-200">
                    Occupied: {{ editingWardActivePatients }} bed{{ editingWardActivePatients > 1 ? 's' : '' }} (Min: {{ editingWardActivePatients }})
                  </span>
                  <span v-else class="text-[11px] text-gray-400">Hospital standard: 8 beds</span>
                </div>
                <div class="relative">
                  <input
                    ref="bedCapacityInputRef"
                    v-model.number="wardForm.bed_capacity"
                    type="number"
                    :min="minAllowedBedCapacity"
                    max="500"
                    step="1"
                    required
                    @input="validateWardField('bed_capacity')"
                    @blur="validateWardField('bed_capacity')"
                    placeholder="8"
                    class="w-full px-4 py-2.5 border rounded-xl text-sm outline-none transition-all font-bold text-gray-800"
                    :class="wardFieldErrors.bed_capacity ? 'border-red-400 bg-red-50/30 focus:border-red-500 focus:ring-1 focus:ring-red-400' : 'border-gray-300 focus:border-[#00a67e] focus:ring-1 focus:ring-[#00a67e]'"
                  />
                  <span class="absolute right-3.5 top-1/2 -translate-y-1/2 text-xs font-medium text-gray-400">Beds</span>
                </div>
                <p v-if="wardFieldErrors.bed_capacity" class="text-[11px] font-medium text-red-600 mt-1">{{ wardFieldErrors.bed_capacity }}</p>
                <p v-if="isEditing && editingWardActivePatients > 0" class="text-[11px] text-amber-700 mt-1 font-medium">
                  Cannot reduce bed capacity below {{ editingWardActivePatients }} occupied bed{{ editingWardActivePatients > 1 ? 's' : '' }}. Transfer or discharge patients first.
                </p>
                <p class="text-[11px] text-gray-400 mt-1">
                  Maaaring i-update ang bed capacity anumang oras kapag nagdagdag o nagbawas ng beds.
                </p>
              </div>

              <!-- Description / Notes -->
              <div>
                <label class="block text-xs font-semibold text-gray-700 mb-1.5">
                  Description / Wing Details <span class="text-gray-400 font-normal">(Optional)</span>
                </label>
                <textarea
                  v-model="wardForm.description"
                  @input="wardForm.description = $event.target.value.toUpperCase()"
                  rows="2"
                  placeholder="e.g. 2ND FLOOR EAST WING, DEDICATED PATIENT CARE"
                  class="w-full px-4 py-2.5 border border-gray-300 rounded-xl text-sm uppercase placeholder:normal-case focus:border-[#00a67e] focus:ring-1 focus:ring-[#00a67e] outline-none transition-all"
                ></textarea>
              </div>

              <!-- Status -->
              <div>
                <label class="block text-xs font-semibold text-gray-700 mb-1.5">Ward Status</label>
                <div class="grid grid-cols-2 gap-3">
                  <label
                    class="flex items-center space-x-2.5 p-3 rounded-xl border transition-all text-xs font-semibold cursor-pointer"
                    :class="wardForm.status === 'Active' ? 'border-[#00a67e] bg-[#e6f4f1]/50 text-[#007a5e] ring-1 ring-[#00a67e]' : 'border-gray-200 text-gray-600'"
                  >
                    <input type="radio" v-model="wardForm.status" value="Active" class="hidden" />
                    <span class="w-2.5 h-2.5 rounded-full" :class="wardForm.status === 'Active' ? 'bg-[#00a67e]' : 'bg-gray-300'"></span>
                    <span>Active (Available)</span>
                  </label>
                  <label
                    class="flex items-center space-x-2.5 p-3 rounded-xl border transition-all text-xs font-semibold"
                    :class="[
                      editingWardActivePatients > 0
                        ? 'opacity-40 cursor-not-allowed bg-gray-50 border-gray-200 text-gray-400 select-none'
                        : (wardForm.status === 'Inactive' ? 'border-gray-500 bg-gray-100 text-gray-800 ring-1 ring-gray-500 cursor-pointer' : 'border-gray-200 text-gray-600 cursor-pointer')
                    ]"
                    :title="editingWardActivePatients > 0 ? `Cannot deactivate: ${editingWardActivePatients} patient(s) currently admitted.` : ''"
                  >
                    <input
                      type="radio"
                      v-model="wardForm.status"
                      value="Inactive"
                      :disabled="editingWardActivePatients > 0"
                      class="hidden"
                    />
                    <span class="w-2.5 h-2.5 rounded-full" :class="wardForm.status === 'Inactive' ? 'bg-gray-600' : 'bg-gray-300'"></span>
                    <span class="flex items-center gap-1.5">
                      <span>Inactive (Closed)</span>
                      <Lock v-if="editingWardActivePatients > 0" :size="12" class="text-gray-400 shrink-0" />
                    </span>
                  </label>
                </div>
                <p v-if="editingWardActivePatients > 0" class="text-[11px] text-amber-800 bg-amber-50 border border-amber-200 rounded-lg p-2.5 mt-2 font-medium flex items-center space-x-2">
                  <AlertCircle :size="14" class="text-amber-600 shrink-0" />
                  <span>Cannot deactivate: May {{ editingWardActivePatients }} pasyente na kasalukuyang naka-admit sa ward o room na ito.</span>
                </p>
              </div>

              <!-- Footer Buttons -->
              <div class="pt-4 border-t border-gray-100 flex items-center justify-end space-x-3">
                <button
                  type="button"
                  @click="closeModal"
                  :disabled="isSubmitting"
                  class="px-4 py-2 text-xs font-bold text-gray-600 hover:bg-gray-100 rounded-xl transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  :disabled="isSubmitting"
                  class="px-5 py-2.5 text-xs font-bold text-white bg-[#00a67e] hover:bg-[#008a61] rounded-xl shadow-sm transition-all flex items-center space-x-2 disabled:opacity-50"
                >
                  <RotateCw v-if="isSubmitting" :size="14" class="animate-spin" />
                  <span>{{ isSubmitting ? 'Saving...' : (isEditing ? 'Save Changes' : 'Create Ward') }}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      </transition>
    </Teleport>

    <!-- VIEW ACTIVE PATIENTS IN WARD MODAL -->
    <Teleport to="body">
      <transition
        enter-active-class="transition duration-200 ease-out"
        enter-from-class="opacity-0 scale-95"
        enter-to-class="opacity-100 scale-100"
        leave-active-class="transition duration-150 ease-in"
        leave-from-class="opacity-100 scale-100"
        leave-to-class="opacity-0 scale-95"
      >
        <div v-if="selectedWardForPatients" class="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6">
          <div class="fixed inset-0 bg-gray-900/40 backdrop-blur-sm" @click="selectedWardForPatients = null"></div>

          <div class="bg-white rounded-2xl shadow-xl w-full max-w-2xl relative z-10 overflow-hidden border border-gray-100 max-h-[85vh] flex flex-col">
            <!-- Modal Header -->
            <div class="px-6 py-5 border-b border-gray-100 flex items-center justify-between bg-white shrink-0">
              <div class="flex items-center space-x-3">
                <div class="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
                  <Users :size="20" />
                </div>
                <div>
                  <h3 class="text-lg font-bold text-gray-800">{{ selectedWardForPatients.name }} · Admitted Patients</h3>
                  <p class="text-xs text-gray-500 mt-0.5">
                    {{ selectedWardForPatients.occupied_beds }} / {{ selectedWardForPatients.bed_capacity }} Beds Occupied
                    ({{ selectedWardForPatients.available_beds }} available)
                  </p>
                </div>
              </div>
              <button @click="selectedWardForPatients = null" class="text-gray-400 hover:text-gray-600 p-1.5 rounded-full hover:bg-gray-100">
                <X :size="20" />
              </button>
            </div>

            <!-- Patients Table -->
            <div class="p-6 overflow-y-auto flex-1 custom-scrollbar">
              <div v-if="selectedWardForPatients.active_patients && selectedWardForPatients.active_patients.length > 0" class="overflow-x-auto">
                <table class="w-full text-left border-collapse">
                  <thead>
                    <tr class="border-b border-gray-200 text-xs font-bold text-gray-500 bg-gray-50">
                      <th class="py-2.5 px-3 rounded-l-lg">Patient Name</th>
                      <th class="py-2.5 px-3">Age / Sex</th>
                      <th class="py-2.5 px-3">Room / Bed</th>
                      <th class="py-2.5 px-3">Diagnosis</th>
                      <th class="py-2.5 px-3 rounded-r-lg">Admission Date</th>
                    </tr>
                  </thead>
                  <tbody class="divide-y divide-gray-100 text-xs">
                    <tr v-for="patient in selectedWardForPatients.active_patients" :key="patient.id" class="hover:bg-gray-50">
                      <td class="py-3 px-3 font-bold text-gray-800">
                        {{ patient.first_name }} {{ patient.middle_name ? patient.middle_name + ' ' : '' }}{{ patient.last_name }}
                      </td>
                      <td class="py-3 px-3 text-gray-600">
                        {{ patient.age }} yrs / {{ patient.gender }}
                      </td>
                      <td class="py-3 px-3 text-gray-600 font-mono text-[11px]">
                        <span v-if="patient.room_number || patient.bed_number" class="inline-flex items-center px-1.5 py-0.5 rounded bg-gray-100 font-semibold text-gray-700">
                          {{ patient.room_number ? 'Rm ' + patient.room_number : '' }}
                          {{ patient.bed_number ? (patient.room_number ? ' · Bed ' : 'Bed ') + patient.bed_number : '' }}
                        </span>
                        <span v-else class="text-gray-400 italic">Ward Bed</span>
                      </td>
                      <td class="py-3 px-3 text-gray-700">
                        <span class="px-2 py-0.5 rounded bg-gray-100 text-gray-700 font-medium">
                          {{ patient.condition || 'Admitted' }}
                        </span>
                      </td>
                      <td class="py-3 px-3 text-gray-500 font-mono">
                        {{ patient.admission_date ? new Date(patient.admission_date).toLocaleDateString() : 'N/A' }}
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
              <div v-else class="text-center py-8 text-gray-400 text-sm">
                No active admitted patients in this ward.
              </div>
            </div>

            <!-- Footer -->
            <div class="px-6 py-3 border-t border-gray-100 bg-gray-50 flex justify-end">
              <button
                @click="selectedWardForPatients = null"
                class="px-4 py-2 text-xs font-bold text-gray-600 bg-white border border-gray-200 hover:bg-gray-100 rounded-xl transition-colors"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      </transition>
    </Teleport>

    <!-- Confirm Dialog for Ward Activate / Deactivate / Delete -->
    <ConfirmDialog
      :show="confirmModal.show"
      :title="confirmModal.title"
      :message="confirmModal.message"
      :confirmText="confirmModal.confirmText"
      cancelText="No, Cancel"
      :loadingText="confirmModal.loadingText"
      :variant="confirmModal.variant"
      :loading="confirmModal.loading"
      @cancel="closeConfirmModal"
      @confirm="executeConfirmAction"
    />

    <!-- Ward Deactivation Toast Notification -->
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
import { useDataStore } from '@/stores/dataStore';
import { WARD_CAPACITY_MIN, WARD_CAPACITY_MAX, validateNumericRange, mapLaravelErrors } from '@/utils/validationHelpers';
import ConfirmDialog from '@/components/ConfirmDialog.vue';
import ToastNotification from '@/components/common/ToastNotification.vue';
import {
  DoorOpen,
  DoorClosed,
  Building2,
  Bed,
  Users,
  CheckCircle2,
  Plus,
  Search,
  Filter,
  X,
  Edit2,
  Trash2,
  Power,
  RotateCw,
  AlertCircle,
  ShieldCheck,
  Lock,
  Stethoscope
} from 'lucide-vue-next';

const dataStore = useDataStore();

const isLoading = ref(false);
const searchQuery = ref('');
const filterStatus = ref('all');

// Modal State
const showModal = ref(false);
const isEditing = ref(false);
const editingWardId = ref(null);
const editingWardActivePatients = ref(0);
const editingWardOriginalStatus = ref('Active');
const isSubmitting = ref(false);
const togglingWardId = ref(null);
const modalError = ref('');
const bedCapacityInputRef = ref(null);
const wardFieldErrors = ref({ name: '', bed_capacity: '' });
const minAllowedBedCapacity = computed(() =>
  isEditing.value && editingWardActivePatients.value > 0
    ? editingWardActivePatients.value
    : WARD_CAPACITY_MIN
);

function validateWardField(field) {
  let err = '';
  if (field === 'name') {
    if (!String(wardForm.value.name || '').trim()) {
      err = 'Ward name is required.';
    } else if (isEditing.value && editingWardActivePatients.value > 0 && isClinicName(wardForm.value.name)) {
      err = `Cannot convert this ward to a Clinic while ${editingWardActivePatients.value} patient(s) are currently admitted. Transfer or discharge them first.`;
    }
  } else if (field === 'bed_capacity' && !isClinicName(wardForm.value.name)) {
    err = validateNumericRange(wardForm.value.bed_capacity, {
      label: 'Bed capacity',
      min: WARD_CAPACITY_MIN,
      max: WARD_CAPACITY_MAX,
      integer: true,
      required: true,
      unit: 'beds',
      badInput: Boolean(bedCapacityInputRef.value?.validity?.badInput)
    });
    if (!err && isEditing.value && editingWardActivePatients.value > 0 && Number(wardForm.value.bed_capacity) < editingWardActivePatients.value) {
      err = `Cannot reduce bed capacity below current occupancy (${editingWardActivePatients.value} occupied bed${editingWardActivePatients.value > 1 ? 's' : ''}). Capacity must be at least ${editingWardActivePatients.value}.`;
    }
  }
  wardFieldErrors.value = { ...wardFieldErrors.value, [field]: err };
  return err;
}

// Confirmation Card State (Deactivate / Activate / Delete)
const confirmModal = ref({
  show: false,
  action: null, // 'deactivate' | 'activate' | 'delete'
  ward: null,
  title: '',
  message: '',
  confirmText: 'Confirm',
  loadingText: 'Processing...',
  variant: 'warning',
  loading: false
});

function closeConfirmModal() {
  if (confirmModal.value.loading) return;
  confirmModal.value = {
    show: false,
    action: null,
    ward: null,
    title: '',
    message: '',
    confirmText: 'Confirm',
    loadingText: 'Processing...',
    variant: 'warning',
    loading: false
  };
}

// Reusable Toast Notification State (consistent with Test Cases #10 and #11)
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

function isOccupiedDeactivationError(err) {
  const status = err?.response?.status;
  const msg = String(err?.response?.data?.message || '').toLowerCase();
  return status === 422 && (msg.includes('admitted patient') || msg.includes('currently admitted'));
}

const selectedWardForPatients = ref(null);

const wardForm = ref({
  name: '',
  bed_capacity: 8,
  description: '',
  status: 'Active'
});

// Helper functions for checking ward & room occupancy
function isClinicName(name) {
  const norm = String(name || '').trim().toLowerCase().replace(/\s+/g, ' ');
  return norm === 'clinic' || norm === 'clinic room' || norm === 'outpatient clinic' || norm.startsWith('clinic ');
}

function hasActivePatients(ward) {
  if (!ward) return false;
  return (ward.occupied_beds > 0) || (Array.isArray(ward.active_patients) && ward.active_patients.length > 0);
}

// A ward/room can ONLY be deleted once deactivated (Inactive) and has no admitted patients inside
function canDeleteWard(ward) {
  if (!ward) return false;
  return ward.status === 'Inactive' && !hasActivePatients(ward);
}

function getDeactivateTooltip(ward) {
  if (!ward) return '';
  if (ward.status === 'Active' && hasActivePatients(ward)) {
    return `Cannot deactivate: ${ward.occupied_beds} active patient(s) currently admitted in this ward or room. Transfer or discharge patients first.`;
  }
  return ward.status === 'Active' ? 'Deactivate this ward' : 'Activate this ward';
}

function getDeleteTooltip(ward) {
  if (!ward) return '';
  if (hasActivePatients(ward)) {
    return `Cannot delete: Ward currently has ${ward.occupied_beds} active patient(s) admitted. Discharge or transfer patients first.`;
  }
  if (ward.status === 'Active') {
    return `Cannot delete: Kinahanglan una i-deactivate ang ward/room bago kini pwede ma-delete.`;
  }
  return 'Delete Ward';
}

const wards = computed(() => dataStore.wards || []);
const summary = computed(() => dataStore.wardSummary || {});

onMounted(async () => {
  await refreshWards();
});

async function refreshWards() {
  isLoading.value = true;
  try {
    await dataStore.fetchWards();
  } catch (error) {
    console.error('Error fetching wards:', error);
  } finally {
    isLoading.value = false;
  }
}

// Filtered Wards computation
const filteredWards = computed(() => {
  return wards.value.filter(ward => {
    // Search query match
    const q = searchQuery.value.trim().toLowerCase();
    const matchesSearch = !q ||
      ward.name.toLowerCase().includes(q) ||
      (ward.description && ward.description.toLowerCase().includes(q));

    if (!matchesSearch) return false;

    // Filter status match
    if (filterStatus.value === 'active') return ward.status === 'Active';
    if (filterStatus.value === 'inactive') return ward.status === 'Inactive';
    if (filterStatus.value === 'available') return ward.status === 'Active' && ward.available_beds > 0;
    if (filterStatus.value === 'full') return ward.status === 'Active' && ward.is_full;

    return true;
  });
});

function resetFilters() {
  searchQuery.value = '';
  filterStatus.value = 'all';
}

function openAddModal() {
  isEditing.value = false;
  editingWardId.value = null;
  editingWardActivePatients.value = 0;
  editingWardOriginalStatus.value = 'Active';
  modalError.value = '';
  wardFieldErrors.value = { name: '', bed_capacity: '' };
  wardForm.value = {
    name: '',
    bed_capacity: 8,
    description: '',
    status: 'Active'
  };
  showModal.value = true;
}

function openEditModal(ward) {
  isEditing.value = true;
  editingWardId.value = ward.id;
  editingWardActivePatients.value = ward.occupied_beds || (ward.active_patients ? ward.active_patients.length : 0);
  editingWardOriginalStatus.value = ward.status || 'Active';
  modalError.value = '';
  wardFieldErrors.value = { name: '', bed_capacity: '' };
  wardForm.value = {
    name: ward.name,
    bed_capacity: ward.bed_capacity,
    description: ward.description || '',
    status: ward.status || 'Active'
  };
  showModal.value = true;
}

function closeModal() {
  showModal.value = false;
  modalError.value = '';
}

function openPatientsModal(ward) {
  selectedWardForPatients.value = ward;
}

async function saveWard() {
  wardForm.value.name = (wardForm.value.name || '').trim().toUpperCase();
  wardForm.value.description = (wardForm.value.description || '').trim().toUpperCase();

  const nameErr = validateWardField('name');
  const capErr = isClinicName(wardForm.value.name) ? '' : validateWardField('bed_capacity');
  if (nameErr || capErr) {
    modalError.value = nameErr || capErr;
    if (capErr && isEditing.value && editingWardActivePatients.value > 0 && Number(wardForm.value.bed_capacity) < editingWardActivePatients.value) {
      showToast({
        title: 'Bed Capacity Reduction Blocked',
        message: capErr,
        variant: 'warning'
      });
    }
    return;
  }

  const isClinic = isClinicName(wardForm.value.name);
  if (isClinic) {
    wardForm.value.bed_capacity = 0;
  }

  // Prevent setting to Inactive if ward currently has admitted patients
  const isDeactivatingViaEdit =
    isEditing.value && editingWardOriginalStatus.value === 'Active' && wardForm.value.status === 'Inactive';
  const isActivatingViaEdit =
    isEditing.value && editingWardOriginalStatus.value === 'Inactive' && wardForm.value.status === 'Active';

  if (isEditing.value && wardForm.value.status === 'Inactive' && editingWardActivePatients.value > 0) {
    modalError.value = `Cannot deactivate '${wardForm.value.name}'. There are currently ${editingWardActivePatients.value} admitted patient(s) in this ward or room. Please transfer or discharge patients first.`;
    showToast({
      title: 'Ward Cannot Be Deactivated',
      message: 'This ward currently has admitted patients. Transfer or discharge all patients before deactivating the ward.',
      variant: 'warning'
    });
    return;
  }

  const wasEditing = isEditing.value;
  const submittedWardName = wardForm.value.name;

  isSubmitting.value = true;
  modalError.value = '';

  try {
    let savedResult = null;
    if (wasEditing && editingWardId.value) {
      savedResult = await dataStore.updateWard(editingWardId.value, wardForm.value);
    } else {
      savedResult = await dataStore.addWard(wardForm.value);
    }
    closeModal();

    const savedWardName = savedResult?.ward?.name || submittedWardName;
    if (isDeactivatingViaEdit && savedResult?.ward?.status === 'Inactive') {
      showToast({
        title: 'Ward Deactivated Successfully',
        message: `${savedWardName} has been successfully deactivated and is no longer available for patient admissions.`,
        variant: 'success'
      });
    } else if (isActivatingViaEdit && savedResult?.ward?.status === 'Active') {
      showToast({
        title: 'Ward Activated Successfully',
        message: `${savedWardName} has been successfully activated and is now available for patient admissions.`,
        variant: 'success'
      });
    } else if (wasEditing) {
      showToast({
        title: 'Ward Updated Successfully',
        message: `${savedWardName} details have been successfully updated.`,
        variant: 'success'
      });
    } else {
      showToast({
        title: 'Ward Created Successfully',
        message: `${savedWardName} has been successfully added to Ward & Room Management.`,
        variant: 'success'
      });
    }
  } catch (err) {
    console.error('Error saving ward:', err);
    if (err?.response?.data?.occupied_beds !== undefined) {
      editingWardActivePatients.value = Number(err.response.data.occupied_beds);
    }
    if (err?.response?.data?.errors) {
      wardFieldErrors.value = {
        ...wardFieldErrors.value,
        ...mapLaravelErrors(err.response.data.errors, { name: 'name', bed_capacity: 'bed_capacity' })
      };
    }
    if (err?.response?.status === 422) {
      dataStore.fetchWards();
    }
    modalError.value = err.response?.data?.message || err.message || 'Failed to save ward. Please check if ward name is unique.';
    if (isDeactivatingViaEdit) {
      if (isOccupiedDeactivationError(err)) {
        dataStore.fetchWards();
        showToast({
          title: 'Ward Cannot Be Deactivated',
          message: 'This ward currently has admitted patients. Transfer or discharge all patients before deactivating the ward.',
          variant: 'warning'
        });
      } else {
        showToast({
          title: 'Ward Deactivation Failed',
          message: modalError.value,
          variant: 'error'
        });
      }
    } else if (isActivatingViaEdit) {
      showToast({
        title: 'Ward Activation Failed',
        message: modalError.value,
        variant: 'error'
      });
    } else if (wasEditing) {
      showToast({
        title: err?.response?.data?.code === 'CAPACITY_BELOW_OCCUPANCY' ? 'Bed Capacity Reduction Blocked' : 'Ward Update Failed',
        message: modalError.value,
        variant: err?.response?.data?.code === 'CAPACITY_BELOW_OCCUPANCY' ? 'warning' : 'error'
      });
    } else {
      showToast({
        title: 'Ward Creation Failed',
        message: modalError.value,
        variant: 'error'
      });
    }
  } finally {
    isSubmitting.value = false;
  }
}

function handleToggleStatus(ward) {
  if (togglingWardId.value === ward.id || confirmModal.value.loading) return;

  const isDeactivating = ward.status === 'Active';

  // If attempting to deactivate an active ward with patients, block the action
  if (isDeactivating && hasActivePatients(ward)) {
    showToast({
      title: 'Ward Cannot Be Deactivated',
      message: 'This ward currently has admitted patients. Transfer or discharge all patients before deactivating the ward.',
      variant: 'warning'
    });
    return;
  }

  confirmModal.value = {
    show: true,
    action: isDeactivating ? 'deactivate' : 'activate',
    ward,
    title: isDeactivating ? 'Confirm Deactivation' : 'Confirm Activation',
    message: `Are you sure you want to ${isDeactivating ? 'deactivate' : 'activate'} '${ward.name}'?`,
    confirmText: isDeactivating ? 'Yes, Deactivate' : 'Yes, Activate',
    loadingText: isDeactivating ? 'Deactivating...' : 'Activating...',
    variant: isDeactivating ? 'warning' : 'primary',
    loading: false
  };
}

function handleDeleteWard(ward) {
  if (confirmModal.value.loading) return;

  // If ward has active patients, block deletion
  if (hasActivePatients(ward)) {
    showToast({
      title: 'Ward Cannot Be Deleted',
      message: `Cannot delete '${ward.name}'. There are currently ${ward.occupied_beds} active patient(s) admitted in this ward.`,
      variant: 'warning'
    });
    return;
  }

  // Must be deactivated (Inactive) first before it can be deleted
  if (ward.status === 'Active') {
    showToast({
      title: 'Deactivate Ward First',
      message: `Cannot delete '${ward.name}'. Please deactivate the ward first before deleting it.`,
      variant: 'warning'
    });
    return;
  }

  confirmModal.value = {
    show: true,
    action: 'delete',
    ward,
    title: 'Confirm Delete Ward',
    message: `Are you sure you want to permanently delete the deactivated ward '${ward.name}'?`,
    confirmText: 'Yes, Delete',
    loadingText: 'Deleting...',
    variant: 'danger',
    loading: false
  };
}

async function executeConfirmAction() {
  const { action, ward, loading } = confirmModal.value;
  if (loading || !ward || !action) return;

  confirmModal.value.loading = true;

  if (action === 'deactivate' || action === 'activate') {
    const isDeactivating = action === 'deactivate';
    togglingWardId.value = ward.id;
    try {
      const result = await dataStore.toggleWardStatus(ward.id);
      confirmModal.value.loading = false;
      closeConfirmModal();

      if (isDeactivating && result?.ward?.status === 'Inactive') {
        const deactivatedWardName = result.ward.name || ward.name;
        showToast({
          title: 'Ward Deactivated Successfully',
          message: `${deactivatedWardName} has been successfully deactivated and is no longer available for patient admissions.`,
          variant: 'success'
        });
      } else if (!isDeactivating && result?.ward?.status === 'Active') {
        const activatedWardName = result.ward.name || ward.name;
        showToast({
          title: 'Ward Activated Successfully',
          message: `${activatedWardName} has been successfully activated and is now available for patient admissions.`,
          variant: 'success'
        });
      }
    } catch (err) {
      confirmModal.value.loading = false;
      closeConfirmModal();

      if (isDeactivating) {
        if (isOccupiedDeactivationError(err)) {
          dataStore.fetchWards();
          showToast({
            title: 'Ward Cannot Be Deactivated',
            message: 'This ward currently has admitted patients. Transfer or discharge all patients before deactivating the ward.',
            variant: 'warning'
          });
        } else {
          showToast({
            title: 'Ward Deactivation Failed',
            message: 'Unable to deactivate the ward. Please try again.',
            variant: 'error'
          });
        }
      } else {
        showToast({
          title: 'Ward Activation Failed',
          message: 'Unable to activate the ward. Please try again.',
          variant: 'error'
        });
      }
    } finally {
      togglingWardId.value = null;
    }
  } else if (action === 'delete') {
    try {
      await dataStore.deleteWard(ward.id);
      confirmModal.value.loading = false;
      closeConfirmModal();

      showToast({
        title: 'Ward Deleted Successfully',
        message: `${ward.name} has been permanently deleted.`,
        variant: 'success'
      });
    } catch (err) {
      confirmModal.value.loading = false;
      closeConfirmModal();

      showToast({
        title: 'Ward Deletion Failed',
        message: err.response?.data?.message || 'Unable to delete the ward. Please try again.',
        variant: 'error'
      });
    }
  }
}
</script>

<style scoped>
.custom-scrollbar::-webkit-scrollbar {
  width: 6px;
}
.custom-scrollbar::-webkit-scrollbar-track {
  background: transparent;
}
.custom-scrollbar::-webkit-scrollbar-thumb {
  background-color: #e5e7eb;
  border-radius: 10px;
}
</style>
