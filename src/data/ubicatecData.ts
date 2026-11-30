import { calculateApprovalMetrics } from '../utils/voting';

export type CategoryId =
  | 'destacado'
  | 'mapa'
  | 'calendario'
  | 'comunidades'
  | 'proyectos'
  | 'restaurantes'
  | 'negocios'
  | 'servicios';

export type OrganizationType =
  | 'grupo_estudiantil'
  | 'restaurante'
  | 'negocio'
  | 'congreso';

export type OrganizationRole = 'dueno' | 'administrador' | 'miembro';

export type CampusZone =
  | 'Centro Campus'
  | 'Zona Norte · Expedition'
  | 'Zona Sur · Estadio'
  | 'Corredor Garza Sada';

export interface Organization {
  id: string;
  name: string;
  type: OrganizationType;
  description: string;
  zone: CampusZone;
  ownerUid: string;
  verified: boolean;
  membersCount: number;
  isFromFirestore?: boolean;
}

export interface OrganizationMember {
  uid: string;
  displayName: string;
  photoURL?: string;
  role: OrganizationRole;
  inviteId?: string;
}

export interface OrganizationInvite {
  id: string;
  orgId: string;
  orgName: string;
  email: string;
  role: Exclude<OrganizationRole, 'dueno'>;
  invitedByUid: string;
  orgOwnerUid: string;
}

export interface DirectoryItem {
  id: string;
  title: string;
  category: Exclude<CategoryId, 'destacado' | 'mapa'>;
  categoryLabel: string;
  zone: CampusZone;
  address: string;
  schedule: string;
  isOpenNow: boolean;
  isFeatured: boolean;
  verified: boolean;
  rating: number;
  reviewCount: number;
  summary: string;
  fullDescription: string;
  contactEmail: string;
  contactPhone: string;
  mapCoords: { x: number; y: number };
  latLng?: { lat: number; lng: number };
  visualVariant:
    | 'cafe'
    | 'workshop'
    | 'bookstore'
    | 'community'
    | 'project'
    | 'event'
    | 'bistro'
    | 'techstore'
    | 'repair';
  organizationId?: string;
  organizationName?: string;
  createdByUid?: string;
  upvotesCount: number;
  downvotesCount: number;
  approvalRate: number;
  weightedScore: number;
  eventDate?: string;
  eventTime?: string;
  membersCount?: number;
  isFromFirestore?: boolean;
}

export const CATEGORY_LABELS: Record<CategoryId, string> = {
  destacado: 'Destacados',
  mapa: 'Mapa',
  calendario: 'Calendario',
  comunidades: 'Comunidades',
  proyectos: 'Proyectos',
  restaurantes: 'Restaurantes',
  negocios: 'Negocios',
  servicios: 'Servicios',
};

export const ORGANIZATION_TYPE_LABELS: Record<OrganizationType, string> = {
  grupo_estudiantil: 'Grupo estudiantil',
  restaurante: 'Restaurante',
  negocio: 'Negocio',
  congreso: 'Congreso',
};

export const ORGANIZATION_ROLE_LABELS: Record<OrganizationRole, string> = {
  dueno: 'Dueño',
  administrador: 'Administrador',
  miembro: 'Miembro',
};

export const ZONES: CampusZone[] = [
  'Centro Campus',
  'Zona Norte · Expedition',
  'Zona Sur · Estadio',
  'Corredor Garza Sada',
];

const LEGACY_ZONE_MAP: Record<string, CampusZone> = {
  'Distrito Central': 'Centro Campus',
  'Campus Norte': 'Zona Norte · Expedition',
  'Zona Taller': 'Zona Sur · Estadio',
  'Paseo del Faro': 'Corredor Garza Sada',
};

export function normalizeCampusZone(rawZone: unknown): CampusZone {
  if (typeof rawZone === 'string') {
    if ((ZONES as string[]).includes(rawZone)) {
      return rawZone as CampusZone;
    }
    if (rawZone in LEGACY_ZONE_MAP) {
      return LEGACY_ZONE_MAP[rawZone];
    }
  }
  return 'Centro Campus';
}

