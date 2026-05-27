import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { Auth0AppBridge } from './auth/Auth0AppBridge';
import { Auth0ProviderWithNavigate } from './auth/Auth0ProviderWithNavigate';
import { CustomAuthProvider } from './auth/CustomAuthProvider';
import { useAppAuth } from './auth/AppAuthContext';
import { AuthCallbackHandler } from './components/AuthCallbackHandler';
import { Layout } from './components/Layout';
import { LoadingSpinner } from './components/LoadingSpinner';
import { ProtectedRoute } from './components/ProtectedRoute';
import { useCustomLogin } from './config/appConfig';
import { AdminPanelPage } from './pages/AdminPanelPage';
import { DashboardPage } from './pages/DashboardPage';
import { LoginPage } from './pages/LoginPage';
import { TaskFormPage } from './pages/TaskFormPage';
import { TaskListPage } from './pages/TaskListPage';

function DefaultRedirect() {
  const { isAuthenticated, isLoading } = useAppAuth();
  if (isLoading) {
    return <LoadingSpinner message="Loading..." />;
  }
  return <Navigate to={isAuthenticated ? '/' : '/login'} replace />;
}

function AppRoutes() {
  const routes = (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route element={<ProtectedRoute />}>
        <Route element={<Layout />}>
          <Route index element={<DashboardPage />} />
          <Route path="tasks" element={<TaskListPage />} />
          <Route path="tasks/new" element={<TaskFormPage />} />
          <Route path="tasks/:id/edit" element={<TaskFormPage />} />
          <Route path="admin" element={<AdminPanelPage />} />
        </Route>
      </Route>
      <Route path="*" element={<DefaultRedirect />} />
    </Routes>
  );

  if (useCustomLogin) {
    return routes;
  }

  return <AuthCallbackHandler>{routes}</AuthCallbackHandler>;
}

function App() {
  return (
    <BrowserRouter>
      {useCustomLogin ? (
        <CustomAuthProvider>
          <AppRoutes />
        </CustomAuthProvider>
      ) : (
        <Auth0ProviderWithNavigate>
          <Auth0AppBridge>
            <AppRoutes />
          </Auth0AppBridge>
        </Auth0ProviderWithNavigate>
      )}
    </BrowserRouter>
  );
}

export default App;
