import React, { useState } from 'react';
import { X, LogOut, Bookmark, Building2, ShieldCheck } from 'lucide-react';
import { ORGANIZATION_ROLE_LABELS } from '../data/ubicatecData';
import { useFirebase } from '../context/FirebaseContext';

export const AuthModal: React.FC<{
  onOpenCreateOrg: () => void;
  onJumpToSaved: () => void;
}> = ({ onOpenCreateOrg, onJumpToSaved }) => {
  const {
    user,
    authModalOpen,
    authPromptReason,
    closeAuthModal,
    signInWithGoogle,
    signOutUser,
    savedIds,
    isPlatformAdmin,
    organizations,
    userMemberships,
  } = useFirebase();

  const [signingIn, setSigningIn] = useState(false);

  if (!authModalOpen) return null;

  const myOrgRows = (() => {
    if (!user) return [];
    const seen = new Set<string>();
    const rows: Array<{ orgId: string; orgName: string; roleLabel: string }> = [];
    userMemberships.forEach((m) => {
      const org = organizations.find((o) => o.id === m.orgId);
      if (org && !seen.has(org.id)) {
        seen.add(org.id);
        rows.push({
          orgId: org.id,
          orgName: org.name,
          roleLabel: ORGANIZATION_ROLE_LABELS[m.role],
        });
      }
    });
    organizations.forEach((org) => {
      if (org.ownerUid === user.uid && !seen.has(org.id)) {
        seen.add(org.id);
        rows.push({
          orgId: org.id,
          orgName: org.name,
          roleLabel: ORGANIZATION_ROLE_LABELS.dueno,
        });
      }
    });
    return rows;
  })();

  const handleGoogleLogin = async () => {
    setSigningIn(true);
    await signInWithGoogle();
    setSigningIn(false);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="auth-modal-title"
      onClick={closeAuthModal}
    >
      <div
        className="w-full max-w-md rounded-2xl bg-white p-6 text-slate-900 shadow-2xl sm:p-8"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 border-b border-slate-100 pb-4">
          <div className="flex items-center gap-3">
            <img
              src="/assets/aistudio/UBT_Lighthouse_BlueWhite_f3803e36.png"
              alt="Logo UBICATEC"
              referrerPolicy="no-referrer"
              className="h-11 w-11 shrink-0 rounded-xl object-cover"
            />
            <div>
              <span className="font-display text-2xl font-bold tracking-[0.04em] text-[#17467b]">
                - UBICATEC -
              </span>
              <h2 id="auth-modal-title" className="text-lg font-bold leading-tight text-slate-900">
                {user ? 'Tu cuenta de UBICATEC' : 'Inicia sesión con Google'}
              </h2>
            </div>
          </div>
          <button
            type="button"
            onClick={closeAuthModal}
            aria-label="Cerrar ventana de cuenta"
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {user ? (
          <div className="mt-5 space-y-5">
            <div className="space-y-3 rounded-xl border border-slate-200 bg-slate-50 p-3.5">
              {/* Row 1: Foto | Nombre */}
              <div className="flex items-center gap-3">
                {user.photoURL ? (
                  <img
                    src={user.photoURL}
                    alt={user.displayName ?? 'Usuario'}
                    referrerPolicy="no-referrer"
                    className="h-11 w-11 shrink-0 rounded-full object-cover ring-2 ring-[#17467b]/20"
                  />
                ) : (
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#17467b] text-base font-bold text-white">
                    {(user.displayName ?? 'U').charAt(0).toUpperCase()}
                  </div>
                )}
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-bold text-slate-900">
                    {user.displayName ?? 'Miembro UBICATEC'}
                  </p>
                  <p className="truncate text-xs text-slate-500">{user.email}</p>
                  {isPlatformAdmin && (
                    <p className="mt-0.5 inline-flex items-center gap-1 text-xs font-semibold text-[#17467b]">
                      <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Administrador general</span>
                    </p>
                  )}
                </div>
              </div>

              {/* Row 2: Foto | Organización · rol en la organización */}
              <div className="space-y-2 border-t border-slate-200/80 pt-3">
                {myOrgRows.length > 0 ? (
                  myOrgRows.map((entry) => (
                    <div key={entry.orgId} className="flex items-center gap-3">
                      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#17467b]/10 text-sm font-bold text-[#17467b] ring-1 ring-[#17467b]/20">
                        {entry.orgName.charAt(0).toUpperCase()}
                      </span>
                      <div className="flex min-w-0 flex-1 items-center gap-1.5 text-sm">
                        <span className="truncate font-semibold text-slate-900">
                          {entry.orgName}
                        </span>
                        <span aria-hidden="true" className="text-slate-400">
                          ·
                        </span>
                        <span className="shrink-0 font-semibold text-[#17467b]">
                          {entry.roleLabel}
                        </span>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="flex items-center gap-3">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-slate-200 text-slate-600">
                      <Building2 className="h-4 w-4" aria-hidden="true" />
                    </span>
                    <div className="flex min-w-0 flex-1 items-center gap-1.5 text-xs text-slate-600">
                      <span className="font-medium">Sin organización</span>
                      <span aria-hidden="true">·</span>
                      <span>Crea o únete a una organización</span>
                    </div>
                  </div>
                )}
              </div>
            </div>

            <div className="space-y-2">
              <button
                type="button"
                onClick={() => {
                  closeAuthModal();
                  onJumpToSaved();
                }}
                className="flex w-full items-center justify-between rounded-xl border border-slate-200 px-4 py-3 text-sm font-medium text-slate-800 transition-colors hover:bg-slate-50"
              >
                <span className="flex items-center gap-2.5">
                  <Bookmark className="h-4 w-4 text-[#17467b]" aria-hidden="true" />
                  <span>Mis lugares y eventos guardados</span>
                </span>
                <span className="tabular-nums text-xs font-bold text-slate-500">
                  {savedIds.length}
                </span>
              </button>

              <button
                type="button"
                onClick={() => {
                  closeAuthModal();
                  onOpenCreateOrg();
                }}
                className="flex w-full items-center gap-2.5 rounded-xl border border-slate-200 px-4 py-3 text-sm font-medium text-slate-800 transition-colors hover:bg-slate-50"
              >
                <Building2 className="h-4 w-4 text-[#17467b]" aria-hidden="true" />
                <span>Crear perfil de organización aliada</span>
              </button>
            </div>

            <div className="border-t border-slate-100 pt-4">
              <button
                type="button"
                onClick={async () => {
                  await signOutUser();
                  closeAuthModal();
                }}
                className="flex w-full items-center justify-center gap-2 rounded-lg border border-slate-300 px-4 py-2.5 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-100"
              >
                <LogOut className="h-4 w-4" aria-hidden="true" />
                <span>Cerrar sesión</span>
              </button>
            </div>
          </div>
        ) : (
          <div className="mt-5 space-y-5">
            <p className="text-sm leading-relaxed text-slate-600">
              {authPromptReason}
            </p>

            <button
              type="button"
              onClick={handleGoogleLogin}
              disabled={signingIn}
              className="flex w-full items-center justify-center gap-3 rounded-xl border border-slate-300 bg-white px-5 py-3 text-sm font-semibold text-slate-900 shadow-sm transition-colors hover:bg-slate-50 disabled:opacity-60"
            >
              <svg className="h-5 w-5" viewBox="0 0 24 24" aria-hidden="true">
                <path
                  fill="#4285F4"
                  d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
                />
                <path
                  fill="#34A853"
                  d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.37 24 12 24Z"
                />
                <path
                  fill="#FBBC05"
                  d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
                />
                <path
                  fill="#EA4335"
                  d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.37 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
                />
              </svg>
              <span>{signingIn ? 'Conectando...' : 'Continuar con Google'}</span>
            </button>

            <p className="text-center text-xs text-slate-400">
              Tu navegación por el mapa y el catálogo seguirá siendo libre y pública.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};
