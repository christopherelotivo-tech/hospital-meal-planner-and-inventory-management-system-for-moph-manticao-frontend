<template>
  <Teleport to="body">
  <transition
    enter-active-class="transition duration-200 ease-out"
    enter-from-class="opacity-0 scale-95"
    enter-to-class="opacity-100 scale-100"
    leave-active-class="transition duration-150 ease-in"
    leave-from-class="opacity-100 scale-100"
    leave-to-class="opacity-0 scale-95"
  >
    <div v-if="show" class="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6">
      <!-- Backdrop -->
      <div class="fixed inset-0 bg-gray-900/40 backdrop-blur-sm" @click="$emit('close')"></div>

      <!-- Modal Content -->
      <div class="bg-white rounded-2xl shadow-xl w-full max-w-4xl max-h-[90vh] flex flex-col relative z-10 overflow-hidden border border-gray-100">
        <!-- Header -->
        <div class="px-6 md:px-8 py-5 border-b border-gray-100 flex items-center justify-between bg-white shrink-0">
          <div class="flex items-center space-x-3">
            <div class="w-10 h-10 rounded-full bg-[#e6f4f1] text-[#00a67e] flex items-center justify-center">
              <UserPlus :size="20" />
            </div>
            <div>
              <h2 class="text-xl font-bold text-gray-800">{{ patientToEdit ? 'Edit Patient Details' : 'Admit New Patient' }}</h2>
              <p class="text-xs text-gray-500 mt-0.5">{{ patientToEdit ? 'Update the comprehensive details for this patient.' : 'Fill in the comprehensive details for admission.' }}</p>
            </div>
          </div>
          <div class="flex items-center space-x-2">
            <button
              v-if="patientToEdit"
              type="button"
              @click="openMedicalModal"
              class="inline-flex items-center space-x-1.5 px-3 py-1.5 sm:px-3.5 sm:py-2 rounded-xl text-xs font-bold bg-emerald-50 text-[#00a67e] border border-emerald-200 hover:bg-emerald-100 transition-all cursor-pointer shadow-2xs hover:shadow-xs"
              title="Open separate form to view and update medical information"
            >
              <Stethoscope :size="15" class="text-[#00a67e]" />
              <span>Edit Medical Information</span>
            </button>
            <button @click="$emit('close')" class="text-gray-400 hover:text-gray-600 transition-colors p-2 rounded-full hover:bg-gray-100 cursor-pointer">
              <X :size="24" />
            </button>
          </div>
        </div>
        
        <!-- Scrollable Form Body -->
        <div class="px-6 md:px-8 py-6 overflow-y-auto flex-1 bg-gray-50/30 custom-scrollbar">
          <form id="admitForm" @submit.prevent="handleSubmit" class="space-y-8">
            
            <!-- Personal Information -->
            <section>
              <h3 class="text-sm font-bold text-gray-800 uppercase tracking-wider mb-4 flex items-center">
                <span class="w-2 h-2 rounded-full bg-blue-500 mr-2"></span>
                Personal Information
              </h3>
              <div class="grid grid-cols-1 md:grid-cols-3 gap-5">
                <!-- Separated Name Fields -->
                <div>
                  <label class="block text-xs font-semibold text-gray-700 mb-1.5">First Name <span class="text-red-500">*</span></label>
                  <input v-model="form.firstName" @input="form.firstName = toTitleCase($event.target.value)" type="text" required class="w-full px-4 py-2.5 border border-gray-300 rounded-xl focus:border-[#00a67e] focus:ring-1 focus:ring-[#00a67e] outline-none transition-all text-sm" placeholder="e.g. Juan" />
                </div>
                <div>
                  <label class="block text-xs font-semibold text-gray-700 mb-1.5">Middle Name / Initial <span class="text-xs text-gray-400 font-normal">(Optional)</span></label>
                  <input v-model="form.middleName" @input="form.middleName = toTitleCase($event.target.value)" type="text" class="w-full px-4 py-2.5 border border-gray-300 rounded-xl focus:border-[#00a67e] focus:ring-1 focus:ring-[#00a67e] outline-none transition-all text-sm" placeholder="e.g. Santos or S." />
                </div>
                <div>
                  <label class="block text-xs font-semibold text-gray-700 mb-1.5">Last Name <span class="text-red-500">*</span></label>
                  <input v-model="form.lastName" @input="form.lastName = toTitleCase($event.target.value)" type="text" required class="w-full px-4 py-2.5 border border-gray-300 rounded-xl focus:border-[#00a67e] focus:ring-1 focus:ring-[#00a67e] outline-none transition-all text-sm" placeholder="e.g. Dela Cruz" />
                </div>
                <div>
                  <label class="block text-xs font-semibold text-gray-700 mb-1.5">Date of Birth</label>
                  <input v-model="form.dob" type="date" class="w-full px-4 py-2.5 border border-gray-300 rounded-xl focus:border-[#00a67e] focus:ring-1 focus:ring-[#00a67e] outline-none transition-all text-sm" />
                </div>
                <div>
                  <label class="block text-xs font-semibold text-gray-700 mb-1.5">Age <span class="text-red-500">*</span></label>
                  <input v-model.number="form.age" type="number" required min="0" max="150" class="w-full px-4 py-2.5 border border-gray-300 rounded-xl focus:border-[#00a67e] focus:ring-1 focus:ring-[#00a67e] outline-none transition-all text-sm" placeholder="45" />
                </div>
                <div>
                  <label class="block text-xs font-semibold text-gray-700 mb-1.5">Gender <span class="text-red-500">*</span></label>
                  <select v-model="form.gender" required class="w-full px-4 py-2.5 border border-gray-300 rounded-xl focus:border-[#00a67e] focus:ring-1 focus:ring-[#00a67e] outline-none transition-all text-sm bg-white">
                    <option value="">Select Gender</option>
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                  </select>
                </div>
                <div>
                  <label class="block text-xs font-semibold text-gray-700 mb-1.5">Contact Number</label>
                  <input v-model="form.contactNumber" @input="form.contactNumber = form.contactNumber.replace(/[^0-9+\s-]/g, '')" type="text" class="w-full px-4 py-2.5 border border-gray-300 rounded-xl focus:border-[#00a67e] focus:ring-1 focus:ring-[#00a67e] outline-none transition-all text-sm" placeholder="+63 912 345 6789" />
                </div>
                <div class="md:col-span-3">
                  <label class="block text-xs font-semibold text-gray-700 mb-1.5">Complete Address</label>
                  <textarea v-model="form.address" @input="form.address = $event.target.value.charAt(0).toUpperCase() + $event.target.value.slice(1)" rows="2" class="w-full px-4 py-2.5 border border-gray-300 rounded-xl focus:border-[#00a67e] focus:ring-1 focus:ring-[#00a67e] outline-none transition-all text-sm" placeholder="123 Street Name, Barangay, City, Province"></textarea>
                </div>
              </div>
            </section>

            <!-- Medical Information Section -->
            <!-- Requirement 2.3: In Edit Mode, full section is REMOVED from the main form.
                 Instead, display a prominent card with a separate "Edit Medical Information" button. -->
            <section v-if="patientToEdit">
              <div class="bg-gradient-to-r from-emerald-50/70 via-teal-50/40 to-white rounded-2xl p-5 border border-emerald-200/80 shadow-2xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div class="flex items-start space-x-3.5">
                  <div class="w-11 h-11 rounded-xl bg-emerald-100 text-[#00a67e] flex items-center justify-center shrink-0 mt-0.5">
                    <Stethoscope :size="22" />
                  </div>
                  <div>
                    <div class="flex items-center space-x-2">
                      <h3 class="text-sm font-bold text-gray-800 uppercase tracking-wider">Medical Information</h3>
                      <span class="text-[10px] font-bold text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded-full">Separate Form</span>
                    </div>
                    <p class="text-xs text-gray-600 mt-1">
                      Primary Diagnosis: <strong class="text-[#00a67e] font-bold">{{ form.condition || 'None Specified' }}</strong>
                      <span class="mx-1.5 text-gray-300">|</span>
                      Physician: <strong class="text-gray-800 font-bold">{{ form.physician || 'Unassigned' }}</strong>
                    </p>
                    <p class="text-[11px] text-gray-400 mt-0.5">
                      Symptoms: {{ form.chiefComplaint || 'None Reported' }} · Co-morbidities: {{ form.comorbidities || 'None' }}
                    </p>
                  </div>
                </div>

                <!-- Separate Edit Medical Information Button -->
                <button
                  type="button"
                  @click="openMedicalModal"
                  class="px-4 py-2.5 bg-[#00a67e] hover:bg-[#008a61] text-white rounded-xl text-xs font-bold transition-all shadow-xs flex items-center space-x-2 shrink-0 cursor-pointer hover:shadow"
                >
                  <Edit2 :size="14" />
                  <span>Edit Medical Information</span>
                </button>
              </div>
            </section>

            <!-- When Admitting New Patient (!patientToEdit): Full Medical Information section is included in admission -->
            <section v-else>
              <h3 class="text-sm font-bold text-gray-800 uppercase tracking-wider mb-4 flex items-center">
                <span class="w-2 h-2 rounded-full bg-red-500 mr-2"></span>
                Medical Information
              </h3>
              <div class="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div class="md:col-span-2">
                  <label class="block text-xs font-semibold text-gray-700 mb-1.5">Attending Physician <span class="text-red-500">*</span></label>
                  <select v-model="form.physician" required class="w-full px-4 py-2.5 border border-gray-300 rounded-xl focus:border-[#00a67e] focus:ring-1 focus:ring-[#00a67e] outline-none transition-all text-sm bg-white">
                    <option value="" disabled>Select Attending Physician</option>
                    <option v-for="doctor in doctors" :key="doctor.id" :value="doctor.name">
                      {{ doctor.name }}
                    </option>
                  </select>
                </div>
                <div class="md:col-span-2">
                  <label class="block text-xs font-semibold text-gray-700 mb-1.5">Chief Complaint (Symptoms) <span class="text-red-500">*</span></label>
                  <input v-model="form.chiefComplaint" @input="form.chiefComplaint = $event.target.value.charAt(0).toUpperCase() + $event.target.value.slice(1)" type="text" required class="w-full px-4 py-2.5 border border-gray-300 rounded-xl focus:border-[#00a67e] focus:ring-1 focus:ring-[#00a67e] outline-none transition-all text-sm" placeholder="e.g. Severe headache, Fever" />
                </div>
                <div class="md:col-span-2">
                  <label class="block text-xs font-semibold text-gray-700 mb-1.5">Primary Admitting Diagnosis <span class="text-red-500">*</span></label>
                  <input v-model="form.condition" @input="form.condition = $event.target.value.charAt(0).toUpperCase() + $event.target.value.slice(1)" type="text" required class="w-full px-4 py-2.5 border border-gray-300 rounded-xl focus:border-[#00a67e] focus:ring-1 focus:ring-[#00a67e] outline-none transition-all text-sm" placeholder="e.g. Dengue Fever" />
                </div>
                <div class="md:col-span-2">
                  <label class="block text-xs font-semibold text-gray-700 mb-1.5">Co-morbidities (Underlying Conditions)</label>
                  <input v-model="form.comorbidities" @input="form.comorbidities = $event.target.value.charAt(0).toUpperCase() + $event.target.value.slice(1)" type="text" class="w-full px-4 py-2.5 border border-gray-300 rounded-xl focus:border-[#00a67e] focus:ring-1 focus:ring-[#00a67e] outline-none transition-all text-sm" placeholder="e.g. Hypertension, Type 2 Diabetes" />
                </div>
                <div>
                  <label class="block text-xs font-semibold text-gray-700 mb-1.5">Height (cm)</label>
                  <input v-model.number="form.height" type="number" step="0.1" class="w-full px-4 py-2.5 border border-gray-300 rounded-xl focus:border-[#00a67e] focus:ring-1 focus:ring-[#00a67e] outline-none transition-all text-sm" placeholder="e.g. 170" />
                </div>
                <div>
                  <label class="block text-xs font-semibold text-gray-700 mb-1.5">Weight (kg)</label>
                  <input v-model.number="form.weight" type="number" step="0.1" class="w-full px-4 py-2.5 border border-gray-300 rounded-xl focus:border-[#00a67e] focus:ring-1 focus:ring-[#00a67e] outline-none transition-all text-sm" placeholder="e.g. 65.5" />
                </div>
                <div>
                  <label class="block text-xs font-semibold text-gray-700 mb-1.5">Blood Type</label>
                  <select v-model="form.bloodType" class="w-full px-4 py-2.5 border border-gray-300 rounded-xl focus:border-[#00a67e] focus:ring-1 focus:ring-[#00a67e] outline-none transition-all text-sm bg-white">
                    <option value="">Select Blood Type</option>
                    <option value="A+">A+</option>
                    <option value="A-">A-</option>
                    <option value="B+">B+</option>
                    <option value="B-">B-</option>
                    <option value="AB+">AB+</option>
                    <option value="AB-">AB-</option>
                    <option value="O+">O+</option>
                    <option value="O-">O-</option>
                  </select>
                </div>
              </div>
            </section>

            <!-- Room Information -->
            <section>
              <h3 class="text-sm font-bold text-gray-800 uppercase tracking-wider mb-4 flex items-center">
                <span class="w-2 h-2 rounded-full bg-green-500 mr-2"></span>
                Room Information
              </h3>
              <div class="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div>
                  <div class="flex items-center justify-between mb-1.5">
                    <label class="block text-xs font-semibold text-gray-700">Admission Date & Time <span class="text-red-500">*</span></label>
                    <button
                      type="button"
                      @click="form.admissionDate = getNowDateTimeLocal()"
                      class="text-[11px] text-[#00a67e] hover:text-[#008f6b] font-medium flex items-center space-x-1 cursor-pointer transition-colors"
                      title="Set to exact current date and time"
                    >
                      <Clock :size="12" />
                      <span>Set Current Time</span>
                    </button>
                  </div>
                  <input v-model="form.admissionDate" type="datetime-local" :min="minAdmissionDate" @change="validateAdmissionDate" required class="w-full px-4 py-2.5 border border-gray-300 rounded-xl focus:border-[#00a67e] focus:ring-1 focus:ring-[#00a67e] outline-none transition-all text-sm" />
                </div>
                <div>
                  <label class="block text-xs font-semibold text-gray-700 mb-1.5">Admission Type <span class="text-red-500">*</span></label>
                  <select v-model="form.admissionType" class="w-full px-4 py-2.5 border border-gray-300 rounded-xl focus:border-[#00a67e] focus:ring-1 focus:ring-[#00a67e] outline-none transition-all text-sm bg-white">
                    <option value="Emergency">Emergency</option>
                    <option value="Inpatient">Inpatient</option>
                    <option value="Outpatient">Outpatient</option>
                    <option value="Transfer">Transfer</option>
                    <option value="Check Up Only">Check Up Only</option>
                  </select>
                </div>
                <div class="md:col-span-2">
                  <div class="flex items-center justify-between mb-1.5">
                    <label class="block text-xs font-semibold text-gray-700">
                      Ward / Section
                      <span v-if="form.admissionType !== 'Check Up Only'" class="text-red-500">*</span>
                    </label>
                    <span v-if="form.admissionType === 'Check Up Only'" class="text-[11px] font-bold text-gray-400">
                      Not Required (Consultation Visit)
                    </span>
                    <span v-else-if="selectedWardDetails && !isClinicWard(selectedWardDetails)" class="text-[11px] font-bold" :class="selectedWardDetails.available_beds > 0 ? 'text-emerald-600' : 'text-red-500'">
                      {{ selectedWardDetails.available_beds }} / {{ selectedWardDetails.bed_capacity }} Beds Available
                    </span>
                    <span v-else-if="selectedWardDetails && isClinicWard(selectedWardDetails)" class="text-[11px] font-bold text-blue-600">
                      Consultation Only (No Beds)
                    </span>
                  </div>

                  <!-- When Check Up Only is selected: room assignment is automatically N/A (Requirement 4.3) -->
                  <div v-if="form.admissionType === 'Check Up Only'" class="space-y-1.5">
                    <input
                      type="text"
                      value="N/A (Not Applicable - Check Up Only)"
                      disabled
                      class="w-full px-4 py-2.5 border border-gray-200 bg-gray-100 rounded-xl text-sm font-bold text-gray-500 cursor-not-allowed select-none"
                    />
                    <p class="text-[11px] text-blue-600 font-medium">
                      ℹ️ Check Up Only: Patient visiting for consultation or checkup without room or bed admission. Room assignment is automatically N/A.
                    </p>
                  </div>

                  <!-- Standard Ward Selection for Hospital Accommodation -->
                  <div v-else>
                    <select v-model="form.ward" :required="form.admissionType !== 'Check Up Only'" class="w-full px-4 py-2.5 border border-gray-300 rounded-xl focus:border-[#00a67e] focus:ring-1 focus:ring-[#00a67e] outline-none transition-all text-sm bg-white">
                      <option value="" disabled>Select Ward</option>
                      <option
                        v-for="ward in availableWardsForAdmission"
                        :key="ward.id"
                        :value="ward.name"
                        :disabled="isWardFullForAdmission(ward)"
                        :class="{'text-gray-400 bg-gray-50': isWardFullForAdmission(ward)}"
                      >
                        {{ ward.name }} {{ isClinicWard(ward) ? '(No Beds / Consultation)' : (isWardFullForAdmission(ward) ? '(Full - ' + ward.occupied_beds + '/' + ward.bed_capacity + ' Beds)' : '(' + ward.available_beds + ' beds available)') }}
                      </option>
                    </select>
                    <p v-if="selectedWardDetails && isWardFullForAdmission(selectedWardDetails)" class="text-[11px] text-red-500 mt-1 font-medium">
                      ⚠️ Puno na ang ward na ito (Full Occupancy). Pumili ng ibang ward na may bakanteng bed.
                    </p>
                  </div>
                </div>
              </div>
            </section>

            <!-- Emergency Contact -->
            <section>
              <h3 class="text-sm font-bold text-gray-800 uppercase tracking-wider mb-4 flex items-center">
                <span class="w-2 h-2 rounded-full bg-yellow-500 mr-2"></span>
                Emergency Contact
              </h3>
              <div class="grid grid-cols-1 md:grid-cols-3 gap-5">
                <div>
                  <label class="block text-xs font-semibold text-gray-700 mb-1.5">Contact Name <span class="text-red-500">*</span></label>
                  <input v-model="form.emergencyContactName" @input="form.emergencyContactName = toTitleCase($event.target.value)" type="text" required class="w-full px-4 py-2.5 border border-gray-300 rounded-xl focus:border-[#00a67e] focus:ring-1 focus:ring-[#00a67e] outline-none transition-all text-sm" placeholder="Full Name" />
                </div>
                <div>
                  <label class="block text-xs font-semibold text-gray-700 mb-1.5">Relationship <span class="text-red-500">*</span></label>
                  <input v-model="form.emergencyContactRel" @input="form.emergencyContactRel = $event.target.value.charAt(0).toUpperCase() + $event.target.value.slice(1)" type="text" required class="w-full px-4 py-2.5 border border-gray-300 rounded-xl focus:border-[#00a67e] focus:ring-1 focus:ring-[#00a67e] outline-none transition-all text-sm" placeholder="e.g. Spouse, Parent" />
                </div>
                <div>
                  <label class="block text-xs font-semibold text-gray-700 mb-1.5">Contact Number <span class="text-red-500">*</span></label>
                  <input v-model="form.emergencyContactNumber" @input="form.emergencyContactNumber = form.emergencyContactNumber.replace(/[^0-9+\s-]/g, '')" type="text" required class="w-full px-4 py-2.5 border border-gray-300 rounded-xl focus:border-[#00a67e] focus:ring-1 focus:ring-[#00a67e] outline-none transition-all text-sm" placeholder="+63 912 345 6789" />
                </div>
              </div>
            </section>

          </form>
        </div>

        <!-- Footer -->
        <div class="px-6 md:px-8 py-4 border-t border-gray-100 bg-white shrink-0 flex items-center justify-end gap-3">
          <button type="button" @click="$emit('close')" :disabled="isSubmitting" class="px-5 py-2.5 text-sm font-bold text-gray-600 hover:text-gray-800 hover:bg-gray-100 rounded-xl transition-colors disabled:opacity-50">
            Cancel
          </button>
          <button type="submit" form="admitForm" :disabled="isSubmitting" class="px-6 py-2.5 bg-[#00a67e] hover:bg-[#008a61] text-white text-sm font-bold rounded-xl transition-colors shadow-sm flex items-center space-x-2 disabled:opacity-70 disabled:cursor-not-allowed">
            <svg v-if="isSubmitting" class="animate-spin h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
              <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
              <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
            </svg>
            <UserPlus v-else :size="18" />
            <span>{{ isSubmitting ? 'Saving...' : (patientToEdit ? 'Save Changes' : 'Admit Patient') }}</span>
          </button>
        </div>
      </div>
    </div>
  </transition>
  </Teleport>

  <!-- Separate Form: Edit Medical Information Modal (Requirement 2.3) -->
  <Teleport to="body">
    <transition
      enter-active-class="transition duration-200 ease-out"
      enter-from-class="opacity-0 scale-95"
      enter-to-class="opacity-100 scale-100"
      leave-active-class="transition duration-150 ease-in"
      leave-from-class="opacity-100 scale-100"
      leave-to-class="opacity-0 scale-95"
    >
      <div v-if="showMedicalModal" class="fixed inset-0 z-[70] flex items-center justify-center p-4 sm:p-6">
        <!-- Backdrop -->
        <div class="fixed inset-0 bg-gray-900/50 backdrop-blur-sm" @click="closeMedicalModal"></div>

        <!-- Modal Box -->
        <div class="bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] flex flex-col relative z-10 overflow-hidden border border-gray-100">
          <!-- Header -->
          <div class="px-6 py-5 border-b border-gray-100 flex items-center justify-between bg-white shrink-0">
            <div class="flex items-center space-x-3">
              <div class="w-10 h-10 rounded-full bg-emerald-50 text-[#00a67e] flex items-center justify-center">
                <Stethoscope :size="20" />
              </div>
              <div>
                <h2 class="text-lg font-bold text-gray-800">Edit Medical Information</h2>
                <p class="text-xs text-gray-500 mt-0.5">
                  Patient: <strong class="text-gray-700 font-semibold">{{ patientToEdit?.name || form.name }}</strong>
                  <span v-if="patientToEdit?.id" class="ml-1 text-gray-400">({{ patientToEdit.id }})</span>
                </p>
              </div>
            </div>
            <button
              type="button"
              @click="closeMedicalModal"
              class="text-gray-400 hover:text-gray-600 transition-colors p-2 rounded-full hover:bg-gray-100 cursor-pointer"
            >
              <X :size="20" />
            </button>
          </div>

          <!-- Scrollable Form Body -->
          <div class="px-6 py-6 overflow-y-auto flex-1 bg-gray-50/40 custom-scrollbar space-y-5">
            <!-- Success Banner -->
            <div
              v-if="medicalSuccessMessage"
              class="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 flex items-center space-x-2.5 text-xs font-semibold animate-fadeIn"
            >
              <CheckCircle2 :size="18" class="text-emerald-600 shrink-0" />
              <span>{{ medicalSuccessMessage }}</span>
            </div>

            <!-- Medical Form -->
            <form id="medicalInfoForm" @submit.prevent="handleSaveMedicalInfo" class="space-y-5">
              <!-- Attending Physician -->
              <div>
                <label class="block text-xs font-semibold text-gray-700 mb-1.5">
                  Attending Physician <span class="text-red-500">*</span>
                </label>
                <select
                  v-model="medicalForm.physician"
                  required
                  class="w-full px-4 py-2.5 border border-gray-300 rounded-xl focus:border-[#00a67e] focus:ring-1 focus:ring-[#00a67e] outline-none transition-all text-sm bg-white"
                >
                  <option value="" disabled>Select Attending Physician</option>
                  <option v-for="doctor in doctors" :key="doctor.id" :value="doctor.name">
                    {{ doctor.name }}
                  </option>
                </select>
              </div>

              <!-- Chief Complaint (Symptoms) -->
              <div>
                <label class="block text-xs font-semibold text-gray-700 mb-1.5">
                  Chief Complaint (Symptoms) <span class="text-red-500">*</span>
                </label>
                <input
                  v-model="medicalForm.chiefComplaint"
                  @input="medicalForm.chiefComplaint = $event.target.value.charAt(0).toUpperCase() + $event.target.value.slice(1)"
                  type="text"
                  required
                  class="w-full px-4 py-2.5 border border-gray-300 rounded-xl focus:border-[#00a67e] focus:ring-1 focus:ring-[#00a67e] outline-none transition-all text-sm"
                  placeholder="e.g. Severe headache, Fever"
                />
              </div>

              <!-- Primary Admitting Diagnosis -->
              <div>
                <label class="block text-xs font-semibold text-gray-700 mb-1.5">
                  Primary Admitting Diagnosis <span class="text-red-500">*</span>
                </label>
                <input
                  v-model="medicalForm.condition"
                  @input="medicalForm.condition = $event.target.value.charAt(0).toUpperCase() + $event.target.value.slice(1)"
                  type="text"
                  required
                  class="w-full px-4 py-2.5 border border-gray-300 rounded-xl focus:border-[#00a67e] focus:ring-1 focus:ring-[#00a67e] outline-none transition-all text-sm"
                  placeholder="e.g. Dengue Fever"
                />
              </div>

              <!-- Co-morbidities (Underlying Conditions) -->
              <div>
                <label class="block text-xs font-semibold text-gray-700 mb-1.5">
                  Co-morbidities (Underlying Conditions)
                </label>
                <input
                  v-model="medicalForm.comorbidities"
                  @input="medicalForm.comorbidities = $event.target.value.charAt(0).toUpperCase() + $event.target.value.slice(1)"
                  type="text"
                  class="w-full px-4 py-2.5 border border-gray-300 rounded-xl focus:border-[#00a67e] focus:ring-1 focus:ring-[#00a67e] outline-none transition-all text-sm"
                  placeholder="e.g. Hypertension, Type 2 Diabetes"
                />
              </div>

              <!-- Physical Metrics: Height, Weight, Blood Type -->
              <div class="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label class="block text-xs font-semibold text-gray-700 mb-1.5">Height (cm)</label>
                  <input
                    v-model.number="medicalForm.height"
                    type="number"
                    step="0.1"
                    min="0"
                    class="w-full px-4 py-2.5 border border-gray-300 rounded-xl focus:border-[#00a67e] focus:ring-1 focus:ring-[#00a67e] outline-none transition-all text-sm"
                    placeholder="e.g. 170"
                  />
                </div>
                <div>
                  <label class="block text-xs font-semibold text-gray-700 mb-1.5">Weight (kg)</label>
                  <input
                    v-model.number="medicalForm.weight"
                    type="number"
                    step="0.1"
                    min="0"
                    class="w-full px-4 py-2.5 border border-gray-300 rounded-xl focus:border-[#00a67e] focus:ring-1 focus:ring-[#00a67e] outline-none transition-all text-sm"
                    placeholder="e.g. 65.5"
                  />
                </div>
                <div>
                  <label class="block text-xs font-semibold text-gray-700 mb-1.5">Blood Type</label>
                  <select
                    v-model="medicalForm.bloodType"
                    class="w-full px-4 py-2.5 border border-gray-300 rounded-xl focus:border-[#00a67e] focus:ring-1 focus:ring-[#00a67e] outline-none transition-all text-sm bg-white"
                  >
                    <option value="">Select Blood Type</option>
                    <option value="A+">A+</option>
                    <option value="A-">A-</option>
                    <option value="B+">B+</option>
                    <option value="B-">B-</option>
                    <option value="AB+">AB+</option>
                    <option value="AB-">AB-</option>
                    <option value="O+">O+</option>
                    <option value="O-">O-</option>
                  </select>
                </div>
              </div>

              <!-- Known Allergies -->
              <div>
                <label class="block text-xs font-semibold text-gray-700 mb-1.5">
                  Known Allergies
                </label>
                <input
                  v-model="medicalForm.allergies"
                  type="text"
                  class="w-full px-4 py-2.5 border border-gray-300 rounded-xl focus:border-[#00a67e] focus:ring-1 focus:ring-[#00a67e] outline-none transition-all text-sm"
                  placeholder="e.g. Penicillin, Peanuts, Seafood"
                />
              </div>
            </form>
          </div>

          <!-- Footer -->
          <div class="px-6 py-4 border-t border-gray-100 bg-white shrink-0 flex items-center justify-end gap-3">
            <button
              type="button"
              @click="closeMedicalModal"
              :disabled="isSavingMedical"
              class="px-5 py-2.5 text-sm font-bold text-gray-600 hover:text-gray-800 hover:bg-gray-100 rounded-xl transition-colors disabled:opacity-50 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              form="medicalInfoForm"
              :disabled="isSavingMedical"
              class="px-6 py-2.5 bg-[#00a67e] hover:bg-[#008a61] text-white text-sm font-bold rounded-xl transition-colors shadow-sm flex items-center space-x-2 disabled:opacity-70 disabled:cursor-not-allowed cursor-pointer"
            >
              <svg v-if="isSavingMedical" class="animate-spin h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              <Save v-else :size="16" />
              <span>{{ isSavingMedical ? 'Saving Medical Info...' : 'Update Medical Information' }}</span>
            </button>
          </div>
        </div>
      </div>
    </transition>
  </Teleport>
