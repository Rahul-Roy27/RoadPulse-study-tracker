import { lazy, Suspense } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import './styles/tokens.css';
import './styles/global.css';

const LandingPage = lazy(() => import('./pages/LandingPage.jsx'));
const App = lazy(() => import('./App.jsx'));
const PrivacyPage = lazy(() => import('./pages/PrivacyPage.jsx'));

function RouteFallback() {
  return (
    <div className="route-fallback" role="status" aria-label="Loading">
      <div className="route-fallback-dot" />
    </div>
  );
}

createRoot(document.getElementById('root')).render(
  <BrowserRouter>
    <Suspense fallback={<RouteFallback />}>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/app" element={<App />} />
        <Route path="/app/*" element={<App />} />
        <Route path="/privacy" element={<PrivacyPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Suspense>
  </BrowserRouter>
);
