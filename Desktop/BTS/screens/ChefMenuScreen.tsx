
import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { api } from '../services/mockApiService';
import { getFreshRecommendations } from '../services/geminiService';
import { Chef, MenuItem } from '../types';

const ChefMenuScreen: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [chef, setChef] = useState<Chef | null>(null);
  const [aiTip, setAiTip] = useState<string>('');
  const [cart, setCart] = useState<{ [key: string]: number }>({});
  const navigate = useNavigate();

  useEffect(() => {
    if (id) {
      api.getChefById(id).then(data => {
        if (data) {
          setChef(data);
          getFreshRecommendations(data.menu).then(setAiTip);
        }
      });
    }
  }, [id]);

  const addToCart = (item: MenuItem) => {
    setCart(prev => ({ ...prev, [item.id]: (prev[item.id] || 0) + 1 }));
  };

  const removeFromCart = (item: MenuItem) => {
    setCart(prev => {
      const newVal = Math.max(0, (prev[item.id] || 0) - 1);
      if (newVal === 0) {
        const { [item.id]: _, ...rest } = prev;
        return rest;
      }
      return { ...prev, [item.id]: newVal };
    });
  };

  // Fixed type error: Operator '+' cannot be applied to types 'unknown' and 'unknown' by casting to number[]
  const cartCount = (Object.values(cart) as number[]).reduce((a: number, b: number) => a + b, 0);
  const cartTotal = chef?.menu.reduce((total, item) => total + (item.price * ((cart[item.id] as number) || 0)), 0) || 0;

  const handleCheckout = async () => {
    if (!chef) return;
    // Fixed type error: Quantity and item assignment errors by explicitly asserting types
    const items = Object.entries(cart).map(([itemId, qty]) => ({
      item: chef.menu.find(m => m.id === itemId) as MenuItem,
      quantity: qty as number
    }));
    await api.placeOrder(chef, items);
    navigate('/orders');
  };

  if (!chef) return <div className="p-10 text-center text-slate-500">Loading Menu...</div>;

  return (
    <div className="pb-32">
      {/* Header */}
      <div className="relative h-64">
        <img src={chef.avatar} className="w-full h-full object-cover" alt={chef.name} />
        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent"></div>
        <button 
          onClick={() => navigate(-1)}
          className="absolute top-6 left-6 p-2 bg-white/20 backdrop-blur rounded-full text-white"
        >
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
        </button>
        <div className="absolute bottom-6 left-6 right-6">
          <div className="flex justify-between items-end">
            <div>
              <h1 className="text-3xl font-bold text-white mb-1">{chef.name}</h1>
              <div className="flex items-center gap-2 text-white/80 text-sm">
                <span className="font-bold text-amber-400">★ {chef.rating}</span>
                <span>•</span>
                <span>{chef.specialty}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="px-6 pt-6">
        {/* AI Suggestion Box */}
        <div className="bg-emerald-50 border border-emerald-100 rounded-2xl p-4 mb-8 flex gap-4">
          <div className="w-10 h-10 bg-emerald-600 rounded-xl flex items-center justify-center shrink-0">
             <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
             </svg>
          </div>
          <div>
            <h4 className="text-[10px] font-bold text-emerald-600 uppercase tracking-widest mb-1">AI Recommendation</h4>
            <p className="text-slate-600 text-sm leading-relaxed italic">
              {aiTip || "Analyzing the freshest ingredients for you..."}
            </p>
          </div>
        </div>

        {/* Menu Items */}
        <div className="space-y-6">
          {chef.menu.map(item => (
            <div key={item.id} className="flex gap-4 items-center group">
              <div className="w-24 h-24 rounded-2xl overflow-hidden shrink-0 shadow-sm">
                <img src={item.image} className="w-full h-full object-cover" alt={item.name} />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex justify-between items-start mb-1">
                  <h4 className="font-bold text-slate-900 truncate pr-2">{item.name}</h4>
                  <span className="font-bold text-emerald-600">${item.price.toFixed(2)}</span>
                </div>
                <p className="text-slate-500 text-xs line-clamp-2 mb-3 leading-relaxed">
                  {item.description}
                </p>
                
                <div className="flex items-center gap-2">
                  {item.isFreshnessVerified && (
                    <div className="flex items-center gap-1 text-[10px] text-emerald-600 font-bold bg-emerald-50 px-2 py-0.5 rounded-full uppercase">
                      <svg className="w-2 h-2 fill-current" viewBox="0 0 8 8"><circle cx="4" cy="4" r="3"/></svg>
                      Verified Fresh
                    </div>
                  )}
                  {item.isVegetarian && (
                    <div className="flex items-center gap-1 text-[10px] text-teal-600 font-bold bg-teal-50 px-2 py-0.5 rounded-full uppercase">
                      Vegan
                    </div>
                  )}
                </div>
              </div>

              <div className="flex flex-col items-center gap-2 bg-slate-50 p-1.5 rounded-2xl">
                <button 
                  onClick={() => addToCart(item)}
                  className="w-8 h-8 bg-white shadow-sm border border-slate-100 rounded-xl flex items-center justify-center text-slate-800 hover:text-emerald-600 transition-colors"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                  </svg>
                </button>
                {/* Fixed type error: Operator '>' cannot be applied to types 'unknown' and 'number' by asserting numeric type */}
                {(cart[item.id] as number || 0) > 0 && (
                  <>
                    <span className="text-xs font-bold text-slate-900">{cart[item.id]}</span>
                    <button 
                      onClick={() => removeFromCart(item)}
                      className="w-8 h-8 bg-white shadow-sm border border-slate-100 rounded-xl flex items-center justify-center text-slate-800 hover:text-red-500"
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 12H4" />
                      </svg>
                    </button>
                  </>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Floating Cart Button */}
      {cartCount > 0 && (
        <div className="fixed bottom-24 left-6 right-6 max-w-[calc(28rem-3rem)] mx-auto z-40">
          <button 
            onClick={handleCheckout}
            className="w-full bg-emerald-600 text-white p-4 rounded-2xl flex justify-between items-center shadow-2xl shadow-emerald-200 active:scale-[0.98] transition-all"
          >
            <div className="flex items-center gap-3">
              <span className="bg-emerald-500 w-8 h-8 flex items-center justify-center rounded-lg font-bold">
                {cartCount}
              </span>
              <span className="font-bold tracking-wide">View Order</span>
            </div>
            <span className="font-bold text-lg">${cartTotal.toFixed(2)}</span>
          </button>
        </div>
      )}
    </div>
  );
};

export default ChefMenuScreen;
