import axios from 'axios';

const API_BASE_URL = 'http://localhost:5000/api';

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
});

const unwrap = (payload) => payload?.data ?? payload;

const normalizeMedicine = (item = {}, index = 0) => {
  const statusRaw = String(item.status || '').toLowerCase();
  const status = statusRaw === 'danger' ? 'dangerous' : statusRaw === 'dangerous' ? 'dangerous' : statusRaw === 'warning' ? 'warning' : 'safe';

  const quantity = Number(item.quantity ?? item.qty ?? 0);
  const expiryDate = item.expiry ? new Date(item.expiry) : null;
  const expiry = expiryDate && !Number.isNaN(expiryDate.getTime())
    ? expiryDate.toISOString().slice(0, 10)
    : String(item.expiry || 'Not set');

  return {
    ...item,
    id: String(item.id || item._id || `med-${index}`),
    name: item.name || 'Unknown Medicine',
    dosage: item.dosage || 'Not specified',
    expiry,
    qty: Number.isFinite(quantity) ? quantity : 0,
    quantity: Number.isFinite(quantity) ? quantity : 0,
    status,
    slot: item.slot || String.fromCharCode(65 + (index % 4)),
  };
};

apiClient.interceptors.request.use((config) => {
  if (config.data instanceof FormData) {
    if (config.headers) {
      delete config.headers['Content-Type'];
      delete config.headers['content-type'];
    }
  }
  return config;
});

// Error handling
apiClient.interceptors.response.use(
  response => response,
  error => {
    if (error.response) {
      console.error('API Error:', error.response.data);
      return Promise.reject(error.response.data || { message: 'Server error' });
    } else if (error.request) {
      console.error('No response:', error.request);
      return Promise.reject({ message: 'No response from server' });
    }
    return Promise.reject({ message: error.message });
  }
);

// =============== MEDICINES ===============
export const getMedicines = async () => {
  const response = await apiClient.get('/medicines');
  const payload = unwrap(response.data);
  const medicines = Array.isArray(payload) ? payload : [];
  return {
    ...response.data,
    data: medicines.map((item, index) => normalizeMedicine(item, index)),
  };
};

export const addMedicine = async (medicineData) => {
  const response = await apiClient.post('/medicines', medicineData);
  return response.data;
};

export const deleteMedicine = async (id) => {
  const response = await apiClient.delete(`/medicines/${id}`);
  return response.data;
};

// =============== AI & OCR ===============
export const analyzeImage = async (payload) => {
  if (payload instanceof File) {
    const formData = new FormData();
    formData.append('image', payload);
    const response = await apiClient.post('/ai/scan', formData);
    return response.data;
  }

  if (payload && typeof payload === 'object' && payload.imageFile instanceof File) {
    const formData = new FormData();
    formData.append('image', payload.imageFile);
    const response = await apiClient.post('/ai/scan', formData);
    return response.data;
  }

  const body = typeof payload === 'string' ? { streamUrl: payload } : payload;
  const response = await apiClient.post('/ai/scan', body);
  return response.data;
};

export const analyzeText = async (text) => {
  const response = await apiClient.post('/ai/analyze', { text });
  return response.data;
};

// =============== INTERACTION CHECK ===============
export const checkInteraction = async (drug1, drug2) => {
  const response = await apiClient.post('/interactions', { drug1, drug2 });
  return response.data;
};

export const getInteractions = async () => {
  const response = await apiClient.get('/interactions');
  const payload = unwrap(response.data);
  return {
    ...response.data,
    data: Array.isArray(payload) ? payload : [],
  };
};

// =============== SCHEDULE ===============
export const generateSchedule = async (scheduleData) => {
  const response = await apiClient.post('/schedule', scheduleData);
  return response.data;
};

// =============== VITALS ===============
export const submitVitals = async (vitalsData) => {
  const response = await apiClient.post('/vitals', vitalsData);
  return response.data;
};

// =============== VENDING (ESP32) ===============
export const dispenseFromVending = async (slot) => {
  const response = await apiClient.post('/vending/dispense', { slot });
  return response.data;
};

export default apiClient;
