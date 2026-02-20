import { useLocation } from 'react-router-dom';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AnimatePresence } from 'framer-motion';
import Navbar from './components/Navbar';
import Toast from './components/Toast';
import ScrollToTop from './components/ScrollToTop';
import SearchPage from './pages/SearchPage';
import MealDetailPage from './pages/MealDetailPage';
import CategoriesPage from './pages/CategoriesPage';
import LikedPage from './pages/LikedPage';
import useToast from './hooks/useToast';

function AnimatedRoutes({ toast, showToast }) {
  const location = useLocation();
  return (
    <AnimatePresence mode="wait">
      <Routes location={location} key={location.pathname}>
        <Route path="/" element={<SearchPage showToast={showToast} />} />
        <Route path="/meal/:id" element={<MealDetailPage showToast={showToast} />} />
        <Route path="/categories" element={<CategoriesPage />} />
        <Route path="/liked" element={<LikedPage showToast={showToast} />} />
      </Routes>
    </AnimatePresence>
  );
}

export default function App() {
  const { toast, showToast } = useToast();

  return (
    <BrowserRouter>
      <Navbar />
      <AnimatedRoutes toast={toast} showToast={showToast} />
      <Toast toast={toast} />
      <ScrollToTop />
    </BrowserRouter>
  );
}
