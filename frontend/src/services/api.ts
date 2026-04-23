const API_BASE_URL = window.location.origin;

export const chatWithBackend = async (query: string, history: any[] = [], imageFile?: File, language: string = 'English') => {
  if (!imageFile) {
    const response = await fetch(`${API_BASE_URL}/api/chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ query, history, language }),
    });
    if (!response.ok) throw new Error('Backend response error');
    return response.json();
  }

  const formData = new FormData();
  formData.append('query', query);
  if (imageFile) formData.append('image', imageFile);
  formData.append('language', language);
  formData.append('data', JSON.stringify({ history }));

  const response = await fetch(`${API_BASE_URL}/api/chat`, {
    method: 'POST',
    body: formData,
  });

  if (!response.ok) {
    throw new Error('Backend response error');
  }

  return response.json();
};

export const getCropRecommendation = async (data: {
  n: number;
  p: number;
  k: number;
  temp: number;
  humidity: number;
  ph: number;
  rainfall: number;
}) => {
  const response = await fetch(`${API_BASE_URL}/api/recommendation`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });

  return response.json();
};

export const getCropRotation = async (data: {
  n: number;
  p: number;
  k: number;
  previous_crop: string;
}) => {
  const response = await fetch(`${API_BASE_URL}/api/rotation`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });

  return response.json();
};

export const getWeather = async (city: string) => {
  const response = await fetch(`${API_BASE_URL}/api/weather/${city}`);
  return response.json();
};

export const getMandiPrice = async (state: string, district: string, commodity: string) => {
  const response = await fetch(`${API_BASE_URL}/api/mandi`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ state, district, commodity }),
  });

  return response.json();
};

export const detectDisease = async (imageFile: File) => {
  const formData = new FormData();
  formData.append('image', imageFile);

  const response = await fetch(`${API_BASE_URL}/api/disease`, {
    method: 'POST',
    body: formData,
  });

  return response.json();
};
