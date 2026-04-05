import { useState } from 'react';

const BASE_URL = 'http://localhost:5000/api';

function ExportButton({ track }) {
  const [loading, setLoading] = useState(false);

  if (!track) return null;

  async function exportFile(format) {
    setLoading(true);

    try {
      if (format === 'png') {
        const html2canvas = (await import('html2canvas')).default;
        const mapEl = document.querySelector('.leaflet-container');
        if (!mapEl) throw new Error('Map not found');

        const canvas = await html2canvas(mapEl);
        const link = document.createElement('a');
        link.download = `${track.name || 'map'}.png`;
        link.href = canvas.toDataURL();
        link.click();
        return;
      }

      const response = await fetch(`${BASE_URL}/gpx/export/${format}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(track)
      });

      if (!response.ok) throw new Error('Export failed');

      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `${track.name || 'export'}.${format}`;
      link.click();
      URL.revokeObjectURL(url);
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      alert('Export failed: ' + message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div style={{
      position: 'absolute', top: 60, right: 10,
      zIndex: 1000, background: 'white',
      padding: '10px', borderRadius: '8px',
      boxShadow: '0 2px 8px rgba(0,0,0,0.2)',
      display: 'flex', flexDirection: 'column', gap: 6
    }}>
      <div style={{ fontSize: 11, color: '#666', marginBottom: 2 }}>Export as:</div>
      {['gpx', 'kml', 'png'].map(fmt => (
        <button key={fmt} onClick={() => exportFile(fmt)} disabled={loading}
          style={{
            padding: '6px 12px', cursor: loading ? 'not-allowed' : 'pointer',
            background: '#0078d4', color: 'white',
            border: 'none', borderRadius: '4px',
            textTransform: 'uppercase', fontSize: 12
          }}>
          {fmt}
        </button>
      ))}
    </div>
  );
}

export default ExportButton;
