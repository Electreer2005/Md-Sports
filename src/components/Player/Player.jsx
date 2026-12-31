import { useState, useRef, useEffect } from 'react';
import { useAudio } from '../../context/audioContext';
import { toast } from 'sonner';
import styles from './Player.module.css';
import Logo from '../../assets/logo.jpeg';
import {
    FaPlay, FaPause, FaVolumeUp, FaVolumeMute,
    FaExpand, FaCompress, FaPodcast, FaSpinner,
    FaSyncAlt, FaMoon, FaShareAlt,
} from 'react-icons/fa';

const SLEEP_OPTIONS = [0, 15, 30, 60, 90];

export default function Player() {
    const {
        isPlaying,
        isLoading,
        error,
        currentStream,
        volume,
        isMuted,
        metadata,
        togglePlay,
        switchStream,
        setAudioVolume,
        toggleMute,
        streams
    } = useAudio();

    const [isExpanded, setIsExpanded] = useState(false);
    const [sleepMinutes, setSleepMinutes] = useState(0);
    const [audioQuality, setAudioQuality] = useState('high');

    const sleepTimeoutRef = useRef(null);
    const isPlayingRef = useRef(isPlaying);

    /* Ref para el sleep timer: evita que se reinicie al pausar/reanudar */
    useEffect(() => {
        isPlayingRef.current = isPlaying;
    }, [isPlaying]);

    /* 🎧 Stream actual por defecto */
    const currentTrack = metadata || {
        title: "MDsports Radio",
        artist: "Selecciona un stream",
        cover: "📻",
        album: "Radio Online",
        genre: "Deportes",
        bitrate: "128kbps",
        listeners: "0"
    };

    /* 🚀 Cargar stream principal al iniciar */
    useEffect(() => {
        if (!currentStream) {
            switchStream('main');
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [currentStream]);

    /* 🎧 Media Session — controles en pantalla de bloqueo / notificación */
    useEffect(() => {
        if (!('mediaSession' in navigator)) return;

        try {
            navigator.mediaSession.metadata = new MediaMetadata({
                title: currentTrack.title,
                artist: currentTrack.artist,
                album: currentTrack.album || 'Radio Online',
                artwork: [
                    { src: Logo, sizes: '96x96',   type: 'image/jpeg' },
                    { src: Logo, sizes: '128x128', type: 'image/jpeg' },
                    { src: Logo, sizes: '256x256', type: 'image/jpeg' },
                    { src: Logo, sizes: '512x512', type: 'image/jpeg' },
                ],
            });

            navigator.mediaSession.setActionHandler('play',  () => {
                if (!isPlayingRef.current) togglePlay();
            });
            navigator.mediaSession.setActionHandler('pause', () => {
                if (isPlayingRef.current) togglePlay();
            });
            navigator.mediaSession.setActionHandler('stop', () => {
                if (isPlayingRef.current) togglePlay();
            });

            /* Radio en vivo: sin seek */
            navigator.mediaSession.setActionHandler('seekbackward', null);
            navigator.mediaSession.setActionHandler('seekforward',  null);
            navigator.mediaSession.setActionHandler('seekto',       null);
        } catch (err) {
            console.warn('Media Session no soportado completamente', err);
        }
    }, [currentTrack, togglePlay]);

    /* Estado de reproducción → refleja en la notificación */
    useEffect(() => {
        if ('mediaSession' in navigator) {
            navigator.mediaSession.playbackState = isPlaying ? 'playing' : 'paused';
        }
    }, [isPlaying]);

    /* ⏱️ Sleep timer */
    useEffect(() => {
        if (sleepTimeoutRef.current) clearTimeout(sleepTimeoutRef.current);
        if (sleepMinutes <= 0) return;

        sleepTimeoutRef.current = setTimeout(() => {
            if (isPlayingRef.current) togglePlay();
            setSleepMinutes(0);
            toast.info('Sleep timer: radio apagada');
        }, sleepMinutes * 60 * 1000);

        return () => clearTimeout(sleepTimeoutRef.current);
    }, [sleepMinutes, togglePlay]);

    /* 🎚️ Handlers */
    const toggleExpand = () => setIsExpanded(!isExpanded);

    const cycleSleepTimer = () => {
        const idx = SLEEP_OPTIONS.indexOf(sleepMinutes);
        setSleepMinutes(SLEEP_OPTIONS[(idx + 1) % SLEEP_OPTIONS.length]);
    };

    const formatSleepLabel = () => sleepMinutes > 0 ? `${sleepMinutes}m` : '';

    const handleRefresh = () => {
        switchStream(currentStream || 'main');
        toast.info('Reconectando al stream…');
    };

    const handleShare = async () => {
        const data = {
            title: currentTrack.title,
            text: `Escuchando ${currentTrack.title} en Radio Deportiva`,
            url: window.location.href,
        };
        try {
            if (navigator.share) {
                await navigator.share(data);
            } else {
                await navigator.clipboard.writeText(data.url);
                toast.success('Enlace copiado al portapapeles');
            }
        } catch {
            /* usuario canceló el share sheet */
        }
    };

    const changeAudioQuality = () => {
        const qualities = ['low', 'medium', 'high'];
        const currentIndex = qualities.indexOf(audioQuality);
        const nextIndex = (currentIndex + 1) % qualities.length;
        setAudioQuality(qualities[nextIndex]);
    };

    const getQualityLabel = () => {
        const labels = {
            low: 'Baja (64kbps)',
            medium: 'Media (96kbps)',
            high: 'Alta (128kbps)'
        };
        return labels[audioQuality];
    };

    const handleVolumeChange = (e) => {
        setAudioVolume(parseInt(e.target.value));
    };

    const handleStreamChange = (streamKey) => {
        switchStream(streamKey);
    };

    /* 🎨 Render */
    return (
        <div className={`${styles.player} ${isExpanded ? styles.expanded : ''}`}>

            {/* Mini Player */}
            {!isExpanded && (
                <div className={styles.miniPlayer}>
                    <div className={styles.trackInfoMini}>
                        <div className={styles.coverArtMini}>
                            {currentTrack.cover}
                        </div>
                        <div className={styles.trackDetailsMini}>
                            <div className={styles.trackTitleMini}>
                                {currentTrack.title}
                            </div>
                            <div className={styles.trackArtistMini}>
                                {currentTrack.artist}
                            </div>
                        </div>
                    </div>

                    <div className={styles.controlsMini}>
                        {isLoading ? (
                            <div className={styles.loadingSpinner}>
                                <FaSpinner className={styles.spinner} />
                            </div>
                        ) : (
                            <button
                                className={styles.playButtonMini}
                                onClick={togglePlay}
                                disabled={isLoading}
                                aria-label={isPlaying ? 'Pausar' : 'Reproducir'}
                            >
                                {isPlaying ? <FaPause /> : <FaPlay />}
                            </button>
                        )}

                        <button
                            className={styles.expandButton}
                            onClick={toggleExpand}
                            aria-label="Expandir reproductor"
                        >
                            <FaExpand />
                        </button>
                    </div>

                    {error && <div className={styles.errorIndicator}>⚠️</div>}
                </div>
            )}

            {/* Player Expandido */}
            {isExpanded && (
                <div className={styles.expandedPlayer}>

                    {/* Header */}
                    <div className={styles.playerHeader}>
                        <div className={styles.headerLeft}>
                            <span className={styles.liveBadge}>
                                <FaPodcast />
                                EN VIVO
                            </span>
                            <span className={styles.listenersCount}>
                                👥 {currentTrack.listeners} oyentes
                            </span>
                        </div>

                        <div className={styles.headerRight}>
                            <button
                                className={styles.qualityButton}
                                onClick={changeAudioQuality}
                                title="Cambiar calidad de audio"
                            >
                                {getQualityLabel()}
                            </button>
                            <button
                                className={styles.closeButton}
                                onClick={toggleExpand}
                                aria-label="Cerrar reproductor"
                            >
                                <FaCompress />
                            </button>
                        </div>
                    </div>

                    {/* Error */}
                    {error && (
                        <div className={styles.errorMessage}>
                            <span>⚠️ {error}</span>
                            <button
                                onClick={() => switchStream('main')}
                                className={styles.retryButton}
                            >
                                Reintentar
                            </button>
                        </div>
                    )}

                    {/* Contenido principal */}
                    <div className={styles.playerContent}>

                        {/* Selector de Streams */}
                        <div className={styles.streamSelector}>
                            <h3 className={styles.streamSelectorTitle}>Canales Disponibles</h3>
                            <div className={styles.streamButtons}>
                                {streams.map(stream => (
                                    <button
                                        key={stream}
                                        className={`${styles.streamButton} ${currentStream === stream ? styles.active : ''}`}
                                        onClick={() => handleStreamChange(stream)}
                                        disabled={isLoading}
                                    >
                                        {stream === 'main' && '📻'}
                                        {stream === 'sports' && '⚽'}
                                        {stream === 'news' && '📰'}
                                        {stream === 'music' && '🎵'}
                                        {stream.charAt(0).toUpperCase() + stream.slice(1)}
                                    </button>
                                ))}
                            </div>
                        </div>

                        {/* Info de la pista */}
                        <div className={styles.trackSection}>
                            <div className={styles.coverArt}>
                                <div className={styles.coverImage}>{currentTrack.cover}</div>
                                {isPlaying && !isLoading && (
                                    <div className={styles.playingAnimation}>
                                        <span></span><span></span><span></span><span></span>
                                    </div>
                                )}
                                {isLoading && (
                                    <div className={styles.loadingOverlay}>
                                        <FaSpinner className={styles.spinner} />
                                    </div>
                                )}
                            </div>

                            <div className={styles.trackInfo}>
                                <h2 className={styles.trackTitle}>{currentTrack.title}</h2>
                                <p className={styles.trackArtist}>{currentTrack.artist}</p>
                                <div className={styles.trackMeta}>
                                    <span className={styles.trackAlbum}>{currentTrack.album}</span>
                                    <span className={styles.trackGenre}>{currentTrack.genre}</span>
                                    <span className={styles.trackBitrate}>{currentTrack.bitrate}</span>
                                </div>
                                <div className={styles.connectionStatus}>
                                    {isLoading ? (
                                        <span className={styles.connecting}>
                                            <FaSpinner className={styles.spinner} /> Conectando...
                                        </span>
                                    ) : isPlaying ? (
                                        <span className={styles.connected}>● Transmitiendo en vivo</span>
                                    ) : (
                                        <span className={styles.disconnected}>● Pausado</span>
                                    )}
                                </div>
                            </div>
                        </div>

                        {/* Controles principales */}
                        <div className={styles.controlsSection}>
                            <div className={styles.modeControls}>
                                <button
                                    className={`${styles.modeButton} ${sleepMinutes > 0 ? styles.active : ''}`}
                                    onClick={cycleSleepTimer}
                                    aria-label="Temporizador de apagado"
                                    title={
                                        sleepMinutes > 0
                                            ? `Se apaga en ${sleepMinutes} min (click para cambiar)`
                                            : 'Temporizador de apagado'
                                    }
                                >
                                    <FaMoon />
                                    {sleepMinutes > 0 && (
                                        <span className={styles.timerBadge}>{formatSleepLabel()}</span>
                                    )}
                                </button>

                                <button
                                    className={styles.modeButton}
                                    onClick={handleRefresh}
                                    aria-label="Reconectar al stream"
                                    title="Reconectar al stream"
                                    disabled={isLoading}
                                >
                                    <FaSyncAlt className={isLoading ? styles.spinner : ''} />
                                </button>
                            </div>

                            <button
                                className={styles.mainPlayButton}
                                onClick={togglePlay}
                                disabled={isLoading}
                                aria-label={isPlaying ? 'Pausar' : 'Reproducir'}
                            >
                                {isLoading
                                    ? <FaSpinner className={styles.spinner} />
                                    : isPlaying ? <FaPause /> : <FaPlay />}
                            </button>

                            <div className={styles.navigationControls}>
                                <button
                                    className={styles.modeButton}
                                    onClick={handleShare}
                                    aria-label="Compartir"
                                    title="Compartir"
                                >
                                    <FaShareAlt />
                                </button>
                            </div>
                        </div>

                        {/* Volumen */}
                        <div className={styles.volumeSection}>
                            <button
                                className={styles.volumeButton}
                                onClick={toggleMute}
                                aria-label={isMuted ? 'Activar sonido' : 'Silenciar'}
                            >
                                {isMuted || volume === 0 ? <FaVolumeMute /> : <FaVolumeUp />}
                            </button>
                            <div className={styles.volumeSliderContainer}>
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
                                    className={styles.volumeLevel}
                                    style={{ width: `${isMuted ? 0 : volume}%` }}
                                />
                            </div>
                            <span className={styles.volumePercentage}>
                                {isMuted ? '0%' : `${volume}%`}
                            </span>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
