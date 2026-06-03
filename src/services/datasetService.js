const axios = require('axios');

const getAuthToken = async () => {
  try {
    const url = `${process.env.EXTERNAL_API_URL}/public/token`;
    const response = await axios.post(url, {
      studentId: process.env.STUDENT_ID,
      password: process.env.STUDENT_PASSWORD,
      set: process.env.DATASET_SET || 'setA'
    });
    
    const token = response.data.token || response.data.data?.token || response.data;
    const dataUrl = response.data.dataUrl || '/private/data';
    return { token, dataUrl };
  } catch (error) {
    if (error.response?.status === 401 || error.response?.status === 403) {
      throw new Error('Invalid credentials');
    }
    throw new Error('Token generation failure');
  }
};

const fetchDataset = async (token, dataUrl = '/private/data') => {
  try {
    const baseUrl = process.env.EXTERNAL_API_URL.replace(/\/api$/, '');
    const url = `${baseUrl}${dataUrl.startsWith('/api') ? dataUrl.substring(4) : dataUrl}`;
    const response = await axios.get(url, {
      headers: {
        Authorization: `Bearer ${token}`
      }
    });
    return response.data.data || response.data || [];
  } catch (error) {
    throw new Error('Dataset fetch failure');
  }
};

module.exports = {
  getAuthToken,
  fetchDataset
};
