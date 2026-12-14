import axios from 'axios';

/**
 * Converts technical HTTP, network, and validation errors into clear, conversational warnings.
 * Example: Instead of "Validation Error 422" -> "Cannot assign Chicken Curry because the patient is allergic to Chicken"
 */
export function formatFriendlyErrorMessage(error) {
  if (!error) return 'An unexpected issue occurred. Please try again.';

  // 1. Network / Connection errors
  if (!error.response) {
    if (error.code === 'ECONNABORTED' || (error.message && error.message.toLowerCase().includes('timeout'))) {
      return 'The request timed out before a confirmation was received. Please verify whether the change was saved before retrying.';
    }
    return 'Unable to connect to the hospital system. Please check your internet connection.';
  }

  const { status, data } = error.response;
  const rawMsg = data?.message || '';

  // 2. If the backend already provided a specific human-readable message (e.g. allergen conflict, budget, date)
  const isTechnical = 
    !rawMsg ||
    rawMsg.includes('Validation Error') ||
    rawMsg.includes('Request failed with status code') ||
    rawMsg.toLowerCase().includes('the given data was invalid') ||
    rawMsg.includes('SQLSTATE') ||
    rawMsg.includes('Syntax error') ||
    rawMsg.includes('Stack trace') ||
    rawMsg.includes('Call to undefined');

  if (!isTechnical && rawMsg.trim().length > 0) {
    return rawMsg.trim();
  }

  // 3. Extract and translate field-level validation errors (e.g. Laravel 422 errors)
  if (data?.errors && typeof data.errors === 'object') {
    const errorEntries = Object.entries(data.errors);
    if (errorEntries.length > 0) {
      const friendlyMessages = [];
      for (const [field, messages] of errorEntries) {
        const msgList = Array.isArray(messages) ? messages : [messages];
        for (const m of msgList) {
          if (typeof m === 'string') {
            const clean = m.trim();
            if (field.includes('patient_id') || clean.toLowerCase().includes('patient')) {
              friendlyMessages.push('Please select a valid patient.');
            } else if (field.includes('schedule_date') || clean.toLowerCase().includes('date')) {
              friendlyMessages.push('Please choose a valid schedule date.');
            } else if (field.includes('cost') || clean.toLowerCase().includes('cost')) {
              friendlyMessages.push('Please enter a valid meal cost.');
            } else if (field.includes('password')) {
              friendlyMessages.push('Please enter a secure password with at least 8 characters.');
            } else if (field.includes('email')) {
              friendlyMessages.push('Please provide a valid email address.');
            } else if (field.includes('name')) {
              friendlyMessages.push('Please provide a valid name.');
            } else if (!clean.includes('is invalid') && !clean.includes('field is required')) {
              friendlyMessages.push(clean);
            } else {
              const friendlyFieldName = field.replace(/_/g, ' ');
              friendlyMessages.push(`Please provide a valid ${friendlyFieldName}.`);
            }
          }
        }
      }
      if (friendlyMessages.length > 0) {
        return friendlyMessages.slice(0, 2).join(' ');
      }
    }
  }

  // 4. Conversational HTTP status code fallbacks
  switch (status) {
    case 400:
      return 'The requested action cannot be completed. Please review the details and try again.';
    case 401:
      return 'Your session has expired. Please log in again to continue.';
    case 403:
      return 'You do not have authorization to perform this clinical action.';
    case 404:
      return 'The requested record could not be found. It may have been updated or removed.';
    case 409:
      return 'This record was already updated or conflicts with an existing entry.';
    case 422:
      return 'Some required information is missing or invalid. Please check the entered fields and try again.';
    case 500:
    case 502:
    case 503:
      return 'A temporary hospital server issue occurred. Please try again shortly or contact IT support.';
    default:
      return 'Unable to complete this action right now. Please try again.';
  }
}

const api = axios.create({
  baseURL: '/api',
  timeout: 20000,
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json'
  }
});

let sessionAbortController = new AbortController();

export function abortActiveSessionRequests() {
  try {
    sessionAbortController.abort();
  } catch (_) {
    // Ignore abort errors
  }
  sessionAbortController = new AbortController();
}

// Request interceptor to automatically attach Bearer Sanctum Token (per-tab sessionStorage)
api.interceptors.request.use(
  (config) => {
    const requestUrl = config.url || '';
    const isAuthEndpoint = requestUrl.includes('/login') || requestUrl.includes('/logout');

    if (!config.headers?.Authorization) {
      const token = sessionStorage.getItem('moph_auth_token');
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
        config._attachedToken = token;
      }
    }

    if (!isAuthEndpoint && !config.skipSessionAbort && !config.signal) {
      config.signal = sessionAbortController.signal;
    }

    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor to handle errors and attach human-friendly messages
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (axios.isCancel(error) || error?.code === 'ERR_CANCELED' || error?.name === 'CanceledError') {
      return Promise.reject(error);
    }

    const isTimeout = Boolean(
      !error?.response &&
      (error?.code === 'ECONNABORTED' || (typeof error?.message === 'string' && error.message.toLowerCase().includes('timeout')))
    );
    const friendlyMsg = formatFriendlyErrorMessage(error);
    error.isTimeout = isTimeout;
    error.humanMessage = friendlyMsg;
    error.message = friendlyMsg;
    if (error.response?.data) {
      error.response.data.message = friendlyMsg;
    }

    if (error.response && error.response.status === 401) {
      const requestUrl = error.config?.url || '';
      const isAuthEndpoint = requestUrl.includes('/login') || requestUrl.includes('/logout');
      if (!isAuthEndpoint && !error.config?.skipAuthInterceptor) {
        const currentToken = sessionStorage.getItem('moph_auth_token');
        const requestToken = error.config?._attachedToken || null;

        // Only force-redirect if the user still has an active session using the same rejected token.
        // If they already clicked Logout (!currentToken) or already signed in with a new token, ignore stale 401s.
        if (currentToken && (!requestToken || currentToken === requestToken)) {
          const storedUserRaw = sessionStorage.getItem('moph_auth_user');
          let preservedRole = sessionStorage.getItem('moph_selected_role');
          if (!preservedRole && storedUserRaw) {
            try {
              preservedRole = JSON.parse(storedUserRaw)?.role || null;
            } catch (_) {
              preservedRole = null;
            }
          }

          // Clear per-tab auth state if backend rejects the active token (e.g. password reset or session expired)
          abortActiveSessionRequests();
          sessionStorage.removeItem('moph_auth_token');
          sessionStorage.removeItem('moph_auth_user');
          sessionStorage.removeItem('moph_auth_remember');
          if (preservedRole) {
            sessionStorage.setItem('moph_selected_role', preservedRole);
          }
          if (!sessionStorage.getItem('moph_auth_notice')) {
            sessionStorage.setItem(
              'moph_auth_notice',
              'Your session has ended because your password was changed or reset, or your session expired. Please log in again.'
            );
            sessionStorage.setItem('moph_auth_notice_type', 'info');
          }

          const targetPath = preservedRole ? '/login' : '/select-role';
          if (window.location.pathname !== targetPath) {
            window.location.href = targetPath;
          }
        }
      }
    }
    return Promise.reject(error);
  }
);

export default api;
