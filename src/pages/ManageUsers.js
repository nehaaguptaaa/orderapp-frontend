import { useEffect, useState } from 'react';
import API from '../api/axios';

export default function ManageUsers() {
  const [users, setUsers] = useState([]);
  const [message, setMessage] = useState({ text: '', type: '' });

  useEffect(() => { fetchUsers(); }, []);

  const fetchUsers = async () => {
    const res = await API.get('/api/superadmin/users');
    setUsers(res.data);
  };

  const showMsg = (text, type = 'success') => {
    setMessage({ text, type });
    setTimeout(() => setMessage({ text: '', type: '' }), 2000);
  };

  const changeRole = async (id, role) => {
    try {
      await API.patch(`/api/superadmin/users/${id}/role?role=${role}`);
      showMsg('Role updated successfully!');
      fetchUsers();
    } catch (err) {
      showMsg('Failed to update role.', 'error');
    }
  };

  const toggleUser = async (id, enabled) => {
    try {
      await API.patch(`/api/superadmin/users/${id}/toggle?enabled=${!enabled}`);
      showMsg(`User ${!enabled ? 'enabled' : 'disabled'} successfully!`);
      fetchUsers();
    } catch (err) {
      showMsg('Failed to update user status.', 'error');
    }
  };

  return (
    <div className="p-6 max-w-5xl mx-auto">
      <h2 className="text-2xl font-bold mb-1 text-gray-800">Manage Users</h2>
      <p className="text-gray-500 text-sm mb-4">View and manage all registered users</p>

      {message.text && (
        <div className={`px-4 py-2 rounded mb-4 text-sm border ${message.type === 'success' ? 'bg-green-50 border-green-300 text-green-700' : 'bg-red-50 border-red-300 text-red-600'}`}>
          {message.text}
        </div>
      )}

      <div className="bg-white border rounded-lg shadow-sm overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 border-b">
            <tr>
              <th className="text-left px-4 py-3 text-gray-600 font-semibold">Name</th>
              <th className="text-left px-4 py-3 text-gray-600 font-semibold">Email</th>
              <th className="text-left px-4 py-3 text-gray-600 font-semibold">Role</th>
              <th className="text-left px-4 py-3 text-gray-600 font-semibold">Status</th>
              <th className="text-left px-4 py-3 text-gray-600 font-semibold">Actions</th>
            </tr>
          </thead>
          <tbody>
            {users.map((u) => (
              <tr key={u.id} className="border-b hover:bg-gray-50">
                <td className="px-4 py-3 font-medium text-gray-800">{u.name}</td>
                <td className="px-4 py-3 text-gray-600">{u.email}</td>
                <td className="px-4 py-3">
                  <select
                    value={u.role}
                    onChange={(e) => changeRole(u.id, e.target.value)}
                    className="border border-gray-300 rounded px-2 py-1 text-xs focus:outline-none"
                  >
                    <option value="USER">USER</option>
                    <option value="ADMIN">ADMIN</option>
                    <option value="SUPER_ADMIN">SUPER_ADMIN</option>
                  </select>
                </td>
                <td className="px-4 py-3">
                  <span className={`text-xs px-2 py-1 rounded-full ${u.enabled ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-600'}`}>
                    {u.enabled ? 'Active' : 'Disabled'}
                  </span>
                </td>
                <td className="px-4 py-3">
                  <button onClick={() => toggleUser(u.id, u.enabled)}
                    className={`text-xs px-3 py-1 rounded text-white ${u.enabled ? 'bg-red-500 hover:bg-red-600' : 'bg-green-500 hover:bg-green-600'}`}>
                    {u.enabled ? 'Disable' : 'Enable'}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}