import React, { useState } from 'react';
import { Vehicle, VehicleType } from '../types';

interface VehicleManagerProps {
  vehicles: Vehicle[];
  onAddVehicle: (v: Vehicle) => void;
  onSelectVehicle: (id: string) => void;
  activeVehicleId: string | null;
}

const VehicleManager: React.FC<VehicleManagerProps> = ({ 
  vehicles, 
  onAddVehicle, 
  onSelectVehicle,
  activeVehicleId
}) => {
  const [isAdding, setIsAdding] = useState(false);
  const [newVehicle, setNewVehicle] = useState<Partial<Vehicle>>({
    type: VehicleType.CAR,
    make: '',
    model: '',
    year: new Date().getFullYear(),
    currentMileage: 0,
    licensePlate: '',
    name: ''
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (newVehicle.make && newVehicle.model) {
      onAddVehicle({
        id: Date.now().toString(),
        name: newVehicle.name || `${newVehicle.make} ${newVehicle.model}`,
        make: newVehicle.make!,
        model: newVehicle.model!,
        year: newVehicle.year!,
        currentMileage: newVehicle.currentMileage!,
        licensePlate: newVehicle.licensePlate!,
        type: newVehicle.type!
      });
      setIsAdding(false);
      setNewVehicle({
        type: VehicleType.CAR,
        make: '',
        model: '',
        year: new Date().getFullYear(),
        currentMileage: 0,
        licensePlate: '',
        name: ''
      });
    }
  };

  if (isAdding) {
    return (
      <div className="p-4 bg-white rounded-2xl shadow-sm border border-gray-100">
        <h3 className="text-lg font-bold text-gray-800 mb-4">Adicionar Veículo</h3>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-gray-500 uppercase">Tipo</label>
            <div className="flex gap-2 mt-1">
              {Object.values(VehicleType).map(type => (
                <button
                  key={type}
                  type="button"
                  onClick={() => setNewVehicle({...newVehicle, type})}
                  className={`flex-1 py-2 text-sm rounded-lg border ${
                    newVehicle.type === type 
                      ? 'bg-brand-50 border-brand-500 text-brand-700 font-medium' 
                      : 'border-gray-200 text-gray-600'
                  }`}
                >
                  {type}
                </button>
              ))}
            </div>
          </div>
          
          <div className="grid grid-cols-2 gap-3">
             <div>
                <label className="block text-xs text-gray-500">Marca</label>
                <input required className="w-full p-2 bg-gray-50 rounded-lg border border-gray-200 focus:border-brand-500 outline-none" 
                  value={newVehicle.make} onChange={e => setNewVehicle({...newVehicle, make: e.target.value})} placeholder="Ex: Toyota" />
             </div>
             <div>
                <label className="block text-xs text-gray-500">Modelo</label>
                <input required className="w-full p-2 bg-gray-50 rounded-lg border border-gray-200 focus:border-brand-500 outline-none" 
                  value={newVehicle.model} onChange={e => setNewVehicle({...newVehicle, model: e.target.value})} placeholder="Ex: Corolla" />
             </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
             <div>
                <label className="block text-xs text-gray-500">Ano</label>
                <input type="number" required className="w-full p-2 bg-gray-50 rounded-lg border border-gray-200 focus:border-brand-500 outline-none" 
                  value={newVehicle.year} onChange={e => setNewVehicle({...newVehicle, year: parseInt(e.target.value)})} />
             </div>
             <div>
                <label className="block text-xs text-gray-500">KM Atual</label>
                <input type="number" required className="w-full p-2 bg-gray-50 rounded-lg border border-gray-200 focus:border-brand-500 outline-none" 
                  value={newVehicle.currentMileage} onChange={e => setNewVehicle({...newVehicle, currentMileage: parseInt(e.target.value)})} />
             </div>
          </div>
          
          <div>
              <label className="block text-xs text-gray-500">Apelido (Opcional)</label>
              <input className="w-full p-2 bg-gray-50 rounded-lg border border-gray-200 focus:border-brand-500 outline-none" 
                value={newVehicle.name} onChange={e => setNewVehicle({...newVehicle, name: e.target.value})} placeholder="Ex: Carro da Família" />
          </div>

          <div className="flex gap-3 pt-2">
            <button type="button" onClick={() => setIsAdding(false)} className="flex-1 py-3 text-gray-500 text-sm">Cancelar</button>
            <button type="submit" className="flex-1 py-3 bg-brand-600 text-white rounded-xl shadow-md font-medium">Salvar</button>
          </div>
        </form>
      </div>
    );
  }

  return (
    <div className="space-y-4 pb-20">
      <div className="flex justify-between items-center mb-2">
         <h2 className="text-xl font-bold text-gray-800">Meus Veículos</h2>
         <button onClick={() => setIsAdding(true)} className="text-sm bg-gray-900 text-white px-3 py-1.5 rounded-full shadow-sm flex items-center gap-2">
            <i className="fa-solid fa-plus"></i> Novo
         </button>
      </div>

      <div className="space-y-3">
        {vehicles.length === 0 ? (
           <div className="text-center py-10 text-gray-400 bg-white rounded-2xl border border-dashed border-gray-200">
              <i className="fa-solid fa-car text-4xl mb-3 opacity-30"></i>
              <p>Nenhum veículo cadastrado.</p>
           </div>
        ) : (
          vehicles.map(vehicle => (
            <div 
              key={vehicle.id}
              onClick={() => onSelectVehicle(vehicle.id)}
              className={`relative p-4 rounded-2xl border transition-all duration-200 ${
                activeVehicleId === vehicle.id 
                  ? 'bg-white border-brand-500 ring-1 ring-brand-500 shadow-md' 
                  : 'bg-white border-gray-100 shadow-sm opacity-90'
              }`}
            >
              <div className="flex justify-between items-start">
                <div className="flex items-center gap-3">
                  <div className={`w-12 h-12 rounded-full flex items-center justify-center text-xl ${
                    activeVehicleId === vehicle.id ? 'bg-brand-100 text-brand-600' : 'bg-gray-100 text-gray-500'
                  }`}>
                    <i className={`fa-solid ${vehicle.type === VehicleType.MOTORCYCLE ? 'fa-motorcycle' : vehicle.type === VehicleType.TRUCK ? 'fa-truck' : 'fa-car'}`}></i>
                  </div>
                  <div>
                    <h3 className="font-bold text-gray-800">{vehicle.name}</h3>
                    <p className="text-xs text-gray-500">{vehicle.make} {vehicle.model} • {vehicle.year}</p>
                  </div>
                </div>
                {activeVehicleId === vehicle.id && (
                  <span className="text-brand-600 text-xs font-bold bg-brand-50 px-2 py-1 rounded-full">Ativo</span>
                )}
              </div>
              <div className="mt-4 flex items-center gap-2 text-sm text-gray-600 bg-gray-50 p-2 rounded-lg">
                <i className="fa-solid fa-gauge-high text-gray-400"></i>
                <span className="font-mono">{vehicle.currentMileage.toLocaleString()} km</span>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default VehicleManager;