import React, { useState, useEffect } from 'react';
import { mockService } from '../services/mockService';
import { Card, Button, StatusBadge } from '../components/Shared';
import { Vehicle, UserRole } from '../types';
import { Plus } from 'lucide-react';

const Vehicles = ({ userRole }: { userRole: UserRole }) => {
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);

  useEffect(() => {
    mockService.getVehicles().then(setVehicles);
  }, []);

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-gray-800">Veículos</h2>
        {userRole === 'ADMIN' && (
            <Button onClick={() => alert("Funcionalidade de adicionar veículo (simulado)")}>
                <Plus className="w-5 h-5 mr-1" /> Novo
            </Button>
        )}
      </div>

      <div className="bg-white shadow-sm rounded-lg overflow-hidden border border-gray-200">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Veículo</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Placa</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Km</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
              {userRole === 'ADMIN' && <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Ações</th>}
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {vehicles.map((v) => (
              <tr key={v.id}>
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="flex items-center">
                    <div className="h-10 w-10 flex-shrink-0 bg-gray-200 rounded-full overflow-hidden">
                        {v.imageUrl && <img src={v.imageUrl} alt="" className="h-full w-full object-cover"/>}
                    </div>
                    <div className="ml-4">
                      <div className="text-sm font-medium text-gray-900">{v.brand} {v.model}</div>
                      <div className="text-sm text-gray-500">{v.type}</div>
                    </div>
                  </div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{v.plate}</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{v.currentKm} km</td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <StatusBadge status={v.status} />
                </td>
                {userRole === 'ADMIN' && (
                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                        <button className="text-brand-600 hover:text-brand-900">Editar</button>
                    </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default Vehicles;