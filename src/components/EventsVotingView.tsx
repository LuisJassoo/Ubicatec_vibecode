import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  Calendar,
  ChevronLeft,
  ChevronRight,
  Clock,
  Check,
  Plus,
  ThumbsUp,
  ThumbsDown,
  Building2,
  MapPin,
  Eye,
} from 'lucide-react';
import type { DirectoryItem, Organization } from '../data/ubicatecData';
import { useFirebase } from '../context/FirebaseContext';

interface EventsVotingViewProps {
  events: DirectoryItem[];
  onBackHome: () => void;
  onSelectItem: (item: DirectoryItem) => void;
  onSelectOrganization: (org: Organization) => void;
  onOpenNewModal: () => void;
}

const MONTH_INDEX: Record<string, number> = {
  ENE: 0,
  FEB: 1,
  MAR: 2,
  ABR: 3,
  MAY: 4,
  JUN: 5,
  JUL: 6,
  AGO: 7,
  SEP: 8,
  SET: 8,
  OCT: 9,
  NOV: 10,
  DIC: 11,
};

const MONTH_SHORT_ES = [
  'ene',
  'feb',
  'mar',
  'abr',
  'may',
  'jun',
  'jul',
  'ago',
  'sep',
  'oct',
  'nov',
  'dic',
];

const WEEKDAY_SHORT_ES = ['LUN', 'MAR', 'MIÉ', 'JUE', 'VIE', 'SÁB', 'DOM'];

const START_HOUR = 8;
const END_HOUR = 22;
const HOUR_HEIGHT = 48; // px per hour

