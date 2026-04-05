import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';

function ElevationChart({ track }) {
  if (!track || !track.points?.some(p => p.elevation != null)) return null;

  const data = track.points
    .filter(p => p.elevation != null)
    .map((p, i) => ({ index: i, elevation: Math.round(p.elevation) }));

  if (!data.length) return null;

  const minElev = Math.min(...data.map(d => d.elevation));
  const maxElev = Math.max(...data.map(d => d.elevation));

  return (
    <div className="elevation-chart" style={{
      position: 'absolute', bottom: 100, left: 10, right: 10,
      zIndex: 1000, background: 'white',
      padding: '12px', borderRadius: '12px',
      boxShadow: '0 4px 16px rgba(0,0,0,0.15)',
      height: 140
    }}>
      <div style={{ fontSize: 11, color: '#666', marginBottom: 4 }}>
        Elevation profile — min: {minElev}m, max: {maxElev}m
      </div>
      <ResponsiveContainer width="100%" height={100}>
        <LineChart data={data}>
          <CartesianGrid strokeDasharray="3 3" stroke="#eee" />
          <XAxis dataKey="index" hide />
          <YAxis domain={["auto", "auto"]} width={40} tick={{ fontSize: 10 }} />
          <Tooltip formatter={(v) => [`${v} m`, 'Elevation']} labelFormatter={() => ''} />
          <Line type="monotone" dataKey="elevation" stroke="#0078d4" dot={false} strokeWidth={2} />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}

export default ElevationChart;
