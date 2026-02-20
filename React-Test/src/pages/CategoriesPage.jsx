import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import PageWrapper from '../components/PageWrapper';

const cardVariants = {
    hidden: { opacity: 0, y: 40, scale: 0.95 },
    visible: (i) => ({
        opacity: 1,
        y: 0,
        scale: 1,
        transition: { delay: i * 0.07, duration: 0.45, ease: [0.22, 1, 0.36, 1] },
    }),
};

export default function CategoriesPage() {
    const [categories, setCategories] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const navigate = useNavigate();

    useEffect(() => {
        const controller = new AbortController();
        setLoading(true);
        setError(null);

        fetch('https://www.themealdb.com/api/json/v1/1/categories.php', {
            signal: controller.signal,
        })
            .then((r) => r.json())
            .then((data) => {
                setCategories(data.categories || []);
                setLoading(false);
            })
            .catch((err) => {
                if (err.name !== 'AbortError') {
                    setError('Failed to load categories.');
                    setLoading(false);
                }
            });

        return () => controller.abort();
    }, []);

    const handleCategoryClick = (catName) => {
        navigate('/', { state: { category: catName } });
    };

    return (
        <PageWrapper>
            <div className="page-container">
                <h1 className="page-heading">Categories</h1>
                <p className="page-subheading">Click a category to explore its meals</p>

                {loading && (
                    <div className="spinner-wrapper"><div className="spinner" /></div>
                )}

                {error && <div className="error-message">{error}</div>}

                {!loading && !error && categories.length === 0 && (
                    <div className="empty-message">No categories found.</div>
                )}

                {!loading && !error && categories.length > 0 && (
                    <div className="categories-grid">
                        {categories.map((cat, i) => (
                            <motion.div
                                className="category-card"
                                key={cat.idCategory}
                                custom={i}
                                variants={cardVariants}
                                initial="hidden"
                                animate="visible"
                                whileHover={{ y: -8, transition: { duration: 0.2 } }}
                                onClick={() => handleCategoryClick(cat.strCategory)}
                                role="button"
                                tabIndex={0}
                                onKeyDown={(e) => e.key === 'Enter' && handleCategoryClick(cat.strCategory)}
                                style={{ cursor: 'pointer' }}
                            >
                                <div className="category-card-img-wrapper">
                                    <img
                                        src={cat.strCategoryThumb}
                                        alt={cat.strCategory}
                                        loading="lazy"
                                    />
                                    <div className="category-hover-label">{cat.strCategory}</div>
                                </div>
                                <div className="category-card-body">
                                    <h3 className="category-card-name">{cat.strCategory}</h3>
                                    <p className="category-card-desc">
                                        {cat.strCategoryDescription?.length > 80
                                            ? cat.strCategoryDescription.slice(0, 80) + '…'
                                            : cat.strCategoryDescription}
                                    </p>
                                </div>
                            </motion.div>
                        ))}
                    </div>
                )}
            </div>
        </PageWrapper>
    );
}
