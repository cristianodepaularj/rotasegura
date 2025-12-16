import React, { useState, useEffect } from 'react';
import { mockService } from '../services/mockService';
import { Card, Button, Input } from '../components/Shared';
import { Refueling, Vehicle, UserRole, Driver } from '../types';
import { Fuel, AlertTriangle, Plus, Lock } from 'lucide-react';

interface RefuelingPageProps {
  userRole: UserRole;
  currentUserEmail: string;
}

const RefuelingPage: React.FC<RefuelingPageProps> = ({ userRole, currentUserEmail }) => {
  const [logs, setLogs] = useState<Refueling[]>([]);
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [activeVehicleId, setActiveVehicleId] = useState<string | null>(null);
  const [driverHasVehicle, setDriverHasVehicle] = useState(false);

  // Form State
  const [vehicleId, setVehicleId] = useState('');
  const [station, setStation] = useState('');
  const [liters, setLiters] = useState('');
  const [totalValue, setTotalValue] = useState('');
  const [km, setKm] = useState('');
  
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadData();
  }, [currentUserEmail, userRole]);

  const loadData = async () => {
    const r = await mockService.getRefuelings();
    let v = await mockService.getVehicles();
    
    // Logic to filter vehicles for Driver
    if (userRole === 'DRIVER') {
        const driver = await mockService.getDriverByEmail(currentUserEmail);
        if (driver) {
            const openLogs = await mockService.getOpenLogs();
            const myLog = openLogs.find(l => l.driverId === driver.id);
            
            if (myLog) {
                // Driver has a vehicle. Filter list to ONLY this vehicle.
                v = v.filter(veh => veh.id === myLog.vehicleId);
                setActiveVehicleId(myLog.vehicleId);
                setDriverHasVehicle(true);
                // Auto select it for convenience
                setVehicleId(myLog.vehicleId);
            } else {
                // Driver has NO vehicle.
                v = [];
                setActiveVehicleId(null);
                setDriverHasVehicle(false);
            }
        }
    } else {
        // Admin sees all
        setDriverHasVehicle(true); // Admins can always refuel anything
    }

    setLogs(r);
    setVehicles(v);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!vehicleId || !liters || !totalValue || !km) return;

    setLoading(true);
    const vehicle = vehicles.find(v => v.id === vehicleId);
    
    // Calculate simple efficiency based on last record for this vehicle (Mock logic)
    const lastRefuel = logs.find(l => l.vehicleId === vehicleId);
    let efficiency = 0;
    if (lastRefuel) {
        efficiency = (Number(km) - lastRefuel.km) / Number(liters);
    }

    await mockService.addRefueling({
        vehicleId,
        vehiclePlate: vehicle ? vehicle.plate : '?',
        date: new Date().toISOString(),
        station,
        liters: Number(liters),
        totalValue: Number(totalValue),
        km: Number(km),
        efficiency: efficiency > 0 ? parseFloat(efficiency.toFixed(2)) : undefined,
    });
    
    setShowForm(false);
    resetForm();
    await loadData();
    setLoading(false);
  };

  const resetForm = () => {
      setStation(''); setLiters(''); setTotalValue(''); setKm(''); 
      // If driver, keep the vehicle ID selected
      if (userRole === 'DRIVER' && activeVehicleId) {
          setVehicleId(activeVehicleId);
      } else {
          setVehicleId('');
      }
  };

  const toggleForm = () => {
      // If driver tries to open form but has no vehicle, prevent or show alert
      if (userRole === 'DRIVER' && !driverHasVehicle) {
          alert("Você precisa retirar um veículo nas 'Operações' antes de registrar abastecimento.");
          return;
      }
      setShowForm(!showForm);
  };

  // Alert thresholds
  const HIGH_PRICE_THRESHOLD = 6.50; // R$ per Liter

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-gray-800">Abastecimentos</h2>
        <Button onClick={toggleForm} disabled={userRole === 'DRIVER' && !driverHasVehicle}>
            {showForm ? 'Cancelar' : <><Plus className="w-5 h-5 mr-1" /> Novo Registro</>}
        </Button>
      </div>

      {userRole === 'DRIVER' && !driverHasVehicle && (
          <div className="bg-yellow-50 border-l-4 border-yellow-400 p-4">
              <div className="flex">
                  <div className="flex-shrink-0">
                      <Lock className="h-5 w-5 text-yellow-400" />
                  </div>
                  <div className="ml-3">
                      <p className="text-sm text-yellow-700">
                          Você precisa retirar um veículo para registrar abastecimentos. Vá até a aba <b>Operações</b>.
                      </p>
                  </div>
              </div>
          </div>
      )}

      {showForm && (
          <Card className="p-6">
              <h3 className="text-lg font-bold mb-4">Novo Abastecimento</h3>
              <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Veículo</label>
                      <select 
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-brand-500 focus:border-brand-500"
                        value={vehicleId}
                        onChange={(e) => setVehicleId(e.target.value)}
                        required
                        disabled={userRole === 'DRIVER'} // Lock selection if driver (since list is already filtered to 1)
                      >
                          <option value="">Selecione...</option>
                          {vehicles.map(v => <option key={v.id} value={v.id}>{v.plate} - {v.model}</option>)}
                      </select>
                      {userRole === 'DRIVER' && vehicles.length > 0 && (
                          <p className="text-xs text-gray-500 mt-1">Você só pode abastecer o veículo que está utilizando.</p>
                      )}
                  </div>
                  <Input label="Posto de Gasolina" value={station} onChange={e => setStation(e.target.value)} required />
                  <Input label="Km Atual" type="number" value={km} onChange={e => setKm(e.target.value)} required />
                  <Input label="Litros" type="number" step="0.1" value={liters} onChange={e => setLiters(e.target.value)} required />
                  <Input label="Valor Total (R$)" type="number" step="0.01" value={totalValue} onChange={e => setTotalValue(e.target.value)} required />
                  
                  <div className="md:col-span-2 pt-2">
                      <Button type="submit" isLoading={loading} className="w-full md:w-auto">Salvar Registro</Button>
                  </div>
              </form>
          </Card>
      )}

      <div className="bg-white shadow-sm rounded-lg overflow-hidden border border-gray-200">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
                <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Data</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Veículo</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Posto</th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">Km</th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">Litros</th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">Total (R$)</th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">R$/L</th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">Méd. (Km/L)</th>
                </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
                {logs.map((log) => {
                    const isHighPrice = log.pricePerLiter > HIGH_PRICE_THRESHOLD;
                    return (
                        <tr key={log.id}>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{new Date(log.date).toLocaleDateString()}</td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{log.vehiclePlate}</td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{log.station}</td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-right text-gray-500">{log.km}</td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-right text-gray-500">{log.liters}</td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-right text-gray-500">R$ {log.totalValue.toFixed(2)}</td>
                            <td className={`px-6 py-4 whitespace-nowrap text-sm text-right font-medium ${isHighPrice ? 'text-red-600' : 'text-gray-900'}`}>
                                {isHighPrice && <AlertTriangle className="inline w-4 h-4 mr-1 text-red-500" />}
                                {log.pricePerLiter.toFixed(2)}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-right text-gray-500">
                                {log.efficiency ? log.efficiency : '-'}
                            </td>
                        </tr>
                    );
                })}
            </tbody>
            </table>
          </div>
      </div>
    </div>
  );
};

export default RefuelingPage;