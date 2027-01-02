import { useState, useEffect } from 'react';
import { useAudio } from '../../context/audioContext';
import { toast } from 'sonner';
import styles from './Live.module.css';
import {
    FaPlay, FaPause, FaVolumeUp, FaVolumeMute, FaSpinner,
    FaBroadcastTower, FaUsers, FaShareAlt, FaHeart, FaRegHeart,
    FaPhone, FaComment, FaCalendarAlt, FaChartLine, FaCog,
    FaTimes, FaHeadphones, FaExclamationTriangle, FaSyncAlt,
} from 'react-icons/fa';

const FAVORITE_KEY = 'radio_favorite_main';

const API_URL = import.meta.env.DEV ? 'http://localhost:4000/api' : '/api';

const hora = (date) => date.toLocaleTimeString('es-AR', { hour: '2-digit', minute: '2-digit' });
const ICONOS = { futbol: '⚽', basquet: '🏀', tenis: '🎾', motor: '🏎️', general: '📻' };
const DEPORTES = { futbol: 'Fútbol', basquet: 'Básquet', tenis: 'Tenis', motor: 'Motor', general: 'Deportes' };

export default function Live() {
    /* 🎧 Audio context — fuente de verdad */
    const {
        isPlaying,
        isLoading,
        error,
        volume,
        isMuted,
        metadata,
        currentStream,
        togglePlay,
        setAudioVolume,
        toggleMute,
        switchStream,
    } = useAudio();

    /* 📦 Datos de la programación */
    const [currentProgram, setCurrentProgram] = useState(null);
    const [upcomingBroadcasts, setUpcomingBroadcasts] = useState([]);

    /* 👥 UI */
    const listeners = Number(metadata?.listeners ?? 0);
    const [isLiked, setIsLiked] = useState(false);
    const [showQualityTip, setShowQualityTip] = useState(true);

    /* Programa actual y próximos, actualizados cada minuto */
    useEffect(() => {
        const load = async () => {
            try {
                const res = await fetch(`${API_URL}/schedule`);
                if (!res.ok) return;
                const { events } = await res.json();
                const now = new Date();
                const list = events.map((e) => ({ ...e, start: new Date(e.start), end: new Date(e.end) }));
                const current = list.find((e) => e.start <= now && now < e.end);

                setCurrentProgram({
                    title: current?.title || 'Música y actualidad deportiva',
                    description: 'MDsports Radio, las 24 horas',
                    host: current?.hosts?.join(', ') || 'el equipo de MD Sports',
                    image: ICONOS[current?.sport] || '📻',
                    category: DEPORTES[current?.sport] || 'Deportes',
                    startTime: current ? hora(current.start) : '',
                    endTime: current ? hora(current.end) : '',
                });

                setUpcomingBroadcasts(
                    list.filter((e) => e.start > now).slice(0, 3).map((e) => ({
                        id: e.id,
                        title: e.title,
                        host: e.hosts?.join(', ') || 'Equipo MD Sports',
                        time: `${e.start.toLocaleDateString('es-AR', { weekday: 'short' })} ${hora(e.start)}`,
                        sport: DEPORTES[e.sport] || 'Deportes',
                        type: e.type,
                    }))
                );
            } catch (err) {
                console.warn('No se pudo cargar la programación', err);
            }
        };

        load();
        const interval = setInterval(load, 60000);
        try {
            setIsLiked(localStorage.getItem(FAVORITE_KEY) === 'true');
        } catch { /* storage bloqueado */ }
        return () => clearInterval(interval);
    }, []);

    /* 🎚️ Handlers */
    const handleVolumeChange = (e) => {
        setAudioVolume(parseInt(e.target.value, 10));
    };

    const handleToggleFavorite = () => {
        const next = !isLiked;
        setIsLiked(next);
        try { localStorage.setItem(FAVORITE_KEY, String(next)); } catch { /* noop */ }
        toast.success(next ? 'Agregado a favoritos' : 'Quitado de favoritos');
    };

    const handleShare = async () => {
        const data = {
            title: currentProgram?.title || 'MDsports en Directo',
            text: `Escuchando ${currentProgram?.title || 'MDsports Radio'} en vivo`,
            url: window.location.href,
        };
        try {
            if (navigator.share) {
                await navigator.share(data);
            } else {
                await navigator.clipboard.writeText(data.url);
                toast.success('Enlace copiado al portapapeles');
            }
        } catch { /* usuario canceló el share */ }
    };

    const handleCall = () => {
        toast.info('Líneas abiertas', {
            description: '+1 (555) 123-4567 · Llamadas al aire',
            duration: 4000,
        });
    };

    const handleChat = () => {
        toast.info('Chat en vivo próximamente');
    };

    const handleRetry = () => {
        switchStream(currentStream || 'main');
    };

    const quickActions = [
        { icon: <FaShareAlt />, label: 'Compartir', action: handleShare },
        { icon: isLiked ? <FaHeart /> : <FaRegHeart />, label: 'Favorito', action: handleToggleFavorite, active: isLiked },
        { icon: <FaPhone />, label: 'Llamar', action: handleCall },
        { icon: <FaComment />, label: 'Chat', action: handleChat },
    ];

    return (
        <section className={styles.live}>

            {/* ============ HEADER ============ */}
            <header className={styles.liveHeader}>
                <div className={styles.liveBadge}>
                    <span className={styles.liveDot} aria-hidden="true" />
                    TRANSMISIÓN EN VIVO
                </div>
                <h1 className={styles.liveTitle}>MDsports en Directo</h1>
                <div className={styles.listenersCount}>
                    <FaUsers aria-hidden="true" />
                    {listeners.toLocaleString('es')} oyentes en vivo
                </div>
            </header>

            {/* ============ CONTENIDO ============ */}
            <div className={styles.liveContent}>

                {/* === COLUMNA PRINCIPAL === */}
                <div className={styles.mainColumn}>

                    {/* Programa actual */}
                    <article className={styles.currentProgram}>
                        <div className={styles.programHeader}>
                            <div className={styles.programImage} aria-hidden="true">
                                {currentProgram?.image}
                            </div>
                            <div className={styles.programInfo}>
                                <span className={styles.programCategory}>
                                    {currentProgram?.category}
                                </span>
                                <h2 className={styles.programTitle}>
                                    {currentProgram?.title}
                                </h2>
                                <p className={styles.programHost}>
                                    Con {currentProgram?.host}
                                </p>
                            </div>
                        </div>

                        <p className={styles.programDescription}>
                            {currentProgram?.description}
                        </p>

                        <div className={styles.programSchedule}>
                            <span className={styles.scheduleTime}>
                                {currentProgram?.startTime ? `${currentProgram.startTime} - ${currentProgram.endTime}` : '24 horas'}
                            </span>
                        </div>
                    </article>

                    {/* Reproductor (SINCRONIZADO con el Player global) */}
                    <div className={styles.audioPlayer}>

                        {/* Error */}
                        {error && (
                            <div className={styles.errorBanner} role="alert">
                                <span className={styles.errorText}>
                                    <FaExclamationTriangle aria-hidden="true" />
                                    {error}
                                </span>
                                <button
                                    type="button"
                                    className={styles.retryButton}
                                    onClick={handleRetry}
                                >
                                    <FaSyncAlt /> Reintentar
                                </button>
                            </div>
                        )}

                        {/* Ahora sonando (metadata del stream) */}
                        {metadata && (
                            <div className={styles.nowPlaying}>
                                <FaBroadcastTower aria-hidden="true" />
                                <span className={styles.nowPlayingLabel}>Ahora:</span>
                                <strong className={styles.nowPlayingTitle}>
                                    {metadata.title}
                                </strong>
                                {metadata.artist && metadata.artist !== 'Selecciona un stream' && (
                                    <span className={styles.nowPlayingArtist}>
                                        · {metadata.artist}
                                    </span>
                                )}
                            </div>
                        )}

                        <div className={styles.playerControls}>
                            <button
                                type="button"
                                className={`${styles.playButton} ${isPlaying ? styles.playing : ''}`}
                                onClick={togglePlay}
                                disabled={isLoading}
                                aria-label={isPlaying ? 'Pausar' : 'Reproducir'}
                            >
                                {isLoading ? (
                                    <>
                                        <FaSpinner className={styles.spinner} />
                                        <span>CONECTANDO...</span>
                                    </>
                                ) : isPlaying ? (
                                    <>
                                        <FaPause className={styles.buttonIcon} />
                                        <span>PAUSAR</span>
                                    </>
                                ) : (
                                    <>
                                        <FaPlay className={styles.buttonIcon} />
                                        <span>ESCUCHAR</span>
                                    </>
                                )}
                            </button>

                            <div className={styles.volumeControl}>
                                <button
                                    type="button"
                                    className={styles.volumeButton}
                                    onClick={toggleMute}
                                    aria-label={isMuted ? 'Activar sonido' : 'Silenciar'}
                                >
                                    {isMuted || volume === 0
                                        ? <FaVolumeMute />
                                        : <FaVolumeUp />}
                                </button>

                                <div className={styles.volumeSliderWrapper}>
                                    <input
                                        type="range"
                                        min="0"
                                        max="100"
                                        value={isMuted ? 0 : volume}
                                        onChange={handleVolumeChange}
                                        className={styles.volumeSlider}
                                        aria-label="Control de volumen"
                                    />
                                    <div
                                        className={styles.volumeSliderFill}
                                        style={{ width: `${isMuted ? 0 : volume}%` }}
                                    />
                                </div>

                                <span className={styles.volumeValue}>
                                    {isMuted ? '0' : volume}%
                                </span>
                            </div>
                        </div>

                        <div className={styles.playerStatus}>
                            <div className={`${styles.status} ${isPlaying ? styles.liveStatus : styles.idle}`}>
                                {isLoading ? (
                                    <>
                                        <FaSpinner className={styles.spinner} />
                                        CONECTANDO
                                    </>
                                ) : isPlaying ? (
                                    <>
                                        <span className={styles.statusDotLive} aria-hidden="true" />
                                        TRANSMITIENDO
                                    </>
                                ) : (
                                    <>
                                        <span className={styles.statusDotIdle} aria-hidden="true" />
                                        EN PAUSA
                                    </>
                                )}
                            </div>

                            {/* Buffer solo visible mientras carga o reproduciendo */}
                            {(isLoading || isPlaying) && (
                                <div className={styles.bufferIndicator} aria-hidden="true">
                                    <div
                                        className={
                                            `${styles.bufferBar} ` +
                                            (isLoading ? styles.bufferBarLoading : styles.bufferBarConnected)
                                        }
                                    />
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Acciones rápidas */}
                    <div className={styles.quickActions}>
                        <h3 className={styles.actionsTitle}>Acciones Rápidas</h3>
                        <div className={styles.actionsGrid}>
                            {quickActions.map((action, index) => (
                                <button
                                    key={index}
                                    type="button"
                                    className={`${styles.actionButton} ${action.active ? styles.actionButtonActive : ''}`}
                                    onClick={action.action}
                                    aria-pressed={action.active !== undefined ? action.active : undefined}
                                >
                                    <span className={styles.actionIcon}>{action.icon}</span>
                                    <span className={styles.actionLabel}>{action.label}</span>
                                </button>
                            ))}
                        </div>
                    </div>
                </div>

                {/* === SIDEBAR === */}
                <aside className={styles.sidebar}>

                    {/* Próximas transmisiones */}
                    <div className={styles.upcomingSection}>
                        <h3 className={styles.sidebarTitle}>
                            <FaCalendarAlt className={styles.titleIcon} aria-hidden="true" />
                            Próximas Transmisiones
                        </h3>
                        <div className={styles.upcomingList}>
                            {upcomingBroadcasts.map((broadcast) => (
                                <div key={broadcast.id} className={styles.upcomingItem}>
                                    <div className={styles.upcomingInfo}>
                                        <h4 className={styles.upcomingTitle}>
                                            {broadcast.title}
                                        </h4>
                                        <p className={styles.upcomingHost}>
                                            {broadcast.host}
                                        </p>
                                        <div className={styles.upcomingMeta}>
                                            <span className={styles.upcomingSport}>
                                                {broadcast.sport}
                                            </span>
                                            <span className={styles.upcomingType}>
                                                {broadcast.type}
                                            </span>
                                        </div>
                                    </div>
                                    <div className={styles.upcomingTime}>
                                        {broadcast.time}
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Estadísticas en vivo */}
                    <div className={styles.statsSection}>
                        <h3 className={styles.sidebarTitle}>
                            <FaChartLine className={styles.titleIcon} aria-hidden="true" />
                            Estadísticas en Vivo
                        </h3>
                        <div className={styles.statsGrid}>
                            <div className={styles.statItem}>
                                <span className={styles.statValue}>
                                    {listeners.toLocaleString('es')}
                                </span>
                                <span className={styles.statLabel}>Oyentes</span>
                            </div>
                            <div className={styles.statItem}>
                                <span className={styles.statValue}>89%</span>
                                <span className={styles.statLabel}>Calidad Audio</span>
                            </div>
                            <div className={styles.statItem}>
                                <span className={styles.statValue}>45</span>
                                <span className={styles.statLabel}>Países</span>
                            </div>
                            <div className={styles.statItem}>
                                <span className={styles.statValue}>0.2s</span>
                                <span className={styles.statLabel}>Retraso</span>
                            </div>
                        </div>
                    </div>

                    {/* Información técnica */}
                    <div className={styles.techInfo}>
                        <h3 className={styles.sidebarTitle}>
                            <FaCog className={styles.titleIcon} aria-hidden="true" />
                            Información Técnica
                        </h3>
                        <div className={styles.techList}>
                            <div className={styles.techItem}>
                                <span>Formato</span>
                                <span>{metadata?.bitrate || 'MP3 128kbps'}</span>
                            </div>
                            <div className={styles.techItem}>
                                <span>Frecuencia</span>
                                <span>44.1 kHz</span>
                            </div>
                            <div className={styles.techItem}>
                                <span>Servidor</span>
                                <span>NYC-01</span>
                            </div>
                            <div className={styles.techItem}>
                                <span>Estado</span>
                                <span className={styles.statusOnline}>● En Línea</span>
                            </div>
                        </div>
                    </div>
                </aside>
            </div>

            {/* ============ CALIDAD (dismissible) ============ */}
            {showQualityTip && (
                <div className={styles.qualityNotification} role="status">
                    <div className={styles.qualityInfo}>
                        <FaHeadphones className={styles.qualityIcon} aria-hidden="true" />
                        <span>Disfruta de la mejor calidad de audio. Recomendamos usar auriculares.</span>
                    </div>
                    <button
                        type="button"
                        className={styles.dismissBtn}
                        onClick={() => setShowQualityTip(false)}
                        aria-label="Cerrar aviso"
                    >
                        <FaTimes />
                    </button>
                </div>
            )}
        </section>
    );
}
