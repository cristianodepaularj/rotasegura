import React, { useState, useEffect } from 'react';
import { mockService } from '../services/mockService';
import { Card, Button, Input, StatusBadge } from '../components/Shared';
import { Vehicle, Driver, UsageLog, CHECKLIST_TEMPLATE, ChecklistItem, VehicleStatus } from '../types';
import { Camera, Check, AlertCircle, ArrowRight, Save, ThumbsUp, ThumbsDown, User as UserIcon } from 'lucide-react';

interface OperationsProps {
  currentUserEmail: string;
}

const Operations: React.FC<OperationsProps> = ({ currentUserEmail }) => {
  const [mode, setMode] = useState<'LIST' | 'CHECKOUT' | 'CHECKIN'>('LIST');
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [currentDriver, setCurrentDriver] = useState<Driver | null>(null);
  const [openLogs, setOpenLogs] = useState<UsageLog[]>([]);
  
  // Checkout State
  const [selectedVehicle, setSelectedVehicle] = useState<Vehicle | null>(null);
  const [purpose, setPurpose] = useState('');
  const [checklist, setChecklist] = useState<ChecklistItem[]>(CHECKLIST_TEMPLATE);
  
  // Checkin State
  const [activeLog, setActiveLog] = useState<UsageLog | null>(null);
  const [returnKm, setReturnKm] = useState<number>(0);

  // Common State
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadInitialData();
  }, []);

  const loadInitialData = async () => {
    setLoading(true);
    const [v, logs, d] = await Promise.all([
        mockService.getVehicles(),
        mockService.getOpenLogs(),
        mockService.getDriverByEmail(currentUserEmail)
    ]);
    
    setVehicles(v);
    setOpenLogs(logs);
    if (d) setCurrentDriver(d);
    setLoading(false);
  };

  // Helper to check if current user has any active vehicle
  const userHasActiveVehicle = currentDriver && openLogs.some(log => log.driverId === currentDriver.id);
  const activeVehiclePlate = userHasActiveVehicle ? openLogs.find(log => log.driverId === currentDriver!.id)?.vehiclePlate : '';

  const handleCheckoutStart = (vehicle: Vehicle) => {
    // Validate Logic
    if (vehicle.status !== 'AVAILABLE') return;
    if (!currentDriver) {
      setError("Motorista não identificado. Contate o administrador.");
      return;
    }
    
    // Check if driver already has a vehicle
    if (userHasActiveVehicle) {
        setError(`Você já possui o veículo ${activeVehiclePlate} em uso. Realize a devolução antes de retirar outro.`);
        return;
    }
    
    // CNH Check
    const today = new Date();
    const expiration = new Date(currentDriver.cnhExpiration);
    if (expiration < today) {
      setError(`CNH vencida em ${expiration.toLocaleDateString()}. Não é possível retirar veículos.`);
      return;
    }

    setSelectedVehicle(vehicle);
    setChecklist(CHECKLIST_TEMPLATE.map(i => ({...i, checked: true}))); // Default true
    setMode('CHECKOUT');
    setError(null);
  };

  const handleCheckinStart = async (vehicle: Vehicle) => {
    if (vehicle.status !== 'IN_USE') return;
    setLoading(true);
    
    // Check local openLogs first for ownership
    const log = openLogs.find(l => l.vehicleId === vehicle.id);
    
    if (log) {
        // Enforce ownership: Driver can only return what they took
        if (currentDriver && log.driverId !== currentDriver.id) {
            setError(`Este veículo foi retirado por ${log.driverName}. Apenas o motorista responsável pode realizar a devolução.`);
            setLoading(false);
            return;
        }

        setActiveLog(log);
        setReturnKm(log.startKm);
        setSelectedVehicle(vehicle);
        setChecklist(CHECKLIST_TEMPLATE.map(i => ({...i, checked: true})));
        setMode('CHECKIN');
        setError(null);
    } else {
        setError("Erro ao encontrar registro de uso.");
    }
    setLoading(false);
  };

  const submitCheckout = async () => {
    if (!selectedVehicle || !currentDriver) return;
    setLoading(true);
    try {
        await mockService.createUsageLog({
            vehicleId: selectedVehicle.id,
            driverId: currentDriver.id,
            driverName: currentDriver.name,
            vehiclePlate: selectedVehicle.plate,
            startTime: new Date().toISOString(),
            startKm: selectedVehicle.currentKm,
            purpose,
            checklistOut: checklist,
            photosOut: [] // Mock photos for now
        });
        setMode('LIST');
        setPurpose('');
        loadInitialData();
    } catch (e) {
        setError("Erro ao registrar saída.");
    }
    setLoading(false);
  };

  const submitCheckin = async () => {
    if (!activeLog || !selectedVehicle) return;
    
    if (returnKm < activeLog.startKm) {
        setError(`A quilometragem de retorno (${returnKm}) não pode ser menor que a inicial (${activeLog.startKm}).`);
        return;
    }

    setLoading(true);
    try {
        // --- LOGIC FOR DAMAGED ITEMS ---
        const failedItems = checklist.filter(i => !i.checked);
        let targetStatus: VehicleStatus = 'AVAILABLE';

        if (failedItems.length > 0) {
            // Found damage/issues
            targetStatus = 'MAINTENANCE';
            
            const damageNotes = `Reparo necessário (Checklist): ${failedItems.map(i => i.label).join(', ')}`;
            
            // Create automatic maintenance record
            await mockService.addMaintenance({
                vehicleId: selectedVehicle.id,
                vehiclePlate: selectedVehicle.plate,
                type: 'Reparo (Checklist)',
                lastKm: returnKm,
                intervalKm: 0, // 0 indicates corrective/one-off
                lastDate: new Date().toISOString(),
                notes: damageNotes
            });

            alert("ATENÇÃO: Devido aos itens reprovados no checklist, o veículo será colocado automaticamente em MANUTENÇÃO. Contate o gestor.");
        }

        await mockService.closeUsageLog(activeLog.id, returnKm, checklist, [], targetStatus);
        
        setMode('LIST');
        loadInitialData();
    } catch (e) {
        setError("Erro ao registrar retorno.");
    }
    setLoading(false);
  };

  const toggleChecklistItem = (id: string) => {
    setChecklist(prev => prev.map(item => 
        item.id === id ? { ...item, checked: !item.checked } : item
    ));
  };

  // --- RENDERERS ---

  if (mode === 'CHECKOUT' && selectedVehicle) {
    return (
        <div className="max-w-2xl mx-auto space-y-6">
            <div className="flex items-center justify-between">
                <h2 className="text-2xl font-bold">Retirada de Veículo</h2>
                <Button variant="secondary" onClick={() => setMode('LIST')}>Cancelar</Button>
            </div>
            
            <Card className="p-6 space-y-4">
                <div className="bg-gray-50 p-4 rounded-lg flex justify-between items-center">
                    <div>
                        <h3 className="font-bold text-lg">{selectedVehicle.plate}</h3>
                        <p className="text-gray-600">{selectedVehicle.brand} {selectedVehicle.model}</p>
                    </div>
                    <div className="text-right">
                        <p className="text-sm text-gray-500">Km Atual</p>
                        <p className="font-mono font-bold text-xl">{selectedVehicle.currentKm} km</p>
                    </div>
                </div>

                <Input 
                    label="Finalidade / Destino"
                    placeholder="Ex: Entrega Cliente X"
                    value={purpose}
                    onChange={(e) => setPurpose(e.target.value)}
                />

                <div className="space-y-4">
                    <h4 className="font-medium text-gray-900 border-b pb-2">Check-list de Saída</h4>
                    <p className="text-xs text-gray-500">Marque se o item está em conformidade.</p>
                    {checklist.map(item => (
                        <div key={item.id} className="flex items-center justify-between py-2 border-b border-gray-50 last:border-0">
                            <span className="text-gray-700">{item.label}</span>
                            <button 
                                onClick={() => toggleChecklistItem(item.id)}
                                className={`flex items-center px-3 py-1.5 rounded-full text-sm font-medium transition-colors border ${
                                    item.checked 
                                    ? 'bg-green-100 text-green-700 border-green-200' 
                                    : 'bg-red-100 text-red-700 border-red-200'
                                }`}
                            >
                                {item.checked ? (
                                    <>
                                        <ThumbsUp className="w-4 h-4 mr-1.5" />
                                        <span>OK</span>
                                    </>
                                ) : (
                                    <>
                                        <ThumbsDown className="w-4 h-4 mr-1.5" />
                                        <span>Avariado</span>
                                    </>
                                )}
                            </button>
                        </div>
                    ))}
                </div>

                <div className="pt-4">
                    <Button className="w-full h-12 text-lg" onClick={submitCheckout} isLoading={loading}>
                        Confirmar Retirada
                    </Button>
                </div>
            </Card>
        </div>
    );
  }

  if (mode === 'CHECKIN' && selectedVehicle && activeLog) {
    const failedCount = checklist.filter(i => !i.checked).length;

    return (
        <div className="max-w-2xl mx-auto space-y-6">
            <div className="flex items-center justify-between">
                <h2 className="text-2xl font-bold">Devolução de Veículo</h2>
                <Button variant="secondary" onClick={() => setMode('LIST')}>Cancelar</Button>
            </div>

            {error && (
                <div className="bg-red-50 text-red-700 p-4 rounded-lg flex items-center">
                    <AlertCircle className="w-5 h-5 mr-2" />
                    {error}
                </div>
            )}
            
            <Card className="p-6 space-y-4">
                <div className="bg-blue-50 p-4 rounded-lg">
                    <p className="text-sm text-blue-700">Retirado em: {new Date(activeLog.startTime).toLocaleString('pt-BR')}</p>
                    <p className="text-sm text-blue-700">Km Inicial: {activeLog.startKm}</p>
                </div>

                <Input 
                    type="number"
                    label="Quilometragem de Retorno"
                    value={returnKm}
                    onChange={(e) => setReturnKm(Number(e.target.value))}
                    className="text-lg font-mono"
                />

                <div className="space-y-4">
                    <div className="flex justify-between items-center border-b pb-2">
                        <h4 className="font-medium text-gray-900">Check-list de Retorno</h4>
                        {failedCount > 0 && (
                            <span className="text-xs bg-red-100 text-red-700 px-2 py-1 rounded font-bold">
                                {failedCount} Avarias detectadas
                            </span>
                        )}
                    </div>
                    {checklist.map(item => (
                        <div key={item.id} className="flex items-center justify-between py-2 border-b border-gray-50 last:border-0">
                            <span className="text-gray-700">{item.label}</span>
                            <button 
                                onClick={() => toggleChecklistItem(item.id)}
                                className={`flex items-center px-3 py-1.5 rounded-full text-sm font-medium transition-colors border ${
                                    item.checked 
                                    ? 'bg-green-100 text-green-700 border-green-200' 
                                    : 'bg-red-100 text-red-700 border-red-200'
                                }`}
                            >
                                {item.checked ? (
                                    <>
                                        <ThumbsUp className="w-4 h-4 mr-1.5" />
                                        <span>OK</span>
                                    </>
                                ) : (
                                    <>
                                        <ThumbsDown className="w-4 h-4 mr-1.5" />
                                        <span>Avariado</span>
                                    </>
                                )}
                            </button>
                        </div>
                    ))}
                </div>

                {failedCount > 0 && (
                    <div className="bg-amber-50 border border-amber-200 p-3 rounded text-sm text-amber-800 flex items-start">
                        <AlertCircle className="w-5 h-5 mr-2 flex-shrink-0" />
                        <p>
                            Ao detectar itens avariados, o veículo será automaticamente bloqueado para <b>MANUTENÇÃO</b> até a análise do gestor.
                        </p>
                    </div>
                )}

                <div className="pt-4">
                    <Button className="w-full h-12 text-lg" onClick={submitCheckin} isLoading={loading}>
                        <Save className="w-5 h-5 mr-2" />
                        Finalizar Devolução
                    </Button>
                </div>
            </Card>
        </div>
    );
  }

  // LIST VIEW
  return (
    <div className="space-y-6">
        <h2 className="text-2xl font-bold text-gray-800">Operações</h2>

        {userHasActiveVehicle && (
             <div className="bg-amber-50 border border-amber-200 text-amber-800 p-4 rounded-lg flex items-center">
                 <AlertCircle className="w-5 h-5 mr-2" />
                 <span>Você tem um veículo em uso ({activeVehiclePlate}). Devolva-o antes de retirar outro.</span>
             </div>
        )}
        
        {error && (
            <div className="bg-red-50 text-red-700 p-4 rounded-lg mb-4 flex items-center justify-between">
                <div className="flex items-center">
                     <AlertCircle className="w-5 h-5 mr-2" />
                    {error}
                </div>
                <button onClick={() => setError(null)}><Check className="w-4 h-4" /></button>
            </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {vehicles.map(vehicle => {
                // Determine usage status relative to current user
                const log = openLogs.find(l => l.vehicleId === vehicle.id);
                const isUsedByCurrentUser = log && currentDriver && log.driverId === currentDriver.id;
                const isUsedByOther = log && currentDriver && log.driverId !== currentDriver.id;

                return (
                    <Card key={vehicle.id} className={`flex flex-col ${isUsedByCurrentUser ? 'ring-2 ring-brand-500' : ''}`}>
                        <div className="h-40 bg-gray-200 overflow-hidden relative">
                             {vehicle.imageUrl && <img src={vehicle.imageUrl} alt={vehicle.model} className="w-full h-full object-cover" />}
                             <div className="absolute top-2 right-2">
                                 <StatusBadge status={vehicle.status} />
                             </div>
                             {isUsedByCurrentUser && (
                                 <div className="absolute bottom-0 left-0 right-0 bg-brand-600 bg-opacity-90 text-white text-xs py-1 px-2 text-center">
                                     EM USO POR VOCÊ
                                 </div>
                             )}
                        </div>
                        <div className="p-4 flex-1 flex flex-col">
                            <h3 className="text-lg font-bold text-gray-900">{vehicle.plate}</h3>
                            <p className="text-gray-600 mb-2">{vehicle.brand} {vehicle.model}</p>
                            <p className="text-sm text-gray-500 mb-4">Km Atual: {vehicle.currentKm}</p>
                            
                            {isUsedByOther && (
                                <p className="text-xs text-amber-700 bg-amber-50 p-2 rounded mb-4 flex items-center">
                                    <UserIcon className="w-3 h-3 mr-1" />
                                    Em uso por: {log.driverName}
                                </p>
                            )}

                            <div className="mt-auto">
                                {vehicle.status === 'AVAILABLE' ? (
                                    <Button 
                                        className="w-full" 
                                        onClick={() => handleCheckoutStart(vehicle)}
                                        disabled={!!userHasActiveVehicle} // Disable if user has ANY vehicle
                                        title={userHasActiveVehicle ? "Você já possui um veículo em uso" : "Retirar Veículo"}
                                    >
                                        Retirar Veículo <ArrowRight className="ml-2 w-4 h-4" />
                                    </Button>
                                ) : vehicle.status === 'IN_USE' ? (
                                    <Button 
                                        className={`w-full ${isUsedByCurrentUser ? 'bg-amber-500 hover:bg-amber-600' : 'bg-gray-300 cursor-not-allowed'} text-white focus:ring-amber-500`} 
                                        onClick={() => handleCheckinStart(vehicle)}
                                        disabled={!isUsedByCurrentUser} // Disable if not owner
                                        title={!isUsedByCurrentUser ? "Apenas o motorista responsável pode devolver" : "Realizar Devolução"}
                                    >
                                        Realizar Devolução
                                    </Button>
                                ) : (
                                    <Button disabled className="w-full" variant="secondary">
                                        Em Manutenção
                                    </Button>
                                )}
                            </div>
                        </div>
                    </Card>
                );
            })}
        </div>
    </div>
  );
};

export default Operations;