</template>

<script setup>

import { ref, watch, computed, onMounted } from 'vue';
import { useDataStore } from '@/stores/dataStore';

import { UserPlus, X, Clock, Stethoscope, Edit2, Save, CheckCircle2 } from 'lucide-vue-next';
import { formatForDateTimeLocal, getNowDateTimeLocal, getTodayStartISO } from '@/utils/dateFormatter';

const props = defineProps({
  show: {
    type: Boolean,
    default: false
  },
  patientToEdit: {
    type: Object,
    default: null
  },
  openMedicalFirst: {
    type: Boolean,
    default: false
  }
});

const emit = defineEmits(['close', 'admitted', 'updated']);
const dataStore = useDataStore();

const isSubmitting = ref(false);

onMounted(async () => {
  if (!dataStore.wards || dataStore.wards.length === 0) {
    await dataStore.fetchWards();
  }
});

// Watch modal visibility to refresh admissionDate to exact current time when opening for new patient
watch(() => props.show, (isOpen) => {
  if (isOpen) {
    if (!props.patientToEdit) {
      resetForm();
      form.value.admissionDate = getNowDateTimeLocal();
    } else if (props.openMedicalFirst) {
      openMedicalModal();
    }
  } else {
    closeMedicalModal();
  }
});

const availableWardsForAdmission = computed(() => {
  if (dataStore.wards && dataStore.wards.length > 0) {
    return dataStore.wards.filter(w => w.status === 'Active');
  }
  return [
    { id: 1, name: 'Emergency', bed_capacity: 8, available_beds: 8, occupied_beds: 0 },
    { id: 2, name: 'Male Ward', bed_capacity: 8, available_beds: 8, occupied_beds: 0 },
    { id: 3, name: 'Female Ward', bed_capacity: 8, available_beds: 8, occupied_beds: 0 },
    { id: 4, name: 'Pedia Respi Ward', bed_capacity: 8, available_beds: 8, occupied_beds: 0 },
    { id: 5, name: 'Pedia Gastro Ward', bed_capacity: 8, available_beds: 8, occupied_beds: 0 },
    { id: 6, name: 'Male Dengue Ward', bed_capacity: 8, available_beds: 8, occupied_beds: 0 },
    { id: 7, name: 'Female Dengue Ward', bed_capacity: 8, available_beds: 8, occupied_beds: 0 },
    { id: 8, name: 'Male Surgical Ward', bed_capacity: 8, available_beds: 8, occupied_beds: 0 },
    { id: 9, name: 'Female Surgical Ward', bed_capacity: 8, available_beds: 8, occupied_beds: 0 },
    { id: 10, name: 'OB Ward', bed_capacity: 8, available_beds: 8, occupied_beds: 0 },
  ];
});

