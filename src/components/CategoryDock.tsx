import React, { useEffect, useRef, useState } from 'react';
import {
  Grip,
  MapPin,
  Calendar,
  Users,
  Briefcase,
  Utensils,
  Store,
  Wrench,
  Share2,
  PlusCircle,
  Building2,
  Bookmark,
  X,
} from 'lucide-react';
import type { CategoryId } from '../data/ubicatecData';

export type ActiveViewId = CategoryId | 'organizaciones' | 'guardados';

interface CategoryDockProps {
  activeView: ActiveViewId;
  onSelectView: (view: ActiveViewId) => void;
  onOpenNewModal: () => void;
  countsByCategory: Record<string, number>;
  orgsCount: number;
  savedCount: number;
}

interface DockItem {
  id: ActiveViewId;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}

const ROW_ONE_CATEGORIES: DockItem[] = [
  { id: 'mapa', label: 'Mapa', icon: MapPin },
  { id: 'calendario', label: 'Calendario', icon: Calendar },
  { id: 'comunidades', label: 'Comunidades', icon: Users },
  { id: 'proyectos', label: 'Proyectos', icon: Briefcase },
];

const ROW_TWO_CATEGORIES: DockItem[] = [
  { id: 'restaurantes', label: 'Restaurantes', icon: Utensils },
  { id: 'negocios', label: 'Negocios', icon: Store },
  { id: 'servicios', label: 'Servicios', icon: Wrench },
  { id: 'destacado', label: 'Destacado', icon: Share2 },
];

