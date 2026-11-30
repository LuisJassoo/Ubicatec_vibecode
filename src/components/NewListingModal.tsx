import React, { useEffect, useState } from 'react';
import { X, CheckCircle2 } from 'lucide-react';
import { ZONES, type DirectoryItem, type Organization } from '../data/ubicatecData';
import { useFirebase } from '../context/FirebaseContext';

interface NewListingModalProps {
  isOpen: boolean;
  onClose: () => void;
  defaultOrganization?: Organization | null;
}

const CATEGORY_OPTIONS: Array<{
  value: DirectoryItem['category'];
  label: string;
  visualVariant: DirectoryItem['visualVariant'];
}> = [
  { value: 'calendario', label: 'Calendario', visualVariant: 'event' },
  { value: 'restaurantes', label: 'Restaurantes', visualVariant: 'cafe' },
  { value: 'negocios', label: 'Negocios', visualVariant: 'bookstore' },
  { value: 'servicios', label: 'Servicios', visualVariant: 'workshop' },
  { value: 'comunidades', label: 'Comunidades', visualVariant: 'community' },
  { value: 'proyectos', label: 'Proyectos', visualVariant: 'project' },
];

export const NewListingModal: React.FC<NewListingModalProps> = ({
  isOpen,
  onClose,
  defaultOrganization = null,
}) => {
  const { user, organizations, createListing } = useFirebase();

  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<DirectoryItem['category']>('calendario');
  const [zone, setZone] = useState<DirectoryItem['zone']>('Centro Campus');
  const [address, setAddress] = useState('');
  const [schedule, setSchedule] = useState('18:00 – 20:00');
  const [eventDate, setEventDate] = useState('12 DIC');
  const [summary, setSummary] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [organizationId, setOrganizationId] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [submittedTitle, setSubmittedTitle] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const ownedOrgs = organizations.filter(
    (org) =>
      org.isFromFirestore &&
      ((user && org.ownerUid === user.uid) ||
        (defaultOrganization && org.id === defaultOrganization.id))
  );

  useEffect(() => {
    if (defaultOrganization) {
      setOrganizationId(defaultOrganization.id);
      setZone(defaultOrganization.zone);
    } else {
      setOrganizationId('');
    }
  }, [defaultOrganization, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !address.trim() || summary.trim().length < 5) {
      setErrorMessage('Por favor completa el nombre, la dirección y una descripción de al menos 5 caracteres.');
      return;
    }
    if (contactEmail.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contactEmail.trim())) {
      setErrorMessage('Introduce un correo electrónico válido.');
      return;
    }

    const catInfo = CATEGORY_OPTIONS.find((opt) => opt.value === category)!;
    const selectedOrg = organizations.find((o) => o.id === organizationId);

    setSubmitting(true);
    setErrorMessage('');
    try {
      await createListing({
        title: title.trim(),
        category,
        categoryLabel: catInfo.label,
        zone,
        address: address.trim(),
        schedule: schedule.trim() || '09:00 – 19:00',
        isOpenNow: true,
        isFeatured: true,
        verified: false,
        rating: 5.0,
        reviewCount: 1,
        summary: summary.trim(),
        fullDescription: summary.trim(),
        contactEmail: contactEmail.trim() || user?.email || 'contacto@ubicatec.mx',
        contactPhone: '+52 81 8358 2000',
        mapCoords: (() => {
          const jitter = () => Math.floor(Math.random() * 14) - 7;
          const zoneAnchors: Record<DirectoryItem['zone'], { x: number; y: number }> = {
            'Centro Campus': { x: 50, y: 46 },
            'Zona Norte · Expedition': { x: 48, y: 22 },
            'Zona Sur · Estadio': { x: 68, y: 70 },
            'Corredor Garza Sada': { x: 26, y: 46 },
          };
          const anchor = zoneAnchors[zone];
          return {
            x: Math.max(10, Math.min(90, anchor.x + jitter())),
            y: Math.max(10, Math.min(90, anchor.y + jitter())),
          };
        })(),
        visualVariant: catInfo.visualVariant,
        organizationId: selectedOrg?.id,
        organizationName: selectedOrg?.name,
        ...(category === 'calendario'
          ? {
              eventDate: eventDate.trim().toUpperCase() || 'PRÓXIMAMENTE',
              eventTime: schedule.trim(),
            }
          : {}),
        ...(category === 'comunidades' ? { membersCount: 1 } : {}),
      });
      setSubmittedTitle(title.trim());
    } catch {
      setErrorMessage('No se pudo publicar en este momento. Verifica tu sesión e inténtalo de nuevo.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleResetAndClose = () => {
    setTitle('');
    setAddress('');
    setSummary('');
    setContactEmail('');
    setErrorMessage('');
    setSubmittedTitle('');
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="new-listing-title"
      onClick={handleResetAndClose}
    >
      <div
        className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl bg-white p-6 text-slate-900 shadow-2xl sm:p-8"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 border-b border-slate-100 pb-4">
          <div>
            <h2 id="new-listing-title" className="text-xl font-bold text-slate-900">
              Publicar nuevo elemento en UBICATEC
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Registra un evento para votación comunitaria, negocio, restaurante, servicio o proyecto.
            </p>
          </div>
          <button
            type="button"
            onClick={handleResetAndClose}
            aria-label="Cerrar formulario"
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {submittedTitle ? (
          <div className="py-8 text-center">
            <CheckCircle2 className="mx-auto h-12 w-12 text-[#17467b]" />
            <h3 className="mt-4 text-lg font-bold text-slate-900">
              ¡Publicado en Firestore!
            </h3>
            <p className="mt-2 text-sm text-slate-600">
              <strong>{submittedTitle}</strong> ya aparece en el directorio y puede recibir votos de aprobación.
            </p>
            <button
              type="button"
              onClick={handleResetAndClose}
              className="mt-6 rounded-lg bg-[#17467b] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[#123966]"
            >
              Ver en UBICATEC
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-5 space-y-4">
            {errorMessage && (
              <div
                role="alert"
                className="rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-700"
              >
                {errorMessage}
              </div>
            )}

            <div>
              <label htmlFor="listing-title" className="block text-xs font-semibold text-slate-700">
                Nombre del lugar, evento o proyecto
              </label>
              <input
                id="listing-title"
                type="text"
                maxLength={140}
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Ej. Taller de Prototipado en CIAP"
                className="mt-1.5 w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#17467b] focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="listing-category" className="block text-xs font-semibold text-slate-700">
                  Categoría
                </label>
                <select
                  id="listing-category"
                  value={category}
                  onChange={(e) => setCategory(e.target.value as DirectoryItem['category'])}
                  className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#17467b] focus:outline-none"
                >
                  {CATEGORY_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="listing-zone" className="block text-xs font-semibold text-slate-700">
                  Zona
                </label>
                <select
                  id="listing-zone"
                  value={zone}
                  onChange={(e) => setZone(e.target.value as DirectoryItem['zone'])}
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

            {ownedOrgs.length > 0 && (
              <div>
                <label htmlFor="listing-org" className="block text-xs font-semibold text-slate-700">
                  Publicar como organización aliada (opcional)
                </label>
                <select
                  id="listing-org"
                  value={organizationId}
                  onChange={(e) => setOrganizationId(e.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#17467b] focus:outline-none"
                >
                  <option value="">Publicación personal independiente</option>
                  {ownedOrgs.map((org) => (
                    <option key={org.id} value={org.id}>
                      {org.name}
                    </option>
                  ))}
                </select>
              </div>
            )}

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="listing-address" className="block text-xs font-semibold text-slate-700">
                  Dirección o edificio
                </label>
                <input
                  id="listing-address"
                  type="text"
                  maxLength={180}
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="Ej. Edificio CIAP, Planta Baja · Campus Monterrey"
                  className="mt-1.5 w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#17467b] focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="listing-schedule" className="block text-xs font-semibold text-slate-700">
                  Horario
                </label>
                <input
                  id="listing-schedule"
                  type="text"
                  maxLength={100}
                  value={schedule}
                  onChange={(e) => setSchedule(e.target.value)}
                  placeholder="18:00 – 20:00"
                  className="mt-1.5 w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#17467b] focus:outline-none"
                />
              </div>
            </div>

            {category === 'calendario' && (
              <div>
                <label htmlFor="listing-date" className="block text-xs font-semibold text-slate-700">
                  Fecha del evento
                </label>
                <input
                  id="listing-date"
                  type="text"
                  maxLength={40}
                  value={eventDate}
                  onChange={(e) => setEventDate(e.target.value)}
                  placeholder="12 DIC"
                  className="mt-1.5 w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#17467b] focus:outline-none"
                />
              </div>
            )}

            <div>
              <label htmlFor="listing-email" className="block text-xs font-semibold text-slate-700">
                Correo de contacto (opcional)
              </label>
              <input
                id="listing-email"
                type="email"
                maxLength={200}
                value={contactEmail}
                onChange={(e) => setContactEmail(e.target.value)}
                placeholder="hola@ubicatec.mx"
                className="mt-1.5 w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#17467b] focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="listing-summary" className="block text-xs font-semibold text-slate-700">
                Descripción
              </label>
              <textarea
                id="listing-summary"
                rows={3}
                maxLength={360}
                value={summary}
                onChange={(e) => setSummary(e.target.value)}
                placeholder="Describe qué ofrece este espacio, evento o iniciativa..."
                className="mt-1.5 w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#17467b] focus:outline-none"
              />
            </div>

            <div className="flex items-center justify-end gap-3 border-t border-slate-100 pt-4">
              <button
                type="button"
                onClick={handleResetAndClose}
                className="rounded-lg px-4 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-100"
              >
                Cancelar
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="rounded-lg bg-[#17467b] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#123966] disabled:opacity-60"
              >
                {submitting ? 'Publicando...' : 'Publicar ficha'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
