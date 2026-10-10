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
      return 'The hospital server took too long to respond. Please check your network and try again.';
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
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json'
  }
});

// Request interceptor to automatically attach Bearer Sanctum Token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('moph_auth_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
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
    const friendlyMsg = formatFriendlyErrorMessage(error);
    error.humanMessage = friendlyMsg;
    error.message = friendlyMsg;
    if (error.response?.data) {
      error.response.data.message = friendlyMsg;
    }

    if (error.response && error.response.status === 401) {
      // Clear local auth state if backend rejects the token
      localStorage.removeItem('moph_auth_token');
      localStorage.removeItem('moph_auth_user');
      // Force page reload to trigger login redirect
      if (window.location.pathname !== '/') {
        window.location.href = '/';
      }
    }
    return Promise.reject(error);
  }
);

export default api;
