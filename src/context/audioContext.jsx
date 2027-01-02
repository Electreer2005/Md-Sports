import React, { createContext, useContext, useRef, useState, useEffect, useCallback } from 'react';
import { api } from '../services/api'; // misma ruta que en AuthContext

// 📻 Crear contexto de audio
const AudioContext = createContext();

// 🔊 Hook personalizado para consumir el contexto
export const useAudio = () => {
    const context = useContext(AudioContext);
    if (!context) {
        throw new Error('useAudio debe ser usado dentro de un AudioProvider');
    }
    return context;
};

// 🎧 Provider principal
export const AudioProvider = ({ children }) => {
    const audioRef = useRef(new Audio()); // ✅ Crear el audio una sola vez
    const [isPlaying, setIsPlaying] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState(null);
    const [currentStream, setCurrentStream] = useState(null);
    const [volume, setVolume] = useState(80);
    const [isMuted, setIsMuted] = useState(false);
    const [metadata, setMetadata] = useState(null);

    // 🔗 El backend redirige cada canal a STREAM_URL (.env)
    const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:4000/api';
    const streams = ['main', 'sports', 'news', 'music'];
    const covers = { main: '📻', sports: '⚽', news: '📰', music: '🎵' };

    // 🎚️ Inicializar audio y listeners
    useEffect(() => {
        const audio = audioRef.current;
        audio.preload = 'none';
        audio.volume = volume / 100;

        const handleWaiting = () => setIsLoading(true);
        const handleCanPlay = () => setIsLoading(false);
        const handlePlay = () => { setIsPlaying(true); setIsLoading(false); };
        const handlePause = () => setIsPlaying(false);
        const handleEnded = () => setIsPlaying(false);
        const handleError = () => {
            setError('Error al cargar el stream');
            setIsPlaying(false);
            setIsLoading(false);
        };
        const handleVolumeChange = () => {
            setVolume(audio.volume * 100);
            setIsMuted(audio.muted || audio.volume === 0);
        };

        audio.addEventListener('waiting', handleWaiting);
        audio.addEventListener('canplay', handleCanPlay);
        audio.addEventListener('play', handlePlay);
        audio.addEventListener('pause', handlePause);
        audio.addEventListener('ended', handleEnded);
        audio.addEventListener('error', handleError);
        audio.addEventListener('volumechange', handleVolumeChange);

        // 🧹 Limpieza al desmontar
        return () => {
            audio.pause();
            audio.removeAttribute('src');
            audio.removeEventListener('waiting', handleWaiting);
            audio.removeEventListener('canplay', handleCanPlay);
            audio.removeEventListener('play', handlePlay);
            audio.removeEventListener('pause', handlePause);
            audio.removeEventListener('ended', handleEnded);
            audio.removeEventListener('error', handleError);
            audio.removeEventListener('volumechange', handleVolumeChange);
        };
    }, []);

    // 🔁 Cambiar de stream (siempre reconecta, para escuchar el vivo)
    const switchStream = useCallback(async (streamKey) => {
        if (!streams.includes(streamKey)) {
            setError('Stream no disponible');
            return;
        }

        const audio = audioRef.current;
        try {
            setIsLoading(true);
            setError(null);
            audio.src = `${API_URL}/stream/audio/${streamKey}`;
            setCurrentStream(streamKey);
            await audio.play();
        } catch (err) {
            // El navegador bloquea el autoplay y un cambio de canal aborta el anterior
            if (err.name === 'NotAllowedError' || err.name === 'AbortError') return;
            console.error('Error al cambiar stream:', err);
            setError('No se pudo conectar al stream');
        } finally {
            setIsLoading(false);
        }
    }, []);

    // ▶️ Reproducir / Pausar
    const togglePlay = useCallback(async () => {
        const audio = audioRef.current;
        if (audio.paused) {
            await switchStream(currentStream || 'main');
        } else {
            audio.pause();
        }
    }, [currentStream, switchStream]);

    // 🔊 Control de volumen
    const setAudioVolume = (newVolume) => {
        const audio = audioRef.current;
        if (!audio) return;

        const volumeValue = newVolume / 100;
        audio.volume = volumeValue;
        setVolume(newVolume);
        setIsMuted(volumeValue === 0);
    };

    // 🔇 Mute / Unmute
    const toggleMute = () => {
        const audio = audioRef.current;
        if (audio) {
            audio.muted = !audio.muted;
            setIsMuted(audio.muted);
        }
    };

    // 🏷️ Metadatos del backend (se actualizan cada 15 s)
    useEffect(() => {
        if (!currentStream) return;
        let active = true;

        const load = async () => {
            try {
                const data = await api.stream.metadata(currentStream);
                if (active) setMetadata({ ...data, cover: covers[currentStream] });
            } catch (err) {
                console.warn('No se pudo leer la información del stream', err);
            }
        };

        load();
        const interval = setInterval(load, 15000);
        return () => {
            active = false;
            clearInterval(interval);
        };
    }, [currentStream]);

    // 🧩 Contexto expuesto
    const value = {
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
    };

    return (
        <AudioContext.Provider value={value}>
            {children}
        </AudioContext.Provider>
    );
};
