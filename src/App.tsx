import { Suspense, lazy, useMemo, useRef, useState } from 'react';
import {
  CATEGORY_LABELS,
  type CategoryId,
  type DirectoryItem,
  type Organization,
} from './data/ubicatecData';
import { FirebaseProvider, useFirebase } from './context/FirebaseContext';
import { LighthouseHero } from './components/LighthouseHero';
import { CategoryDock, type ActiveViewId } from './components/CategoryDock';
import { DetailModal } from './components/DetailModal';
import { NewListingModal } from './components/NewListingModal';
import { AuthModal } from './components/AuthModal';
import { CreateOrganizationModal } from './components/CreateOrganizationModal';
import { OrganizationProfileModal } from './components/OrganizationProfileModal';

// Individual lazy-loaded section views so each section loads independently
const HomeShowcaseView = lazy(() =>
  import('./components/HomeShowcaseView').then((m) => ({ default: m.HomeShowcaseView }))
);
const OrganizationsSection = lazy(() =>
  import('./components/OrganizationsSection').then((m) => ({ default: m.OrganizationsSection }))
);
const InteractiveMapSection = lazy(() =>
  import('./components/InteractiveMapSection').then((m) => ({ default: m.InteractiveMapSection }))
);
const EventsVotingView = lazy(() =>
  import('./components/EventsVotingView').then((m) => ({ default: m.EventsVotingView }))
);
const CategoryDirectoryView = lazy(() =>
  import('./components/CategoryDirectoryView').then((m) => ({ default: m.CategoryDirectoryView }))
);

function SectionLoadingSkeleton() {
  return (
    <div className="bg-[#121418] px-4 py-8 sm:px-8 lg:px-10" aria-busy="true" aria-label="Cargando sección">
      <div className="mx-auto max-w-[1440px]">
        <div className="mb-6 h-7 w-44 animate-pulse rounded-lg bg-white/10" />
        <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
          <div className="h-72 animate-pulse rounded-2xl bg-white/5" />
          <div className="hidden h-72 animate-pulse rounded-2xl bg-white/5 md:block" />
          <div className="hidden h-72 animate-pulse rounded-2xl bg-white/5 md:block" />
        </div>
      </div>
    </div>
  );
}

