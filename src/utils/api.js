// API utility functions for making authenticated requests

const API_BASE_URL = process.env.REACT_APP_API_BASE_URL || 'http://localhost:8000';

export const apiCall = async (endpoint, options = {}) => {
  const token = localStorage.getItem('access_token');
  
  const defaultHeaders = {};

  // Only set Content-Type if not explicitly excluded (for FormData compatibility)
  if (!options.headers || options.headers['Content-Type'] !== undefined) {
    defaultHeaders['Content-Type'] = 'application/json';
  }

  if (token) {
    defaultHeaders['Authorization'] = `Bearer ${token}`;
  }

  const config = {
    ...options,
    headers: {
      ...defaultHeaders,
      ...options.headers,
    },
  };

  // Remove Content-Type if it's undefined (for FormData)
  if (config.headers['Content-Type'] === undefined) {
    delete config.headers['Content-Type'];
  }

  try {
    console.log('Making API call to:', `${API_BASE_URL}${endpoint}`);
    console.log('Request config:', config);
    console.log('Final headers:', config.headers);
    console.log('Request body:', config.body);
    
    const response = await fetch(`${API_BASE_URL}${endpoint}`, config);
    
    console.log('Response status:', response.status);
    console.log('Response headers:', Object.fromEntries(response.headers.entries()));
    
    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      console.error('Error response data:', errorData);
      
      // Handle 401 Unauthorized - automatically logout user
      if (response.status === 401) {
        console.warn('401 Unauthorized - logging out user');
        localStorage.removeItem('access_token');
        localStorage.removeItem('user_data');
        
        // Dispatch a custom event to notify components about logout
        window.dispatchEvent(new CustomEvent('auth:logout', { 
          detail: { reason: 'session_expired' } 
        }));
        
        throw new Error('Session expired. Please login again.');
      }
      
      // Handle different error response formats
      let errorMessage = '';
      if (errorData.detail) {
        if (Array.isArray(errorData.detail)) {
          // Handle validation errors array
          errorMessage = errorData.detail.map(err => err.msg || err.message).join(', ');
        } else {
          errorMessage = errorData.detail;
        }
      } else if (errorData.message) {
        errorMessage = errorData.message;
      } else {
        errorMessage = `HTTP error! status: ${response.status}`;
      }
      
      throw new Error(errorMessage);
    }
    
    const responseData = await response.json();
    console.log('Success response:', responseData);
    return responseData;
  } catch (error) {
    console.error('API call error:', error);
    throw error;
  }
};

// Specific API functions
export const authAPI = {
  register: (userData) => apiCall('/api/v1/auth/register', {
    method: 'POST',
    body: JSON.stringify(userData),
  }),
  
  login: (credentials) => {
    // Use username and password fields for login
    const loginData = {
      username: credentials.username,
      password: credentials.password
    };
    
    // For debugging - log the JSON data
    console.log('Login JSON data:', loginData);
    console.log('Login JSON string:', JSON.stringify(loginData));
    
    return apiCall('/api/v1/auth/login', {
      method: 'POST',
      body: JSON.stringify(loginData),
    });
  },
  
  // Validate token with backend
  validateToken: () => apiCall('/api/v1/auth/me', {
    method: 'GET',
  }),
};

export const daycareAPI = {
  // Public endpoint to get all schools (no authentication required)
  getAll: () => {
    console.log('Fetching public schools from:', `${API_BASE_URL}/api/v1/schools/public`);
    
    return fetch(`${API_BASE_URL}/api/v1/schools/public`, {
      method: 'GET',
      headers: { 'Content-Type': 'application/json' },
    }).then(response => {
      console.log('Public schools response status:', response.status);
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      return response.json();
    });
  },
  getById: (id) => apiCall(`/api/v1/schools/${id}`),
  search: (query) => apiCall(`/api/v1/schools/search?q=${encodeURIComponent(query)}`),
  create: (daycareData) => apiCall('/api/v1/schools/', {
    method: 'POST',
    body: JSON.stringify(daycareData),
  }),
  update: (id, daycareData) => apiCall(`/api/v1/schools/${id}`, {
    method: 'PUT',
    body: JSON.stringify(daycareData),
  }),
  delete: (id) => apiCall(`/api/v1/schools/${id}`, {
    method: 'DELETE',
  }),
  // Get managed schools for admin
  getManaged: () => apiCall('/api/v1/schools/admin/managed'),
};

export const bookingAPI = {
  create: (bookingData) => apiCall('/api/v1/bookings', {
    method: 'POST',
    body: JSON.stringify(bookingData),
  }),
  getUserBookings: () => apiCall('/api/v1/bookings/my-bookings'),
  getUpcomingBookings: () => apiCall('/api/v1/bookings/upcoming'),
  getBookingHistory: () => apiCall('/api/v1/bookings/history'),
  cancel: (bookingId) => apiCall(`/api/v1/bookings/${bookingId}/cancel`, {
    method: 'PUT',
  }),
  updatePaymentStatus: (bookingId, paymentStatus) => apiCall(`/api/v1/bookings/${bookingId}/payment`, {
    method: 'PUT',
    body: JSON.stringify({ payment_status: paymentStatus }),
  }),
  // School-specific endpoints
  getSchoolBookings: (schoolId) => apiCall(`/api/v1/bookings/school/${schoolId}`),
  getSchoolAnalytics: (schoolId, filter = 'thisMonth') => apiCall(`/api/v1/bookings/analytics/${schoolId}?filter=${filter}`),
};