function isClinicWard(ward) {
  if (!ward) return false;
  const name = typeof ward === 'string' ? ward : ward.name;
  return String(name || '').trim().toLowerCase() === 'clinic';
}

function isCurrentPatientWard(wardName) {
  return props.patientToEdit && props.patientToEdit.ward === wardName;
}

function isWardFullForAdmission(ward) {
  if (isClinicWard(ward)) return false;
  if (isCurrentPatientWard(ward.name)) return false;
  return ward.available_beds <= 0 || ward.is_full;
}

const selectedWardDetails = computed(() => {
  if (!form.value.ward) return null;
  return (dataStore.wards || []).find(w => w.name === form.value.ward);
});

// Get list of doctors for the dropdown
const doctors = computed(() => {
  return dataStore.users.filter((u) => u.role === 'Doctor' && u.status === 'Active');
});

// Strict backdate prevention: minimum selectable date is start of today (00:00)
const minAdmissionDate = computed(() => {
  return getTodayStartISO();
});

function validateAdmissionDate() {
  if (form.value.admissionDate && form.value.admissionDate < minAdmissionDate.value) {
    form.value.admissionDate = getNowDateTimeLocal();
    alert('Dili pwedi ang backdate sa Admission Date & Time. Palihug pagpili og petsa karon o sa umaabot.');
  }
}

