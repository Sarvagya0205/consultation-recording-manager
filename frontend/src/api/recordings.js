import axios from 'axios';

const api = axios.create({
  baseURL: '/api',
  headers: {
    'Accept': 'application/json',
  },
});

/**
 * Upload a recording with metadata.
 * @param {File} file - The audio/video file
 * @param {Object} metadata - { client_name, category, consultation_date }
 * @param {Function} onProgress - Progress callback (0-100)
 */
export const uploadRecording = async (file, metadata, onProgress) => {
  const formData = new FormData();
  formData.append('file', file);
  formData.append('client_name', metadata.client_name);
  formData.append('category', metadata.category);
  formData.append('consultation_date', metadata.consultation_date);

  const response = await api.post('/recordings/upload', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
    onUploadProgress: (event) => {
      if (onProgress && event.total) {
        const percent = Math.round((event.loaded * 100) / event.total);
        onProgress(percent);
      }
    },
  });
  return response.data;
};

/** Get all recordings. */
export const getAllRecordings = async () => {
  const response = await api.get('/recordings');
  return response.data;
};

/** Search recordings by client name. */
export const searchRecordings = async (query) => {
  const response = await api.get('/recordings/search', { params: { q: query } });
  return response.data;
};

/** Get a single recording by ID. */
export const getRecording = async (id) => {
  const response = await api.get(`/recordings/${id}`);
  return response.data;
};

/** Delete a recording. */
export const deleteRecording = async (id) => {
  const response = await api.delete(`/recordings/${id}`);
  return response.data;
};

/** Get recording file URL for playback. */
export const getRecordingFileUrl = (id) => `/api/recordings/${id}/file`;

/** Trigger AI transcription. */
export const transcribeRecording = async (id) => {
  const response = await api.post(`/recordings/${id}/transcribe`);
  return response.data;
};

/** Trigger AI summarization. */
export const summarizeRecording = async (id) => {
  const response = await api.post(`/recordings/${id}/summarize`);
  return response.data;
};

/** Get dashboard stats. */
export const getDashboardStats = async () => {
  const response = await api.get('/');
  return response.data;
};

export default api;