export const CategoryDock: React.FC<CategoryDockProps> = ({
  activeView,
  onSelectView,
  onOpenNewModal,
  countsByCategory,
  orgsCount,
  savedCount,
}) => {
  const [moreDrawerOpen, setMoreDrawerOpen] = useState(false);
  const [isHidden, setIsHidden] = useState(false);
  const [isPinned, setIsPinned] = useState(false);
  const sentinelRef = useRef<HTMLDivElement | null>(null);
  const lastScrollY = useRef(0);

  useEffect(() => {
    lastScrollY.current = window.scrollY;

    const handleScroll = () => {
      const currentY = window.scrollY;
      const sentinelTop = sentinelRef.current?.getBoundingClientRect().top ?? 1;
      const pinned = sentinelTop <= 0;
      setIsPinned(pinned);

      if (!pinned || currentY <= 16) {
        setIsHidden(false);
      } else if (currentY > lastScrollY.current + 6) {
        setIsHidden(true);
        setMoreDrawerOpen(false);
      } else if (currentY < lastScrollY.current - 4) {
        setIsHidden(false);
      }

      lastScrollY.current = currentY;
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const renderDockButton = (item: DockItem) => {
    const Icon = item.icon;
    const isActive = activeView === item.id;
    return (
      <button
        key={item.id}
        type="button"
        onClick={() => {
          onSelectView(item.id);
          setMoreDrawerOpen(false);
        }}
        className={`group relative flex min-h-[56px] min-w-[56px] flex-col items-center justify-center gap-1 rounded-xl px-1.5 py-1.5 transition-colors focus-visible:outline-2 focus-visible:outline-sky-400 lg:min-w-[68px] lg:px-2.5 lg:py-2 ${
          isActive
            ? 'bg-white/12 text-white'
            : 'text-slate-300 hover:bg-white/5 hover:text-white'
        }`}
        aria-pressed={isActive}
      >
        <Icon
          className={`h-6 w-6 transition-transform duration-150 group-hover:-translate-y-0.5 lg:h-7 lg:w-7 ${
            isActive ? 'text-white' : 'text-slate-200'
          }`}
        />
        <span className="text-[11px] font-medium tracking-normal whitespace-nowrap lg:text-[12px]">
          {item.label}
        </span>
        {isActive && (
          <span
            aria-hidden="true"
            className="absolute bottom-0.5 h-0.5 w-7 rounded-full bg-sky-400"
          />
        )}
      </button>
    );
  };

  return (
    <>
      {/* Sentinel to detect exact moment the bar pins to top of viewport */}
      <div ref={sentinelRef} className="h-0 w-full" aria-hidden="true" />

      <nav
        aria-label="Navegación por secciones de UBICATEC"
        className={`sticky top-0 z-40 border-b border-white/10 transition-transform duration-200 ease-out motion-reduce:transition-none ${
          isHidden ? '-translate-y-full pointer-events-none' : 'translate-y-0'
        } ${
          isPinned
            ? 'bg-[#121418]/95 backdrop-blur-md shadow-xl'
            : 'bg-[#121418]'
        }`}
      >
        <div className="mx-auto max-w-[1440px] px-3 py-3 sm:px-8 lg:py-3.5">
          {/* Desktop Layout (single row with - UBICATEC - centered) */}
          <div className="hidden lg:flex lg:items-center lg:justify-between lg:gap-2">
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => setMoreDrawerOpen((prev) => !prev)}
                aria-expanded={moreDrawerOpen}
                className={`group flex min-h-[56px] min-w-[60px] flex-col items-center justify-center gap-1.5 rounded-xl px-2.5 py-2 transition-colors focus-visible:outline-2 focus-visible:outline-sky-400 ${
                  moreDrawerOpen
                    ? 'bg-white/10 text-white'
                    : 'text-slate-300 hover:bg-white/5 hover:text-white'
                }`}
              >
                <Grip className="h-7 w-7 text-white transition-transform duration-150 group-hover:scale-105" />
                <span className="text-[12px] font-medium whitespace-nowrap">Más</span>
              </button>

              <div className="mx-1.5 h-10 w-px shrink-0 bg-white/30" aria-hidden="true" />
              {ROW_ONE_CATEGORIES.map(renderDockButton)}
            </div>

            <div className="flex shrink-0 items-center justify-center px-2">
              <button
                type="button"
                onClick={() => {
                  onSelectView('destacado');
                  setMoreDrawerOpen(false);
                }}
                className="font-display text-[40px] font-bold tracking-[0.04em] text-white transition-opacity hover:opacity-85 focus-visible:outline-2 focus-visible:outline-sky-400 whitespace-nowrap"
                title="Inicio UBICATEC"
              >
                - UBICATEC -
              </button>
            </div>

            <div className="flex items-center gap-1">
              {ROW_TWO_CATEGORIES.map(renderDockButton)}
              <div className="mx-1.5 h-10 w-px shrink-0 bg-white/30" aria-hidden="true" />
              <button
                type="button"
                onClick={onOpenNewModal}
                className="group flex min-h-[56px] min-w-[64px] flex-col items-center justify-center gap-1.5 rounded-xl px-2.5 py-2 text-slate-200 transition-colors hover:bg-white/10 hover:text-white focus-visible:outline-2 focus-visible:outline-sky-400"
              >
                <PlusCircle className="h-7 w-7 text-white transition-transform duration-150 group-hover:scale-105" />
                <span className="text-[12px] font-medium whitespace-nowrap">Nuevo</span>
              </button>
            </div>
          </div>

          {/* Mobile Layout matching UBT_-_Draft_Movil_4cfcbd0f.png (2 rows x 5 items with left divider) */}
          <div className="space-y-2 lg:hidden">
            {/* Mobile Row 1: Más | Mapa, Calendario, Comunidades, Proyectos */}
            <div className="grid grid-cols-[minmax(58px,1fr)_auto_repeat(4,minmax(0,1fr))] items-center gap-1">
              <button
                type="button"
                onClick={() => setMoreDrawerOpen((prev) => !prev)}
                aria-expanded={moreDrawerOpen}
                className={`group flex min-h-[56px] flex-col items-center justify-center gap-1 rounded-xl px-1 py-1.5 transition-colors focus-visible:outline-2 focus-visible:outline-sky-400 ${
                  moreDrawerOpen
                    ? 'bg-white/12 text-white'
                    : 'text-slate-200 hover:bg-white/5 hover:text-white'
                }`}
              >
                <Grip className="h-6 w-6 text-white" />
                <span className="text-[11px] font-medium whitespace-nowrap">Más</span>
              </button>

              <div className="mx-1 h-9 w-px bg-white/35" aria-hidden="true" />

              {ROW_ONE_CATEGORIES.map(renderDockButton)}
            </div>

            {/* Mobile Row 2: Nuevo | Restaurantes, Negocios, Servicios, Destacado */}
            <div className="grid grid-cols-[minmax(58px,1fr)_auto_repeat(4,minmax(0,1fr))] items-center gap-1">
              <button
                type="button"
                onClick={onOpenNewModal}
                className="group flex min-h-[56px] flex-col items-center justify-center gap-1 rounded-xl px-1 py-1.5 text-slate-200 transition-colors hover:bg-white/10 hover:text-white focus-visible:outline-2 focus-visible:outline-sky-400"
              >
                <PlusCircle className="h-6 w-6 text-white" />
                <span className="text-[11px] font-medium whitespace-nowrap">Nuevo</span>
              </button>

              <div className="mx-1 h-9 w-px bg-white/35" aria-hidden="true" />

              {ROW_TWO_CATEGORIES.map(renderDockButton)}
            </div>
          </div>

          {/* Expanded "Más" Directory Drawer */}
          {moreDrawerOpen && (
            <div className="mt-4 rounded-xl border border-white/10 bg-[#191c22] p-4 text-slate-200 shadow-2xl sm:p-5">
              <div className="mb-3.5 flex items-center justify-between border-b border-white/10 pb-3">
                <div>
                  <h3 className="text-sm font-semibold text-white">
                    Secciones de UBICATEC
                  </h3>
                  <p className="text-xs text-slate-400">
                    Carga cada módulo de forma individual para explorar sin saturar tu pantalla
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setMoreDrawerOpen(false)}
                  className="flex h-10 w-10 items-center justify-center rounded-lg text-slate-400 hover:bg-white/10 hover:text-white"
                  aria-label="Cerrar índice"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3 lg:grid-cols-5">
                <button
                  type="button"
                  onClick={() => {
                    onSelectView('organizaciones');
                    setMoreDrawerOpen(false);
                  }}
                  className={`flex min-h-[44px] items-center justify-between rounded-lg border px-3.5 py-2.5 text-left transition-colors ${
                    activeView === 'organizaciones'
                      ? 'border-sky-400 bg-sky-500/15'
                      : 'border-white/10 bg-white/[0.04] hover:border-sky-400/50 hover:bg-white/[0.08]'
                  }`}
                >
                  <span className="flex items-center gap-2.5">
                    <Building2 className="h-4 w-4 text-sky-300" />
                    <span className="text-sm font-medium text-white">Organizaciones</span>
                  </span>
                  <span className="tabular-nums text-xs text-slate-400">{orgsCount}</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    onSelectView('guardados');
                    setMoreDrawerOpen(false);
                  }}
                  className={`flex min-h-[44px] items-center justify-between rounded-lg border px-3.5 py-2.5 text-left transition-colors ${
                    activeView === 'guardados'
                      ? 'border-sky-400 bg-sky-500/15'
                      : 'border-white/10 bg-white/[0.04] hover:border-sky-400/50 hover:bg-white/[0.08]'
                  }`}
                >
                  <span className="flex items-center gap-2.5">
                    <Bookmark className="h-4 w-4 text-sky-300" />
                    <span className="text-sm font-medium text-white">Guardados</span>
                  </span>
                  <span className="tabular-nums text-xs text-slate-400">{savedCount}</span>
                </button>

                {[...ROW_ONE_CATEGORIES, ...ROW_TWO_CATEGORIES].map((cat) => {
                  const Icon = cat.icon;
                  const count = countsByCategory[cat.id] ?? 0;
                  const isActive = activeView === cat.id;
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => {
                        onSelectView(cat.id);
                        setMoreDrawerOpen(false);
                      }}
                      className={`flex min-h-[44px] items-center justify-between rounded-lg border px-3.5 py-2.5 text-left transition-colors ${
                        isActive
                          ? 'border-sky-400 bg-sky-500/15'
                          : 'border-white/10 bg-white/[0.03] hover:border-sky-400/50 hover:bg-white/[0.07]'
                      }`}
                    >
                      <span className="flex items-center gap-2.5">
                        <Icon className="h-4 w-4 text-sky-300" />
                        <span className="text-sm font-medium text-white">{cat.label}</span>
                      </span>
                      <span className="tabular-nums text-xs text-slate-400">{count}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </nav>
    </>
  );
};
