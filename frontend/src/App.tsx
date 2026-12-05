import { useEffect } from 'react';
import { Link, Outlet, Route, Routes, useLocation } from 'react-router';
import { Footer, Header } from './components/Header';
import { AdminRegistrations } from './pages/AdminRegistrations';
import { AdminSessionForm } from './pages/AdminSessionForm';
import { AdminSessions } from './pages/AdminSessions';
import { Confirmation } from './pages/Confirmation';
import { Home } from './pages/Home';
import { SessionPage } from './pages/SessionPage';

function Layout() {
  return (
    <div className="mx-auto flex min-h-screen max-w-6xl flex-col px-6 pt-3 pb-10">
      <Header />
      <main id="main" className="flex flex-1 flex-col gap-6 pt-6">
        <Outlet />
      </main>
      <Footer />
    </div>
  );
}

function NotFound() {
  return (
    <p className="panel p-6">
      Không có trang này. <Link to="/" className="font-semibold underline">Về lịch phiên</Link>
    </p>
  );
}

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

export function App() {
  return (
    <>
      <ScrollToTop />
      <Routes>
        <Route element={<Layout />}>
          <Route index element={<Home />} />
          <Route path="phien/:id" element={<SessionPage />} />
          <Route path="dang-ky/:code" element={<Confirmation />} />
          <Route path="admin" element={<AdminSessions />} />
          <Route path="admin/phien/moi" element={<AdminSessionForm />} />
          <Route path="admin/phien/:id" element={<AdminSessionForm />} />
          <Route path="admin/dang-ky" element={<AdminRegistrations />} />
          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
    </>
  );
}
