import React, { useState } from 'react';
import {
  Building2,
  Plus,
  Users,
  CheckCircle2,
  ArrowUpRight,
  Mail,
  Check,
  X,
} from 'lucide-react';
import {
  ORGANIZATION_ROLE_LABELS,
  ORGANIZATION_TYPE_LABELS,
  type Organization,
  type OrganizationType,
} from '../data/ubicatecData';
import { useFirebase } from '../context/FirebaseContext';

interface OrganizationsSectionProps {
  onSelectOrganization: (org: Organization) => void;
  onOpenCreateOrg: () => void;
  onBackHome?: () => void;
}

const ORG_FILTERS: Array<{ id: OrganizationType | 'todas'; label: string }> = [
  { id: 'todas', label: 'Todas' },
  { id: 'grupo_estudiantil', label: 'Grupos estudiantiles' },
  { id: 'restaurante', label: 'Restaurantes' },
  { id: 'negocio', label: 'Negocios' },
  { id: 'congreso', label: 'Congresos' },
];

export const OrganizationsSection: React.FC<OrganizationsSectionProps> = ({
  onSelectOrganization,
  onOpenCreateOrg,
  onBackHome,
}) => {
  const {
    organizations,
    pendingInvites,
    acceptOrgInvite,
    declineOrgInvite,
    user,
    openAuthModal,
  } = useFirebase();

  const [selectedType, setSelectedType] = useState<OrganizationType | 'todas'>('todas');

  const filteredOrgs =
    selectedType === 'todas'
      ? organizations
      : organizations.filter((org) => org.type === selectedType);

  const handleCreateClick = () => {
    if (!user) {
      openAuthModal('Inicia sesión con Google para crear el perfil de tu organización como dueño.');
      return;
    }
    onOpenCreateOrg();
  };

  return (
    <section
      id="organizaciones"
      aria-labelledby="organizations-heading"
      className="bg-[#101318] px-4 pt-6 pb-14 sm:px-8 lg:px-10"
    >
      <div className="mx-auto max-w-[1440px]">
        {/* Header & Primary Action */}
        <div className="mb-8 flex flex-col justify-between gap-4 border-b border-white/10 pb-5 sm:flex-row sm:items-end">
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
            <p className="text-xs font-semibold text-sky-400">Ecosistema de aliados</p>
            <h2
              id="organizations-heading"
              className="mt-1 text-2xl font-bold tracking-tight text-white sm:text-3xl"
            >
              Organizaciones aliadas y roles internos
            </h2>
            <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-slate-400">
              Grupos estudiantiles, restaurantes, negocios y congresos con perfiles verificables y gestión por roles de dueño, administrador y miembro.
            </p>
          </div>

          <button
            type="button"
            onClick={handleCreateClick}
            className="inline-flex shrink-0 items-center gap-2 rounded-lg bg-white px-4 py-2.5 text-sm font-semibold text-slate-900 transition-colors hover:bg-slate-200 whitespace-nowrap"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>Crear organización</span>
          </button>
        </div>

        {/* Pending Invitations Banner for Signed-In User */}
        {pendingInvites.length > 0 && (
          <div className="mb-8 rounded-xl border border-sky-400/30 bg-[#132238] p-5">
            <div className="flex items-center gap-2 text-sm font-bold text-white">
              <Mail className="h-4 w-4 text-sky-300" aria-hidden="true" />
              <span>Invitaciones pendientes a organizaciones ({pendingInvites.length})</span>
            </div>
            <div className="mt-3 grid grid-cols-1 gap-3 md:grid-cols-2">
              {pendingInvites.map((invite) => (
                <div
                  key={invite.id}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-white/10 bg-[#0f1724] px-4 py-3"
                >
                  <div>
                    <p className="text-sm font-bold text-white">{invite.orgName}</p>
                    <p className="text-xs text-slate-300">
                      Rol asignado: <span className="font-semibold text-sky-300">{ORGANIZATION_ROLE_LABELS[invite.role]}</span>
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => acceptOrgInvite(invite)}
                      className="inline-flex items-center gap-1 rounded-lg bg-white px-3 py-1.5 text-xs font-semibold text-slate-900 hover:bg-slate-200"
                    >
                      <Check className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Aceptar</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => declineOrgInvite(invite)}
                      className="inline-flex items-center gap-1 rounded-lg border border-white/15 px-3 py-1.5 text-xs font-semibold text-slate-300 hover:bg-white/10"
                    >
                      <X className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Rechazar</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Filter Segmented Bar */}
        <div className="mb-6 flex flex-wrap items-center gap-2">
          {ORG_FILTERS.map((tab) => {
            const isActive = selectedType === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setSelectedType(tab.id)}
                className={`rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap ${
                  isActive
                    ? 'bg-white text-slate-900'
                    : 'border border-white/10 bg-white/5 text-slate-300 hover:bg-white/10 hover:text-white'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Organizations Grid */}
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-4">
          {filteredOrgs.map((org) => (
            <article
              key={org.id}
              className="flex flex-col justify-between rounded-xl border border-white/10 bg-[#161920] p-5 transition-colors hover:border-sky-400/40"
            >
              <div>
                <div className="flex items-center justify-between gap-2 text-xs text-slate-400">
                  <span className="font-semibold text-sky-300">
                    {ORGANIZATION_TYPE_LABELS[org.type]}
                  </span>
                  <span>{org.zone}</span>
                </div>

                <h3 className="mt-2.5 flex items-start gap-2 text-lg font-bold leading-snug text-white">
                  <Building2 className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" aria-hidden="true" />
                  <span>{org.name}</span>
                </h3>

                <p className="mt-2.5 line-clamp-3 text-sm leading-relaxed text-slate-400">
                  {org.description}
                </p>
              </div>

              <div className="mt-5 flex items-center justify-between border-t border-white/10 pt-3.5">
                <div className="flex items-center gap-3 text-xs text-slate-300">
                  <span className="inline-flex items-center gap-1 tabular-nums">
                    <Users className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
                    <span>{org.membersCount} miembros</span>
                  </span>
                  {org.verified && (
                    <span className="inline-flex items-center gap-1 text-sky-300">
                      <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Aliada</span>
                    </span>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => onSelectOrganization(org)}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-white transition-colors hover:text-sky-300 whitespace-nowrap"
                >
                  <span>Perfil</span>
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
};
