
import React from 'react';
import BottomNav from './BottomNav';

interface LayoutProps {
  children: React.ReactNode;
  showNav?: boolean;
}

const Layout: React.FC<LayoutProps> = ({ children, showNav = true }) => {
  return (
    <div className="min-h-screen bg-slate-50 flex flex-col items-center">
      {/* Mobile Frame Constraint */}
      <div className="w-full max-w-md bg-white min-h-screen flex flex-col shadow-xl relative overflow-hidden">
        <main className="flex-1 pb-20">
          {children}
        </main>
        {showNav && <BottomNav />}
      </div>
    </div>
  );
};

export default Layout;
