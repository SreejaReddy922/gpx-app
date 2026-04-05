const BASE_URL = process.env.REACT_APP_API_URL || '/api';

export async function uploadGpxFile(file) {
  const formData = new FormData();
  formData.append('file', file);

  const response = await fetch(`${BASE_URL}/gpx/upload`, {
    method: 'POST',
    body: formData
  });

  if (!response.ok) {
    const text = await response.text();
    throw new Error(text || 'Upload failed');
  }

  return response.json();
}

export async function calculateMeasurements(points) {
  const response = await fetch(`${BASE_URL}/gpx/calculate`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(points)
  });

  if (!response.ok) {
    const text = await response.text();
    throw new Error(text || 'Calculation failed');
  }

  return response.json();
}