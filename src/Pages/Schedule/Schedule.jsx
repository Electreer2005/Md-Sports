import { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAudio } from '../../context/audioContext';
import { toast } from 'sonner';
import styles from './Schedule.module.css';
import {
    FaFire, FaCalendarDay, FaCalendarWeek, FaCalendarAlt,
    FaChevronLeft, FaChevronRight, FaBell, FaBellSlash,
    FaHeadphones, FaCalendarPlus, FaCalendarCheck,
    FaTimes, FaCog, FaChartBar, FaCalendarTimes,
    FaClock, FaMapMarkerAlt, FaBroadcastTower,
} from 'react-icons/fa';

const REMINDERS_KEY = 'radio_reminders';

const API_URL = import.meta.env.DEV ? 'http://localhost:4000/api' : '/api';

const SPORT_ICONS = {
    futbol: '⚽',
    basquet: '🏀',
    tenis: '🎾',
    motor: '🏎️',
    general: '📻',
    beisbol: '⚾',
    atletismo: '🏃',
};

const TYPE_COLORS = {
    programa: '#2196F3',
    partido: '#4CAF50',
    evento: '#FF9800',
};

const SPORT_FILTERS = [
    { id: 'futbol',  label: 'Fútbol',  icon: '⚽' },
    { id: 'basquet', label: 'Básquet', icon: '🏀' },
    { id: 'tenis',   label: 'Tenis',   icon: '🎾' },
    { id: 'motor',   label: 'Motor',   icon: '🏎️' },
    { id: 'general', label: 'General', icon: '📻' },
];

const TYPE_FILTERS = [
    { id: 'programa', label: 'Programas',         icon: '📻' },
    { id: 'partido',  label: 'Partidos',          icon: '⚽' },
    { id: 'evento',   label: 'Eventos Especiales', icon: '🎯' },
];

