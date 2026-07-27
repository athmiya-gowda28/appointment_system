import api from './client';

export const loginRequest = (email, password, role) =>
  api.post('/auth/login', { email, password, role });

export const getMe = () => api.get('/auth/me');

export const searchDoctors = (params) =>
  api.get('/patient/doctors', { params });

export const getDoctorDetails = (id, params) =>
  api.get(`/patient/doctors/${id}`, { params });

export const bookAppointment = (slotId, notes) =>
  api.post('/patient/appointments', { slotId, notes });

export const getPatientAppointments = (params) =>
  api.get('/patient/appointments', { params });

export const getDoctorAppointments = (params) =>
  api.get('/doctor/appointments', { params });

export const getDoctorAppointment = (id) =>
  api.get(`/doctor/appointments/${id}`);

export const getDoctorSlots = (params) =>
  api.get('/doctor/slots', { params });

export const createDoctorSlot = (payload) =>
  api.post('/doctor/slots', payload);

export const updateDoctorSlot = (id, payload) =>
  api.put(`/doctor/slots/${id}`, payload);

export const deleteDoctorSlot = (id) =>
  api.delete(`/doctor/slots/${id}`);
