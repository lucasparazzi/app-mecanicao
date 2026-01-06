
export interface ServiceItem {
  id: string;
  quantity: number;
  description: string;
  total: number;
}

export interface Vehicle {
  model: string;
  plate: string;
  color: string;
  km: string;
}

export interface ServiceOrder {
  id: string;
  clientName: string;
  vehicle: Vehicle;
  date: string;
  items: ServiceItem[];
  grandTotal: number;
  isFinished: boolean;
  notes?: string;
}

export interface ClientRecord {
  name: string;
  vehicles: string[]; // List of unique plates
}
