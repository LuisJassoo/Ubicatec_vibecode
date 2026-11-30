import React, { useEffect, useState } from 'react';
import {
  X,
  Building2,
  Users,
  Calendar,
  ShieldCheck,
  UserPlus,
  Trash2,
  ThumbsUp,
  ThumbsDown,
  Plus,
  CheckCircle2,
  Pencil,
} from 'lucide-react';
import { collection, onSnapshot } from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../firebase';
import {
  ORGANIZATION_ROLE_LABELS,
  ORGANIZATION_TYPE_LABELS,
  ZONES,
  type DirectoryItem,
  type Organization,
  type OrganizationMember,
  type OrganizationRole,
  type OrganizationType,
} from '../data/ubicatecData';
import { useFirebase } from '../context/FirebaseContext';

interface OrganizationProfileModalProps {
  organization: Organization | null;
  onClose: () => void;
  onSelectListing: (item: DirectoryItem) => void;
  onPublishForOrg: (org: Organization) => void;
}

export const OrganizationProfileModal: React.FC<OrganizationProfileModalProps> = ({
  organization,
  onClose,
  onSelectListing,
  onPublishForOrg,
}) => {
  const {
    user,
    openAuthModal,
    items,
    userVotes,
    castVote,
    joinOrganizationAsMember,
    inviteOrgMember,
    updateOrgMemberRole,
    removeOrgMember,
    updateOrganization,
  } = useFirebase();

  const [activeTab, setActiveTab] = useState<'publicaciones' | 'equipo'>('publicaciones');
  const [members, setMembers] = useState<OrganizationMember[]>([]);
  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteRole, setInviteRole] = useState<Exclude<OrganizationRole, 'dueno'>>('miembro');
  const [inviteFeedback, setInviteFeedback] = useState('');
  const [editingProfile, setEditingProfile] = useState(false);
  const [editName, setEditName] = useState('');
  const [editType, setEditType] = useState<OrganizationType>('grupo_estudiantil');
  const [editZone, setEditZone] = useState<Organization['zone']>('Centro Campus');
  const [editDesc, setEditDesc] = useState('');

  useEffect(() => {
    if (!organization) return;
    setEditName(organization.name);
    setEditType(organization.type);
    setEditZone(organization.zone);
    setEditDesc(organization.description);
    setEditingProfile(false);
    setInviteFeedback('');

    if (!organization.isFromFirestore) {
      setMembers([
        {
          uid: organization.ownerUid,
          displayName: 'Coordinación General',
          role: 'dueno',
        },
        {
          uid: `${organization.id}-admin`,
          displayName: 'Subdirección de Eventos',
          role: 'administrador',
        },
        {
          uid: `${organization.id}-member`,
          displayName: 'Equipo Colaborador',
          role: 'miembro',
        },
      ]);
      return;
    }

    const membersPath = `organizations/${organization.id}/members`;
    const unsub = onSnapshot(
      collection(db, 'organizations', organization.id, 'members'),
      (snapshot) => {
        const list: OrganizationMember[] = snapshot.docs.map((docSnap) => {
          const d = docSnap.data();
          return {
            uid: String(d.uid ?? docSnap.id),
            displayName: String(d.displayName ?? 'Integrante'),
            photoURL: d.photoURL ? String(d.photoURL) : undefined,
            role: d.role as OrganizationRole,
          };
        });
        setMembers(list);
      },
      (error) => {
        handleFirestoreError(error, OperationType.LIST, membersPath);
      }
    );

    return () => unsub();
  }, [organization]);

  if (!organization) return null;

  const orgListings = items.filter((item) => item.organizationId === organization.id);
  const currentUserMember = user ? members.find((m) => m.uid === user.uid) : undefined;
  const isOwner = currentUserMember?.role === 'dueno';
  const isManager =
    currentUserMember?.role === 'dueno' || currentUserMember?.role === 'administrador';

  const handleInviteSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = inviteEmail.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleaned)) {
      setInviteFeedback('Introduce un correo electrónico de Google válido.');
      return;
    }
    await inviteOrgMember(organization, cleaned, inviteRole);
    setInviteEmail('');
    setInviteFeedback(
      `Invitación enviada a ${cleaned} como ${ORGANIZATION_ROLE_LABELS[inviteRole]}.`
    );
  };

  const handleSaveOrgEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editName.trim() || editDesc.trim().length < 10) return;
    await updateOrganization(organization.id, {
      name: editName.trim(),
      type: editType,
      zone: editZone,
      description: editDesc.trim(),
    });
    setEditingProfile(false);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="org-profile-title"
      onClick={onClose}
    >
      <div
        className="max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-2xl bg-white text-slate-900 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="bg-gradient-to-r from-[#133b69] to-[#1b4d89] p-6 text-white sm:p-8">
          <div className="flex items-start justify-between gap-4">
            <div>
              <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-sky-200">
                <span className="font-semibold text-white">
                  {ORGANIZATION_TYPE_LABELS[organization.type]}
                </span>
                <span aria-hidden="true">·</span>
                <span>{organization.zone}</span>
                <span aria-hidden="true">·</span>
                <span className="tabular-nums">{organization.membersCount} integrantes</span>
                {organization.verified && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="inline-flex items-center gap-1 text-white">
                      <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Organización aliada</span>
                    </span>
                  </>
                )}
              </div>

              <h2 id="org-profile-title" className="mt-2 flex items-center gap-2.5 text-2xl font-bold">
                <Building2 className="h-6 w-6 shrink-0 text-sky-200" aria-hidden="true" />
                <span>{organization.name}</span>
              </h2>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="Cerrar perfil de organización"
              className="rounded-lg bg-white/10 p-2 text-white transition-colors hover:bg-white/20"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-slate-100">
            {organization.description}
          </p>

          <div className="mt-5 flex flex-wrap items-center gap-3">
            {currentUserMember ? (
              <span className="inline-flex items-center gap-1.5 rounded-lg bg-white/15 px-3 py-1.5 text-xs font-semibold text-white">
                <ShieldCheck className="h-3.5 w-3.5 text-sky-300" aria-hidden="true" />
                <span>Tu rol: {ORGANIZATION_ROLE_LABELS[currentUserMember.role]}</span>
              </span>
            ) : organization.isFromFirestore ? (
              <button
                type="button"
                onClick={() => joinOrganizationAsMember(organization)}
                className="inline-flex items-center gap-1.5 rounded-lg bg-white px-4 py-2 text-xs font-semibold text-slate-900 hover:bg-slate-200"
              >
                <UserPlus className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Unirme como miembro</span>
              </button>
            ) : (
              <span className="text-xs text-sky-200">
                Perfil de ejemplo · Crea tu propia organización para probar la gestión completa de roles
              </span>
            )}

            {isManager && organization.isFromFirestore && (
              <>
                <button
                  type="button"
                  onClick={() => onPublishForOrg(organization)}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-white px-3.5 py-2 text-xs font-semibold text-slate-900 hover:bg-slate-200"
                >
                  <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Publicar evento o espacio</span>
                </button>
                <button
                  type="button"
                  onClick={() => setEditingProfile((prev) => !prev)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-white/25 px-3.5 py-2 text-xs font-semibold text-white hover:bg-white/10"
                >
                  <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Editar perfil</span>
                </button>
              </>
            )}
          </div>
        </div>

        {/* Inline Org Profile Editor for Dueño / Administrador */}
        {editingProfile && isManager && (
          <form
            onSubmit={handleSaveOrgEdit}
            className="border-b border-slate-200 bg-slate-50 p-6 space-y-3"
          >
            <h3 className="text-sm font-bold text-slate-900">Actualizar perfil de organización</h3>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <input
                type="text"
                value={editName}
                onChange={(e) => setEditName(e.target.value)}
                className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm sm:col-span-1"
                placeholder="Nombre"
              />
              <select
                value={editType}
                onChange={(e) => setEditType(e.target.value as OrganizationType)}
                className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
              >
                {Object.entries(ORGANIZATION_TYPE_LABELS).map(([val, label]) => (
                  <option key={val} value={val}>
                    {label}
                  </option>
                ))}
              </select>
              <select
                value={editZone}
                onChange={(e) => setEditZone(e.target.value as Organization['zone'])}
                className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
              >
                {ZONES.map((z) => (
                  <option key={z} value={z}>
                    {z}
                  </option>
                ))}
              </select>
            </div>
            <textarea
              rows={2}
              value={editDesc}
              onChange={(e) => setEditDesc(e.target.value)}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
            />
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setEditingProfile(false)}
                className="rounded-lg px-3 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-200"
              >
                Cancelar
              </button>
              <button
                type="submit"
                className="rounded-lg bg-[#17467b] px-4 py-1.5 text-xs font-semibold text-white hover:bg-[#123966]"
              >
                Guardar cambios
              </button>
            </div>
          </form>
        )}

        {/* Tabs */}
        <div className="flex items-center gap-2 border-b border-slate-200 px-6 pt-3 sm:px-8">
          <button
            type="button"
            onClick={() => setActiveTab('publicaciones')}
            className={`flex items-center gap-2 border-b-2 px-3 py-2.5 text-sm font-semibold transition-colors ${
              activeTab === 'publicaciones'
                ? 'border-[#17467b] text-[#17467b]'
                : 'border-transparent text-slate-500 hover:text-slate-900'
            }`}
          >
            <Calendar className="h-4 w-4" aria-hidden="true" />
            <span>Eventos y Espacios ({orgListings.length})</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('equipo')}
            className={`flex items-center gap-2 border-b-2 px-3 py-2.5 text-sm font-semibold transition-colors ${
              activeTab === 'equipo'
                ? 'border-[#17467b] text-[#17467b]'
                : 'border-transparent text-slate-500 hover:text-slate-900'
            }`}
          >
            <Users className="h-4 w-4" aria-hidden="true" />
            <span>Equipo y Roles ({members.length})</span>
          </button>
        </div>

        {/* Tab Body */}
        <div className="p-6 sm:p-8">
          {activeTab === 'publicaciones' ? (
            orgListings.length === 0 ? (
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-8 text-center">
                <p className="text-sm font-semibold text-slate-800">
                  Esta organización aún no ha publicado eventos o espacios.
                </p>
                {isManager && organization.isFromFirestore && (
                  <button
                    type="button"
                    onClick={() => onPublishForOrg(organization)}
                    className="mt-4 rounded-lg bg-[#17467b] px-4 py-2 text-xs font-semibold text-white hover:bg-[#123966]"
                  >
                    Publicar primero
                  </button>
                )}
              </div>
            ) : (
              <div className="space-y-3">
                {orgListings.map((item) => {
                  const userVote = userVotes[item.id];
                  return (
                    <div
                      key={item.id}
                      className="flex flex-col justify-between gap-4 rounded-xl border border-slate-200 p-4 sm:flex-row sm:items-center"
                    >
                      <div>
                        <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                          <span className="font-semibold text-[#17467b]">{item.categoryLabel}</span>
                          <span aria-hidden="true">·</span>
                          <span>{item.schedule}</span>
                          <span aria-hidden="true">·</span>
                          <span className="font-semibold text-slate-800 tabular-nums">
                            {item.approvalRate}% aprobación
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            onClose();
                            onSelectListing(item);
                          }}
                          className="mt-1 text-left text-base font-bold text-slate-900 hover:text-[#17467b]"
                        >
                          {item.title}
                        </button>
                        <p className="mt-1 text-xs text-slate-600">{item.summary}</p>
                      </div>

                      <div className="flex shrink-0 items-center gap-2">
                        <button
                          type="button"
                          onClick={() => castVote(item, 1)}
                          aria-pressed={userVote === 1}
                          className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-xs font-semibold tabular-nums transition-colors ${
                            userVote === 1
                              ? 'border-[#17467b] bg-[#17467b] text-white'
                              : 'border-slate-200 text-slate-700 hover:bg-slate-100'
                          }`}
                        >
                          <ThumbsUp className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>{item.upvotesCount}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => castVote(item, -1)}
                          aria-pressed={userVote === -1}
                          className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-xs font-semibold tabular-nums transition-colors ${
                            userVote === -1
                              ? 'border-red-600 bg-red-600 text-white'
                              : 'border-slate-200 text-slate-700 hover:bg-slate-100'
                          }`}
                        >
                          <ThumbsDown className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>{item.downvotesCount}</span>
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )
          ) : (
            <div className="space-y-6">
              {/* Invite Form for Dueño / Administrador */}
              {isManager && organization.isFromFirestore && (
                <form
                  onSubmit={handleInviteSubmit}
                  className="rounded-xl border border-slate-200 bg-slate-50 p-4"
                >
                  <p className="text-xs font-bold text-slate-800">
                    Invitar integrante por correo de Google
                  </p>
                  <div className="mt-2.5 flex flex-col gap-2 sm:flex-row">
                    <input
                      type="email"
                      value={inviteEmail}
                      onChange={(e) => setInviteEmail(e.target.value)}
                      placeholder="correo@ejemplo.com"
                      className="flex-1 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-[#17467b] focus:outline-none"
                    />
                    <select
                      value={inviteRole}
                      onChange={(e) =>
                        setInviteRole(e.target.value as Exclude<OrganizationRole, 'dueno'>)
                      }
                      className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-[#17467b] focus:outline-none"
                    >
                      <option value="miembro">Miembro</option>
                      {isOwner && <option value="administrador">Administrador</option>}
                    </select>
                    <button
                      type="submit"
                      className="rounded-lg bg-[#17467b] px-4 py-2 text-xs font-semibold text-white hover:bg-[#123966] whitespace-nowrap"
                    >
                      Enviar invitación
                    </button>
                  </div>
                  {inviteFeedback && (
                    <p className="mt-2 text-xs font-medium text-[#17467b]">{inviteFeedback}</p>
                  )}
                </form>
              )}

              {!user && (
                <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-xs text-slate-600">
                  <span>Inicia sesión con Google para unirte o gestionar roles internos.</span>
                  <button
                    type="button"
                    onClick={() => openAuthModal()}
                    className="font-semibold text-[#17467b] hover:underline"
                  >
                    Continuar con Google
                  </button>
                </div>
              )}

              {/* Members Table */}
              <div className="divide-y divide-slate-200 rounded-xl border border-slate-200">
                {members.map((member) => {
                  const canManageThisMember =
                    organization.isFromFirestore &&
                    member.role !== 'dueno' &&
                    (isOwner || (isManager && member.role === 'miembro'));

                  return (
                    <div
                      key={member.uid}
                      className="flex flex-wrap items-center justify-between gap-3 px-4 py-3"
                    >
                      <div className="flex items-center gap-3">
                        {member.photoURL ? (
                          <img
                            src={member.photoURL}
                            alt={member.displayName}
                            referrerPolicy="no-referrer"
                            className="h-9 w-9 rounded-full object-cover"
                          />
                        ) : (
                          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-slate-200 text-xs font-bold text-slate-700">
                            {member.displayName.charAt(0).toUpperCase()}
                          </div>
                        )}
                        <div>
                          <p className="text-sm font-semibold text-slate-900">
                            {member.displayName}
                          </p>
                          <p className="text-xs text-slate-500">
                            {ORGANIZATION_ROLE_LABELS[member.role]}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        {isOwner && member.role !== 'dueno' && organization.isFromFirestore && (
                          <select
                            aria-label={`Cambiar rol de ${member.displayName}`}
                            value={member.role}
                            onChange={(e) =>
                              updateOrgMemberRole(
                                organization.id,
                                member.uid,
                                e.target.value as Exclude<OrganizationRole, 'dueno'>
                              )
                            }
                            className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-800"
                          >
                            <option value="administrador">Administrador</option>
                            <option value="miembro">Miembro</option>
                          </select>
                        )}

                        {canManageThisMember && (
                          <button
                            type="button"
                            onClick={() => removeOrgMember(organization, member.uid)}
                            aria-label={`Retirar a ${member.displayName}`}
                            className="rounded-lg p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-600"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
