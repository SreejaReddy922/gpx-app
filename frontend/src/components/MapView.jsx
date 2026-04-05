import { useEffect, useRef, forwardRef, useImperativeHandle } from 'react';
import L from 'leaflet';
import 'leaflet-draw';

// Fix default marker icons broken by webpack
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: require('leaflet/dist/images/marker-icon-2x.png'),
  iconUrl: require('leaflet/dist/images/marker-icon.png'),
  shadowUrl: require('leaflet/dist/images/marker-shadow.png')
});

function metersToLatLng(centerLat, centerLng, widthM, heightM) {
  const latOffset = (heightM / 2) / 111320;
  const lngOffset = (widthM / 2) / (111320 * Math.cos(centerLat * Math.PI / 180));
  return {
    north: centerLat + latOffset,
    south: centerLat - latOffset,
    east: centerLng + lngOffset,
    west: centerLng - lngOffset
  };
}

const MapView = forwardRef(function MapView({ track, onShapeDrawn }, ref) {
  const mapRef = useRef(null);
  const mapInstanceRef = useRef(null);
  const drawnItemsRef = useRef(null);
  const trackLayerRef = useRef(null);

  useImperativeHandle(ref, () => ({
    placeShape(shape) {
      const map = mapInstanceRef.current;
      if (!map) return;

      const center = map.getCenter();

      if (shape.type === 'rectangle') {
        const width = Number(shape.widthMeters || 0);
        const height = Number(shape.heightMeters || 0);
        if (!width || !height) return;

        const bounds = metersToLatLng(center.lat, center.lng, width, height);
        const rect = L.rectangle([
          [bounds.south, bounds.west],
          [bounds.north, bounds.east]
        ], { color: shape.color || '#3388ff', weight: 2 }).addTo(map);

        rect.bindTooltip(shape.label || `${width}m × ${height}m`, { permanent: true });
        drawnItemsRef.current.addLayer(rect);
      }

      if (shape.type === 'circle') {
        const radius = Number(shape.radiusMeters || 0);
        if (!radius) return;

        const circle = L.circle([center.lat, center.lng], {
          radius,
          color: shape.color || '#3388ff',
          weight: 2
        }).addTo(map);

        circle.bindTooltip(shape.label || `r=${radius}m`, { permanent: true });
        drawnItemsRef.current.addLayer(circle);
      }
    }
  }));

  useEffect(() => {
    if (mapInstanceRef.current) return;

    // Start from empty world view; GPX track fitBounds will zoom later
    const map = L.map(mapRef.current).setView([0, 0], 2);
    mapInstanceRef.current = map;

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '© OpenStreetMap contributors'
    }).addTo(map);

    const drawnItems = new L.FeatureGroup();
    drawnItemsRef.current = drawnItems;
    map.addLayer(drawnItems);

    const drawControl = new L.Control.Draw({
      edit: { featureGroup: drawnItems },
      draw: {
        polygon: true,
        rectangle: true,
        circle: true,
        polyline: true,
        marker: false,
        circlemarker: false
      }
    });

    map.addControl(drawControl);

    map.on(L.Draw.Event.CREATED, function (event) {
      const layer = event.layer;
      drawnItems.addLayer(layer);

      const geoJson = layer.toGeoJSON();
      if (onShapeDrawn) onShapeDrawn(geoJson);
    });

    return () => {
      map.remove();
      mapInstanceRef.current = null;
    };
  }, [onShapeDrawn]);

  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map || !track?.points?.length) return;

    if (trackLayerRef.current) {
      map.removeLayer(trackLayerRef.current);
      trackLayerRef.current = null;
    }

    const latlngs = track.points
      .map(p => [p.latitude, p.longitude]);

    if (!latlngs.length) return;

    const polyline = L.polyline(latlngs, { color: 'blue', weight: 3 }).addTo(map);
    trackLayerRef.current = polyline;

    try {
      map.fitBounds(polyline.getBounds(), { padding: [20, 20] });
    } catch (error) {
      console.warn('Could not fitBounds', error);
    }
  }, [track]);

  return (
    <div
      ref={mapRef}
      style={{ width: '100%', height: '100vh' }}
      className="leaflet-container"
    />
  );
});

export default MapView;
