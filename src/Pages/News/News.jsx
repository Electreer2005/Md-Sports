import { useState, useEffect } from 'react';
import { toast } from 'sonner';
import styles from './News.module.css';
import {
    FaFire, FaNewspaper, FaEnvelope, FaChartBar, FaBookmark, FaRegBookmark,
    FaShareAlt, FaClock, FaInfoCircle, FaFacebook, FaTwitter, FaInstagram,
    FaYoutube, FaGlobe, FaTimes, FaChevronRight, FaBookOpen,
} from 'react-icons/fa';

const SAVED_KEY = 'radio_saved_news';

const CATEGORIES = [
    { id: 'todas',          name: 'Todas las Noticias', icon: '📰' },
    { id: 'futbol',         name: 'Fútbol',             icon: '⚽' },
    { id: 'basquet',        name: 'Básquetbol',         icon: '🏀' },
    { id: 'tenis',          name: 'Tenis',              icon: '🎾' },
    { id: 'motor',          name: 'Motor',              icon: '🏎️' },
    { id: 'transferencias', name: 'Transferencias',     icon: '🔄' },
    { id: 'selecciones',    name: 'Selecciones',        icon: '🌍' },
    { id: 'atletismo',      name: 'Atletismo',          icon: '⚡' },
];

const CATEGORY_COLORS = {
    futbol:         '#4CAF50',
    basquet:        '#FF9800',
    tenis:          '#2196F3',
    motor:          '#F44336',
    transferencias: '#9C27B0',
    selecciones:    '#795548',
    atletismo:      '#607D8B',
};

const SOCIAL_LINKS = [
    { id: 'facebook',  label: 'Facebook',  icon: <FaFacebook  />, url: 'https://facebook.com/MDsports' },
    { id: 'twitter',   label: 'Twitter',   icon: <FaTwitter   />, url: 'https://twitter.com/MDsports'  },
    { id: 'instagram', label: 'Instagram', icon: <FaInstagram />, url: 'https://instagram.com/MDsports' },
    { id: 'youtube',   label: 'YouTube',   icon: <FaYoutube   />, url: 'https://youtube.com/@MDsports'  },
];