function parseNameParts(fullName) {
  if (!fullName) return { first: '', middle: '', last: '' };
  const parts = fullName.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 1) return { first: parts[0], middle: '', last: '' };
  if (parts.length === 2) return { first: parts[0], middle: '', last: parts[1] };
  return {
    first: parts[0],
    middle: parts.slice(1, -1).join(' '),
    last: parts[parts.length - 1]
  };
}

const form = ref({
  firstName: '',
  middleName: '',
  lastName: '',
  name: '',
  dob: '',
  age: null,
  gender: '',
  contactNumber: '',
  address: '',

  physician: '',
  condition: '',
  height: null,
  weight: null,
  bloodType: '',
  allergies: [],

  ward: '',
  admissionDate: getNowDateTimeLocal(),
  admissionType: 'Emergency',

  emergencyContactName: '',
  emergencyContactRel: '',
  emergencyContactNumber: ''
});

watch(() => props.patientToEdit, (newVal) => {
  if (newVal) {
    const parsed = parseNameParts(newVal.name);
    const fName = newVal.firstName || parsed.first;
    const mName = newVal.middleName || parsed.middle;
    const lName = newVal.lastName || parsed.last;
    form.value = {
      firstName: fName,
      middleName: mName,
      lastName: lName,
      name: newVal.name || [fName, mName, lName].filter(Boolean).join(' '),
      dob: newVal.dob || '',
      age: newVal.age || null,
      gender: newVal.gender || '',
      contactNumber: newVal.contactNumber || '',
      address: newVal.address || '',
      physician: newVal.physician || '',
      chiefComplaint: newVal.chiefComplaint || '',
      condition: newVal.condition || '',
      comorbidities: newVal.comorbidities || '',
      height: newVal.height || null,
      weight: newVal.weight || null,
      bloodType: newVal.bloodType || '',
      allergies: newVal.allergies ? newVal.allergies.split(',').map(s => s.trim()).filter(s => s !== '') : [],
      ward: newVal.admissionType === 'Check Up Only' ? 'N/A' : (newVal.ward || ''),
      admissionDate: formatForDateTimeLocal(newVal.admissionDate),
      admissionType: newVal.admissionType || 'Emergency',
      emergencyContactName: newVal.emergencyContactName || '',
      emergencyContactRel: newVal.emergencyContactRel || '',
      emergencyContactNumber: newVal.emergencyContactNumber || ''
    };
  } else {
    resetForm();
  }
}, { immediate: true });

