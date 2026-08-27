'use client';

import { useEffect, useRef, useState } from 'react';
import maplibregl from 'maplibre-gl';
import { api, GeoJSONFeatureCollection } from '@/lib/api';

interface MapViewProps {
  layer?: string;
  onDistrictClick?: (code: string, props: Record<string, unknown>) => void;
  height?: string;
}

export default function MapView({ layer = 'all', onDistrictClick, height = '500px' }: MapViewProps) {
  const mapContainer = useRef<HTMLDivElement>(null);
  const mapRef = useRef<maplibregl.Map | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!mapContainer.current) return;

    const map = new maplibregl.Map({
      container: mapContainer.current,
      style: {
        version: 8,
        sources: {
          osm: {
            type: 'raster',
            tiles: ['https://tile.openstreetmap.org/{z}/{x}/{y}.png'],
            tileSize: 256,
            attribution: '© OpenStreetMap',
          },
        },
        layers: [{ id: 'osm', type: 'raster', source: 'osm' }],
      },
      center: [78.9629, 20.5937],
      zoom: 4.5,
    });

    map.addControl(new maplibregl.NavigationControl(), 'top-right');
    mapRef.current = map;

    map.on('load', async () => {
      try {
        const geojson = await api.getDistricts(layer);
        addDistrictLayer(map, geojson, layer, onDistrictClick);
        fitMapToData(map, geojson);
      } catch (e) {
        console.error('Failed to load districts', e);
      }
      setLoading(false);
    });

    return () => {
      map.remove();
    };
  }, [layer]);

  return (
    <div className="relative rounded-xl overflow-hidden border border-gray-200">
      {loading && (
        <div className="absolute inset-0 flex items-center justify-center bg-gray-100 z-10">
          <p className="text-gray-500">Loading map layers...</p>
        </div>
      )}
      <div ref={mapContainer} style={{ height, width: '100%' }} />
    </div>
  );
}

function fitMapToData(map: maplibregl.Map, geojson: GeoJSONFeatureCollection) {
  const bounds = new maplibregl.LngLatBounds();
  for (const f of geojson.features) {
    const geom = f.geometry as GeoJSON.Geometry;
    const coords = geom.type === 'Polygon'
      ? (geom as GeoJSON.Polygon).coordinates[0]
      : (geom as GeoJSON.MultiPolygon).coordinates[0][0];
    for (const c of coords) bounds.extend(c as [number, number]);
  }
  if (!bounds.isEmpty()) map.fitBounds(bounds, { padding: 40, maxZoom: 8 });
}

function layerColor(layer: string): maplibregl.ExpressionSpecification {
  if (layer === 'climate') {
    return ['interpolate', ['linear'], ['get', 'value'], 0.3, '#fef9c3', 0.5, '#fbbf24', 0.7, '#ea580c', 0.9, '#991b1b'];
  }
  if (layer === 'dilrmp') {
    return ['interpolate', ['linear'], ['get', 'value'], 80, '#fee2e2', 90, '#86efac', 95, '#16a34a', 100, '#14532d'];
  }
  if (layer === 'land_use') {
    return ['interpolate', ['linear'], ['get', 'value'], 5, '#f0fdf4', 25, '#86efac', 50, '#2563eb', 75, '#1e3a8a'];
  }
  return ['interpolate', ['linear'], ['get', 'value'], 0, '#fee2e2', 500, '#fca5a5', 1500, '#ef4444', 4000, '#991b1b'];
}

function addDistrictLayer(
  map: maplibregl.Map,
  geojson: GeoJSONFeatureCollection,
  layer: string,
  onDistrictClick?: (code: string, props: Record<string, unknown>) => void
) {
  if (map.getSource('districts')) {
    (map.getSource('districts') as maplibregl.GeoJSONSource).setData(geojson as GeoJSON.FeatureCollection);
    if (map.getLayer('districts-fill')) {
      map.setPaintProperty('districts-fill', 'fill-color', layerColor(layer));
    }
    fitMapToData(map, geojson);
    return;
  }

  map.addSource('districts', { type: 'geojson', data: geojson as GeoJSON.FeatureCollection });

  map.addLayer({
    id: 'districts-fill',
    type: 'fill',
    source: 'districts',
    paint: { 'fill-color': layerColor(layer), 'fill-opacity': 0.65 },
  });

  map.addLayer({
    id: 'districts-outline',
    type: 'line',
    source: 'districts',
    paint: { 'line-color': '#374151', 'line-width': 1 },
  });

  map.on('click', 'districts-fill', (e) => {
    if (!e.features?.[0]) return;
    const props = e.features[0].properties as Record<string, unknown>;
    const code = props.district_code as string;
    onDistrictClick?.(code, props);

    new maplibregl.Popup()
      .setLngLat(e.lngLat)
      .setHTML(`
        <div style="padding:4px">
          <strong>${props.district_name}</strong><br/>
          <span style="color:#666">${props.state_name}</span><br/>
          Disputes: ${props.dispute_count}<br/>
          DILRMP: ${props.dilrmp_completion_pct}%<br/>
          Climate Risk: ${props.climate_vulnerability_index}
        </div>
      `)
      .addTo(map);
  });

  map.on('mouseenter', 'districts-fill', () => { map.getCanvas().style.cursor = 'pointer'; });
  map.on('mouseleave', 'districts-fill', () => { map.getCanvas().style.cursor = ''; });
}
