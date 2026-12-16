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
        <div ref="formBodyRef" class="px-6 md:px-8 py-6 overflow-y-auto flex-1 bg-gray-50/30 custom-scrollbar">
          <!-- Error Message (matches User Management duplicate/validation feedback) -->
          <div v-if="errorMessage" class="mb-6 p-4 rounded-xl bg-red-50 border border-red-200 flex items-start space-x-3">
            <span class="text-red-600 font-bold shrink-0">Error:</span>
            <span class="text-red-700 text-sm font-medium leading-relaxed">{{ errorMessage }}</span>
          </div>
          <form id="admitForm" @submit.prevent="handleSubmit(false)" class="space-y-8">
            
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
                  <label class="block text-xs font-semibold text-gray-700 mb-1.5">Date of Birth <span v-if="!patientToEdit" class="text-red-500">*</span></label>
                  <input v-model="form.dob" type="date" :required="!patientToEdit" class="w-full px-4 py-2.5 border border-gray-300 rounded-xl focus:border-[#00a67e] focus:ring-1 focus:ring-[#00a67e] outline-none transition-all text-sm" />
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
              <!-- Tier 1: Hard Block — Exact Duplicate Identity (Full Name + Birthdate + Gender) -->
              <div v-if="liveDuplicateWarning" class="mt-4 p-3.5 rounded-xl bg-red-50 border border-red-200 flex items-start space-x-2.5 text-xs text-red-800">
                <span class="font-bold text-red-600 shrink-0">Duplicate Patient:</span>
                <span class="font-medium leading-relaxed">{{ liveDuplicateWarning }}</span>
              </div>
              <!-- Tier 2: Soft Warning — Same Full Name (Different Birthdate or Gender) -->
              <div v-else-if="liveSameNameMatches.length > 0" class="mt-4 p-3.5 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900 space-y-1.5">
                <div class="flex items-start space-x-2">
                  <span class="font-bold text-amber-700 shrink-0">Possible Duplicate Name:</span>
                  <span class="font-medium leading-relaxed">
                    {{ liveSameNameMatches.length === 1 ? 'An existing patient record has' : `${liveSameNameMatches.length} existing patient records have` }}
                    the same full name with a different birthdate or gender. If this is a different person, you will be asked to confirm before saving.
                  </span>
                </div>
                <ul class="pl-4 list-disc space-y-0.5 text-[11px] text-amber-800">
                  <li v-for="m in liveSameNameMatches.slice(0, 3)" :key="m.id">
                    <strong>{{ m.name }}</strong> — Birthdate: {{ m.dob || 'N/A' }}, Gender: {{ m.gender || 'N/A' }} ({{ m.status }})
                  </li>
                  <li v-if="liveSameNameMatches.length > 3" class="italic">
                    ...and {{ liveSameNameMatches.length - 3 }} more matching record(s)
                  </li>
                </ul>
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
                      Chief Complaint: {{ form.chiefComplaint || 'None Reported' }}<span v-if="form.chiefComplaintDetails"> ({{ form.chiefComplaintDetails }})</span> · Additional Diagnosis: {{ form.comorbidities || 'None' }} · Symptoms: {{ form.symptoms || 'None Reported' }}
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
                <div class="md:col-span-2 space-y-2.5">
                  <MedicalTermSelect
                    v-model="form.chiefComplaint"
                    :options="dataStore.medicalTerms.chief_complaints"
                    term-type="chief_complaint"
                    label="Chief Complaint"
                    placeholder="Select chief complaint"
                    :required="true"
                  />
                  <div>
                    <label class="block text-[11px] font-medium text-gray-500 mb-1">
                      Additional Complaint Details <span class="text-gray-400">(Optional — e.g. duration, location of pain)</span>
                    </label>
                    <input
                      v-model="form.chiefComplaintDetails"
                      type="text"
                      maxlength="500"
                      class="w-full px-3.5 py-2 border border-gray-200 rounded-xl focus:border-[#00a67e] focus:ring-1 focus:ring-[#00a67e] outline-none transition-all text-xs bg-white"
                      placeholder="e.g. 3 days duration, right lower quadrant"
                    />
                  </div>
                </div>
                <div class="md:col-span-2">
                  <MedicalTermSelect
                    v-model="form.condition"
                    :options="dataStore.medicalTerms.diagnoses"
                    term-type="diagnosis"
                    label="Primary Admitting Diagnosis"
                    placeholder="Select primary admitting diagnosis"
                    :required="true"
                    helper-text="Encode based on the attending physician's documented assessment."
                  />
                </div>
                <div class="md:col-span-2">
                  <MedicalTermSelect
                    v-model="form.comorbidities"
                    :options="dataStore.medicalTerms.diagnoses"
                    term-type="diagnosis"
                    label="Additional Diagnosis (Co-morbidities)"
                    placeholder="Select additional diagnosis"
                    :multiple="true"
                    none-label="None"
                    helper-text="Shared with Primary Admitting Diagnosis master list. Select 'None' if no additional diagnoses."
                  />
                </div>
                <div class="md:col-span-2">
                  <MedicalTermSelect
                    v-model="form.symptoms"
                    :options="dataStore.medicalTerms.symptoms"
                    term-type="symptom"
                    label="Symptoms"
                    placeholder="Select symptoms"
                    :multiple="true"
                    none-label="None Reported"
                  />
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
              <div class="flex items-center justify-between gap-2 mb-4 flex-wrap">
                <h3 class="text-sm font-bold text-gray-800 uppercase tracking-wider flex items-center">
                  <span class="w-2 h-2 rounded-full bg-green-500 mr-2"></span>
                  Room Information
                </h3>
                <span
                  v-if="patientToEdit"
                  class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold bg-gray-100 text-gray-600 border border-gray-200"
                >
                  <Lock :size="12" class="text-gray-500" />
                  <span>Read-Only</span>
                </span>
              </div>

              <!-- Read-Only Display in Edit Patient Mode -->
              <div v-if="patientToEdit" class="space-y-3">
                <div class="grid grid-cols-1 md:grid-cols-3 gap-4 bg-gray-50/90 p-4 rounded-xl border border-dashed border-gray-300">
                  <div class="bg-white/80 p-3.5 rounded-xl border border-gray-200/90 select-none">
                    <div class="flex items-center justify-between mb-1">
                      <span class="text-[11px] font-semibold text-gray-500 uppercase tracking-wide">Admission Type</span>
                      <Lock :size="12" class="text-gray-400 shrink-0" />
                    </div>
                    <p class="text-sm font-bold text-gray-700">
                      {{ patientToEdit.admissionType || form.admissionType || 'Emergency' }}
                    </p>
                  </div>

                  <div class="bg-white/80 p-3.5 rounded-xl border border-gray-200/90 select-none">
                    <div class="flex items-center justify-between mb-1">
                      <span class="text-[11px] font-semibold text-gray-500 uppercase tracking-wide">Assigned Ward</span>
                      <Lock :size="12" class="text-gray-400 shrink-0" />
                    </div>
                    <span
                      class="inline-flex items-center justify-center px-2.5 py-0.5 rounded-full text-xs font-bold"
                      :class="!patientToEdit.ward || patientToEdit.ward === 'N/A' ? 'bg-gray-100 text-gray-500' : 'bg-[#e6f4f1] text-[#00a67e]'"
                    >
                      {{ patientToEdit.ward || 'Unassigned' }}
                    </span>
                  </div>

                  <div class="bg-white/80 p-3.5 rounded-xl border border-gray-200/90 select-none">
                    <div class="flex items-center justify-between mb-1">
                      <span class="text-[11px] font-semibold text-gray-500 uppercase tracking-wide">Admission Date and Time</span>
                      <Lock :size="12" class="text-gray-400 shrink-0" />
                    </div>
                    <p class="text-sm font-bold text-gray-700">
                      {{ formatDateTime(patientToEdit.admissionDate) }}
                    </p>
                  </div>
                </div>

                <div class="flex items-start gap-2 px-3.5 py-2.5 rounded-xl bg-amber-50/70 border border-amber-200/80 text-xs text-amber-800 font-medium">
                  <Lock :size="14" class="shrink-0 mt-0.5 text-amber-600" />
                  <span>To update room information, please use the Edit Room Information option in Patient Details.</span>
                </div>
              </div>

              <!-- Editable Inputs in New Patient Admission Mode -->
              <div v-else class="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div>
                  <div class="flex items-center justify-between mb-1.5">
                    <label class="block text-xs font-semibold text-gray-700">
                      Admission Date &amp; Time <span class="text-red-500">*</span>
                    </label>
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
                  </select>
                </div>
                <div class="md:col-span-2">
                  <div class="flex items-center justify-between mb-1.5">
                    <label class="block text-xs font-semibold text-gray-700">
                      Ward / Section <span class="text-red-500">*</span>
                    </label>
                    <span v-if="selectedWardDetails && !isClinicWard(selectedWardDetails)" class="text-[11px] font-bold" :class="selectedWardDetails.available_beds > 0 ? 'text-emerald-600' : 'text-red-500'">
                      {{ selectedWardDetails.available_beds }} / {{ selectedWardDetails.bed_capacity }} Beds Available
                    </span>
                    <span v-else-if="selectedWardDetails && isClinicWard(selectedWardDetails)" class="text-[11px] font-bold text-blue-600">
                      Consultation Only (No Beds)
                    </span>
                  </div>

                  <div>
                    <select v-model="form.ward" required class="w-full px-4 py-2.5 border border-gray-300 rounded-xl focus:border-[#00a67e] focus:ring-1 focus:ring-[#00a67e] outline-none transition-all text-sm bg-white">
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
                      ⚠️ This ward is at full occupancy. Please select another ward with available beds.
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
              <!-- Chief Complaint -->
              <div class="space-y-2.5">
                <MedicalTermSelect
                  v-model="medicalForm.chiefComplaint"
                  :options="dataStore.medicalTerms.chief_complaints"
                  term-type="chief_complaint"
                  label="Chief Complaint"
                  placeholder="Select chief complaint"
                  :required="true"
                />
                <div>
                  <label class="block text-[11px] font-medium text-gray-500 mb-1">
                    Additional Complaint Details <span class="text-gray-400">(Optional — e.g. duration, location of pain)</span>
                  </label>
                  <input
                    v-model="medicalForm.chiefComplaintDetails"
                    type="text"
                    maxlength="500"
                    class="w-full px-3.5 py-2 border border-gray-200 rounded-xl focus:border-[#00a67e] focus:ring-1 focus:ring-[#00a67e] outline-none transition-all text-xs bg-white"
                    placeholder="e.g. 3 days duration, right lower quadrant"
                  />
                </div>
              </div>

              <!-- Primary Admitting Diagnosis -->
              <div>
                <MedicalTermSelect
                  v-model="medicalForm.condition"
                  :options="dataStore.medicalTerms.diagnoses"
                  term-type="diagnosis"
                  label="Primary Admitting Diagnosis"
                  placeholder="Select primary admitting diagnosis"
                  :required="true"
                  helper-text="Encode based on the attending physician's documented assessment."
                />
              </div>

              <!-- Additional Diagnosis (Co-morbidities) -->
              <div>
                <MedicalTermSelect
                  v-model="medicalForm.comorbidities"
                  :options="dataStore.medicalTerms.diagnoses"
                  term-type="diagnosis"
                  label="Additional Diagnosis (Co-morbidities)"
                  placeholder="Select additional diagnosis"
                  :multiple="true"
                  none-label="None"
                  helper-text="Shared with Primary Admitting Diagnosis master list. Select 'None' if no additional diagnoses."
                />
              </div>

              <!-- Symptoms -->
              <div>
                <MedicalTermSelect
                  v-model="medicalForm.symptoms"
                  :options="dataStore.medicalTerms.symptoms"
                  term-type="symptom"
                  label="Symptoms"
                  placeholder="Select symptoms"
                  :multiple="true"
                  none-label="None Reported"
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
import { useDialog } from '@/composables/useDialog';
import { useToast } from '@/composables/useToast';

