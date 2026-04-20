import { Link, useLocation } from 'react-router-dom';
import { Users, LayoutDashboard, ShoppingCart, Box } from 'lucide-react';
import clsx from 'clsx';

export default function Sidebar() {
  const location = useLocation();

  const links = [
    { name: 'Dashboard', path: '/', icon: LayoutDashboard },
    { name: 'Customers', path: '/customers', icon: Users },
    { name: 'Orders', path: '/orders', icon: ShoppingCart },
    { name: 'Products', path: '/products', icon: Box },
  ];

  return (
    <aside className="w-64 bg-[#0f172a] border-r border-[#1e293b] h-screen hidden md:flex flex-col shadow-xl z-20 text-slate-300">
      <div className="p-6 border-b border-[#1e293b] flex items-center gap-3">
        <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center shadow-lg shadow-indigo-500/30">
          <Box className="text-white" size={20} strokeWidth={2.5} />
        </div>
        <div>
          <h1 className="text-xl font-extrabold text-white tracking-tight">HQTCSDL</h1>
          <p className="text-[10px] text-slate-400 uppercase tracking-widest font-bold mt-0.5">Workspace</p>
        </div>
      </div>
      <nav className="p-4 flex-1 space-y-1.5 overflow-y-auto">
        <div className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-4 px-2 mt-2">Menu</div>
        {links.map((link) => {
          const Icon = link.icon;
          const isActive = location.pathname === link.path || (link.path !== '/' && location.pathname.startsWith(link.path));
          
          return (
            <Link
              key={link.path}
              to={link.path}
              className={clsx(
                'flex items-center space-x-3 px-3.5 py-3 rounded-xl transition-all duration-300 group',
                isActive 
                  ? 'bg-indigo-600 text-white font-semibold shadow-md shadow-indigo-900/20' 
                  : 'text-slate-400 hover:bg-[#1e293b] hover:text-slate-100 font-medium'
              )}
            >
              <Icon 
                size={20} 
                className={clsx(
                  'transition-transform duration-300', 
                  isActive ? 'text-white' : 'text-slate-500 group-hover:text-slate-300 group-hover:scale-110'
                )} 
              />
              <span>{link.name}</span>
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}