// Centro geográfico dentro del Tecnológico de Monterrey, Campus Monterrey (Jardín de las Carreras / Rectoría / BiblioTEC)
export const DISTRITO_TEC_CENTER = {
  lat: 25.6512,
  lng: -100.2895,
} as const;

export const DISTRITO_TEC_BOUNDS = {
  minLat: 25.6478,
  maxLat: 25.6538,
  minLng: -100.2922,
  maxLng: -100.2870,
} as const;

export function getItemLatLng(item: DirectoryItem): { lat: number; lng: number } {
  if (item.latLng) {
    return item.latLng;
  }
  const clampedX = Math.max(0, Math.min(100, item.mapCoords?.x ?? 50));
  const clampedY = Math.max(0, Math.min(100, item.mapCoords?.y ?? 50));
  const lng =
    DISTRITO_TEC_BOUNDS.minLng +
    (clampedX / 100) * (DISTRITO_TEC_BOUNDS.maxLng - DISTRITO_TEC_BOUNDS.minLng);
  const lat =
    DISTRITO_TEC_BOUNDS.maxLat -
    (clampedY / 100) * (DISTRITO_TEC_BOUNDS.maxLat - DISTRITO_TEC_BOUNDS.minLat);

  return {
    lat: Number(lat.toFixed(6)),
    lng: Number(lng.toFixed(6)),
  };
}

function withVotes(
  item: Omit<DirectoryItem, 'approvalRate' | 'weightedScore'>
): DirectoryItem {
  const metrics = calculateApprovalMetrics(item.upvotesCount, item.downvotesCount);
  return {
    ...item,
    approvalRate: metrics.approvalRate,
    weightedScore: metrics.weightedScore,
  };
}

export const INITIAL_ORGANIZATIONS: Organization[] = [
  {
    id: 'org-robotica-estudiantil',
    name: 'Sociedad Estudiantil de Robótica Tec',
    type: 'grupo_estudiantil',
    description:
      'Grupo estudiantil del Campus Monterrey dedicado al diseño de drones autónomos, talleres semanales en CETEC y mentorías de electrónica abierta.',
    zone: 'Zona Norte · Expedition',
    ownerUid: 'seed-owner-1',
    verified: true,
    membersCount: 48,
  },
  {
    id: 'org-mirador-faro',
    name: 'Barra y Comedores Campus Monterrey',
    type: 'restaurante',
    description:
      'Puntos gastronómicos y barras de café dentro de Centrales y Centro Estudiantil con opciones rápidas entre clases y zonas de estudio.',
    zone: 'Centro Campus',
    ownerUid: 'seed-owner-2',
    verified: true,
    membersCount: 14,
  },
  {
    id: 'org-agora-tecnica',
    name: 'Innovaction & Tec Store Campus',
    type: 'negocio',
    description:
      'Ecosistema de papelería técnica en BiblioTEC, módulos de electrónica en CEDES y soporte de prototipado rápido en CIAP.',
    zone: 'Centro Campus',
    ownerUid: 'seed-owner-3',
    verified: true,
    membersCount: 22,
  },
  {
    id: 'org-congreso-creadores',
    name: 'Comité de Congresos Estudiantiles Tec Mty',
    type: 'congreso',
    description:
      'Comité organizador de ferias de proyectos en el Jardín de las Carreras, charlas en Expedition FEMSA y encuentros estudiantiles.',
    zone: 'Centro Campus',
    ownerUid: 'seed-owner-4',
    verified: true,
    membersCount: 31,
  },
];

