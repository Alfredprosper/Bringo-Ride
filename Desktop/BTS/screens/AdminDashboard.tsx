
import React from 'react';

const AdminDashboard: React.FC = () => {
  const stats = [
    { label: 'Total Sales', value: '$12,450', change: '+12%', color: 'emerald' },
    { label: 'Active Chefs', value: '48', change: '+2', color: 'blue' },
    { label: 'Orders Today', value: '156', change: '+18', color: 'amber' },
  ];

  return (
    <div className="px-6 pt-10">
      <h1 className="text-2xl font-bold text-slate-900 mb-2">Admin Dashboard</h1>
      <p className="text-slate-500 text-sm mb-8">System performance and logistics</p>

      <div className="grid grid-cols-1 gap-4 mb-10">
        {stats.map(stat => (
          <div key={stat.label} className="bg-white border border-slate-100 p-6 rounded-3xl shadow-sm">
             <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">{stat.label}</p>
             <div className="flex items-end justify-between">
                <span className="text-3xl font-bold text-slate-900">{stat.value}</span>
                <span className={`text-xs font-bold text-emerald-600 px-2 py-1 bg-emerald-50 rounded-lg`}>
                   {stat.change}
                </span>
             </div>
          </div>
        ))}
      </div>

      <h3 className="text-lg font-bold text-slate-900 mb-4">Recent Chef Applications</h3>
      <div className="space-y-4">
        {[1, 2, 3].map(i => (
          <div key={i} className="flex items-center justify-between p-4 bg-slate-50 rounded-2xl border border-slate-100">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-slate-200"></div>
              <div>
                <p className="font-bold text-sm text-slate-900">Applicant #{i}</p>
                <p className="text-xs text-slate-500">Waitlist: 2 days ago</p>
              </div>
            </div>
            <button className="px-4 py-2 bg-emerald-600 text-white text-xs font-bold rounded-xl shadow-sm">
              Review
            </button>
          </div>
        ))}
      </div>

      <div className="mt-10 p-6 bg-slate-900 rounded-3xl text-white">
        <h4 className="font-bold mb-2">Platform Status</h4>
        <div className="flex items-center gap-2 mb-4">
          <div className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse"></div>
          <span className="text-xs text-slate-400">All services operational</span>
        </div>
        <div className="w-full bg-slate-800 h-1.5 rounded-full overflow-hidden">
           <div className="w-4/5 h-full bg-emerald-500 rounded-full"></div>
        </div>
        <p className="text-[10px] text-slate-500 mt-2">Server load: 24%</p>
      </div>
    </div>
  );
};

export default AdminDashboard;