const dialog = useDialog();
const toast = useToast();

import { UserPlus, X, Clock, Stethoscope, Edit2, Save, CheckCircle2, Lock } from 'lucide-vue-next';
import { formatDateTime, formatForDateTimeLocal, getNowDateTimeLocal, getTodayStartISO } from '@/utils/dateFormatter';
import MedicalTermSelect from '@/components/common/MedicalTermSelect.vue';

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
const errorMessage = ref('');
const formBodyRef = ref(null);

function normalizeIdentityName(firstName, middleName, lastName, fallbackFullName = '') {
  const joined = [firstName, middleName, lastName]
    .map((p) => String(p || '').trim())
    .filter(Boolean)
    .join(' ');
  const base = joined || String(fallbackFullName || '').trim();
  return base.replace(/\s+/g, ' ').trim().toLowerCase();
}

function normalizeIdentityDob(dob) {
  const str = String(dob || '').trim();
  if (!str) return '';
  return str.slice(0, 10);
}

const liveDuplicateWarning = computed(() => {
  const targetName = normalizeIdentityName(form.value.firstName, form.value.middleName, form.value.lastName);
  const targetDob = normalizeIdentityDob(form.value.dob);
  const targetGender = String(form.value.gender || '').trim().toLowerCase();

  if (!targetName || !targetDob || !targetGender) return '';

  // In edit mode, allow saving unrelated changes on legacy records unless the identity fields themselves were changed
  if (props.patientToEdit) {
    const origName = normalizeIdentityName(
      props.patientToEdit.firstName,
      props.patientToEdit.middleName,
      props.patientToEdit.lastName,
      props.patientToEdit.name
    );
    const origDob = normalizeIdentityDob(props.patientToEdit.dob);
    const origGender = String(props.patientToEdit.gender || '').trim().toLowerCase();
    if (targetName === origName && targetDob === origDob && targetGender === origGender) {
      return '';
    }
  }

  const allKnownPatients = [
    ...(dataStore.patients || []),
    ...(dataStore.outpatientHistory || [])
  ];

  const match = allKnownPatients.find((p) => {
    if (!p) return false;
    if (props.patientToEdit && String(p.id) === String(props.patientToEdit.id)) return false;
    const pName = normalizeIdentityName(p.firstName, p.middleName, p.lastName, p.name);
    const pDob = normalizeIdentityDob(p.dob);
    const pGender = String(p.gender || '').trim().toLowerCase();
    return pName === targetName && pDob === targetDob && pGender === targetGender;
  });

  if (!match) return '';

  const displayName = [form.value.firstName, form.value.middleName, form.value.lastName]
    .map((s) => String(s || '').trim())
    .filter(Boolean)
    .join(' ');
  const isDischarged = String(match.status || '').toLowerCase() === 'discharged';

  return isDischarged
    ? `A patient record for "${displayName}" (Birthdate: ${targetDob}, Gender: ${form.value.gender}) already exists as Discharged. Please use 'Ready for Readmission' under Records and Patient History instead of creating a duplicate record.`
    : `A patient record for "${displayName}" (Birthdate: ${targetDob}, Gender: ${form.value.gender}) already exists and is currently admitted. Duplicate patient registrations are not allowed.`;
});

