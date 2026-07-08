// ============================================================
// Cliente HTTP centralizado (axios) para hablar con el backend
// ============================================================
import axios from 'axios';

const api = axios.create({
  baseURL: '/api',
});

export default api;
