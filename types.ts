export enum VehicleType {
  CAR = 'Carro',
  MOTORCYCLE = 'Moto',
  TRUCK = 'Caminhão'
}

export interface Vehicle {
  id: string;
  name: string; // Apelido (e.g. "Meu Gol")
  make: string; // Marca
  model: string; // Modelo
  year: number;
  licensePlate: string;
  currentMileage: number;
  type: VehicleType;
}

export enum MaintenanceType {
  OIL_CHANGE = 'Troca de Óleo',
  TIRES = 'Pneus',
  BRAKES = 'Freios',
  BATTERY = 'Bateria',
  ENGINE = 'Motor',
  FILTER = 'Filtros',
  OTHER = 'Outros'
}

export interface MaintenanceRecord {
  id: string;
  vehicleId: string;
  type: MaintenanceType;
  date: string; // ISO String
  mileageAtService: number;
  cost: number;
  notes: string;
  mechanicName?: string;
}

export interface ChartDataPoint {
  date: string;
  cost: number;
}
