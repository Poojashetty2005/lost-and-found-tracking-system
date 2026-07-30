import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AuthProvider } from '@/context/AuthContext';
import { ThemeProvider } from '@/context/ThemeContext';
import { NotificationProvider } from '@/context/NotificationContext';
import ProtectedRoute from '@/components/layout/ProtectedRoute';

import MainLayout from '@/layouts/MainLayout';
import AuthLayout from '@/layouts/AuthLayout';
import DashboardLayout from '@/layouts/DashboardLayout';

import LandingPage from '@/pages/LandingPage';
import NotFoundPage from '@/pages/NotFoundPage';

import LoginPage from '@/pages/auth/LoginPage';
import RegisterPage from '@/pages/auth/RegisterPage';
import ForgotPasswordPage from '@/pages/auth/ForgotPasswordPage';
import ResetPasswordPage from '@/pages/auth/ResetPasswordPage';

import LostItemsPage from '@/pages/items/LostItemsPage';
import LostItemDetailPage from '@/pages/items/LostItemDetailPage';
import ReportLostItemPage from '@/pages/items/ReportLostItemPage';
import FoundItemsPage from '@/pages/items/FoundItemsPage';
import FoundItemDetailPage from '@/pages/items/FoundItemDetailPage';
import ReportFoundItemPage from '@/pages/items/ReportFoundItemPage';

import ClaimDetailPage from '@/pages/claims/ClaimDetailPage';

import ProfilePage from '@/pages/ProfilePage';

import DashboardOverviewPage from '@/pages/dashboard/DashboardOverviewPage';
import MyLostItemsPage from '@/pages/dashboard/MyLostItemsPage';
import MyFoundItemsPage from '@/pages/dashboard/MyFoundItemsPage';
import MyClaimsPage from '@/pages/dashboard/MyClaimsPage';
import BookmarksPage from '@/pages/dashboard/BookmarksPage';

import AdminAnalyticsPage from '@/pages/admin/AdminAnalyticsPage';
import AdminUsersPage from '@/pages/admin/AdminUsersPage';
import AdminReportsPage from '@/pages/admin/AdminReportsPage';
import AdminCategoriesPage from '@/pages/admin/AdminCategoriesPage';
import AdminClaimsPage from '@/pages/admin/AdminClaimsPage';

function App() {
  return (
    <BrowserRouter>
      <ThemeProvider>
        <AuthProvider>
          <NotificationProvider>
            <Routes>
              {/* Public site */}
              <Route element={<MainLayout />}>
                <Route path="/" element={<LandingPage />} />
                <Route path="/lost-items" element={<LostItemsPage />} />
                <Route path="/lost-items/:id" element={<LostItemDetailPage />} />
                <Route path="/found-items" element={<FoundItemsPage />} />
                <Route path="/found-items/:id" element={<FoundItemDetailPage />} />

                <Route
                  path="/lost-items/new"
                  element={
                    <ProtectedRoute>
                      <ReportLostItemPage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/found-items/new"
                  element={
                    <ProtectedRoute>
                      <ReportFoundItemPage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/claims/:id"
                  element={
                    <ProtectedRoute>
                      <ClaimDetailPage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/profile"
                  element={
                    <ProtectedRoute>
                      <ProfilePage />
                    </ProtectedRoute>
                  }
                />
              </Route>

              {/* Auth */}
              <Route element={<AuthLayout />}>
                <Route path="/login" element={<LoginPage />} />
                <Route path="/register" element={<RegisterPage />} />
                <Route path="/forgot-password" element={<ForgotPasswordPage />} />
                <Route path="/reset-password/:token" element={<ResetPasswordPage />} />
              </Route>

              {/* User dashboard */}
              <Route
                path="/dashboard"
                element={
                  <ProtectedRoute>
                    <DashboardLayout />
                  </ProtectedRoute>
                }
              >
                <Route index element={<DashboardOverviewPage />} />
                <Route path="lost-items" element={<MyLostItemsPage />} />
                <Route path="found-items" element={<MyFoundItemsPage />} />
                <Route path="claims" element={<MyClaimsPage />} />
                <Route path="bookmarks" element={<BookmarksPage />} />
              </Route>

              {/* Admin */}
              <Route
                path="/admin"
                element={
                  <ProtectedRoute requireAdmin>
                    <DashboardLayout admin />
                  </ProtectedRoute>
                }
              >
                <Route index element={<AdminAnalyticsPage />} />
                <Route path="users" element={<AdminUsersPage />} />
                <Route path="reports" element={<AdminReportsPage />} />
                <Route path="categories" element={<AdminCategoriesPage />} />
                <Route path="claims" element={<AdminClaimsPage />} />
              </Route>

              <Route path="*" element={<NotFoundPage />} />
            </Routes>
          </NotificationProvider>
        </AuthProvider>
      </ThemeProvider>
    </BrowserRouter>
  );
}

export default App;
