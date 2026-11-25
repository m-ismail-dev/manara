import { fileUrl, form, json, qs, request } from './apiClient.js';

export const login = (username, password) => request('/auth/login', json('POST', { username: username.trim(), password }));
export const register = (username, fullName, password) => request('/auth/register', json('POST', { username: username.trim(), fullName: fullName.trim(), password }));
export const getMe = () => request('/auth/me');
export const logout = () => request('/auth/logout', { method: 'POST' });

export const getCourses = () => request('/courses');
export const getLectures = (params) => request(`/lectures${qs(params)}`);
export const getLecture = (id) => request(`/lectures/${id}`);
export const updateLecture = (id, changes) => request(`/lectures/${id}`, json('PATCH', changes));
export const getAttendance = (lectureId) => request(`/lectures/${lectureId}/attendance`);
export const updateAttendance = (lectureId, presentStudentIds) => request(`/lectures/${lectureId}/attendance`, json('PUT', { presentStudentIds }));

export const getAnnouncements = (scope, params) => request(`/announcements${qs({ scope, ...params })}`);
export const createAnnouncement = (announcement) => request('/announcements', json('POST', announcement));
export const deleteAnnouncement = (id) => request(`/announcements/${id}`, { method: 'DELETE' });

export const getMaterials = (params) => request(`/materials${qs(params)}`);
export const uploadMaterial = (data) => request('/materials', form('POST', data));
export const updateMaterial = (id, changes) => request(`/materials/${id}`, json('PATCH', changes));
export const deleteMaterial = (id) => request(`/materials/${id}`, { method: 'DELETE' });
export const getMaterialFileUrl = (id) => fileUrl(`/materials/${id}/file`);

export const getAssignments = (params) => request(`/assignments${qs(params)}`);
export const createAssignment = (assignment) => request('/assignments', json('POST', assignment));
export const updateAssignment = (id, changes) => request(`/assignments/${id}`, json('PATCH', changes));
export const deleteAssignment = (id) => request(`/assignments/${id}`, { method: 'DELETE' });
export const uploadSubmission = (assignmentId, data) => request(`/assignments/${assignmentId}/submission`, form('PUT', data));
export const getSubmissions = (assignmentId) => request(`/assignments/${assignmentId}/submissions`);
export const getSubmissionFileUrl = (id) => fileUrl(`/submissions/${id}/file`);
