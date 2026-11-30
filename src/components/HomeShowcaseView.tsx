import React, { useMemo } from 'react';
import {
  Bookmark,
  CheckCircle2,
  Eye,
  Clock,
  ThumbsUp,
  ThumbsDown,
  Building2,
} from 'lucide-react';
import type { DirectoryItem, Organization } from '../data/ubicatecData';
import type { ActiveViewId } from './CategoryDock';
import { CustomCardVisual } from './CustomCardVisual';
import { useFirebase } from '../context/FirebaseContext';

interface HomeShowcaseViewProps {
  items: DirectoryItem[];
  onSelectItem: (item: DirectoryItem) => void;
  onSelectOrganization: (org: Organization) => void;
  onNavigateView: (view: ActiveViewId) => void;
  isAdminMode: boolean;
  onToggleFeatured: (item: DirectoryItem) => void;
}

export const HomeShowcaseView: React.FC<HomeShowcaseViewProps> = ({
  items,
  onSelectItem,
  onSelectOrganization,
  onNavigateView,
}) => {
  const { savedIds, toggleSave, userVotes, castVote, organizations } = useFirebase();

  const destacadoItems = useMemo(() => {
    const featured = items.filter((item) => item.isFeatured);
    return (featured.length > 0 ? featured : items).slice(0, 6);
  }, [items]);

  const paraTiItems = useMemo(() => {
    const sorted = [...items].sort((a, b) => {
      const aBoost = savedIds.includes(a.id) ? 0.25 : 0;
      const bBoost = savedIds.includes(b.id) ? 0.25 : 0;
      return b.weightedScore + bBoost - (a.weightedScore + aBoost);
    });
    const nonFeaturedFirst = sorted.filter((item) => !item.isFeatured);
    return (nonFeaturedFirst.length >= 3 ? nonFeaturedFirst : sorted).slice(0, 6);
  }, [items, savedIds]);

  const enVivoItems = useMemo(() => {
    const liveOrUpcoming = items.filter(
      (item) => item.isOpenNow || item.category === 'calendario'
    );
    return liveOrUpcoming
      .sort((a, b) => b.weightedScore - a.weightedScore)
      .slice(0, 6);
  }, [items]);

  const renderShowcaseCard = (item: DirectoryItem) => {
    const isSaved = savedIds.includes(item.id);
    const myVote = userVotes[item.id];
    const linkedOrg = item.organizationId
      ? organizations.find((o) => o.id === item.organizationId)
      : undefined;

    return (
      <article
        key={item.id}
        className="group flex w-[76vw] min-w-[248px] max-w-[320px] shrink-0 snap-start flex-col overflow-hidden rounded-2xl bg-white text-slate-900 shadow-lg transition-transform duration-200 hover:-translate-y-0.5 md:w-auto md:max-w-none"
      >
        <div className="relative overflow-hidden">
          <CustomCardVisual variant={item.visualVariant} title={item.title} />
          <button
            type="button"
            onClick={() => toggleSave(item.id)}
            aria-label={
              isSaved ? `Quitar ${item.title} de guardados` : `Guardar ${item.title}`
            }
            className={`absolute right-2.5 top-2.5 flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl transition-colors focus-visible:outline-2 focus-visible:outline-white ${
              isSaved
                ? 'bg-[#123c6c] text-white shadow-md'
                : 'bg-slate-950/65 text-white hover:bg-slate-950/85'
            }`}
          >
            <Bookmark className={`h-4 w-4 ${isSaved ? 'fill-current' : ''}`} />
          </button>
        </div>

        <div className="relative flex flex-1 flex-col justify-between p-4 sm:p-5">
          {item.isOpenNow && (
            <span
              className="absolute right-4 top-4 h-2.5 w-2.5 rounded-full bg-emerald-500 ring-2 ring-emerald-500/20"
              title="Abierto ahora"
              aria-label="Abierto ahora"
            />
          )}

          <div>
            <div className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5 pr-5 text-xs font-medium text-slate-500">
              <span className="font-semibold text-[#17467b]">{item.categoryLabel}</span>
              <span aria-hidden="true">·</span>
              <span>{item.zone}</span>
              {item.eventDate && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="inline-flex items-center gap-1 tabular-nums">
                    <Clock className="h-3 w-3" aria-hidden="true" />
                    {item.eventDate}
                  </span>
                </>
              )}
            </div>

            <h3 className="mt-1.5 line-clamp-2 text-base font-bold leading-snug text-slate-900 sm:text-lg">
              {item.title}
            </h3>

            {linkedOrg && (
              <button
                type="button"
                onClick={() => onSelectOrganization(linkedOrg)}
                className="mt-1 inline-flex items-center gap-1 text-left text-xs font-medium text-[#17467b] hover:underline"
              >
                <Building2 className="h-3 w-3 shrink-0" aria-hidden="true" />
                <span className="truncate">{linkedOrg.name}</span>
              </button>
            )}
          </div>

          <div className="mt-4 flex items-center justify-between gap-2 border-t border-slate-100 pt-3">
            <div className="flex items-center gap-1.5 text-xs text-slate-700">
              <button
                type="button"
                onClick={() => castVote(item, 1)}
                aria-label={`Manita arriba para ${item.title}`}
                aria-pressed={myVote === 1}
                className={`inline-flex min-h-[36px] items-center gap-1 rounded-lg px-2 py-1 font-semibold tabular-nums transition-colors ${
                  myVote === 1
                    ? 'bg-[#17467b] text-white'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                <ThumbsUp className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{item.upvotesCount}</span>
              </button>

              <button
                type="button"
                onClick={() => castVote(item, -1)}
                aria-label={`Manita abajo para ${item.title}`}
                aria-pressed={myVote === -1}
                className={`inline-flex min-h-[36px] items-center gap-1 rounded-lg px-2 py-1 font-semibold tabular-nums transition-colors ${
                  myVote === -1
                    ? 'bg-red-600 text-white'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                <ThumbsDown className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{item.downvotesCount}</span>
              </button>

              <span className="ml-0.5 font-bold text-slate-900 tabular-nums">
                {item.approvalRate}%
              </span>

              {item.verified && (
                <CheckCircle2
                  className="h-3.5 w-3.5 shrink-0 text-[#17467b]"
                  aria-label="Verificado"
                />
              )}
            </div>

            <button
              type="button"
              onClick={() => onSelectItem(item)}
              aria-label={`Ver detalles de ${item.title}`}
              title="Ver detalles"
              className="inline-flex min-h-[38px] min-w-[38px] items-center justify-center rounded-lg bg-slate-900 text-white transition-colors hover:bg-[#17467b]"
            >
              <Eye className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      </article>
    );
  };

  return (
    <div className="bg-[#121418] px-4 pt-6 pb-14 sm:px-8 lg:px-10">
      <div className="mx-auto max-w-[1440px] space-y-10">
        {/* Rail 1: Destacado: */}
        <section aria-labelledby="rail-destacado">
          <div className="mb-4 flex items-baseline justify-between gap-4">
            <h2
              id="rail-destacado"
              className="text-xl font-bold tracking-tight text-white sm:text-2xl"
            >
              Destacado:
            </h2>
            <button
              type="button"
              onClick={() => onNavigateView('mapa')}
              className="min-h-[44px] text-sm font-semibold text-sky-300 transition-colors hover:text-white whitespace-nowrap"
            >
              Ver en mapa →
            </button>
          </div>

          <div className="flex gap-4 overflow-x-auto snap-x snap-mandatory pb-2 md:grid md:grid-cols-3 md:gap-6 md:overflow-visible md:pb-0">
            {destacadoItems.slice(0, 3).map(renderShowcaseCard)}
          </div>
        </section>

        {/* Rail 2: Para ti: */}
        <section aria-labelledby="rail-para-ti">
          <div className="mb-4 flex items-baseline justify-between gap-4">
            <h2
              id="rail-para-ti"
              className="text-xl font-bold tracking-tight text-white sm:text-2xl"
            >
              Para ti:
            </h2>
            <button
              type="button"
              onClick={() => onNavigateView('organizaciones')}
              className="min-h-[44px] text-sm font-semibold text-sky-300 transition-colors hover:text-white whitespace-nowrap"
            >
              Organizaciones →
            </button>
          </div>

          <div className="flex gap-4 overflow-x-auto snap-x snap-mandatory pb-2 md:grid md:grid-cols-3 md:gap-6 md:overflow-visible md:pb-0">
            {paraTiItems.slice(0, 3).map(renderShowcaseCard)}
          </div>
        </section>

        {/* Rail 3: En vivo: */}
        <section aria-labelledby="rail-en-vivo">
          <div className="mb-4 flex items-baseline justify-between gap-4">
            <h2
              id="rail-en-vivo"
              className="text-xl font-bold tracking-tight text-white sm:text-2xl"
            >
              En vivo:
            </h2>
            <button
              type="button"
              onClick={() => onNavigateView('calendario')}
              className="min-h-[44px] text-sm font-semibold text-sky-300 transition-colors hover:text-white whitespace-nowrap"
            >
              Eventos y votación →
            </button>
          </div>

          <div className="flex gap-4 overflow-x-auto snap-x snap-mandatory pb-2 md:grid md:grid-cols-3 md:gap-6 md:overflow-visible md:pb-0">
            {enVivoItems.slice(0, 3).map(renderShowcaseCard)}
          </div>
        </section>
      </div>
    </div>
  );
};
