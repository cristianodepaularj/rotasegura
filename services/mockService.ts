import { User, Driver, Vehicle, UsageLog, Maintenance, VehicleStatus, CHECKLIST_TEMPLATE, Refueling, Fine } from '../types';

// Initial Mock Data
const MOCK_DRIVERS: Driver[] = [
  {
    id: 'd1',
    userId: 'u2',
    name: 'João da Silva',
    email: 'joao@rota.com',
    phone: '(11) 99999-9999',
    cnhNumber: '12345678900',
    cnhCategory: 'AB',
    cnhExpiration: new Date(new Date().setMonth(new Date().getMonth() + 2)).toISOString(), // Valid for 2 months
    status: 'ACTIVE',
    avatarUrl: 'https://i.pravatar.cc/150?u=joao',
    cnhUrl: 'https://placehold.co/600x400/e2e8f0/1e293b?text=CNH+FOTO',
  },
  {
    id: 'd2',
    userId: 'u3',
    name: 'Maria Oliveira',
    email: 'maria@rota.com',
    phone: '(11) 98888-8888',
    cnhNumber: '00987654321',
    cnhCategory: 'B',
    cnhExpiration: new Date(new Date().setDate(new Date().getDate() - 5)).toISOString(), // Expired 5 days ago
    status: 'ACTIVE',
    avatarUrl: 'https://i.pravatar.cc/150?u=maria',
    cnhUrl: 'https://placehold.co/600x400/e2e8f0/1e293b?text=CNH+FOTO',
  },
  // Adding Admin as a driver so they can test operations
  {
    id: 'd_admin',
    userId: 'u1',
    name: 'Administrador',
    email: 'admin@rota.com',
    phone: '(11) 90000-0000',
    cnhNumber: '99999999999',
    cnhCategory: 'AE',
    cnhExpiration: new Date(new Date().setFullYear(new Date().getFullYear() + 5)).toISOString(), 
    status: 'ACTIVE',
    avatarUrl: 'https://i.pravatar.cc/150?u=admin',
  }
];

const MOCK_VEHICLES: Vehicle[] = [
  {
    id: 'v1',
    plate: 'ABC-1234',
    brand: 'Fiat',
    model: 'Fiorino',
    year: 2022,
    type: 'VAN',
    currentKm: 45000,
    status: 'AVAILABLE',
    imageUrl: 'https://picsum.photos/400/300?random=1',
  },
  {
    id: 'v2',
    plate: 'XYZ-9876',
    brand: 'Honda',
    model: 'CG 160',
    year: 2023,
    type: 'MOTORCYCLE',
    currentKm: 12500,
    status: 'IN_USE',
    imageUrl: 'https://picsum.photos/400/300?random=2',
  },
  {
    id: 'v3',
    plate: 'DEF-5678',
    brand: 'Renault',
    model: 'Master',
    year: 2021,
    type: 'TRUCK',
    currentKm: 89000,
    status: 'MAINTENANCE',
    imageUrl: 'https://picsum.photos/400/300?random=3',
  },
];

const MOCK_LOGS: UsageLog[] = [
  {
    id: 'l1',
    vehicleId: 'v2',
    driverId: 'd1',
    driverName: 'João da Silva',
    vehiclePlate: 'XYZ-9876',
    startTime: new Date().toISOString(),
    startKm: 12450,
    purpose: 'Entrega Zona Sul',
    checklistOut: CHECKLIST_TEMPLATE,
    status: 'OPEN',
  }
];

const MOCK_MAINTENANCE: Maintenance[] = [
  {
    id: 'm1',
    vehicleId: 'v1',
    vehiclePlate: 'ABC-1234',
    type: 'Troca de Óleo',
    lastKm: 40000,
    intervalKm: 10000, // Due at 50000
    lastDate: '2023-10-01T10:00:00Z',
    nextKmDue: 50000,
  },
  {
    id: 'm2',
    vehicleId: 'v3',
    vehiclePlate: 'DEF-5678',
    type: 'Revisão Geral',
    lastKm: 80000,
    intervalKm: 10000, // Due at 90000. Current is 89000 (Close)
    lastDate: '2023-08-15T10:00:00Z',
    nextKmDue: 90000,
  }
];