function toDateKey(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function getMondayOfWeek(date: Date): Date {
  const copy = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  const day = copy.getDay(); // 0 = Sun, 1 = Mon ...
  const diff = day === 0 ? -6 : 1 - day;
  copy.setDate(copy.getDate() + diff);
  return copy;
}

function parseEventDate(eventDate?: string, fallbackAnchor?: Date): Date {
  const anchor = fallbackAnchor ?? new Date(2026, 10, 16); // Nov 16, 2026
  if (!eventDate) return anchor;

  const trimmed = eventDate.trim().toUpperCase();
  const isoMatch = /^(\d{4})-(\d{2})-(\d{2})$/.exec(trimmed);
  if (isoMatch) {
    return new Date(Number(isoMatch[1]), Number(isoMatch[2]) - 1, Number(isoMatch[3]));
  }

  const dmMatch = /^(\d{1,2})\s+([A-ZÁÉÍÓÚ]{3,})/.exec(trimmed);
  if (dmMatch) {
    const day = Number(dmMatch[1]);
    const monthKey = dmMatch[2].slice(0, 3);
    const monthIdx = MONTH_INDEX[monthKey];
    if (monthIdx !== undefined && day >= 1 && day <= 31) {
      const year = monthIdx < 2 && anchor.getMonth() >= 9 ? anchor.getFullYear() + 1 : anchor.getFullYear();
      return new Date(year, monthIdx, day);
    }
  }

  return anchor;
}

function parseTimeRangeMinutes(
  eventTime?: string,
  schedule?: string
): { startMinutes: number; endMinutes: number } {
  const source = `${eventTime ?? ''} ${schedule ?? ''}`;
  const matches = Array.from(source.matchAll(/(\d{1,2}):(\d{2})/g));
  if (matches.length >= 2) {
    const start = Number(matches[0][1]) * 60 + Number(matches[0][2]);
    const end = Number(matches[1][1]) * 60 + Number(matches[1][2]);
    if (end > start) {
      return { startMinutes: start, endMinutes: end };
    }
  }
  if (matches.length === 1) {
    const start = Number(matches[0][1]) * 60 + Number(matches[0][2]);
    return { startMinutes: start, endMinutes: start + 120 };
  }
  return { startMinutes: 12 * 60, endMinutes: 14 * 60 };
}

export const EventsVotingView: React.FC<EventsVotingViewProps> = ({
  events,
  onBackHome,
  onSelectItem,
  onSelectOrganization,
  onOpenNewModal,
}) => {
  const { userVotes, castVote, organizations, attendingIds, toggleAttend } = useFirebase();

  const todayDate = useMemo(() => new Date(), []);
  const todayKey = useMemo(() => toDateKey(todayDate), [todayDate]);

  const [weekStart, setWeekStart] = useState<Date>(() => getMondayOfWeek(new Date()));
  const [selectedEventId, setSelectedEventId] = useState<string>(events[0]?.id ?? '');

  const weekDays = useMemo(() => {
    return Array.from({ length: 7 }, (_, i) => {
      const d = new Date(weekStart.getFullYear(), weekStart.getMonth(), weekStart.getDate() + i);
      return {
        date: d,
        key: toDateKey(d),
        dayName: WEEKDAY_SHORT_ES[i],
        dayNumber: d.getDate(),
        monthLabel: MONTH_SHORT_ES[d.getMonth()],
      };
    });
  }, [weekStart]);

  const weekRangeLabel = useMemo(() => {
    const first = weekDays[0];
    const last = weekDays[6];
    if (first.date.getMonth() === last.date.getMonth()) {
      return `${first.dayNumber} – ${last.dayNumber} ${last.monthLabel} ${last.date.getFullYear()}`;
    }
    return `${first.dayNumber} ${first.monthLabel} – ${last.dayNumber} ${last.monthLabel} ${last.date.getFullYear()}`;
  }, [weekDays]);

  const parsedEvents = useMemo(() => {
    return events.map((ev) => {
      const dateObj = parseEventDate(ev.eventDate, todayDate);
      const { startMinutes, endMinutes } = parseTimeRangeMinutes(ev.eventTime, ev.schedule);
      return {
        event: ev,
        dateObj,
        dateKey: toDateKey(dateObj),
        startMinutes,
        endMinutes,
      };
    });
  }, [events, todayDate]);

  const eventsByDayKey = useMemo(() => {
    const map = new Map<string, typeof parsedEvents>();
    parsedEvents.forEach((entry) => {
      const list = map.get(entry.dateKey) ?? [];
      list.push(entry);
      map.set(entry.dateKey, list);
    });
    map.forEach((list) => {
      list.sort((a, b) => a.startMinutes - b.startMinutes);
    });
    return map;
  }, [parsedEvents]);

  const weekDayKeys = useMemo(() => new Set(weekDays.map((d) => d.key)), [weekDays]);

  const otherWeekEvents = useMemo(() => {
    return parsedEvents.filter((entry) => !weekDayKeys.has(entry.dateKey));
  }, [parsedEvents, weekDayKeys]);

  const selectedEvent = useMemo(() => {
    return events.find((e) => e.id === selectedEventId) ?? events[0] ?? null;
  }, [events, selectedEventId]);

  const hours = useMemo(
    () => Array.from({ length: END_HOUR - START_HOUR + 1 }, (_, idx) => START_HOUR + idx),
    []
  );

  const shiftWeek = (deltaDays: number) => {
    setWeekStart(
      (prev) => new Date(prev.getFullYear(), prev.getMonth(), prev.getDate() + deltaDays)
    );
  };

  const handleGoToToday = () => {
    setWeekStart(getMondayOfWeek(new Date()));
  };

  return (
    <section
      aria-labelledby="events-voting-heading"
      className="bg-[#121418] px-4 pt-6 pb-14 sm:px-8 lg:px-10"
    >
      <div className="mx-auto max-w-[1440px]">
        {/* Header & Google Calendar-Style Week Bar */}
        <div className="mb-5 flex flex-col justify-between gap-4 border-b border-white/10 pb-5 lg:flex-row lg:items-end">
          <div>
            <button
              type="button"
              onClick={onBackHome}
              className="mb-2 inline-flex min-h-[40px] items-center gap-1.5 text-xs font-semibold text-sky-300 transition-colors hover:text-white"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              <span>Volver a inicio</span>
            </button>
            <p className="text-xs font-semibold text-sky-400">
              Agenda semanal · Campus Monterrey
            </p>
            <h2
              id="events-voting-heading"
              className="mt-1 text-2xl font-bold tracking-tight text-white sm:text-3xl"
            >
              Calendario semanal de eventos
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 sm:gap-3">
            <div className="flex items-center gap-1 rounded-xl border border-white/10 bg-[#161920] p-1">
              <button
                type="button"
                onClick={handleGoToToday}
                className="min-h-[38px] rounded-lg px-3 py-1.5 text-xs font-semibold text-slate-200 transition-colors hover:bg-white/10 hover:text-white"
              >
                Hoy
              </button>
              <button
                type="button"
                onClick={() => shiftWeek(-7)}
                aria-label="Semana anterior"
                className="flex min-h-[38px] min-w-[38px] items-center justify-center rounded-lg text-slate-300 transition-colors hover:bg-white/10 hover:text-white"
              >
                <ChevronLeft className="h-4 w-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => shiftWeek(7)}
                aria-label="Semana siguiente"
                className="flex min-h-[38px] min-w-[38px] items-center justify-center rounded-lg text-slate-300 transition-colors hover:bg-white/10 hover:text-white"
              >
                <ChevronRight className="h-4 w-4" aria-hidden="true" />
              </button>
              <span className="px-2.5 text-xs font-semibold capitalize text-white tabular-nums sm:text-sm">
                {weekRangeLabel}
              </span>
            </div>

            <button
              type="button"
              onClick={onOpenNewModal}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-white px-4 py-2 text-xs font-semibold text-slate-900 transition-colors hover:bg-slate-200 whitespace-nowrap"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              <span>Publicar evento</span>
            </button>
          </div>
        </div>

        {/* Google Calendar-Like Weekly Grid + Selected Event Inspector */}
        <div className="grid grid-cols-1 gap-5 xl:grid-cols-12">
          <div className="overflow-hidden rounded-2xl border border-white/10 bg-[#161920] xl:col-span-9">
            <div className="overflow-x-auto">
              <div className="min-w-[760px]">
                {/* Day Headers */}
                <div className="grid grid-cols-[64px_repeat(7,minmax(0,1fr))] border-b border-white/10 bg-[#14171d]">
                  <div className="flex items-center justify-center border-r border-white/10 py-3 text-[11px] font-medium text-slate-500">
                    GMT-6
                  </div>
                  {weekDays.map((day) => {
                    const isToday = day.key === todayKey;
                    const dayCount = eventsByDayKey.get(day.key)?.length ?? 0;
                    return (
                      <div
                        key={day.key}
                        className="flex flex-col items-center justify-center border-r border-white/10 py-2.5 last:border-r-0"
                      >
                        <span
                          className={`text-[11px] font-semibold tracking-wider ${
                            isToday ? 'text-sky-400' : 'text-slate-400'
                          }`}
                        >
                          {day.dayName}
                        </span>
                        <span
                          className={`mt-1 flex h-8 w-8 items-center justify-center rounded-full text-sm font-bold tabular-nums ${
                            isToday
                              ? 'bg-sky-500 text-slate-950'
                              : dayCount > 0
                                ? 'bg-white/10 text-white'
                                : 'text-slate-300'
                          }`}
                        >
                          {day.dayNumber}
                        </span>
                      </div>
                    );
                  })}
                </div>

                {/* Scrollable Time Grid */}
                <div className="max-h-[580px] overflow-y-auto">
                  <div
                    className="relative grid grid-cols-[64px_repeat(7,minmax(0,1fr))]"
                    style={{ height: `${(END_HOUR - START_HOUR) * HOUR_HEIGHT}px` }}
                  >
                    {/* Time Gutter */}
                    <div className="relative border-r border-white/10 bg-[#14171d]/60">
                      {hours.slice(0, -1).map((hour, idx) => (
                        <div
                          key={hour}
                          style={{ height: `${HOUR_HEIGHT}px` }}
                          className="relative border-b border-white/5 pr-2 text-right"
                        >
                          <span
                            className={`text-[11px] font-medium text-slate-500 tabular-nums ${
                              idx === 0 ? 'top-0.5' : '-top-2'
                            } relative`}
                          >
                            {String(hour).padStart(2, '0')}:00
                          </span>
                        </div>
                      ))}
                    </div>

                    {/* 7 Day Columns */}
                    {weekDays.map((day) => {
                      const dayEvents = eventsByDayKey.get(day.key) ?? [];
                      const isToday = day.key === todayKey;

                      return (
                        <div
                          key={day.key}
                          className={`relative border-r border-white/10 last:border-r-0 ${
                            isToday ? 'bg-sky-500/[0.03]' : ''
                          }`}
                        >
                          {/* Hour Slots */}
                          {hours.slice(0, -1).map((hour) => (
                            <div
                              key={hour}
                              style={{ height: `${HOUR_HEIGHT}px` }}
                              className="border-b border-white/5"
                            />
                          ))}

                          {/* Positioned Event Blocks */}
                          {dayEvents.map((entry, idx) => {
                            const { event: ev, startMinutes, endMinutes } = entry;
                            const clampedStart = Math.max(START_HOUR * 60, startMinutes);
                            const clampedEnd = Math.min(END_HOUR * 60, Math.max(clampedStart + 45, endMinutes));
                            const topPx = ((clampedStart - START_HOUR * 60) / 60) * HOUR_HEIGHT;
                            const heightPx = Math.max(
                              44,
                              ((clampedEnd - clampedStart) / 60) * HOUR_HEIGHT - 3
                            );
                            const isSelected = selectedEvent?.id === ev.id;
                            const isAttending = attendingIds.includes(ev.id);

                            return (
                              <button
                                key={ev.id}
                                type="button"
                                onClick={() => setSelectedEventId(ev.id)}
                                style={{
                                  top: `${topPx + 1}px`,
                                  height: `${heightPx}px`,
                                  left: `${4 + (idx % 2) * 4}px`,
                                  right: '4px',
                                }}
                                aria-pressed={isSelected}
                                className={`absolute z-10 flex flex-col justify-between overflow-hidden rounded-lg border-l-4 px-2 py-1.5 text-left shadow-md transition-all ${
                                  isSelected
                                    ? 'border-l-sky-400 bg-[#17467b] text-white ring-1 ring-sky-300/70'
                                    : isAttending
                                      ? 'border-l-emerald-400 bg-[#163649] text-white hover:bg-[#1a435a]'
                                      : 'border-l-sky-500 bg-[#1c2839] text-slate-100 hover:bg-[#23344b]'
                                }`}
                              >
                                <div className="min-w-0">
                                  <p className="truncate text-[11px] font-bold leading-tight text-white">
                                    {ev.title}
                                  </p>
                                  <p className="mt-0.5 truncate text-[10px] font-medium text-sky-200 tabular-nums">
                                    {ev.eventTime ?? ev.schedule}
                                  </p>
                                </div>

                                {heightPx >= 72 && (
                                  <div className="flex items-center justify-between gap-1 text-[10px] text-slate-300">
                                    <span className="truncate">{ev.zone}</span>
                                    <span className="shrink-0 font-bold text-sky-300 tabular-nums">
                                      {ev.approvalRate}%
                                    </span>
                                  </div>
                                )}
                              </button>
                            );
                          })}
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Selected Event Inspector & Reddit Voting Panel */}
          <aside className="flex flex-col justify-between rounded-2xl border border-white/10 bg-[#161920] p-5 xl:col-span-3">
            {selectedEvent ? (
              (() => {
                const isAttending = attendingIds.includes(selectedEvent.id);
                const myVote = userVotes[selectedEvent.id];
                const totalVotes = selectedEvent.upvotesCount + selectedEvent.downvotesCount;
                const linkedOrg = selectedEvent.organizationId
                  ? organizations.find((o) => o.id === selectedEvent.organizationId)
                  : undefined;

                return (
                  <>
                    <div>
                      <div className="flex items-center justify-between gap-2 border-b border-white/10 pb-3">
                        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-sky-400 tabular-nums">
                          <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>{selectedEvent.eventDate ?? 'PRÓXIMAMENTE'}</span>
                        </span>
                        <span className="text-xs font-bold text-emerald-300 tabular-nums">
                          {selectedEvent.approvalRate}% aprobación
                        </span>
                      </div>

                      <h3 className="mt-3.5 text-lg font-bold leading-snug text-white">
                        {selectedEvent.title}
                      </h3>

                      {linkedOrg && (
                        <button
                          type="button"
                          onClick={() => onSelectOrganization(linkedOrg)}
                          className="mt-1.5 inline-flex items-center gap-1.5 text-left text-xs font-medium text-sky-300 hover:underline"
                        >
                          <Building2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                          <span className="truncate">{linkedOrg.name}</span>
                        </button>
                      )}

                      <div className="mt-4 space-y-2.5 border-t border-white/10 pt-3.5 text-xs text-slate-300">
                        <p className="flex items-start gap-2">
                          <Clock className="mt-0.5 h-3.5 w-3.5 shrink-0 text-sky-400" aria-hidden="true" />
                          <span className="tabular-nums">
                            {selectedEvent.eventTime ?? selectedEvent.schedule}
                          </span>
                        </p>
                        <p className="flex items-start gap-2">
                          <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-sky-400" aria-hidden="true" />
                          <span>
                            {selectedEvent.zone} · {selectedEvent.address}
                          </span>
                        </p>
                      </div>

                      {/* Reddit-style Voting Controls */}
                      <div className="mt-4 rounded-xl border border-white/10 bg-[#121418] p-3">
                        <div className="flex items-center justify-between text-xs text-slate-400">
                          <span>Votación comunitaria</span>
                          <span className="tabular-nums">{totalVotes} votos</span>
                        </div>
                        <div className="mt-2.5 flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => castVote(selectedEvent, 1)}
                            aria-label={`Manita arriba para ${selectedEvent.title}`}
                            aria-pressed={myVote === 1}
                            className={`flex min-h-[40px] flex-1 items-center justify-center gap-1.5 rounded-lg text-xs font-semibold tabular-nums transition-colors ${
                              myVote === 1
                                ? 'bg-sky-500 text-slate-950'
                                : 'bg-white/5 text-slate-200 hover:bg-white/10'
                            }`}
                          >
                            <ThumbsUp className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>{selectedEvent.upvotesCount}</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => castVote(selectedEvent, -1)}
                            aria-label={`Manita abajo para ${selectedEvent.title}`}
                            aria-pressed={myVote === -1}
                            className={`flex min-h-[40px] flex-1 items-center justify-center gap-1.5 rounded-lg text-xs font-semibold tabular-nums transition-colors ${
                              myVote === -1
                                ? 'bg-red-500 text-white'
                                : 'bg-white/5 text-slate-300 hover:bg-white/10'
                            }`}
                          >
                            <ThumbsDown className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>{selectedEvent.downvotesCount}</span>
                          </button>
                        </div>
                      </div>
                    </div>

                    <div className="mt-5 flex items-center gap-2 pt-2">
                      <button
                        type="button"
                        onClick={() => toggleAttend(selectedEvent.id)}
                        className={`flex min-h-[42px] flex-1 items-center justify-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold transition-colors ${
                          isAttending
                            ? 'bg-sky-500/20 text-sky-200 ring-1 ring-sky-400/50'
                            : 'bg-white text-slate-900 hover:bg-slate-200'
                        }`}
                      >
                        {isAttending && <Check className="h-3.5 w-3.5" aria-hidden="true" />}
                        <span>
                          {isAttending ? 'Asistencia confirmada' : 'Confirmar asistencia'}
                        </span>
                      </button>

                      <button
                        type="button"
                        onClick={() => onSelectItem(selectedEvent)}
                        aria-label={`Ver detalles de ${selectedEvent.title}`}
                        title="Ver detalles"
                        className="flex min-h-[42px] min-w-[42px] items-center justify-center rounded-xl border border-white/15 bg-white/5 text-white transition-colors hover:bg-[#17467b]"
                      >
                        <Eye className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </div>
                  </>
                );
              })()
            ) : (
              <div className="flex h-full items-center justify-center text-sm text-slate-400">
                No hay eventos registrados con los filtros actuales.
              </div>
            )}
          </aside>
        </div>

        {/* Quick Jump for Events in Other Weeks */}
        {otherWeekEvents.length > 0 && (
          <div className="mt-6 rounded-2xl border border-white/10 bg-[#161920] p-4">
            <p className="text-xs font-semibold text-slate-400">
              Eventos en otras semanas ({otherWeekEvents.length})
            </p>
            <div className="mt-3 flex flex-wrap gap-2.5">
              {otherWeekEvents.map((entry) => (
                <button
                  key={entry.event.id}
                  type="button"
                  onClick={() => {
                    setWeekStart(getMondayOfWeek(entry.dateObj));
                    setSelectedEventId(entry.event.id);
                  }}
                  className="inline-flex min-h-[40px] items-center gap-2 rounded-xl border border-white/10 bg-[#121418] px-3.5 py-2 text-xs font-medium text-slate-200 transition-colors hover:border-sky-400/50 hover:text-white"
                >
                  <span className="font-bold text-sky-400 tabular-nums">
                    {entry.event.eventDate ?? 'FECHA'}
                  </span>
                  <span className="truncate max-w-[220px]">{entry.event.title}</span>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
};