// Requirement 4.3: When Check Up Only is selected, room assignment is automatically N/A
watch(() => form.value.admissionType, (newType) => {
  if (newType === 'Check Up Only') {
    form.value.ward = 'N/A';
  } else if (form.value.ward === 'N/A') {
    form.value.ward = '';
  }
});

// Auto-calculate Age based on Date of Birth (DOB)
watch(() => form.value.dob, (newDob) => {
  if (!newDob) return;
  const today = new Date();
  const birthDate = new Date(newDob);
  let age = today.getFullYear() - birthDate.getFullYear();
  const m = today.getMonth() - birthDate.getMonth();
  if (m < 0 || (m === 0 && today.getDate() < birthDate.getDate())) {
    age--;
  }
  form.value.age = age >= 0 ? age : 0;
});

async function handleSubmit() {
  if (!form.value.gender) return;

  // Strict validation: disallow backdated admission dates
  if (form.value.admissionDate && form.value.admissionDate < minAdmissionDate.value) {
    form.value.admissionDate = getNowDateTimeLocal();
    alert('Dili pwedi ang backdate sa Admission Date & Time. Palihug pagpili og petsa karon o sa umaabot.');
    return;
  }

  isSubmitting.value = true;

  try {
    const isCheckUpOnly = form.value.admissionType === 'Check Up Only';
    const fullName = [form.value.firstName, form.value.middleName, form.value.lastName].filter(Boolean).join(' ');
    const patientData = {
      ...form.value,
      name: fullName,
      ward: isCheckUpOnly ? 'N/A' : form.value.ward,
      room_number: isCheckUpOnly ? 'N/A' : (form.value.room_number || form.value.ward),
      bed_number: isCheckUpOnly ? 'N/A' : (form.value.bed_number || null),
      allergies: Array.isArray(form.value.allergies) ? form.value.allergies.join(', ') : form.value.allergies,
      age: form.value.age || 0,
      height: form.value.height || undefined,
      weight: form.value.weight || undefined
    };

    if (props.patientToEdit) {
      await dataStore.updatePatient(props.patientToEdit.id, patientData);
      emit('updated', { ...props.patientToEdit, ...patientData });
    } else {
      const newPatient = {
        id: `P${String(dataStore.patients.length + 1).padStart(3, '0')}`,
        ...patientData,
        status: 'Active'
      };
      await dataStore.addPatient(newPatient);
      emit('admitted', newPatient);
    }

    resetForm();
    emit('close');
  } catch (error) {
    console.error("Error saving patient:", error);
  } finally {
    isSubmitting.value = false;
  }
}

