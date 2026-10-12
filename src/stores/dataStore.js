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

export const useDataStore = defineStore('data', () => {
  const patients = ref([]);
  const pendingPatientUpdates = ref([]);
  const prescriptions = ref([]);
  const mealAssignments = ref([]);
  const allMealAssignments = ref([]);
  const dishes = ref([]);
  const menuCalendar = ref([]);
  const notifications = ref([]);
  const backflushHistory = ref([]);
  const users = ref([]);
  const activityLogs = ref([]);
  const settings = ref({
    daily_budget_limit: 150
  });
  
  // Inventory (Ingredients in DB)
  const inventory = ref([]);
  const stockMovementLogs = ref([]);
  const purchaseOrders = ref([]);

  // --- API FETCH METHODS ---
  
  async function fetchPatients(status = null) {
    try {
      const url = status ? `/patients?status=${status}` : '/patients';
      const response = await api.get(url);
      patients.value = response.data.map(p => {
        let frontendStatus = 'Active';
        if (p.status === 'discharged') frontendStatus = 'Discharged';
        if (p.status === 'pending') frontendStatus = 'Pending';
        if (p.status === 'Active') frontendStatus = 'Active';

        return {
          id: p.id,
          name: `${p.first_name} ${p.last_name}`,
          dob: p.dob || '',
          age: parseInt(p.age || 0),
          gender: p.gender || '',
          contactNumber: p.contact_number || '',
          address: p.address || '',
          physician: p.physician || '',
          chiefComplaint: p.chief_complaint || '',
            condition: p.condition || '',
            comorbidities: p.comorbidities || '',
          height: p.height ? parseFloat(p.height) : null,
          weight: p.weight ? parseFloat(p.weight) : null,
          bloodType: p.blood_type || '',
          allergies: p.dietary_restrictions || '',
          ward: p.ward || '',
          room: p.room_number || '',
          admissionDate: p.admission_date || '',
          admissionType: p.admission_type || 'Emergency',
          emergencyContactName: p.emergency_contact_name || '',
          emergencyContactRel: p.emergency_contact_rel || '',
          emergencyContactNumber: p.emergency_contact_number || '',
          status: frontendStatus,
          createdAt: p.created_at || p.admission_date || new Date().toISOString(),
          updatedAt: p.updated_at || p.created_at || new Date().toISOString()
        };
      });

      // Populate prescriptions from patients
      prescriptions.value = response.data
        .filter(p => p.diet_prescription)
        .flatMap(p => {
          let rxData = p.diet_prescription;
          if (typeof rxData === 'string') {
            try { rxData = JSON.parse(rxData); } catch (err) { rxData = null; }
          }
          if (!rxData) return [];
          const rxList = Array.isArray(rxData) ? rxData : [rxData];
          return rxList.map(rx => ({
            ...rx,
            patientId: p.id,
            patientName: `${p.first_name} ${p.last_name}`,
            allergies: (Array.isArray(rx.allergies) ? rx.allergies : (typeof rx.allergies === 'string' && rx.allergies ? rx.allergies.split(',') : []))
              .map(s => (typeof s === 'string' ? s.trim() : String(s).trim()))
              .filter(s => s && !['none', 'n/a', 'na', 'nil', 'null', '-', 'none reported', 'no allergies', 'no known allergies', 'nka', 'nkda'].includes(s.toLowerCase())),
            restrictions: (Array.isArray(rx.restrictions) ? rx.restrictions : (typeof rx.restrictions === 'string' && rx.restrictions ? rx.restrictions.split(',') : []))
              .map(s => (typeof s === 'string' ? s.trim() : String(s).trim()))
              .filter(s => s && !['none', 'n/a', 'na', 'nil', 'null', '-', 'none reported', 'no restrictions', 'no specific restrictions'].includes(s.toLowerCase())),
            createdAt: rx.createdAt || rx.created_at || p.created_at,
            updatedAt: rx.updatedAt || rx.updated_at || p.updated_at || p.created_at
          }));
        }).sort((a, b) => new Date(b.updatedAt || 0) - new Date(a.updatedAt || 0));
    } catch (e) {
      console.error('Error fetching patients:', e);
    }
  }

  async function fetchDishes() {
    try {
      const response = await api.get('/dishes');
      dishes.value = response.data.map(dish => ({
        id: dish.id,
        name: dish.name,
        mealType: dish.category.charAt(0).toUpperCase() + dish.category.slice(1),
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
          qty: ing.pivot ? parseFloat(ing.pivot.quantity_required) : 0
        })),
        createdAt: dish.created_at || null,
        updatedAt: dish.updated_at || dish.created_at || null
      })).sort((a, b) => new Date(b.updatedAt || 0) - new Date(a.updatedAt || 0));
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
        dietary_type: (dish.dietCategories && dish.dietCategories.length > 0) ? dish.dietCategories.join(', ') : 'Normal Diet (Regular Diet)',
        cost: parseFloat(dish.cost || 0),
        calories: parseInt(dish.calories || 0),
        description: dish.description || null,
        component_type: dish.componentType || 'Protein/Viand',
        protein: parseFloat(dish.protein || 0),
        carbs: parseFloat(dish.carbs || 0),
        fat: parseFloat(dish.fat || 0),
        sodium: parseFloat(dish.sodium || 0),
        allergens: dish.allergens || [],
        ingredients: mappedIngredients
      };
      await api.post('/dishes', payload);
      await fetchDishes(); // Refresh list
    } catch (e) {
      console.error('Error adding dish:', e);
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
        dietary_type: (updates.dietCategories && updates.dietCategories.length > 0) ? updates.dietCategories.join(', ') : 'Normal Diet (Regular Diet)',
        cost: parseFloat(updates.cost || 0),
        calories: parseInt(updates.calories || 0),
        description: updates.description || null,
        component_type: updates.componentType || 'Protein/Viand',
        protein: parseFloat(updates.protein || 0),
        carbs: parseFloat(updates.carbs || 0),
        fat: parseFloat(updates.fat || 0),
        sodium: parseFloat(updates.sodium || 0),
        allergens: updates.allergens || [],
        ingredients: mappedIngredients
      };
      await api.put(`/dishes/${id}`, payload);
      await fetchDishes(); // Refresh list
    } catch (e) {
      console.error('Error updating dish:', e);
    }
  }

  async function deleteDish(id) {
    try {
      await api.delete(`/dishes/${id}`);
      await fetchDishes(); // Refresh list
    } catch (e) {
      console.error('Error deleting dish:', e);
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
        createdAt: ing.created_at || null,
        updatedAt: ing.updated_at || ing.created_at || null
      })).sort((a, b) => new Date(b.updatedAt || 0) - new Date(a.updatedAt || 0));
    } catch (e) {
      console.error('Error fetching ingredients:', e);
    }
  }

  async function fetchMealAssignments(date = null) {
    try {
      const formattedDate = date || getLocalDateStr();
      const response = await api.get(`/meal-assignments?date=${formattedDate}`);
      mealAssignments.value = response.data.map(ma => {
        // Build combined meal descriptions for food distribution views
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
          
          // Breakfast details
          breakfastCarb: ma.breakfast_carb || null,
          breakfastProtein: ma.breakfast_protein || null,
          breakfastSide: ma.breakfast_side || null,
          breakfastPortion: parseFloat(ma.breakfast_portion || 1.0),
          breakfastCost: parseFloat(ma.breakfast_cost || 0.0),
          breakfast: b || 'None Assigned',

          // Lunch details
          lunchCarb: ma.lunch_carb || null,
          lunchProtein: ma.lunch_protein || null,
          lunchSide: ma.lunch_side || null,
          lunchPortion: parseFloat(ma.lunch_portion || 1.0),
          lunchCost: parseFloat(ma.lunch_cost || 0.0),
          lunch: l || 'None Assigned',

          // Dinner details
          dinnerCarb: ma.dinner_carb || null,
          dinnerProtein: ma.dinner_protein || null,
          dinnerSide: ma.dinner_side || null,
          dinnerPortion: parseFloat(ma.dinner_portion || 1.0),
          dinnerCost: parseFloat(ma.dinner_cost || 0.0),
          dinner: d || 'None Assigned',

          // Totals and logs
          totalCost: parseFloat(ma.total_cost || 0.0),
          assignmentType: ma.assignment_type || 'individual',
          feedingInstructions: ma.feeding_instructions || '',
          assignedBy: ma.assigned_by || 'Dietitian'
        };
      });
    } catch (e) {
      console.error('Error fetching meal assignments:', e);
    }
  }

  async function fetchAllMealAssignments() {
    try {
      const response = await api.get(`/meal-assignments?date=all`);
      allMealAssignments.value = response.data.map(ma => {
        const b = [ma.breakfast_carb, ma.breakfast_protein, ma.breakfast_side].filter(Boolean).join(', ');
        const l = [ma.lunch_carb, ma.lunch_protein, ma.lunch_side].filter(Boolean).join(', ');
        const d = [ma.dinner_carb, ma.dinner_protein, ma.dinner_side].filter(Boolean).join(', ');

        return {
          id: ma.id,
          patientId: ma.patient_id,
          patientName: ma.patient ? `${ma.patient.first_name} ${ma.patient.last_name}` : 'Unknown',
          patient: ma.patient || null,
          ward: ma.patient?.ward || '',
          room: ma.patient?.room_number || '',
          bed: ma.patient?.bed_number || '',
          date: ma.schedule_date ? (ma.schedule_date.includes('T') ? getLocalDateStr(ma.schedule_date) : ma.schedule_date) : '',
          status: ma.status || 'pending',
          
          breakfast: b || '',
          breakfastCarb: ma.breakfast_carb || null,
          breakfastProtein: ma.breakfast_protein || null,
          breakfastSide: ma.breakfast_side || null,
          breakfastPortion: parseFloat(ma.breakfast_portion || 1.0),
          breakfastCost: parseFloat(ma.breakfast_cost || 0),
          breakfastStatus: ma.breakfast_status || 'pending',
          
          lunch: l || '',
          lunchCarb: ma.lunch_carb || null,
          lunchProtein: ma.lunch_protein || null,
          lunchSide: ma.lunch_side || null,
          lunchPortion: parseFloat(ma.lunch_portion || 1.0),
          lunchCost: parseFloat(ma.lunch_cost || 0),
          lunchStatus: ma.lunch_status || 'pending',
          
          dinner: d || '',
          dinnerCarb: ma.dinner_carb || null,
          dinnerProtein: ma.dinner_protein || null,
          dinnerSide: ma.dinner_side || null,
          dinnerPortion: parseFloat(ma.dinner_portion || 1.0),
          dinnerCost: parseFloat(ma.dinner_cost || 0),
          dinnerStatus: ma.dinner_status || 'pending',
          
          totalCost: parseFloat(ma.total_cost || 0),
          assignmentType: ma.assignment_type || 'individual',
          feedingInstructions: ma.feeding_instructions || '',
          assignedBy: ma.assigned_by || 'Dietitian',
          createdAt: ma.created_at || null,
          updatedAt: ma.updated_at || null
        };
      });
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

  async function fetchPurchaseHistory() {
    try {
      const response = await api.get('/purchases/history');
      const backendHistory = response.data.data || [];
      
      purchaseOrders.value = backendHistory.map(ph => {
        const mappedItems = (ph.items || []).map(item => ({
          name: item.ingredient?.name || 'Ingredient',
          qty: parseFloat(item.quantity_purchased),
          unit: item.ingredient?.unit_of_measurement || 'kg',
          cost: parseFloat(item.quantity_purchased) * parseFloat(item.unit_price)
        }));
        
        return {
          id: `PO-${ph.id}`,
          date: ph.purchased_at,
          marketLocation: 'Manticao',
          notes: ph.notes,
          purchasingOfficer: ph.purchasing_officer?.name || 'Officer',
          items: mappedItems,
          totalCost: mappedItems.reduce((sum, item) => sum + item.cost, 0)
        };
      });
    } catch (e) {
      console.error('Error fetching purchase history:', e);
    }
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
      await fetchPendingPatientUpdates();
      await fetchPatients();
      await fetchActivityLogs();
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
      const names = patient.name.trim().split(' ');
      const firstName = names[0] || '';
      const lastName = names.slice(1).join(' ') || 'Patient';

      let dbStatus = 'admitted';
      if (patient.status === 'Discharged') dbStatus = 'discharged';
      if (patient.status === 'Pending') dbStatus = 'pending';

      const payload = {
        first_name: firstName,
        last_name: lastName,
        dob: patient.dob || null,
        age: parseInt(patient.age || 0),
        gender: patient.gender || 'Male',
        contact_number: patient.contactNumber || null,
        address: patient.address || null,
        physician: patient.physician || null,
        chief_complaint: patient.chiefComplaint || null,
        condition: patient.condition || null,
        comorbidities: patient.comorbidities || null,
        height: patient.height || null,
        weight: patient.weight || null,
        blood_type: patient.bloodType || null,
        admission_date: patient.admissionDate ? patient.admissionDate.replace('T', ' ') : null,
        admission_type: patient.admissionType || 'Emergency',
        emergency_contact_name: patient.emergencyContactName || null,
        emergency_contact_rel: patient.emergencyContactRel || null,
        emergency_contact_number: patient.emergencyContactNumber || null,
        ward: patient.ward || null,
        dietary_restrictions: patient.allergies || '',
        status: dbStatus
      };

      await api.post('/patients', payload);
      await fetchPatients();
      await fetchActivityLogs();
    } catch (e) {
      console.error('Error adding patient:', e);
    }
  }

  async function updatePatient(id, updates) {
    try {
      const payload = {};
      
      if (updates.name) {
        const names = updates.name.trim().split(' ');
        payload.first_name = names[0] || '';
        payload.last_name = names.slice(1).join(' ') || 'Patient';
      }

      if (updates.dob !== undefined) payload.dob = updates.dob || null;
      if (updates.age !== undefined) payload.age = parseInt(updates.age || 0);
      if (updates.gender !== undefined) payload.gender = updates.gender;
      if (updates.contactNumber !== undefined) payload.contact_number = updates.contactNumber || null;
      if (updates.address !== undefined) payload.address = updates.address || null;
      if (updates.physician !== undefined) payload.physician = updates.physician || null;
      if (updates.condition !== undefined) payload.condition = updates.condition || null;
      if (updates.chiefComplaint !== undefined) payload.chief_complaint = updates.chiefComplaint || null;
      if (updates.comorbidities !== undefined) payload.comorbidities = updates.comorbidities || null;
      if (updates.height !== undefined) payload.height = updates.height || null;
      if (updates.weight !== undefined) payload.weight = updates.weight || null;
      if (updates.bloodType !== undefined) payload.blood_type = updates.bloodType || null;
      if (updates.admissionDate !== undefined) payload.admission_date = updates.admissionDate ? updates.admissionDate.replace('T', ' ') : null;
      if (updates.admissionType !== undefined) payload.admission_type = updates.admissionType || null;
      
      if (updates.emergencyContactName !== undefined) payload.emergency_contact_name = updates.emergencyContactName || null;
      if (updates.emergencyContactRel !== undefined) payload.emergency_contact_rel = updates.emergencyContactRel || null;
      if (updates.emergencyContactNumber !== undefined) payload.emergency_contact_number = updates.emergencyContactNumber || null;
      
      if (updates.ward !== undefined) payload.ward = updates.ward;
      if (updates.allergies !== undefined) payload.dietary_restrictions = updates.allergies;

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
        // Just return the response, don't fetchPatients yet since it's not applied
        return response.data;
      }
      
      await fetchPatients();
      await fetchActivityLogs();
      return response.data;
    } catch (e) {
      console.error('Error updating patient:', e);
      throw e;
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

      const payload = {
        diet_prescription: dbRxs
      };
      await api.put(`/patients/${prescription.patientId}`, payload);
      await fetchPatients();
      await fetchActivityLogs();
    } catch (e) {
      console.error('Error adding prescription:', e);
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
        assigned_by: assignment.assignedBy || 'Dietitian'
      };

      const res = await api.post('/meal-assignments', payload);
      await fetchMealAssignments(assignment.date);
      await fetchAllMealAssignments();
      return res.data;
    } catch (e) {
      console.error('Error assigning meal:', e);
      throw e;
    }
  }

  async function addMealAssignmentsBulk(assignments) {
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

      const response = await api.post('/meal-assignments/bulk', payload);
      if (assignments.length > 0) {
        await fetchMealAssignments(assignments[0].date);
      }
      return response.data;
    } catch (e) {
      console.error('Error bulk assigning meals:', e);
      throw e;
    }
  }

  async function updateMealAssignmentStatus(id, newStatus, mealTime = 'all') {
    try {
      await api.patch(`/meal-assignments/${id}/status`, {
        status: newStatus,
        meal_type: mealTime
      });
      await fetchMealAssignments();
      await fetchIngredients(); // Stock might have been backflushed
      await fetchBackflushHistory(); // Keep admin backflush log reactive
    } catch (e) {
      console.error('Error updating meal status:', e);
    }
  }

  async function bulkUpdateWardStatus(ward, date, status, mealTime = 'all') {
    try {
      await api.patch('/meal-assignments/ward-status', {
        ward,
        schedule_date: date,
        status,
        meal_type: mealTime
      });
      await fetchMealAssignments(date);
      await fetchIngredients();
      await fetchBackflushHistory(); // Keep admin backflush log reactive
    } catch (e) {
      console.error('Error bulk updating ward status:', e);
      throw e;
    }
  }

  async function addPurchaseOrder(po) {
    try {
      const itemsPayload = [];
      for (const item of po.items) {
        let ingredient = inventory.value.find(i => i.name.toLowerCase() === item.name.toLowerCase());
        
        if (!ingredient) {
          // Auto-create unplanned/new ingredient in the backend
          const newIngRes = await api.post('/ingredients', {
            name: item.name,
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
        
        itemsPayload.push({
          ingredient_id: ingredient.id,
          quantity_purchased: parseFloat(item.qty),
          unit_price: parseFloat(item.cost) / parseFloat(item.qty)
        });
      }

      await api.post('/purchases', {
        purchased_at: po.date || getLocalDateStr(),
        notes: po.notes || 'Market purchase',
        items: itemsPayload
      });

      await fetchPurchaseHistory();
      await fetchStockMovementLogs();
      await fetchIngredients();
    } catch (e) {
      console.error('Error logging purchase order:', e);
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
    } catch (e) {
      console.error('Error adding backflush history:', e);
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
      await fetchPurchaseHistory();
      await fetchStockMovementLogs();
      await fetchIngredients();
    } catch (e) {
      console.error('Error voiding purchase order:', e);
      throw e;
    }
  }

  async function fetchUsers() {
    try {
      const response = await api.get('/users');
      users.value = response.data.map(user => ({
        id: user.id,
          name: user.name,
          username: user.username || '',
          role: user.role,
          email: user.email,
        department: user.department || '',
        contactNumber: user.contact_number || '',
        photo: user.photo || '',
        status: 'Active',
        createdAt: user.created_at || null,
        updatedAt: user.updated_at || user.created_at || null
      }));
    } catch (e) {
      console.error('Error fetching users:', e);
    }
  }

  async function addUser(userData) {
    try {
      const payload = {
        name: userData.name,
        username: userData.username,
        role: userData.role,
        email: userData.email,
        password: userData.password,
        department: userData.department,
        contact_number: userData.contactNumber,
        photo: userData.photo
      };
      const response = await api.post('/users', payload);
      await fetchUsers();
      const createdUser = response.data;
      return {
        id: createdUser.id,
        name: createdUser.name,
        role: createdUser.role,
        email: createdUser.email,
        department: createdUser.department || '',
        contactNumber: createdUser.contact_number || '',
        photo: createdUser.photo || '',
        status: 'Active'
      };
    } catch (e) {
      console.error('Error adding user:', e);
      throw e;
    }
  }

  async function updateUser(id, updates) {
    try {
      const payload = {
        name: updates.name,
        username: updates.username,
        role: updates.role,
        email: updates.email,
        department: updates.department,
        contact_number: updates.contactNumber,
        photo: updates.photo
      };
      if (updates.password) {
        payload.password = updates.password;
      }
      await api.put(`/users/${id}`, payload);
      await fetchUsers();
      
      // If the updated user is the current logged in user, update authStore and localStorage
      const authStore = useAuthStore();
      if (authStore.currentUser && authStore.currentUser.id === id) {
        const updatedUser = users.value.find(u => u.id === id);
        if (updatedUser) {
          authStore.currentUser = { ...authStore.currentUser, ...updatedUser };
          localStorage.setItem('moph_auth_user', JSON.stringify(authStore.currentUser));
        }
      }
    } catch (e) {
      console.error('Error updating user:', e);
    }
  }

  async function deleteUser(id) {
    try {
      await api.delete(`/users/${id}`);
      await fetchUsers();
    } catch (e) {
      console.error('Error deleting user:', e);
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
      await api.post('/menu-calendar', {
        date: entry.date,
        meal_type: entry.mealType,
        dish_name: entry.dishName
      });
      await fetchMenuCalendar();
    } catch (e) {
      console.error('Error adding menu calendar entry:', e);
    }
  }

  async function deleteMenuCalendarEntry(id) {
    try {
      await api.delete(`/menu-calendar/${id}`);
      await fetchMenuCalendar();
    } catch (e) {
      console.error('Error deleting menu calendar entry:', e);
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
    settings,
    allMealAssignments,

    // Methods
    fetchPatients,
    fetchDishes,
    fetchIngredients,
    fetchMealAssignments,
    fetchAllMealAssignments,
    fetchPatientMealHistory,
    fetchPurchaseHistory,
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
    addMealAssignmentsBulk,
    updateMealAssignmentStatus,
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
    bulkUpdateWardStatus
  };
});
