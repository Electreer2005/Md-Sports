import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAudio } from '../../context/audioContext';
import { toast } from 'sonner';
import styles from './Sports.module.css';
import {
    FaFire, FaNewspaper, FaTrophy, FaChartBar, FaClock,
    FaHeadphones, FaInfoCircle, FaChevronRight,
} from 'react-icons/fa';

const SPORTS = [
    { id: 'futbol',  name: 'Fútbol',    icon: '⚽' },
    { id: 'basquet', name: 'Básquetbol', icon: '🏀' },
    { id: 'tenis',   name: 'Tenis',     icon: '🎾' },
    { id: 'beisbol', name: 'Béisbol',   icon: '⚾' },
    { id: 'motor',   name: 'Motor',     icon: '🏎️' },
    { id: 'otros',   name: 'Otros',     icon: '🏆' },
];

export default function Sports() {
    const navigate = useNavigate();
    const { isPlaying, togglePlay } = useAudio();

    const [activeSport, setActiveSport] = useState('futbol');
    const [featuredMatches, setFeaturedMatches] = useState([]);
    const [sportsNews, setSportsNews] = useState([]);
    const [leagues, setLeagues] = useState([]);

    /* 📦 Datos mock */
    useEffect(() => {
        setFeaturedMatches([
            {
                id: 1,
                league: 'Liga Profesional',
                teamA: { name: 'Barcelona', logo: '🔵', score: 2 },
                teamB: { name: 'Real Madrid', logo: '⚪', score: 1 },
                status: 'live',
                minute: 78,
                date: 'Hoy 15:00',
                sport: 'futbol',
            },
            {
                id: 2,
                league: 'NBA',
                teamA: { name: 'Lakers', logo: '🟣', score: 98 },
                teamB: { name: 'Warriors', logo: '🔵', score: 102 },
                status: 'finished',
                date: 'Ayer',
                sport: 'basquet',
            },
            {
                id: 3,
                league: 'Wimbledon',
                teamA: { name: 'Djokovic', logo: '🇷🇸', score: 3 },
                teamB: { name: 'Alcaraz', logo: '🇪🇸', score: 2 },
                status: 'upcoming',
                date: 'Mañana 14:30',
                sport: 'tenis',
            },
        ]);

        setSportsNews([
            {
                id: 1,
                title: 'Messi gana su octavo Balón de Oro',
                excerpt: 'El astro argentino hace historia nuevamente en el mundo del fútbol...',
                image: '📰',
                category: 'Fútbol',
                date: 'Hace 2 horas',
                sport: 'futbol',
            },
            {
                id: 2,
                title: 'Nuevo récord en la NBA',
                excerpt: 'Los Celtics establecen nueva marca de triples en una temporada...',
                image: '🏀',
                category: 'Básquetbol',
                date: 'Hace 5 horas',
                sport: 'basquet',
            },
            {
                id: 3,
                title: 'Gran Premio de Mónaco',
                excerpt: 'Preparativos finales para la carrera más emblemática del calendario...',
                image: '🏎️',
                category: 'Motor',
                date: 'Hace 1 día',
                sport: 'motor',
            },
        ]);

        setLeagues([
            { id: 1, name: 'Liga Profesional', country: 'Argentina', sport: 'futbol', matches: 128 },
            { id: 2, name: 'Premier League', country: 'Inglaterra', sport: 'futbol', matches: 380 },
            { id: 3, name: 'Champions League', country: 'Europa', sport: 'futbol', matches: 125 },
            { id: 4, name: 'NBA', country: 'USA', sport: 'basquet', matches: 1230 },
            { id: 5, name: 'Wimbledon', country: 'Reino Unido', sport: 'tenis', matches: 127 },
        ]);
    }, []);

    /* ⏱️ Minuto del partido en vivo avanza cada 30s */
    useEffect(() => {
        const interval = setInterval(() => {
            setFeaturedMatches((prev) =>
                prev.map((m) =>
                    m.status === 'live' && m.minute < 90
                        ? { ...m, minute: m.minute + 1 }
                        : m
                )
            );
        }, 30000);
        return () => clearInterval(interval);
    }, []);

    /* 🔍 Filtrado */
    const filteredMatches = featuredMatches.filter(
        (m) => activeSport === 'todos' || m.sport === activeSport
    );
    const filteredNews = sportsNews.filter(
        (n) => activeSport === 'todos' || n.sport === activeSport
    );
    const filteredLeagues = leagues.filter(
        (l) => activeSport === 'todos' || l.sport === activeSport
    );

    const getStatusBadge = (status) => {
        switch (status) {
            case 'live':
                return { text: 'EN VIVO', class: styles.live };
            case 'finished':
                return { text: 'FINALIZADO', class: styles.finished };
            case 'upcoming':
                return { text: 'PRÓXIMO', class: styles.upcoming };
            default:
                return { text: 'PROGRAMADO', class: styles.upcoming };
        }
    };

    /* 🎧 Handlers */
    const handleListen = () => {
        if (!isPlaying) togglePlay();
        navigate('/live');
    };

    const handleDetails = (match) => {
        toast.info(`${match.teamA.name} ${match.teamA.score} - ${match.teamB.score} ${match.teamB.name}`, {
            description: `${match.league} · ${match.date}`,
            duration: 4000,
        });
    };

    const handleReadMore = () => {
        navigate('/news');
    };

    const currentSportName = activeSport === 'todos'
        ? 'todos los deportes'
        : SPORTS.find((s) => s.id === activeSport)?.name || activeSport;

    return (
        <section className={styles.sports}>

            {/* ============ HEADER ============ */}
            <header className={styles.sportsHeader}>
                <h1 className={styles.title}>Deportes</h1>
                <p className={styles.subtitle}>
                    Sigue toda la acción deportiva en MDsports
                </p>
            </header>

            {/* ============ FILTROS ============ */}
            <div className={styles.sportsFilter}>
                <div
                    className={styles.filterContainer}
                    role="tablist"
                    aria-label="Filtrar por deporte"
                >
                    <button
                        type="button"
                        className={`${styles.filterButton} ${activeSport === 'todos' ? styles.active : ''}`}
                        onClick={() => setActiveSport('todos')}
                        aria-pressed={activeSport === 'todos'}
                    >
                        <FaTrophy className={styles.filterIcon} aria-hidden="true" />
                        Todos
                    </button>

                    {SPORTS.map((sport) => (
                        <button
                            key={sport.id}
                            type="button"
                            className={`${styles.filterButton} ${activeSport === sport.id ? styles.active : ''}`}
                            onClick={() => setActiveSport(sport.id)}
                            aria-pressed={activeSport === sport.id}
                        >
                            <span className={styles.filterEmoji} aria-hidden="true">
                                {sport.icon}
                            </span>
                            {sport.name}
                        </button>
                    ))}
                </div>
            </div>

            {/* ============ CONTENIDO ============ */}
            <div className={styles.sportsContent}>

                {/* === COLUMNA PRINCIPAL === */}
                <div className={styles.mainColumn}>

                    {/* Partidos Destacados */}
                    <div className={styles.featuredSection}>
                        <div className={styles.sectionHeader}>
                            <h2 className={styles.sectionTitle}>
                                <FaFire className={styles.titleIcon} aria-hidden="true" />
                                Partidos Destacados
                            </h2>
                            <span className={styles.sectionCount}>
                                {filteredMatches.length} {filteredMatches.length === 1 ? 'evento' : 'eventos'}
                            </span>
                        </div>

                        {filteredMatches.length === 0 ? (
                            <div className={styles.emptyState} role="status">
                                <FaInfoCircle aria-hidden="true" />
                                <p>No hay partidos disponibles para {currentSportName}.</p>
                            </div>
                        ) : (
                            <div className={styles.matchesGrid}>
                                {filteredMatches.map((match) => {
                                    const status = getStatusBadge(match.status);
                                    return (
                                        <article key={match.id} className={styles.matchCard}>
                                            <div className={styles.matchHeader}>
                                                <span className={styles.matchLeague}>
                                                    {match.league}
                                                </span>
                                                <span className={`${styles.matchStatus} ${status.class}`}>
                                                    {match.status === 'live' && (
                                                        <span className={styles.liveDot} aria-hidden="true" />
                                                    )}
                                                    {status.text}
                                                    {match.status === 'live' && ` · ${match.minute}'`}
                                                </span>
                                            </div>

                                            <div className={styles.teams}>
                                                <div className={styles.team}>
                                                    <span className={styles.teamLogo} aria-hidden="true">
                                                        {match.teamA.logo}
                                                    </span>
                                                    <span className={styles.teamName}>
                                                        {match.teamA.name}
                                                    </span>
                                                    <span className={styles.teamScore}>
                                                        {match.teamA.score}
                                                    </span>
                                                </div>

                                                <div className={styles.vs} aria-hidden="true">VS</div>

                                                <div className={styles.team}>
                                                    <span className={styles.teamScore}>
                                                        {match.teamB.score}
                                                    </span>
                                                    <span className={styles.teamName}>
                                                        {match.teamB.name}
                                                    </span>
                                                    <span className={styles.teamLogo} aria-hidden="true">
                                                        {match.teamB.logo}
                                                    </span>
                                                </div>
                                            </div>

                                            <div className={styles.matchFooter}>
                                                <span className={styles.matchDate}>
                                                    {match.date}
                                                </span>
                                                {match.status === 'live' ? (
                                                    <button
                                                        type="button"
                                                        className={styles.actionButton}
                                                        onClick={handleListen}
                                                    >
                                                        <FaHeadphones aria-hidden="true" />
                                                        ESCUCHAR
                                                    </button>
                                                ) : (
                                                    <button
                                                        type="button"
                                                        className={`${styles.actionButton} ${styles.actionButtonSecondary}`}
                                                        onClick={() => handleDetails(match)}
                                                    >
                                                        <FaInfoCircle aria-hidden="true" />
                                                        DETALLES
                                                    </button>
                                                )}
                                            </div>
                                        </article>
                                    );
                                })}
                            </div>
                        )}
                    </div>

                    {/* Noticias Deportivas */}
                    <div className={styles.newsSection}>
                        <div className={styles.sectionHeader}>
                            <h2 className={styles.sectionTitle}>
                                <FaNewspaper className={styles.titleIcon} aria-hidden="true" />
                                Últimas Noticias
                            </h2>
                        </div>

                        {filteredNews.length === 0 ? (
                            <div className={styles.emptyState} role="status">
                                <FaInfoCircle aria-hidden="true" />
                                <p>No hay noticias recientes de {currentSportName}.</p>
                            </div>
                        ) : (
                            <div className={styles.newsGrid}>
                                {filteredNews.map((news) => (
                                    <article key={news.id} className={styles.newsCard}>
                                        <div className={styles.newsImage} aria-hidden="true">
                                            {news.image}
                                        </div>
                                        <div className={styles.newsContent}>
                                            <div className={styles.newsMeta}>
                                                <span className={styles.newsCategory}>
                                                    {news.category}
                                                </span>
                                                <span className={styles.newsDate}>
                                                    {news.date}
                                                </span>
                                            </div>
                                            <h3 className={styles.newsTitle}>
                                                {news.title}
                                            </h3>
                                            <p className={styles.newsExcerpt}>
                                                {news.excerpt}
                                            </p>
                                            <button
                                                type="button"
                                                className={styles.readMore}
                                                onClick={handleReadMore}
                                            >
                                                Leer más
                                                <FaChevronRight aria-hidden="true" />
                                            </button>
                                        </div>
                                    </article>
                                ))}
                            </div>
                        )}
                    </div>
                </div>

                {/* === SIDEBAR === */}
                <aside className={styles.sidebar}>

                    {/* Ligas y Torneos */}
                    <div className={styles.leaguesSection}>
                        <h3 className={styles.sidebarTitle}>
                            <FaTrophy className={styles.titleIcon} aria-hidden="true" />
                            Ligas &amp; Torneos
                        </h3>
                        {filteredLeagues.length === 0 ? (
                            <div className={styles.emptyStateSmall}>
                                <p>Sin ligas registradas para {currentSportName}.</p>
                            </div>
                        ) : (
                            <div className={styles.leaguesList}>
                                {filteredLeagues.map((league) => (
                                    <div key={league.id} className={styles.leagueItem}>
                                        <div className={styles.leagueInfo}>
                                            <h4 className={styles.leagueName}>
                                                {league.name}
                                            </h4>
                                            <span className={styles.leagueCountry}>
                                                {league.country}
                                            </span>
                                        </div>
                                        <div className={styles.leagueStats}>
                                            <span className={styles.matchesCount}>
                                                {league.matches}
                                            </span>
                                            <span className={styles.matchesLabel}>
                                                partidos
                                            </span>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>

                    {/* Estadísticas Rápidas */}
                    <div className={styles.statsSection}>
                        <h3 className={styles.sidebarTitle}>
                            <FaChartBar className={styles.titleIcon} aria-hidden="true" />
                            Estadísticas
                        </h3>
                        <div className={styles.statsGrid}>
                            <div className={styles.statCard}>
                                <span className={styles.statValue}>156</span>
                                <span className={styles.statLabel}>Partidos Hoy</span>
                            </div>
                            <div className={styles.statCard}>
                                <span className={styles.statValue}>24</span>
                                <span className={styles.statLabel}>En Vivo</span>
                            </div>
                            <div className={styles.statCard}>
                                <span className={styles.statValue}>89</span>
                                <span className={styles.statLabel}>Deportes</span>
                            </div>
                            <div className={styles.statCard}>
                                <span className={styles.statValue}>45K</span>
                                <span className={styles.statLabel}>Oyentes</span>
                            </div>
                        </div>
                    </div>

                    {/* Próximos Eventos */}
                    <div className={styles.eventsSection}>
                        <h3 className={styles.sidebarTitle}>
                            <FaClock className={styles.titleIcon} aria-hidden="true" />
                            Próximos Eventos
                        </h3>
                        <div className={styles.eventsList}>
                            <div className={styles.eventItem}>
                                <div className={styles.eventTime}>
                                    <span>16:30</span>
                                    <span>Hoy</span>
                                </div>
                                <div className={styles.eventInfo}>
                                    <span className={styles.eventSport}>⚽ Fútbol</span>
                                    <span className={styles.eventName}>Boca vs River</span>
                                </div>
                            </div>
                            <div className={styles.eventItem}>
                                <div className={styles.eventTime}>
                                    <span>20:00</span>
                                    <span>Hoy</span>
                                </div>
                                <div className={styles.eventInfo}>
                                    <span className={styles.eventSport}>🏀 Básquet</span>
                                    <span className={styles.eventName}>NBA Finals</span>
                                </div>
                            </div>
                            <div className={styles.eventItem}>
                                <div className={styles.eventTime}>
                                    <span>14:00</span>
                                    <span>Mañana</span>
                                </div>
                                <div className={styles.eventInfo}>
                                    <span className={styles.eventSport}>🎾 Tenis</span>
                                    <span className={styles.eventName}>Roland Garros</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </aside>
            </div>
        </section>
    );
}
