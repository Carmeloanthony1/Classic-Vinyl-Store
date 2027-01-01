import Nav from './Component/nav';
import { Routes, Route, useLocation } from 'react-router-dom';
import Home from './Component/home';
import Gsap from './Component/gsap_intro';
import Category from './Category';
import Detail from './Component/detail_product';
import BuySingle from './Component/buy_single';
import Signup from './Signup';
import Login from './Login';
import Cart from './Component/cart';
import Member from './Component/member';
import PaymentPaid from './Component/Paymentpaid';
import Order from './Component/Order';
import About from './About';
import AllCategories from './AllCategories';

export default function App() {
  const location = useLocation();

  const halaman_tanpanav =
    location.pathname === '/' ||
    location.pathname.startsWith('/Payment') ||
    location.pathname.startsWith('/product/') ||
    location.pathname === '/Signup' ||
    location.pathname === '/login' ||
    location.pathname.startsWith('/category') ||
    location.pathname === '/Cart' ||
    location.pathname === '/Member' ||
    location.pathname.startsWith('/payment-paid') ||
    location.pathname === '/orders' ||
    location.pathname === '/Login' ||
    location.pathname === '/categories';
  return (
    <div>
      {!halaman_tanpanav && <Nav />}
      <div className="flex-1 min-h-0">
        <Routes>
          <Route path="/" element={<Gsap />} />
          <Route path="/Signup" element={<Signup />} />
          <Route path="/Login" element={<Login />} />
          <Route path="/Payment/:id/:order_id" element={<BuySingle />} />
          <Route path="/Home" element={<Home />} />
          <Route path="/category/:category" element={<Category />} />
          <Route path="/product/:id" element={<Detail />} />
          <Route path="/Cart" element={<Cart />} />
          <Route path="/Member" element={<Member />} />
          <Route path="/payment-paid/:orderId" element={<PaymentPaid />} />
          <Route path="/orders" element={<Order />} />
          <Route path="/about" element={<About />} />
          <Route path="/categories" element={<AllCategories />} />
        </Routes>
      </div>
    </div>
  );
}
