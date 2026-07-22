import { defineStore } from 'pinia';
import { ref } from 'vue';
import api from '@/utils/api';
import { useAuthStore } from './authStore';

export const useDataStore = defineStore('data', () => {
  const patients = ref([]);
  const prescriptions = ref([]);
  const mealAssignments = ref([]);
  const dishes = ref([]);
  const menuCalendar = ref(JSON.parse(localStorage.getItem('moph_menu_calendar') || '[]'));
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
          condition: p.condition || '',
          height: p.height ? parseFloat(p.height) : null,
          weight: p.weight ? parseFloat(p.weight) : null,
          bloodType: p.blood_type || '',
          allergies: p.dietary_restrictions || '',
          ward: p.ward || '',
          admissionDate: p.admission_date || '',
          admissionType: p.admission_type || 'Emergency',
          emergencyContactName: p.emergency_contact_name || '',
          emergencyContactRel: p.emergency_contact_rel || '',
          emergencyContactNumber: p.emergency_contact_number || '',
          status: frontendStatus
        };
      });

      // Populate prescriptions from patients
      prescriptions.value = response.data
        .filter(p => p.diet_prescription)
        .map(p => {
          const rx = typeof p.diet_prescription === 'string' ? JSON.parse(p.diet_prescription) : p.diet_prescription;
          return {
            ...rx,
            patientId: p.id,
            patientName: `${p.first_name} ${p.last_name}`
          };
        });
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
        dietCategories: dish.dietary_type ? [dish.dietary_type] : ['Normal Diet (Regular Diet)'],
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
        }))
      }));
    } catch (e) {
      console.error('Error fetching dishes:', e);
    }
  }

  async function addDish(dish) {
    try {
      const mappedIngredients = (dish.ingredients || [])
        .map(ing => {
          const invItem = inventory.value.find(i => i.name.toLowerCase() === ing.name.toLowerCase());
          return invItem ? {
            id: invItem.id,
            quantity_required: parseFloat(ing.qty || 0)
          } : null;
        })
        .filter(Boolean);

      const payload = {
        name: dish.name,
        category: dish.mealType ? dish.mealType.toLowerCase() : 'lunch',
        dietary_type: (dish.dietCategories && dish.dietCategories.length > 0) ? dish.dietCategories[0] : 'Normal Diet',
        cost: parseFloat(dish.cost || 0),
        calories: parseInt(dish.calories || 0),
        description: dish.description || null,
        component_type: dish.componentType || 'Protein/Viand',
        protein: parseFloat(dish.protein || 0),
        carbs: parseFloat(dish.carbs || 0),
        fat: parseFloat(dish.fat || 0),
        sodium: parseFloat(dish.sodium || 0),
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
      const mappedIngredients = (updates.ingredients || [])
        .map(ing => {
          const invItem = inventory.value.find(i => i.name.toLowerCase() === ing.name.toLowerCase());
          return invItem ? {
            id: invItem.id,
            quantity_required: parseFloat(ing.qty || 0)
          } : null;
        })
        .filter(Boolean);

      const payload = {
        name: updates.name,
        category: updates.mealType ? updates.mealType.toLowerCase() : 'lunch',
        dietary_type: (updates.dietCategories && updates.dietCategories.length > 0) ? updates.dietCategories[0] : 'Normal Diet',
        cost: parseFloat(updates.cost || 0),
        calories: parseInt(updates.calories || 0),
        description: updates.description || null,
        component_type: updates.componentType || 'Protein/Viand',
        protein: parseFloat(updates.protein || 0),
        carbs: parseFloat(updates.carbs || 0),
        fat: parseFloat(updates.fat || 0),
        sodium: parseFloat(updates.sodium || 0),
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
        type: ing.unit_of_measurement === 'kg' ? 'Perishable' : 'Non-Perishable',
        quantity: parseFloat(ing.stock_quantity),
        unit: ing.unit_of_measurement,
        reorderLevel: parseFloat(ing.reorder_level),
        status: parseFloat(ing.stock_quantity) <= parseFloat(ing.reorder_level) ? 'Low Stock' : 'In Stock',
        calories: parseFloat(ing.calories_per_unit || 0),
        protein: parseFloat(ing.protein_per_unit || 0),
        carbs: parseFloat(ing.carbs_per_unit || 0),
        fat: parseFloat(ing.fat_per_unit || 0),
        sodium: parseFloat(ing.sodium_per_unit || 0)
      }));
    } catch (e) {
      console.error('Error fetching ingredients:', e);
    }
  }

  async function fetchMealAssignments(date = null) {
    try {
      const formattedDate = date || new Date().toISOString().split('T')[0];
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
          date: ma.schedule_date,
          status: ma.status,
          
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
          feedingInstructions: ma.feeding_instructions || '',
          assignedBy: ma.assigned_by || 'Dietitian'
        };
      });
    } catch (e) {
      console.error('Error fetching meal assignments:', e);
    }
  }

  async function fetchPurchaseHistory() {
    try {
      const response = await api.get('/purchases/history');
      const backendHistory = response.data.data || [];
      
      purchaseOrders.value = backendHistory.map(ph => ({
        id: `PO-${ph.id}`,
        purchasedAt: ph.purchased_at,
        notes: ph.notes,
        purchasingOfficer: ph.purchasing_officer?.name || 'Officer',
        items: (ph.items || []).map(item => ({
          name: item.ingredient?.name || 'Ingredient',
          qty: parseFloat(item.quantity_purchased),
          unit: item.ingredient?.unit_of_measurement || 'kg',
          cost: parseFloat(item.quantity_purchased) * parseFloat(item.unit_price)
        }))
      }));

      // Flatten items into logs
      const logs = [];
      backendHistory.forEach(ph => {
        (ph.items || []).forEach(item => {
          logs.push({
            id: `SML-${item.id}`,
            timestamp: item.created_at,
            itemName: item.ingredient?.name || 'Ingredient',
            action: 'Stock In',
            quantity: parseFloat(item.quantity_purchased),
            unitPrice: parseFloat(item.unit_price),
            totalCost: parseFloat(item.quantity_purchased) * parseFloat(item.unit_price),
            reference: `PO-${ph.id}`,
            performedBy: ph.purchasing_officer?.name || 'Purchasing Officer'
          });
        });
      });
      stockMovementLogs.value = logs;
    } catch (e) {
      console.error('Error fetching purchase history:', e);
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
        condition: patient.condition || null,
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

      await api.put(`/patients/${id}`, payload);
      await fetchPatients();
    } catch (e) {
      console.error('Error updating patient:', e);
    }
  }

  async function addPrescription(prescription) {
    try {
      // Just update the patient's diet_prescription field
      const payload = {
        diet_prescription: prescription
      };
      await api.put(`/patients/${prescription.patientId}`, payload);
      await fetchPatients();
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
        feeding_instructions: assignment.feedingInstructions || null,
        assigned_by: assignment.assignedBy || 'Dietitian'
      };

      await api.post('/meal-assignments', payload);
      await fetchMealAssignments(assignment.date);
    } catch (e) {
      console.error('Error assigning meal:', e);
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

  async function updateMealAssignmentStatus(id, newStatus) {
    try {
      await api.patch(`/meal-assignments/${id}/status`, {
        status: newStatus
      });
      await fetchMealAssignments();
      await fetchIngredients(); // Stock might have been backflushed
    } catch (e) {
      console.error('Error updating meal status:', e);
    }
  }

  async function bulkUpdateWardStatus(ward, date, status) {
    try {
      await api.patch('/meal-assignments/ward-status', {
        ward,
        schedule_date: date,
        status
      });
      await fetchMealAssignments(date);
      await fetchIngredients();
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
        purchased_at: po.date || new Date().toISOString().split('T')[0],
        notes: po.notes || 'Market purchase',
        items: itemsPayload
      });

      await fetchPurchaseHistory();
      await fetchIngredients();
    } catch (e) {
      console.error('Error logging purchase order:', e);
    }
  }

  async function fetchUsers() {
    try {
      const response = await api.get('/users');
      users.value = response.data.map(user => ({
        id: user.id,
        name: user.name,
        role: user.role,
        email: user.email,
        department: user.department || '',
        contactNumber: user.contact_number || '',
        photo: user.photo || '',
        status: 'Active'
      }));
    } catch (e) {
      console.error('Error fetching users:', e);
    }
  }

  async function addUser(userData) {
    try {
      const payload = {
        name: userData.name,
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

  function addMenuCalendarEntry(entry) {
    menuCalendar.value.push(entry);
    localStorage.setItem('moph_menu_calendar', JSON.stringify(menuCalendar.value));
  }

  function deleteMenuCalendarEntry(id) {
    menuCalendar.value = menuCalendar.value.filter(m => m.id !== id);
    localStorage.setItem('moph_menu_calendar', JSON.stringify(menuCalendar.value));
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

    // Methods
    fetchPatients,
    fetchDishes,
    fetchIngredients,
    fetchMealAssignments,
    fetchPurchaseHistory,
    fetchUsers,
    addPatient,
    updatePatient,
    addDish,
    updateDish,
    deleteDish,
    addPrescription,
    addMealAssignment,
    addMealAssignmentsBulk,
    updateMealAssignmentStatus,
    addPurchaseOrder,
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