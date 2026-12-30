import { defineStore } from 'pinia';
import { ref } from 'vue';
import api from '@/utils/api';
import { useAuthStore } from './authStore';

export function getLocalDateStr(d = new Date()) {
  if (!d) d = new Date();
  const dateObj = typeof d === 'string' ? new Date(d) : d;
  if (isNaN(dateObj.getTime())) return '';
  const year = dateObj.getFullYear();
  const month = String(dateObj.getMonth() + 1).padStart(2, '0');
  const day = String(dateObj.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function normalizePhysicianName(name) {
  return String(name || '')
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/^dr\.?\s+/i, '')
    .replace(/\s+/g, ' ')
    .trim()
    .toLowerCase();
}

export const useDataStore = defineStore('data', () => {
  const patients = ref([]);
  const patientsLoaded = ref(false);
  const pendingPatientUpdates = ref([]);
  const prescriptions = ref([]);
  const mealAssignments = ref([]);
  const allMealAssignments = ref([]);
  const clinicalNutritionSettings = ref({
    defaults: {
      'Underweight': 2200,
      'Healthy Weight': 2000,
      'Overweight': 1800,
      'Obesity': 1600
    },
    status: 'provisional',
    min_limit: 1200,
    max_limit: 3000,
    status_label: 'Provisional values — pending clinical approval'
  });
  const dishes = ref([]);
  const menuCalendar = ref([]);
  const notifications = ref([]);
  const backflushHistory = ref([]);
  const users = ref([]);
  const activityLogs = ref([]);
  const settings = ref({
    daily_budget_limit: 150
  });
  const wards = ref([]);
  const outpatientHistory = ref([]);
  const medicalTerms = ref({
    chief_complaints: [],
    diagnoses: [],
    symptoms: []
  });
  const medicalOrderTemplates = ref([]);
  const medicalOrderCategories = ref([
    'Dietary Orders',
    'Food Restrictions',
    'Nutritional Support',
    'Fluid Management',
    'Patient Monitoring',
    'Meal Management',
    'Special Instructions'
  ]);
  const doctorFilterOptions = ref({
    diet_types: [],
    diagnoses: [],
    rooms_and_beds: [],
    allergy_statuses: ['With Recorded Allergies', 'No Known Allergies', 'Not Yet Recorded'],
    allergies: [],
    meta: {
      authorized_patient_count: 0,
      not_prescribed_count: 0,
      allergy_status_counts: {
        with_recorded: 0,
        no_known: 0,
        not_yet_recorded: 0
      }
    }
  });
  const departmentsByRole = ref({});
  const wardSummary = ref({
    total_wards: 0,
    active_wards: 0,
    inactive_wards: 0,
    total_hospital_beds: 0,
    total_occupied_beds: 0,
    total_available_beds: 0,
    overall_occupancy_rate: 0
  });

  // Inventory (Ingredients in DB)
  const inventory = ref([]);
  const allergenCategories = ref([]);
  const ingredientMappings = ref([]);
  const stockMovementLogs = ref([]);
  const purchaseOrders = ref([]);
  const purchaseFilterOptions = ref({
    ingredients: [],
    categories: [],
    purchase_types: [],
    meta: {
      total_records: 0,
      monthly_total: 0
    }
  });
  const targetAssignPatientId = ref(null);
  const targetAssignTimestamp = ref(0);
  const activeMealDate = ref(getLocalDateStr());

  function requestMealAssignment(patientId) {
    targetAssignPatientId.value = patientId;
    targetAssignTimestamp.value = Date.now();
  }

  function clearTargetAssignPatient() {
    targetAssignPatientId.value = null;
  }

  // --- AUTHORITATIVE RECORD MAPPERS & TARGETED STATE UPSERT HELPERS ---

  const ALLERGY_PLACEHOLDERS = [
    'none', 'n/a', 'na', 'nil', 'null', '-', 'none reported',
    'no allergies', 'no known allergies', 'nka', 'nkda'
  ];
  const RESTRICTION_PLACEHOLDERS = [
    'none', 'n/a', 'na', 'nil', 'null', '-', 'none reported',
    'no restrictions', 'no specific restrictions'
  ];

  function mapPatientRecord(p) {
    let frontendStatus = 'Active';
    if (p.status === 'discharged') frontendStatus = 'Discharged';
    if (p.status === 'pending') frontendStatus = 'Pending';
    if (p.status === 'Active') frontendStatus = 'Active';

    let activeRxAllergies = [];
    let rawActiveRxAllergies = [];
    if (p.diet_prescription) {
      let rxRaw = p.diet_prescription;
      if (typeof rxRaw === 'string') {
        try { rxRaw = JSON.parse(rxRaw); } catch (err) { rxRaw = null; }
      }
      if (rxRaw) {
        const rxArr = Array.isArray(rxRaw) ? rxRaw : [rxRaw];
        const activeRx = [...rxArr].reverse().find(r => r && (!r.status || r.status === 'Active'));
        if (activeRx && activeRx.allergies) {
          const rawList = Array.isArray(activeRx.allergies) ? activeRx.allergies : String(activeRx.allergies).split(',');
          rawActiveRxAllergies = rawList.map(s => String(s).trim()).filter(Boolean);
          activeRxAllergies = rawActiveRxAllergies
            .filter(s => s && !ALLERGY_PLACEHOLDERS.includes(s.toLowerCase()));
        }
      }
    }

    const profileAllergies = String(p.other_allergies || '')
      .split(',')
      .map(s => s.trim())
      .filter(s => s && !ALLERGY_PLACEHOLDERS.includes(s.toLowerCase()));
    const resolvedAllergies = profileAllergies.length > 0
      ? profileAllergies.join(', ')
      : activeRxAllergies.join(', ');

    return {
      id: p.id,
      firstName: p.first_name || '',
      middleName: p.middle_name || '',
      lastName: p.last_name || '',
      name: p.middle_name ? `${p.first_name} ${p.middle_name} ${p.last_name}` : `${p.first_name} ${p.last_name}`.trim(),
      dob: p.dob || '',
      age: parseInt(p.age || 0),
      gender: p.gender || '',
      contactNumber: p.contact_number || '',
      address: p.address || '',
      physician: p.physician || '',
      chiefComplaint: p.chief_complaint || '',
      chiefComplaintDetails: p.chief_complaint_details || '',
      condition: p.condition || '',
      comorbidities: p.comorbidities || '',
      symptoms: p.symptoms || '',
      height: p.height ? parseFloat(p.height) : null,
      weight: p.weight ? parseFloat(p.weight) : null,
      bloodType: p.blood_type || '',
      allergies: resolvedAllergies,
      otherAllergies: resolvedAllergies,
      rawOtherAllergies: p.other_allergies ?? '',
      rawActiveRxAllergies,
      dietaryRestrictions: p.dietary_restrictions || '',
      dietary_restrictions: p.dietary_restrictions || '',
      ward: p.ward || '',
      room: p.room_number || '',
      admissionDate: p.admission_date || '',
      dischargeDate: p.discharge_date || '',
      admissionType: p.admission_type || 'Emergency',
      emergencyContactName: p.emergency_contact_name || '',
      emergencyContactRel: p.emergency_contact_rel || '',
      emergencyContactNumber: p.emergency_contact_number || '',
      status: frontendStatus,
      doctorHistories: (p.doctor_histories || []).map(h => ({
        id: h.id,
        patientId: h.patient_id,
        admissionId: h.admission_id,
        previousDoctor: h.previous_doctor || 'Initial Assignment',
        newDoctor: h.new_doctor,
        reassignmentDate: h.reassignment_date,
        reason: h.reason || 'Attending physician reassignment',
        reassignedBy: h.reassigned_by || 'Admissions Admin',
        chiefComplaint: h.chief_complaint || '',
        chiefComplaintDetails: h.chief_complaint_details || '',
        condition: h.condition || '',
        comorbidities: h.comorbidities || '',
        symptoms: h.symptoms || '',
        dietaryRestrictions: h.dietary_restrictions || '',
        allergies: h.allergies || '',
        ward: h.ward || '',
        roomNumber: h.room_number || '',
        bedNumber: h.bed_number || '',
        admissionType: h.admission_type || '',
        height: h.height || null,
        weight: h.weight || null,
        bloodType: h.blood_type || ''
      })),
      createdAt: p.created_at || p.admission_date || new Date().toISOString(),
      updatedAt: p.updated_at || p.created_at || new Date().toISOString()
    };
  }

  function extractPrescriptionsFromPatient(p) {
    if (!p || !p.diet_prescription) return [];
    let rxData = p.diet_prescription;
    if (typeof rxData === 'string') {
      try { rxData = JSON.parse(rxData); } catch (err) { rxData = null; }
    }
    if (!rxData) return [];
    const rxList = Array.isArray(rxData) ? rxData : [rxData];
    return rxList.map(rx => ({
      ...rx,
      id: rx.id || `rx-${p.id}`,
      patientId: p.id,
      patientName: p.name || `${p.first_name || ''} ${p.last_name || ''}`.trim() || 'Patient',
      doctorName: rx.doctorName || rx.doctor_name || rx.physician || p.physician || 'Attending Physician',
      dietType: rx.dietType || rx.diet_type || 'Regular Diet',
      medicalOrders: rx.medicalOrders || rx.medical_orders || '',
      medicalOrderItems: Array.isArray(rx.medicalOrderItems) ? rx.medicalOrderItems : [],
      status: rx.status || (p.status === 'discharged' ? 'Discharged' : 'Active'),
      rawAllergies: Array.isArray(rx.allergies) ? rx.allergies : (typeof rx.allergies === 'string' && rx.allergies ? rx.allergies.split(',') : []),
      allergies: (Array.isArray(rx.allergies) ? rx.allergies : (typeof rx.allergies === 'string' && rx.allergies ? rx.allergies.split(',') : []))
        .map(s => (typeof s === 'string' ? s.trim() : String(s).trim()))
        .filter(s => s && !ALLERGY_PLACEHOLDERS.includes(s.toLowerCase())),
      restrictions: (Array.isArray(rx.restrictions) ? rx.restrictions : (typeof rx.restrictions === 'string' && rx.restrictions ? rx.restrictions.split(',') : []))
        .map(s => (typeof s === 'string' ? s.trim() : String(s).trim()))
        .filter(s => s && !RESTRICTION_PLACEHOLDERS.includes(s.toLowerCase())),
      createdAt: rx.createdAt || rx.created_at || p.created_at || new Date().toISOString(),
      updatedAt: rx.updatedAt || rx.updated_at || p.updated_at || p.created_at || new Date().toISOString()
    }));
  }

  function upsertPatientRecord(apiPatient) {
    if (!apiPatient || !apiPatient.id) return null;
    const mapped = mapPatientRecord(apiPatient);
    const idx = patients.value.findIndex(pt => String(pt.id) === String(mapped.id));
    if (idx >= 0) {
      // Preserve existing doctorHistories if backend omitted them in a compact response
      if ((!apiPatient.doctor_histories || apiPatient.doctor_histories.length === 0) && patients.value[idx].doctorHistories?.length > 0) {
        mapped.doctorHistories = patients.value[idx].doctorHistories;
      }
      patients.value.splice(idx, 1, mapped);
    } else {
      patients.value.push(mapped);
      patients.value.sort((a, b) => (a.lastName || '').localeCompare(b.lastName || ''));
    }

    // Keep prescriptions reactive for this patient without reloading the entire patients table
    const nextRxs = extractPrescriptionsFromPatient(apiPatient);
    const otherRxs = prescriptions.value.filter(rx => String(rx.patientId) !== String(mapped.id));
    prescriptions.value = [...nextRxs, ...otherRxs].sort((a, b) => new Date(b.updatedAt || 0) - new Date(a.updatedAt || 0));
    return mapped;
  }

  function mapDishRecord(dish) {
    return {
      id: dish.id,
      name: dish.name,
      mealType: dish.category ? (dish.category.charAt(0).toUpperCase() + dish.category.slice(1)) : 'Lunch',
      dietCategories: dish.dietary_type ? dish.dietary_type.split(',').map(s => s.trim()) : ['Normal Diet (Regular Diet)'],
      cost: parseFloat(dish.cost || 45),
      calories: parseInt(dish.calories || 250),
      description: dish.description,
      componentType: dish.component_type || 'Protein/Viand',
      protein: parseFloat(dish.protein || 0),
      carbs: parseFloat(dish.carbs || 0),
      fat: parseFloat(dish.fat || 0),
      sodium: parseFloat(dish.sodium || 0),
      allergens: dish.allergens || [],
      ingredients: (dish.ingredients || []).map(ing => ({
        ...ing,
        unit: ing.unit || ing.unit_of_measurement || '',
        qty: ing.pivot ? parseFloat(ing.pivot.quantity_required) : 0
      })),
      createdAt: dish.created_at || null,
      updatedAt: dish.updated_at || dish.created_at || null
    };
  }

  function upsertDishRecord(apiDish) {
    if (!apiDish || !apiDish.id) return null;
    const mapped = mapDishRecord(apiDish);
    const idx = dishes.value.findIndex(d => String(d.id) === String(mapped.id));
    if (idx >= 0) {
      dishes.value.splice(idx, 1, mapped);
    } else {
      dishes.value.unshift(mapped);
    }
    dishes.value.sort((a, b) => new Date(b.updatedAt || 0) - new Date(a.updatedAt || 0));
    return mapped;
  }

  function mapMealAssignmentRecord(ma) {
    const b = [ma.breakfast_carb, ma.breakfast_protein, ma.breakfast_side].filter(Boolean).join(', ');
    const l = [ma.lunch_carb, ma.lunch_protein, ma.lunch_side].filter(Boolean).join(', ');
    const d = [ma.dinner_carb, ma.dinner_protein, ma.dinner_side].filter(Boolean).join(', ');
    const resolvedDate = ma.schedule_date
      ? (String(ma.schedule_date).includes('T') ? getLocalDateStr(ma.schedule_date) : String(ma.schedule_date).slice(0, 10))
      : null;

    return {
      id: ma.id,
      patientId: ma.patient_id,
      patientName: ma.patient ? `${ma.patient.first_name} ${ma.patient.last_name}` : 'Unknown',
      date: resolvedDate,
      status: ma.status,
      breakfastStatus: ma.breakfast_status || 'pending',
      lunchStatus: ma.lunch_status || 'pending',
      dinnerStatus: ma.dinner_status || 'pending',

      breakfastCarb: ma.breakfast_carb || null,
      breakfastProtein: ma.breakfast_protein || null,
      breakfastSide: ma.breakfast_side || null,
      breakfastPortion: parseFloat(ma.breakfast_portion || 1.0),
      breakfastCost: parseFloat(ma.breakfast_cost || 0.0),
      breakfast: b || 'None Assigned',

      lunchCarb: ma.lunch_carb || null,
      lunchProtein: ma.lunch_protein || null,
      lunchSide: ma.lunch_side || null,
      lunchPortion: parseFloat(ma.lunch_portion || 1.0),
      lunchCost: parseFloat(ma.lunch_cost || 0.0),
      lunch: l || 'None Assigned',

      dinnerCarb: ma.dinner_carb || null,
      dinnerProtein: ma.dinner_protein || null,
      dinnerSide: ma.dinner_side || null,
      dinnerPortion: parseFloat(ma.dinner_portion || 1.0),
      dinnerCost: parseFloat(ma.dinner_cost || 0.0),
      dinner: d || 'None Assigned',

      totalCost: parseFloat(ma.total_cost || 0.0),
      assignmentType: ma.assignment_type || 'individual',
      feedingInstructions: ma.feeding_instructions || '',
      assignedBy: ma.assigned_by || 'Dietitian',
      ingredientChecklistVerified: Boolean(ma.ingredient_checklist_verified),
      ingredientChecklistVerifiedBy: ma.ingredient_checklist_verified_by || null,
      ingredientChecklistVerifiedAt: ma.ingredient_checklist_verified_at || null,
      ingredientChecklistSnapshot: ma.ingredient_checklist_snapshot || null,
      bmiCategory: ma.bmi_category || null,
      originalCalorieTarget: ma.original_calorie_target ? parseInt(ma.original_calorie_target) : null,
      calorieTarget: ma.calorie_target ? parseInt(ma.calorie_target) : null,
      targetSource: ma.target_source || 'automatic',
      targetAdjustmentReason: ma.target_adjustment_reason || null,
      adjustedBy: ma.adjusted_by || null,
      adjustedAt: ma.adjusted_at || null,
      calorieTargetAudits: ma.calorie_target_audits || [],
      createdAt: ma.created_at || null,
      updatedAt: ma.updated_at || null
    };
  }

  function mapAllMealAssignmentRecord(ma) {
    const base = mapMealAssignmentRecord(ma);
    const b = [ma.breakfast_carb, ma.breakfast_protein, ma.breakfast_side].filter(Boolean).join(', ');
    const l = [ma.lunch_carb, ma.lunch_protein, ma.lunch_side].filter(Boolean).join(', ');
    const d = [ma.dinner_carb, ma.dinner_protein, ma.dinner_side].filter(Boolean).join(', ');
    return {
      ...base,
      patient: ma.patient || null,
      ward: ma.patient?.ward || '',
      room: ma.patient?.room_number || '',
      bed: ma.patient?.bed_number || '',
      date: base.date || '',
      status: ma.status || 'pending',
      breakfast: b || '',
      lunch: l || '',
      dinner: d || ''
    };
  }

  function upsertMealAssignmentRecord(apiMa) {
    if (!apiMa || !apiMa.id) return null;
    const mapped = mapMealAssignmentRecord(apiMa);

    // Update current active-date mealAssignments list if date matches (or if already present by ID)
    const idx = mealAssignments.value.findIndex(
      m => String(m.id) === String(mapped.id) || (String(m.patientId) === String(mapped.patientId) && m.date === mapped.date)
    );
    if (idx >= 0) {
      mealAssignments.value.splice(idx, 1, mapped);
    } else if (!activeMealDate.value || mapped.date === activeMealDate.value) {
      mealAssignments.value.push(mapped);
    }

    // Keep allMealAssignments synchronized in-place if history has already been loaded
    if (allMealAssignments.value.length > 0) {
      const mappedAll = mapAllMealAssignmentRecord(apiMa);
      const allIdx = allMealAssignments.value.findIndex(
        m => String(m.id) === String(mappedAll.id) || (String(m.patientId) === String(mappedAll.patientId) && m.date === mappedAll.date)
      );
      if (allIdx >= 0) {
        allMealAssignments.value.splice(allIdx, 1, mappedAll);
      } else {
        allMealAssignments.value.unshift(mappedAll);
      }
    }

    return mapped;
  }

  function mapUserRecord(user) {
    return {
      id: user.id,
      firstName: user.first_name || '',
      middleName: user.middle_name || '',
      lastName: user.last_name || '',
      name: user.name || [user.first_name, user.middle_name, user.last_name].filter(Boolean).join(' '),
      username: user.username || '',
      role: user.role,
      email: user.email,
      department: user.department || '',
      contactNumber: user.contact_number || '',
      photo: user.photo || '',
      activeAssignedPatientsCount: Number(user.active_assigned_patients_count ?? 0),
      hasBackendActiveAssignedCount: user.active_assigned_patients_count !== undefined && user.active_assigned_patients_count !== null,
      historicalDependencies: user.historical_dependencies || {
        purchase_history: 0,
        calorie_target_audits: 0,
        patient_update_requests: 0,
        total: 0
      },
      status: 'Active',
      createdAt: user.created_at || null,
      updatedAt: user.updated_at || user.created_at || null
    };
  }

  function upsertUserRecord(apiUser) {
    if (!apiUser || !apiUser.id) return null;
    const mapped = mapUserRecord(apiUser);
    const idx = users.value.findIndex(u => String(u.id) === String(mapped.id));
    if (idx >= 0) {
      users.value.splice(idx, 1, mapped);
    } else {
      users.value.push(mapped);
      users.value.sort((a, b) => (a.name || '').localeCompare(b.name || ''));
    }
    return mapped;
  }

  function getActiveAssignedPatientsCountForDoctor(user) {
    if (!user || String(user.role || '').trim().toLowerCase() !== 'doctor') return 0;

    const keys = new Set();
    const fromName = normalizePhysicianName(user.name);
    if (fromName) keys.add(fromName);
    const joined = [user.firstName, user.middleName, user.lastName].filter(Boolean).join(' ');
    const fromParts = normalizePhysicianName(joined);
    if (fromParts) keys.add(fromParts);

    const list = patients.value || [];
    if ((patientsLoaded.value || list.length > 0) && keys.size > 0) {
      let localCount = 0;
      for (const p of list) {
        if (!p) continue;
        const st = String(p.status || '').trim().toLowerCase();
        if (st === 'discharged') continue;
        const physKey = normalizePhysicianName(p.physician);
        if (physKey && keys.has(physKey)) {
          localCount++;
        }
      }
      return localCount;
    }

    return Number(user.activeAssignedPatientsCount || 0);
  }

  // --- API FETCH METHODS ---

  async function fetchPatients(status = null) {
    try {
      const url = status ? `/patients?status=${status}` : '/patients';
      const response = await api.get(url);
      patients.value = response.data.map(mapPatientRecord);
      if (!status) {
        patientsLoaded.value = true;
      }

      // Populate prescriptions from patients
      prescriptions.value = response.data
        .filter(p => p.diet_prescription)
        .flatMap(extractPrescriptionsFromPatient)
        .sort((a, b) => new Date(b.updatedAt || 0) - new Date(a.updatedAt || 0));
    } catch (e) {
      console.error('Error fetching patients:', e);
    }
  }

  async function fetchDishes() {
    try {
      const response = await api.get('/dishes');
      dishes.value = response.data
        .map(mapDishRecord)
        .sort((a, b) => new Date(b.updatedAt || 0) - new Date(a.updatedAt || 0));
    } catch (e) {
      console.error('Error fetching dishes:', e);
    }
  }

  async function addDish(dish) {
    try {
      const mappedIngredients = (dish.ingredients || []).map(ing => ({
        name: ing.name,
        unit: ing.unit || 'kg',
        quantity_required: parseFloat(ing.qty || 0)
      })).filter(ing => ing.name.trim() !== '');

      const payload = {
        name: dish.name,
        category: dish.mealType ? dish.mealType.toLowerCase() : 'lunch',
        dietary_type: (dish.dietCategories && dish.dietCategories.length > 0) ? dish.dietCategories.join(', ') : '',
        cost: parseFloat(dish.cost ?? 0),
        calories: parseInt(dish.calories || 0),
        description: dish.description || null,
        component_type: dish.componentType || '',
        protein: parseFloat(dish.protein || 0),
        carbs: parseFloat(dish.carbs || 0),
        fat: parseFloat(dish.fat || 0),
        sodium: parseFloat(dish.sodium || 0),
        allergens: dish.allergens || [],
        ingredients: mappedIngredients
      };
      const response = await api.post('/dishes', payload);
      // Authoritative in-place state update (no blocking full-catalog refetch)
      upsertDishRecord(response.data);
      Promise.allSettled([fetchActivityLogs()]);
      return response.data;
    } catch (e) {
      console.error('Error adding dish:', e);
      throw e;
    }
  }

  async function updateDish(id, updates) {
    try {
      const mappedIngredients = (updates.ingredients || []).map(ing => ({
        name: ing.name,
        unit: ing.unit || 'kg',
        quantity_required: parseFloat(ing.qty || 0)
      })).filter(ing => ing.name.trim() !== '');

      const payload = {
        name: updates.name,
        category: updates.mealType ? updates.mealType.toLowerCase() : 'lunch',
        dietary_type: (updates.dietCategories && updates.dietCategories.length > 0) ? updates.dietCategories.join(', ') : '',
        cost: parseFloat(updates.cost ?? 0),
        calories: parseInt(updates.calories || 0),
        description: updates.description || null,
        component_type: updates.componentType || '',
        protein: parseFloat(updates.protein || 0),
        carbs: parseFloat(updates.carbs || 0),
        fat: parseFloat(updates.fat || 0),
        sodium: parseFloat(updates.sodium || 0),
        allergens: updates.allergens || [],
        ingredients: mappedIngredients
      };
      const response = await api.put(`/dishes/${id}`, payload);
      // Authoritative in-place state update (modal closes & toast shows immediately)
      upsertDishRecord(response.data);
      Promise.allSettled([fetchActivityLogs()]);
      return response.data;
    } catch (e) {
      console.error('Error updating dish:', e);
      throw e;
    }
  }

  async function deleteDish(id) {
    try {
      const response = await api.delete(`/dishes/${id}`);
      // Remove deleted dish immediately from local catalog
      dishes.value = dishes.value.filter(d => String(d.id) !== String(id));
      Promise.allSettled([fetchActivityLogs()]);
      return response.data;
    } catch (e) {
      console.error('Error deleting dish:', e);
      throw e;
    }
  }

  async function fetchIngredients() {
    try {
      const response = await api.get('/ingredients');
      inventory.value = response.data.map(ing => ({
        id: ing.id,
        name: ing.name,
        category: ing.category || 'Other',
        type: ing.unit_of_measurement === 'kg' ? 'Perishable' : 'Non-Perishable',
        quantity: parseFloat(ing.stock_quantity),
        unit: ing.unit_of_measurement,
        reorderLevel: parseFloat(ing.reorder_level),
        status: parseFloat(ing.stock_quantity) <= parseFloat(ing.reorder_level) ? 'Low Stock' : 'In Stock',
        calories: parseFloat(ing.calories_per_unit || 0),
        protein: parseFloat(ing.protein_per_unit || 0),
        carbs: parseFloat(ing.carbs_per_unit || 0),
        fat: parseFloat(ing.fat_per_unit || 0),
        sodium: parseFloat(ing.sodium_per_unit || 0),
        allergens: Array.isArray(ing.allergens)
          ? ing.allergens
          : (typeof ing.allergens === 'string' && ing.allergens ? JSON.parse(ing.allergens) : []),
        aliases: Array.isArray(ing.aliases)
          ? ing.aliases
          : (typeof ing.aliases === 'string' && ing.aliases ? JSON.parse(ing.aliases) : []),
        productComposition: ing.product_composition || '',
        product_composition: ing.product_composition || '',
        isAllergenVerified: Boolean(ing.is_allergen_verified),
        createdAt: ing.created_at || null,
        updatedAt: ing.updated_at || ing.created_at || null
      })).sort((a, b) => new Date(b.updatedAt || 0) - new Date(a.updatedAt || 0));
    } catch (e) {
      console.error('Error fetching ingredients:', e);
    }
  }

  async function detectAllergens(ingredients) {
    try {
      const response = await api.post('/dishes/detect-allergens', { ingredients });
      return response.data;
    } catch (e) {
      console.error('Error detecting allergens:', e);
      return null;
    }
  }

  async function fetchAllergenCategories() {
    try {
      const response = await api.get('/allergen-categories');
      allergenCategories.value = response.data || [];
      return allergenCategories.value;
    } catch (e) {
      console.error('Error fetching allergen categories:', e);
      return [];
    }
  }

  async function fetchIngredientMappings() {
    try {
      const response = await api.get('/ingredient-mappings');
      ingredientMappings.value = response.data || [];
      return ingredientMappings.value;
    } catch (e) {
      console.error('Error fetching ingredient mappings:', e);
      return [];
    }
  }

  async function saveIngredientMapping(mappingData) {
    try {
      const response = await api.post('/ingredient-mappings', mappingData);
      // Run dependent clinical sync fetches concurrently instead of sequential blocking GETs
      await Promise.all([
        fetchAllergenCategories(),
        fetchIngredientMappings(),
        fetchIngredients(),
        fetchDishes()
      ]);
      return response.data;
    } catch (e) {
      console.error('Error saving ingredient mapping:', e);
      throw e;
    }
  }

  async function updateIngredientMapping(mappingId, data) {
    try {
      const response = await api.put(`/ingredient-mappings/${mappingId}`, data);
      await Promise.all([
        fetchIngredientMappings(),
        fetchIngredients(),
        fetchDishes()
      ]);
      return response.data;
    } catch (e) {
      console.error('Error updating ingredient mapping:', e);
      throw e;
    }
  }

  async function deleteIngredientMapping(mappingId) {
    try {
      const response = await api.delete(`/ingredient-mappings/${mappingId}`);
      await Promise.all([
        fetchIngredientMappings(),
        fetchIngredients(),
        fetchDishes()
      ]);
      return response.data;
    } catch (e) {
      console.error('Error deleting ingredient mapping:', e);
      throw e;
    }
  }

  async function deleteAllergenCategory(categoryId) {
    try {
      const response = await api.delete(`/allergen-categories/${categoryId}`);
      await Promise.all([
        fetchAllergenCategories(),
        fetchIngredientMappings(),
        fetchIngredients(),
        fetchDishes()
      ]);
      return response.data;
    } catch (e) {
      console.error('Error deleting allergen category:', e);
      throw e;
    }
  }

  async function verifyIngredient(ingredientId) {
    try {
      const response = await api.patch(`/ingredients/${ingredientId}/verify`);
      await Promise.all([
        fetchIngredients(),
        fetchIngredientMappings(),
        fetchDishes()
      ]);
      return response.data;
    } catch (e) {
      console.error('Error verifying ingredient:', e);
      throw e;
    }
  }

  async function acknowledgeIngredientReview(names) {
    try {
      const response = await api.post('/ingredients/acknowledge-review', { names });
      await Promise.all([
        fetchIngredients(),
        fetchIngredientMappings(),
        fetchDishes()
      ]);
      return response.data;
    } catch (e) {
      console.error('Error acknowledging ingredient review:', e);
      throw e;
    }
  }

  async function approveIngredientMapping(data) {
    try {
      const response = await api.post('/ingredient-mappings/approve', data);
      await Promise.all([
        fetchIngredientMappings(),
        fetchIngredients(),
        fetchDishes()
      ]);
      return response.data;
    } catch (e) {
      console.error('Error approving ingredient mapping:', e);
      throw e;
    }
  }

  async function fetchMealAssignments(date = null) {
    try {
      const formattedDate = date || getLocalDateStr();
      activeMealDate.value = formattedDate;
      const response = await api.get(`/meal-assignments?date=${formattedDate}`);
      mealAssignments.value = response.data.map(mapMealAssignmentRecord);
    } catch (e) {
      console.error('Error fetching meal assignments:', e);
    }
  }

  async function fetchAllMealAssignments() {
    try {
      const response = await api.get(`/meal-assignments?date=all`);
      allMealAssignments.value = response.data.map(mapAllMealAssignmentRecord);
    } catch (e) {
      console.error('Error fetching all meal assignments:', e);
    }
  }

  async function fetchPatientMealHistory(patientId) {
    try {
      const response = await api.get(`/meal-assignments?patient_id=${patientId}&date=all`);
      return response.data.map(ma => {
        const b = [ma.breakfast_carb, ma.breakfast_protein, ma.breakfast_side].filter(Boolean).join(', ');
        const l = [ma.lunch_carb, ma.lunch_protein, ma.lunch_side].filter(Boolean).join(', ');
        const d = [ma.dinner_carb, ma.dinner_protein, ma.dinner_side].filter(Boolean).join(', ');

        return {
          id: ma.id,
          patientId: ma.patient_id,
          patientName: ma.patient ? `${ma.patient.first_name} ${ma.patient.last_name}` : 'Unknown',
          date: ma.schedule_date ? (ma.schedule_date.includes('T') ? getLocalDateStr(ma.schedule_date) : ma.schedule_date) : null,
          status: ma.status,
          breakfastStatus: ma.breakfast_status || 'pending',
          lunchStatus: ma.lunch_status || 'pending',
          dinnerStatus: ma.dinner_status || 'pending',

          breakfast: b || 'None Assigned',
          lunch: l || 'None Assigned',
          dinner: d || 'None Assigned',

          totalCost: parseFloat(ma.total_cost || 0.0),
          assignmentType: ma.assignment_type || 'individual',
          feedingInstructions: ma.feeding_instructions || '',
          assignedBy: ma.assigned_by || 'Dietitian',
          assignedAt: ma.created_at
        };
      });
    } catch (e) {
      console.error('Error fetching patient meal history:', e);
      return [];
    }
  }

  function mapPurchaseHistoryRecord(ph) {
    const mappedItems = (ph.items || []).map(item => {
      const qty = parseFloat(item.quantity_purchased || 0);
      const unitPrice = parseFloat(item.unit_price || 0);
      return {
        id: item.id,
        ingredientId: item.ingredient_id,
        name: item.ingredient?.name || 'Ingredient',
        category: item.ingredient?.category || 'Other',
        qty,
        unit: item.ingredient?.unit_of_measurement || 'kg',
        unitPrice,
        cost: qty * unitPrice
      };
    });

    const computedTotal = ph.total_cost !== undefined && ph.total_cost !== null
      ? parseFloat(ph.total_cost)
      : mappedItems.reduce((sum, item) => sum + item.cost, 0);

    return {
      id: `PO-${ph.id}`,
      numericId: ph.id,
      date: ph.purchased_at,
      marketLocation: 'Manticao',
      notes: ph.notes,
      purchaseType: ph.purchase_type || null,
      purchasingOfficer: ph.purchasing_officer?.name || 'Officer',
      items: mappedItems,
      totalCost: computedTotal,
      createdAt: ph.created_at || null,
      updatedAt: ph.updated_at || ph.created_at || null
    };
  }

  async function fetchPurchaseHistory() {
    try {
      const response = await api.get('/purchases/history');
      const backendHistory = response.data.data || [];

      purchaseOrders.value = backendHistory.map(mapPurchaseHistoryRecord);
    } catch (e) {
      console.error('Error fetching purchase history:', e);
    }
  }

  async function fetchPurchaseFilterOptions() {
    try {
      const response = await api.get('/purchases/filter-options');
      if (response.data) {
        purchaseFilterOptions.value = {
          ingredients: Array.isArray(response.data.ingredients) ? response.data.ingredients : [],
          categories: Array.isArray(response.data.categories) ? response.data.categories : [],
          purchase_types: Array.isArray(response.data.purchase_types) ? response.data.purchase_types : [],
          meta: {
            total_records: Number(response.data.meta?.total_records ?? 0),
            monthly_total: Number(response.data.meta?.monthly_total ?? 0)
          }
        };
      }
      return purchaseFilterOptions.value;
    } catch (e) {
      console.error('Error fetching purchase filter options:', e);
      return purchaseFilterOptions.value;
    }
  }

  async function fetchFilteredPurchaseHistory(params = {}, signal = null) {
    const cleanParams = {};
    Object.entries(params || {}).forEach(([key, val]) => {
      if (val !== undefined && val !== null && String(val).trim() !== '') {
        cleanParams[key] = val;
      }
    });

    const config = { params: cleanParams };
    if (signal) {
      config.signal = signal;
    }

    const response = await api.get('/purchases/history', config);
    const payload = response.data || {};
    const rows = Array.isArray(payload.data) ? payload.data.map(mapPurchaseHistoryRecord) : [];

    return {
      records: rows,
      currentPage: Number(payload.current_page ?? 1),
      lastPage: Number(payload.last_page ?? 1),
      perPage: Number(payload.per_page ?? cleanParams.per_page ?? 15),
      total: Number(payload.total ?? rows.length),
      totalUnfiltered: Number(payload.meta?.total_unfiltered ?? payload.total ?? rows.length),
      monthlyTotal: payload.meta?.monthly_total !== undefined ? Number(payload.meta.monthly_total) : null
    };
  }

  async function fetchStockMovementLogs() {
    try {
      const response = await api.get('/stock-movements');
      const backendLogs = response.data.data || [];

      stockMovementLogs.value = backendLogs.map(log => ({
        id: `SML-${log.id}`,
        timestamp: log.created_at,
        itemName: log.ingredient?.name || 'Ingredient',
        action: log.action,
        quantity: parseFloat(log.quantity),
        unitPrice: 0,
        totalCost: 0,
        reference: log.notes || 'System',
        performedBy: log.action === 'Stock In' ? 'Purchasing Officer' : 'System (Auto)',
        createdAt: log.created_at || null,
        updatedAt: log.updated_at || log.created_at || null
      })).sort((a, b) => new Date(b.updatedAt || b.timestamp || 0) - new Date(a.updatedAt || a.timestamp || 0));
    } catch (e) {
      console.error('Error fetching stock movements:', e);
    }
  }


  async function fetchPendingPatientUpdates() {
    try {
      const response = await api.get("/patient-updates");
      pendingPatientUpdates.value = response.data.slice().sort((a, b) => {
        const timeA = a.updated_at ? new Date(a.updated_at).getTime() : (a.created_at ? new Date(a.created_at).getTime() : 0);
        const timeB = b.updated_at ? new Date(b.updated_at).getTime() : (b.created_at ? new Date(b.created_at).getTime() : 0);
        return timeB - timeA;
      });
    } catch (e) {
      console.error("Error fetching pending updates:", e);
    }
  }

  async function approvePatientUpdate(id) {
    try {
      await api.post(`/patient-updates/${id}/approve`);
      await Promise.all([
        fetchPendingPatientUpdates(),
        fetchPatients()
      ]);
      Promise.allSettled([fetchActivityLogs()]);
    } catch (e) {
      console.error("Error approving update:", e);
      throw e;
    }
  }

  async function rejectPatientUpdate(id) {
    try {
      await api.post(`/patient-updates/${id}/reject`);
      await fetchPendingPatientUpdates();
    } catch (e) {
      console.error("Error rejecting update:", e);
      throw e;
    }
  }

  // --- ACTIONS ---

  async function addPatient(patient) {
    try {
      let firstName = patient.firstName || '';
      let middleName = patient.middleName || '';
      let lastName = patient.lastName || '';

      if (!firstName && !lastName && patient.name) {
        const names = patient.name.trim().split(/\s+/);
        if (names.length === 1) {
          firstName = names[0];
          lastName = '';
        } else if (names.length === 2) {
          firstName = names[0];
          lastName = names[1];
        } else {
          firstName = names[0];
          middleName = names.slice(1, -1).join(' ');
          lastName = names[names.length - 1];
        }
      }

      let dbStatus = 'admitted';
      if (patient.status === 'Discharged') dbStatus = 'discharged';
      if (patient.status === 'Pending') dbStatus = 'pending';

      const isPresent = (val) => val !== null && val !== undefined && String(val).trim() !== '';

      const payload = {
        first_name: firstName || 'Patient',
        middle_name: middleName || null,
        last_name: lastName || '',
        dob: isPresent(patient.dob) ? patient.dob : null,
        age: isPresent(patient.age) ? patient.age : null,
        gender: patient.gender || 'Male',
        contact_number: patient.contactNumber || null,
        address: patient.address || null,
        physician: patient.physician || null,
        chief_complaint: patient.chiefComplaint || null,
        chief_complaint_details: patient.chiefComplaintDetails || null,
        condition: patient.condition || null,
        comorbidities: patient.comorbidities || null,
        symptoms: patient.symptoms || null,
        height: isPresent(patient.height) ? patient.height : null,
        weight: isPresent(patient.weight) ? patient.weight : null,
        blood_type: patient.bloodType || null,
        admission_date: (() => {
          if (!patient.admissionDate) return null;
          let val = String(patient.admissionDate).replace('T', ' ').trim();
          if (/^\d{4}-\d{2}-\d{2} \d{2}:\d{2}$/.test(val)) {
            const sec = String(new Date().getSeconds()).padStart(2, '0');
            val = `${val}:${sec}`;
          }
          return val;
        })(),
        admission_type: patient.admissionType || 'Emergency',
        emergency_contact_name: patient.emergencyContactName || null,
        emergency_contact_rel: patient.emergencyContactRel || null,
        emergency_contact_number: patient.emergencyContactNumber || null,
        ward: patient.ward || null,
        dietary_restrictions: patient.dietaryRestrictions || patient.dietary_restrictions || '',
        other_allergies: patient.otherAllergies || patient.allergies || '',
        status: dbStatus,
        confirm_duplicate_name: Boolean(patient.confirmDuplicateName || patient.confirm_duplicate_name)
      };

      const response = await api.post('/patients', payload);
      // Authoritative in-place state update so modal closes & toast shows immediately
      upsertPatientRecord(response.data);
      Promise.allSettled([
        fetchWards(),
        fetchActivityLogs(),
        fetchUsers()
      ]);
      return response.data;
    } catch (e) {
      console.error('Error adding patient:', e);
      throw e;
    }
  }

  async function updatePatient(id, updates) {
    try {
      const payload = {};

      if (updates.firstName !== undefined) payload.first_name = updates.firstName;
      if (updates.middleName !== undefined) payload.middle_name = updates.middleName || null;
      if (updates.lastName !== undefined) payload.last_name = updates.lastName;

      if (!payload.first_name && !payload.last_name && updates.name) {
        const names = updates.name.trim().split(/\s+/);
        if (names.length === 1) {
          payload.first_name = names[0];
          payload.last_name = '';
        } else if (names.length === 2) {
          payload.first_name = names[0];
          payload.last_name = names[1];
        } else {
          payload.first_name = names[0];
          payload.middle_name = names.slice(1, -1).join(' ');
          payload.last_name = names[names.length - 1];
        }
      }

      const isPresent = (val) => val !== null && val !== undefined && String(val).trim() !== '';

      if (updates.dob !== undefined) payload.dob = isPresent(updates.dob) ? updates.dob : null;
      if (updates.age !== undefined) payload.age = isPresent(updates.age) ? updates.age : null;
      if (updates.gender !== undefined) payload.gender = updates.gender;
      if (updates.confirmDuplicateName || updates.confirm_duplicate_name) {
        payload.confirm_duplicate_name = true;
      }
      if (updates.contactNumber !== undefined) payload.contact_number = updates.contactNumber || null;
      if (updates.address !== undefined) payload.address = updates.address || null;
      if (updates.physician !== undefined) payload.physician = updates.physician || null;
      if (updates.condition !== undefined) payload.condition = updates.condition || null;
      if (updates.chiefComplaint !== undefined) payload.chief_complaint = updates.chiefComplaint || null;
      if (updates.chiefComplaintDetails !== undefined) payload.chief_complaint_details = updates.chiefComplaintDetails || null;
      if (updates.comorbidities !== undefined) payload.comorbidities = updates.comorbidities || null;
      if (updates.symptoms !== undefined) payload.symptoms = updates.symptoms || null;
      if (updates.height !== undefined) payload.height = isPresent(updates.height) ? updates.height : null;
      if (updates.weight !== undefined) payload.weight = isPresent(updates.weight) ? updates.weight : null;
      if (updates.bloodType !== undefined) payload.blood_type = updates.bloodType || null;
      if (updates.admissionDate !== undefined) {
        let val = updates.admissionDate ? String(updates.admissionDate).replace('T', ' ').trim() : null;
        if (val && /^\d{4}-\d{2}-\d{2} \d{2}:\d{2}$/.test(val)) {
          const sec = String(new Date().getSeconds()).padStart(2, '0');
          val = `${val}:${sec}`;
        }
        payload.admission_date = val;
      }
      if (updates.admissionType !== undefined) payload.admission_type = updates.admissionType || null;

      if (updates.emergencyContactName !== undefined) payload.emergency_contact_name = updates.emergencyContactName || null;
      if (updates.emergencyContactRel !== undefined) payload.emergency_contact_rel = updates.emergencyContactRel || null;
      if (updates.emergencyContactNumber !== undefined) payload.emergency_contact_number = updates.emergencyContactNumber || null;

      if (updates.ward !== undefined) payload.ward = updates.ward;
      if (updates.dietaryRestrictions !== undefined) payload.dietary_restrictions = updates.dietaryRestrictions;
      if (updates.dietary_restrictions !== undefined) payload.dietary_restrictions = updates.dietary_restrictions;
      if (updates.otherAllergies !== undefined) payload.other_allergies = updates.otherAllergies;
      if (updates.allergies !== undefined) {
        if (updates.otherAllergies === undefined) payload.other_allergies = updates.allergies;
      }

      if (updates.status !== undefined) {
        let dbStatus = 'admitted';
        if (updates.status === 'Discharged') dbStatus = 'discharged';
        if (updates.status === 'Pending') dbStatus = 'pending';
        if (updates.status === 'admitted') dbStatus = 'admitted';
        if (updates.status === 'discharged') dbStatus = 'discharged';
        if (updates.status === 'pending') dbStatus = 'pending';
        payload.status = dbStatus;
      }

      const response = await api.put(`/patients/${id}`, payload);

      if (response.data && response.data.pending_approval) {
        // Just return the response, don't mutate patient state yet since it's pending approval
        return response.data;
      }

      // Authoritative in-place state update (eliminates blocking full patients reload)
      upsertPatientRecord(response.data);

      const bgRefreshes = [fetchActivityLogs(), fetchDoctorFilterOptions()];
      if (
        payload.status !== undefined ||
        payload.ward !== undefined ||
        payload.physician !== undefined ||
        payload.admission_type !== undefined ||
        payload.admission_date !== undefined
      ) {
        bgRefreshes.push(fetchWards(), fetchOutpatientHistory(), fetchUsers());
      }
      Promise.allSettled(bgRefreshes);
      return response.data;
    } catch (e) {
      console.error('Error updating patient:', e);
      throw e;
    }
  }

  async function fetchOutpatientHistory(availableOnly = false) {
    try {
      const url = availableOnly ? '/outpatient-history?available_for_readmission=true' : '/outpatient-history';
      const response = await api.get(url);
      outpatientHistory.value = response.data || [];
      return outpatientHistory.value;
    } catch (e) {
      console.error('Error fetching outpatient history:', e);
      return [];
    }
  }

  async function fetchPaginatedPatientHistory(params = {}) {
    try {
      const response = await api.get('/patient-history', {
        params: {
          paginate: 1,
          mode: params.mode || 'history',
          status: params.status || 'all',
          search: params.search || '',
          sort: params.sort || 'latest',
          page: params.page || 1,
          per_page: params.perPage || 10
        }
      });
      return response.data;
    } catch (e) {
      console.error('Error fetching paginated patient history:', e);
      throw e;
    }
  }

  async function readmitPatient(patientId, admissionType = 'Outpatient', extraData = {}) {
    try {
      const payload = {
        admission_type: admissionType,
        ...extraData
      };
      const response = await api.post(`/patients/${patientId}/readmit`, payload);
      if (response.data?.patient) {
        upsertPatientRecord(response.data.patient);
      } else {
        await fetchPatients();
      }
      Promise.allSettled([
        fetchOutpatientHistory(),
        fetchActivityLogs(),
        fetchWards(),
        fetchUsers()
      ]);
      return response.data;
    } catch (e) {
      console.error('Error readmitting patient:', e);
      throw e;
    }
  }

  async function reassignDoctor(patientId, newDoctor, reason = '', reassignmentDate = null) {
    try {
      const payload = {
        physician: newDoctor,
        reason: reason,
        reassignment_date: reassignmentDate
      };
      const response = await api.post(`/patients/${patientId}/reassign-doctor`, payload);
      if (response.data?.patient) {
        upsertPatientRecord(response.data.patient);
      } else {
        await fetchPatients();
      }
      Promise.allSettled([
        fetchActivityLogs(),
        fetchOutpatientHistory(),
        fetchUsers()
      ]);
      return response.data;
    } catch (e) {
      console.error('Error reassigning doctor:', e);
      throw e;
    }
  }

  async function fetchDoctorHistory(patientId) {
    try {
      const response = await api.get(`/patients/${patientId}/doctor-history`);
      return response.data || [];
    } catch (e) {
      console.error('Error fetching doctor history:', e);
      return [];
    }
  }

  async function ensureAllergenCategory(allergenName) {
    if (!allergenName) return;
    const clean = String(allergenName).trim();
    if (!clean || ['none', 'n/a', 'no allergies', 'no known allergies', 'nka', 'nkda'].includes(clean.toLowerCase())) return;

    try {
      await api.post('/allergen-categories', {
        name: clean,
        type: 'allergen',
        severity_level: 'high',
        description: 'Doctor prescribed clinical allergen'
      });
      await fetchAllergenCategories();
      await fetchIngredientMappings();
    } catch (e) {
      console.warn('Could not ensure allergen category:', e);
    }
  }

  async function ensureDietaryRestrictionCategory(restrictionName) {
    if (!restrictionName) return;
    const clean = String(restrictionName).trim();
    if (!clean || ['none', 'n/a', 'no restrictions'].includes(clean.toLowerCase())) return;

    try {
      await api.post('/allergen-categories', {
        name: clean,
        type: 'dietary_restriction',
        severity_level: 'moderate',
        description: 'Doctor prescribed dietary restriction'
      });
      await fetchAllergenCategories();
      await fetchIngredientMappings();
    } catch (e) {
      console.warn('Could not ensure dietary restriction category:', e);
    }
  }

  async function addPrescription(prescription) {
    try {
      // Find all existing prescriptions for this patient
      const currentRxs = prescriptions.value.filter(rx => rx.patientId === prescription.patientId);

      // Mark all existing as Completed and remove frontend-only fields
      const dbRxs = currentRxs.map(rx => {
        const dbRx = { ...rx, status: 'Completed' };
        delete dbRx.patientId;
        delete dbRx.patientName;
        return dbRx;
      });

      // Add the new prescription
      const newRx = { ...prescription };
      delete newRx.patientId;
      delete newRx.patientName;
      dbRxs.push(newRx);

      const placeholderWords = ['none', 'n/a', 'na', 'nil', 'null', '-', 'none reported', 'no restrictions', 'no specific restrictions', 'no allergies', 'no known allergies', 'nka', 'nkda'];
      const rawAllergies = Array.isArray(prescription.allergies) ? prescription.allergies : [];
      const cleanAllergies = rawAllergies.filter(a => a && !placeholderWords.includes(a.trim().toLowerCase()));

      const rawRestrictions = Array.isArray(prescription.restrictions) ? prescription.restrictions : [];
      const cleanRestrictions = rawRestrictions.filter(r => r && !placeholderWords.includes(r.trim().toLowerCase()));

      // Ensure that selected allergens are properly reflected in dietary restrictions
      const combinedRestrictions = [...cleanRestrictions];
      cleanAllergies.forEach(a => {
        const restrName = /^(no|avoid|without|low)\b/i.test(a) ? a : `No ${a}`;
        if (!combinedRestrictions.some(r => r.toLowerCase() === restrName.toLowerCase() || r.toLowerCase() === a.toLowerCase())) {
          combinedRestrictions.push(restrName);
        }
      });

      const payload = {
        diet_prescription: dbRxs,
        dietary_restrictions: combinedRestrictions.join(', '),
        other_allergies: cleanAllergies.join(', ')
      };
      const response = await api.put(`/patients/${prescription.patientId}`, payload);
      // Authoritative in-place state update (eliminates blocking full fetchPatients reload)
      upsertPatientRecord(response.data);
      // Refresh secondary metadata in the background so saving feels instantaneous
      Promise.allSettled([
        fetchActivityLogs(),
        fetchAllergenCategories(),
        fetchIngredientMappings(),
        fetchDoctorFilterOptions()
      ]);
      return response.data;
    } catch (e) {
      console.error('Error adding prescription:', e);
      throw e;
    }
  }

  async function addMealAssignment(assignment) {
    try {
      const payload = {
        patient_id: assignment.patientId,
        schedule_date: assignment.date,

        breakfast_carb: assignment.breakfastCarb,
        breakfast_protein: assignment.breakfastProtein,
        breakfast_side: assignment.breakfastSide,
        breakfast_portion: parseFloat(assignment.breakfastPortion || 1.0),
        breakfast_cost: parseFloat(assignment.breakfastCost || 0.0),

        lunch_carb: assignment.lunchCarb,
        lunch_protein: assignment.lunchProtein,
        lunch_side: assignment.lunchSide,
        lunch_portion: parseFloat(assignment.lunchPortion || 1.0),
        lunch_cost: parseFloat(assignment.lunchCost || 0.0),

        dinner_carb: assignment.dinnerCarb,
        dinner_protein: assignment.dinnerProtein,
        dinner_side: assignment.dinnerSide,
        dinner_portion: parseFloat(assignment.dinnerPortion || 1.0),
        dinner_cost: parseFloat(assignment.dinnerCost || 0.0),

        total_cost: parseFloat(assignment.totalCost || 0.0),
        status: assignment.status || 'pending',
        assignment_type: assignment.assignmentType || 'individual',
        feeding_instructions: assignment.feedingInstructions || null,
        assigned_by: assignment.assignedBy || 'Dietitian',
        bmi_category: assignment.bmiCategory || null,
        original_calorie_target: assignment.originalCalorieTarget ? parseInt(assignment.originalCalorieTarget) : null,
        calorie_target: assignment.calorieTarget ? parseInt(assignment.calorieTarget) : null,
        target_source: assignment.targetSource || 'automatic',
        target_adjustment_reason: assignment.targetAdjustmentReason || null,
        adjusted_by: assignment.adjustedBy || null,
        adjusted_at: assignment.adjustedAt || null
      };

      const res = await api.post('/meal-assignments', payload);
      // Directly upsert authoritative backend record into store — eliminates 2 blocking full-table GETs
      // (GET /meal-assignments?date=... and the 300KB+ GET /meal-assignments?date=all)
      upsertMealAssignmentRecord(res.data);
      return res.data;
    } catch (e) {
      console.error('Error assigning meal:', e);
      throw e;
    }
  }


  async function fetchClinicalNutritionSettings() {
    try {
      const res = await api.get('/clinical-nutrition-settings');
      if (res.data) {
        clinicalNutritionSettings.value = res.data;
      }
      return res.data;
    } catch (e) {
      console.error('Error fetching clinical nutrition settings:', e);
      return clinicalNutritionSettings.value;
    }
  }

  async function updateCalorieTarget(assignmentId, newTarget, reason, date = null) {
    try {
      const res = await api.patch(`/meal-assignments/${assignmentId}/calorie-target`, {
        new_target: parseInt(newTarget),
        reason: reason
      });
      if (res.data?.assignment) {
        upsertMealAssignmentRecord(res.data.assignment);
      } else if (date) {
        await fetchMealAssignments(date);
      }
      return res.data;
    } catch (e) {
      console.error('Error updating calorie target:', e);
      throw e;
    }
  }

  async function addMealAssignmentsBulk(assignments, ingredientChecklist = null) {
    try {
      const payload = {
        assignments: assignments.map(assignment => ({
          patient_id: assignment.patientId,
          schedule_date: assignment.date,

          breakfast_carb: assignment.breakfastCarb,
          breakfast_protein: assignment.breakfastProtein,
          breakfast_side: assignment.breakfastSide,
          breakfast_portion: parseFloat(assignment.breakfastPortion || 1.0),
          breakfast_cost: parseFloat(assignment.breakfastCost || 0.0),

          lunch_carb: assignment.lunchCarb,
          lunch_protein: assignment.lunchProtein,
          lunch_side: assignment.lunchSide,
          lunch_portion: parseFloat(assignment.lunchPortion || 1.0),
          lunch_cost: parseFloat(assignment.lunchCost || 0.0),

          dinner_carb: assignment.dinnerCarb,
          dinner_protein: assignment.dinnerProtein,
          dinner_side: assignment.dinnerSide,
          dinner_portion: parseFloat(assignment.dinnerPortion || 1.0),
          dinner_cost: parseFloat(assignment.dinnerCost || 0.0),

          total_cost: parseFloat(assignment.totalCost || 0.0),
          status: assignment.status || 'pending',
          assignment_type: assignment.assignmentType || 'bulk',
          feeding_instructions: assignment.feedingInstructions || null,
          assigned_by: assignment.assignedBy || 'Dietitian'
        }))
      };

      if (ingredientChecklist) {
        payload.ingredient_checklist = ingredientChecklist;
      }

      const response = await api.post('/meal-assignments/bulk', payload);
      if (Array.isArray(response.data)) {
        response.data.forEach(upsertMealAssignmentRecord);
      } else if (assignments.length > 0) {
        await fetchMealAssignments(assignments[0].date);
      }
      // Refresh Activity Logs in background without delaying modal closure or toast display
      Promise.allSettled([fetchActivityLogs()]);
      return response.data;
    } catch (e) {
      console.error('Error bulk assigning meals:', e);
      throw e;
    }
  }

  async function updateMealAssignmentStatus(id, newStatus, mealTime = 'all') {
    try {
      const response = await api.patch(`/meal-assignments/${id}/status`, {
        status: newStatus,
        meal_type: mealTime
      });
      // Update affected assignment in-place from authoritative response
      upsertMealAssignmentRecord(response.data);
      // Only refresh inventory & backflush history in background when JIT backflush occurs ('ready')
      if (newStatus === 'ready') {
        Promise.allSettled([
          fetchIngredients(),
          fetchBackflushHistory()
        ]);
      }
      return response.data;
    } catch (e) {
      console.error('Error updating meal status:', e);
      throw e;
    }
  }

  async function batchUpdateMealAssignmentStatus(assignmentIds, newStatus, mealTime = 'all') {
    try {
      const response = await api.patch('/meal-assignments/batch-status', {
        assignment_ids: assignmentIds,
        status: newStatus,
        meal_type: mealTime
      });
      if (Array.isArray(response.data?.assignments)) {
        response.data.assignments.forEach(upsertMealAssignmentRecord);
      }
      if (newStatus === 'ready') {
        Promise.allSettled([
          fetchIngredients(),
          fetchBackflushHistory()
        ]);
      }
      return response.data;
    } catch (e) {
      console.error('Error batch updating meal statuses:', e);
      throw e;
    }
  }

  async function checkDishConflicts(patientId, dishNames) {
    try {
      const res = await api.post('/meal-assignments/check-conflicts', {
        patient_id: patientId,
        dish_names: Array.isArray(dishNames) ? dishNames : [dishNames]
      });
      return res.data;
    } catch (e) {
      console.error('Error checking dish conflicts:', e);
      return null;
    }
  }

  // ── Wards & Room Management ──
  async function fetchWards() {
    try {
      const res = await api.get('/wards');
      wards.value = res.data.wards || [];
      wardSummary.value = res.data.summary || {};
      return res.data;
    } catch (e) {
      console.error('Error fetching wards:', e);
      return { wards: [], summary: {} };
    }
  }

  async function addWard(wardData) {
    try {
      const res = await api.post('/wards', wardData);
      await fetchWards();
      return res.data;
    } catch (e) {
      console.error('Error adding ward:', e);
      throw e;
    }
  }

  async function updateWard(id, wardData) {
    try {
      const res = await api.put(`/wards/${id}`, wardData);
      await fetchWards();
      return res.data;
    } catch (e) {
      console.error('Error updating ward:', e);
      throw e;
    }
  }

  async function toggleWardStatus(id) {
    try {
      const res = await api.patch(`/wards/${id}/toggle-status`);
      await fetchWards();
      return res.data;
    } catch (e) {
      console.error('Error toggling ward status:', e);
      throw e;
    }
  }

  async function deleteWard(id) {
    try {
      const res = await api.delete(`/wards/${id}`);
      await fetchWards();
      return res.data;
    } catch (e) {
      console.error('Error deleting ward:', e);
      throw e;
    }
  }

  async function bulkUpdateWardStatus(ward, date, status, mealTime = 'all') {
    try {
      const res = await api.patch('/meal-assignments/ward-status', {
        ward,
        schedule_date: date,
        status,
        meal_type: mealTime
      });
      if (Array.isArray(res.data?.assignments)) {
        res.data.assignments.forEach(upsertMealAssignmentRecord);
      } else {
        await fetchMealAssignments(date);
      }
      return res.data;
    } catch (e) {
      console.error('Error bulk updating ward status:', e);
      throw e;
    }
  }

  async function addPurchaseOrder(po) {
    try {
      const itemsPayload = [];
      for (const item of po.items) {
        const cleanName = String(item.name || '').trim();
        let ingredient = (item.ingredientId !== undefined && item.ingredientId !== null)
          ? inventory.value.find(i => String(i.id) === String(item.ingredientId))
          : null;
        if (!ingredient && cleanName) {
          ingredient = inventory.value.find(i => String(i.name || '').trim().toLowerCase() === cleanName.toLowerCase());
        }

        if (!ingredient) {
          // Auto-create unplanned/new ingredient in the backend
          const newIngRes = await api.post('/ingredients', {
            name: cleanName,
            unit_of_measurement: item.unit || 'kg',
            stock_quantity: 0,
            reorder_level: 5 // Default
          });
          ingredient = newIngRes.data;

          // Add locally to prevent dupes in the same loop
          inventory.value.push({
            id: ingredient.id,
            name: ingredient.name,
            type: ingredient.unit_of_measurement === 'kg' ? 'Perishable' : 'Non-Perishable',
            quantity: 0,
            unit: ingredient.unit_of_measurement,
            reorderLevel: parseFloat(ingredient.reorder_level),
            status: 'Low Stock'
          });
        }

        const parsedQty = parseFloat(item.qty);
        const parsedCost = parseFloat(item.cost || 0);
        itemsPayload.push({
          ingredient_id: ingredient.id,
          quantity_purchased: parsedQty,
          unit_price: parsedQty > 0 ? (parsedCost / parsedQty) : 0
        });
      }

      const res = await api.post('/purchases', {
        purchased_at: po.date || getLocalDateStr(),
        notes: po.notes || 'Market purchase',
        items: itemsPayload
      });

      // Immediately update local purchaseOrders & affected inventory stock from authoritative response
      const ph = res.data;
      if (ph && ph.id) {
        const mappedItems = (ph.items || []).map(item => ({
          name: item.ingredient?.name || 'Ingredient',
          qty: parseFloat(item.quantity_purchased),
          unit: item.ingredient?.unit_of_measurement || 'kg',
          cost: parseFloat(item.quantity_purchased) * parseFloat(item.unit_price)
        }));
        purchaseOrders.value.unshift({
          id: `PO-${ph.id}`,
          date: ph.purchased_at,
          marketLocation: 'Manticao',
          notes: ph.notes,
          purchasingOfficer: ph.purchasing_officer?.name || 'Officer',
          items: mappedItems,
          totalCost: mappedItems.reduce((sum, item) => sum + item.cost, 0)
        });
        (ph.items || []).forEach(item => {
          const inv = inventory.value.find(i => String(i.id) === String(item.ingredient_id));
          if (inv) {
            const newQty = item.ingredient?.stock_quantity !== undefined
              ? parseFloat(item.ingredient.stock_quantity)
              : (inv.quantity + parseFloat(item.quantity_purchased || 0));
            inv.quantity = newQty;
            inv.status = newQty <= inv.reorderLevel ? 'Low Stock' : 'In Stock';
          }
        });
      }

      // Refresh stock movement logs, inventory & filter options concurrently in background without blocking modal close
      Promise.allSettled([
        fetchStockMovementLogs(),
        fetchIngredients(),
        fetchPurchaseFilterOptions()
      ]);
      return res.data;
    } catch (e) {
      console.error('Error logging purchase order:', e);
      throw e;
    }
  }

  async function addBackflushHistory(history) {
    try {
      const response = await api.post('/backflush-history', {
        mealName: history.mealName,
        completedAt: history.completedAt,
        ingredients: history.ingredients
      });
      backflushHistory.value.unshift(response.data);
      return response.data;
    } catch (e) {
      console.error('Error adding backflush history:', e);
      throw e;
    }
  }

  async function fetchBackflushHistory() {
    try {
      const response = await api.get('/backflush-history');
      backflushHistory.value = response.data.map(b => ({
        ...b,
        createdAt: b.created_at || b.completedAt || null,
        updatedAt: b.updated_at || b.created_at || b.completedAt || null
      })).sort((a, b) => new Date(b.updatedAt || 0) - new Date(a.updatedAt || 0));
    } catch (e) {
      console.error('Error fetching backflush history:', e);
    }
  }

  async function voidPurchaseOrder(poId) {
    try {
      // Extract the numeric ID from "PO-XX"
      const numericId = poId.replace('PO-', '');
      await api.delete(`/purchases/${numericId}`);
      purchaseOrders.value = purchaseOrders.value.filter(po => po.id !== poId);
      await Promise.all([
        fetchStockMovementLogs(),
        fetchIngredients()
      ]);
    } catch (e) {
      console.error('Error voiding purchase order:', e);
      throw e;
    }
  }

  async function fetchUsers() {
    try {
      const response = await api.get('/users');
      users.value = response.data.map(mapUserRecord);
    } catch (e) {
      console.error('Error fetching users:', e);
    }
  }

  async function addUser(userData) {
    try {
      const payload = {
        first_name: userData.firstName || '',
        middle_name: userData.middleName || null,
        last_name: userData.lastName || '',
        name: userData.name || [userData.firstName, userData.middleName, userData.lastName].filter(Boolean).join(' '),
        username: userData.username,
        role: userData.role,
        email: userData.email,
        password: userData.password,
        department: userData.department,
        contact_number: userData.contactNumber,
        photo: userData.photo,
        force_password_change: true,
        confirm_duplicate_name: Boolean(userData.confirmDuplicateName || userData.confirm_duplicate_name)
      };
      const response = await api.post('/users', payload);
      const mappedUser = upsertUserRecord(response.data);
      return mappedUser || mapUserRecord(response.data);
    } catch (e) {
      console.error('Error adding user:', e);
      throw e;
    }
  }

  async function updateUser(id, updates) {
    try {
      const payload = {};
      if (updates.firstName !== undefined) payload.first_name = updates.firstName;
      if (updates.middleName !== undefined) payload.middle_name = updates.middleName;
      if (updates.lastName !== undefined) payload.last_name = updates.lastName;
      if (updates.name !== undefined) {
        payload.name = updates.name;
      } else if (updates.firstName !== undefined || updates.lastName !== undefined) {
        payload.name = [updates.firstName, updates.middleName, updates.lastName].filter(Boolean).join(' ');
      }
      if (updates.username !== undefined) payload.username = updates.username;
      if (updates.role !== undefined) payload.role = updates.role;
      if (updates.email !== undefined) payload.email = updates.email;
      if (updates.department !== undefined) payload.department = updates.department;
      if (updates.contactNumber !== undefined) payload.contact_number = updates.contactNumber;
      if (updates.photo !== undefined) payload.photo = updates.photo;
      if (updates.password !== undefined && updates.password !== '') {
        payload.password = updates.password;
        payload.force_password_change = true;
      }
      if (updates.forcePasswordChange !== undefined) {
        payload.force_password_change = updates.forcePasswordChange;
      }
      if (updates.confirmDuplicateName || updates.confirm_duplicate_name) {
        payload.confirm_duplicate_name = true;
      }
      if (updates.confirmRoleChange || updates.confirm_role_change) {
        payload.confirm_role_change = true;
      }

      const res = await api.put(`/users/${id}`, payload);
      const updatedUser = upsertUserRecord(res.data);
      Promise.allSettled([fetchActivityLogs()]);

      // If the updated user is the current logged in user, update authStore, sessionStorage, and remembered session
      const authStore = useAuthStore();
      if (authStore.currentUser && String(authStore.currentUser.id) === String(id)) {
        if (updatedUser) {
          if (typeof authStore.syncCurrentUserProfile === 'function') {
            authStore.syncCurrentUserProfile(updatedUser);
          } else {
            authStore.currentUser = { ...authStore.currentUser, ...updatedUser };
            sessionStorage.setItem('moph_auth_user', JSON.stringify(authStore.currentUser));
          }
        }
      }
      return res.data;
    } catch (e) {
      console.error('Error updating user:', e);
      throw e;
    }
  }

  async function deleteUser(id) {
    try {
      const response = await api.delete(`/users/${id}`);
      users.value = users.value.filter(u => String(u.id) !== String(id));
      Promise.allSettled([fetchActivityLogs()]);
      return response.data;
    } catch (e) {
      console.error('Error deleting user:', e);
      throw e;
    }
  }

  async function fetchSettings() {
    try {
      const response = await api.get('/settings');
      settings.value = response.data;
    } catch (e) {
      console.error('Error fetching settings:', e);
    }
  }

  async function updateSettings(newSettings) {
    try {
      const response = await api.post('/settings', { settings: newSettings });
      settings.value = response.data;
      Promise.allSettled([fetchActivityLogs()]);
      return response.data;
    } catch (e) {
      console.error('Error updating settings:', e);
      throw e;
    }
  }

  async function fetchMenuCalendar() {
    try {
      const response = await api.get('/menu-calendar');
      menuCalendar.value = (response.data || []).map(entry => {
        const dish = dishes.value.find(d => (d.name || '').toLowerCase() === (entry.dish_name || '').toLowerCase()) || {};
        return {
          id: entry.id,
          date: entry.date ? String(entry.date).split('T')[0] : '',
          dishId: dish.id || null,
          dishName: entry.dish_name,
          mealType: entry.meal_type,
          dietCategory: (dish.dietCategories && dish.dietCategories.length > 0) ? dish.dietCategories[0] : 'Normal Diet (Regular Diet)',
          cost: dish.cost || 0,
          calories: dish.calories || 0
        };
      });
    } catch (e) {
      console.error('Error fetching menu calendar:', e);
    }
  }

  async function addMenuCalendarEntry(entry) {
    try {
      const response = await api.post('/menu-calendar', {
        date: entry.date,
        meal_type: entry.mealType,
        dish_name: entry.dishName
      });
      const created = response.data;
      if (created && created.id) {
        const dish = dishes.value.find(d => (d.name || '').toLowerCase() === (created.dish_name || '').toLowerCase()) || {};
        menuCalendar.value.push({
          id: created.id,
          date: created.date ? String(created.date).split('T')[0] : entry.date,
          dishId: dish.id || entry.dishId || null,
          dishName: created.dish_name || entry.dishName,
          mealType: created.meal_type || entry.mealType,
          dietCategory: (dish.dietCategories && dish.dietCategories.length > 0) ? dish.dietCategories[0] : (entry.dietCategory || 'Normal Diet (Regular Diet)'),
          cost: dish.cost ?? entry.cost ?? 0,
          calories: dish.calories ?? entry.calories ?? 0
        });
      } else {
        await fetchMenuCalendar();
      }
      return response.data;
    } catch (e) {
      console.error('Error adding menu calendar entry:', e);
      throw e;
    }
  }

  async function deleteMenuCalendarEntry(id) {
    try {
      const response = await api.delete(`/menu-calendar/${id}`);
      menuCalendar.value = menuCalendar.value.filter(m => String(m.id) !== String(id));
      return response.data;
    } catch (e) {
      console.error('Error deleting menu calendar entry:', e);
      throw e;
    }
  }

  async function fetchActivityLogs() {
    try {
      const response = await api.get('/activity-logs');
      activityLogs.value = response.data.map(log => ({
        id: log.id,
        action: log.details || log.action,
        name: log.patient_name || log.performed_by,
        time: log.created_at,
        type: log.action,
        createdAt: log.created_at || null,
        updatedAt: log.updated_at || log.created_at || null
      })).sort((a, b) => new Date(b.updatedAt || b.time || 0) - new Date(a.updatedAt || a.time || 0));
    } catch (e) {
      console.error('Error fetching activity logs:', e);
    }
  }

  async function fetchNotifications(role = null) {
    try {
      const url = role ? `/notifications?role=${role}` : '/notifications';
      const response = await api.get(url);
      notifications.value = response.data.map(n => ({
        id: n.id,
        message: n.message,
        time: new Date(n.created_at).toLocaleString(),
        read: n.is_read,
        role: n.recipient_role
      }));
    } catch (e) {
      console.error('Error fetching notifications:', e);
    }
  }

  function getUnreadNotificationsCount(role) {
    if (role) {
      return notifications.value.filter(n => !n.read && n.role === role).length;
    }
    return notifications.value.filter(n => !n.read).length;
  }

  async function markNotificationAsRead(id) {
    try {
      await api.post(`/notifications/${id}/read`);
      const notif = notifications.value.find(n => n.id === id);
      if (notif) notif.read = true;
    } catch (e) {
      console.error('Error marking notification as read:', e);
    }
  }

  async function markAllNotificationsAsRead(role) {
    try {
      await api.post('/notifications/read-all', { role });
      notifications.value.forEach(n => {
        if (n.role === role && !n.read) {
          n.read = true;
        }
      });
    } catch (e) {
      console.error('Error marking all notifications as read:', e);
    }
  }

  async function fetchDoctorFilterOptions() {
    const authStore = useAuthStore();
    if (authStore.currentUser?.role !== 'Doctor') {
      return doctorFilterOptions.value;
    }
    try {
      const response = await api.get('/doctor/filter-options');
      if (response.data && typeof response.data === 'object') {
        doctorFilterOptions.value = {
          diet_types: Array.isArray(response.data.diet_types) ? response.data.diet_types : [],
          diagnoses: Array.isArray(response.data.diagnoses) ? response.data.diagnoses : [],
          rooms_and_beds: Array.isArray(response.data.rooms_and_beds) ? response.data.rooms_and_beds : [],
          allergy_statuses: Array.isArray(response.data.allergy_statuses) && response.data.allergy_statuses.length > 0
            ? response.data.allergy_statuses
            : ['With Recorded Allergies', 'No Known Allergies', 'Not Yet Recorded'],
          allergies: Array.isArray(response.data.allergies) ? response.data.allergies : [],
          meta: response.data.meta || doctorFilterOptions.value.meta
        };
      }
      return doctorFilterOptions.value;
    } catch (e) {
      console.error('Error fetching doctor filter options:', e);
      return doctorFilterOptions.value;
    }
  }

  async function fetchMedicalOrderTemplates() {
    try {
      const response = await api.get('/medical-order-templates');
      if (response.data && typeof response.data === 'object') {
        if (Array.isArray(response.data.templates)) {
          medicalOrderTemplates.value = response.data.templates;
        }
        if (Array.isArray(response.data.categories) && response.data.categories.length > 0) {
          medicalOrderCategories.value = response.data.categories;
        }
      }
      return medicalOrderTemplates.value;
    } catch (e) {
      console.error('Error fetching medical order templates:', e);
      return medicalOrderTemplates.value;
    }
  }

  async function submitMedicalOrderTemplate(payload) {
    const response = await api.post('/medical-order-templates', payload);
    fetchActivityLogs();
    return response.data;
  }

  async function fetchMedicalTerms() {
    try {
      const response = await api.get('/medical-terms');
      if (response.data) {
        medicalTerms.value = {
          chief_complaints: Array.isArray(response.data.chief_complaints) ? response.data.chief_complaints : [],
          diagnoses: Array.isArray(response.data.diagnoses) ? response.data.diagnoses : [],
          symptoms: Array.isArray(response.data.symptoms) ? response.data.symptoms : []
        };
      }
      return medicalTerms.value;
    } catch (e) {
      console.error('Error fetching medical terminology:', e);
      return medicalTerms.value;
    }
  }

  async function addMedicalTerm(type, name) {
    const response = await api.post('/medical-terms', { type, name });
    const items = Array.isArray(response.data?.items) ? response.data.items : null;
    if (items) {
      if (type === 'chief_complaint') {
        medicalTerms.value.chief_complaints = items;
      } else if (type === 'diagnosis') {
        medicalTerms.value.diagnoses = items;
      } else if (type === 'symptom') {
        medicalTerms.value.symptoms = items;
      }
    } else {
      await fetchMedicalTerms();
    }
    fetchActivityLogs();
    return response.data;
  }

  async function fetchDepartments(role = null) {
    try {
      if (role) {
        const response = await api.get('/departments', { params: { role } });
        const list = Array.isArray(response.data?.departments) ? response.data.departments : [];
        departmentsByRole.value = {
          ...departmentsByRole.value,
          [role]: list
        };
        return list;
      }
      const response = await api.get('/departments');
      if (response.data?.by_role && typeof response.data.by_role === 'object') {
        departmentsByRole.value = response.data.by_role;
      }
      return departmentsByRole.value;
    } catch (e) {
      console.error('Error fetching departments:', e);
      return role ? (departmentsByRole.value[role] || []) : departmentsByRole.value;
    }
  }

  async function addDepartment(role, name) {
    const response = await api.post('/departments', { role, name });
    const updatedList = Array.isArray(response.data?.departments) ? response.data.departments : null;
    if (updatedList) {
      departmentsByRole.value = {
        ...departmentsByRole.value,
        [role]: updatedList
      };
    } else {
      await fetchDepartments(role);
    }
    if (response.data?.outcome && response.data.outcome !== 'already_exists') {
      fetchActivityLogs();
    }
    return response.data;
  }

  return {
    patients,
    dishes,
    prescriptions,
    mealAssignments,
    menuCalendar,
    notifications,
    backflushHistory,
    users,
    activityLogs,
    inventory,
    stockMovementLogs,
    purchaseOrders,
    purchaseFilterOptions,
    settings,
    allMealAssignments,
    activeMealDate,
    medicalTerms,
    medicalOrderTemplates,
    medicalOrderCategories,
    doctorFilterOptions,
    departmentsByRole,

    // Methods
    fetchDoctorFilterOptions,
    fetchMedicalOrderTemplates,
    submitMedicalOrderTemplate,
    fetchMedicalTerms,
    addMedicalTerm,
    fetchDepartments,
    addDepartment,
    fetchPatients,
    patientsLoaded,
    getActiveAssignedPatientsCountForDoctor,
    fetchDishes,
    fetchIngredients,
    detectAllergens,
    fetchMealAssignments,
    fetchAllMealAssignments,
    fetchPatientMealHistory,
    fetchPurchaseHistory,
    fetchPurchaseFilterOptions,
    fetchFilteredPurchaseHistory,
    fetchStockMovementLogs,
    fetchBackflushHistory,
    fetchUsers,
    fetchMenuCalendar,
    fetchActivityLogs,
    addPatient,
    pendingPatientUpdates,
    fetchPendingPatientUpdates,
    approvePatientUpdate,
    rejectPatientUpdate,
    updatePatient,
    addDish,
    updateDish,
    deleteDish,
    addPrescription,
    addMealAssignment,
    clinicalNutritionSettings,
    fetchClinicalNutritionSettings,
    updateCalorieTarget,
    addMealAssignmentsBulk,
    checkDishConflicts,
    updateMealAssignmentStatus,
    batchUpdateMealAssignmentStatus,
    addPurchaseOrder,
    addBackflushHistory,
    voidPurchaseOrder,
    addUser,
    updateUser,
    deleteUser,
    getUnreadNotificationsCount,
    markNotificationAsRead,
    markAllNotificationsAsRead,
    fetchNotifications,
    addMenuCalendarEntry,
    deleteMenuCalendarEntry,
    fetchSettings,
    updateSettings,
    bulkUpdateWardStatus,
    wards,
    wardSummary,
    fetchWards,
    addWard,
    updateWard,
    toggleWardStatus,
    deleteWard,
    targetAssignPatientId,
    targetAssignTimestamp,
    requestMealAssignment,
    clearTargetAssignPatient,
    allergenCategories,
    ingredientMappings,
    fetchAllergenCategories,
    deleteAllergenCategory,
    ensureAllergenCategory,
    ensureDietaryRestrictionCategory,
    fetchIngredientMappings,
    saveIngredientMapping,
    updateIngredientMapping,
    deleteIngredientMapping,
    verifyIngredient,
    acknowledgeIngredientReview,
    approveIngredientMapping,
    outpatientHistory,
    fetchOutpatientHistory,
    fetchPaginatedPatientHistory,
    readmitPatient,
    reassignDoctor,
    fetchDoctorHistory
  };
});
