import { useState, useEffect, useCallback } from 'react';

const STORAGE_KEY = 'likedMeals';
const EVENT_NAME = 'likesUpdated';

function getStoredLikes() {
    try {
        const raw = localStorage.getItem(STORAGE_KEY);
        return raw ? JSON.parse(raw) : [];
    } catch {
        return [];
    }
}

export default function useLikes() {
    const [likedIds, setLikedIds] = useState(getStoredLikes);

    // Listen for likesUpdated events from other components / hook instances
    useEffect(() => {
        const sync = () => setLikedIds(getStoredLikes());
        window.addEventListener(EVENT_NAME, sync);
        window.addEventListener('storage', sync);
        return () => {
            window.removeEventListener(EVENT_NAME, sync);
            window.removeEventListener('storage', sync);
        };
    }, []);

    const toggleLike = useCallback((id) => {
        const idStr = String(id);
        setLikedIds((prev) => {
            const exists = prev.includes(idStr);
            const next = exists ? prev.filter((i) => i !== idStr) : [...prev, idStr];
            localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
            window.dispatchEvent(new Event(EVENT_NAME));
            return next;
        });
    }, []);

    const isLiked = useCallback((id) => likedIds.includes(String(id)), [likedIds]);

    return { likedIds, toggleLike, isLiked };
}
