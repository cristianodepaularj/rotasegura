import React, { useState, useEffect } from 'react';
import { mockService } from '../services/mockService';
import { Maintenance, Vehicle, MaintenanceType } from '../types';
import { Card, Button, Input } from '../components/Shared';
import { Wrench, Calendar, AlertOctagon, Plus, X, Save, Edit2, List, Type, Trash2, CheckCircle } from 'lucide-react';

const MaintenancePage = () => {
  const [schedule, setSchedule] = useState<Maintenance[]>([]);
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  // Form
  const [vehicleId, setVehicleId] = useState('');
  const [type, setType] = useState<string>('Troca de Óleo');
  const [isCustomType, setIsCustomType] = useState(false); // Toggle for custom type input
  const [lastKm, setLastKm] = useState('');
  const [intervalKm, setIntervalKm] = useState('');
  const [lastDate, setLastDate] = useState('');
  const [notes, setNotes] = useState('');

  const DEFAULT_TYPES = [
      'Troca de Óleo',
      'Pneus',
      'Freios',
      'Revisão Geral',
      'Suspensão',
      'Filtros',
      'Reparo (Checklist)'
  ];

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
      const [m, v] = await Promise.all([
        mockService.getMaintenanceSchedule(),
        mockService.getVehicles()
      ]);
      setSchedule(m);
      setVehicles(v);
  };

  const handleSubmit = async (e: React.FormEvent) => {
      e.preventDefault();
      setLoading(true);
      const vehicle = vehicles.find(v => v.id === vehicleId);
      
      if (editingId) {
          const original = schedule.find(m => m.id === editingId);
          if (original) {
            await mockService.updateMaintenance({
                ...original,
                vehicleId,
                vehiclePlate: vehicle ? vehicle.plate : original.vehiclePlate,
                type,
                lastKm: Number(lastKm),
                intervalKm: Number(intervalKm),
                lastDate: new Date(lastDate).toISOString(),
                notes
            });
          }
      } else {
          await mockService.addMaintenance({
              vehicleId,
              vehiclePlate: vehicle ? vehicle.plate : '?',
              type,
              lastKm: Number(lastKm),
              intervalKm: Number(intervalKm),
              lastDate: new Date(lastDate).toISOString(),
              notes
          });
      }

      setLoading(false);
      setShowForm(false);
      resetForm();
      loadData();
  };

  const handleEdit = (item: Maintenance) => {
      setEditingId(item.id);
      setVehicleId(item.vehicleId);
      
      // Check if type is in default list, if not, set custom mode
      if (!DEFAULT_TYPES.includes(item.type)) {
          setIsCustomType(true);
      } else {
          setIsCustomType(false);
      }
      setType(item.type);
      
      setLastKm(String(item.lastKm));
      setIntervalKm(String(item.intervalKm));
      setLastDate(item.lastDate.split('T')[0]);
      setNotes(item.notes || '');
      setShowForm(true);
  };

  const handleDelete = async (item: Maintenance) => {
      if (window.confirm('Deseja excluir este registro? Se for uma manutenção pendente, o veículo voltará a ficar disponível.')) {
        await mockService.removeMaintenance(item.id);
        
        // If it was a corrective maintenance (interval 0), assume vehicle is fixed/available now
        if (item.intervalKm === 0) {
            await mockService.updateVehicleStatus(item.vehicleId, 'AVAILABLE', item.lastKm);
        }
        
        loadData();
      }
  };

  const handleCompleteRepair = async (item: Maintenance) => {
      if (window.confirm('Confirmar reparo realizado? O veículo será liberado para uso (Disponível).')) {
          await mockService.removeMaintenance(item.id);
          await mockService.updateVehicleStatus(item.vehicleId, 'AVAILABLE', item.lastKm);
          loadData();
      }
  };

  const resetForm = () => {
      setVehicleId(''); 
      setType('Troca de Óleo'); 
      setIsCustomType(false);
      setLastKm(''); 
      setIntervalKm(''); 
      setLastDate('');
      setNotes('');
      setEditingId(null);
  };

  const toggleForm = () => {
      if (showForm) resetForm();
      setShowForm(!showForm);
  };

  const getVehicleKm = (id: string) => vehicles.find(v => v.id === id)?.currentKm || 0;

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-gray-800">Controle de Manutenção</h2>
        <Button onClick={toggleForm}>
            {showForm ? <><X className="w-5 h-5 mr-1" /> Cancelar</> : <><Plus className="w-5 h-5 mr-1" /> Nova Manutenção</>}
        </Button>
      </div>

      {showForm && (
          <Card className="p-6 border-brand-200 border-2">
              <h3 className="text-lg font-bold mb-4">{editingId ? 'Editar Manutenção' : 'Programar Manutenção'}</h3>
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
                  
                  <div>
                      <div className="flex justify-between items-center mb-1">
                        <label className="block text-sm font-medium text-gray-700">Tipo de Serviço</label>
                        <button 
                            type="button" 
                            onClick={() => {
                                setIsCustomType(!isCustomType);
                                if(!isCustomType) setType(''); // Clear if switching to custom
                                else setType(DEFAULT_TYPES[0]); // Reset if switching back
                            }}
                            className="text-xs text-brand-600 hover:text-brand-800 flex items-center"
                        >
                            {isCustomType ? <><List className="w-3 h-3 mr-1"/> Selecionar da Lista</> : <><Plus className="w-3 h-3 mr-1"/> Adicionar Novo</>}
                        </button>
                      </div>
                      
                      {isCustomType ? (
                          <input 
                            type="text"
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-brand-500 focus:border-brand-500"
                            placeholder="Digite o nome do serviço..."
                            value={type}
                            onChange={(e) => setType(e.target.value)}
                            required
                          />
                      ) : (
                          <select 
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                            value={type}
                            onChange={(e) => setType(e.target.value)}
                            required
                          >
                              {DEFAULT_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
                          </select>
                      )}
                  </div>

                  <Input label="Km da Última Manutenção" type="number" value={lastKm} onChange={e => setLastKm(e.target.value)} required />
                  <Input label="Intervalo de Troca (Km)" type="number" value={intervalKm} onChange={e => setIntervalKm(e.target.value)} placeholder="0 para Corretiva" required />
                  <Input label="Data da Última Manutenção" type="date" value={lastDate} onChange={e => setLastDate(e.target.value)} required />
                  
                  <div className="md:col-span-2">
                       <label className="block text-sm font-medium text-gray-700 mb-1">Observações / Itens</label>
                       <textarea 
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-brand-500 focus:border-brand-500"
                          rows={3}
                          value={notes}
                          onChange={e => setNotes(e.target.value)}
                       />
                  </div>

                  <div className="md:col-span-2 pt-2">
                      <Button type="submit" isLoading={loading} className="w-full md:w-auto">
                          <Save className="w-4 h-4 mr-2" /> {editingId ? 'Atualizar' : 'Salvar'} Agendamento
                      </Button>
                  </div>
              </form>
          </Card>
      )}

      <div className="grid gap-4">
        {schedule.map(item => {
            const currentKm = getVehicleKm(item.vehicleId);
            const isCorrective = item.intervalKm === 0;
            const remaining = item.nextKmDue - currentKm;
            const isOverdue = remaining < 0;
            const isNear = remaining < 1000;

            return (
                <Card key={item.id} className={`p-4 flex flex-col md:flex-row md:items-center justify-between border-l-4 ${isCorrective ? 'border-l-red-600 bg-red-50' : 'border-l-brand-500'}`}>
                    <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                            <h3 className="text-lg font-bold text-gray-900">{item.vehiclePlate}</h3>
                            <span className={`text-xs px-2 py-1 rounded font-medium border ${isCorrective ? 'bg-red-200 text-red-800 border-red-300' : 'bg-gray-100 text-gray-600 border-gray-200'}`}>
                                {item.type}
                            </span>
                        </div>
                        <div className="text-sm text-gray-500 flex gap-4 flex-wrap mb-2">
                            <span className="flex items-center"><Calendar className="w-3 h-3 mr-1"/> Data: {new Date(item.lastDate).toLocaleDateString()}</span>
                            <span>Último Km: {item.lastKm}</span>
                            {!isCorrective && <span>Próxima: {item.nextKmDue} km</span>}
                        </div>
                        {item.notes && (
                            <div className="text-sm text-gray-700 bg-white p-2 rounded border border-gray-200 mt-1">
                                <span className="font-medium">Obs:</span> {item.notes}
                            </div>
                        )}
                    </div>

                    <div className="mt-4 md:mt-0 flex flex-col items-end gap-2">
                        {isCorrective ? (
                            <div className="bg-red-600 text-white px-4 py-2 rounded-lg shadow-sm text-center w-full md:w-auto">
                                <p className="text-xs uppercase font-bold tracking-wider">AÇÃO NECESSÁRIA</p>
                                <p className="font-bold">Veículo Parado</p>
                            </div>
                        ) : (
                            <div className={`text-right px-4 py-2 rounded-lg w-full md:w-auto ${
                                isOverdue ? 'bg-red-100 text-red-800' : isNear ? 'bg-amber-100 text-amber-800' : 'bg-green-100 text-green-800'
                            }`}>
                                <p className="text-xs uppercase font-bold tracking-wider mb-1">Status</p>
                                <div className="flex items-center font-bold justify-end">
                                    {isOverdue && <AlertOctagon className="w-4 h-4 mr-2" />}
                                    {isOverdue ? `Vencida (${Math.abs(remaining)} km)` : `Faltam ${remaining} km`}
                                </div>
                            </div>
                        )}

                        <div className="flex gap-2 mt-2">
                            {isCorrective && (
                                <button 
                                    className="text-green-600 hover:text-green-800 font-medium text-sm flex items-center bg-white px-3 py-1 rounded border border-green-200 shadow-sm"
                                    onClick={() => handleCompleteRepair(item)}
                                >
                                    <CheckCircle className="w-4 h-4 mr-1" />
                                    Liberar Veículo
                                </button>
                            )}
                            <button 
                                className="text-brand-600 hover:text-brand-800 font-medium text-sm flex items-center bg-white px-3 py-1 rounded border border-gray-200 shadow-sm"
                                onClick={() => handleEdit(item)}
                            >
                                <Edit2 className="w-4 h-4 mr-1" />
                                Editar
                            </button>
                            <button 
                                className="text-red-600 hover:text-red-800 font-medium text-sm flex items-center bg-white px-3 py-1 rounded border border-gray-200 shadow-sm"
                                onClick={() => handleDelete(item)}
                            >
                                <Trash2 className="w-4 h-4" />
                            </button>
                        </div>
                    </div>
                </Card>
            )
        })}
      </div>
    </div>
  );
};

export default MaintenancePage;