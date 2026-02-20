import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import useLikes from '../hooks/useLikes';
import PageWrapper from '../components/PageWrapper';

const stagger = {
    hidden: {},
    visible: { transition: { staggerChildren: 0.1 } },
};

const fadeUp = {
    hidden: { opacity: 0, y: 22 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.4, ease: [0.22, 1, 0.36, 1] } },
};

const chipVariants = {
    hidden: { opacity: 0, scale: 0.8 },
    visible: { opacity: 1, scale: 1, transition: { duration: 0.3, ease: 'backOut' } },
};

export default function MealDetailPage({ showToast }) {
    const { id } = useParams();
    const navigate = useNavigate();
    const { toggleLike, isLiked } = useLikes();
    const [meal, setMeal] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [expanded, setExpanded] = useState(false);
    const [copied, setCopied] = useState(false);

    useEffect(() => {
        const controller = new AbortController();
        setLoading(true);
        setError(null);
        setExpanded(false);

        fetch(`https://www.themealdb.com/api/json/v1/1/lookup.php?i=${id}`, {
            signal: controller.signal,
        })
            .then((r) => r.json())
            .then((data) => {
                if (data.meals?.[0]) {
                    setMeal(data.meals[0]);
                } else {
                    setError('Meal not found.');
                }
                setLoading(false);
            })
            .catch((err) => {
                if (err.name !== 'AbortError') {
                    setError('Failed to load meal details.');
                    setLoading(false);
                }
            });

        return () => controller.abort();
    }, [id]);

    const getIngredients = () => {
        if (!meal) return [];
        const list = [];
        for (let i = 1; i <= 20; i++) {
            const ing = meal[`strIngredient${i}`];
            const msr = meal[`strMeasure${i}`];
            if (ing?.trim()) list.push({ name: ing.trim(), measure: msr?.trim() || '' });
        }
        return list;
    };

    const handleLike = () => {
        const wasLiked = isLiked(meal.idMeal);
        toggleLike(meal.idMeal);
        showToast(wasLiked ? '💔 Removed from Liked' : '❤️ Added to Liked!', wasLiked ? 'error' : 'success');
    };

    const handleShare = () => {
        navigator.clipboard.writeText(window.location.href).then(() => {
            setCopied(true);
            showToast('🔗 Link copied to clipboard!');
            setTimeout(() => setCopied(false), 2000);
        });
    };

    const getYoutubeId = (url) => {
        if (!url) return null;
        const m = url.match(/(?:v=|youtu\.be\/)([^&\n?#]+)/);
        return m ? m[1] : null;
    };

    if (loading) {
        return (
            <PageWrapper>
                <div className="page-container">
                    <div className="spinner-wrapper"><div className="spinner" /></div>
                </div>
            </PageWrapper>
        );
    }

    if (error) {
        return (
            <PageWrapper>
                <div className="page-container">
                    <div className="error-message">{error}</div>
                    <div style={{ textAlign: 'center', marginTop: '1rem' }}>
                        <button className="btn-secondary" onClick={() => navigate(-1)}>← Back</button>
                    </div>
                </div>
            </PageWrapper>
        );
    }

    if (!meal) return null;

    const instructions = meal.strInstructions || '';
    const shouldTruncate = instructions.length > 400;
    const displayed = expanded || !shouldTruncate ? instructions : instructions.slice(0, 400) + '…';
    const ingredients = getIngredients();
    const youtubeId = getYoutubeId(meal.strYoutube);

    return (
        <PageWrapper>
            <div className="page-container">
                {/* Banner */}
                <motion.img
                    className="detail-banner"
                    src={meal.strMealThumb}
                    alt={meal.strMeal}
                    initial={{ opacity: 0, scale: 1.06 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
                />

                <motion.div variants={stagger} initial="hidden" animate="visible">
                    <motion.h1 className="detail-title" variants={fadeUp}>{meal.strMeal}</motion.h1>

                    <motion.div className="detail-badges" variants={fadeUp}>
                        {meal.strCategory && <span className="badge">{meal.strCategory}</span>}
                        {meal.strArea && <span className="badge badge-area">{meal.strArea}</span>}
                    </motion.div>

                    <motion.div className="detail-actions" variants={fadeUp}>
                        <motion.button
                            className={`like-btn ${isLiked(meal.idMeal) ? 'liked' : 'not-liked'}`}
                            onClick={handleLike}
                            whileTap={{ scale: 1.4 }}
                            aria-label="Toggle like"
                        >
                            {isLiked(meal.idMeal) ? '❤️ Liked' : '🤍 Like'}
                        </motion.button>
                        <button className="btn-share" onClick={handleShare}>
                            {copied ? '✅ Copied!' : '🔗 Share'}
                        </button>
                        <button className="btn-secondary" onClick={() => navigate(-1)}>
                            ← Back
                        </button>
                    </motion.div>

                    {/* Instructions */}
                    <motion.div className="detail-section" variants={fadeUp}>
                        <h2>Instructions</h2>
                        <p className="detail-instructions">{displayed}</p>
                        {shouldTruncate && (
                            <button className="read-more-btn" onClick={() => setExpanded(!expanded)}>
                                {expanded ? 'Read Less ▲' : 'Read More ▼'}
                            </button>
                        )}
                    </motion.div>

                    {/* Ingredients */}
                    {ingredients.length > 0 && (
                        <motion.div className="detail-section" variants={fadeUp}>
                            <h2>Ingredients</h2>
                            <motion.div
                                className="ingredients-grid"
                                variants={stagger}
                                initial="hidden"
                                animate="visible"
                            >
                                {ingredients.map((ing, idx) => (
                                    <motion.div
                                        className="ingredient-chip"
                                        key={idx}
                                        variants={chipVariants}
                                    >
                                        <span>{ing.name}</span>
                                        {ing.measure && <span className="measure">({ing.measure})</span>}
                                    </motion.div>
                                ))}
                            </motion.div>
                        </motion.div>
                    )}

                    {/* YouTube Embed */}
                    {youtubeId && (
                        <motion.div className="detail-section" variants={fadeUp}>
                            <h2>Watch Recipe</h2>
                            <div className="video-wrapper">
                                <iframe
                                    src={`https://www.youtube.com/embed/${youtubeId}`}
                                    title={`${meal.strMeal} recipe video`}
                                    frameBorder="0"
                                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                                    allowFullScreen
                                />
                            </div>
                        </motion.div>
                    )}
                </motion.div>
            </div>
        </PageWrapper>
    );
}
