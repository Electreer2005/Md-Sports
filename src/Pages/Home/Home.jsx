import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useAudio } from '../../context/audioContext';
import {
    FaPlay, FaHeadphones, FaCalendarAlt,
    FaBroadcastTower, FaNewspaper, FaFutbol,
    FaChevronRight, FaUsers,
} from 'react-icons/fa';
import styles from './Home.module.css';

const NEWS_ITEMS = [
    'Messi anuncia renovación',
    'Manchester City gana la Premier',
    'Mbappé rumbo al Real Madrid',
];

export default function Home() {
    const navigate = useNavigate();
    const { user } = useAuth();
    const { isPlaying, togglePlay } = useAudio();

    const [currentMatch, setCurrentMatch] = useState(null);
    const [upcomingMatches, setUpcomingMatches] = useState([]);
    const [livePrograms, setLivePrograms] = useState([]);

    /* 📦 Carga inicial de datos (mock) */
    useEffect(() => {
        setCurrentMatch({
            id: 1,
            league: 'Liga Profesional',
            teamA: { name: 'Barcelona', logo: '🔵', score: 2 },
            teamB: { name: 'Real Madrid', logo: '⚪', score: 1 },
            minute: 78,
            status: 'live',
            commentary: 'Gran jugada de ataque por la derecha...',
        });

        setUpcomingMatches([
            { id: 1, teamA: 'Manchester City', teamB: 'Liverpool', date: 'Hoy 16:30', league: 'Premier League' },
            { id: 2, teamA: 'PSG', teamB: 'Bayern Munich', date: 'Mañana 20:00', league: 'Champions League' },
            { id: 3, teamA: 'Juventus', teamB: 'AC Milan', date: 'Dom 18:45', league: 'Serie A' },
        ]);

        setLivePrograms([
            { id: 1, name: 'Titulares Deportivos', host: 'Carlos Ruiz', time: 'AHORA', listeners: '2.4K', isLive: true },
            { id: 2, name: 'Análisis Táctico', host: 'María López', time: '15:00', listeners: '1.8K' },
            { id: 3, name: 'La Tribuna', host: 'Roberto Díaz', time: '17:30', listeners: '3.1K' },
        ]);
    }, []);

    /* ⏱️ Simulación: el minuto avanza cada 30s hasta 90' */
    useEffect(() => {
        if (!currentMatch) return;
        const interval = setInterval(() => {
            setCurrentMatch((prev) => {
                if (!prev || prev.minute >= 90) return prev;
                return { ...prev, minute: prev.minute + 1 };
            });
        }, 30000);
        return () => clearInterval(interval);
    }, [currentMatch?.id]);

    const getMatchStatus = (minute) => {
        if (minute <= 45) return '1° TIEMPO';
        if (minute <= 90) return '2° TIEMPO';
        return 'FINALIZADO';
    };

    /* 🎧 Escuchar en vivo: navega a /live y asegura reproducción */
    const handleListenLive = () => {
        if (!isPlaying) togglePlay();
        navigate('/live');
    };

    return (
        <section className={styles.home}>

            {/* ============ HERO ============ */}
            <header className={styles.hero}>
                <div className={styles.heroContent}>
                    {user?.name && (
                        <p className={styles.heroGreeting}>
                            Hola de nuevo, <strong>{user.name}</strong> 👋
                        </p>
                    )}
                    <h1 className={styles.heroTitle}>
                        Bienvenido a <span className={styles.highlight}>MDsports</span>
                    </h1>
                    <p className={styles.heroSubtitle}>
                        Tu casa del fútbol • Transmisiones en vivo • Análisis exclusivo
                    </p>

                    <div className={styles.heroActions}>
                        <button
                            type="button"
                            className={styles.heroCta}
                            onClick={handleListenLive}
                        >
                            <FaPlay /> Escuchar ahora
                        </button>
                        <button
                            type="button"
                            className={styles.heroSecondary}
                            onClick={() => navigate('/schedule')}
                        >
                            <FaCalendarAlt /> Ver programación
                        </button>
                    </div>

                    <div className={styles.heroStats}>
                        <div className={styles.stat}>
                            <span className={styles.statNumber}>24/7</span>
                            <span className={styles.statLabel}>Cobertura</span>
                        </div>
                        <div className={styles.stat}>
                            <span className={styles.statNumber}>50K+</span>
                            <span className={styles.statLabel}>Oyentes</span>
                        </div>
                        <div className={styles.stat}>
                            <span className={styles.statNumber}>LIVE</span>
                            <span className={styles.statLabel}>Ahora</span>
                        </div>
                    </div>
                </div>
            </header>

            {/* ============ PARTIDO EN VIVO ============ */}
            {currentMatch && (
                <section className={styles.liveMatchSection} aria-labelledby="live-match-title">
                    <div className={styles.sectionHeader}>
                        <h2 id="live-match-title" className={styles.sectionTitle}>
                            <span className={styles.liveIndicator} aria-hidden="true" />
                            PARTIDO EN VIVO
                        </h2>
                        <span className={styles.matchLeagueBadge}>{currentMatch.league}</span>
                    </div>

                    <article className={styles.matchCard}>
                        <div className={styles.teams}>
                            <div className={styles.team}>
                                <span className={styles.teamLogo} aria-hidden="true">{currentMatch.teamA.logo}</span>
                                <span className={styles.teamName}>{currentMatch.teamA.name}</span>
                                <span className={styles.teamScore}>{currentMatch.teamA.score}</span>
                            </div>

                            <div className={styles.matchInfo}>
                                <div className={styles.matchTime}>
                                    <span className={styles.minute} aria-live="polite">{currentMatch.minute}'</span>
                                    <span className={styles.matchStatus}>{getMatchStatus(currentMatch.minute)}</span>
                                </div>
                                <div className={styles.vs}>VS</div>
                            </div>

                            <div className={styles.team}>
                                <span className={styles.teamScore}>{currentMatch.teamB.score}</span>
                                <span className={styles.teamName}>{currentMatch.teamB.name}</span>
                                <span className={styles.teamLogo} aria-hidden="true">{currentMatch.teamB.logo}</span>
                            </div>
                        </div>

                        <div className={styles.matchCommentary}>
                            <p>{currentMatch.commentary}</p>
                        </div>

                        <button
                            type="button"
                            className={`${styles.listenButton} ${isPlaying ? styles.listenButtonPlaying : ''}`}
                            onClick={handleListenLive}
                        >
                            <FaHeadphones />
                            {isPlaying ? 'ESCUCHANDO EN VIVO' : 'ESCUCHAR EN VIVO'}
                        </button>
                    </article>
                </section>
            )}

            {/* ============ CONTENT GRID ============ */}
            <div className={styles.contentGrid}>

                {/* Próximos Partidos */}
                <div className={styles.gridSection}>
                    <div className={styles.gridHeader}>
                        <h3 className={styles.gridTitle}>Próximos Partidos</h3>
                        <Link to="/sports" className={styles.seeMore}>
                            Ver todos <FaChevronRight aria-hidden="true" />
                        </Link>
                    </div>
                    <div className={styles.matchesList}>
                        {upcomingMatches.map((match) => (
                            <Link
                                key={match.id}
                                to="/sports"
                                className={styles.upcomingMatch}
                                aria-label={`${match.teamA} vs ${match.teamB}, ${match.date}`}
                            >
                                <div className={styles.matchDetails}>
                                    <span className={styles.matchTeams}>
                                        {match.teamA} vs {match.teamB}
                                    </span>
                                    <span className={styles.upcomingLeague}>{match.league}</span>
                                </div>
                                <span className={styles.matchDate}>{match.date}</span>
                            </Link>
                        ))}
                    </div>
                </div>

                {/* Programas en vivo */}
                <div className={styles.gridSection}>
                    <div className={styles.gridHeader}>
                        <h3 className={styles.gridTitle}>Programas en Vivo</h3>
                        <Link to="/programs" className={styles.seeMore}>
                            Ver todos <FaChevronRight aria-hidden="true" />
                        </Link>
                    </div>
                    <div className={styles.programsList}>
                        {livePrograms.map((program) => (
                            <Link
                                key={program.id}
                                to="/programs"
                                className={`${styles.programCard} ${program.isLive ? styles.programCardLive : ''}`}
                            >
                                <div className={styles.programInfo}>
                                    <h4 className={styles.programName}>
                                        {program.isLive && (
                                            <span className={styles.programLiveDot} aria-hidden="true" />
                                        )}
                                        {program.name}
                                    </h4>
                                    <p className={styles.programHost}>Con {program.host}</p>
                                </div>
                                <div className={styles.programMeta}>
                                    <span className={`${styles.programTime} ${program.isLive ? styles.programTimeLive : ''}`}>
                                        {program.time}
                                    </span>
                                    <span className={styles.programListeners}>
                                        <FaUsers aria-hidden="true" /> {program.listeners}
                                    </span>
                                </div>
                            </Link>
                        ))}
                    </div>
                </div>

                {/* Acciones rápidas */}
                <div className={styles.gridSection}>
                    <div className={styles.gridHeader}>
                        <h3 className={styles.gridTitle}>Acciones Rápidas</h3>
                    </div>
                    <div className={styles.actionsGrid}>
                        <button
                            type="button"
                            className={styles.actionButton}
                            onClick={() => navigate('/live')}
                        >
                            <FaBroadcastTower className={styles.actionIcon} aria-hidden="true" />
                            <span>Radio en Vivo</span>
                        </button>
                        <button
                            type="button"
                            className={styles.actionButton}
                            onClick={() => navigate('/news')}
                        >
                            <FaNewspaper className={styles.actionIcon} aria-hidden="true" />
                            <span>Noticias</span>
                        </button>
                        <button
                            type="button"
                            className={styles.actionButton}
                            onClick={() => navigate('/sports')}
                        >
                            <FaFutbol className={styles.actionIcon} aria-hidden="true" />
                            <span>Resultados</span>
                        </button>
                        <button
                            type="button"
                            className={styles.actionButton}
                            onClick={() => navigate('/schedule')}
                        >
                            <FaCalendarAlt className={styles.actionIcon} aria-hidden="true" />
                            <span>Calendario</span>
                        </button>
                    </div>
                </div>
            </div>

            {/* ============ NEWS TICKER (FIXED) ============ */}
            <div className={styles.newsTicker} aria-label="Últimas noticias">
                <div className={styles.tickerLabel}>ÚLTIMAS NOTICIAS</div>
                <div className={styles.tickerWrapper}>
                    <div className={styles.tickerContent}>
                        <span className={styles.tickerItem}>
                            {NEWS_ITEMS.map((item, i) => (
                                <span key={i}>• {item} </span>
                            ))}
                        </span>
                        <span className={styles.tickerItem} aria-hidden="true">
                            {NEWS_ITEMS.map((item, i) => (
                                <span key={i}>• {item} </span>
                            ))}
                        </span>
                    </div>
                </div>
            </div>
        </section>
    );
}
