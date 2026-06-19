import { useEffect, useState } from 'react';
import API from '../api/axios';

const emptyForm = { name: '', description: '', price: '', categoryId: '', initialQuantity: '' };

export default function AdminProducts() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [editId, setEditId] = useState(null);
  const [message, setMessage] = useState({ text: '', type: '' });

  useEffect(() => {
    fetchProducts();
    fetchCategories();
  }, []);

  const fetchProducts = async () => {
    try {
      const res = await API.get('/api/products');
      setProducts(res.data);
    } catch (err) { console.error(err); }
  };

  const fetchCategories = async () => {
    try {
      const res = await API.get('/api/superadmin/categories');
      setCategories(res.data);
    } catch (err) { console.error(err); }
  };

  const showMsg = (text, type = 'success') => {
    setMessage({ text, type });
    setTimeout(() => setMessage({ text: '', type: '' }), 2500);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        ...form,
        price: parseFloat(form.price),
        categoryId: parseInt(form.categoryId),
        initialQuantity: parseInt(form.initialQuantity),
      };
      if (editId) {
        await API.put(`/api/admin/products/${editId}`, payload);
        showMsg('Product updated successfully!');
      } else {
        await API.post('/api/admin/products', payload);
        showMsg('Product added successfully!');
      }
      setForm(emptyForm);
      setEditId(null);
      fetchProducts();
    } catch (err) {
      showMsg('Failed to save product.', 'error');
    }
  };

  const handleEdit = (p) => {
    setEditId(p.id);
    setForm({
      name: p.name,
      description: p.description || '',
      price: p.price,
      categoryId: categories.find((c) => c.name === p.categoryName)?.id || '',
      initialQuantity: p.availableQuantity,
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleToggle = async (id, enabled) => {
    try {
      await API.patch(`/api/admin/products/${id}/toggle?enabled=${!enabled}`);
      fetchProducts();
      showMsg(`Product ${!enabled ? 'enabled' : 'disabled'} successfully!`);
    } catch (err) {
      showMsg('Failed to update product status.', 'error');
    }
  };

  const handleCancel = () => {
    setForm(emptyForm);
    setEditId(null);
  };

  return (
    <div className="p-6 max-w-6xl mx-auto">
      <h2 className="text-2xl font-bold mb-1 text-gray-800">Manage Products</h2>
      <p className="text-gray-500 text-sm mb-4">Add, edit, or disable products</p>

      {message.text && (
        <div className={`px-4 py-2 rounded mb-4 text-sm border ${message.type === 'success' ? 'bg-green-50 border-green-300 text-green-700' : 'bg-red-50 border-red-300 text-red-600'}`}>
          {message.text}
        </div>
      )}

      {/* Form */}
      <div className="bg-white border rounded-lg p-5 mb-6 shadow-sm">
        <h3 className="font-semibold text-gray-700 mb-3">{editId ? 'Edit Product' : 'Add New Product'}</h3>
        <form onSubmit={handleSubmit} className="grid grid-cols-2 gap-3">
          <div>
            <label className="text-sm text-gray-600 mb-1 block">Product Name</label>
            <input placeholder="Enter product name" className="w-full border border-gray-300 px-3 py-2 rounded text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
          </div>
          <div>
            <label className="text-sm text-gray-600 mb-1 block">Description</label>
            <input placeholder="Enter description" className="w-full border border-gray-300 px-3 py-2 rounded text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
          </div>
          <div>
            <label className="text-sm text-gray-600 mb-1 block">Price (₹)</label>
            <input type="number" placeholder="Enter price" className="w-full border border-gray-300 px-3 py-2 rounded text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} required />
          </div>
          <div>
            <label className="text-sm text-gray-600 mb-1 block">Stock Quantity</label>
            <input type="number" placeholder="Enter quantity" className="w-full border border-gray-300 px-3 py-2 rounded text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              value={form.initialQuantity} onChange={(e) => setForm({ ...form, initialQuantity: e.target.value })} required />
          </div>
          <div>
            <label className="text-sm text-gray-600 mb-1 block">Category</label>
            <select className="w-full border border-gray-300 px-3 py-2 rounded text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              value={form.categoryId} onChange={(e) => setForm({ ...form, categoryId: e.target.value })} required>
              <option value="">Select category</option>
              {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </div>
          <div className="flex gap-2 items-end">
            <button type="submit"
              className="flex-1 bg-blue-700 text-white py-2 rounded font-semibold hover:bg-blue-800 text-sm">
              {editId ? 'Update Product' : 'Add Product'}
            </button>
            {editId && (
              <button type="button" onClick={handleCancel}
                className="flex-1 border border-gray-300 text-gray-600 py-2 rounded font-semibold hover:bg-gray-50 text-sm">
                Cancel
              </button>
            )}
          </div>
        </form>
      </div>

      {/* Product List */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {products.map((p) => (
          <div key={p.id} className={`bg-white border rounded-lg shadow-sm p-4 ${!p.enabled ? 'opacity-60' : ''}`}>
            <div className="flex justify-between items-start mb-1">
              <h3 className="font-bold text-gray-800">{p.name}</h3>
              <span className={`text-xs px-2 py-0.5 rounded-full ${p.enabled ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-600'}`}>
                {p.enabled ? 'Active' : 'Disabled'}
              </span>
            </div>
            <p className="text-sm text-gray-500 mb-2">{p.description}</p>
            <p className="text-blue-700 font-bold">₹{p.price}</p>
            <p className="text-xs text-gray-500 mb-1">Stock: {p.availableQuantity}</p>
            <p className="text-xs text-gray-400 mb-3">Category: {p.categoryName}</p>
            <div className="flex gap-2">
              <button onClick={() => handleEdit(p)}
                className="flex-1 bg-yellow-500 text-white py-1.5 rounded text-sm hover:bg-yellow-600">
                Edit
              </button>
              <button onClick={() => handleToggle(p.id, p.enabled)}
                className={`flex-1 py-1.5 rounded text-sm text-white ${p.enabled ? 'bg-red-500 hover:bg-red-600' : 'bg-green-500 hover:bg-green-600'}`}>
                {p.enabled ? 'Disable' : 'Enable'}
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}