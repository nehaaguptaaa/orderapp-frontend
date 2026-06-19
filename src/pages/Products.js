import { useEffect, useState } from 'react';
import API from '../api/axios';
import { useAuth } from '../context/AuthContext';

export default function Products() {
  const { user } = useAuth();
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState('');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchProducts();
    fetchCategories();
  }, []);

  const fetchProducts = async (categoryId = '') => {
    try {
      setLoading(true);
      const url = categoryId ? `/api/products/category/${categoryId}` : '/api/products';
      const res = await API.get(url);
      setProducts(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const fetchCategories = async () => {
    try {
      const res = await API.get('/api/superadmin/categories');
      setCategories(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  const handleCategoryChange = (e) => {
    const val = e.target.value;
    setSelectedCategory(val);
    fetchProducts(val);
  };

  const addToCart = async (productId) => {
    try {
      await API.post('/api/cart/add', { productId, quantity: 1 });
      setMessage('Item added to cart successfully!');
      setTimeout(() => setMessage(''), 2000);
    } catch (err) {
      setMessage('Failed to add item to cart.');
      setTimeout(() => setMessage(''), 2000);
    }
  };

  return (
    <div className="p-6 max-w-6xl mx-auto">
      <h2 className="text-2xl font-bold mb-1 text-gray-800">Products</h2>
      <p className="text-gray-500 text-sm mb-4">Browse all available products</p>

      {message && (
        <div className="bg-green-50 border border-green-300 text-green-700 px-4 py-2 rounded mb-4 text-sm">
          {message}
        </div>
      )}

      <div className="mb-6">
        <select
          className="border border-gray-300 px-3 py-2 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
          value={selectedCategory}
          onChange={handleCategoryChange}
        >
          <option value="">All Categories</option>
          {categories.map((cat) => (
            <option key={cat.id} value={cat.id}>{cat.name}</option>
          ))}
        </select>
      </div>

      {loading ? (
        <p className="text-gray-500">Loading products...</p>
      ) : products.length === 0 ? (
        <p className="text-gray-500">No products found.</p>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {products.map((p) => (
            <div key={p.id} className="bg-white border rounded-lg shadow-sm p-4 flex flex-col justify-between">
              <div>
                <span className="text-xs bg-blue-100 text-blue-700 px-2 py-1 rounded mb-2 inline-block">
                  {p.categoryName}
                </span>
                <h3 className="font-bold text-lg text-gray-800 mt-1">{p.name}</h3>
                <p className="text-gray-500 text-sm mb-3">{p.description}</p>
              </div>
              <div>
                <p className="text-blue-700 font-bold text-lg">₹{p.price}</p>
                <p className={`text-xs mb-3 ${p.availableQuantity > 0 ? 'text-green-600' : 'text-red-500'}`}>
                  {p.availableQuantity > 0 ? `In Stock: ${p.availableQuantity}` : 'Out of Stock'}
                </p>
                {user.role === 'USER' && (
                  <button
                    onClick={() => addToCart(p.id)}
                    disabled={p.availableQuantity === 0}
                    className="w-full bg-blue-700 text-white py-2 rounded hover:bg-blue-800 text-sm font-medium disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    Add to Cart
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}