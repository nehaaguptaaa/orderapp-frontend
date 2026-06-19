import { BrowserRouter, Routes, Route, Navigate, Link } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import Login from './pages/Login';
import Register from './pages/Register';
import Products from './pages/Products';
import Cart from './pages/Cart';
import Orders from './pages/Orders';
import AdminProducts from './pages/AdminProducts';
import ManageUsers from './pages/ManageUsers';
import ManageCategories from './pages/ManageCategories';
import AllOrders from './pages/AllOrders';

const Navbar = () => {
  const { user, logout } = useAuth();
  if (!user) return null;

  return (
    <nav className="bg-blue-700 text-white px-6 py-3 flex justify-between items-center shadow">
      <span className="font-bold text-xl">🛒 OrderApp</span>
      <div className="flex gap-5 items-center text-sm">

        {/* USER links */}
        {user.role === 'USER' && (
          <>
            <Link to="/products" className="hover:underline">Products</Link>
            <Link to="/cart" className="hover:underline">Cart</Link>
            <Link to="/orders" className="hover:underline">My Orders</Link>
          </>
        )}

        {/* ADMIN links */}
        {user.role === 'ADMIN' && (
          <>
            <Link to="/products" className="hover:underline">Products</Link>
            <Link to="/admin/products" className="hover:underline">Manage Products</Link>
          </>
        )}

        {/* SUPER_ADMIN links */}
        {user.role === 'SUPER_ADMIN' && (
          <>
            <Link to="/products" className="hover:underline">Products</Link>
            <Link to="/admin/products" className="hover:underline">Manage Products</Link>
            <Link to="/superadmin/categories" className="hover:underline">Categories</Link>
            <Link to="/superadmin/users" className="hover:underline">Users</Link>
            <Link to="/superadmin/orders" className="hover:underline">All Orders</Link>
          </>
        )}

        <span className="bg-blue-900 px-2 py-1 rounded text-xs">{user.role}</span>
        <button
          onClick={logout}
          className="bg-white text-blue-700 px-3 py-1 rounded text-xs font-semibold hover:bg-gray-100"
        >
          Logout
        </button>
      </div>
    </nav>
  );
};

const PrivateRoute = ({ children, roles }) => {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" />;
  if (roles && !roles.includes(user.role)) return <Navigate to="/products" />;
  return children;
};

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Navbar />
        <div className="bg-gray-100 min-h-screen">
          <Routes>
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />

            {/* USER routes */}
            <Route path="/products" element={<PrivateRoute><Products /></PrivateRoute>} />
            <Route path="/cart" element={<PrivateRoute roles={['USER']}><Cart /></PrivateRoute>} />
            <Route path="/orders" element={<PrivateRoute roles={['USER']}><Orders /></PrivateRoute>} />

            {/* ADMIN routes */}
            <Route path="/admin/products" element={<PrivateRoute roles={['ADMIN', 'SUPER_ADMIN']}><AdminProducts /></PrivateRoute>} />

            {/* SUPER_ADMIN routes */}
            <Route path="/superadmin/categories" element={<PrivateRoute roles={['SUPER_ADMIN']}><ManageCategories /></PrivateRoute>} />
            <Route path="/superadmin/users" element={<PrivateRoute roles={['SUPER_ADMIN']}><ManageUsers /></PrivateRoute>} />
            <Route path="/superadmin/orders" element={<PrivateRoute roles={['SUPER_ADMIN']}><AllOrders /></PrivateRoute>} />

            <Route path="*" element={<Navigate to="/login" />} />
          </Routes>
        </div>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;