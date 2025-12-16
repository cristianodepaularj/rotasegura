export type UserRole = 'ADMIN' | 'DRIVER';

export type VehicleStatus = 'AVAILABLE' | 'IN_USE' | 'MAINTENANCE';

// Changed to string to allow custom types
export type MaintenanceType = string;

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  avatarUrl?: string;
}

export interface Driver {
  id: string;
  userId: string; // Link to User
  name: string;
  email: string;
  phone: string;
  cnhNumber: string;
  cnhCategory: string;
  cnhExpiration: string; // ISO Date
  status: 'ACTIVE' | 'INACTIVE';
  avatarUrl?: string; // Driver Photo
  cnhUrl?: string; // CNH Photo
}

export interface Vehicle {
  id: string;
  plate: string;
  brand: string;
  model: string;
  year: number;
  type: 'CAR' | 'MOTORCYCLE' | 'TRUCK' | 'VAN';
  currentKm: number;
  status: VehicleStatus;
  imageUrl?: string;
}

export interface ChecklistItem {
  id: string;
  label: string;
  checked: boolean;
  notes?: string;
}

export interface UsageLog {
  id: string;
  vehicleId: string;
  driverId: string;
  driverName: string;
  vehiclePlate: string;
  startTime: string; // ISO Date
  endTime?: string; // ISO Date
  startKm: number;
  endKm?: number;
  purpose: string;
  checklistOut: ChecklistItem[];
  checklistIn?: ChecklistItem[];
  photosOut?: string[];
  photosIn?: string[];
  status: 'OPEN' | 'CLOSED';
}

export interface Maintenance {
  id: string;
  vehicleId: string;
  vehiclePlate: string;
  type: MaintenanceType;
  lastKm: number;
  intervalKm: number;
  lastDate: string; // ISO Date
  nextKmDue: number;
  notes?: string;
}

export interface Refueling {
  id: string;
  vehicleId: string;
  vehiclePlate: string;
  date: string; // ISO Date
  station: string;
  totalValue: number;
  liters: number;
  km: number;
  pricePerLiter: number;
  efficiency?: number; // km/l
  notes?: string;
}

export interface Fine {
  id: string;
  vehicleId: string;
  vehiclePlate: string;
  date: string; // ISO Date
  amount: number;
  infractionType: string;
  authority: string; // Órgão Autuador
  infractionNumber: string; // Número do Auto
  status: 'PENDING' | 'PAID';
  dueDate: string;
  responsible: 'DRIVER' | 'COMPANY';
  driverId?: string; // If responsible is DRIVER
  driverName?: string;
  notes?: string;
}

export const CHECKLIST_TEMPLATE: ChecklistItem[] = [
  { id: 'fuel', label: 'Nível de Combustível', checked: true },
  { id: 'tires', label: 'Estado dos Pneus', checked: true },
  { id: 'lights', label: 'Faróis e Lanternas', checked: true },
  { id: 'brakes', label: 'Freios', checked: true },
  { id: 'oil', label: 'Nível de Óleo', checked: true },
  { id: 'bodywork', label: 'Lataria/Pintura', checked: true },
  { id: 'cleaning', label: 'Limpeza Interna', checked: true },
];