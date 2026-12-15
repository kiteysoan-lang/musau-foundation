import { lazy, Suspense } from 'react';
import { Outlet, Route, Routes } from 'react-router-dom';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import ProtectedRoute from './components/ProtectedRoute';
import AdminLayout from './components/AdminLayout';
import ScrollToTop from './components/ScrollToTop';
import { FullScreenSpinner } from './components/Spinner';

import Home from './pages/Home';
import About from './pages/About';
import FounderStory from './pages/FounderStory';
import Team from './pages/Team';
import Projects from './pages/Projects';
import News from './pages/News';
import Contact from './pages/Contact';
import Donate from './pages/Donate';
import Prize from './pages/Prize';
import Events from './pages/Events';
import MusauTv from './pages/MusauTv';
import NotFound from './pages/NotFound';
import Privacy from './pages/Privacy';
import WriteToMamanButton from './components/WriteToMamanButton';

const Login = lazy(() => import('./pages/admin/Login'));
const Dashboard = lazy(() => import('./pages/admin/Dashboard'));
const ManageProjects = lazy(() => import('./pages/admin/ManageProjects'));
const ManageNews = lazy(() => import('./pages/admin/ManageNews'));
const ManageMessages = lazy(() => import('./pages/admin/ManageMessages'));
const ManageContent = lazy(() => import('./pages/admin/ManageContent'));
const ManageHeroSlides = lazy(() => import('./pages/admin/ManageHeroSlides'));
const ManageAxes = lazy(() => import('./pages/admin/ManageAxes'));
const ManageTeam = lazy(() => import('./pages/admin/ManageTeam'));
const ManageGallery = lazy(() => import('./pages/admin/ManageGallery'));
const ManageEvents = lazy(() => import('./pages/admin/ManageEvents'));
const ManageVideos = lazy(() => import('./pages/admin/ManageVideos'));
const ManageLogo = lazy(() => import('./pages/admin/ManageLogo'));

function PublicLayout() {
  return (
    <div className="public-site flex min-h-screen flex-col">
      <a href="#contenu" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded focus:bg-white focus:px-3 focus:py-2">
        Aller au contenu
      </a>
      <Navbar />
      <main id="contenu" className="flex-1">
        <Outlet />
      </main>
      <WriteToMamanButton />
      <Footer />
    </div>
  );
}

export default function App() {
  return (
    <>
      <ScrollToTop />
      <Suspense fallback={<FullScreenSpinner />}>
        <Routes>
          {/* Front-office */}
          <Route element={<PublicLayout />}>
            <Route path="/" element={<Home />} />
            <Route path="/a-propos" element={<About />} />
            <Route path="/maman-nathalie" element={<FounderStory />} />
            <Route path="/equipe" element={<Team />} />
            <Route path="/actions" element={<Projects />} />
            <Route path="/prix-therese-ndelela" element={<Prize />} />
            <Route path="/prix-nathalie-musau" element={<Prize contentKey="prize_nathalie" showGallery={false} />} />
            <Route path="/evenements" element={<Events />} />
            <Route path="/musau-tv" element={<MusauTv />} />
            <Route path="/actualites" element={<News />} />
            <Route path="/actualites/:slug" element={<News />} />
            <Route path="/contact" element={<Contact />} />
            <Route path="/don" element={<Donate />} />
            <Route path="/confidentialite" element={<Privacy />} />
            <Route path="*" element={<NotFound />} />
          </Route>

          {/* Back-office */}
          <Route path="/admin/login" element={<Login />} />
          <Route
            path="/admin"
            element={
              <ProtectedRoute>
                <AdminLayout />
              </ProtectedRoute>
            }
          >
            <Route index element={<Dashboard />} />
            <Route path="logo" element={<ManageLogo />} />
            <Route path="contenus" element={<ManageContent />} />
            <Route path="banniere" element={<ManageHeroSlides />} />
            <Route path="axes" element={<ManageAxes />} />
            <Route path="equipe" element={<ManageTeam />} />
            <Route path="evenements" element={<ManageEvents />} />
            <Route path="galerie" element={<ManageGallery />} />
            <Route path="videos" element={<ManageVideos />} />
            <Route path="projets" element={<ManageProjects />} />
            <Route path="actualites" element={<ManageNews />} />
            <Route path="messages" element={<ManageMessages />} />
          </Route>
        </Routes>
      </Suspense>
    </>
  );
}