const MOCK_REFUELING: Refueling[] = [
    {
        id: 'r1',
        vehicleId: 'v1',
        vehiclePlate: 'ABC-1234',
        date: new Date().toISOString(),
        station: 'Posto Shell',
        totalValue: 250.00,
        liters: 50,
        km: 44500,
        pricePerLiter: 5.00,
        efficiency: 10.5
    }
];

const MOCK_FINES: Fine[] = [
    {
        id: 'f1',
        vehicleId: 'v2',
        vehiclePlate: 'XYZ-9876',
        date: new Date().toISOString(),
        amount: 195.23,
        infractionType: 'Excesso de Velocidade',
        authority: 'DETRAN',
        infractionNumber: 'A1B2C3D4',
        status: 'PENDING',
        dueDate: new Date(new Date().setDate(new Date().getDate() + 15)).toISOString(),
        responsible: 'DRIVER',
        driverName: 'João da Silva'
    }
];

// Helper to simulate delay
const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

class MockService {
  // --- Vehicles ---
  async getVehicles(): Promise<Vehicle[]> {
    await delay(500);
    return [...MOCK_VEHICLES];
  }

  async updateVehicleStatus(id: string, status: VehicleStatus, km?: number): Promise<void> {
    await delay(300);
    const vIndex = MOCK_VEHICLES.findIndex(v => v.id === id);
    if (vIndex >= 0) {
      MOCK_VEHICLES[vIndex].status = status;
      if (km) MOCK_VEHICLES[vIndex].currentKm = km;
    }
  }

  // --- Drivers ---
  async getDrivers(): Promise<Driver[]> {
    await delay(500);
    return [...MOCK_DRIVERS];
  }

  async getDriverByEmail(email: string): Promise<Driver | undefined> {
    await delay(200);
    return MOCK_DRIVERS.find(d => d.email === email);
  }

  async addDriver(driver: Omit<Driver, 'id' | 'userId' | 'status'>): Promise<Driver> {
      await delay(500);
      const newDriver: Driver = {
          ...driver,
          id: Math.random().toString(36).substr(2, 9),
          userId: `u_${Math.random().toString(36).substr(2, 5)}`,
          status: 'ACTIVE'
      };
      MOCK_DRIVERS.push(newDriver);
      return newDriver;
  }

  async updateDriver(driver: Driver): Promise<void> {
    await delay(500);
    const index = MOCK_DRIVERS.findIndex(d => d.id === driver.id);
    if (index !== -1) {
        MOCK_DRIVERS[index] = driver;
    }
  }

  // --- Usage Logs ---
  async getActiveLog(vehicleId: string): Promise<UsageLog | undefined> {
    await delay(200);
    return MOCK_LOGS.find(l => l.vehicleId === vehicleId && l.status === 'OPEN');
  }

  async getAllLogs(): Promise<UsageLog[]> {
    await delay(500);
    return [...MOCK_LOGS].sort((a, b) => new Date(b.startTime).getTime() - new Date(a.startTime).getTime());
  }

  async getOpenLogs(): Promise<UsageLog[]> {
      await delay(200);
      return MOCK_LOGS.filter(l => l.status === 'OPEN');
  }

  async createUsageLog(log: Omit<UsageLog, 'id' | 'status'>): Promise<UsageLog> {
    await delay(500);
    const newLog: UsageLog = {
      ...log,
      id: Math.random().toString(36).substr(2, 9),
      status: 'OPEN',
    };
    MOCK_LOGS.push(newLog);
    await this.updateVehicleStatus(log.vehicleId, 'IN_USE');
    return newLog;
  }

  async closeUsageLog(id: string, endKm: number, checklistIn: any[], photosIn: string[], targetStatus: VehicleStatus = 'AVAILABLE'): Promise<UsageLog> {
    await delay(500);
    const index = MOCK_LOGS.findIndex(l => l.id === id);
    if (index === -1) throw new Error("Log not found");

    const log = MOCK_LOGS[index];
    log.endKm = endKm;
    log.endTime = new Date().toISOString();
    log.checklistIn = checklistIn;
    log.photosIn = photosIn;
    log.status = 'CLOSED';

    await this.updateVehicleStatus(log.vehicleId, targetStatus, endKm);
    
    return log;
  }

