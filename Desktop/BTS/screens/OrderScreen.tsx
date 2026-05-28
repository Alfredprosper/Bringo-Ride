
import React, { useEffect, useState } from 'react';
import { api } from '../services/mockApiService';
import { Order } from '../types';

const OrderScreen: React.FC = () => {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.getOrders().then(data => {
      setOrders(data);
      setLoading(false);
    });
  }, []);

  return (
    <div className="px-6 pt-10">
      <h1 className="text-2xl font-bold text-slate-900 mb-6">Your Orders</h1>

      {loading ? (
        <div className="flex justify-center p-12">
           <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-emerald-600"></div>
        </div>
      ) : orders.length === 0 ? (
        <div className="text-center py-20 bg-slate-50 rounded-3xl border border-dashed border-slate-200">
           <svg className="w-16 h-16 text-slate-300 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 11V7a4 4 0 11-8 0v4M5 9h14l1 12H4L5 9z" />
           </svg>
           <p className="text-slate-500 font-medium">No active orders found.</p>
           <p className="text-slate-400 text-sm">Hungry? Explore some chefs!</p>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map(order => (
            <div key={order.id} className="bg-white border border-slate-100 rounded-3xl p-5 shadow-sm">
              <div className="flex justify-between items-start mb-4">
                <div>
                  <h4 className="font-bold text-slate-900">{order.chefName}</h4>
                  <span className="text-[10px] text-slate-400 uppercase tracking-widest">{order.id}</span>
                </div>
                <div className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                  order.status === 'pending' ? 'bg-amber-50 text-amber-600' : 'bg-emerald-50 text-emerald-600'
                }`}>
                  {order.status}
                </div>
              </div>

              <div className="border-t border-slate-50 pt-4 mb-4">
                {order.items.map((item, idx) => (
                  <div key={idx} className="flex justify-between text-sm mb-1 text-slate-600">
                    <span>{item.quantity}x {item.name}</span>
                    <span>${(item.price * item.quantity).toFixed(2)}</span>
                  </div>
                ))}
              </div>

              <div className="flex justify-between items-center">
                <div className="text-xs text-slate-400 italic">
                  Ordered on {new Date(order.createdAt).toLocaleDateString()}
                </div>
                <div className="text-lg font-bold text-slate-900">
                  Total: ${order.total.toFixed(2)}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default OrderScreen;