const liveSameNameMatches = computed(() => {
  if (liveDuplicateWarning.value) return [];
  const firstClean = String(form.value.firstName || '').trim();
  const lastClean = String(form.value.lastName || '').trim();
  if (!firstClean || !lastClean) return [];

  const targetName = normalizeIdentityName(form.value.firstName, form.value.middleName, form.value.lastName);
  if (!targetName) return [];

  // In edit mode, only warn if the Full Name itself was changed
  if (props.patientToEdit) {
    const origName = normalizeIdentityName(
      props.patientToEdit.firstName,
      props.patientToEdit.middleName,
      props.patientToEdit.lastName,
      props.patientToEdit.name
    );
    if (targetName === origName) return [];
  }

  const allKnownPatients = [
    ...(dataStore.patients || []),
    ...(dataStore.outpatientHistory || [])
  ];

  const seenIds = new Set();
  const matches = [];
  for (const p of allKnownPatients) {
    if (!p) continue;
    const pid = String(p.id);
    if (seenIds.has(pid)) continue;
    if (props.patientToEdit && pid === String(props.patientToEdit.id)) continue;

    const pName = normalizeIdentityName(p.firstName, p.middleName, p.lastName, p.name);
    if (pName === targetName) {
      seenIds.add(pid);
      const displayName = [p.firstName, p.middleName, p.lastName]
        .map((s) => String(s || '').trim())
        .filter(Boolean)
        .join(' ') || p.name || 'Patient';
      const rawStatus = String(p.status || 'Admitted');
      const normalizedStatus = rawStatus.toLowerCase() === 'active'
        ? 'Admitted'
        : rawStatus.charAt(0).toUpperCase() + rawStatus.slice(1).toLowerCase();
      matches.push({
        id: p.id,
        name: displayName,
        dob: normalizeIdentityDob(p.dob) || 'N/A',
        gender: p.gender || 'N/A',
        status: normalizedStatus
      });
    }
  }
  return matches;
});

