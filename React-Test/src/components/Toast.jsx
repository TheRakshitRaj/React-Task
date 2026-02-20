import { AnimatePresence, motion } from 'framer-motion';

export default function Toast({ toast }) {
    return (
        <AnimatePresence>
            {toast && (
                <motion.div
                    key={toast.id}
                    className={`toast toast-${toast.type}`}
                    initial={{ opacity: 0, x: 120, scale: 0.9 }}
                    animate={{ opacity: 1, x: 0, scale: 1 }}
                    exit={{ opacity: 0, x: 120, scale: 0.9 }}
                    transition={{ type: 'spring', stiffness: 300, damping: 24 }}
                >
                    {toast.message}
                </motion.div>
            )}
        </AnimatePresence>
    );
}
