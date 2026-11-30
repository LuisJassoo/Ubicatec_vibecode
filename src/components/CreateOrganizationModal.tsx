import React, { useState } from 'react';
import { X, Building2 } from 'lucide-react';
import {
  ORGANIZATION_TYPE_LABELS,
  ZONES,
  type Organization,
  type OrganizationType,
} from '../data/ubicatecData';
import { useFirebase } from '../context/FirebaseContext';

interface CreateOrganizationModalProps {
  isOpen: boolean;
  onClose: () => void;
  onCreated: (orgId: string) => void;
}

const ORG_TYPES: OrganizationType[] = [
  'grupo_estudiantil',
  'restaurante',
  'negocio',
  'congreso',
];

export const CreateOrganizationModal: React.FC<CreateOrganizationModalProps> = ({
  isOpen,
  onClose,
  onCreated,
}) => {
  const { createOrganization } = useFirebase();
  const [name, setName] = useState('');
  const [type, setType] = useState<OrganizationType>('grupo_estudiantil');
  const [zone, setZone] = useState<Organization['zone']>('Centro Campus');
  const [description, setDescription] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (name.trim().length < 2) {
      setError('El nombre de la organización debe tener al menos 2 caracteres.');
      return;
    }
    if (description.trim().length < 10) {
      setError('Añade una descripción de al menos 10 caracteres.');
      return;
    }

    setSubmitting(true);
    setError('');
    try {
      const orgId = await createOrganization({
        name: name.trim(),
        type,
        zone,
        description: description.trim(),
      });
      setName('');
      setDescription('');
      onClose();
      if (orgId) onCreated(orgId);
    } catch {
      setError('No se pudo crear la organización. Verifica tu sesión e inténtalo de nuevo.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="create-org-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg rounded-2xl bg-white p-6 text-slate-900 shadow-2xl sm:p-8"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 border-b border-slate-100 pb-4">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#17467b] text-white">
              <Building2 className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <h2 id="create-org-title" className="text-lg font-bold text-slate-900">
                Crear organización aliada
              </h2>
              <p className="text-xs text-slate-500">
                Serás asignado automáticamente como Dueño con control total de roles.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar formulario de organización"
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          {error && (
            <div
              role="alert"
              className="rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-700"
            >
              {error}
            </div>
          )}

          <div>
            <label htmlFor="org-name" className="block text-xs font-semibold text-slate-700">
              Nombre de la organización
            </label>
            <input
              id="org-name"
              type="text"
              maxLength={120}
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Ej. Capítulo Estudiantil de Energía"
              className="mt-1.5 w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#17467b] focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="org-type" className="block text-xs font-semibold text-slate-700">
                Tipo de organización
              </label>
              <select
                id="org-type"
                value={type}
                onChange={(e) => setType(e.target.value as OrganizationType)}
                className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#17467b] focus:outline-none"
              >
                {ORG_TYPES.map((t) => (
                  <option key={t} value={t}>
                    {ORGANIZATION_TYPE_LABELS[t]}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="org-zone" className="block text-xs font-semibold text-slate-700">
                Zona principal
              </label>
              <select
                id="org-zone"
                value={zone}
                onChange={(e) => setZone(e.target.value as Organization['zone'])}
                className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#17467b] focus:outline-none"
              >
                {ZONES.map((z) => (
                  <option key={z} value={z}>
                    {z}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label htmlFor="org-description" className="block text-xs font-semibold text-slate-700">
              Descripción y propósito
            </label>
            <textarea
              id="org-description"
              rows={3}
              maxLength={800}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe las actividades, servicios o eventos que impulsa esta organización..."
              className="mt-1.5 w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#17467b] focus:outline-none"
            />
          </div>

          <div className="flex items-center justify-end gap-3 border-t border-slate-100 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg px-4 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-100"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="rounded-lg bg-[#17467b] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#123966] disabled:opacity-60"
            >
              {submitting ? 'Creando...' : 'Crear como Dueño'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
