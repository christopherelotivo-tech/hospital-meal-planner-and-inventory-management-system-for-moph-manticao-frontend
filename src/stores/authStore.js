import { defineStore } from 'pinia';
import { ref } from 'vue';
import api, { abortActiveSessionRequests } from '@/utils/api';

const REMEMBERED_EMAILS_KEY = 'moph_remembered_emails';
const LEGACY_REMEMBERED_SESSIONS_KEY = 'moph_remembered_sessions';
const LEGACY_REMEMBERED_CREDENTIALS_KEY = 'moph_remembered_credentials';

export const ROLE_PORTAL_MAP = {
  'Admissions Admin': '/admissions',
  'Doctor': '/doctor',
  'Dietitian': '/dietitian',
  'Purchasing Officer': '/purchasing-officer',
  'Kitchen Staff': '/kitchen-staff',
  'Food Server': '/food-server'
};

function readRememberedEmailsMap() {
  try {
    const raw = localStorage.getItem(REMEMBERED_EMAILS_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : {};
  } catch (_) {
    return {};
  }
}

function writeRememberedEmailsMap(map) {
  try {
    if (!map || Object.keys(map).length === 0) {
      localStorage.removeItem(REMEMBERED_EMAILS_KEY);
    } else {
      localStorage.setItem(REMEMBERED_EMAILS_KEY, JSON.stringify(map));
    }
  } catch (e) {
    console.warn('Unable to persist remembered emails:', e);
  }
}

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

  function getRememberedEmail(role) {
    if (!role) return '';
    const map = readRememberedEmailsMap();
    const entry = map[role];
    if (!entry) return '';
    if (typeof entry === 'string') return entry;
    return entry.remember && entry.email ? String(entry.email) : '';
  }

  function setRememberedEmail(role, email, remember) {
    if (!role) return;
    const map = readRememberedEmailsMap();
    const cleanEmail = String(email || '').trim();
    if (remember && cleanEmail) {
      map[role] = {
        email: cleanEmail,
        remember: true,
        updatedAt: Date.now()
      };
    } else {
      delete map[role];
    }
    writeRememberedEmailsMap(map);
  }

  function syncCurrentUserProfile(updatedUser) {
    if (!updatedUser) return;
    const previousEmail = currentUser.value?.email;
    const previousUsername = currentUser.value?.username;

    currentUser.value = { ...(currentUser.value || {}), ...updatedUser };
    sessionStorage.setItem('moph_auth_user', JSON.stringify(currentUser.value));

    // Keep remembered email or username in sync only if that exact field was edited
    const role = currentUser.value.role;
    const remembered = role ? getRememberedEmail(role) : '';
    if (role && remembered) {
      if (previousEmail && remembered.toLowerCase() === String(previousEmail).toLowerCase() && updatedUser.email) {
        setRememberedEmail(role, updatedUser.email, true);
      } else if (previousUsername && remembered.toLowerCase() === String(previousUsername).toLowerCase() && updatedUser.username) {
        setRememberedEmail(role, updatedUser.username, true);
      }
    }
  }

  // Initialize store state from sessionStorage (per-tab login; never auto-logs in across closed tabs/logouts)
  function init() {
    // Ensure no auto-login session tokens persist in localStorage
    try {
      localStorage.removeItem(LEGACY_REMEMBERED_SESSIONS_KEY);
      localStorage.removeItem('moph_auth_token');
      localStorage.removeItem('moph_auth_user');

      // Migrate any previously stored identifier in moph_remembered_credentials into moph_remembered_emails
      const legacyRaw = localStorage.getItem(LEGACY_REMEMBERED_CREDENTIALS_KEY);
      if (legacyRaw) {
        const legacyMap = JSON.parse(legacyRaw);
        if (legacyMap && typeof legacyMap === 'object') {
          const currentMap = readRememberedEmailsMap();
          for (const [role, val] of Object.entries(legacyMap)) {
            if (val?.remember && val?.identifier && !currentMap[role]) {
              currentMap[role] = {
                email: String(val.identifier),
                remember: true,
                updatedAt: Date.now()
              };
            }
          }
          writeRememberedEmailsMap(currentMap);
        }
        localStorage.removeItem(LEGACY_REMEMBERED_CREDENTIALS_KEY);
      }
    } catch (_) {
      // Ignore storage cleanup errors
    }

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

  async function login(email, password, role, rememberMe = false) {
    try {
      const cleanInput = String(email || '').trim();
      const shouldRemember = Boolean(rememberMe);

      const response = await api.post('/login', {
        email: cleanInput,
        password,
        role
      });

      const { token, user } = response.data;

      // Validate that the logged-in user matches the role they chose on the login page
      if (user.role.toLowerCase() !== role.toLowerCase()) {
        throw new Error(`Unauthorized. This account is registered as a ${user.role}.`);
      }

      // Save token & user details per browser tab only (no persistent auto-login token)
      sessionStorage.setItem('moph_auth_token', token);
      sessionStorage.setItem('moph_auth_user', JSON.stringify(user));
      sessionStorage.setItem('moph_selected_role', user.role);

      // Remember the exact email or username entered by the user for this role when "Remember me" is checked
      if (shouldRemember) {
        setRememberedEmail(user.role, cleanInput, true);
      } else {
        setRememberedEmail(user.role, '', false);
      }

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
    abortActiveSessionRequests();
    const roleToKeep = preserveRole ? (currentUser.value?.role || selectedRole.value) : null;

    sessionStorage.removeItem('moph_auth_token');
    sessionStorage.removeItem('moph_auth_user');
    sessionStorage.removeItem('moph_auth_remember');
    localStorage.removeItem('moph_auth_token');
    localStorage.removeItem('moph_auth_user');
    localStorage.removeItem(LEGACY_REMEMBERED_SESSIONS_KEY);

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
    const tokenToRevoke = sessionStorage.getItem('moph_auth_token');

    // Clear local session and abort in-flight portal requests IMMEDIATELY (synchronously)
    // so navigating straight back to /select-role -> /login is never overwritten or reloaded
    clearLocalSession({ preserveRole, notice, noticeType });

    if (!skipApi && tokenToRevoke) {
      try {
        await api.post(
          '/logout',
          {},
          {
            headers: { Authorization: `Bearer ${tokenToRevoke}` },
            skipAuthInterceptor: true,
            skipSessionAbort: true
          }
        );
      } catch (e) {
        console.warn('Logout API call failed after local session was already cleared');
      }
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
    getRememberedEmail,
    setRememberedEmail,
    syncCurrentUserProfile,
    init,
    selectRole,
    login,
    updateOwnPassword,
    clearLocalSession,
    logout
  };
});
