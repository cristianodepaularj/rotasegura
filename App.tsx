import React, { useState } from 'react';
import Layout from './components/Layout';
import Dashboard from './pages/Dashboard';
import Operations from './pages/Operations';
import Vehicles from './pages/Vehicles';
import Drivers from './pages/Drivers';
import MaintenancePage from './pages/Maintenance';
import RefuelingPage from './pages/Refueling';
import FinesPage from './pages/Fines';
import { User, UserRole } from './types';
import { Truck } from 'lucide-react';

const App = () => {
  // Mock Auth State
  const [user, setUser] = useState<User | null>(null);
  const [activeTab, setActiveTab] = useState('dashboard');

  // Simple Mock Login
  const handleLogin = (email: string) => {
    // Simulate login based on email
    // admin@rota.com -> ADMIN
    // driver@rota.com -> DRIVER
    const role: UserRole = email.includes('admin') ? 'ADMIN' : 'DRIVER';
    setUser({
      id: 'u1',
      name: email.split('@')[0],
      email: email,
      role: role
    });
    
    // Set default tab based on role
    if (role === 'DRIVER') {
        setActiveTab('operations');
    } else {
        setActiveTab('dashboard');
    }
  };

  if (!user) {
    return (
      <LoginScreen onLogin={handleLogin} />
    );
  }

  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard': return <Dashboard />;
      case 'operations': return <Operations currentUserEmail={user.email} />;
      case 'vehicles': return <Vehicles userRole={user.role} />;
      case 'drivers': return <Drivers userRole={user.role} />;
      case 'maintenance': return <MaintenancePage />;
      case 'refueling': return <RefuelingPage userRole={user.role} currentUserEmail={user.email} />;
      case 'fines': return <FinesPage userRole={user.role} />;
      default: return <Dashboard />;
    }
  };

  return (
    <Layout 
      activeTab={activeTab} 
      onTabChange={setActiveTab} 
      userRole={user.role}
      userName={user.name}
      onLogout={() => setUser(null)}
    >
      {renderContent()}
    </Layout>
  );
};

// Simple Login Component
const LoginScreen = ({ onLogin }: { onLogin: (email: string) => void }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if(email) onLogin(email);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100 px-4">
      <div className="max-w-md w-full bg-white rounded-xl shadow-lg p-8">
        <div className="flex justify-center mb-6 text-brand-600">
           <Truck className="w-12 h-12" />
        </div>
        <h2 className="text-2xl font-bold text-center text-gray-900 mb-8">RotaSegura</h2>
        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-gray-700">Email</label>
            <input 
              type="email" 
              required
              className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-brand-500 focus:border-brand-500"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@rota.com ou joao@rota.com"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">Senha</label>
            <input 
              type="password" 
              required
              className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-brand-500 focus:border-brand-500"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="********"
            />
          </div>
          <button 
            type="submit"
            className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-brand-600 hover:bg-brand-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-brand-500"
          >
            Entrar
          </button>
        </form>
        <div className="mt-4 text-xs text-gray-500 text-center bg-gray-50 p-2 rounded">
          <p>Dica: Use <b>admin@rota.com</b> para Admin</p>
          <p>Use <b>joao@rota.com</b> para Motorista</p>
        </div>
      </div>
    </div>
  );
};

export default App;