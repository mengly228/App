// In src/utils/api.js
import axios from 'axios';

const api = axios.create({
  baseURL: 'http://localhost:8000/api', // Adjust as needed
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json'
  }
});

export default api;