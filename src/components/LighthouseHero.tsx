import React, { useState } from 'react';
import {
  Search,
  SlidersHorizontal,
  X,
  Check,
  Building2,
  Bookmark,
  UserCircle2,
} from 'lucide-react';
import {
  ORGANIZATION_ROLE_LABELS,
  ZONES,
  type DirectoryItem,
} from '../data/ubicatecData';
import { useFirebase } from '../context/FirebaseContext';
import type { ActiveViewId } from './CategoryDock';

interface LighthouseHeroProps {
  searchInputRef: React.RefObject<HTMLInputElement | null>;
  searchQuery: string;
  onSearchChange: (value: string) => void;
  selectedZone: DirectoryItem['zone'] | 'todas';
  onZoneChange: (zone: DirectoryItem['zone'] | 'todas') => void;
  onlyOpen: boolean;
  onOnlyOpenChange: (open: boolean) => void;
  sortBy: 'aprobacion' | 'relevancia' | 'recientes';
  onSortByChange: (sort: 'aprobacion' | 'relevancia' | 'recientes') => void;
  onSelectView: (view: ActiveViewId) => void;
}

export const LighthouseHero: React.FC<LighthouseHeroProps> = ({
  searchInputRef,
  searchQuery,
  onSearchChange,
  selectedZone,
  onZoneChange,
  onlyOpen,
  onOnlyOpenChange,
  sortBy,
  onSortByChange,
  onSelectView,
}) => {
  const {
    user,
    openAuthModal,
    pendingInvites,
    savedIds,
    organizations,
    userMemberships,
  } = useFirebase();
  const [filtersOpen, setFiltersOpen] = useState(false);

  const primaryOrgProfile = (() => {
    if (!user) return null;
    if (userMemberships.length > 0) {
      const first = userMemberships[0];
      const org = organizations.find((o) => o.id === first.orgId);
      if (org) {
        return {
          orgName: org.name,
          roleLabel: ORGANIZATION_ROLE_LABELS[first.role],
        };
      }
    }
    const ownedOrg = organizations.find((o) => o.ownerUid === user.uid);
    if (ownedOrg) {
      return {
        orgName: ownedOrg.name,
        roleLabel: ORGANIZATION_ROLE_LABELS.dueno,
      };
    }
    return null;
  })();

  const activeFilterCount =
    (selectedZone !== 'todas' ? 1 : 0) + (onlyOpen ? 1 : 0) + (sortBy !== 'aprobacion' ? 1 : 0);

  return (
    <section
      aria-label="Portada y buscador de UBICATEC"
      className="relative overflow-hidden bg-gradient-to-b from-[#17467b] via-[#133b69] to-[#0c233f] pt-3"
    >
      {/* Top Hero Strip: Superficial Profile (Left) & Quick Section Icons (Right) */}
      <div className="relative z-20 mx-auto flex max-w-[1440px] items-center justify-between gap-4 px-4 pt-1 pb-1 sm:px-8">
        <button
          type="button"
          onClick={() => openAuthModal()}
          className="relative flex min-h-[44px] max-w-[68vw] items-center gap-2.5 rounded-xl px-2 py-1 text-left text-white transition-colors hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-white sm:max-w-md"
          aria-label={user ? 'Abrir cuenta Google' : 'Iniciar sesión con Google'}
        >
          {user ? (
            <div className="flex min-w-0 flex-col gap-1">
              {/* Row 1: Foto | Nombre */}
              <div className="flex items-center gap-2">
                {user.photoURL ? (
                  <img
                    src={user.photoURL}
                    alt={user.displayName ?? 'Usuario Google'}
                    referrerPolicy="no-referrer"
                    className="h-6 w-6 shrink-0 rounded-full object-cover ring-1 ring-white/50"
                  />
                ) : (
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-sky-500 text-xs font-bold text-white ring-1 ring-white/50">
                    {(user.displayName ?? 'U').charAt(0).toUpperCase()}
                  </span>
                )}
                <span className="truncate text-sm font-semibold leading-none tracking-tight text-white">
                  {user.displayName ?? 'Usuario UBICATEC'}
                </span>
              </div>

              {/* Row 2: Foto | Organización · rol en la organización */}
              <div className="flex items-center gap-2 text-xs leading-none text-sky-100/90">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-white/25 bg-[#0c233f] text-[10px] font-bold text-sky-300">
                  {primaryOrgProfile ? (
                    primaryOrgProfile.orgName.charAt(0).toUpperCase()
                  ) : (
                    <Building2 className="h-3 w-3" aria-hidden="true" />
                  )}
                </span>
                {primaryOrgProfile ? (
                  <span className="flex min-w-0 items-center gap-1.5 truncate">
                    <span className="truncate font-medium">{primaryOrgProfile.orgName}</span>
                    <span aria-hidden="true" className="text-sky-300">
                      ·
                    </span>
                    <span className="shrink-0 font-semibold text-sky-200">
                      {primaryOrgProfile.roleLabel}
                    </span>
                  </span>
                ) : (
                  <span className="flex items-center gap-1.5 truncate text-sky-200/80">
                    <span>Sin organización</span>
                    <span aria-hidden="true">·</span>
                    <span>Campus Mty</span>
                  </span>
                )}
              </div>
            </div>
          ) : (
            <>
              <UserCircle2 className="h-8 w-8 shrink-0 text-white" aria-hidden="true" />
              <span className="text-sm font-semibold tracking-tight whitespace-nowrap sm:text-base">
                Cuenta
              </span>
            </>
          )}

          {pendingInvites.length > 0 && (
            <span
              aria-label={`${pendingInvites.length} invitaciones pendientes`}
              className="flex h-5 min-w-[20px] shrink-0 items-center justify-center rounded-full bg-sky-400 px-1.5 text-[11px] font-bold text-slate-950 tabular-nums"
            >
              {pendingInvites.length}
            </span>
          )}
        </button>

        <div className="flex items-center gap-1.5 sm:gap-2">
          <button
            type="button"
            onClick={() => onSelectView('guardados')}
            title="Guardados"
            aria-label="Ver guardados"
            className="flex min-h-[44px] items-center gap-1.5 rounded-xl px-3 py-1.5 text-sm font-semibold text-white/90 transition-colors hover:bg-white/10 hover:text-white focus-visible:outline-2 focus-visible:outline-white"
          >
            <Bookmark className="h-4 w-4" aria-hidden="true" />
            <span className="hidden sm:inline">Guardados</span>
            {savedIds.length > 0 && (
              <span className="tabular-nums text-xs text-sky-200">({savedIds.length})</span>
            )}
          </button>

          <button
            type="button"
            onClick={() => onSelectView('organizaciones')}
            title="Organizaciones aliadas"
            aria-label="Ver organizaciones aliadas"
            className="flex min-h-[44px] items-center gap-1.5 rounded-xl px-3 py-1.5 text-sm font-semibold text-white transition-colors hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-white"
          >
            <Building2 className="h-4 w-4" aria-hidden="true" />
            <span>Organizaciones</span>
          </button>
        </div>
      </div>

      {/* Central Lighthouse Emblem & Light Beams */}
      <div className="relative mx-auto flex max-w-[1440px] flex-col items-center justify-end px-3 pt-1 sm:px-4">
        <div className="relative flex w-full max-w-[920px] items-end justify-center">
          <svg
            viewBox="0 0 900 280"
            className="h-auto w-full max-w-[400px] select-none sm:max-w-[580px] lg:max-w-[700px]"
            role="img"
            aria-label="Faro UBICATEC iluminando a izquierda y derecha"
          >
            <defs>
              <radialGradient id="beaconGlow" cx="50%" cy="46%" r="50%">
                <stop offset="0%" stopColor="#ffffff" stopOpacity="0.22" />
                <stop offset="65%" stopColor="#7dd3fc" stopOpacity="0.06" />
                <stop offset="100%" stopColor="#133b69" stopOpacity="0" />
              </radialGradient>
            </defs>
            <circle cx="450" cy="145" r="195" fill="url(#beaconGlow)" />

            {/* Left Light Beam */}
            <polygon points="100,78 370,125 370,172 100,216" fill="#ffffff" />
            {/* Right Light Beam */}
            <polygon points="800,78 530,125 530,172 800,216" fill="#ffffff" />

            {/* Lighthouse Spire */}
            <rect x="442" y="6" width="16" height="36" rx="8" fill="#ffffff" />
            {/* Lighthouse Dome */}
            <path d="M380 90 C380 48 412 24 450 24 C488 24 520 48 520 90 Z" fill="#ffffff" />
            {/* Roof Cornice */}
            <rect x="364" y="86" width="172" height="22" rx="11" fill="#ffffff" />

            {/* Lantern Room Pillars & Arched Window */}
            <rect x="385" y="106" width="16" height="68" fill="#ffffff" />
            <rect x="499" y="106" width="16" height="68" fill="#ffffff" />
            <path
              d="M425 180 V148 C425 132 436 122 450 122 C464 122 475 132 475 148 V180 Z"
              fill="#ffffff"
            />

            {/* Gallery Deck & Balustrade */}
            <path
              d="M346 196 C346 174 392 162 450 162 C508 162 554 174 554 196 V280 H530 V210 C530 196 494 188 450 188 C406 188 370 196 370 210 V280 H346 Z"
              fill="#ffffff"
            />
            <rect x="386" y="196" width="16" height="52" rx="4" fill="#ffffff" />
            <rect x="424" y="190" width="16" height="58" rx="4" fill="#ffffff" />
            <rect x="460" y="190" width="16" height="58" rx="4" fill="#ffffff" />
            <rect x="498" y="196" width="16" height="52" rx="4" fill="#ffffff" />

            {/* Tower Body Base */}
            <path d="M366 244 H534 V280 H366 Z" fill="#ffffff" />
            <rect x="352" y="238" width="196" height="18" rx="9" fill="#ffffff" />
          </svg>
        </div>
      </div>

      {/* Oceanic Horizon Search Strip */}
      <div className="relative z-20 border-t border-white/10 bg-gradient-to-b from-[#0b4875] via-[#092948] to-[#0f131a] px-4 py-4 sm:px-8">
        <div className="mx-auto max-w-[780px]">
          <form
            onSubmit={(e) => e.preventDefault()}
            className="search-glow flex items-center rounded-2xl border border-white/10 bg-[#15171c] px-4 py-2.5 transition-shadow"
            role="search"
          >
            <Search className="mr-3.5 h-5 w-5 shrink-0 text-slate-400" aria-hidden="true" />
            <input
              ref={searchInputRef}
              type="search"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Busca lugares, eventos, organizaciones o servicios"
              aria-label="Busca lugares, eventos, organizaciones o servicios"
              className="w-full bg-transparent text-[15px] text-white placeholder-slate-400 focus:outline-none"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => onSearchChange('')}
                className="mr-2 rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-white/10 hover:text-white"
                aria-label="Limpiar búsqueda"
              >
                <X className="h-4 w-4" />
              </button>
            )}
            <button
              type="button"
              onClick={() => setFiltersOpen((prev) => !prev)}
              aria-expanded={filtersOpen}
              aria-label="Mostrar filtros avanzados"
              className={`relative flex items-center gap-1.5 rounded-xl px-2.5 py-2 transition-colors focus-visible:outline-2 focus-visible:outline-sky-400 ${
                filtersOpen || activeFilterCount > 0
                  ? 'bg-sky-500/20 text-sky-300'
                  : 'text-slate-300 hover:bg-white/10 hover:text-white'
              }`}
            >
              <SlidersHorizontal className="h-5 w-5" />
              {activeFilterCount > 0 && (
                <span className="tabular-nums text-xs font-semibold">{activeFilterCount}</span>
              )}
            </button>
          </form>

          {filtersOpen && (
            <div className="mt-3 rounded-xl border border-white/10 bg-[#14171d]/95 p-4 text-sm text-slate-200 shadow-xl backdrop-blur">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="mr-1 text-xs font-medium text-slate-400">Zona:</span>
                  <button
                    type="button"
                    onClick={() => onZoneChange('todas')}
                    className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                      selectedZone === 'todas'
                        ? 'bg-white text-slate-900'
                        : 'bg-white/5 text-slate-300 hover:bg-white/10'
                    }`}
                  >
                    Todas
                  </button>
                  {ZONES.map((zone) => (
                    <button
                      key={zone}
                      type="button"
                      onClick={() => onZoneChange(zone)}
                      className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                        selectedZone === zone
                          ? 'bg-white text-slate-900'
                          : 'bg-white/5 text-slate-300 hover:bg-white/10'
                      }`}
                    >
                      {zone}
                    </button>
                  ))}
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={() => onOnlyOpenChange(!onlyOpen)}
                    className={`flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                      onlyOpen
                        ? 'border-sky-400/60 bg-sky-500/20 text-sky-200'
                        : 'border-white/10 bg-white/5 text-slate-300 hover:bg-white/10'
                    }`}
                  >
                    {onlyOpen && <Check className="h-3.5 w-3.5" />}
                    <span>Abierto ahora</span>
                  </button>

                  <label className="flex items-center gap-2 text-xs text-slate-400">
                    <span>Orden:</span>
                    <select
                      value={sortBy}
                      onChange={(e) =>
                        onSortByChange(
                          e.target.value as 'aprobacion' | 'relevancia' | 'recientes'
                        )
                      }
                      className="rounded-lg border border-white/10 bg-[#1c2028] px-2.5 py-1.5 text-xs font-medium text-white focus:border-sky-400 focus:outline-none"
                    >
                      <option value="aprobacion">Mayor aprobación (ponderada)</option>
                      <option value="relevancia">Destacados y votos</option>
                      <option value="recientes">Más recientes</option>
                    </select>
                  </label>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
};