  // --- Maintenance ---
  async getMaintenanceSchedule(): Promise<Maintenance[]> {
    await delay(500);
    return [...MOCK_MAINTENANCE];
  }

  async addMaintenance(data: Omit<Maintenance, 'id' | 'nextKmDue'>): Promise<Maintenance> {
      await delay(500);
      const nextKmDue = Number(data.lastKm) + Number(data.intervalKm);
      const newMaintenance: Maintenance = {
          ...data,
          id: Math.random().toString(36).substr(2, 9),
          nextKmDue
      };
      MOCK_MAINTENANCE.push(newMaintenance);
      return newMaintenance;
  }

  async updateMaintenance(maintenance: Maintenance): Promise<void> {
      await delay(500);
      const index = MOCK_MAINTENANCE.findIndex(m => m.id === maintenance.id);
      if (index !== -1) {
          // Recalculate next due
          const nextKmDue = Number(maintenance.lastKm) + Number(maintenance.intervalKm);
          MOCK_MAINTENANCE[index] = { ...maintenance, nextKmDue };
      }
  }

  async removeMaintenance(id: string): Promise<void> {
      await delay(500);
      const index = MOCK_MAINTENANCE.findIndex(m => m.id === id);
      if (index !== -1) {
          MOCK_MAINTENANCE.splice(index, 1);
      }
  }

  // --- Refueling ---
  async getRefuelings(): Promise<Refueling[]> {
      await delay(500);
      return [...MOCK_REFUELING].sort((a,b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }

  async addRefueling(data: Omit<Refueling, 'id' | 'pricePerLiter'>): Promise<Refueling> {
      await delay(500);
      const pricePerLiter = data.totalValue / data.liters;
      
      const newRefuel: Refueling = {
          ...data,
          id: Math.random().toString(36).substr(2, 9),
          pricePerLiter
      };
      MOCK_REFUELING.push(newRefuel);
      
      // Update vehicle KM if higher
      const vehicle = MOCK_VEHICLES.find(v => v.id === data.vehicleId);
      if(vehicle && data.km > vehicle.currentKm) {
          vehicle.currentKm = data.km;
      }

      return newRefuel;
  }

  // --- Fines ---
  async getFines(): Promise<Fine[]> {
      await delay(500);
      return [...MOCK_FINES].sort((a,b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }

  async addFine(data: Omit<Fine, 'id'>): Promise<Fine> {
      await delay(500);
      const newFine: Fine = {
          ...data,
          id: Math.random().toString(36).substr(2, 9)
      };
      MOCK_FINES.push(newFine);
      return newFine;
  }

  async updateFine(fine: Fine): Promise<void> {
      await delay(500);
      const index = MOCK_FINES.findIndex(f => f.id === fine.id);
      if (index !== -1) {
          MOCK_FINES[index] = fine;
      }
  }

  // --- Dashboard Data ---
  async getDashboardStats() {
    await delay(600);
    const activeAlerts = MOCK_MAINTENANCE.filter(m => {
        const vehicle = MOCK_VEHICLES.find(v => v.id === m.vehicleId);
        return vehicle && (m.nextKmDue - vehicle.currentKm <= 1000);
    }).length + MOCK_DRIVERS.filter(d => new Date(d.cnhExpiration) < new Date()).length;

    return {
      totalVehicles: MOCK_VEHICLES.length,
      availableVehicles: MOCK_VEHICLES.filter(v => v.status === 'AVAILABLE').length,
      inUseVehicles: MOCK_VEHICLES.filter(v => v.status === 'IN_USE').length,
      maintenanceVehicles: MOCK_VEHICLES.filter(v => v.status === 'MAINTENANCE').length,
      activeAlerts,
    };
  }
}

export const mockService = new MockService();