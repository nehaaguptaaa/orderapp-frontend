import { useEffect, useState } from 'react';
import API from '../api/axios';

export default function Orders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    API.get('/api/orders/my')
      .then((res) => setOrders(res.data))
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="p-6 max-w-3xl mx-auto">
      <h2 className="text-2xl font-bold mb-1 text-gray-800">My Orders</h2>
      <p className="text-gray-500 text-sm mb-4">Track your order history</p>

      {loading ? (
        <p className="text-gray-500">Loading orders...</p>
      ) : orders.length === 0 ? (
        <div className="bg-white border rounded-lg p-8 text-center text-gray-500">
          No orders placed yet.
        </div>
      ) : (
        orders.map((order) => (
          <div key={order.orderId} className="bg-white border rounded-lg p-5 mb-4 shadow-sm">
            <div className="flex justify-between items-center mb-3">
              <p className="font-bold text-gray-800">Order #{order.orderId}</p>
              <span className={`text-xs px-3 py-1 rounded-full font-medium ${
                order.status === 'CONFIRMED' ? 'bg-green-100 text-green-700' :
                order.status === 'CANCELLED' ? 'bg-red-100 text-red-600' :
                'bg-gray-100 text-gray-600'}`}>
                {order.status}
              </span>
            </div>
            <p className="text-gray-400 text-xs mb-3">
              {new Date(order.createdAt).toLocaleString()}
            </p>
            <div className="border-t pt-2 space-y-1">
              {order.items.map((item, i) => (
                <div key={i} className="flex justify-between text-sm text-gray-700">
                  <span>{item.productName} × {item.quantity}</span>
                  <span>₹{(item.priceAtOrder * item.quantity).toFixed(2)}</span>
                </div>
              ))}
            </div>
            <div className="border-t mt-3 pt-2 flex justify-between font-bold text-gray-800">
              <span>Total</span>
              <span>₹{order.totalAmount.toFixed(2)}</span>
            </div>
          </div>
        ))
      )}
    </div>
  );
}