import axios from 'axios';
import { supabase } from './supabase';

const API_URL = 'http://localhost:5000/api';

const getAuthHeader = async () => {
  const { data: { session } } = await supabase.auth.getSession();
  return session ? { Authorization: `Bearer ${session.access_token}` } : {};
};

export const uploadContent = async (formData) => {
  const headers = await getAuthHeader();
  const response = await axios.post(`${API_URL}/upload`, formData, {
    headers: { ...headers, 'Content-Type': 'multipart/form-data' },
  });
  return response.data;
};

// UPDATED: Now accepts an optional password
export const getContent = async (id, password = null) => {
  const headers = await getAuthHeader();
  if (password) {
    headers['x-password'] = password; // Send password in custom header
  }
  const response = await axios.get(`${API_URL}/content/${id}`, { headers });
  return response.data;
};

export const getUserUploads = async () => {
  const headers = await getAuthHeader();
  const response = await axios.get(`${API_URL}/my-uploads`, { headers });
  return response.data;
};

export const deleteContent = async (id) => {
  const headers = await getAuthHeader();
  await axios.delete(`${API_URL}/content/${id}`, { headers });
};

export const getDownloadUrl = (id) => `${API_URL}/content/${id}/download`;