export default function News() {
    const [activeCategory, setActiveCategory] = useState('todas');
    const [featuredNews, setFeaturedNews] = useState(null);
    const [news, setNews] = useState([]);
    const [trendingNews, setTrendingNews] = useState([]);

    const [email, setEmail] = useState('');
    const [readingNews, setReadingNews] = useState(null);
    const [savedIds, setSavedIds] = useState(() => {
        try {
            return new Set(JSON.parse(localStorage.getItem(SAVED_KEY) || '[]'));
        } catch {
            return new Set();
        }
    });

    /* 📦 Datos mock */
    useEffect(() => {
        setFeaturedNews({
            id: 1,
            title: 'Messi gana su octavo Balón de Oro y hace historia en el fútbol mundial',
            excerpt: 'El astro argentino supera todas las marcas y se consolida como el mejor jugador de todos los tiempos tras una temporada espectacular.',
            image: '🏆',
            category: 'futbol',
            author: 'Carlos Ruiz',
            date: 'Hace 2 horas',
            readTime: '4 min',
            isBreaking: true,
            tags: ['Balón de Oro', 'Messi', 'Historia'],
        });

        setNews([
            {
                id: 1,
                title: 'Argentina confirma su squad para las Eliminatorias',
                excerpt: 'Scaloni anuncia la lista de convocados con algunas sorpresas incluídas.',
                image: '🇦🇷',
                category: 'selecciones',
                author: 'Ana Martínez',
                date: 'Hace 1 hora',
                readTime: '3 min',
                isBreaking: false,
                tags: ['Argentina', 'Eliminatorias', 'Scaloni'],
            },
            {
                id: 2,
                title: 'Los Lakers derrotan a Warriors en clásico de la NBA',
                excerpt: 'Partidazo en el Staples Center con LeBron James como figura destacada.',
                image: '🏀',
                category: 'basquet',
                author: 'Pedro Gómez',
                date: 'Hace 3 horas',
                readTime: '5 min',
                isBreaking: true,
                tags: ['NBA', 'Lakers', 'Warriors'],
            },
            {
                id: 3,
                title: 'Nuevo récord mundial en los 100 metros lisos',
                excerpt: 'Atleta jamaiquino establece nueva marca histórica en el campeonato mundial.',
                image: '⚡',
                category: 'atletismo',
                author: 'Laura Fernández',
                date: 'Hace 4 horas',
                readTime: '2 min',
                isBreaking: false,
                tags: ['Atletismo', 'Récord', '100m'],
            },
            {
                id: 4,
                title: 'Manchester City busca refuerzo de lujo para el mercado de invierno',
                excerpt: 'El club inglés ya negocia con uno de los mediocampistas más cotizados de Europa.',
                image: '🔵',
                category: 'transferencias',
                author: 'Roberto Díaz',
                date: 'Hace 5 horas',
                readTime: '4 min',
                isBreaking: false,
                tags: ['Manchester City', 'Mercado', 'Refuerzos'],
            },
            {
                id: 5,
                title: 'Gran Premio de Brasil: Horarios y dónde ver la carrera',
                excerpt: 'Todo lo que necesitas saber sobre el próximo evento de Fórmula 1.',
                image: '🏎️',
                category: 'motor',
                author: 'Javier Méndez',
                date: 'Hace 6 horas',
                readTime: '3 min',
                isBreaking: false,
                tags: ['Fórmula 1', 'Brasil', 'Horarios'],
            },
            {
                id: 6,
                title: 'Nadal confirma su participación en el Abierto de Australia',
                excerpt: 'El español vuelve a las canchas tras su recuperación de lesión.',
                image: '🎾',
                category: 'tenis',
                author: 'Sofía Castro',
                date: 'Hace 7 horas',
                readTime: '2 min',
                isBreaking: false,
                tags: ['Nadal', 'Australia', 'Tenis'],
            },
        ]);

        setTrendingNews([
            { id: 1, title: 'Mbappé renueva con el PSG',           position: 1, category: 'futbol' },
            { id: 2, title: 'Nuevo estadio para Boca Juniors',     position: 2, category: 'futbol' },
            { id: 3, title: 'Cambio de entrenador en el Barcelona', position: 3, category: 'futbol' },
            { id: 4, title: 'Récord de audiencia en la NBA',        position: 4, category: 'basquet' },
            { id: 5, title: 'Nuevo patrocinador para la F1',        position: 5, category: 'motor' },
        ]);
    }, []);

    /* 🔍 Filtrado + helpers */
    const filteredNews =
        activeCategory === 'todas'
            ? news
            : news.filter((item) => item.category === activeCategory);

    const getCategory = (id) =>
        CATEGORIES.find((c) => c.id === id) || { id, name: id, icon: '📰' };

    const getCategoryColor = (category) => CATEGORY_COLORS[category] || '#FFD700';

    const currentCategoryName =
        CATEGORIES.find((c) => c.id === activeCategory)?.name || activeCategory;

    /* 🎚️ Handlers */
    const handleOpenNews = (item) => setReadingNews(item);
    const handleCloseNews = () => setReadingNews(null);

    const handleSave = (item) => {
        setSavedIds((prev) => {
            const next = new Set(prev);
            if (next.has(item.id)) {
                next.delete(item.id);
                toast.info('Nota quitada de guardadas');
            } else {
                next.add(item.id);
                toast.success('Nota guardada para después');
            }
            try {
                localStorage.setItem(SAVED_KEY, JSON.stringify([...next]));
            } catch { /* storage bloqueado */ }
            return next;
        });
    };

    const handleShare = async (item) => {
        const data = {
            title: item.title,
            text: item.excerpt,
            url: window.location.href,
        };
        try {
            if (navigator.share) {
                await navigator.share(data);
            } else {
                await navigator.clipboard.writeText(`${data.title} — ${data.url}`);
                toast.success('Enlace copiado al portapapeles');
            }
        } catch { /* usuario canceló */ }
    };

    const handleSubscribe = (e) => {
        e.preventDefault();
        const trimmed = email.trim();

        if (!trimmed) {
            toast.error('Ingresá tu correo');
            return;
        }
        if (!/\S+@\S+\.\S+/.test(trimmed)) {
            toast.error('Correo inválido');
            return;
        }

        // TODO: POST /api/newsletter/subscribe
        toast.success('¡Suscripción confirmada!', {
            description: `Te enviaremos las noticias a ${trimmed}`,
        });
        setEmail('');
    };

    const handleLoadMore = () => {
        toast.info('No hay más noticias disponibles por ahora');
    };

    return (
        <section className={styles.news}>

            {/* ============ PAGE HEADER (antes .newsHeader — colisión) ============ */}
            <header className={styles.pageHeader}>
                <h1 className={styles.title}>Noticias Deportivas</h1>
                <p className={styles.subtitle}>
                    Información actualizada del mundo del deporte las 24 horas
                </p>
            </header>

            {/* ============ NOTICIA DESTACADA ============ */}
            {featuredNews && (
                <div className={styles.featuredSection}>
                    <article className={styles.featuredNews}>
                        <div className={styles.featuredContent}>
                            <div className={styles.featuredMeta}>
                                <span
                                    className={styles.featuredCategory}
                                    style={{ backgroundColor: getCategoryColor(featuredNews.category) }}
                                >
                                    <span aria-hidden="true">
                                        {getCategory(featuredNews.category).icon}
                                    </span>
                                    {getCategory(featuredNews.category).name}
                                </span>
                                {featuredNews.isBreaking && (
                                    <span className={styles.breakingBadge}>
                                        <FaFire aria-hidden="true" />
                                        ÚLTIMA HORA
                                    </span>
                                )}
                            </div>

                            <h2 className={styles.featuredTitle}>
                                {featuredNews.title}
                            </h2>

                            <p className={styles.featuredExcerpt}>
                                {featuredNews.excerpt}
                            </p>

                            <div className={styles.featuredFooter}>
                                <div className={styles.authorInfo}>
                                    <span className={styles.author}>
                                        Por {featuredNews.author}
                                    </span>
                                    <span className={styles.date}>
                                        {featuredNews.date}
                                    </span>
                                    <span className={styles.readTime}>
                                        <FaClock aria-hidden="true" />
                                        {featuredNews.readTime}
                                    </span>
                                </div>

                                <div className={styles.featuredTags}>
                                    {featuredNews.tags.map((tag, i) => (
                                        <span key={i} className={styles.tag}>#{tag}</span>
                                    ))}
                                </div>
                            </div>

                            <div className={styles.featuredActions}>
                                <button
                                    type="button"
                                    className={styles.readButton}
                                    onClick={() => handleOpenNews(featuredNews)}
                                >
                                    <FaBookOpen aria-hidden="true" />
                                    Leer Noticia Completa
                                </button>
                                <button
                                    type="button"
                                    className={styles.shareButton}
                                    onClick={() => handleShare(featuredNews)}
                                >
                                    <FaShareAlt aria-hidden="true" />
                                    Compartir
                                </button>
                            </div>
                        </div>

                        <div className={styles.featuredImage} aria-hidden="true">
                            <div className={styles.imagePlaceholder}>
                                {featuredNews.image}
                            </div>
                        </div>
                    </article>
                </div>
            )}

            {/* ============ CONTENIDO PRINCIPAL ============ */}
            <div className={styles.newsContent}>

                {/* === COLUMNA PRINCIPAL === */}
                <div className={styles.mainColumn}>

                    {/* Categorías */}
                    <div className={styles.categoriesSection}>
                        <div
                            className={styles.categoriesContainer}
                            role="tablist"
                            aria-label="Filtrar noticias por categoría"
                        >
                            {CATEGORIES.map((cat) => (
                                <button
                                    key={cat.id}
                                    type="button"
                                    className={`${styles.categoryButton} ${activeCategory === cat.id ? styles.active : ''}`}
                                    onClick={() => setActiveCategory(cat.id)}
                                    aria-pressed={activeCategory === cat.id}
                                >
                                    <span className={styles.categoryIcon} aria-hidden="true">
                                        {cat.icon}
                                    </span>
                                    {cat.name}
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Grid de noticias */}
                    <div className={styles.newsGridSection}>
                        <div className={styles.sectionHeader}>
                            <h2 className={styles.sectionTitle}>
                                <FaNewspaper className={styles.titleIcon} aria-hidden="true" />
                                Últimas Noticias
                                <span className={styles.newsCount}>
                                    {filteredNews.length}{' '}
                                    {filteredNews.length === 1 ? 'noticia' : 'noticias'}
                                </span>
                            </h2>
                        </div>

                        {filteredNews.length === 0 ? (
                            <div className={styles.emptyState} role="status">
                                <FaInfoCircle aria-hidden="true" />
                                <p>No hay noticias en "{currentCategoryName}".</p>
                            </div>
                        ) : (
                            <div className={styles.newsGrid}>
                                {filteredNews.map((item) => {
                                    const isSaved = savedIds.has(item.id);
                                    return (
                                        <article key={item.id} className={styles.newsCard}>

                                            {/* Antes .newsHeader — COLISIÓN con page header */}
                                            <div className={styles.cardHeader}>
                                                <div className={styles.newsMeta}>
                                                    <span
                                                        className={styles.newsCategory}
                                                        style={{ backgroundColor: getCategoryColor(item.category) }}
                                                    >
                                                        <span aria-hidden="true">
                                                            {getCategory(item.category).icon}
                                                        </span>
                                                        {getCategory(item.category).name}
                                                    </span>
                                                    {item.isBreaking && (
                                                        <span className={styles.breakingBadge}>
                                                            <FaFire aria-hidden="true" />
                                                            ÚLTIMA HORA
                                                        </span>
                                                    )}
                                                </div>
                                                <span className={styles.newsDate}>
                                                    {item.date}
                                                </span>
                                            </div>

                                            {/* Antes .newsContent — COLISIÓN con grid principal */}
                                            <div className={styles.cardBody}>
                                                <div className={styles.newsImage} aria-hidden="true">
                                                    {item.image}
                                                </div>
                                                <div className={styles.newsText}>
                                                    <h3 className={styles.newsTitle}>
                                                        {item.title}
                                                    </h3>
                                                    <p className={styles.newsExcerpt}>
                                                        {item.excerpt}
                                                    </p>
                                                </div>
                                            </div>

                                            <div className={styles.newsFooter}>
                                                <div className={styles.newsInfo}>
                                                    <span className={styles.newsAuthor}>
                                                        Por {item.author}
                                                    </span>
                                                    <span className={styles.newsReadTime}>
                                                        <FaClock aria-hidden="true" />
                                                        {item.readTime}
                                                    </span>
                                                </div>

                                                <div className={styles.newsTags}>
                                                    {item.tags.slice(0, 2).map((tag, i) => (
                                                        <span key={i} className={styles.tag}>
                                                            #{tag}
                                                        </span>
                                                    ))}
                                                    {item.tags.length > 2 && (
                                                        <span className={styles.moreTags}>
                                                            +{item.tags.length - 2}
                                                        </span>
                                                    )}
                                                </div>
                                            </div>

                                            <div className={styles.newsActions}>
                                                <button
                                                    type="button"
                                                    className={styles.readMoreButton}
                                                    onClick={() => handleOpenNews(item)}
                                                >
                                                    Leer más
                                                    <FaChevronRight aria-hidden="true" />
                                                </button>
                                                <button
                                                    type="button"
                                                    className={`${styles.saveButton} ${isSaved ? styles.saved : ''}`}
                                                    onClick={() => handleSave(item)}
                                                    aria-pressed={isSaved}
                                                >
                                                    {isSaved ? (
                                                        <>
                                                            <FaBookmark aria-hidden="true" />
                                                            Guardado
                                                        </>
                                                    ) : (
                                                        <>
                                                            <FaRegBookmark aria-hidden="true" />
                                                            Guardar
                                                        </>
                                                    )}
                                                </button>
                                            </div>
                                        </article>
                                    );
                                })}
                            </div>
                        )}
                    </div>
                </div>

                {/* === SIDEBAR === */}
                <aside className={styles.sidebar}>

                    {/* Trending */}
                    <div className={styles.trendingSection}>
                        <h3 className={styles.sidebarTitle}>
                            <FaFire className={styles.titleIcon} aria-hidden="true" />
                            Trending Topics
                        </h3>
                        <div className={styles.trendingList}>
                            {trendingNews.map((item) => (
                                <div key={item.id} className={styles.trendingItem}>
                                    <span className={styles.trendingPosition}>
                                        #{item.position}
                                    </span>
                                    <div className={styles.trendingContent}>
                                        <span className={styles.trendingTitle}>
                                            {item.title}
                                        </span>
                                        <span
                                            className={styles.trendingCategory}
                                            style={{ color: getCategoryColor(item.category) }}
                                        >
                                            {getCategory(item.category).name}
                                        </span>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Newsletter */}
                    <div className={styles.newsletterSection}>
                        <h3 className={styles.sidebarTitle}>
                            <FaEnvelope className={styles.titleIcon} aria-hidden="true" />
                            Newsletter
                        </h3>
                        <form
                            className={styles.newsletterContent}
                            onSubmit={handleSubscribe}
                            noValidate
                        >
                            <p>Recibe las noticias más importantes en tu email</p>
                            <div className={styles.newsletterForm}>
                                <input
                                    type="email"
                                    placeholder="tu@email.com"
                                    className={styles.newsletterInput}
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    aria-label="Correo electrónico"
                                    autoComplete="email"
                                />
                                <button
                                    type="submit"
                                    className={styles.newsletterButton}
                                >
                                    Suscribirse
                                </button>
                            </div>
                        </form>
                    </div>

                    {/* Stats */}
                    <div className={styles.statsSection}>
                        <h3 className={styles.sidebarTitle}>
                            <FaChartBar className={styles.titleIcon} aria-hidden="true" />
                            En Números
                        </h3>
                        <div className={styles.statsGrid}>
                            <div className={styles.statItem}>
                                <span className={styles.statValue}>156</span>
                                <span className={styles.statLabel}>Noticias Hoy</span>
                            </div>
                            <div className={styles.statItem}>
                                <span className={styles.statValue}>24</span>
                                <span className={styles.statLabel}>En Directo</span>
                            </div>
                            <div className={styles.statItem}>
                                <span className={styles.statValue}>45K</span>
                                <span className={styles.statLabel}>Lectores</span>
                            </div>
                            <div className={styles.statItem}>
                                <span className={styles.statValue}>12</span>
                                <span className={styles.statLabel}>Periodistas</span>
                            </div>
                        </div>
                    </div>

                    {/* Social */}
                    <div className={styles.socialSection}>
                        <h3 className={styles.sidebarTitle}>
                            <FaGlobe className={styles.titleIcon} aria-hidden="true" />
                            Síguenos
                        </h3>
                        <div className={styles.socialLinks}>
                            {SOCIAL_LINKS.map((social) => (
                                <a
                                    key={social.id}
                                    href={social.url}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className={styles.socialButton}
                                >
                                    {social.icon}
                                    {social.label}
                                </a>
                            ))}
                        </div>
                    </div>
                </aside>
            </div>

            {/* ============ LOAD MORE ============ */}
            <div className={styles.loadMoreSection}>
                <button
                    type="button"
                    className={styles.loadMoreButton}
                    onClick={handleLoadMore}
                >
                    <FaNewspaper aria-hidden="true" />
                    Cargar Más Noticias
                </button>
            </div>

            {/* ============ MODAL DE LECTURA ============ */}
            {readingNews && (
                <div
                    className={styles.modalOverlay}
                    onClick={handleCloseNews}
                    role="presentation"
                >
                    <div
                        className={styles.modalContent}
                        onClick={(e) => e.stopPropagation()}
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="modal-title"
                    >
                        <button
                            type="button"
                            className={styles.modalClose}
                            onClick={handleCloseNews}
                            aria-label="Cerrar noticia"
                        >
                            <FaTimes />
                        </button>

                        <div className={styles.modalHeader}>
                            <span
                                className={styles.newsCategory}
                                style={{ backgroundColor: getCategoryColor(readingNews.category) }}
                            >
                                <span aria-hidden="true">
                                    {getCategory(readingNews.category).icon}
                                </span>
                                {getCategory(readingNews.category).name}
                            </span>
                            {readingNews.isBreaking && (
                                <span className={styles.breakingBadge}>
                                    <FaFire aria-hidden="true" />
                                    ÚLTIMA HORA
                                </span>
                            )}
                        </div>

                        <div className={styles.modalImage} aria-hidden="true">
                            {readingNews.image}
                        </div>

                        <h2 id="modal-title" className={styles.modalTitle}>
                            {readingNews.title}
                        </h2>

                        <div className={styles.modalMeta}>
                            <span>Por <strong>{readingNews.author}</strong></span>
                            <span>·</span>
                            <span>{readingNews.date}</span>
                            <span>·</span>
                            <span>
                                <FaClock aria-hidden="true" /> {readingNews.readTime}
                            </span>
                        </div>

                        <p className={styles.modalBody}>
                            {readingNews.excerpt}
                        </p>
                        <p className={styles.modalBodyMuted}>
                            La nota completa estará disponible próximamente en MDsports.
                        </p>

                        <div className={styles.modalTags}>
                            {readingNews.tags.map((tag, i) => (
                                <span key={i} className={styles.tag}>#{tag}</span>
                            ))}
                        </div>

                        <div className={styles.modalActions}>
                            <button
                                type="button"
                                className={styles.readButton}
                                onClick={() => handleShare(readingNews)}
                            >
                                <FaShareAlt aria-hidden="true" />
                                Compartir
                            </button>
                            <button
                                type="button"
                                className={styles.shareButton}
                                onClick={() => handleSave(readingNews)}
                            >
                                {savedIds.has(readingNews.id) ? (
                                    <>
                                        <FaBookmark aria-hidden="true" />
                                        Guardado
                                    </>
                                ) : (
                                    <>
                                        <FaRegBookmark aria-hidden="true" />
                                        Guardar
                                    </>
                                )}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </section>
    );
}
