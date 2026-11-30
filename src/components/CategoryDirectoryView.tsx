import React from 'react';
import {
  ArrowLeft,
  Bookmark,
  CheckCircle2,
  Eye,
  Clock,
  ThumbsUp,
  ThumbsDown,
  Building2,
  Sparkles,
} from 'lucide-react';
import type { DirectoryItem, Organization } from '../data/ubicatecData';
import { CustomCardVisual } from './CustomCardVisual';
import { useFirebase } from '../context/FirebaseContext';

interface CategoryDirectoryViewProps {
  title: string;
  subtitle: string;
  items: DirectoryItem[];
  onBackHome: () => void;
  onSelectItem: (item: DirectoryItem) => void;
  onSelectOrganization: (org: Organization) => void;
  isAdminMode: boolean;
  onToggleFeatured: (item: DirectoryItem) => void;
  onResetFilters?: () => void;
}

export const CategoryDirectoryView: React.FC<CategoryDirectoryViewProps> = ({
  title,
  subtitle,
  items,
  onBackHome,
  onSelectItem,
  onSelectOrganization,
  isAdminMode,
  onToggleFeatured,
  onResetFilters,
}) => {
  const { savedIds, toggleSave, userVotes, castVote, organizations } = useFirebase();

  return (
    <section
      aria-labelledby="category-directory-heading"
      className="bg-[#121418] px-4 pt-6 pb-14 sm:px-8 lg:px-10"
    >
      <div className="mx-auto max-w-[1440px]">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-4">
          <div>
            <button
              type="button"
              onClick={onBackHome}
              className="mb-2 inline-flex min-h-[40px] items-center gap-1.5 text-xs font-semibold text-sky-300 transition-colors hover:text-white"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              <span>Volver a inicio</span>
            </button>
            <div className="flex items-baseline gap-3">
              <h2
                id="category-directory-heading"
                className="text-2xl font-bold tracking-tight text-white"
              >
                {title}
              </h2>
              <span className="tabular-nums text-xs font-medium text-slate-400">
                {items.length} {items.length === 1 ? 'resultado' : 'resultados'}
              </span>
            </div>
            <p className="mt-1 text-sm text-slate-400">{subtitle}</p>
          </div>
        </div>

        {items.length === 0 ? (
          <div className="rounded-2xl border border-white/10 bg-[#181b21] px-6 py-14 text-center">
            <p className="text-base font-semibold text-white">
              No hay elementos que coincidan con tu búsqueda actual.
            </p>
            <p className="mt-1.5 text-sm text-slate-400">
              Prueba ajustando el texto, la zona o vuelve a la vista principal.
            </p>
            <div className="mt-5 flex flex-wrap justify-center gap-3">
              {onResetFilters && (
                <button
                  type="button"
                  onClick={onResetFilters}
                  className="min-h-[44px] rounded-xl bg-white px-5 py-2.5 text-sm font-semibold text-slate-900 hover:bg-slate-200"
                >
                  Restablecer filtros
                </button>
              )}
              <button
                type="button"
                onClick={onBackHome}
                className="min-h-[44px] rounded-xl border border-white/15 px-5 py-2.5 text-sm font-semibold text-white hover:bg-white/10"
              >
                Volver a inicio
              </button>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
            {items.map((item) => {
              const isSaved = savedIds.includes(item.id);
              const myVote = userVotes[item.id];
              const linkedOrg = item.organizationId
                ? organizations.find((o) => o.id === item.organizationId)
                : undefined;

              return (
                <article
                  key={item.id}
                  className="group flex flex-col overflow-hidden rounded-2xl bg-white text-slate-900 shadow-lg transition-transform duration-200 hover:-translate-y-0.5"
                >
                  <div className="relative overflow-hidden">
                    <CustomCardVisual variant={item.visualVariant} title={item.title} />
                    <button
                      type="button"
                      onClick={() => toggleSave(item.id)}
                      aria-label={
                        isSaved
                          ? `Quitar ${item.title} de guardados`
                          : `Guardar ${item.title}`
                      }
                      className={`absolute right-3 top-3 flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl transition-colors ${
                        isSaved
                          ? 'bg-[#123c6c] text-white shadow-md'
                          : 'bg-slate-950/65 text-white hover:bg-slate-950/85'
                      }`}
                    >
                      <Bookmark className={`h-4 w-4 ${isSaved ? 'fill-current' : ''}`} />
                    </button>
                  </div>

                  <div className="relative flex flex-1 flex-col justify-between p-5">
                    {item.isOpenNow && (
                      <span
                        className="absolute right-5 top-5 h-2.5 w-2.5 rounded-full bg-emerald-500 ring-2 ring-emerald-500/20"
                        title="Abierto ahora"
                        aria-label="Abierto ahora"
                      />
                    )}

                    <div>
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-1 pr-5 text-xs font-medium text-slate-500">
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

                      <h3 className="mt-2 text-lg font-bold leading-snug text-slate-900">
                        {item.title}
                      </h3>

                      {linkedOrg && (
                        <button
                          type="button"
                          onClick={() => onSelectOrganization(linkedOrg)}
                          className="mt-1 inline-flex items-center gap-1 text-xs font-medium text-[#17467b] hover:underline"
                        >
                          <Building2 className="h-3 w-3" aria-hidden="true" />
                          <span>{linkedOrg.name}</span>
                        </button>
                      )}
                    </div>

                    <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3.5">
                      <div className="flex items-center gap-2 text-xs text-slate-600">
                        <button
                          type="button"
                          onClick={() => castVote(item, 1)}
                          aria-label={`Manita arriba para ${item.title}`}
                          aria-pressed={myVote === 1}
                          className={`inline-flex min-h-[38px] items-center gap-1 rounded-lg px-2.5 py-1 font-semibold tabular-nums transition-colors ${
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
                          className={`inline-flex min-h-[38px] items-center gap-1 rounded-lg px-2.5 py-1 font-semibold tabular-nums transition-colors ${
                            myVote === -1
                              ? 'bg-red-600 text-white'
                              : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                          }`}
                        >
                          <ThumbsDown className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>{item.downvotesCount}</span>
                        </button>

                        <span className="font-bold text-slate-900 tabular-nums">
                          {item.approvalRate}%
                        </span>

                        {item.verified && (
                          <CheckCircle2
                            className="h-3.5 w-3.5 text-[#17467b]"
                            aria-label="Verificado"
                          />
                        )}
                      </div>

                      <div className="flex items-center gap-2">
                        {isAdminMode && item.isFromFirestore && (
                          <button
                            type="button"
                            onClick={() => onToggleFeatured(item)}
                            className={`inline-flex min-h-[38px] items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-semibold transition-colors ${
                              item.isFeatured
                                ? 'bg-[#17467b] text-white'
                                : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                            }`}
                          >
                            <Sparkles className="h-3 w-3" aria-hidden="true" />
                            <span>{item.isFeatured ? 'Destacado' : 'Destacar'}</span>
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => onSelectItem(item)}
                          aria-label={`Ver detalles de ${item.title}`}
                          title="Ver detalles"
                          className="inline-flex min-h-[40px] min-w-[40px] items-center justify-center rounded-lg bg-slate-900 text-white transition-colors hover:bg-[#17467b]"
                        >
                          <Eye className="h-4 w-4" aria-hidden="true" />
                        </button>
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
};
