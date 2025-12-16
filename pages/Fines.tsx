import React, { useState, useEffect } from 'react';
import { mockService } from '../services/mockService';
import { Card, Button, Input } from '../components/Shared';
import { Fine, Vehicle, UserRole, Driver } from '../types';
import { FileWarning, Plus, Upload, X, Edit2, Save } from 'lucide-react';

const FinesPage = ({ userRole }: { userRole: UserRole }) => {
  const [fines, setFines] = useState<Fine[]>([]);
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [drivers, setDrivers] = useState<Driver[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  // Form
  const [vehicleId, setVehicleId] = useState('');
  const [date, setDate] = useState('');
  const [amount, setAmount] = useState('');
  const [infractionType, setInfractionType] = useState('');
  const [authority, setAuthority] = useState('');
  const [infractionNumber, setInfractionNumber] = useState('');
  const [responsible, setResponsible] = useState<'DRIVER' | 'COMPANY'>('DRIVER');
  const [driverId, setDriverId] = useState('');
  const [dueDate, setDueDate] = useState('');
  const [status, setStatus] = useState<'PENDING' | 'PAID'>('PENDING');
  
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    const f = await mockService.getFines();
    const v = await mockService.getVehicles();
    const d = await mockService.getDrivers();
    setFines(f);
    setVehicles(v);
    setDrivers(d);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    
    const vehicle = vehicles.find(v => v.id === vehicleId);
    const driver = drivers.find(d => d.id === driverId);

    const fineData = {
        vehicleId,
        vehiclePlate: vehicle ? vehicle.plate : '?',
        date: new Date(date).toISOString(),
        amount: Number(amount),
        infractionType,
        authority,
        infractionNumber,
        status,
        dueDate: new Date(dueDate).toISOString(),
        responsible,
        driverId: responsible === 'DRIVER' ? driverId : undefined,
        driverName: responsible === 'DRIVER' && driver ? driver.name : undefined
    };

    if (editingId) {
        // Find original to preserve ID
        const original = fines.find(f => f.id === editingId);
        if (original) {
            await mockService.updateFine({
                ...original,
                ...fineData
            });
        }
    } else {
        await mockService.addFine({
            ...fineData,
            status: 'PENDING' // New fines default to pending usually, but we could use state
        });
    }

    setShowForm(false);
    resetForm();
    loadData();
    setLoading(false);
  };

  const handleEdit = (fine: Fine) => {
      setEditingId(fine.id);
      setVehicleId(fine.vehicleId);
      setDate(fine.date.split('T')[0]);
      setAmount(String(fine.amount));
      setInfractionType(fine.infractionType);
      setAuthority(fine.authority);
      setInfractionNumber(fine.infractionNumber);
      setResponsible(fine.responsible);
      setDriverId(fine.driverId || '');
      setDueDate(fine.dueDate.split('T')[0]);
      setStatus(fine.status);
      setShowForm(true);
  };

  const resetForm = () => {
      setVehicleId(''); setDate(''); setAmount(''); setInfractionType(''); 
      setAuthority(''); setInfractionNumber(''); setResponsible('DRIVER'); 
      setDriverId(''); setDueDate(''); setStatus('PENDING');
      setEditingId(null);
  };

  const toggleForm = () => {
      if (showForm) resetForm();
      setShowForm(!showForm);
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-gray-800">Multas</h2>
        {userRole === 'ADMIN' && (
            <Button onClick={toggleForm}>
                {showForm ? <><X className="w-5 h-5 mr-1" /> Cancelar</> : <><Plus className="w-5 h-5 mr-1" /> Nova Multa</>}
            </Button>
        )}
      </div>

      {showForm && (
          <Card className="p-6 border-brand-200 border-2">
              <h3 className="text-lg font-bold mb-4">{editingId ? 'Editar Multa' : 'Registrar Infração'}</h3>
              <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Veículo</label>
                      <select 
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                        value={vehicleId}
                        onChange={(e) => setVehicleId(e.target.value)}
                        required
                      >
                          <option value="">Selecione...</option>
                          {vehicles.map(v => <option key={v.id} value={v.id}>{v.plate} - {v.model}</option>)}
                      </select>
                  </div>
                  <Input label="Data da Infração" type="date" value={date} onChange={e => setDate(e.target.value)} required />
                  <Input label="Valor (R$)" type="number" step="0.01" value={amount} onChange={e => setAmount(e.target.value)} required />
                  <Input label="Tipo de Infração" placeholder="Ex: Excesso de Velocidade" value={infractionType} onChange={e => setInfractionType(e.target.value)} required />
                  <Input label="Órgão Autuador" value={authority} onChange={e => setAuthority(e.target.value)} required />
                  <Input label="Nº do Auto" value={infractionNumber} onChange={e => setInfractionNumber(e.target.value)} required />
                  
                  <Input label="Vencimento" type="date" value={dueDate} onChange={e => setDueDate(e.target.value)} required />
                  
                  <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Responsável</label>
                      <select 
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                        value={responsible}
                        onChange={(e) => setResponsible(e.target.value as any)}
                      >
                          <option value="DRIVER">Motorista</option>
                          <option value="COMPANY">Empresa</option>
                      </select>
                  </div>

                  {responsible === 'DRIVER' && (
                       <div>
                       <label className="block text-sm font-medium text-gray-700 mb-1">Selecione o Motorista</label>
                       <select 
                         className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                         value={driverId}
                         onChange={(e) => setDriverId(e.target.value)}
                         required
                       >
                           <option value="">Selecione...</option>
                           {drivers.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}
                       </select>
                   </div>
                  )}

                  {editingId && (
                      <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1">Status do Pagamento</label>
                          <select 
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                            value={status}
                            onChange={(e) => setStatus(e.target.value as 'PENDING' | 'PAID')}
                          >
                              <option value="PENDING">Pendente</option>
                              <option value="PAID">Paga</option>
                          </select>
                      </div>
                  )}

                  {!editingId && (
                    <div className="md:col-span-2 border-2 border-dashed border-gray-300 rounded-lg p-6 flex flex-col items-center justify-center text-gray-500">
                        <Upload className="w-8 h-8 mb-2" />
                        <span className="text-sm">Upload da Foto do Auto (Simulado)</span>
                    </div>
                  )}
                  
                  <div className="md:col-span-2 pt-2">
                      <Button type="submit" isLoading={loading} className="w-full md:w-auto">
                        <Save className="w-4 h-4 mr-2" />
                        {editingId ? 'Atualizar Multa' : 'Salvar Multa'}
                      </Button>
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
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Infração</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Responsável</th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">Valor</th>
                <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase">Status</th>
                {userRole === 'ADMIN' && <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">Ações</th>}
                </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
                {fines.map((fine) => (
                <tr key={fine.id}>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{new Date(fine.date).toLocaleDateString()}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{fine.vehiclePlate}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        <div className="font-medium">{fine.infractionType}</div>
                        <div className="text-xs">{fine.authority} - {fine.infractionNumber}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {fine.responsible === 'COMPANY' ? 'Empresa' : fine.driverName}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-right text-gray-900 font-medium">R$ {fine.amount.toFixed(2)}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-center">
                        <span className={`px-2 py-1 text-xs rounded-full font-medium ${fine.status === 'PAID' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                            {fine.status === 'PAID' ? 'Paga' : 'Pendente'}
                        </span>
                    </td>
                    {userRole === 'ADMIN' && (
                        <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                            <button 
                                className="text-brand-600 hover:text-brand-900 flex items-center justify-end w-full"
                                onClick={() => handleEdit(fine)}
                            >
                                <Edit2 className="w-4 h-4 mr-1" /> Editar
                            </button>
                        </td>
                    )}
                </tr>
                ))}
            </tbody>
            </table>
        </div>
      </div>
    </div>
  );
};

export default FinesPage;