import { useEffect, useState } from 'react';
import API from '../api/axios';
import { useNavigate } from 'react-router-dom';

export default function Cart() {
  const [cart, setCart] = useState(null);
  const [addresses, setAddresses] = useState([]);
  const [selectedAddress, setSelectedAddress] = useState('');
  const [newAddress, setNewAddress] = useState({ street: '', city: '', state: '', pincode: '', country: '' });
  const [showAddressForm, setShowAddressForm] = useState(false);
  const [message, setMessage] = useState({ text: '', type: '' });
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    fetchCart();
    fetchAddresses();
  }, []);

  const fetchCart = async () => {
    try {
      const res = await API.get('/api/cart');
      setCart(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  const fetchAddresses = async () => {
    try {
      const res = await API.get('/api/addresses');
      setAddresses(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  const removeItem = async (productId) => {
    try {
      await API.delete(`/api/cart/remove/${productId}`);
      fetchCart();
    } catch (err) {
      console.error(err);
    }
  };

  const updateQuantity = async (productId, quantity) => {
    if (quantity < 1) return;
    try {
      await API.put('/api/cart/update', { productId, quantity });
      fetchCart();
    } catch (err) {
      console.error(err);
    }
  };

  const addAddress = async (e) => {
    e.preventDefault();
    try {
      await API.post('/api/addresses', newAddress);
      setShowAddressForm(false);
      setNewAddress({ street: '', city: '', state: '', pincode: '', country: '' });
      fetchAddresses();
      setMessage({ text: 'Address added successfully!', type: 'success' });
      setTimeout(() => setMessage({ text: '', type: '' }), 2000);
    } catch (err) {
      setMessage({ text: 'Failed to add address.', type: 'error' });
    }
  };

  const checkout = async () => {
    if (!selectedAddress) {
      setMessage({ text: 'Please select a delivery address.', type: 'error' });
      return;
    }
    setLoading(true);
    try {
      await API.post('/api/orders/checkout', { addressId: parseInt(selectedAddress) });
      setMessage({ text: 'Order placed successfully!', type: 'success' });
      setTimeout(() => navigate('/orders'), 1500);
    } catch (err) {
      setMessage({ text: err.response?.data?.error || 'Checkout failed. Check inventory.', type: 'error' });
    } finally {
      setLoading(false);
    }
  };

  const total = cart?.items?.reduce((sum, item) => sum + item.product.price * item.quantity, 0) || 0;

  return (
    <div className="p-6 max-w-4xl mx-auto">
      <h2 className="text-2xl font-bold mb-1 text-gray-800">My Cart</h2>
      <p className="text-gray-500 text-sm mb-4">Review your items and place order</p>

      {message.text && (
        <div className={`px-4 py-2 rounded mb-4 text-sm border ${message.type === 'success' ? 'bg-green-50 border-green-300 text-green-700' : 'bg-red-50 border-red-300 text-red-600'}`}>
          {message.text}
        </div>
      )}

      {/* Cart Items */}
      {!cart?.items?.length ? (
        <div className="bg-white border rounded-lg p-8 text-center text-gray-500">
          Your cart is empty.
        </div>
      ) : (
        <div className="space-y-3 mb-6">
          {cart.items.map((item) => (
            <div key={item.id} className="bg-white border rounded-lg p-4 flex justify-between items-center shadow-sm">
              <div>
                <p className="font-semibold text-gray-800">{item.product.name}</p>
                <p className="text-blue-700 font-medium">₹{item.product.price}</p>
              </div>
              <div className="flex items-center gap-3">
                <button onClick={() => updateQuantity(item.product.id, item.quantity - 1)}
                  className="w-7 h-7 border rounded text-gray-600 hover:bg-gray-100 font-bold">−</button>
                <span className="font-semibold">{item.quantity}</span>
                <button onClick={() => updateQuantity(item.product.id, item.quantity + 1)}
                  className="w-7 h-7 border rounded text-gray-600 hover:bg-gray-100 font-bold">+</button>
                <span className="text-gray-700 font-medium w-24 text-right">
                  ₹{(item.product.price * item.quantity).toFixed(2)}
                </span>
                <button onClick={() => removeItem(item.product.id)}
                  className="text-red-500 hover:text-red-700 text-sm ml-2">Remove</button>
              </div>
            </div>
          ))}
        </div>
      )}

      {cart?.items?.length > 0 && (
        <div className="bg-white border rounded-lg p-5 shadow-sm">
          <p className="text-xl font-bold text-gray-800 mb-4">Total: ₹{total.toFixed(2)}</p>

          {/* Address Section */}
          <div className="mb-4">
            <div className="flex justify-between items-center mb-2">
              <label className="font-medium text-gray-700">Delivery Address</label>
              <button onClick={() => setShowAddressForm(!showAddressForm)}
                className="text-blue-700 text-sm hover:underline">
                {showAddressForm ? 'Cancel' : '+ Add New Address'}
              </button>
            </div>

            {showAddressForm && (
              <form onSubmit={addAddress} className="border rounded p-3 mb-3 bg-gray-50 grid grid-cols-2 gap-2">
                <input placeholder="Street" className="border px-2 py-1 rounded text-sm col-span-2"
                  value={newAddress.street} onChange={(e) => setNewAddress({ ...newAddress, street: e.target.value })} required />
                <input placeholder="City" className="border px-2 py-1 rounded text-sm"
                  value={newAddress.city} onChange={(e) => setNewAddress({ ...newAddress, city: e.target.value })} required />
                <input placeholder="State" className="border px-2 py-1 rounded text-sm"
                  value={newAddress.state} onChange={(e) => setNewAddress({ ...newAddress, state: e.target.value })} required />
                <input placeholder="Pincode" className="border px-2 py-1 rounded text-sm"
                  value={newAddress.pincode} onChange={(e) => setNewAddress({ ...newAddress, pincode: e.target.value })} required />
                <input placeholder="Country" className="border px-2 py-1 rounded text-sm"
                  value={newAddress.country} onChange={(e) => setNewAddress({ ...newAddress, country: e.target.value })} required />
                <button type="submit"
                  className="col-span-2 bg-blue-700 text-white py-1 rounded text-sm hover:bg-blue-800">
                  Save Address
                </button>
              </form>
            )}

            <select className="w-full border border-gray-300 px-3 py-2 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
              value={selectedAddress} onChange={(e) => setSelectedAddress(e.target.value)}>
              <option value="">Select delivery address</option>
              {addresses.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.street}, {a.city}, {a.state} - {a.pincode}
                </option>
              ))}
            </select>
          </div>

          <button onClick={checkout} disabled={loading}
            className="w-full bg-green-600 text-white py-2 rounded font-semibold hover:bg-green-700 disabled:opacity-50">
            {loading ? 'Placing Order...' : 'Place Order'}
          </button>
        </div>
      )}
    </div>
  );
}