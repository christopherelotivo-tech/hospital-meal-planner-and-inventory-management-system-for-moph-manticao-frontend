import { defineStore } from 'pinia';
import { ref } from 'vue';
import api from '@/utils/api';

export const useAuthStore = defineStore('auth', () => {
  const currentUser = ref(null);
  const selectedRole = ref(localStorage.getItem('moph_selected_role') || null);
  const isAuthenticated = ref(false);

  // Initialize store state from localStorage (persists login across refreshes)
  function init() {
    const storedUser = localStorage.getItem('moph_auth_user');
    const storedToken = localStorage.getItem('moph_auth_token');
    
    if (storedUser && storedToken) {
      try {
        currentUser.value = JSON.parse(storedUser);
        selectedRole.value = currentUser.value.role;
        isAuthenticated.value = true;
      } catch (e) {
        logout();
      }
    }
  }

  function selectRole(role) {
    selectedRole.value = role;
    localStorage.setItem('moph_selected_role', role);
  }

  async function login(email, password, role) {
    try {
      const response = await api.post('/login', {
        email,
        password,
      });

      const { token, user } = response.data;

      // Validate that the logged-in user matches the role they chose on the login page
      if (user.role.toLowerCase() !== role.toLowerCase()) {
        throw new Error(`Unauthorized. This account is registered as a ${user.role}.`);
      }

      // Save token & user details
      localStorage.setItem('moph_auth_token', token);
      localStorage.setItem('moph_auth_user', JSON.stringify(user));

      currentUser.value = user;
      selectedRole.value = user.role;
      isAuthenticated.value = true;

      return { success: true };
    } catch (error) {
      console.error('Login failed:', error);
      const msg = error.response?.data?.message 
        || error.message 
        || 'Invalid credentials. Please check your email and password.';
      return { success: false, message: msg };
    }
  }

  async function updateOwnPassword(newPassword) {
    try {
      await api.post('/change-password', { password: newPassword });
      
      // Update local state to remove the force flag
      if (currentUser.value) {
        currentUser.value.force_password_change = false;
        localStorage.setItem('moph_auth_user', JSON.stringify(currentUser.value));
      }
      return { success: true };
    } catch (error) {
      console.error('Failed to update password:', error);
      return { success: false, message: error.response?.data?.message || 'Failed to update password' };
    }
  }

  async function logout() {
    try {
      await api.post('/logout');
    } catch (e) {
      console.warn('Logout API call failed, clearing local state anyway');
    } finally {
      localStorage.removeItem('moph_auth_token');
      localStorage.removeItem('moph_auth_user');

      currentUser.value = null;
      selectedRole.value = null;
      isAuthenticated.value = false;
    }
  }

  return {
    currentUser,
    selectedRole,
    isAuthenticated,
    init,
    selectRole,
    login,
    updateOwnPassword,
    logout
  };
});