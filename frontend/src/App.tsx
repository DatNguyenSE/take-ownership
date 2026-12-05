import { useEffect } from 'react';
import { Link, Outlet, Route, Routes, useLocation } from 'react-router';
import { Footer, Header } from './components/Header';
import { RequireUser } from './lib/session';
import { AuthPage } from './pages/AuthPage';
import { CartPage } from './pages/CartPage';
import { CheckoutPage } from './pages/CheckoutPage';
import { Home } from './pages/Home';
import { OrderPage } from './pages/OrderPage';
import { PhotoPage } from './pages/PhotoPage';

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
      Không có trang này.{' '}
      <Link to="/" className="font-semibold underline">
        Về cửa hàng
      </Link>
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
          <Route path="anh/:id" element={<PhotoPage />} />
          <Route path="gio-hang" element={<CartPage />} />
          <Route path="thanh-toan" element={<RequireUser><CheckoutPage /></RequireUser>} />
          <Route path="don-hang/:code" element={<RequireUser><OrderPage /></RequireUser>} />
          <Route path="dang-nhap" element={<AuthPage mode="login" />} />
          <Route path="dang-ky" element={<AuthPage mode="register" />} />
          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
    </>
  );
}
