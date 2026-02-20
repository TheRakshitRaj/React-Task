import { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import useLikes from '../hooks/useLikes';
import PageWrapper from '../components/PageWrapper';

const cardVariants = {
    hidden: { opacity: 0, y: 36 },
    visible: (i) => ({
        opacity: 1,
        y: 0,
        transition: { delay: i * 0.06, duration: 0.42, ease: [0.22, 1, 0.36, 1] },
    }),
};

const heroVariants = {
    hidden: {},
    visible: { transition: { staggerChildren: 0.16 } },
};

const heroChild = {
    hidden: { opacity: 0, y: 32 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.55, ease: [0.22, 1, 0.36, 1] } },
};

export default function SearchPage({ showToast }) {
    const [query, setQuery] = useState('');
    const [meals, setMeals] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const navigate = useNavigate();
    const location = useLocation();
    const { toggleLike, isLiked } = useLikes();

    // Handle category-driven pre-search via navigation state
    const categoryFilter = location.state?.category || null;

    useEffect(() => {
        const controller = new AbortController();
        setLoading(true);
        setError(null);

        const url = categoryFilter
            ? `https://www.themealdb.com/api/json/v1/1/filter.php?c=${encodeURIComponent(categoryFilter)}`
            : 'https://www.themealdb.com/api/json/v1/1/search.php?f=a';

        fetch(url, { signal: controller.signal })
            .then((r) => r.json())
            .then((data) => {
                setMeals(data.meals || []);
                setLoading(false);
            })
            .catch((err) => {
                if (err.name !== 'AbortError') {
                    setError('Failed to fetch meals. Please try again.');
                    setLoading(false);
                }
            });

        if (categoryFilter) setQuery(categoryFilter);

        return () => controller.abort();
    }, [categoryFilter]);

    const handleSearch = (e) => {
        e.preventDefault();
        if (!query.trim()) return;

        const controller = new AbortController();
        setLoading(true);
        setError(null);

        fetch(`https://www.themealdb.com/api/json/v1/1/search.php?s=${encodeURIComponent(query.trim())}`, {
            signal: controller.signal,
        })
            .then((r) => r.json())
            .then((data) => {
                setMeals(data.meals || []);
                setLoading(false);
            })
            .catch((err) => {
                if (err.name !== 'AbortError') {
                    setError('Failed to fetch meals. Please try again.');
                    setLoading(false);
                }
            });
    };

    const handleLike = (meal) => {
        const wasLiked = isLiked(meal.idMeal);
        toggleLike(meal.idMeal);
        showToast(wasLiked ? '💔 Removed from Liked' : '❤️ Added to Liked!', wasLiked ? 'error' : 'success');
    };

    return (
        <PageWrapper>
            {/* Hero */}
            <div className="hero">
                <motion.div
                    className="hero-content"
                    variants={heroVariants}
                    initial="hidden"
                    animate="visible"
                >
                    <motion.p className="hero-tag" variants={heroChild}>🍴 World Kitchen</motion.p>
                    <motion.h1 className="hero-title" variants={heroChild}>
                        Explore The World's<br />
                        <span className="hero-title-accent">Flavours</span>
                    </motion.h1>
                    <motion.p className="hero-subtitle" variants={heroChild}>
                        Thousands of recipes. One click away.
                    </motion.p>

                </motion.div>
                <div className="hero-glow" />
            </div>

            <div className="page-container">
                <form className="search-bar" onSubmit={handleSearch}>
                    <input
                        type="text"
                        placeholder="Search for a meal…"
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                        id="search-input"
                    />
                    <button type="submit" className="btn-primary" id="search-btn">
                        Search
                    </button>
                </form>

                {loading && (
                    <div className="spinner-wrapper">
                        <div className="spinner" />
                    </div>
                )}

                {error && <div className="error-message">{error}</div>}

                {!loading && !error && meals.length === 0 && (
                    <motion.div
                        className="empty-message"
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                    >
                        No meals found. 🍽️
                    </motion.div>
                )}

                {!loading && !error && meals.length > 0 && (
                    <>
                        <p className="results-count">{meals.length} meal{meals.length !== 1 ? 's' : ''} found</p>
                        <div className="meals-grid">
                            {meals.map((meal, i) => (
                                <motion.div
                                    className="meal-card"
                                    key={meal.idMeal}
                                    custom={i}
                                    variants={cardVariants}
                                    initial="hidden"
                                    animate="visible"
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
                                                className={`like-btn ${isLiked(meal.idMeal) ? 'liked' : 'not-liked'}`}
                                                onClick={() => handleLike(meal)}
                                                whileTap={{ scale: 1.4 }}
                                                aria-label={isLiked(meal.idMeal) ? 'Unlike meal' : 'Like meal'}
                                            >
                                                {isLiked(meal.idMeal) ? '❤️' : '🤍'}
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
                        </div>
                    </>
                )}
            </div>
        </PageWrapper>
    );
}
