function Stat({ label, value }) {
  return (
    <div style={{ padding: '8px 12px', background: '#f0f4ff', borderRadius: 8 }}>
      <div style={{ fontSize: 11, color: '#666' }}>{label}</div>
      <div style={{ fontSize: 16, fontWeight: 'bold', color: '#0078d4' }}>{value}</div>
    </div>
  );
}

function ResultsPanel({ measurements, trackName }) {
  if (!measurements) return null;

  return (
    <div className="results-panel" style={{
      position: 'fixed', top: 20, left: 20,
      zIndex: 1000, background: 'white',
      padding: '16px', borderRadius: '12px',
      boxShadow: '0 4px 16px rgba(0,0,0,0.2)',
      width: '280px', textAlign: 'left',
      maxHeight: '80vh', overflowY: 'auto'
    }}>
      {trackName && <h3 style={{ marginBottom: 8 }}>{trackName}</h3>}

      <div style={{ display: 'grid', gap: 8 }}>
        <Stat label="Distance" value={`${measurements.totalDistanceMeters} m`} />
        <Stat label="Perimeter" value={`${measurements.perimeterMeters} m`} />
        <Stat label="Area (m²)" value={`${measurements.areaSqMeters} m²`} />
        <Stat label="Area (acres)" value={`${measurements.areaAcres} acres`} />
        <Stat label="Horizontal (W-E)" value={`${measurements.boundingBoxHorizontalMeters ?? 0} m`} />
        <Stat label="Vertical (N-S)" value={`${measurements.boundingBoxVerticalMeters ?? 0} m`} />
        <Stat label="4-side perimeter" value={`${measurements.boundingBoxPerimeterMeters ?? 0} m`} />
      </div>

      <div style={{ marginTop: 12 }}>
        <h4 style={{ marginBottom: 8 }}>Box sides</h4>
        <ul style={{ listStyle: 'none', padding: 0, margin: 0, fontSize: 12 }}>
          <li>Top: {measurements.sideTopMeters ?? '0'} m</li>
          <li>Bottom: {measurements.sideBottomMeters ?? '0'} m</li>
          <li>Left: {measurements.sideLeftMeters ?? '0'} m</li>
          <li>Right: {measurements.sideRightMeters ?? '0'} m</li>
        </ul>
      </div>

      {measurements.sideDistances && measurements.sideDistances.length > 0 && (
        <div style={{ marginTop: 12 }}>
          <h4 style={{ marginBottom: 8 }}>Segment distances</h4>
          <ul style={{ listStyle: 'none', padding: 0, margin: 0, fontSize: 12 }}>
            {measurements.sideDistances.map((d, idx) => (
              <li key={idx} style={{ marginBottom: 4 }}>
                Side {idx + 1}: {d} m
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

export default ResultsPanel;