export const INITIAL_ITEMS: DirectoryItem[] = [
  withVotes({
    id: 'cafe-mirador-faro',
    title: 'Café Centrales · Barra de Especialidad',
    category: 'restaurantes',
    categoryLabel: 'Restaurantes',
    zone: 'Centro Campus',
    address: 'Edificio Centrales, Planta Baja · Campus Monterrey',
    schedule: '07:00 – 21:00',
    isOpenNow: true,
    isFeatured: true,
    verified: true,
    rating: 4.9,
    reviewCount: 214,
    summary:
      'Café de especialidad, panadería recién horneada y mesas con contactos eléctricos entre Centrales y BiblioTEC.',
    fullDescription:
      'Punto clásico dentro del Campus Monterrey para desayunar entre clases o reunirse en equipo. Ofrece espresso, métodos filtrados, chilaquiles, sándwiches calientes y área exterior sombreada junto a los andadores centrales.',
    contactEmail: 'hola@cafecentrales.ubicatec.mx',
    contactPhone: '+52 81 8358 2000',
    mapCoords: { x: 42, y: 50 },
    latLng: { lat: 25.6508, lng: -100.2903 },
    visualVariant: 'cafe',
    organizationId: 'org-mirador-faro',
    organizationName: 'Barra y Comedores Campus Monterrey',
    upvotesCount: 54,
    downvotesCount: 3,
  }),
  withVotes({
    id: 'taller-prototipado-nova',
    title: 'Innovaction Gym · Corte Láser e Impresión 3D',
    category: 'servicios',
    categoryLabel: 'Servicios',
    zone: 'Zona Norte · Expedition',
    address: 'Edificio CIAP, Planta Baja · Campus Monterrey',
    schedule: '08:30 – 20:00',
    isOpenNow: true,
    isFeatured: true,
    verified: true,
    rating: 4.8,
    reviewCount: 168,
    summary:
      'Fabricación de prototipos en PLA, resina técnica, acrílico y madera con asesoría de mentores dentro del CIAP.',
    fullDescription:
      'Laboratorio de innovación y manufactura rápida del Campus Monterrey con impresoras 3D, cortadoras láser, estaciones de soldadura y asesoría para retos académicos y proyectos de emprendimiento.',
    contactEmail: 'innovaction@ubicatec.mx',
    contactPhone: '+52 81 8358 2140',
    mapCoords: { x: 35, y: 20 },
    latLng: { lat: 25.6526, lng: -100.2904 },
    visualVariant: 'workshop',
    organizationId: 'org-agora-tecnica',
    organizationName: 'Innovaction & Tec Store Campus',
    upvotesCount: 38,
    downvotesCount: 4,
  }),
  withVotes({
    id: 'red-sensores-abiertos',
    title: 'Red de Sensores Ambientales · Campus Tec',
    category: 'proyectos',
    categoryLabel: 'Proyectos',
    zone: 'Zona Norte · Expedition',
    address: 'Edificio Expedition FEMSA, Piso 3 · Campus Monterrey',
    schedule: 'Lun a Vie · 09:00 – 18:00',
    isOpenNow: true,
    isFeatured: true,
    verified: true,
    rating: 4.9,
    reviewCount: 92,
    summary:
      'Iniciativa estudiantil que mide temperatura, calidad del aire y ocupación en andadores y edificios del campus.',
    fullDescription:
      'Proyecto colaborativo de investigación aplicada con nodos desplegados desde Expedition FEMSA hasta el Estadio Banorte. Estudiantes y profesores pueden consultar series abiertas y participar en calibraciones semanales.',
    contactEmail: 'sensores@ubicatec.mx',
    contactPhone: '+52 81 8358 2210',
    mapCoords: { x: 52, y: 14 },
    latLng: { lat: 25.6531, lng: -100.2894 },
    visualVariant: 'project',
    organizationId: 'org-robotica-estudiantil',
    organizationName: 'Sociedad Estudiantil de Robótica Tec',
    upvotesCount: 29,
    downvotesCount: 1,
  }),
  withVotes({
    id: 'libreria-tecnica-agora',
    title: 'Tec Store & Papelería Técnica BiblioTEC',
    category: 'negocios',
    categoryLabel: 'Negocios',
    zone: 'Centro Campus',
    address: 'BiblioTEC, Planta Baja · Av. Eugenio Garza Sada 2501',
    schedule: '08:30 – 20:00',
    isOpenNow: true,
    isFeatured: false,
    verified: true,
    rating: 4.7,
    reviewCount: 139,
    summary:
      'Artículos oficiales Borregos, material de arquitectura, impresión de planos y papelería especializada dentro de BiblioTEC.',
    fullDescription:
      'Tienda y módulo de suministros ubicado en la planta baja de BiblioTEC. Ofrece cuadernos técnicos, material para maquetas, ploteo en gran formato y artículos representativos del campus.',
    contactEmail: 'tienda@ubicatec.mx',
    contactPhone: '+52 81 8358 2305',
    mapCoords: { x: 48, y: 58 },
    latLng: { lat: 25.6503, lng: -100.2897 },
    visualVariant: 'bookstore',
    organizationId: 'org-agora-tecnica',
    organizationName: 'Innovaction & Tec Store Campus',
    upvotesCount: 31,
    downvotesCount: 3,
  }),
  withVotes({
    id: 'taller-finanzas-emprendedores',
    title: 'Taller Íntimo: Prototipado y Lanzamiento en Campus',
    category: 'calendario',
    categoryLabel: 'Calendario',
    zone: 'Zona Norte · Expedition',
    address: 'Edificio Expedition FEMSA, Sala 204 · Campus Monterrey',
    schedule: '20 Nov · 17:30 – 20:00',
    isOpenNow: false,
    isFeatured: false,
    verified: true,
    rating: 4.9,
    reviewCount: 22,
    summary:
      'Sesión práctica de cupo reducido sobre validación de producto, modelo de negocio y pitch para proyectos estudiantiles.',
    fullDescription:
      'Encuentro cercano en Expedition FEMSA (máximo 25 asistentes) con mentoría directa, plantillas de validación y retroalimentación entre equipos emprendedores del Tec de Monterrey.',
    contactEmail: 'emprendimiento@ubicatec.mx',
    contactPhone: '+52 81 8358 2410',
    mapCoords: { x: 58, y: 18 },
    latLng: { lat: 25.6529, lng: -100.2890 },
    visualVariant: 'event',
    organizationId: 'org-congreso-creadores',
    organizationName: 'Comité de Congresos Estudiantiles Tec Mty',
    upvotesCount: 19,
    downvotesCount: 1,
    eventDate: '20 NOV',
    eventTime: '17:30 – 20:00',
  }),
  withVotes({
    id: 'feria-innovacion-ubicatec',
    title: 'Feria de Proyectos y Congresos Campus Monterrey',
    category: 'calendario',
    categoryLabel: 'Calendario',
    zone: 'Centro Campus',
    address: 'Jardín de las Carreras · Frente a Rectoría',
    schedule: '18 Nov · 10:00 – 16:00',
    isOpenNow: false,
    isFeatured: false,
    verified: true,
    rating: 4.6,
    reviewCount: 310,
    summary:
      'Demostraciones en vivo de grupos estudiantiles, stands de congresos de carrera y muestra de proyectos de ingeniería y negocios.',
    fullDescription:
      'Jornada abierta en el Jardín de las Carreras con más de 35 mesas de grupos estudiantiles, prototipos funcionales, dinámicas de reclutamiento y charlas breves frente a Rectoría.',
    contactEmail: 'eventos@ubicatec.mx',
    contactPhone: '+52 81 8358 2500',
    mapCoords: { x: 51, y: 40 },
    latLng: { lat: 25.6515, lng: -100.2895 },
    visualVariant: 'event',
    organizationId: 'org-congreso-creadores',
    organizationName: 'Comité de Congresos Estudiantiles Tec Mty',
    upvotesCount: 84,
    downvotesCount: 14,
    eventDate: '18 NOV',
    eventTime: '10:00 – 16:00',
  }),
  withVotes({
    id: 'hackathon-micro-redes',
    title: 'Jornada de Firmware y Robótica Borregos',
    category: 'calendario',
    categoryLabel: 'Calendario',
    zone: 'Zona Norte · Expedition',
    address: 'Aulas 6, Laboratorio 6204 · Campus Monterrey',
    schedule: '21 Nov · 11:00 – 15:30',
    isOpenNow: false,
    isFeatured: false,
    verified: true,
    rating: 4.8,
    reviewCount: 18,
    summary:
      'Sesión técnica guiada en Aulas 6 para programar microcontroladores, telemetría inalámbrica y control de motores.',
    fullDescription:
      'Taller práctico organizado por la Sociedad Estudiantil de Robótica Tec. Aunque es una sesión especializada de aforo reducido, se presta kit de desarrollo a cada asistente.',
    contactEmail: 'robotica@ubicatec.mx',
    contactPhone: '+52 81 8358 2618',
    mapCoords: { x: 46, y: 26 },
    latLng: { lat: 25.6523, lng: -100.2898 },
    visualVariant: 'event',
    organizationId: 'org-robotica-estudiantil',
    organizationName: 'Sociedad Estudiantil de Robótica Tec',
    upvotesCount: 14,
    downvotesCount: 1,
    eventDate: '21 NOV',
    eventTime: '11:00 – 15:30',
  }),
  withVotes({
    id: 'encuentro-liderazgo-elizondo',
    title: 'Foro de Liderazgo e Innovación Estudiantil',
    category: 'calendario',
    categoryLabel: 'Calendario',
    zone: 'Zona Sur · Estadio',
    address: 'Auditorio Luis Elizondo · Campus Monterrey',
    schedule: '19 Nov · 14:00 – 17:00',
    isOpenNow: false,
    isFeatured: false,
    verified: true,
    rating: 4.8,
    reviewCount: 45,
    summary:
      'Panel con egresados, líderes de sociedades de alumnos y proyectos de impacto social en el Auditorio Luis Elizondo.',
    fullDescription:
      'Encuentro estudiantil en el Auditorio Luis Elizondo enfocado en liderazgo colaborativo, vinculación con organizaciones aliadas y presentación de iniciativas del semestre.',
    contactEmail: 'congresos@ubicatec.mx',
    contactPhone: '+52 81 8358 2640',
    mapCoords: { x: 28, y: 80 },
    latLng: { lat: 25.6483, lng: -100.2908 },
    visualVariant: 'event',
    organizationId: 'org-congreso-creadores',
    organizationName: 'Comité de Congresos Estudiantiles Tec Mty',
    upvotesCount: 33,
    downvotesCount: 2,
    eventDate: '19 NOV',
    eventTime: '14:00 – 17:00',
  }),
  withVotes({
    id: 'club-robotica-hardware',
    title: 'Comunidad de Robótica y Drones Tec Mty',
    category: 'comunidades',
    categoryLabel: 'Comunidades',
    zone: 'Zona Norte · Expedition',
    address: 'CETEC Torre Sur, Laboratorio 3 · Campus Monterrey',
    schedule: 'Mié y Sáb · 17:00 – 20:30',
    isOpenNow: true,
    isFeatured: false,
    verified: true,
    rating: 4.8,
    reviewCount: 84,
    summary:
      'Grupo abierto de estudiantes que diseñan drones autónomos, robots de competencia y tarjetas PCB dentro de CETEC.',
    fullDescription:
      'Reuniones prácticas semanales en CETEC Torre Sur para compartir diseños electrónicos, soldar prototipos, probar firmware embebido y preparar equipos representativos del campus.',
    contactEmail: 'comunidad.robotica@ubicatec.mx',
    contactPhone: '+52 81 8358 2615',
    mapCoords: { x: 66, y: 34 },
    latLng: { lat: 25.6519, lng: -100.2885 },
    visualVariant: 'community',
    organizationId: 'org-robotica-estudiantil',
    organizationName: 'Sociedad Estudiantil de Robótica Tec',
    upvotesCount: 41,
    downvotesCount: 2,
    membersCount: 186,
  }),
  withVotes({
    id: 'barra-verde-bistro',
    title: 'Comedor y Bowls · Centro Estudiantil',
    category: 'restaurantes',
    categoryLabel: 'Restaurantes',
    zone: 'Centro Campus',
    address: 'Centro Estudiantil, Nivel 1 · Campus Monterrey',
    schedule: '08:00 – 20:30',
    isOpenNow: true,
    isFeatured: false,
    verified: true,
    rating: 4.7,
    reviewCount: 195,
    summary:
      'Comida corrida, chilaquiles, bowls armables y opciones rápidas en el corazón del Centro Estudiantil.',
    fullDescription:
      'Zona de alimentos del Centro Estudiantil con menús diarios equilibrados, opciones vegetarianas, microondas compartidos y mesas amplias para estudiar o convivir entre clases.',
    contactEmail: 'alimentos@ubicatec.mx',
    contactPhone: '+52 81 8358 2702',
    mapCoords: { x: 54, y: 46 },
    latLng: { lat: 25.6511, lng: -100.2893 },
    visualVariant: 'bistro',
    organizationId: 'org-mirador-faro',
    organizationName: 'Barra y Comedores Campus Monterrey',
    upvotesCount: 36,
    downvotesCount: 5,
  }),
  withVotes({
    id: 'clinica-tecnica-equipos',
    title: 'Soporte Técnico & Préstamo de Equipo CTI',
    category: 'servicios',
    categoryLabel: 'Servicios',
    zone: 'Corredor Garza Sada',
    address: 'Aulas 2, Planta Baja · Acceso Av. Eugenio Garza Sada',
    schedule: '08:00 – 19:00',
    isOpenNow: true,
    isFeatured: false,
    verified: true,
    rating: 4.8,
    reviewCount: 112,
    summary:
      'Atención presencial para configuración de red Tec, préstamo de cargadores, adaptadores y diagnóstico de laptops.',
    fullDescription:
      'Módulo de soporte tecnológico junto al acceso de Garza Sada y Aulas 2. Brinda apoyo en conectividad del campus, licencias académicas y préstamo de equipo audiovisual con credencial vigente.',
    contactEmail: 'soporte.cti@ubicatec.mx',
    contactPhone: '+52 81 8358 2820',
    mapCoords: { x: 28, y: 44 },
    latLng: { lat: 25.6513, lng: -100.2908 },
    visualVariant: 'repair',
    upvotesCount: 25,
    downvotesCount: 2,
  }),
  withVotes({
    id: 'componentes-circuito-sur',
    title: 'Módulo de Electrónica y Kits · CEDES',
    category: 'negocios',
    categoryLabel: 'Negocios',
    zone: 'Zona Sur · Estadio',
    address: 'Edificio CEDES, Nivel 1 · Campus Monterrey',
    schedule: '09:00 – 18:30',
    isOpenNow: false,
    isFeatured: false,
    verified: true,
    rating: 4.6,
    reviewCount: 97,
    summary:
      'Microcontroladores, sensores, protoboards, cables Dupont y kits básicos para prácticas de laboratorio sin salir del campus.',
    fullDescription:
      'Punto de abastecimiento rápido dentro de CEDES pensado para entregas de último minuto en materias de electrónica, automatización e ingeniería mecatrónica.',
    contactEmail: 'electronica@ubicatec.mx',
    contactPhone: '+52 81 8358 2914',
    mapCoords: { x: 64, y: 64 },
    latLng: { lat: 25.6500, lng: -100.2886 },
    visualVariant: 'techstore',
    upvotesCount: 22,
    downvotesCount: 3,
  }),
  withVotes({
    id: 'colectivo-diseno-urbano',
    title: 'Colectivo de Arquitectura y Urbanismo Distrito Tec',
    category: 'comunidades',
    categoryLabel: 'Comunidades',
    zone: 'Zona Sur · Estadio',
    address: 'Explanada Wellness Center & Estadio Banorte · Campus Monterrey',
    schedule: 'Jue · 18:00 – 20:30',
    isOpenNow: false,
    isFeatured: false,
    verified: true,
    rating: 4.9,
    reviewCount: 63,
    summary:
      'Comunidad de estudiantes de arquitectura y urbanismo que realizan recorridos entre el Estadio Banorte, CEDES y calles de Distrito Tec.',
    fullDescription:
      'Organiza caminatas de observación urbana alrededor del Campus Monterrey, sesiones de crítica de maquetas y talleres de movilidad peatonal en colaboración con vecinos del distrito.',
    contactEmail: 'arquitectura@ubicatec.mx',
    contactPhone: '+52 81 8358 2980',
    mapCoords: { x: 76, y: 76 },
    latLng: { lat: 25.6493, lng: -100.2879 },
    visualVariant: 'community',
    upvotesCount: 27,
    downvotesCount: 1,
    membersCount: 124,
  }),
];
