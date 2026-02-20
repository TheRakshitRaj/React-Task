import { useState, useEffect } from 'react';
import { NavLink } from 'react-router-dom';

export default function Navbar() {
    const [likeCount, setLikeCount] = useState(() => {
        try {
            const raw = localStorage.getItem('likedMeals');
            return raw ? JSON.parse(raw).length : 0;
        } catch {
            return 0;
        }
    });

    useEffect(() => {
        const sync = () => {
            try {
                const raw = localStorage.getItem('likedMeals');
                setLikeCount(raw ? JSON.parse(raw).length : 0);
            } catch {
                setLikeCount(0);
            }
        };
        window.addEventListener('likesUpdated', sync);
        window.addEventListener('storage', sync);
        return () => {
            window.removeEventListener('likesUpdated', sync);
            window.removeEventListener('storage', sync);
        };
    }, []);

    return (
        <nav className="navbar">
            <NavLink to="/" className="navbar-logo">🍴 MealXplorer</NavLink>
            <div className="navbar-links">
                <NavLink to="/" end className={({ isActive }) => isActive ? 'active' : ''}>Search</NavLink>

                <NavLink to="/categories" className={({ isActive }) => isActive ? 'active' : ''}>Categories</NavLink>

                <NavLink to="/liked" className={({ isActive }) => isActive ? 'active' : ''}>
                    Liked ❤️ ({likeCount})
                </NavLink>
            </div>
        </nav>
    );
}
