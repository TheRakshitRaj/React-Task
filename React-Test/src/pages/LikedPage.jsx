import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import useLikes from '../hooks/useLikes';
import PageWrapper from '../components/PageWrapper';

export default function LikedPage({ showToast }) {
    const { likedIds, toggleLike, isLiked } = useLikes();
    const navigate = useNavigate();
    const [meals, setMeals] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    useEffect(() => {
        if (!likedIds.length) {
            setMeals([]);
            setLoading(false);
            return;
        }

        const controller = new AbortController();
        setLoading(true);
        setError(null);

        Promise.all(
            likedIds.map((id) =>
                fetch(`https://www.themealdb.com/api/json/v1/1/lookup.php?i=${id}`, {
                    signal: controller.signal,
                })
                    .then((r) => r.json())
                    .then((d) => (d.meals ? d.meals[0] : null))
            )
        )
            .then((results) => {
                setMeals(results.filter(Boolean));
                setLoading(false);
            })
            .catch((err) => {
                if (err.name !== 'AbortError') {
                    setError('Failed to load liked meals.');
                    setLoading(false);
                }
            });

        return () => controller.abort();
    }, [likedIds]);

    const handleRemove = (meal) => {
        toggleLike(meal.idMeal);
        showToast('💔 Removed from Liked', 'error');
    };

    return (
        <PageWrapper>
            <div className="page-container">
                <h1 className="page-heading">Liked Meals</h1>

                {loading && (
                    <div className="spinner-wrapper"><div className="spinner" /></div>
                )}

                {error && <div className="error-message">{error}</div>}

                {!loading && !error && meals.length === 0 && (
                    <motion.div
                        className="empty-message"
                        initial={{ opacity: 0, scale: 0.85 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ type: 'spring', stiffness: 220, damping: 18 }}
                    >
                        No liked meals yet. 🍽️
                        <p style={{ fontSize: '1rem', marginTop: '0.75rem' }}>
                            Go explore and hit ❤️ on something delicious!
                        </p>
                    </motion.div>
                )}

                {!loading && !error && meals.length > 0 && (
                    <div className="meals-grid">
                        <AnimatePresence>
                            {meals.map((meal) => (
                                <motion.div
                                    className="meal-card"
                                    key={meal.idMeal}
                                    layout
                                    initial={{ opacity: 0, scale: 0.85 }}
                                    animate={{ opacity: 1, scale: 1 }}
                                    exit={{ opacity: 0, scale: 0.75, transition: { duration: 0.28 } }}
                                    transition={{ type: 'spring', stiffness: 260, damping: 22 }}
                                    whileHover={{ y: -6 }}
                                >
                                    <div className="meal-card-img-wrapper">
                                        <img src={meal.strMealThumb} alt={meal.strMeal} loading="lazy" />
                                    </div>
                                    <div className="meal-card-body">
                                        <h3 className="meal-card-name">{meal.strMeal}</h3>
                                        {meal.strCategory && <span className="badge">{meal.strCategory}</span>}
                                        <div className="meal-card-actions">
                                            <motion.button
                                                className="like-btn liked"
                                                onClick={() => handleRemove(meal)}
                                                whileTap={{ scale: 1.35 }}
                                                aria-label="Remove from liked"
                                            >
                                                ❤️ Remove
                                            </motion.button>
                                            <button
                                                className="btn-secondary"
                                                onClick={() => navigate(`/meal/${meal.idMeal}`)}
                                            >
                                                View Details →
                                            </button>
                                        </div>
                                    </div>
                                </motion.div>
                            ))}
                        </AnimatePresence>
                    </div>
                )}
            </div>
        </PageWrapper>
    );
}