function UbicatecAppContent() {
  const {
    user,
    isPlatformAdmin,
    openAuthModal,
    items,
    organizations,
    savedIds,
    toggleFeatured,
    toggleVerified,
    deleteListing,
    toggleSave,
  } = useFirebase();

  const searchInputRef = useRef<HTMLInputElement | null>(null);

  const [activeView, setActiveView] = useState<ActiveViewId>('destacado');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedZone, setSelectedZone] = useState<DirectoryItem['zone'] | 'todas'>('todas');
  const [onlyOpen, setOnlyOpen] = useState(false);
  const [sortBy, setSortBy] = useState<'aprobacion' | 'relevancia' | 'recientes'>('aprobacion');

  const [selectedItem, setSelectedItem] = useState<DirectoryItem | null>(null);
  const [selectedOrgId, setSelectedOrgId] = useState<string | null>(null);
  const [isNewModalOpen, setIsNewModalOpen] = useState(false);
  const [newModalDefaultOrg, setNewModalDefaultOrg] = useState<Organization | null>(null);
  const [isCreateOrgOpen, setIsCreateOrgOpen] = useState(false);

  const selectedOrganization = useMemo(
    () => (selectedOrgId ? organizations.find((o) => o.id === selectedOrgId) ?? null : null),
    [organizations, selectedOrgId]
  );

  const activeSelectedItem = useMemo(
    () => (selectedItem ? items.find((i) => i.id === selectedItem.id) ?? selectedItem : null),
    [items, selectedItem]
  );

  const countsByCategory = useMemo(() => {
    const counts: Record<string, number> = {
      destacado: items.filter((i) => i.isFeatured).length,
      mapa: items.length,
      calendario: 0,
      comunidades: 0,
      proyectos: 0,
      restaurantes: 0,
      negocios: 0,
      servicios: 0,
    };
    items.forEach((item) => {
      counts[item.category] = (counts[item.category] ?? 0) + 1;
    });
    return counts;
  }, [items]);

  const filteredItems = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    const matches = items.filter((item) => {
      if (activeView === 'guardados' && !savedIds.includes(item.id)) {
        return false;
      }
      if (
        !query &&
        activeView !== 'destacado' &&
        activeView !== 'mapa' &&
        activeView !== 'organizaciones' &&
        activeView !== 'guardados' &&
        item.category !== activeView
      ) {
        return false;
      }
      if (selectedZone !== 'todas' && item.zone !== selectedZone) {
        return false;
      }
      if (onlyOpen && !item.isOpenNow) {
        return false;
      }
      if (query) {
        const haystack = `${item.title} ${item.categoryLabel} ${item.zone} ${item.summary} ${item.address} ${item.organizationName ?? ''}`.toLowerCase();
        if (!haystack.includes(query)) {
          return false;
        }
      }
      return true;
    });

    return [...matches].sort((a, b) => {
      if (sortBy === 'aprobacion') {
        if (b.weightedScore !== a.weightedScore) {
          return b.weightedScore - a.weightedScore;
        }
        return b.approvalRate - a.approvalRate;
      }
      if (sortBy === 'recientes') {
        return b.id.localeCompare(a.id);
      }
      if (a.isFeatured !== b.isFeatured) {
        return a.isFeatured ? -1 : 1;
      }
      return b.upvotesCount - a.upvotesCount;
    });
  }, [items, activeView, searchQuery, selectedZone, onlyOpen, sortBy, savedIds]);

  const events = useMemo(
    () => filteredItems.filter((item) => item.category === 'calendario'),
    [filteredItems]
  );

  const handleSelectView = (view: ActiveViewId) => {
    setActiveView(view);
    if (view !== 'destacado') {
      document.getElementById('seccion-principal')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleOpenNewModal = (org?: Organization | null) => {
    if (!user) {
      openAuthModal('Inicia sesión con Google para publicar un nuevo espacio, servicio o evento.');
      return;
    }
    setNewModalDefaultOrg(org ?? null);
    setIsNewModalOpen(true);
  };

  const handleResetFilters = () => {
    setActiveView('destacado');
    setSearchQuery('');
    setSelectedZone('todas');
    setOnlyOpen(false);
    setSortBy('aprobacion');
  };

  const isSearching = Boolean(searchQuery.trim());

  const renderActiveSection = () => {
    // Active search overrides to show focused search results cleanly
    if (isSearching) {
      return (
        <CategoryDirectoryView
          title={`Resultados para "${searchQuery.trim()}"`}
          subtitle="Coincidencias en lugares, organizaciones, eventos y servicios"
          items={filteredItems}
          onBackHome={handleResetFilters}
          onSelectItem={setSelectedItem}
          onSelectOrganization={(org) => setSelectedOrgId(org.id)}
          isAdminMode={isPlatformAdmin}
          onToggleFeatured={toggleFeatured}
          onResetFilters={handleResetFilters}
        />
      );
    }

    switch (activeView) {
      case 'mapa':
        return (
          <InteractiveMapSection
            items={filteredItems}
            onSelectItem={setSelectedItem}
            highlighted
            onBackHome={() => setActiveView('destacado')}
          />
        );

      case 'calendario':
        return (
          <EventsVotingView
            events={events}
            onBackHome={() => setActiveView('destacado')}
            onSelectItem={setSelectedItem}
            onSelectOrganization={(org) => setSelectedOrgId(org.id)}
            onOpenNewModal={() => handleOpenNewModal(null)}
          />
        );

      case 'organizaciones':
        return (
          <OrganizationsSection
            onSelectOrganization={(org) => setSelectedOrgId(org.id)}
            onOpenCreateOrg={() => setIsCreateOrgOpen(true)}
            onBackHome={() => setActiveView('destacado')}
          />
        );

      case 'guardados':
        return (
          <CategoryDirectoryView
            title="Mis lugares y eventos guardados"
            subtitle="Elementos marcados en tu cuenta de Google para acceso rápido"
            items={filteredItems}
            onBackHome={() => setActiveView('destacado')}
            onSelectItem={setSelectedItem}
            onSelectOrganization={(org) => setSelectedOrgId(org.id)}
            isAdminMode={isPlatformAdmin}
            onToggleFeatured={toggleFeatured}
          />
        );

      case 'restaurantes':
      case 'negocios':
      case 'servicios':
      case 'comunidades':
      case 'proyectos':
        return (
          <CategoryDirectoryView
            title={CATEGORY_LABELS[activeView as CategoryId]}
            subtitle={`Exploración individual de ${CATEGORY_LABELS[activeView as CategoryId].toLowerCase()} en UBICATEC`}
            items={filteredItems}
            onBackHome={() => setActiveView('destacado')}
            onSelectItem={setSelectedItem}
            onSelectOrganization={(org) => setSelectedOrgId(org.id)}
            isAdminMode={isPlatformAdmin}
            onToggleFeatured={toggleFeatured}
            onResetFilters={handleResetFilters}
          />
        );

      case 'destacado':
      default:
        return (
          <HomeShowcaseView
            items={filteredItems}
            onSelectItem={setSelectedItem}
            onSelectOrganization={(org) => setSelectedOrgId(org.id)}
            onNavigateView={handleSelectView}
            isAdminMode={isPlatformAdmin}
            onToggleFeatured={toggleFeatured}
          />
        );
    }
  };

  return (
    <div className="flex min-h-screen flex-col bg-[#121418] text-slate-100">
      <LighthouseHero
        searchInputRef={searchInputRef}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        selectedZone={selectedZone}
        onZoneChange={setSelectedZone}
        onlyOpen={onlyOpen}
        onOnlyOpenChange={setOnlyOpen}
        sortBy={sortBy}
        onSortByChange={setSortBy}
        onSelectView={handleSelectView}
      />

      <CategoryDock
        activeView={activeView}
        onSelectView={handleSelectView}
        onOpenNewModal={() => handleOpenNewModal(null)}
        countsByCategory={countsByCategory}
        orgsCount={organizations.length}
        savedCount={savedIds.length}
      />

      <main id="seccion-principal" className="flex-1">
        <Suspense fallback={<SectionLoadingSkeleton />}>
          {renderActiveSection()}
        </Suspense>
      </main>

      <footer className="border-t border-white/10 bg-[#0d0f13] px-5 py-8 sm:px-10">
        <div className="mx-auto flex max-w-[1440px] flex-col items-start justify-between gap-5 sm:flex-row sm:items-center">
          <div>
            <span className="font-display text-2xl font-bold tracking-[0.04em] text-white">
              - UBICATEC -
            </span>
            <p className="mt-1 text-xs text-slate-400">
              Guía abierta de negocios, organizaciones aliadas, eventos y proyectos locales.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-4 text-xs font-medium text-slate-400">
            <button
              type="button"
              onClick={() => handleSelectView('destacado')}
              className="min-h-[36px] hover:text-white"
            >
              Inicio
            </button>
            <button
              type="button"
              onClick={() => handleSelectView('organizaciones')}
              className="min-h-[36px] hover:text-white"
            >
              Organizaciones
            </button>
            <button
              type="button"
              onClick={() => handleSelectView('mapa')}
              className="min-h-[36px] hover:text-white"
            >
              Mapa
            </button>
            <button
              type="button"
              onClick={() => handleSelectView('calendario')}
              className="min-h-[36px] hover:text-white"
            >
              Eventos
            </button>
            <button
              type="button"
              onClick={() => handleOpenNewModal(null)}
              className="min-h-[36px] hover:text-white"
            >
              Publicar ficha
            </button>
            <span className="text-slate-600">© 2026 UBICATEC</span>
          </div>
        </div>
      </footer>

      <AuthModal
        onOpenCreateOrg={() => setIsCreateOrgOpen(true)}
        onJumpToSaved={() => handleSelectView('guardados')}
      />

      <DetailModal
        item={activeSelectedItem}
        onClose={() => setSelectedItem(null)}
        isSaved={activeSelectedItem ? savedIds.includes(activeSelectedItem.id) : false}
        onToggleSave={toggleSave}
        onSelectOrganization={(org) => setSelectedOrgId(org.id)}
        isAdminMode={isPlatformAdmin}
        onToggleFeatured={toggleFeatured}
        onToggleVerified={toggleVerified}
        onDeleteItem={deleteListing}
      />

      <NewListingModal
        isOpen={isNewModalOpen}
        onClose={() => setIsNewModalOpen(false)}
        defaultOrganization={newModalDefaultOrg}
      />

      <CreateOrganizationModal
        isOpen={isCreateOrgOpen}
        onClose={() => setIsCreateOrgOpen(false)}
        onCreated={(orgId) => {
          setActiveView('organizaciones');
          setSelectedOrgId(orgId);
        }}
      />

      <OrganizationProfileModal
        organization={selectedOrganization}
        onClose={() => setSelectedOrgId(null)}
        onSelectListing={setSelectedItem}
        onPublishForOrg={(org) => {
          setSelectedOrgId(null);
          handleOpenNewModal(org);
        }}
      />
    </div>
  );
}

export default function App() {
  return (
    <FirebaseProvider>
      <UbicatecAppContent />
    </FirebaseProvider>
  );
}
