import { useRef } from 'react';
import { uploadGpxFile } from '../services/api';

function FileUpload({ onTrackLoaded }) {
  const inputRef = useRef(null);

  async function handleFileChange(e) {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      const track = await uploadGpxFile(file);
      onTrackLoaded(track);
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      alert('Error uploading file: ' + message);
    }
  }

  return (
    <div className="upload-btn" style={{
      position: 'absolute', top: 10, right: 10, zIndex: 1000,
      background: 'white', padding: '10px', borderRadius: '8px',
      boxShadow: '0 2px 8px rgba(0,0,0,0.2)'
    }}>
      <button onClick={() => inputRef.current?.click()}
        style={{ padding: '8px 16px', cursor: 'pointer', background: '#0078d4', color: 'white', border: 'none', borderRadius: '4px' }}>
        Upload GPX
      </button>
      <input
        ref={inputRef}
        type="file"
        accept=".gpx"
        style={{ display: 'none' }}
        onChange={handleFileChange}
      />
    </div>
  );
}

export default FileUpload;
