import { useEffect } from 'react';
import { Link, Outlet, Route, Routes, useLocation } from 'react-router';

import { Footer, Header } from './components/Header';
import { EmptyState } from './components/ui';
import { AdminLayout } from './pages/admin/AdminLayout';
import { AdminOrders } from './pages/admin/AdminOrders';
import { AdminOverview } from './pages/admin/AdminOverview';
import { AdminProductForm } from './pages/admin/AdminProductForm';
import { AdminProducts } from './pages/admin/AdminProducts';
import { CartPage } from './pages/CartPage';
import { CheckoutPage } from './pages/CheckoutPage';
import { CompareBar, ComparePage } from './pages/ComparePage';
import { Home } from './pages/Home';
import { LookupPage } from './pages/LookupPage';
import { OrderPage } from './pages/OrderPage';
import { ProductPage } from './pages/ProductPage';

function StoreLayout() {
  return (
    <div className="mx-auto flex min-h-screen max-w-7xl flex-col px-6 pt-3 pb-10">
      <a href="#main" className="absolute -top-12 left-4 z-50 rounded-xl bg-midnight px-4 py-2 text-white focus:top-4">
        Bỏ qua đến nội dung
      </a>
      <Header />
      <main id="main" className="flex flex-1 flex-col gap-8 pt-8">
        <Outlet />
      </main>
      <Footer />
      <CompareBar />
    </div>
  );
}

function NotFound() {
  return (
    <EmptyState title="Không có trang này" action={<Link to="/" className="btn btn-primary">Về cửa hàng</Link>}>
      Đường dẫn có thể đã thay đổi.
    </EmptyState>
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
        <Route element={<StoreLayout />}>
          <Route index element={<Home />} />
          <Route path="san-pham/:id" element={<ProductPage />} />
          <Route path="gio-hang" element={<CartPage />} />
          <Route path="thanh-toan" element={<CheckoutPage />} />
          <Route path="don-hang/:code" element={<OrderPage />} />
          <Route path="tra-cuu" element={<LookupPage />} />
          <Route path="so-sanh" element={<ComparePage />} />
          <Route path="*" element={<NotFound />} />
        </Route>
        <Route path="admin" element={<AdminLayout />}>
          <Route index element={<AdminOverview />} />
          <Route path="san-pham" element={<AdminProducts />} />
          <Route path="san-pham/moi" element={<AdminProductForm />} />
          <Route path="san-pham/:id" element={<AdminProductForm />} />
          <Route path="don-hang" element={<AdminOrders />} />
        </Route>
      </Routes>
    </>
  );
}
