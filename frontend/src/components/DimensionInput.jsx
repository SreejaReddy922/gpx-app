import { useState } from 'react';

function DimensionInput({ onCreateShape }) {
  const [shapeType, setShapeType] = useState('rectangle');
  const [width, setWidth] = useState('');
  const [height, setHeight] = useState('');
  const [radius, setRadius] = useState('');
  const [label, setLabel] = useState('');
  const [color, setColor] = useState('#3388ff');

  function handleCreate() {
    const shape = { type: shapeType, label, color };
    if (shapeType === 'rectangle') {
      shape.widthMeters = parseFloat(width);
      shape.heightMeters = parseFloat(height);
    } else if (shapeType === 'circle') {
      shape.radiusMeters = parseFloat(radius);
    }

    onCreateShape(shape);
  }

  return (
    <div style={{
      position: 'absolute', top: 10, left: 60,
      zIndex: 1000, background: 'white',
      padding: '12px', borderRadius: '8px',
      boxShadow: '0 2px 8px rgba(0,0,0,0.2)',
      width: 220
    }}>
      <div style={{ fontWeight: 'bold', marginBottom: 8, fontSize: 13 }}>Design shape</div>

      <select value={shapeType} onChange={e => setShapeType(e.target.value)}
        style={{ width: '100%', marginBottom: 8, padding: 4 }}>
        <option value="rectangle">Rectangle</option>
        <option value="circle">Circle</option>
      </select>

      {shapeType === 'rectangle' && <>
        <input placeholder="Width (meters)" value={width}
          onChange={e => setWidth(e.target.value)}
          style={{ width: '100%', marginBottom: 6, padding: 4 }} />
        <input placeholder="Height (meters)" value={height}
          onChange={e => setHeight(e.target.value)}
          style={{ width: '100%', marginBottom: 6, padding: 4 }} />
      </>}

      {shapeType === 'circle' && (
        <input placeholder="Radius (meters)" value={radius}
          onChange={e => setRadius(e.target.value)}
          style={{ width: '100%', marginBottom: 6, padding: 4 }} />
      )}

      <input placeholder="Label (optional)" value={label}
        onChange={e => setLabel(e.target.value)}
        style={{ width: '100%', marginBottom: 6, padding: 4 }} />

      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
        <label style={{ fontSize: 12 }}>Color:</label>
        <input type="color" value={color} onChange={e => setColor(e.target.value)} />
      </div>

      <button onClick={handleCreate}
        style={{
          width: '100%', padding: '8px',
          background: '#0078d4', color: 'white',
          border: 'none', borderRadius: 4, cursor: 'pointer'
        }}>
        Place on Map
      </button>
    </div>
  );
}

export default DimensionInput;
