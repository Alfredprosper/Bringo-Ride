
import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../services/mockApiService';
import { Chef } from '../types';

const ChefListScreen: React.FC = () => {
  const [chefs, setChefs] = useState<Chef[]>([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    api.getChefs().then(data => {
      setChefs(data);
      setLoading(false);
    });
  }, []);

  if (loading) {
    return (
      <div className="p-8 flex items-center justify-center h-full">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-600"></div>
      </div>
    );
  }

  return (
    <div className="px-6 pt-10">
      <header className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Explore Chefs</h1>
          <p className="text-slate-500 text-sm">Verified fresh food near you</p>
        </div>
        <div className="w-10 h-10 bg-emerald-100 rounded-full flex items-center justify-center overflow-hidden border-2 border-white shadow-sm">
           <img src="https://picsum.photos/seed/useravatar/200/200" alt="Avatar" className="w-full h-full object-cover" />
        </div>
      </header>

      {/* Filter Chips */}
      <div className="flex gap-2 mb-8 overflow-x-auto hide-scrollbar -mx-6 px-6">
        {['All', 'Italian', 'Japanese', 'Vegan', 'Spanish', 'Healthy'].map(chip => (
          <button key={chip} className="px-5 py-2 rounded-full border border-slate-200 text-xs font-semibold whitespace-nowrap bg-white text-slate-600 active:bg-emerald-600 active:text-white transition-colors">
            {chip}
          </button>
        ))}
      </div>

      {/* Featured Section */}
      <div className="space-y-6">
        {chefs.map(chef => (
          <div 
            key={chef.id} 
            onClick={() => navigate(`/chef/${chef.id}`)}
            className="group relative bg-white rounded-3xl overflow-hidden shadow-sm hover:shadow-md transition-all cursor-pointer border border-slate-100"
          >
            <div className="relative h-48">
              <img src={chef.avatar} className="w-full h-full object-cover" alt={chef.name} />
              <div className="absolute top-4 right-4 px-3 py-1 bg-white/90 backdrop-blur rounded-full flex items-center gap-1 shadow-sm">
                <svg className="w-3 h-3 text-amber-400 fill-current" viewBox="0 0 20 20">
                  <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                </svg>
                <span className="text-xs font-bold text-slate-900">{chef.rating}</span>
              </div>
              <div className="absolute bottom-4 left-4">
                <div className="px-3 py-1 bg-emerald-600 text-white text-[10px] font-bold rounded-lg uppercase tracking-wider shadow-lg">
                  {chef.specialty}
                </div>
              </div>
            </div>
            <div className="p-5">
              <h3 className="text-lg font-bold text-slate-900 mb-1">{chef.name}</h3>
              <div className="flex items-center gap-2 text-slate-400 text-xs mb-3">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
                {chef.location}
              </div>
              <p className="text-slate-500 text-sm line-clamp-2 leading-relaxed">
                {chef.description}
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default ChefListScreen;
