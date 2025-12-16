import React, { useState, useEffect } from 'react';
import { mockService } from '../services/mockService';
import { Button, StatusBadge, Card, Input } from '../components/Shared';
import { Driver, UserRole } from '../types';
import { Plus, AlertTriangle, Save, X, Upload, User as UserIcon, FileText } from 'lucide-react';

const Drivers = ({ userRole }: { userRole: UserRole }) => {
  const [drivers, setDrivers] = useState<Driver[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  // Form State
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [cnhNumber, setCnhNumber] = useState('');
  const [cnhCategory, setCnhCategory] = useState('');
  const [cnhExpiration, setCnhExpiration] = useState('');
  const [avatarPreview, setAvatarPreview] = useState<string | null>(null);
  const [cnhPreview, setCnhPreview] = useState<string | null>(null);

  const loadDrivers = async () => {
    const d = await mockService.getDrivers();
    setDrivers(d);
  };

  useEffect(() => {
    loadDrivers();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    const driverData: any = {
        name,
        email,
        phone,
        cnhNumber,
        cnhCategory,
        cnhExpiration: new Date(cnhExpiration).toISOString(),
        avatarUrl: avatarPreview || undefined,
        cnhUrl: cnhPreview || undefined
    };

    if (editingId) {
        // Editing existing driver
        const originalDriver = drivers.find(d => d.id === editingId);
        if (originalDriver) {
            await mockService.updateDriver({
                ...originalDriver,
                ...driverData
            });
        }
    } else {
        // Creating new driver
        await mockService.addDriver(driverData);
    }

    setLoading(false);
    resetForm();
    setShowForm(false);
    loadDrivers();
  };

  const handleEdit = (driver: Driver) => {
      setEditingId(driver.id);
      setName(driver.name);
      setEmail(driver.email);
      setPhone(driver.phone);
      setCnhNumber(driver.cnhNumber);
      setCnhCategory(driver.cnhCategory);
      const dateStr = driver.cnhExpiration.split('T')[0];
      setCnhExpiration(dateStr);
      setAvatarPreview(driver.avatarUrl || null);
      setCnhPreview(driver.cnhUrl || null);
      setShowForm(true);
  };

  const resetForm = () => {
      setName(''); setEmail(''); setPhone(''); setCnhNumber(''); setCnhCategory(''); setCnhExpiration('');
      setAvatarPreview(null);
      setCnhPreview(null);
      setEditingId(null);
  };

  const toggleForm = () => {
      if (showForm) {
          resetForm();
      }
      setShowForm(!showForm);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>, type: 'AVATAR' | 'CNH') => {
      if (e.target.files && e.target.files[0]) {
          const file = e.target.files[0];
          // In a real app, upload to Supabase Storage here.
          // For now, create a local object URL
          const url = URL.createObjectURL(file);
          if (type === 'AVATAR') setAvatarPreview(url);
          else setCnhPreview(url);
      }
  };

  if (userRole !== 'ADMIN') {
      return (
          <div className="text-center py-10 text-gray-500">
              Acesso restrito a administradores.
          </div>
      )
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-gray-800">Motoristas</h2>
        <Button onClick={toggleForm}>
            {showForm ? <><X className="w-5 h-5 mr-1" /> Cancelar</> : <><Plus className="w-5 h-5 mr-1" /> Novo Motorista</>}
        </Button>
      </div>

      {showForm && (
          <Card className="p-6 border-brand-200 border-2">
              <h3 className="text-lg font-bold mb-4">{editingId ? 'Editar Motorista' : 'Novo Motorista'}</h3>
              <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <Input label="Nome Completo" value={name} onChange={e => setName(e.target.value)} required />
                  <Input label="Email" type="email" value={email} onChange={e => setEmail(e.target.value)} required />
                  <Input label="Telefone" value={phone} onChange={e => setPhone(e.target.value)} required />
                  <Input label="Nº CNH" value={cnhNumber} onChange={e => setCnhNumber(e.target.value)} required />
                  <Input label="Categoria CNH" placeholder="Ex: AB" value={cnhCategory} onChange={e => setCnhCategory(e.target.value)} required />
                  <Input label="Validade CNH" type="date" value={cnhExpiration} onChange={e => setCnhExpiration(e.target.value)} required />
                  
                  {/* Photo Uploads */}
                  <div className="md:col-span-2 grid grid-cols-1 sm:grid-cols-2 gap-4 mt-2">
                      <div className="border border-gray-300 rounded-lg p-4 flex flex-col items-center justify-center bg-gray-50">
                          <p className="text-sm font-medium mb-2">Foto do Motorista</p>
                          <div className="w-24 h-24 rounded-full bg-gray-200 overflow-hidden mb-2 relative">
                              {avatarPreview ? (
                                  <img src={avatarPreview} alt="Preview" className="w-full h-full object-cover" />
                              ) : (
                                  <UserIcon className="w-12 h-12 text-gray-400 absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2" />
                              )}
                          </div>
                          <label className="cursor-pointer bg-white border border-gray-300 rounded-md px-3 py-1 text-sm hover:bg-gray-50 flex items-center">
                              <Upload className="w-3 h-3 mr-1" /> Carregar Foto
                              <input type="file" className="hidden" accept="image/*" onChange={e => handleFileChange(e, 'AVATAR')} />
                          </label>
                      </div>

                      <div className="border border-gray-300 rounded-lg p-4 flex flex-col items-center justify-center bg-gray-50">
                          <p className="text-sm font-medium mb-2">Foto da CNH</p>
                          <div className="w-full h-24 bg-gray-200 overflow-hidden mb-2 relative rounded-md">
                              {cnhPreview ? (
                                  <img src={cnhPreview} alt="Preview CNH" className="w-full h-full object-cover" />
                              ) : (
                                  <FileText className="w-10 h-10 text-gray-400 absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2" />
                              )}
                          </div>
                          <label className="cursor-pointer bg-white border border-gray-300 rounded-md px-3 py-1 text-sm hover:bg-gray-50 flex items-center">
                              <Upload className="w-3 h-3 mr-1" /> Carregar CNH
                              <input type="file" className="hidden" accept="image/*" onChange={e => handleFileChange(e, 'CNH')} />
                          </label>
                      </div>
                  </div>

                  <div className="md:col-span-2 pt-2">
                      <Button type="submit" isLoading={loading} className="w-full md:w-auto">
                          <Save className="w-4 h-4 mr-2" /> {editingId ? 'Atualizar' : 'Salvar'} Motorista
                      </Button>
                  </div>
              </form>
          </Card>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {drivers.map(driver => {
             const isExpired = new Date(driver.cnhExpiration) < new Date();
             return (
                <div key={driver.id} className="bg-white rounded-lg shadow-sm border border-gray-200 p-5">
                    <div className="flex justify-between items-start mb-4">
                        <div className="flex items-center">
                            <div className="w-12 h-12 rounded-full bg-gray-200 overflow-hidden mr-3">
                                {driver.avatarUrl ? (
                                    <img src={driver.avatarUrl} alt={driver.name} className="w-full h-full object-cover" />
                                ) : (
                                    <UserIcon className="w-full h-full p-2 text-gray-400" />
                                )}
                            </div>
                            <div>
                                <h3 className="text-lg font-medium text-gray-900 leading-tight">{driver.name}</h3>
                                <p className="text-sm text-gray-500">{driver.email}</p>
                            </div>
                        </div>
                        <StatusBadge status={driver.status} />
                    </div>
                    
                    <div className="space-y-2 text-sm text-gray-600">
                        <p><span className="font-medium">Telefone:</span> {driver.phone}</p>
                        <p><span className="font-medium">CNH:</span> {driver.cnhNumber} (Cat. {driver.cnhCategory})</p>
                        <div className={`flex items-center ${isExpired ? 'text-red-600 font-bold' : 'text-gray-600'}`}>
                            <span className="font-medium mr-1">Vencimento:</span> 
                            {new Date(driver.cnhExpiration).toLocaleDateString()}
                            {isExpired && <AlertTriangle className="w-4 h-4 ml-2" />}
                        </div>
                        {driver.cnhUrl && (
                             <div className="mt-2">
                                <a 
                                    href={driver.cnhUrl} 
                                    target="_blank" 
                                    rel="noreferrer" 
                                    className="text-brand-600 hover:underline text-xs flex items-center"
                                >
                                    <FileText className="w-3 h-3 mr-1" /> Ver Foto CNH
                                </a>
                             </div>
                        )}
                    </div>

                    <div className="mt-4 pt-4 border-t border-gray-100 flex justify-end space-x-2">
                        <button className="text-sm text-gray-600 hover:text-gray-900">Histórico</button>
                        <button 
                            className="text-sm text-brand-600 hover:text-brand-900 font-medium"
                            onClick={() => handleEdit(driver)}
                        >
                            Editar
                        </button>
                    </div>
                </div>
             );
        })}
      </div>
    </div>
  );
};

export default Drivers;