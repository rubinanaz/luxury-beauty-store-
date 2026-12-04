import { lazy, Suspense } from 'react'
import { Navigate, Route, Routes } from 'react-router-dom'
import RouteLoader from '../components/common/RouteLoader'
import ScrollReset from '../components/common/ScrollReset'
import MainLayout from '../layouts/MainLayout'
import AboutLuxury from '../pages/AboutLuxury'
import ProtectedRoute from './ProtectedRoute'

const CartPage = lazy(() => import('../pages/CartPage'))
const CheckoutPage = lazy(() => import('../pages/CheckoutPage'))
const BlogPage = lazy(() => import('../pages/BlogPage'))
const BlogDetailsPage = lazy(() => import('../pages/BlogDetailsPage'))
const ContactPage = lazy(() => import('../pages/ContactPage'))
const ConsultationPage = lazy(() => import('../pages/ConsultationPage'))
const DiscoverRitualPage = lazy(() => import('../pages/DiscoverRitualPage'))
const HomePage = lazy(() => import('../pages/HomePage'))
const LoginPage = lazy(() => import('../pages/LoginPage'))
const NotFoundPage = lazy(() => import('../pages/NotFoundPage'))
const ProductDetailsPage = lazy(() => import('../pages/ProductDetailsPage'))
const RegisterPage = lazy(() => import('../pages/RegisterPage'))
const ShopPage = lazy(() => import('../pages/ShopPage'))
const WishlistPage = lazy(() => import('../pages/WishlistPage'))
const AccountPage = lazy(() => import('../pages/AccountPage'))
const LegalDocumentPage = lazy(() => import('../pages/LegalDocumentPage'))
const ReturnRefundPage = lazy(() => import('../pages/ReturnRefundPage'))
const FaqPage = lazy(() => import('../pages/FaqPage'))

const AdminLogin = lazy(() => import('../pages/admin/AdminLogin'))
const AdminLayout = lazy(() => import('../pages/admin/AdminLayout'))
const AdminDashboard = lazy(() => import('../pages/admin/Dashboard'))
const AdminProducts = lazy(() => import('../pages/admin/Products'))
const AdminAddEditProduct = lazy(() => import('../pages/admin/AddEditProduct'))
const AdminOrders = lazy(() => import('../pages/admin/Orders'))
const AdminCustomers = lazy(() => import('../pages/admin/Customers'))
const AdminSavedCarts = lazy(() => import('../pages/admin/SavedCarts'))
const AdminBlogManager = lazy(() => import('../pages/admin/BlogManager'))
const AdminSettings = lazy(() => import('../pages/admin/AdminSettings'))
const AdminReviews = lazy(() => import('../pages/admin/Reviews'))
const AdminConsultations = lazy(() => import('../pages/admin/Consultations'))

const AppRouter = () => (
  <>
    <ScrollReset />
    <Suspense fallback={<RouteLoader />}>
      <Routes>
        <Route element={<MainLayout />}>
          <Route path="/" element={<HomePage />} />
          <Route path="/about" element={<AboutLuxury />} />
          <Route path="/blog" element={<BlogPage />} />
          <Route path="/blog/:slug" element={<BlogDetailsPage />} />
          <Route path="/contact" element={<ContactPage />} />
          <Route path="/privacy-policy" element={<LegalDocumentPage />} />
          <Route path="/terms-of-service" element={<LegalDocumentPage />} />
          <Route path="/shipping-returns" element={<LegalDocumentPage />} />
          <Route path="/return-refund" element={<ReturnRefundPage />} />
          <Route path="/cookie-policy" element={<LegalDocumentPage />} />
          <Route path="/faq" element={<FaqPage />} />
          <Route path="/consultation" element={<ConsultationPage />} />
          <Route path="/discover-ritual" element={<DiscoverRitualPage />} />
          <Route path="/shop" element={<ShopPage />} />
          <Route path="/shop/:category" element={<ShopPage />} />
          <Route path="/product/:id" element={<ProductDetailsPage />} />
          <Route path="/cart" element={<CartPage />} />
          <Route path="/checkout" element={<CheckoutPage />} />
          <Route path="/wishlist" element={<WishlistPage />} />
          <Route
            path="/account"
            element={
              <ProtectedRoute>
                <AccountPage />
              </ProtectedRoute>
            }
          />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
        </Route>

        <Route path="/admin/login" element={<AdminLogin />} />
        <Route path="/admin" element={<AdminLayout />}>
          <Route index element={<Navigate to="dashboard" replace />} />
          <Route path="dashboard" element={<AdminDashboard />} />
          <Route path="products" element={<AdminProducts />} />
          <Route path="products/add" element={<AdminAddEditProduct />} />
          <Route path="products/edit/:id" element={<AdminAddEditProduct />} />
          <Route path="orders" element={<AdminOrders />} />
          <Route path="customers" element={<AdminCustomers />} />
          <Route path="saved-carts" element={<AdminSavedCarts />} />
          <Route path="blog" element={<AdminBlogManager />} />
          <Route path="reviews" element={<AdminReviews />} />
          <Route path="consultations" element={<AdminConsultations />} />
          <Route path="settings" element={<AdminSettings />} />
        </Route>

        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </Suspense>
  </>
)

export default AppRouter
