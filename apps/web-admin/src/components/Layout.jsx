import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  ClipboardList,
  PlusCircle,
  Users,
  Sparkles,
  FileBarChart2,
  SearchCheck,
  LogOut,
  Shirt,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const navItems = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/orders', label: 'Siparişler', icon: ClipboardList },
  { to: '/orders/new', label: 'Yeni Sipariş', icon: PlusCircle },
  { to: '/customers', label: 'Müşteriler', icon: Users },
  { to: '/services', label: 'Hizmet & Fiyatlar', icon: Sparkles },
  { to: '/reports', label: 'Gün Sonu Kasa', icon: FileBarChart2 },
  { to: '/track', label: 'Müşteri Takip', icon: SearchCheck },
];

export default function Layout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="min-h-screen flex bg-slate-50 text-slate-900">
      <aside className="no-print w-64 bg-slate-900 text-slate-100 flex flex-col shrink-0 shadow-xl">
        <div className="p-5 border-b border-slate-800 flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-sky-400 to-indigo-500 flex items-center justify-center text-white shadow-md">
            <Shirt className="w-5 h-5" />
          </div>
          <div>
            <div className="font-bold text-sm tracking-wide text-white">ÇAMAŞIRHANE</div>
            <div className="text-xs text-sky-300 font-medium">& Kuru Temizleme ERP</div>
          </div>
        </div>

        <nav className="flex-1 p-3 space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/orders'}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all ${
                    isActive
                      ? 'bg-sky-500 text-white shadow-md shadow-sky-500/20'
                      : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                  }`
                }
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </nav>

        <div className="p-4 border-t border-slate-800">
          <div className="mb-3 px-2">
            <div className="text-xs text-slate-400 uppercase tracking-wider">Aktif Personel</div>
            <div className="text-sm font-semibold text-white truncate mt-0.5">
              {user?.full_name || 'Kullanıcı'}
            </div>
            <div className="text-xs text-sky-400 capitalize">{user?.role || 'admin'}</div>
          </div>
          <button
            onClick={handleLogout}
            className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-xl bg-slate-800 hover:bg-rose-600/90 text-slate-200 hover:text-white text-sm font-medium transition-colors"
          >
            <LogOut className="w-4 h-4" />
            Çıkış Yap
          </button>
        </div>
      </aside>

      <main className="flex-1 min-w-0 p-6 lg:p-8 print-full">
        <div className="max-w-7xl mx-auto">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
