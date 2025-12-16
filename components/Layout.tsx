import React from 'react';
import { LayoutDashboard, Truck, Users, ClipboardList, Wrench, Menu, LogOut, X, Fuel, FileWarning } from 'lucide-react';
import { UserRole } from '../types';

interface LayoutProps {
  children: React.ReactNode;
  activeTab: string;
  onTabChange: (tab: string) => void;
  userRole: UserRole;
  onLogout: () => void;
  userName: string;
}

const Layout: React.FC<LayoutProps> = ({ children, activeTab, onTabChange, userRole, onLogout, userName }) => {
  const [mobileMenuOpen, setMobileMenuOpen] = React.useState(false);

  const menuItems = [
    { id: 'dashboard', label: 'Painel', icon: LayoutDashboard, allowed: ['ADMIN'] },
    { id: 'operations', label: 'Operações', icon: ClipboardList, allowed: ['ADMIN', 'DRIVER'] },
    { id: 'vehicles', label: 'Veículos', icon: Truck, allowed: ['ADMIN'] },
    { id: 'drivers', label: 'Motoristas', icon: Users, allowed: ['ADMIN'] },
    { id: 'maintenance', label: 'Manutenções', icon: Wrench, allowed: ['ADMIN'] },
    { id: 'refueling', label: 'Abastecimentos', icon: Fuel, allowed: ['ADMIN', 'DRIVER'] },
    { id: 'fines', label: 'Multas', icon: FileWarning, allowed: ['ADMIN'] },
  ];

  const filteredItems = menuItems.filter(item => item.allowed.includes(userRole));

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col md:flex-row">
      {/* Mobile Header */}
      <div className="md:hidden bg-brand-700 text-white p-4 flex justify-between items-center sticky top-0 z-20 shadow-md">
        <h1 className="text-xl font-bold flex items-center gap-2">
           <Truck className="h-6 w-6" /> RotaSegura
        </h1>
        <button onClick={() => setMobileMenuOpen(!mobileMenuOpen)}>
          {mobileMenuOpen ? <X /> : <Menu />}
        </button>
      </div>

      {/* Sidebar (Desktop) / Drawer (Mobile) */}
      <aside className={`
        fixed inset-y-0 left-0 transform ${mobileMenuOpen ? 'translate-x-0' : '-translate-x-full'}
        md:relative md:translate-x-0 transition duration-200 ease-in-out
        w-64 bg-white border-r border-gray-200 z-30 flex flex-col
      `}>
        <div className="h-16 flex items-center px-6 border-b border-gray-100 bg-brand-600 text-white hidden md:flex">
          <Truck className="h-6 w-6 mr-2" />
          <span className="font-bold text-lg">RotaSegura</span>
        </div>

        <div className="p-4 border-b border-gray-100 bg-gray-50">
          <p className="text-sm text-gray-500">Logado como</p>
          <p className="font-medium text-gray-900 truncate">{userName}</p>
          <span className="text-xs bg-brand-100 text-brand-700 px-2 py-0.5 rounded-full mt-1 inline-block">
            {userRole === 'ADMIN' ? 'Administrador' : 'Motorista'}
          </span>
        </div>

        <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
          {filteredItems.map((item) => (
            <button
              key={item.id}
              onClick={() => {
                onTabChange(item.id);
                setMobileMenuOpen(false);
              }}
              className={`w-full flex items-center px-4 py-3 text-sm font-medium rounded-lg transition-colors
                ${activeTab === item.id 
                  ? 'bg-brand-50 text-brand-700' 
                  : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'}
              `}
            >
              <item.icon className={`h-5 w-5 mr-3 ${activeTab === item.id ? 'text-brand-600' : 'text-gray-400'}`} />
              {item.label}
            </button>
          ))}
        </nav>

        <div className="p-4 border-t border-gray-100">
          <button 
            onClick={onLogout}
            className="w-full flex items-center px-4 py-2 text-sm font-medium text-red-600 hover:bg-red-50 rounded-lg transition-colors"
          >
            <LogOut className="h-5 w-5 mr-3" />
            Sair do Sistema
          </button>
        </div>
      </aside>

      {/* Overlay for mobile drawer */}
      {mobileMenuOpen && (
        <div 
          className="fixed inset-0 bg-black bg-opacity-50 z-20 md:hidden"
          onClick={() => setMobileMenuOpen(false)}
        />
      )}

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto h-[calc(100vh-64px)] md:h-screen p-4 md:p-8">
        {children}
      </main>
    </div>
  );
};

export default Layout;