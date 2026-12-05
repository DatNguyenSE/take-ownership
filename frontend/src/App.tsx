import { useEffect } from 'react';
import { Link, Outlet, Route, Routes, useLocation } from 'react-router';
import { Footer, Header } from './components/Header';
import { RequireUser } from './lib/session';
import { AdminLayout } from './pages/admin/AdminLayout';
import { AdminOrders } from './pages/admin/AdminOrders';
import { AdminPhotoForm } from './pages/admin/AdminPhotoForm';
import { AdminPhotos } from './pages/admin/AdminPhotos';
import { AdminUsers } from './pages/admin/AdminUsers';
import { AuthPage } from './pages/AuthPage';
import { CartPage } from './pages/CartPage';
import { CheckoutPage } from './pages/CheckoutPage';
import { Home } from './pages/Home';
import { LeaderboardPage } from './pages/LeaderboardPage';
import { MyPhotosPage } from './pages/MyPhotosPage';
import { MyShopPage } from './pages/MyShopPage';
import { OrderPage } from './pages/OrderPage';
import { PhotoPage } from './pages/PhotoPage';

function Layout() {
  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      <main id="main" className="mx-auto flex w-full max-w-[1400px] flex-1 flex-col gap-12 px-4 pt-8 pb-10 md:px-6">
        <Outlet />
      </main>
      <Footer />
    </div>
  );
}

function NotFound() {
  return (
    <p className="panel p-6">
      This page does not exist.{' '}
      <Link to="/" className="font-semibold underline">
        Back to Explore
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
          <Route path="photo/:id" element={<PhotoPage />} />
          <Route path="leaderboard" element={<LeaderboardPage />} />
          <Route path="basket" element={<CartPage />} />
          <Route path="vote" element={<RequireUser><CheckoutPage /></RequireUser>} />
          <Route path="votes/:code" element={<RequireUser><OrderPage /></RequireUser>} />
          <Route path="sign-in" element={<AuthPage mode="login" />} />
          <Route path="sign-up" element={<AuthPage mode="register" />} />
          <Route path="my-votes" element={<RequireUser><MyPhotosPage /></RequireUser>} />
          <Route path="my-shots" element={<RequireUser><MyShopPage /></RequireUser>} />
          <Route path="admin" element={<AdminLayout />}>
            <Route index element={<AdminPhotos />} />
            <Route path="photo/:id" element={<AdminPhotoForm />} />
            <Route path="votes" element={<AdminOrders />} />
            <Route path="accounts" element={<AdminUsers />} />
          </Route>
          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
    </>
  );
}
