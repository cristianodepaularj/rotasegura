import React, { useEffect, useState } from 'react';
import { mockService } from '../services/mockService';
import { Card } from '../components/Shared';
import { PieChart, Pie, Cell, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';
import { AlertTriangle, CheckCircle, Wrench, Truck } from 'lucide-react';
import { Driver, Vehicle } from '../types';

const Dashboard = () => {
  const [stats, setStats] = useState<any>(null);
  const [drivers, setDrivers] = useState<Driver[]>([]);
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);

  useEffect(() => {
    const loadData = async () => {
      const data = await mockService.getDashboardStats();
      const drvs = await mockService.getDrivers();
      const vehs = await mockService.getVehicles();
      setStats(data);
      setDrivers(drvs);
      setVehicles(vehs);
    };
    loadData();
  }, []);

  if (!stats) return <div className="p-4">Carregando painel...</div>;

  const statusData = [
    { name: 'Disponível', value: stats.availableVehicles, color: '#22c55e' },
    { name: 'Em Uso', value: stats.inUseVehicles, color: '#f59e0b' },
    { name: 'Manutenção', value: stats.maintenanceVehicles, color: '#ef4444' },
  ];

  // Expired or close to expire CNH
  const cnhAlerts = drivers.filter(d => {
    const daysUntil = Math.ceil((new Date(d.cnhExpiration).getTime() - new Date().getTime()) / (1000 * 3600 * 24));
    return daysUntil <= 30;
  });

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-gray-800">Painel de Controle</h2>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="p-4 flex items-center">
          <div className="p-3 rounded-full bg-blue-100 text-blue-600 mr-4">
            <Truck className="h-6 w-6" />
          </div>
          <div>
            <p className="text-sm text-gray-500">Total de Veículos</p>
            <p className="text-2xl font-bold">{stats.totalVehicles}</p>
          </div>
        </Card>
        <Card className="p-4 flex items-center">
          <div className="p-3 rounded-full bg-green-100 text-green-600 mr-4">
            <CheckCircle className="h-6 w-6" />
          </div>
          <div>
            <p className="text-sm text-gray-500">Disponíveis</p>
            <p className="text-2xl font-bold">{stats.availableVehicles}</p>
          </div>
        </Card>
        <Card className="p-4 flex items-center">
          <div className="p-3 rounded-full bg-amber-100 text-amber-600 mr-4">
            <Truck className="h-6 w-6" />
          </div>
          <div>
            <p className="text-sm text-gray-500">Em Uso</p>
            <p className="text-2xl font-bold">{stats.inUseVehicles}</p>
          </div>
        </Card>
        <Card className="p-4 flex items-center">
          <div className="p-3 rounded-full bg-red-100 text-red-600 mr-4">
            <Wrench className="h-6 w-6" />
          </div>
          <div>
            <p className="text-sm text-gray-500">Manutenção</p>
            <p className="text-2xl font-bold">{stats.maintenanceVehicles}</p>
          </div>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Alerts Section */}
        <div className="lg:col-span-2 space-y-4">
            {cnhAlerts.length > 0 && (
                <Card className="border-l-4 border-l-red-500">
                    <div className="p-4">
                        <h3 className="text-lg font-semibold flex items-center text-red-700 mb-3">
                            <AlertTriangle className="h-5 w-5 mr-2" />
                            Alertas de CNH
                        </h3>
                        <div className="space-y-2">
                            {cnhAlerts.map(d => {
                                const days = Math.ceil((new Date(d.cnhExpiration).getTime() - new Date().getTime()) / (1000 * 3600 * 24));
                                return (
                                    <div key={d.id} className="flex justify-between items-center bg-red-50 p-2 rounded">
                                        <span className="font-medium text-gray-800">{d.name}</span>
                                        <span className={`text-sm ${days < 0 ? 'text-red-700 font-bold' : 'text-amber-700'}`}>
                                            {days < 0 ? `Vencida há ${Math.abs(days)} dias` : `Vence em ${days} dias`}
                                        </span>
                                    </div>
                                )
                            })}
                        </div>
                    </div>
                </Card>
            )}

            <Card className="p-4">
                <h3 className="text-lg font-semibold mb-4 text-gray-800">Status da Frota</h3>
                <div className="h-64">
                    <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={statusData} layout="vertical">
                            <CartesianGrid strokeDasharray="3 3" horizontal={true} vertical={false} />
                            <XAxis type="number" hide />
                            <YAxis dataKey="name" type="category" width={100} />
                            <Tooltip />
                            <Bar dataKey="value" radius={[0, 4, 4, 0]}>
                                {statusData.map((entry, index) => (
                                    <Cell key={`cell-${index}`} fill={entry.color} />
                                ))}
                            </Bar>
                        </BarChart>
                    </ResponsiveContainer>
                </div>
            </Card>
        </div>

        {/* Quick Utilization Chart */}
        <Card className="p-4">
            <h3 className="text-lg font-semibold mb-4 text-center text-gray-800">Distribuição</h3>
            <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                        <Pie
                            data={statusData}
                            cx="50%"
                            cy="50%"
                            innerRadius={60}
                            outerRadius={80}
                            paddingAngle={5}
                            dataKey="value"
                        >
                            {statusData.map((entry, index) => (
                                <Cell key={`cell-${index}`} fill={entry.color} />
                            ))}
                        </Pie>
                        <Tooltip />
                    </PieChart>
                </ResponsiveContainer>
            </div>
            <div className="mt-4 flex justify-center gap-4 text-sm">
                {statusData.map((item) => (
                    <div key={item.name} className="flex items-center">
                        <div className="w-3 h-3 rounded-full mr-2" style={{ backgroundColor: item.color }}></div>
                        {item.name}
                    </div>
                ))}
            </div>
        </Card>
      </div>
    </div>
  );
};

export default Dashboard;