function resetForm() {
  form.value = {
    firstName: '',
    middleName: '',
    lastName: '',
    name: '',
    dob: '',
    age: null,
    gender: '',
    contactNumber: '',
    address: '',
    physician: '',
    chiefComplaint: '',
    condition: '',
    comorbidities: '',
    height: null,
    weight: null,
    bloodType: '',
    allergies: [],
    ward: '',
    admissionDate: getNowDateTimeLocal(),
    admissionType: 'Emergency',
    emergencyContactName: '',
    emergencyContactRel: '',
    emergencyContactNumber: ''
  };
}

function toTitleCase(str) {
  if (!str) return '';
  return str.split(' ').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');
}

// Separate Medical Information Form Logic (Requirement 2.3)
const showMedicalModal = ref(false);
const isSavingMedical = ref(false);
const medicalSuccessMessage = ref('');

const medicalForm = ref({
  physician: '',
  chiefComplaint: '',
  condition: '',
  comorbidities: '',
  height: null,
  weight: null,
  bloodType: '',
  allergies: ''
});

function openMedicalModal() {
  const p = props.patientToEdit;
  medicalForm.value = {
    physician: form.value.physician || (p && p.physician) || '',
    chiefComplaint: form.value.chiefComplaint || (p && p.chiefComplaint) || '',
    condition: form.value.condition || (p && p.condition) || '',
    comorbidities: form.value.comorbidities || (p && p.comorbidities) || '',
    height: form.value.height !== null && form.value.height !== undefined ? form.value.height : (p && p.height !== null ? p.height : null),
    weight: form.value.weight !== null && form.value.weight !== undefined ? form.value.weight : (p && p.weight !== null ? p.weight : null),
    bloodType: form.value.bloodType || (p && p.bloodType) || '',
    allergies: Array.isArray(form.value.allergies) 
      ? form.value.allergies.join(', ') 
      : (form.value.allergies || (p && (p.allergies || p.otherAllergies)) || '')
  };
  medicalSuccessMessage.value = '';
  showMedicalModal.value = true;
}

