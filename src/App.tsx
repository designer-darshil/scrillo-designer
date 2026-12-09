import React, { Suspense, lazy } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './admin/hooks/useAuth';
import { WebsiteDataProvider } from './context/WebsiteDataContext';
import { ToastProvider } from './design-system';
import { PortfolioHome } from './pages/PortfolioHome';
import { ProtectedRoute } from './admin/components/ProtectedRoute';

const ProjectDetailPage = lazy(() =>
  import('./pages/ProjectDetailPage').then((m) => ({ default: m.ProjectDetailPage }))
);
const ContactPage = lazy(() =>
  import('./pages/ContactPage').then((m) => ({ default: m.ContactPage }))
);
const NotFoundPage = lazy(() =>
  import('./pages/NotFoundPage').then((m) => ({ default: m.NotFoundPage }))
);

const AdminLayout = lazy(() =>
  import('./admin/layouts/AdminLayout').then((m) => ({ default: m.AdminLayout }))
);
const AdminLogin = lazy(() =>
  import('./admin/pages/AdminLogin').then((m) => ({ default: m.AdminLogin }))
);
const AdminDashboard = lazy(() =>
  import('./admin/pages/AdminDashboard').then((m) => ({ default: m.AdminDashboard }))
);
const ContentManager = lazy(() =>
  import('./admin/pages/ContentManager').then((m) => ({ default: m.ContentManager }))
);
const HeaderManager = lazy(() =>
  import('./admin/pages/HeaderManager').then((m) => ({ default: m.HeaderManager }))
);
const SectionsManager = lazy(() =>
  import('./admin/pages/SectionsManager').then((m) => ({ default: m.SectionsManager }))
);
const FooterContactManager = lazy(() =>
  import('./admin/pages/FooterContactManager').then((m) => ({ default: m.FooterContactManager }))
);
const ProjectsManager = lazy(() =>
  import('./admin/pages/ProjectsManager').then((m) => ({ default: m.ProjectsManager }))
);
const ProjectEditor = lazy(() =>
  import('./admin/pages/ProjectEditor').then((m) => ({ default: m.ProjectEditor }))
);
const SkillsManager = lazy(() =>
  import('./admin/pages/SkillsManager').then((m) => ({ default: m.SkillsManager }))
);
const ServicesManager = lazy(() =>
  import('./admin/pages/ServicesManager').then((m) => ({ default: m.ServicesManager }))
);
const MediaManager = lazy(() =>
  import('./admin/pages/MediaManager').then((m) => ({ default: m.MediaManager }))
);
const CategoriesManager = lazy(() =>
  import('./admin/pages/CategoriesManager').then((m) => ({ default: m.CategoriesManager }))
);
const SettingsManager = lazy(() =>
  import('./admin/pages/SettingsManager').then((m) => ({ default: m.SettingsManager }))
);
const ProfileOverview = lazy(() =>
  import('./admin/pages/ProfileOverview').then((m) => ({ default: m.ProfileOverview }))
);
const DesignSystemDocs = lazy(() =>
  import('./admin/pages/DesignSystemDocs').then((m) => ({ default: m.DesignSystemDocs }))
);
const AccessDenied = lazy(() =>
  import('./admin/pages/AccessDenied').then((m) => ({ default: m.AccessDenied }))
);

export const App: React.FC = () => {
  return (
    <AuthProvider>
      <WebsiteDataProvider>
        <ToastProvider>
          <BrowserRouter
            future={{
              v7_startTransition: true,
              v7_relativeSplatPath: true,
            }}
          >
            <Suspense fallback={<div className="min-h-screen bg-background" />}>
              <Routes>
              {/* Public Portfolio Route (Exact Unchanged Experience) */}
              <Route path="/" element={<PortfolioHome />} />
              <Route path="/work/:slug" element={<ProjectDetailPage />} />
              <Route path="/contact" element={<ContactPage />} />

              {/* Admin Login Route */}
              <Route path="/admin/login" element={<AdminLogin />} />

              {/* Explicit Access Denied Page */}
              <Route path="/admin/access-denied" element={<AccessDenied />} />

              {/* Protected Admin Routes (Requires 'editor' or 'admin' role) */}
              <Route
                path="/admin"
                element={
                  <ProtectedRoute requiredRole="editor">
                    <AdminLayout />
                  </ProtectedRoute>
                }
              >
                <Route index element={<AdminDashboard />} />
                <Route path="dashboard" element={<AdminDashboard />} />
                <Route path="profile" element={<ProfileOverview />} />
                <Route path="content" element={<ContentManager />} />
                <Route path="content/header" element={<HeaderManager />} />
                <Route path="content/sections" element={<SectionsManager />} />
                <Route path="content/footer" element={<FooterContactManager />} />
                <Route path="categories" element={<CategoriesManager />} />
                <Route path="projects" element={<ProjectsManager />} />
                <Route path="projects/new" element={<ProjectEditor mode="create" />} />
                <Route path="projects/:id/edit" element={<ProjectEditor mode="edit" />} />
                <Route path="skills" element={<SkillsManager />} />
                <Route path="services" element={<ServicesManager />} />
                <Route path="media" element={<MediaManager />} />
                {/* Design System Living Documentation */}
                <Route path="design-system" element={<DesignSystemDocs />} />
                {/* Settings Route explicitly requires 'admin' role */}
                <Route
                  path="settings"
                  element={
                    <ProtectedRoute requiredRole="admin">
                      <SettingsManager />
                    </ProtectedRoute>
                  }
                />
              </Route>

              {/* Custom 404 Page */}
              <Route path="*" element={<NotFoundPage />} />
              </Routes>
            </Suspense>
          </BrowserRouter>
        </ToastProvider>
      </WebsiteDataProvider>
    </AuthProvider>
  );
};

export default App;
