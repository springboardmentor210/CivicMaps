
import L from 'leaflet';
import { Crosshair, MapPin, Minus, Plus } from 'lucide-react';
import { useEffect, useRef } from 'react';
import { DEFAULT_MAP_CENTER } from '../../data/sampleIssues';
import type { CivicIssue, GeoCoordinates, IssueStatus } from '../../types/civicmaps';

interface CommunityMapProps {
  issues?: CivicIssue[];
  selectedCategory?: string;
  heightClassName?: string;
  focusedIssueId?: string | null;
  focusTrigger?: number;
  onSelectIssue?: (issue: CivicIssue) => void;
  // Location picker mode for Report Issue page
  pickLocationMode?: boolean;
  pickedCoordinates?: GeoCoordinates;
  onPickCoordinates?: (coords: GeoCoordinates) => void;
  showLegend?: boolean;
}

function getMarkerColors(status: IssueStatus): { fill: string; symbol: string } {
  switch (status) {
    case 'Pending':
      return { fill: '#2052FF', symbol: '!' };
    case 'In Review':
      return { fill: '#8B5CF6', symbol: '?' };
    case 'In Progress':
      return { fill: '#F59E0B', symbol: '◷' };
    case 'Resolved':
      return { fill: '#22C55E', symbol: '✓' };
    default:
      return { fill: '#EF4444', symbol: '!' };
  }
}

function createPinIcon(status: IssueStatus, isFocused: boolean): L.DivIcon {
  const { fill, symbol } = getMarkerColors(status);
  const scale = isFocused ? 1.18 : 1;

  return L.divIcon({
    className: 'civic-custom-pin',
    iconSize: [34, 42],
    iconAnchor: [17, 40],
    popupAnchor: [0, -36],
    html: `
      <div style="transform: scale(${scale}); transform-origin: bottom center; transition: transform 150ms ease;">
        <svg width="34" height="42" viewBox="0 0 34 42" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path d="M17 0C7.611 0 0 7.611 0 17C0 28.75 17 42 17 42C17 42 34 28.75 34 17C34 7.611 26.389 0 17 0Z" fill="${fill}" stroke="#FFFFFF" stroke-width="2"/>
          <circle cx="17" cy="16.5" r="9.5" fill="rgba(255,255,255,0.2)"/>
          <text x="17" y="21" text-anchor="middle" fill="#FFFFFF" font-family="Plus Jakarta Sans, sans-serif" font-size="13" font-weight="800">${symbol}</text>
        </svg>
      </div>
    `,
  });
}

function createPickerIcon(): L.DivIcon {
  return L.divIcon({
    className: 'civic-picker-pin',
    iconSize: [36, 44],
    iconAnchor: [18, 42],
    html: `
      <svg width="36" height="44" viewBox="0 0 36 44" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M18 0C8.059 0 0 8.059 0 18C0 30.5 18 44 18 44C18 44 36 30.5 36 18C36 8.059 27.941 0 18 0Z" fill="#2052FF" stroke="#FFFFFF" stroke-width="2.5"/>
        <circle cx="18" cy="17.5" r="6" fill="#FFFFFF"/>
      </svg>
    `,
  });
}

function isValidCoordinates(coords: GeoCoordinates): boolean {
  return (
    Number.isFinite(coords.lat) &&
    Number.isFinite(coords.lng) &&
    coords.lat >= -90 &&
    coords.lat <= 90 &&
    coords.lng >= -180 &&
    coords.lng <= 180
  );
}