function closeMedicalModal() {
  showMedicalModal.value = false;
  medicalSuccessMessage.value = '';
}

async function handleSaveMedicalInfo() {
  if (!props.patientToEdit) return;

  if (!medicalForm.value.physician) {
    alert('Please select an Attending Physician.');
    return;
  }
  if (!medicalForm.value.chiefComplaint) {
    alert('Please provide the Chief Complaint (Symptoms).');
    return;
  }
  if (!medicalForm.value.condition) {
    alert('Please provide the Primary Admitting Diagnosis.');
    return;
  }

  isSavingMedical.value = true;
  try {
    const updates = {
      physician: medicalForm.value.physician,
      chiefComplaint: medicalForm.value.chiefComplaint,
      condition: medicalForm.value.condition,
      comorbidities: medicalForm.value.comorbidities || null,
      height: medicalForm.value.height ? parseFloat(medicalForm.value.height) : null,
      weight: medicalForm.value.weight ? parseFloat(medicalForm.value.weight) : null,
      bloodType: medicalForm.value.bloodType || null,
      allergies: medicalForm.value.allergies || null,
      otherAllergies: medicalForm.value.allergies || null
    };

    await dataStore.updatePatient(props.patientToEdit.id, updates);

    // Sync back to main registration form state
    form.value.physician = updates.physician;
    form.value.chiefComplaint = updates.chiefComplaint;
    form.value.condition = updates.condition;
    form.value.comorbidities = updates.comorbidities || '';
    form.value.height = updates.height;
    form.value.weight = updates.weight;
    form.value.bloodType = updates.bloodType || '';
    form.value.allergies = updates.allergies ? updates.allergies.split(',').map(s => s.trim()).filter(Boolean) : [];

    // Update patientToEdit object properties
    Object.assign(props.patientToEdit, updates);

    medicalSuccessMessage.value = 'Medical information updated successfully!';
    emit('updated', { ...props.patientToEdit, ...updates });

    setTimeout(() => {
      closeMedicalModal();
    }, 1200);
  } catch (error) {
    console.error('Failed to update medical information:', error);
    alert('Failed to update medical information. Please try again.');
  } finally {
    isSavingMedical.value = false;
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
