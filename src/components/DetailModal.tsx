import React, { useState } from 'react';
import {
  X,
  MapPin,
  Clock,
  Phone,
  Mail,
  Bookmark,
  CheckCircle2,
  Copy,
  Check,
  Sparkles,
  Trash2,
  ThumbsUp,
  ThumbsDown,
  Building2,
} from 'lucide-react';
import type { DirectoryItem, Organization } from '../data/ubicatecData';
import { CustomCardVisual } from './CustomCardVisual';
import { useFirebase } from '../context/FirebaseContext';

interface DetailModalProps {
  item: DirectoryItem | null;
  onClose: () => void;
  isSaved: boolean;
  onToggleSave: (id: string) => void;
  onSelectOrganization: (org: Organization) => void;
  isAdminMode: boolean;
  onToggleFeatured: (item: DirectoryItem) => void;
  onToggleVerified: (item: DirectoryItem) => void;
  onDeleteItem: (item: DirectoryItem) => void;
}

export const DetailModal: React.FC<DetailModalProps> = ({
  item,
  onClose,
  isSaved,
  onToggleSave,
  onSelectOrganization,
  isAdminMode,
  onToggleFeatured,
  onToggleVerified,
  onDeleteItem,
}) => {
  const { user, userVotes, castVote, organizations } = useFirebase();
  const [copiedField, setCopiedField] = useState<'address' | 'email' | null>(null);

  if (!item) return null;

  const myVote = userVotes[item.id];
  const totalVotes = item.upvotesCount + item.downvotesCount;
  const linkedOrg = item.organizationId
    ? organizations.find((o) => o.id === item.organizationId)
    : undefined;
  const canDelete =
    item.isFromFirestore && (isAdminMode || (user && item.createdByUid === user.uid));

  const handleCopy = (text: string, field: 'address' | 'email') => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(text).catch(() => {});
    }
    setCopiedField(field);
    setTimeout(() => setCopiedField(null), 1800);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-item-title"
      onClick={onClose}
    >
      <div
        className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white text-slate-900 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Visual */}
        <div className="relative">
          <CustomCardVisual variant={item.visualVariant} title={item.title} />
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar ficha"
            className="absolute right-4 top-4 flex h-10 w-10 items-center justify-center rounded-full bg-slate-950/70 text-white transition-colors hover:bg-slate-950"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-slate-500">
              <span className="font-bold text-[#17467b]">{item.categoryLabel}</span>
              <span aria-hidden="true">·</span>
              <span>{item.zone}</span>
              <span aria-hidden="true">·</span>
              <span className="font-semibold text-slate-900 tabular-nums">
                {item.approvalRate}% aprobación ({totalVotes} votos)
              </span>
            </div>

            {item.verified && (
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#17467b]">
                <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                <span>Ficha verificada</span>
              </span>
            )}
          </div>

          <h2 id="modal-item-title" className="mt-3 text-2xl font-bold tracking-tight text-slate-900">
            {item.title}
          </h2>

          {linkedOrg && (
            <button
              type="button"
              onClick={() => {
                onClose();
                onSelectOrganization(linkedOrg);
              }}
              className="mt-2 inline-flex items-center gap-1.5 text-sm font-semibold text-[#17467b] hover:underline"
            >
              <Building2 className="h-4 w-4" aria-hidden="true" />
              <span>Organizado por {linkedOrg.name}</span>
            </button>
          )}

          <p className="mt-3 text-[15px] leading-relaxed text-slate-600">
            {item.fullDescription}
          </p>

          {/* Reddit-style Voting Bar */}
          <div className="mt-5 flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3">
            <div>
              <p className="text-xs font-bold text-slate-900">Valoración comunitaria</p>
              <p className="text-xs text-slate-500 tabular-nums">
                {item.approvalRate}% de aprobación ponderada sobre {totalVotes} votos
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => castVote(item, 1)}
                aria-pressed={myVote === 1}
                className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-semibold tabular-nums transition-colors ${
                  myVote === 1
                    ? 'border-[#17467b] bg-[#17467b] text-white'
                    : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-100'
                }`}
              >
                <ThumbsUp className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{item.upvotesCount}</span>
              </button>
              <button
                type="button"
                onClick={() => castVote(item, -1)}
                aria-pressed={myVote === -1}
                className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-semibold tabular-nums transition-colors ${
                  myVote === -1
                    ? 'border-red-600 bg-red-600 text-white'
                    : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-100'
                }`}
              >
                <ThumbsDown className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{item.downvotesCount}</span>
              </button>
            </div>
          </div>

          {/* Details List */}
          <div className="mt-5 space-y-3 rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm">
            <div className="flex items-center justify-between gap-4">
              <span className="flex items-center gap-2.5 text-slate-600">
                <MapPin className="h-4 w-4 shrink-0 text-[#17467b]" aria-hidden="true" />
                <span>{item.address}</span>
              </span>
              <button
                type="button"
                onClick={() => handleCopy(item.address, 'address')}
                className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-semibold text-[#17467b] hover:bg-blue-50"
              >
                {copiedField === 'address' ? (
                  <>
                    <Check className="h-3.5 w-3.5" />
                    <span>Copiado</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" />
                    <span>Copiar</span>
                  </>
                )}
              </button>
            </div>

            <div className="flex items-center gap-2.5 text-slate-600">
              <Clock className="h-4 w-4 shrink-0 text-[#17467b]" aria-hidden="true" />
              <span className="tabular-nums">{item.schedule}</span>
              <span aria-hidden="true">·</span>
              <span className="font-semibold text-slate-900">
                {item.isOpenNow ? 'Abierto ahora' : 'Consultar horario'}
              </span>
            </div>

            <div className="flex items-center justify-between gap-4">
              <span className="flex items-center gap-2.5 text-slate-600">
                <Mail className="h-4 w-4 shrink-0 text-[#17467b]" aria-hidden="true" />
                <span>{item.contactEmail}</span>
              </span>
              <button
                type="button"
                onClick={() => handleCopy(item.contactEmail, 'email')}
                className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-semibold text-[#17467b] hover:bg-blue-50"
              >
                {copiedField === 'email' ? (
                  <>
                    <Check className="h-3.5 w-3.5" />
                    <span>Copiado</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" />
                    <span>Copiar</span>
                  </>
                )}
              </button>
            </div>

            <div className="flex items-center gap-2.5 text-slate-600 tabular-nums">
              <Phone className="h-4 w-4 shrink-0 text-[#17467b]" aria-hidden="true" />
              <span>{item.contactPhone}</span>
            </div>
          </div>

          {/* Admin / Creator Controls */}
          {(isAdminMode || canDelete) && item.isFromFirestore && (
            <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-100 px-4 py-3">
              <span className="text-xs font-semibold text-slate-700">
                Gestión de ficha:
              </span>
              <div className="flex flex-wrap items-center gap-2">
                {isAdminMode && (
                  <>
                    <button
                      type="button"
                      onClick={() => onToggleFeatured(item)}
                      className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                        item.isFeatured
                          ? 'bg-[#17467b] text-white'
                          : 'bg-white text-slate-700 hover:bg-slate-200'
                      }`}
                    >
                      <Sparkles className="h-3.5 w-3.5" />
                      <span>{item.isFeatured ? 'Quitar de Destacados' : 'Marcar Destacado'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onToggleVerified(item)}
                      className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                        item.verified
                          ? 'bg-emerald-700 text-white'
                          : 'bg-white text-slate-700 hover:bg-slate-200'
                      }`}
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      <span>{item.verified ? 'Verificado' : 'Verificar'}</span>
                    </button>
                  </>
                )}
                {canDelete && (
                  <button
                    type="button"
                    onClick={() => {
                      onDeleteItem(item);
                      onClose();
                    }}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-red-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-red-700"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    <span>Eliminar</span>
                  </button>
                )}
              </div>
            </div>
          )}

          {/* Footer Actions */}
          <div className="mt-6 flex flex-wrap items-center justify-end gap-3 border-t border-slate-100 pt-5">
            <button
              type="button"
              onClick={() => onToggleSave(item.id)}
              className={`inline-flex items-center gap-2 rounded-lg border px-4 py-2.5 text-sm font-semibold transition-colors ${
                isSaved
                  ? 'border-[#17467b] bg-[#17467b]/10 text-[#17467b]'
                  : 'border-slate-300 bg-white text-slate-800 hover:bg-slate-50'
              }`}
            >
              <Bookmark className={`h-4 w-4 ${isSaved ? 'fill-current' : ''}`} />
              <span>{isSaved ? 'Guardado en Cuenta' : 'Guardar lugar'}</span>
            </button>

            <button
              type="button"
              onClick={onClose}
              className="rounded-lg bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#17467b]"
            >
              Cerrar
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
