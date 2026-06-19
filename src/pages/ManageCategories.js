import { useEffect, useState } from 'react';
import API from '../api/axios';

export default function ManageCategories() {
  const [categories, setCategories] = useState([]);
  const [form, setForm] = useState({ name: '', description: '' });
  const [editId, setEditId] = useState(null);
  const [message, setMessage] = useState({ text: '', type: '' });

  useEffect(() => { fetchCategories(); }, []);

  const fetchCategories = async () => {
    const res = await API.get('/api/superadmin/categories');
    setCategories(res.data);
  };

  const showMsg = (text, type = 'success') => {
    setMessage({ text, type });
    setTimeout(() => setMessage({ text: '', type: '' }), 2000);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editId) {
        await API.put(`/api/superadmin/categories/${editId}`, form);
        showMsg('Category updated successfully!');
      } else {
        await API.post('/api/superadmin/categories', form);
        showMsg('Category added successfully!');
      }
      setForm({ name: '', description: '' });
      setEditId(null);
      fetchCategories();
    } catch (err) {
      showMsg('Failed to save category.', 'error');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this category?')) return;
    try {
      await API.delete(`/api/superadmin/categories/${id}`);
      showMsg('Category deleted.');
      fetchCategories();
    } catch (err) {
      showMsg('Failed to delete category.', 'error');
    }
  };

  return (
    <div className="p-6 max-w-3xl mx-auto">
      <h2 className="text-2xl font-bold mb-1 text-gray-800">Manage Categories</h2>
      <p className="text-gray-500 text-sm mb-4">Create and manage product categories</p>

      {message.text && (
        <div className={`px-4 py-2 rounded mb-4 text-sm border ${message.type === 'success' ? 'bg-green-50 border-green-300 text-green-700' : 'bg-red-50 border-red-300 text-red-600'}`}>
          {message.text}
        </div>
      )}

      <div className="bg-white border rounded-lg p-5 mb-6 shadow-sm">
        <h3 className="font-semibold text-gray-700 mb-3">{editId ? 'Edit Category' : 'Add New Category'}</h3>
        <form onSubmit={handleSubmit} className="flex flex-col gap-3">
          <input placeholder="Category Name" className="border border-gray-300 px-3 py-2 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
            value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
          <input placeholder="Description (optional)" className="border border-gray-300 px-3 py-2 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
            value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
          <div className="flex gap-2">
            <button type="submit" className="flex-1 bg-blue-700 text-white py-2 rounded font-semibold hover:bg-blue-800 text-sm">
              {editId ? 'Update Category' : 'Add Category'}
            </button>
            {editId && (
              <button type="button" onClick={() => { setForm({ name: '', description: '' }); setEditId(null); }}
                className="flex-1 border border-gray-300 text-gray-600 py-2 rounded hover:bg-gray-50 text-sm">
                Cancel
              </button>
            )}
          </div>
        </form>
      </div>

      <div className="space-y-3">
        {categories.map((cat) => (
          <div key={cat.id} className="bg-white border rounded-lg p-4 flex justify-between items-center shadow-sm">
            <div>
              <p className="font-semibold text-gray-800">{cat.name}</p>
              <p className="text-sm text-gray-500">{cat.description || 'No description'}</p>
            </div>
            <div className="flex gap-2">
              <button onClick={() => { setEditId(cat.id); setForm({ name: cat.name, description: cat.description || '' }); }}
                className="bg-yellow-500 text-white px-3 py-1 rounded text-sm hover:bg-yellow-600">Edit</button>
              <button onClick={() => handleDelete(cat.id)}
                className="bg-red-500 text-white px-3 py-1 rounded text-sm hover:bg-red-600">Delete</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}