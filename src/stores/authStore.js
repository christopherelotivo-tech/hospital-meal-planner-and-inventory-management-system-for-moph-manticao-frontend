import { defineStore } from 'pinia';
import { ref } from 'vue';
import api from '@/utils/api';

export const useAuthStore = defineStore('auth', () => {
  const currentUser = ref(null);
  const selectedRole = ref(sessionStorage.getItem('moph_selected_role') || null);
  const isAuthenticated = ref(false);
  const authNotice = ref(sessionStorage.getItem('moph_auth_notice') || '');
  const authNoticeType = ref(sessionStorage.getItem('moph_auth_notice_type') || 'success');

  function setAuthNotice(message, type = 'success') {
    authNotice.value = message || '';
    authNoticeType.value = type;
    if (message) {
      sessionStorage.setItem('moph_auth_notice', message);
      sessionStorage.setItem('moph_auth_notice_type', type);
    } else {
      sessionStorage.removeItem('moph_auth_notice');
      sessionStorage.removeItem('moph_auth_notice_type');
    }
  }

  function clearAuthNotice() {
    setAuthNotice('', 'success');
  }

  // Initialize store state from sessionStorage (per-tab login; persists across F5 refreshes without colliding across tabs)
  function init() {
    const storedUser = sessionStorage.getItem('moph_auth_user');
    const storedToken = sessionStorage.getItem('moph_auth_token');
    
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
    sessionStorage.setItem('moph_selected_role', role);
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

      // Save token & user details per browser tab
      sessionStorage.setItem('moph_auth_token', token);
      sessionStorage.setItem('moph_auth_user', JSON.stringify(user));
      clearAuthNotice();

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
      const response = await api.post('/change-password', { password: newPassword });
      const msg = response.data?.message || 'Your password has been changed successfully. Please log in again using your new password.';
      return { success: true, message: msg };
    } catch (error) {
      console.error('Failed to update password:', error);
      return { success: false, message: error.response?.data?.message || 'Failed to update password' };
    }
  }

  function clearLocalSession({ preserveRole = false, notice = '', noticeType = 'success' } = {}) {
    const roleToKeep = preserveRole ? (currentUser.value?.role || selectedRole.value) : null;

    sessionStorage.removeItem('moph_auth_token');
    sessionStorage.removeItem('moph_auth_user');
    localStorage.removeItem('moph_auth_token');
    localStorage.removeItem('moph_auth_user');

    if (roleToKeep) {
      sessionStorage.setItem('moph_selected_role', roleToKeep);
      selectedRole.value = roleToKeep;
    } else {
      sessionStorage.removeItem('moph_selected_role');
      selectedRole.value = null;
    }

    currentUser.value = null;
    isAuthenticated.value = false;

    if (notice) {
      setAuthNotice(notice, noticeType);
    }
  }

  async function logout(options = {}) {
    const { preserveRole = false, notice = '', noticeType = 'success', skipApi = false } = options;
    try {
      if (!skipApi && sessionStorage.getItem('moph_auth_token')) {
        await api.post('/logout');
      }
    } catch (e) {
      console.warn('Logout API call failed, clearing local state anyway');
    } finally {
      clearLocalSession({ preserveRole, notice, noticeType });
    }
  }

  return {
    currentUser,
    selectedRole,
    isAuthenticated,
    authNotice,
    authNoticeType,
    setAuthNotice,
    clearAuthNotice,
    init,
    selectRole,
    login,
    updateOwnPassword,
    clearLocalSession,
    logout
  };
});