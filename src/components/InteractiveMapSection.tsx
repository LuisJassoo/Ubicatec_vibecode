import React, { useState, useEffect, useRef, useCallback } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import {
  Navigation,
  Clock,
  ArrowUpRight,
  Compass,
  LocateFixed,
} from 'lucide-react';
import {
  DISTRITO_TEC_CENTER,
  getItemLatLng,
  type DirectoryItem,
} from '../data/ubicatecData';

interface InteractiveMapSectionProps {
  items: DirectoryItem[];
  onSelectItem: (item: DirectoryItem) => void;
  highlighted?: boolean;
  onBackHome?: () => void;
}

function escapeHtml(raw: string): string {
  return raw
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function createPinIcon(item: DirectoryItem, isSelected: boolean): L.DivIcon {
  const safeTitle = escapeHtml(item.title);
  const size = isSelected ? 34 : 28;
  const circleBg = isSelected ? '#38bdf8' : '#17467b';
  const circleBorder = isSelected ? '#ffffff' : 'rgba(255,255,255,0.85)';
  const dotBg = isSelected ? '#0c233f' : '#ffffff';
  const dotSize = isSelected ? 10 : 8;
  const ringShadow = isSelected
    ? '0 0 0 5px rgba(56,189,248,0.28), 0 8px 18px rgba(0,0,0,0.55)'
    : '0 4px 12px rgba(0,0,0,0.45)';

  const labelHtml = isSelected
    ? `<div style="margin-top:6px;max-width:190px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;background:#161920;color:#ffffff;font-size:11px;font-weight:600;padding:3px 9px;border-radius:8px;box-shadow:0 6px 16px rgba(0,0,0,0.55);border:1px solid rgba(255,255,255,0.16);">${safeTitle}</div>`
    : '';

  return L.divIcon({
    className: 'ubicatec-osm-marker',
    html: `
      <div style="display:flex;flex-direction:column;align-items:center;transform:translate(-50%,-50%);cursor:pointer;">
        <div style="width:${size}px;height:${size}px;border-radius:9999px;background:${circleBg};border:2px solid ${circleBorder};box-shadow:${ringShadow};display:flex;align-items:center;justify-content:center;transition:transform 150ms ease;">
          <span style="width:${dotSize}px;height:${dotSize}px;border-radius:9999px;background:${dotBg};display:block;"></span>
        </div>
        ${labelHtml}
      </div>
    `,
    iconSize: [0, 0],
    iconAnchor: [0, 0],
  });
}

export const InteractiveMapSection: React.FC<InteractiveMapSectionProps> = ({
  items,
  onSelectItem,
  highlighted = false,
  onBackHome,
}) => {
  const [activePinId, setActivePinId] = useState<string>(items[0]?.id ?? '');

  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const markersLayerRef = useRef<L.LayerGroup | null>(null);

  useEffect(() => {
    if (items.length > 0 && !items.some((item) => item.id === activePinId)) {
      setActivePinId(items[0].id);
    }
  }, [items, activePinId]);

  const activeItem = items.find((item) => item.id === activePinId) ?? items[0];

  useEffect(() => {
    const container = mapContainerRef.current;
    if (!container || mapInstanceRef.current) return;

    const map = L.map(container, {
      center: [DISTRITO_TEC_CENTER.lat, DISTRITO_TEC_CENTER.lng],
      zoom: 16,
      minZoom: 14,
      maxZoom: 19,
      zoomControl: false,
    });

    L.control.zoom({ position: 'bottomright' }).addTo(map);

    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution:
        '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">OpenStreetMap</a>',
      maxZoom: 19,
    }).addTo(map);

    const markersLayer = L.layerGroup().addTo(map);

    mapInstanceRef.current = map;
    markersLayerRef.current = markersLayer;

    const resizeObserver = new ResizeObserver(() => {
      map.invalidateSize();
    });
    resizeObserver.observe(container);

    const invalidateTimer = window.setTimeout(() => {
      map.invalidateSize();
    }, 150);

    return () => {
      window.clearTimeout(invalidateTimer);
      resizeObserver.disconnect();
      map.remove();
      mapInstanceRef.current = null;
      markersLayerRef.current = null;
    };
  }, []);

  useEffect(() => {
    const map = mapInstanceRef.current;
    const layer = markersLayerRef.current;
    if (!map || !layer) return;

    layer.clearLayers();

    items.forEach((item) => {
      const coords = getItemLatLng(item);
      const isSelected = activeItem?.id === item.id;
      const marker = L.marker([coords.lat, coords.lng], {
        icon: createPinIcon(item, isSelected),
        zIndexOffset: isSelected ? 1000 : 100,
        title: item.title,
        alt: `${item.title} en ${item.zone}`,
      });

      marker.on('click', () => {
        setActivePinId(item.id);
        map.panTo([coords.lat, coords.lng], { animate: true, duration: 0.4 });
      });

      marker.addTo(layer);
    });
  }, [items, activeItem?.id]);

  const handleRecenterCampus = useCallback(() => {
    const map = mapInstanceRef.current;
    if (!map) return;
    map.flyTo([DISTRITO_TEC_CENTER.lat, DISTRITO_TEC_CENTER.lng], 16, {
      duration: 0.5,
    });
  }, []);

  return (
    <section
      id="mapa-interactivo"
      aria-labelledby="map-heading"
      className={`px-4 pt-6 pb-14 sm:px-8 lg:px-10 ${
        highlighted ? 'bg-[#121418]' : 'bg-[#0f1217]'
      }`}
    >
      <div className="mx-auto max-w-[1440px]">
        <div className="mb-6 flex flex-col justify-between gap-3 border-b border-white/10 pb-5 sm:flex-row sm:items-end">
          <div>
            {onBackHome && (
              <button
                type="button"
                onClick={onBackHome}
                className="mb-2 inline-flex min-h-[40px] items-center gap-1.5 text-xs font-semibold text-sky-300 transition-colors hover:text-white"
              >
                <span>← Volver a inicio</span>
              </button>
            )}
            <p className="text-xs font-semibold tracking-wide text-sky-400">
              Tec de Monterrey · Campus Monterrey
            </p>
            <h2
              id="map-heading"
              className="mt-1 text-2xl font-bold tracking-tight text-white sm:text-3xl"
            >
              Mapa del campus
            </h2>
          </div>
          <p className="max-w-md text-sm leading-relaxed text-slate-400">
            Selecciona un punto sobre el campus para ver su edificio, horario y ficha completa.
          </p>
        </div>

        <div className="grid grid-cols-1 items-stretch gap-5 lg:grid-cols-12">
          {/* Simplified Dark-Styled OpenStreetMap Container */}
          <div className="ubicatec-osm-map relative min-h-[380px] overflow-hidden rounded-2xl border border-white/10 bg-[#161920] lg:col-span-8 lg:min-h-[460px]">
            <div
              ref={mapContainerRef}
              className="h-full min-h-[380px] w-full lg:min-h-[460px]"
              aria-label="Mapa OpenStreetMap del Campus Monterrey del Tec de Monterrey"
            />

            <button
              type="button"
              onClick={handleRecenterCampus}
              className="absolute top-3 right-3 z-[400] inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-white/15 bg-[#161920]/90 px-3 py-1.5 text-xs font-semibold text-slate-200 shadow-lg backdrop-blur-sm transition-colors hover:bg-[#17467b] hover:text-white"
              title="Centrar mapa en Campus Monterrey"
            >
              <LocateFixed className="h-3.5 w-3.5 text-sky-400" aria-hidden="true" />
              <span>Centrar campus</span>
            </button>
          </div>

          {/* Simplified Selected Pin Inspector Card */}
          <div className="flex flex-col justify-between rounded-2xl border border-white/10 bg-[#161920] p-5 sm:p-6 lg:col-span-4">
            {activeItem ? (
              <>
                <div>
                  <div className="flex items-center justify-between gap-2 border-b border-white/10 pb-3.5">
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-sky-400">
                      <Compass className="h-4 w-4 shrink-0" aria-hidden="true" />
                      <span>{activeItem.zone}</span>
                    </span>
                    <span className="text-xs font-medium text-slate-400">
                      {activeItem.categoryLabel}
                    </span>
                  </div>

                  <h3 className="mt-4 text-xl font-bold leading-snug text-white">
                    {activeItem.title}
                  </h3>
                  <p className="mt-2.5 text-sm leading-relaxed text-slate-300">
                    {activeItem.summary}
                  </p>

                  <dl className="mt-5 space-y-3 border-t border-white/10 pt-4 text-sm">
                    <div className="flex items-start justify-between gap-4">
                      <dt className="flex items-center gap-2 text-slate-400">
                        <Navigation className="h-4 w-4 shrink-0" aria-hidden="true" />
                        <span>Lugar</span>
                      </dt>
                      <dd className="text-right font-medium text-white">{activeItem.address}</dd>
                    </div>
                    <div className="flex items-start justify-between gap-4">
                      <dt className="flex items-center gap-2 text-slate-400">
                        <Clock className="h-4 w-4 shrink-0" aria-hidden="true" />
                        <span>Horario</span>
                      </dt>
                      <dd className="text-right font-medium text-white tabular-nums">
                        {activeItem.schedule}
                      </dd>
                    </div>
                  </dl>
                </div>

                <div className="mt-6 pt-2">
                  <button
                    type="button"
                    onClick={() => onSelectItem(activeItem)}
                    className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-white px-4 py-2.5 text-sm font-semibold text-slate-900 transition-colors hover:bg-slate-200"
                  >
                    <span>Abrir ficha completa</span>
                    <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              </>
            ) : (
              <div className="flex h-full items-center justify-center text-sm text-slate-400">
                No hay ubicaciones visibles para los filtros seleccionados.
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};