export default function CommunityMap({
  issues = [],
  heightClassName = 'h-[320px]',
  focusedIssueId = null,
  focusTrigger = 0,
  onSelectIssue,
  pickLocationMode = false,
  pickedCoordinates,
  onPickCoordinates,
  showLegend = true,
}: CommunityMapProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const markersLayerRef = useRef<L.LayerGroup | null>(null);
  const markersByIdRef = useRef<Map<string, L.Marker>>(new Map());
  const pickerMarkerRef = useRef<L.Marker | null>(null);

  // Initialize Leaflet map once
  useEffect(() => {
    const containerEl = containerRef.current;
    if (!containerEl || mapRef.current) return;

    const initialCenter =
      pickedCoordinates && isValidCoordinates(pickedCoordinates)
        ? pickedCoordinates
        : DEFAULT_MAP_CENTER;

    const map = L.map(containerEl, {
      center: [initialCenter.lat, initialCenter.lng],
      zoom: 13,
      zoomControl: false,
      attributionControl: true,
    });

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors',
      maxZoom: 19,
    }).addTo(map);

    const markersLayer = L.layerGroup().addTo(map);

    mapRef.current = map;
    markersLayerRef.current = markersLayer;

    const resizeObserver = new ResizeObserver(() => {
      map.invalidateSize({ animate: false });
    });

    resizeObserver.observe(containerEl);

    return () => {
      resizeObserver.disconnect();
      map.remove();
      mapRef.current = null;
      markersLayerRef.current = null;
      markersByIdRef.current.clear();
      pickerMarkerRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Handle click-to-pick location in pickLocationMode
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !pickLocationMode || !onPickCoordinates) return;

    const handleClick = (e: L.LeafletMouseEvent) => {
      onPickCoordinates({ lat: e.latlng.lat, lng: e.latlng.lng });
    };

    map.on('click', handleClick);

    return () => {
      map.off('click', handleClick);
    };
  }, [pickLocationMode, onPickCoordinates]);

  // Render picked location marker
  useEffect(() => {
    const map = mapRef.current;

    if (
      !map ||
      !pickLocationMode ||
      !pickedCoordinates ||
      !isValidCoordinates(pickedCoordinates)
    ) {
      return;
    }

    if (!pickerMarkerRef.current) {
      pickerMarkerRef.current = L.marker(
        [pickedCoordinates.lat, pickedCoordinates.lng],
        {
          icon: createPickerIcon(),
          draggable: true,
        },
      ).addTo(map);

      pickerMarkerRef.current.on('dragend', () => {
        const pos = pickerMarkerRef.current?.getLatLng();

        if (pos && onPickCoordinates) {
          onPickCoordinates({ lat: pos.lat, lng: pos.lng });
        }
      });
    } else {
      pickerMarkerRef.current.setLatLng([
        pickedCoordinates.lat,
        pickedCoordinates.lng,
      ]);
    }
  }, [pickLocationMode, pickedCoordinates, onPickCoordinates]);

  // Render issue markers
  useEffect(() => {
    const map = mapRef.current;
    const layer = markersLayerRef.current;

    if (!map || !layer) return;

    layer.clearLayers();
    markersByIdRef.current.clear();

    // Subtle current neighborhood user anchor marker
    L.circleMarker(
      [DEFAULT_MAP_CENTER.lat, DEFAULT_MAP_CENTER.lng],
      {
        radius: 15,
        color: '#2052FF',
        weight: 1,
        opacity: 0.25,
        fillColor: '#2052FF',
        fillOpacity: 0.16,
        interactive: false,
      },
    ).addTo(layer);

    L.circleMarker(
      [DEFAULT_MAP_CENTER.lat, DEFAULT_MAP_CENTER.lng],
      {
        radius: 6,
        color: '#FFFFFF',
        weight: 2.5,
        fillColor: '#2052FF',
        fillOpacity: 1,
        interactive: false,
      },
    ).addTo(layer);

    issues.forEach((issue) => {
      const { lat, lng } = issue.coordinates;

      // Skip invalid coordinates from API responses
      if (
        !Number.isFinite(lat) ||
        !Number.isFinite(lng) ||
        lat < -90 ||
        lat > 90 ||
        lng < -180 ||
        lng > 180
      ) {
        return;
      }

      const isFocused = focusedIssueId === issue.id;

      const marker = L.marker([lat, lng], {
        icon: createPinIcon(issue.status, isFocused),
      });

      // Build popup safely using DOM textContent
      const popupEl = document.createElement('div');
      popupEl.className = 'min-w-[210px]';

      const titleEl = document.createElement('div');
      titleEl.style.fontFamily = "'Plus Jakarta Sans', sans-serif";
      titleEl.style.fontWeight = '700';
      titleEl.style.fontSize = '13px';
      titleEl.style.color = '#0F172A';
      titleEl.style.marginBottom = '3px';
      titleEl.textContent = issue.title;

      const locationEl = document.createElement('div');
      locationEl.style.fontSize = '11px';
      locationEl.style.color = '#475569';
      locationEl.style.marginBottom = '2px';
      locationEl.textContent = `Location: ${issue.location}`;

      const metaEl = document.createElement('div');
      metaEl.style.fontSize = '11px';
      metaEl.style.color = '#64748B';
      metaEl.style.marginBottom = '8px';
      metaEl.textContent = issue.category;

      const footerEl = document.createElement('div');
      footerEl.style.display = 'flex';
      footerEl.style.alignItems = 'center';
      footerEl.style.justifyContent = 'space-between';
      footerEl.style.gap = '8px';

      const statusEl = document.createElement('span');
      statusEl.style.fontSize = '11px';
      statusEl.style.fontWeight = '600';
      statusEl.style.color = getMarkerColors(issue.status).fill;
      statusEl.textContent = issue.status;

      footerEl.appendChild(statusEl);

      if (onSelectIssue) {
        const inspectBtn = document.createElement('button');
        inspectBtn.type = 'button';
        inspectBtn.textContent = 'Details';
        inspectBtn.style.fontSize = '11px';
        inspectBtn.style.fontWeight = '600';
        inspectBtn.style.color = '#2052FF';
        inspectBtn.style.background = '#EEF2FF';
        inspectBtn.style.border = 'none';
        inspectBtn.style.borderRadius = '6px';
        inspectBtn.style.padding = '3px 8px';
        inspectBtn.style.cursor = 'pointer';
        inspectBtn.addEventListener('click', () => onSelectIssue(issue));

        footerEl.appendChild(inspectBtn);
      }

      popupEl.appendChild(titleEl);
      popupEl.appendChild(locationEl);
      popupEl.appendChild(metaEl);
      popupEl.appendChild(footerEl);

      marker.bindPopup(popupEl, { className: 'civic-map-popup' });
      marker.addTo(layer);

      markersByIdRef.current.set(issue.id, marker);
    });
  }, [issues, focusedIssueId, onSelectIssue]);

  // Center and open popup whenever an issue is focused
  useEffect(() => {
    const map = mapRef.current;

    if (!map || !focusedIssueId) return;

    const targetIssue = issues.find(
      (item) =>
        item.id === focusedIssueId &&
        isValidCoordinates(item.coordinates),
    );

    const marker = markersByIdRef.current.get(focusedIssueId);

    if (!targetIssue || !marker) return;

    map.setView(
      [targetIssue.coordinates.lat, targetIssue.coordinates.lng],
      15,
      { animate: true },
    );

    marker.openPopup();
  }, [focusedIssueId, focusTrigger, issues]);

  const handleZoomIn = () => mapRef.current?.zoomIn();

  const handleZoomOut = () => mapRef.current?.zoomOut();

  const handleRecenter = () => {
    const target =
      pickedCoordinates && isValidCoordinates(pickedCoordinates)
        ? pickedCoordinates
        : DEFAULT_MAP_CENTER;

    mapRef.current?.setView(
      [target.lat, target.lng],
      13,
      { animate: true },
    );
  };

  return (
    <div
      className={`relative w-full ${heightClassName} rounded-2xl overflow-hidden border border-slate-200/80 bg-slate-100`}
    >
      <div ref={containerRef} className="w-full h-full" />

      {/* Custom Map Zoom & Recenter Controls */}
      <div className="absolute top-3 right-3 z-20 flex flex-col gap-1.5">
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden flex flex-col">
          <button
            type="button"
            onClick={handleZoomIn}
            aria-label="Zoom in map"
            className="w-8 h-8 flex items-center justify-center text-slate-700 hover:bg-slate-50 border-b border-slate-100 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={handleZoomOut}
            aria-label="Zoom out map"
            className="w-8 h-8 flex items-center justify-center text-slate-700 hover:bg-slate-50 cursor-pointer"
          >
            <Minus className="w-4 h-4" />
          </button>
        </div>

        <button
          type="button"
          onClick={handleRecenter}
          aria-label="Recenter map"
          title="Recenter map"
          className="w-8 h-8 bg-white rounded-xl border border-slate-200 shadow-sm flex items-center justify-center text-slate-700 hover:bg-slate-50 cursor-pointer"
        >
          <Crosshair className="w-4 h-4" />
        </button>
      </div>

      {/* Pick Location helper pill */}
      {pickLocationMode && (
        <div className="absolute top-3 left-3 z-20 bg-white/95 backdrop-blur-xs border border-slate-200 rounded-xl px-3 py-1.5 shadow-sm flex items-center gap-2 text-xs font-medium text-slate-700">
          <MapPin className="w-3.5 h-3.5 text-[#2052FF] shrink-0" />
          <span>
            Click anywhere on the map or drag pin to set location
          </span>
        </div>
      )}

      {/* Map Status Legend */}
      {showLegend && !pickLocationMode && (
        <div className="absolute bottom-3 left-3 z-20 bg-white/95 backdrop-blur-xs border border-slate-200/90 rounded-xl px-3 py-1.5 shadow-sm flex items-center gap-3 text-[11px] font-semibold text-slate-700 flex-wrap">
          <span className="inline-flex items-center gap-1.5">
            <span className="w-3.5 h-3.5 rounded-full bg-[#2052FF] text-white text-[9px] flex items-center justify-center font-bold">
              !
            </span>
            Pending
          </span>

          <span className="text-slate-300">|</span>

          <span className="inline-flex items-center gap-1.5">
            <span className="w-3.5 h-3.5 rounded-full bg-[#8B5CF6] text-white text-[9px] flex items-center justify-center font-bold">
              ?
            </span>
            In Review
          </span>

          <span className="text-slate-300">|</span>

          <span className="inline-flex items-center gap-1.5">
            <span className="w-3.5 h-3.5 rounded-full bg-amber-400 text-white text-[9px] flex items-center justify-center font-bold">
              ◷
            </span>
            In Progress
          </span>

          <span className="text-slate-300">|</span>

          <span className="inline-flex items-center gap-1.5">
            <span className="w-3.5 h-3.5 rounded-full bg-emerald-500 text-white text-[9px] flex items-center justify-center font-bold">
              ✓
            </span>
            Resolved
          </span>
        </div>
      )}
    </div>
  );
}
