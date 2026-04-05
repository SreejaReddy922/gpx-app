function TrackPlot({ track, measurements }) {
  if (!track?.points?.length) return null;

  const points = track.points;
  const distances = measurements?.sideDistances || [];
  const xs = points.map((p) => p.longitude);
  const ys = points.map((p) => p.latitude);

  const minX = Math.min(...xs);
  const maxX = Math.max(...xs);
  const minY = Math.min(...ys);
  const maxY = Math.max(...ys);

  const width = 760;
  const height = 260;
  const padding = 20;

  const xScale = (val) => {
    if (maxX === minX) return width / 2;
    return padding + ((val - minX) / (maxX - minX)) * (width - padding * 2);
  };

  const yScale = (val) => {
    if (maxY === minY) return height / 2;
    return height - padding - ((val - minY) / (maxY - minY)) * (height - padding * 2);
  };

  const polyline = points
    .map((p) => `${xScale(p.longitude)},${yScale(p.latitude)}`)
    .join(' ');

  return (
    <div style={{ padding: '16px', maxWidth: '800px', margin: '0 auto' }}>
      <h3 style={{ marginBottom: 8 }}>GPX coordinate plot</h3>
      <svg width={width} height={height} style={{ border: '1px solid #ccc', background: '#f9f9f9' }}>
        <polyline
          fill="none"
          stroke="#0078d4"
          strokeWidth="2"
          points={polyline}
        />
        {points.map((p, idx) => (
          <circle
            key={idx}
            cx={xScale(p.longitude)}
            cy={yScale(p.latitude)}
            r="3"
            fill="#0078d4"
            stroke="#fff"
            strokeWidth="1"
          />
        ))}
        {points.slice(1).map((p, idx) => {
          const prev = points[idx];
          const x1 = xScale(prev.longitude);
          const y1 = yScale(prev.latitude);
          const x2 = xScale(p.longitude);
          const y2 = yScale(p.latitude);
          const midX = (x1 + x2) / 2;
          const midY = (y1 + y2) / 2;
          const label = distances[idx] ? `${distances[idx]} m` : '';
          return (
            <text key={`seg-${idx}`} x={midX} y={midY - 6}
              fontSize="10" fill="#333" textAnchor="middle">
              {label}
            </text>
          );
        })}
      </svg>
      <div style={{ marginTop: 8, fontSize: '13px', color: '#555' }}>
        Longitude: {minX.toFixed(6)} to {maxX.toFixed(6)}, Latitude: {minY.toFixed(6)} to {maxY.toFixed(6)}
      </div>
    </div>
  );
}

export default TrackPlot;