export default function Schedule() {
    const navigate = useNavigate();
    const { isPlaying, togglePlay } = useAudio();

    const [selectedDate, setSelectedDate] = useState(() => new Date());
    const [viewMode, setViewMode] = useState('dia');

    const [schedule, setSchedule] = useState([]);
    const [featuredEvents, setFeaturedEvents] = useState([]);

    /* 🔔 Recordatorios persistidos */
    const [reminders, setReminders] = useState(() => {
        try {
            return new Set(JSON.parse(localStorage.getItem(REMINDERS_KEY) || '[]'));
        } catch {
            return new Set();
        }
    });

    /* 🔍 Filtros funcionales */
    const [filters, setFilters] = useState({
        sports: { futbol: true, basquet: true, tenis: true, motor: true, general: true },
        types:  { programa: true, partido: true, evento: true },
        live:   true,
        upcoming: true,
        past: true,
    });

    /* 📦 Programación desde el backend */
    useEffect(() => {
        const toEvent = (e) => ({
            ...e,
            start: new Date(e.start),
            end: new Date(e.end),
            hosts: e.hosts?.length ? e.hosts : null,
        });

        fetch(`${API_URL}/schedule`)
            .then((res) => (res.ok ? res.json() : Promise.reject(res.status)))
            .then(({ events, featured }) => {
                setSchedule(events.map(toEvent));
                setFeaturedEvents(
                    featured.map((e) => ({ ...toEvent(e), date: new Date(e.start), description: e.league || e.category }))
                );
            })
            .catch(() => toast.error('No se pudo cargar la programación'));
    }, []);

    /* 🔥 Reloj que actualiza el estado "live" cada minuto */
    const [, forceTick] = useState(0);
    useEffect(() => {
        const t = setInterval(() => forceTick((n) => n + 1), 60000);
        return () => clearInterval(t);
    }, []);

    /* 🔧 Helpers de fecha/estado */
    const formatDate = (date) =>
        date.toLocaleDateString('es-ES', {
            weekday: 'long',
            year: 'numeric',
            month: 'long',
            day: 'numeric',
        });

    const formatTime = (date) =>
        date.toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' });

    const getSportIcon = (sport) => SPORT_ICONS[sport] || '🏆';
    const getEventTypeColor = (type) => TYPE_COLORS[type] || '#9C27B0';

    const isEventLive = (event) => {
        const now = new Date();
        return now >= new Date(event.start) && now <= new Date(event.end);
    };

    const isEventPast = (event) => new Date(event.end) < new Date();
    const isEventUpcoming = (event) => new Date(event.start) > new Date();

    const applyFilters = (events) =>
        events.filter((event) => {
            if (!filters.sports[event.sport]) return false;
            if (!filters.types[event.type]) return false;

            const live = isEventLive(event);
            const past = isEventPast(event);

            if (live && !filters.live) return false;
            if (!live && !past && !filters.upcoming) return false;
            if (past && !filters.past) return false;

            return true;
        });

    const getDayEvents = (date) => {
        const events = schedule.filter(
            (e) => new Date(e.start).toDateString() === date.toDateString()
        );
        return applyFilters(events).sort((a, b) => new Date(a.start) - new Date(b.start));
    };

    const getWeekDates = () => {
        const dates = [];
        const start = new Date(selectedDate);
        start.setDate(selectedDate.getDate() - selectedDate.getDay());
        for (let i = 0; i < 7; i++) {
            const d = new Date(start);
            d.setDate(start.getDate() + i);
            dates.push(d);
        }
        return dates;
    };

    const getMonthGrid = (date) => {
        const year = date.getFullYear();
        const month = date.getMonth();
        const first = new Date(year, month, 1);
        const start = new Date(first);
        start.setDate(first.getDate() - first.getDay());
        const cells = [];
        for (let i = 0; i < 42; i++) {
            const d = new Date(start);
            d.setDate(start.getDate() + i);
            cells.push(d);
        }
        return cells;
    };

    const navigateDate = (direction) => {
        const d = new Date(selectedDate);
        if (viewMode === 'dia') {
            d.setDate(selectedDate.getDate() + direction);
        } else if (viewMode === 'semana') {
            d.setDate(selectedDate.getDate() + direction * 7);
        } else {
            d.setDate(1); // evita rollover de meses cortos
            d.setMonth(selectedDate.getMonth() + direction);
        }
        setSelectedDate(d);
    };

    /* 📅 Label según modo */
    const getDisplayDate = () => {
        if (viewMode === 'dia') return formatDate(selectedDate);
        if (viewMode === 'semana') {
            const w = getWeekDates();
            const s = w[0];
            const e = w[6];
            if (s.getMonth() === e.getMonth()) {
                return `${s.getDate()} – ${e.getDate()} de ${s.toLocaleDateString('es-ES', { month: 'long', year: 'numeric' })}`;
            }
            return `${s.getDate()} ${s.toLocaleDateString('es-ES', { month: 'short' })} – ${e.getDate()} ${e.toLocaleDateString('es-ES', { month: 'short', year: 'numeric' })}`;
        }
        return selectedDate.toLocaleDateString('es-ES', { month: 'long', year: 'numeric' });
    };

    const relativeLabel = (() => {
        const t = new Date();
        t.setHours(0, 0, 0, 0);
        const s = new Date(selectedDate);
        s.setHours(0, 0, 0, 0);
        const diff = Math.round((s - t) / 86400000);
        if (diff === 0) return 'Hoy';
        if (diff === 1) return 'Mañana';
        if (diff === -1) return 'Ayer';
        return null;
    })();

    /* 🎚️ Handlers */
    const handleToggleReminder = (event) => {
        setReminders((prev) => {
            const next = new Set(prev);
            if (next.has(event.id)) {
                next.delete(event.id);
                toast.info(`Recordatorio eliminado: ${event.title}`);
            } else {
                next.add(event.id);
                toast.success(`Te avisaremos: ${event.title}`);
            }
            try {
                localStorage.setItem(REMINDERS_KEY, JSON.stringify([...next]));
            } catch { /* storage bloqueado */ }
            return next;
        });
    };

    const handleListen = () => {
        if (!isPlaying) togglePlay();
        toast.success('Reproduciendo MDsports Radio');
    };

    const handleListenNow = () => {
        if (!isPlaying) togglePlay();
        navigate('/live');
    };

    const handleGoToEventDay = (event) => {
        const d = new Date(event.start);
        setSelectedDate(d);
        setViewMode('dia');
    };

    const clearFilters = () => {
        setFilters({
            sports: { futbol: true, basquet: true, tenis: true, motor: true, general: true },
            types: { programa: true, partido: true, evento: true },
            live: true,
            upcoming: true,
            past: true,
        });
        toast.info('Filtros restablecidos');
    };

    const toggleFilter = (group, id) => {
        setFilters((prev) => ({
            ...prev,
            [group]: { ...prev[group], [id]: !prev[group][id] },
        }));
    };

    const toggleFlag = (flag) => {
        setFilters((prev) => ({ ...prev, [flag]: !prev[flag] }));
    };

    const anyFilterOff =
        Object.values(filters.sports).some((v) => !v) ||
        Object.values(filters.types).some((v) => !v) ||
        !filters.live ||
        !filters.upcoming ||
        !filters.past;

    /* 📊 Cómputos memoizados */
    const dayEvents = useMemo(() => getDayEvents(selectedDate), [selectedDate, schedule, filters]);

    const reminderEvents = useMemo(
        () =>
            schedule
                .filter((e) => reminders.has(e.id))
                .sort((a, b) => new Date(a.start) - new Date(b.start)),
        [schedule, reminders]
    );

    const weekDates = getWeekDates();
    const monthGrid = viewMode === 'mes' ? getMonthGrid(selectedDate) : [];
    const monthRef = selectedDate.getMonth();

    return (
        <section className={styles.schedule}>

            {/* ============ HEADER ============ */}
            <header className={styles.scheduleHeader}>
                <h1 className={styles.title}>Calendario Deportivo</h1>
                <p className={styles.subtitle}>
                    No te pierdas ningún evento. Toda la programación en un solo lugar.
                </p>
            </header>

            {/* ============ CONTROLES ============ */}
            <div className={styles.controlsSection}>
                <div className={styles.viewControls} role="tablist" aria-label="Modo de vista">
                    <button
                        type="button"
                        className={`${styles.viewButton} ${viewMode === 'dia' ? styles.active : ''}`}
                        onClick={() => setViewMode('dia')}
                        aria-pressed={viewMode === 'dia'}
                    >
                        <FaCalendarDay aria-hidden="true" /> Día
                    </button>
                    <button
                        type="button"
                        className={`${styles.viewButton} ${viewMode === 'semana' ? styles.active : ''}`}
                        onClick={() => setViewMode('semana')}
                        aria-pressed={viewMode === 'semana'}
                    >
                        <FaCalendarWeek aria-hidden="true" /> Semana
                    </button>
                    <button
                        type="button"
                        className={`${styles.viewButton} ${viewMode === 'mes' ? styles.active : ''}`}
                        onClick={() => setViewMode('mes')}
                        aria-pressed={viewMode === 'mes'}
                    >
                        <FaCalendarAlt aria-hidden="true" /> Mes
                    </button>
                </div>

                <div className={styles.dateControls}>
                    <button
                        type="button"
                        className={styles.navButton}
                        onClick={() => navigateDate(-1)}
                        aria-label="Anterior"
                    >
                        <FaChevronLeft />
                    </button>

                    <div className={styles.currentDate}>
                        <span className={styles.dateDisplay}>{getDisplayDate()}</span>
                        {relativeLabel && (
                            <span className={styles.relativeBadge}>{relativeLabel}</span>
                        )}
                    </div>

                    <button
                        type="button"
                        className={styles.navButton}
                        onClick={() => navigateDate(1)}
                        aria-label="Siguiente"
                    >
                        <FaChevronRight />
                    </button>

                    <button
                        type="button"
                        className={styles.todayButton}
                        onClick={() => setSelectedDate(new Date())}
                    >
                        Hoy
                    </button>
                </div>
            </div>

            {/* ============ EVENTOS DESTACADOS ============ */}
            {featuredEvents.length > 0 && (
                <div className={styles.featuredSection}>
                    <h2 className={styles.sectionTitle}>
                        <FaFire className={styles.titleIcon} aria-hidden="true" />
                        Eventos Destacados
                    </h2>
                    <div className={styles.featuredGrid}>
                        {featuredEvents.map((event) => {
                            const isScheduled = reminders.has(event.id);
                            const dateObj = new Date(event.date);
                            return (
                                <article key={event.id} className={styles.featuredCard}>
                                    <div className={styles.featuredHeader}>
                                        <span className={styles.sportIcon} aria-hidden="true">
                                            {getSportIcon(event.sport)}
                                        </span>
                                        <div className={styles.featuredInfo}>
                                            <h3 className={styles.featuredTitle}>{event.title}</h3>
                                            <p className={styles.featuredDescription}>
                                                {event.description}
                                            </p>
                                        </div>
                                        {event.broadcast && (
                                            <span className={styles.broadcastBadge}>
                                                <FaBroadcastTower aria-hidden="true" />
                                                EN VIVO
                                            </span>
                                        )}
                                    </div>

                                    <div className={styles.featuredDetails}>
                                        <div className={styles.eventMetaItem}>
                                            <FaClock aria-hidden="true" />
                                            <span>{formatTime(dateObj)}</span>
                                        </div>
                                        <div className={styles.eventMetaItem}>
                                            <FaMapMarkerAlt aria-hidden="true" />
                                            <span>{event.location}</span>
                                        </div>
                                    </div>

                                    <div className={styles.featuredActions}>
                                        <button
                                            type="button"
                                            className={`${styles.reminderButton} ${isScheduled ? styles.reminderButtonActive : ''}`}
                                            onClick={() => handleToggleReminder(event)}
                                            aria-pressed={isScheduled}
                                        >
                                            {isScheduled ? (
                                                <>
                                                    <FaBell aria-hidden="true" /> Recordado
                                                </>
                                            ) : (
                                                <>
                                                    <FaBellSlash aria-hidden="true" /> Recordarme
                                                </>
                                            )}
                                        </button>
                                        <button
                                            type="button"
                                            className={styles.listenButton}
                                            onClick={handleListen}
                                        >
                                            <FaHeadphones aria-hidden="true" /> Escuchar
                                        </button>
                                    </div>
                                </article>
                            );
                        })}
                    </div>
                </div>
            )}

            {/* ============ CONTENIDO PRINCIPAL ============ */}
            <div className={styles.mainContent}>

                {/* === COLUMNA PRINCIPAL === */}
                <div className={styles.mainColumn}>

                    {/* Vista Día */}
                    {viewMode === 'dia' && (
                        <div className={styles.dayView}>
                            <div className={styles.dayHeader}>
                                <h3 className={styles.dayTitle}>
                                    Programación del {formatDate(selectedDate)}
                                </h3>
                                <span className={styles.eventsCount}>
                                    {dayEvents.length} {dayEvents.length === 1 ? 'evento' : 'eventos'}
                                </span>
                            </div>

                            {dayEvents.length === 0 ? (
                                <div className={styles.noEvents} role="status">
                                    <FaCalendarTimes className={styles.noEventsIcon} aria-hidden="true" />
                                    <h4>No hay eventos programados para este día</h4>
                                    <p>
                                        {anyFilterOff
                                            ? 'Algunos filtros están activos y ocultan resultados.'
                                            : 'Revisa otros días o la programación semanal.'}
                                    </p>
                                    {anyFilterOff && (
                                        <button
                                            type="button"
                                            className={styles.clearFiltersButton}
                                            onClick={clearFilters}
                                        >
                                            Limpiar filtros
                                        </button>
                                    )}
                                </div>
                            ) : (
                                <div className={styles.timeline}>
                                    {dayEvents.map((event) => {
                                        const live = isEventLive(event);
                                        const past = isEventPast(event);
                                        const isScheduled = reminders.has(event.id);
                                        return (
                                            <div
                                                key={event.id}
                                                className={`${styles.timelineEvent} ${past ? styles.pastEvent : ''}`}
                                            >
                                                <div className={styles.eventTimeSlot}>
                                                    <span className={styles.startTime}>
                                                        {formatTime(new Date(event.start))}
                                                    </span>
                                                    <span className={styles.endTime}>
                                                        {formatTime(new Date(event.end))}
                                                    </span>
                                                </div>

                                                <div
                                                    className={`${styles.eventCard} ${live ? styles.live : ''}`}
                                                    style={{ borderLeftColor: getEventTypeColor(event.type) }}
                                                >
                                                    <div className={styles.eventHeader}>
                                                        <div className={styles.eventType}>
                                                            <span
                                                                className={styles.typeBadge}
                                                                style={{ backgroundColor: getEventTypeColor(event.type) }}
                                                            >
                                                                {event.type.toUpperCase()}
                                                            </span>
                                                            {live && (
                                                                <span className={styles.liveBadge}>
                                                                    <FaBroadcastTower aria-hidden="true" />
                                                                    EN VIVO
                                                                </span>
                                                            )}
                                                            {past && !live && (
                                                                <span className={styles.pastBadge}>FINALIZADO</span>
                                                            )}
                                                        </div>
                                                        <span className={styles.sportIcon} aria-hidden="true">
                                                            {getSportIcon(event.sport)}
                                                        </span>
                                                    </div>

                                                    <h4 className={styles.eventTitle}>{event.title}</h4>

                                                    <div className={styles.eventDetails}>
                                                        {event.hosts && (
                                                            <div className={styles.eventHosts}>
                                                                Con: {event.hosts.join(', ')}
                                                            </div>
                                                        )}
                                                        {event.league && (
                                                            <div className={styles.eventLeague}>{event.league}</div>
                                                        )}
                                                        {event.category && (
                                                            <div className={styles.eventCategory}>{event.category}</div>
                                                        )}
                                                    </div>

                                                    <div className={styles.eventActions}>
                                                        <button
                                                            type="button"
                                                            className={`${styles.addCalendarButton} ${isScheduled ? styles.scheduled : ''}`}
                                                            onClick={() => handleToggleReminder(event)}
                                                            aria-pressed={isScheduled}
                                                        >
                                                            {isScheduled ? (
                                                                <>
                                                                    <FaCalendarCheck aria-hidden="true" />
                                                                    AGENDADO
                                                                </>
                                                            ) : (
                                                                <>
                                                                    <FaCalendarPlus aria-hidden="true" />
                                                                    AGENDAR
                                                                </>
                                                            )}
                                                        </button>
                                                        {live && (
                                                            <button
                                                                type="button"
                                                                className={styles.listenNowButton}
                                                                onClick={handleListenNow}
                                                            >
                                                                <FaHeadphones aria-hidden="true" />
                                                                Escuchar Ahora
                                                            </button>
                                                        )}
                                                    </div>
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                            )}
                        </div>
                    )}

                    {/* Vista Semana */}
                    {viewMode === 'semana' && (
                        <div className={styles.weekView}>
                            <div className={styles.weekHeader}>
                                <h3>Programación Semanal</h3>
                            </div>
                            <div className={styles.weekGrid}>
                                {weekDates.map((date, i) => {
                                    const events = getDayEvents(date);
                                    const isToday = date.toDateString() === new Date().toDateString();
                                    const isSelected = date.toDateString() === selectedDate.toDateString();
                                    return (
                                        <button
                                            type="button"
                                            key={i}
                                            className={`${styles.weekDay} ${isToday ? styles.today : ''} ${isSelected ? styles.selected : ''}`}
                                            onClick={() => {
                                                setSelectedDate(date);
                                                setViewMode('dia');
                                            }}
                                        >
                                            <div className={styles.dayHeader}>
                                                <span className={styles.dayName}>
                                                    {date.toLocaleDateString('es-ES', { weekday: 'short' })}
                                                </span>
                                                <span className={styles.dayNumber}>{date.getDate()}</span>
                                            </div>
                                            <div className={styles.dayEvents}>
                                                {events.slice(0, 3).map((event) => (
                                                    <div
                                                        key={event.id}
                                                        className={styles.weekEvent}
                                                        style={{ borderLeftColor: getEventTypeColor(event.type) }}
                                                    >
                                                        <span className={styles.weekEventTime}>
                                                            {formatTime(new Date(event.start))}
                                                        </span>
                                                        <span className={styles.weekEventTitle}>
                                                            {event.title}
                                                        </span>
                                                        {isEventLive(event) && (
                                                            <span className={styles.liveDot} aria-hidden="true" />
                                                        )}
                                                    </div>
                                                ))}
                                                {events.length > 3 && (
                                                    <div className={styles.moreEvents}>
                                                        +{events.length - 3} más
                                                    </div>
                                                )}
                                            </div>
                                        </button>
                                    );
                                })}
                            </div>
                        </div>
                    )}

                    {/* Vista Mes */}
                    {viewMode === 'mes' && (
                        <div className={styles.monthView}>
                            <div className={styles.monthHeader}>
                                <h3>
                                    {selectedDate.toLocaleDateString('es-ES', {
                                        month: 'long',
                                        year: 'numeric',
                                    })}
                                </h3>
                            </div>
                            <div className={styles.calendarGrid}>
                                {['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'].map((d) => (
                                    <div key={d} className={styles.monthWeekday}>{d}</div>
                                ))}
                                {monthGrid.map((date, i) => {
                                    const events = getDayEvents(date);
                                    const isToday = date.toDateString() === new Date().toDateString();
                                    const isSelected = date.toDateString() === selectedDate.toDateString();
                                    const isOtherMonth = date.getMonth() !== monthRef;
                                    return (
                                        <button
                                            type="button"
                                            key={i}
                                            className={`${styles.monthCell} ${isToday ? styles.today : ''} ${isSelected ? styles.selected : ''} ${isOtherMonth ? styles.otherMonth : ''}`}
                                            onClick={() => {
                                                setSelectedDate(date);
                                                setViewMode('dia');
                                            }}
                                        >
                                            <span className={styles.monthCellDay}>{date.getDate()}</span>
                                            {events.length > 0 && (
                                                <div className={styles.monthDots}>
                                                    {events.slice(0, 3).map((e) => (
                                                        <span
                                                            key={e.id}
                                                            className={styles.monthDot}
                                                            style={{ backgroundColor: getEventTypeColor(e.type) }}
                                                        />
                                                    ))}
                                                </div>
                                            )}
                                        </button>
                                    );
                                })}
                            </div>
                        </div>
                    )}
                </div>

                {/* === SIDEBAR === */}
                <aside className={styles.sidebar}>

                    {/* Filtros */}
                    <div className={styles.filtersSection}>
                        <h3 className={styles.sidebarTitle}>
                            <FaCog className={styles.titleIcon} aria-hidden="true" />
                            Filtros
                        </h3>

                        <div className={styles.filterGroup}>
                            <h4>Deportes</h4>
                            {SPORT_FILTERS.map((s) => (
                                <label key={s.id} className={styles.filterCheckbox}>
                                    <input
                                        type="checkbox"
                                        checked={filters.sports[s.id]}
                                        onChange={() => toggleFilter('sports', s.id)}
                                    />
                                    <span>
                                        <span aria-hidden="true">{s.icon}</span> {s.label}
                                    </span>
                                </label>
                            ))}
                        </div>

                        <div className={styles.filterGroup}>
                            <h4>Tipo de Evento</h4>
                            {TYPE_FILTERS.map((t) => (
                                <label key={t.id} className={styles.filterCheckbox}>
                                    <input
                                        type="checkbox"
                                        checked={filters.types[t.id]}
                                        onChange={() => toggleFilter('types', t.id)}
                                    />
                                    <span>
                                        <span aria-hidden="true">{t.icon}</span> {t.label}
                                    </span>
                                </label>
                            ))}
                        </div>

                        <div className={styles.filterGroup}>
                            <h4>Estado</h4>
                            <label className={styles.filterCheckbox}>
                                <input
                                    type="checkbox"
                                    checked={filters.live}
                                    onChange={() => toggleFlag('live')}
                                />
                                <span>🔴 En Vivo</span>
                            </label>
                            <label className={styles.filterCheckbox}>
                                <input
                                    type="checkbox"
                                    checked={filters.upcoming}
                                    onChange={() => toggleFlag('upcoming')}
                                />
                                <span>⏰ Próximos</span>
                            </label>
                            <label className={styles.filterCheckbox}>
                                <input
                                    type="checkbox"
                                    checked={filters.past}
                                    onChange={() => toggleFlag('past')}
                                />
                                <span>✓ Finalizados</span>
                            </label>
                        </div>

                        {anyFilterOff && (
                            <button
                                type="button"
                                className={styles.clearFiltersButton}
                                onClick={clearFilters}
                            >
                                Limpiar filtros
                            </button>
                        )}
                    </div>

                    {/* Recordatorios */}
                    <div className={styles.remindersSection}>
                        <h3 className={styles.sidebarTitle}>
                            <FaBell className={styles.titleIcon} aria-hidden="true" />
                            Mis Recordatorios
                            {reminderEvents.length > 0 && (
                                <span className={styles.remindersCount}>
                                    {reminderEvents.length}
                                </span>
                            )}
                        </h3>

                        {reminderEvents.length === 0 ? (
                            <div className={styles.emptyReminders} role="status">
                                <p>Aún no tienes recordatorios.</p>
                                <p className={styles.emptyRemindersHint}>
                                    Tocá <strong>Recordarme</strong> en cualquier evento para
                                    agregarlo aquí.
                                </p>
                            </div>
                        ) : (
                            <div className={styles.remindersList}>
                                {reminderEvents.map((event) => (
                                    <div key={event.id} className={styles.reminderItem}>
                                        <span className={styles.reminderSport} aria-hidden="true">
                                            {getSportIcon(event.sport)}
                                        </span>
                                        <button
                                            type="button"
                                            className={styles.reminderInfo}
                                            onClick={() => handleGoToEventDay(event)}
                                        >
                                            <span className={styles.reminderTitle}>{event.title}</span>
                                            <span className={styles.reminderTime}>
                                                {formatDate(new Date(event.start))} ·{' '}
                                                {formatTime(new Date(event.start))}
                                            </span>
                                        </button>
                                        <button
                                            type="button"
                                            className={styles.removeReminder}
                                            onClick={() => handleToggleReminder(event)}
                                            aria-label={`Quitar recordatorio de ${event.title}`}
                                        >
                                            <FaTimes />
                                        </button>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>

                    {/* Estadísticas */}
                    <div className={styles.statsSection}>
                        <h3 className={styles.sidebarTitle}>
                            <FaChartBar className={styles.titleIcon} aria-hidden="true" />
                            Estadísticas
                        </h3>
                        <div className={styles.statsGrid}>
                            <div className={styles.statItem}>
                                <span className={styles.statValue}>{dayEvents.length}</span>
                                <span className={styles.statLabel}>Eventos</span>
                            </div>
                            <div className={styles.statItem}>
                                <span className={styles.statValue}>
                                    {schedule.filter(isEventLive).length}
                                </span>
                                <span className={styles.statLabel}>En Vivo</span>
                            </div>
                            <div className={styles.statItem}>
                                <span className={styles.statValue}>{reminderEvents.length}</span>
                                <span className={styles.statLabel}>Recordatorios</span>
                            </div>
                            <div className={styles.statItem}>
                                <span className={styles.statValue}>{featuredEvents.length}</span>
                                <span className={styles.statLabel}>Destacados</span>
                            </div>
                        </div>
                    </div>
                </aside>
            </div>
        </section>
    );
}
