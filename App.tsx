import React, { useState, useEffect } from 'react';
import { Vehicle, MaintenanceRecord, VehicleType, MaintenanceType } from './types';
import Dashboard from './components/Dashboard';
import VehicleManager from './components/VehicleManager';
import MaintenanceHistory from './components/MaintenanceHistory';
import MechanicAI from './components/MechanicAI';

// Initial Mock Data
const MOCK_VEHICLES: Vehicle[] = [
  {
    id: '1',
    name: 'Meu Corolla',
    make: 'Toyota',
    model: 'Corolla XEi',
    year: 2020,
    licensePlate: 'ABC-1234',
    currentMileage: 45000,
    type: VehicleType.CAR
  },
  {
    id: '2',
    name: 'Moto Trabalho',
    make: 'Honda',
    model: 'CG 160',
    year: 2022,
    licensePlate: 'XYZ-9876',
    currentMileage: 12000,
    type: VehicleType.MOTORCYCLE
  }
];

const MOCK_RECORDS: MaintenanceRecord[] = [
  {
    id: '101',
    vehicleId: '1',
    type: MaintenanceType.OIL_CHANGE,
    date: '2023-11-15',
    mileageAtService: 40000,
    cost: 350.00,
    notes: 'Óleo sintético 5W30 + Filtro'
  },
  {
    id: '102',
    vehicleId: '1',
    type: MaintenanceType.TIRES,
    date: '2024-02-10',
    mileageAtService: 44000,
    cost: 1200.00,
    notes: 'Troca de 2 pneus dianteiros'
  },
  {
    id: '103',
    vehicleId: '2',
    type: MaintenanceType.OIL_CHANGE,
    date: '2024-01-20',
    mileageAtService: 11000,
    cost: 80.00,
    notes: 'Revisão básica'
  }
];

export default function App() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [vehicles, setVehicles] = useState<Vehicle[]>(MOCK_VEHICLES);
  const [records, setRecords] = useState<MaintenanceRecord[]>(MOCK_RECORDS);
  const [activeVehicleId, setActiveVehicleId] = useState<string | null>('1');

  const activeVehicle = vehicles.find(v => v.id === activeVehicleId) || null;

  const handleAddVehicle = (vehicle: Vehicle) => {
    setVehicles([...vehicles, vehicle]);
    if (!activeVehicleId) setActiveVehicleId(vehicle.id);
  };

  const handleAddRecord = (record: MaintenanceRecord) => {
    setRecords([...records, record]);
    // Optionally update vehicle mileage if record mileage is higher
    const vehicle = vehicles.find(v => v.id === record.vehicleId);
    if (vehicle && record.mileageAtService > vehicle.currentMileage) {
      setVehicles(vehicles.map(v => 
        v.id === vehicle.id ? { ...v, currentMileage: record.mileageAtService } : v
      ));
    }
  };

  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard':
        return <Dashboard 
          vehicles={vehicles} 
          records={records} 
          activeVehicleId={activeVehicleId} 
          setActiveTab={setActiveTab}
        />;
      case 'vehicles':
        return <VehicleManager 
          vehicles={vehicles} 
          onAddVehicle={handleAddVehicle} 
          onSelectVehicle={setActiveVehicleId}
          activeVehicleId={activeVehicleId}
        />;
      case 'history':
        return <MaintenanceHistory 
          records={records} 
          activeVehicle={activeVehicle}
          onAddRecord={handleAddRecord}
        />;
      case 'advisor':
        return <MechanicAI activeVehicle={activeVehicle} records={records} />;
      default:
        return <Dashboard vehicles={vehicles} records={records} activeVehicleId={activeVehicleId} setActiveTab={setActiveTab} />;
    }
  };

  return (
    <div className="fixed inset-0 flex flex-col bg-[#f8fafc] text-gray-800 font-sans">
      
      {/* Top Bar - Fixed Header */}
      <div className="flex-none bg-white p-4 pt-safe flex justify-between items-center shadow-sm z-20">
         <div className="flex items-center gap-2 text-brand-600 font-black text-xl tracking-tight">
            <i className="fa-solid fa-wrench"></i> AutoMate
         </div>
         <div className="w-8 h-8 bg-gray-100 rounded-full flex items-center justify-center text-gray-500 text-xs">
            <i className="fa-solid fa-bell"></i>
         </div>
      </div>

      {/* Main Content Area - Scrollable */}
      <main className="flex-1 overflow-y-auto overflow-x-hidden p-4 pb-24 overscroll-none no-scrollbar">
        {renderContent()}
      </main>

      {/* Bottom Navigation - Fixed Footer */}
      <div className="flex-none bg-white border-t border-gray-100 pb-safe px-6 pt-2 flex justify-between items-center z-30 shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.05)]">
        <NavButton 
          icon="fa-house" 
          label="Início" 
          isActive={activeTab === 'dashboard'} 
          onClick={() => setActiveTab('dashboard')} 
        />
        <NavButton 
          icon="fa-car" 
          label="Veículos" 
          isActive={activeTab === 'vehicles'} 
          onClick={() => setActiveTab('vehicles')} 
        />
        {/* Floating Action Button for center */}
        <div className="relative -top-8">
           <button 
             onClick={() => setActiveTab('history')}
             className={`w-14 h-14 rounded-full flex items-center justify-center text-white shadow-lg transition-transform ${
               activeTab === 'history' ? 'bg-brand-700 scale-110' : 'bg-brand-500 hover:scale-105 active:scale-95'
             }`}
           >
             <i className="fa-solid fa-clock-rotate-left text-xl"></i>
           </button>
        </div>
        <NavButton 
          icon="fa-robot" 
          label="IA Auto" 
          isActive={activeTab === 'advisor'} 
          onClick={() => setActiveTab('advisor')} 
        />
        <NavButton 
          icon="fa-user" 
          label="Perfil" 
          isActive={activeTab === 'profile'} 
          onClick={() => {}} 
        />
      </div>
    </div>
  );
}

const NavButton: React.FC<{icon: string, label: string, isActive: boolean, onClick: () => void}> = ({
  icon, label, isActive, onClick
}) => (
  <button 
    onClick={onClick}
    className={`flex flex-col items-center gap-1 p-2 w-16 active:scale-90 transition-transform ${
      isActive ? 'text-brand-600' : 'text-gray-400 hover:text-gray-600'
    }`}
  >
    <i className={`fa-solid ${icon} text-lg mb-0.5`}></i>
    <span className="text-[10px] font-medium">{label}</span>
  </button>
);