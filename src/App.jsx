import { lazy, Suspense } from 'react'
import { Route, Routes } from 'react-router-dom'
import RouteLoader from './components/common/RouteLoader'

const Checkout = lazy(() => import('./pages/Checkout'))
const MyOrders = lazy(() => import('./pages/MyOrders'))
const OrderConfirmation = lazy(() => import('./pages/OrderConfirmation'))
const AppRouter = lazy(() => import('./routes/AppRouter'))

const App = () => (
  <Suspense fallback={<RouteLoader />}>
    <Routes>
      <Route path="/checkout" element={<Checkout />} />
      <Route path="/order-confirmation" element={<OrderConfirmation />} />
      <Route path="/my-orders" element={<MyOrders />} />
      <Route path="/*" element={<AppRouter />} />
    </Routes>
  </Suspense>
)

export default App
