import { lazy, Suspense } from 'react';
import { Routes, Route, useLocation } from 'react-router-dom';
import { AnimatePresence, MotionConfig } from 'framer-motion';
import Navbar from './components/Navbar.jsx';
import Footer from './components/Footer.jsx';
import ErrorBoundary from './components/ErrorBoundary.jsx';
import { FloatingActions, PageTransition, Preloader, ScrollProgress, ScrollToTopOnRoute } from './components/Motion.jsx';
import Home from './pages/Home.jsx';

// Home loads straight away; every other page is downloaded only when someone opens it
const Projects = lazy(() => import('./pages/Projects.jsx'));
const ProjectDetail = lazy(() => import('./pages/ProjectDetail.jsx'));
const About = lazy(() => import('./pages/About.jsx'));
const Services = lazy(() => import('./pages/Services.jsx'));
const Gallery = lazy(() => import('./pages/Gallery.jsx'));
const Blog = lazy(() => import('./pages/Blog.jsx'));
const BlogPost = lazy(() => import('./pages/BlogPost.jsx'));
const Contact = lazy(() => import('./pages/Contact.jsx'));
const Privacy = lazy(() => import('./pages/Privacy.jsx'));
const NotFound = lazy(() => import('./pages/NotFound.jsx'));
const Login = lazy(() => import('./pages/admin/Login.jsx'));
const Dashboard = lazy(() => import('./pages/admin/Dashboard.jsx'));

const Loading = () => <div className="detail-loading"><span className="spinner spinner--dark" /></div>;
const page = (el) => (
  <PageTransition>
    <Suspense fallback={<Loading />}>{el}</Suspense>
  </PageTransition>
);

export default function App() {
  const location = useLocation();

  if (location.pathname.startsWith('/admin')) {
    return (
      <ErrorBoundary>
        <Suspense fallback={<Loading />}>
          <Routes>
            <Route path="/admin/login" element={<Login />} />
            <Route path="/admin" element={<Dashboard />} />
            <Route path="/admin/*" element={<NotFound />} />
          </Routes>
        </Suspense>
      </ErrorBoundary>
    );
  }

  return (
    <MotionConfig reducedMotion="user">
      <a href="#main" className="skip-link">Skip to content</a>
      <Preloader />
      <ScrollProgress />
      <ScrollToTopOnRoute />
      <Navbar />
      <ErrorBoundary>
        <AnimatePresence mode="wait">
          <Routes location={location} key={location.pathname}>
            <Route path="/" element={page(<Home />)} />
            <Route path="/projects" element={page(<Projects />)} />
            <Route path="/projects/:slug" element={page(<ProjectDetail />)} />
            <Route path="/about" element={page(<About />)} />
            <Route path="/services" element={page(<Services />)} />
            <Route path="/gallery" element={page(<Gallery />)} />
            <Route path="/blog" element={page(<Blog />)} />
            <Route path="/blog/:slug" element={page(<BlogPost />)} />
            <Route path="/contact" element={page(<Contact />)} />
            <Route path="/privacy-policy" element={page(<Privacy />)} />
            <Route path="*" element={page(<NotFound />)} />
          </Routes>
        </AnimatePresence>
      </ErrorBoundary>
      <Footer />
      <FloatingActions />
    </MotionConfig>
  );
}