function formatSameNameConfirmDetails(matches) {
  const summary = (matches || [])
    .slice(0, 3)
    .map((m) => `${m.name} (Birthdate: ${m.dob || 'N/A'}, Gender: ${m.gender || 'N/A'} — ${m.status || 'Existing'})`)
    .join('; ');
  const extra = matches && matches.length > 3 ? ` (+${matches.length - 3} more)` : '';
  return summary + extra;
}

onMounted(async () => {
  if (!dataStore.wards || dataStore.wards.length === 0) {
    await dataStore.fetchWards();
  }
  await dataStore.fetchMedicalTerms();
});

// Watch modal visibility to refresh admissionDate to exact current time when opening for new patient
watch(() => props.show, (isOpen) => {
  errorMessage.value = '';
  if (isOpen) {
    if (!dataStore.medicalTerms.diagnoses || dataStore.medicalTerms.diagnoses.length === 0) {
      dataStore.fetchMedicalTerms();
    }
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
  const allowClinic = form.value.admissionType === 'Outpatient';
  if (dataStore.wards && dataStore.wards.length > 0) {
    return dataStore.wards.filter(w => w.status === 'Active' && (allowClinic || !isClinicWard(w)));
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
  if (typeof ward === 'object' && ward.is_clinic) return true;
  const name = typeof ward === 'string' ? ward : ward.name;
  const norm = String(name || '').trim().toLowerCase().replace(/\s+/g, ' ');
  return norm === 'clinic' || norm === 'clinic room' || norm === 'outpatient clinic' || norm.startsWith('clinic ');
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

// Strict backdate prevention for new admissions only: minimum selectable date is start of today (00:00)
const minAdmissionDate = computed(() => {
  if (props.patientToEdit) return undefined;
  return getTodayStartISO();
});

function validateAdmissionDate() {
  if (!props.patientToEdit && form.value.admissionDate && minAdmissionDate.value && form.value.admissionDate < minAdmissionDate.value) {
    form.value.admissionDate = getNowDateTimeLocal();
    dialog.warning({
      title: 'Invalid Admission Date',
      message: 'Backdating the Admission Date & Time is not allowed for new patients. Please select today or a future date.',
      confirmText: 'OK'
    });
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
  chiefComplaint: '',
  chiefComplaintDetails: '',
  condition: '',
  comorbidities: '',
  symptoms: '',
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
      chiefComplaintDetails: newVal.chiefComplaintDetails || '',
      condition: newVal.condition || '',
      comorbidities: newVal.comorbidities || '',
      symptoms: newVal.symptoms || '',
      height: newVal.height || null,
      weight: newVal.weight || null,
      bloodType: newVal.bloodType || '',
      allergies: newVal.allergies ? newVal.allergies.split(',').map(s => s.trim()).filter(s => s !== '') : [],
      ward: newVal.ward || '',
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

// Clear Clinic / Clinic Room if Admission Type changes away from Outpatient
watch(() => form.value.admissionType, (newType) => {
  if (newType !== 'Outpatient' && isClinicWard(form.value.ward)) {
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

// Clear top-level error message when user edits patient identity fields
watch(
  [() => form.value.firstName, () => form.value.middleName, () => form.value.lastName, () => form.value.dob, () => form.value.gender],
  () => {
    if (errorMessage.value) errorMessage.value = '';
  }
);

async function handleSubmit(confirmDuplicateName = false) {
  let isConfirmedSameName = confirmDuplicateName === true;
  errorMessage.value = '';
  if (!form.value.gender) return;

  if (!props.patientToEdit && !String(form.value.dob || '').trim()) {
    errorMessage.value = 'Date of Birth is required to prevent duplicate patient records.';
    formBodyRef.value?.scrollTo({ top: 0, behavior: 'smooth' });
    return;
  }

  if (liveDuplicateWarning.value) {
    errorMessage.value = liveDuplicateWarning.value;
    formBodyRef.value?.scrollTo({ top: 0, behavior: 'smooth' });
    toast.error('Duplicate Patient Detected', liveDuplicateWarning.value);
    return;
  }

  if (!isConfirmedSameName && liveSameNameMatches.value.length > 0) {
    const confirmed = await dialog.confirm({
      title: 'Possible Duplicate Patient Name',
      message: `A patient with the same full name already exists with a different birthdate or gender: ${formatSameNameConfirmDetails(liveSameNameMatches.value)}.`,
      description: 'Please confirm that this is a different individual before proceeding. If this is the same discharged patient returning, cancel and use "Ready for Readmission" instead.',
      confirmText: props.patientToEdit ? 'Yes, Save as Different Patient' : 'Yes, Admit as Different Patient',
      cancelText: 'Cancel & Review',
      variant: 'warning',
      showConfirmIcon: true
    });
    if (!confirmed) return;
    isConfirmedSameName = true;
  }

  if (!props.patientToEdit) {
    if (!String(form.value.chiefComplaint || '').trim()) {
      await dialog.warning({
        title: 'Required Field Missing',
        message: 'Please select a Chief Complaint from the dropdown.',
        confirmText: 'OK'
      });
      return;
    }
    if (!String(form.value.condition || '').trim()) {
      await dialog.warning({
        title: 'Required Field Missing',
        message: 'Please select a Primary Admitting Diagnosis from the dropdown.',
        confirmText: 'OK'
      });
      return;
    }
  }

  // Strict validation: disallow backdated admission dates for new patients
  if (!props.patientToEdit && form.value.admissionDate && minAdmissionDate.value && form.value.admissionDate < minAdmissionDate.value) {
    form.value.admissionDate = getNowDateTimeLocal();
    await dialog.warning({
      title: 'Invalid Admission Date',
      message: 'Backdating the Admission Date & Time is not allowed for new patients. Please select today or a future date.',
      confirmText: 'OK'
    });
    return;
  }

  isSubmitting.value = true;

  try {
    const fullName = [form.value.firstName, form.value.middleName, form.value.lastName].filter(Boolean).join(' ');

    if (props.patientToEdit) {
      // Strictly exclude Room Information fields (admissionType, ward, room_number, bed_number, admissionDate)
      // so general Edit Patient submissions can never overwrite room/admission assignments
      const {
        admissionType: _ignoredAdmissionType,
        ward: _ignoredWard,
        room_number: _ignoredRoomNumber,
        bed_number: _ignoredBedNumber,
        admissionDate: _ignoredAdmissionDate,
        ...editableFields
      } = form.value;

      const editPayload = {
        ...editableFields,
        name: fullName,
        allergies: Array.isArray(form.value.allergies) ? form.value.allergies.join(', ') : form.value.allergies,
        age: form.value.age || 0,
        height: form.value.height || undefined,
        weight: form.value.weight || undefined,
        confirmDuplicateName: isConfirmedSameName
      };

      const savedRecord = await dataStore.updatePatient(props.patientToEdit.id, editPayload);
      const savedName = savedRecord?.name
        || [savedRecord?.first_name, savedRecord?.middle_name, savedRecord?.last_name].filter(Boolean).join(' ')
        || fullName
        || 'Patient';
      toast.success(
        'Patient Information Updated Successfully',
        `${savedName}'s patient information has been successfully updated.`
      );
      emit('updated', { ...props.patientToEdit, ...editPayload });
    } else {
      const patientData = {
        ...form.value,
        name: fullName,
        ward: form.value.ward,
        room_number: form.value.room_number || form.value.ward,
        bed_number: form.value.bed_number || null,
        allergies: Array.isArray(form.value.allergies) ? form.value.allergies.join(', ') : form.value.allergies,
        age: form.value.age || 0,
        height: form.value.height || undefined,
        weight: form.value.weight || undefined,
        confirmDuplicateName: isConfirmedSameName
      };

      const newPatient = {
        id: `P${String(dataStore.patients.length + 1).padStart(3, '0')}`,
        ...patientData,
        status: 'Active'
      };
      const createdRecord = await dataStore.addPatient(newPatient);
      const savedName = createdRecord?.name
        || [createdRecord?.first_name, createdRecord?.middle_name, createdRecord?.last_name].filter(Boolean).join(' ')
        || fullName
        || 'Patient';
      toast.success(
        'Patient Admitted Successfully',
        `${savedName} has been successfully admitted and added to the patient registry.`
      );
      emit('admitted', newPatient);
    }

    resetForm();
    emit('close');
  } catch (error) {
    // Handle backend Tier-2 soft confirmation (HTTP 409) for same-name matches (including Discharged records not loaded in active list)
    if (error?.response?.status === 409 && error?.response?.data?.requires_confirmation && !isConfirmedSameName) {
      isSubmitting.value = false;
      const matches = Array.isArray(error.response.data.matching_patients) ? error.response.data.matching_patients : [];
      const confirmMsg = matches.length > 0
        ? `A patient with the same full name already exists in hospital records: ${formatSameNameConfirmDetails(matches)}.`
        : (error.response.data.message || 'A patient with the same full name already exists.');
      const confirmed = await dialog.confirm({
        title: 'Possible Duplicate Patient Name',
        message: confirmMsg,
        description: 'Please confirm that this is a different individual before proceeding. If this is the same discharged patient returning, cancel and use "Ready for Readmission" instead.',
        confirmText: props.patientToEdit ? 'Yes, Save as Different Patient' : 'Yes, Admit as Different Patient',
        cancelText: 'Cancel & Review',
        variant: 'warning',
        showConfirmIcon: true
      });
      if (confirmed) {
        await handleSubmit(true);
      }
      return;
    }

    console.error("Error saving patient:", error);
    const fieldErrors = error?.response?.data?.errors;
    const firstFieldError = fieldErrors
      ? Object.values(fieldErrors).flat().find(Boolean)
      : '';
    const serverMsg = firstFieldError || error?.response?.data?.message || '';
    const isDuplicate = Boolean(error?.response?.data?.duplicate_patient_id) ||
      (fieldErrors && Array.isArray(fieldErrors.duplicate) && fieldErrors.duplicate.length > 0);

    errorMessage.value = serverMsg || (props.patientToEdit
      ? 'Unable to update the patient information. Please try again.'
      : 'Unable to admit the patient. Please try again.');
    formBodyRef.value?.scrollTo({ top: 0, behavior: 'smooth' });

    toast.error(
      isDuplicate
        ? 'Duplicate Patient Detected'
        : (props.patientToEdit ? 'Patient Information Update Failed' : 'Patient Admission Failed'),
      errorMessage.value
    );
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
    chiefComplaintDetails: '',
    condition: '',
    comorbidities: '',
    symptoms: '',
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
  chiefComplaint: '',
  chiefComplaintDetails: '',
  condition: '',
  comorbidities: '',
  symptoms: '',
  height: null,
  weight: null,
  bloodType: ''
});

function openMedicalModal() {
  if (!dataStore.medicalTerms.diagnoses || dataStore.medicalTerms.diagnoses.length === 0) {
    dataStore.fetchMedicalTerms();
  }
  const p = props.patientToEdit;
  medicalForm.value = {
    chiefComplaint: form.value.chiefComplaint || (p && p.chiefComplaint) || '',
    chiefComplaintDetails: form.value.chiefComplaintDetails || (p && p.chiefComplaintDetails) || '',
    condition: form.value.condition || (p && p.condition) || '',
    comorbidities: form.value.comorbidities || (p && p.comorbidities) || '',
    symptoms: form.value.symptoms || (p && p.symptoms) || '',
    height: form.value.height !== null && form.value.height !== undefined ? form.value.height : (p && p.height !== null ? p.height : null),
    weight: form.value.weight !== null && form.value.weight !== undefined ? form.value.weight : (p && p.weight !== null ? p.weight : null),
    bloodType: form.value.bloodType || (p && p.bloodType) || ''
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

  if (!String(medicalForm.value.chiefComplaint || '').trim()) {
    await dialog.warning({
      title: 'Required Field Missing',
      message: 'Please select a Chief Complaint.',
      confirmText: 'OK'
    });
    return;
  }
  if (!String(medicalForm.value.condition || '').trim()) {
    await dialog.warning({
      title: 'Required Field Missing',
      message: 'Please select a Primary Admitting Diagnosis.',
      confirmText: 'OK'
    });
    return;
  }

  isSavingMedical.value = true;
  try {
    const updates = {
      chiefComplaint: medicalForm.value.chiefComplaint,
      chiefComplaintDetails: medicalForm.value.chiefComplaintDetails || null,
      condition: medicalForm.value.condition,
      comorbidities: medicalForm.value.comorbidities || null,
      symptoms: medicalForm.value.symptoms || null,
      height: medicalForm.value.height ? parseFloat(medicalForm.value.height) : null,
      weight: medicalForm.value.weight ? parseFloat(medicalForm.value.weight) : null,
      bloodType: medicalForm.value.bloodType || null
    };

    await dataStore.updatePatient(props.patientToEdit.id, updates);

    // Sync back to main registration form state
    form.value.chiefComplaint = updates.chiefComplaint;
    form.value.chiefComplaintDetails = updates.chiefComplaintDetails || '';
    form.value.condition = updates.condition;
    form.value.comorbidities = updates.comorbidities || '';
    form.value.symptoms = updates.symptoms || '';
    form.value.height = updates.height;
    form.value.weight = updates.weight;
    form.value.bloodType = updates.bloodType || '';

    // Update patientToEdit object properties
    Object.assign(props.patientToEdit, updates);

    const targetName = props.patientToEdit?.name || form.value.name || 'Patient';
    toast.success(
      'Medical Information Updated Successfully',
      `${targetName}'s medical information has been successfully updated.`
    );
    emit('updated', { ...props.patientToEdit, ...updates });
    closeMedicalModal();
  } catch (error) {
    console.error('Failed to update medical information:', error);
    toast.error(
      'Medical Information Update Failed',
      'Unable to update the medical information. Please try again.'
    );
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
