import React, { useState } from 'react';
import { MaintenanceRecord, MaintenanceType, Vehicle } from '../types';

interface MaintenanceHistoryProps {
  records: MaintenanceRecord[];
  activeVehicle: Vehicle | null;
  onAddRecord: (r: MaintenanceRecord) => void;
}

const MaintenanceHistory: React.FC<MaintenanceHistoryProps> = ({ records, activeVehicle, onAddRecord }) => {
  const [isAdding, setIsAdding] = useState(false);
  const [newRecord, setNewRecord] = useState<Partial<MaintenanceRecord>>({
     type: MaintenanceType.OIL_CHANGE,
     date: new Date().toISOString().split('T')[0],
     mileageAtService: activeVehicle?.currentMileage || 0,
     cost: 0,
     notes: ''
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (activeVehicle) {
      onAddRecord({
        id: Date.now().toString(),
        vehicleId: activeVehicle.id,
        type: newRecord.type!,
        date: newRecord.date!,
        mileageAtService: newRecord.mileageAtService!,
        cost: newRecord.cost || 0,
        notes: newRecord.notes || '',
        mechanicName: newRecord.mechanicName
      });
      setIsAdding(false);
      // Reset defaults
      setNewRecord({
        type: MaintenanceType.OIL_CHANGE,
        date: new Date().toISOString().split('T')[0],
        mileageAtService: activeVehicle?.currentMileage || 0,
        cost: 0,
        notes: ''
      });
    }
  };

  if (!activeVehicle) {
    return (
      <div className="flex flex-col items-center justify-center h-64 text-gray-500">
        <p>Selecione um veículo para ver o histórico.</p>
      </div>
    );
  }

  const vehicleRecords = records
    .filter(r => r.vehicleId === activeVehicle.id)
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  if (isAdding) {
      return (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-end sm:items-center justify-center p-0 sm:p-4 backdrop-blur-sm animate-fade-in">
           <div className="bg-white w-full max-w-md rounded-t-3xl sm:rounded-2xl p-6 shadow-2xl animate-slide-up">
              <div className="flex justify-between items-center mb-6">
                  <h3 className="text-xl font-bold text-gray-800">Nova Manutenção</h3>
                  <button onClick={() => setIsAdding(false)} className="text-gray-400 p-2"><i className="fa-solid fa-times"></i></button>
              </div>

              <form onSubmit={handleSubmit} className="space-y-4">
                 <div>
                    <label className="block text-xs font-semibold text-gray-500 mb-1">Serviço</label>
                    <select 
                      className="w-full p-3 bg-gray-50 rounded-xl border-0 focus:ring-2 focus:ring-brand-500"
                      value={newRecord.type}
                      onChange={e => setNewRecord({...newRecord, type: e.target.value as MaintenanceType})}
                    >
                        {Object.values(MaintenanceType).map(t => <option key={t} value={t}>{t}</option>)}
                    </select>
                 </div>

                 <div className="grid grid-cols-2 gap-4">
                    <div>
                        <label className="block text-xs font-semibold text-gray-500 mb-1">Data</label>
                        <input type="date" required 
                           className="w-full p-3 bg-gray-50 rounded-xl border-0 focus:ring-2 focus:ring-brand-500"
                           value={newRecord.date}
                           onChange={e => setNewRecord({...newRecord, date: e.target.value})}
                        />
                    </div>
                    <div>
                        <label className="block text-xs font-semibold text-gray-500 mb-1">KM Realizada</label>
                        <input type="number" required 
                           className="w-full p-3 bg-gray-50 rounded-xl border-0 focus:ring-2 focus:ring-brand-500"
                           value={newRecord.mileageAtService}
                           onChange={e => setNewRecord({...newRecord, mileageAtService: parseInt(e.target.value)})}
                        />
                    </div>
                 </div>

                 <div>
                    <label className="block text-xs font-semibold text-gray-500 mb-1">Custo (R$)</label>
                    <input type="number" step="0.01" 
                       className="w-full p-3 bg-gray-50 rounded-xl border-0 focus:ring-2 focus:ring-brand-500 text-lg font-mono text-gray-800"
                       placeholder="0.00"
                       value={newRecord.cost}
                       onChange={e => setNewRecord({...newRecord, cost: parseFloat(e.target.value)})}
                    />
                 </div>

                 <div>
                    <label className="block text-xs font-semibold text-gray-500 mb-1">Notas</label>
                    <textarea 
                       className="w-full p-3 bg-gray-50 rounded-xl border-0 focus:ring-2 focus:ring-brand-500 h-24 resize-none"
                       placeholder="Detalhes sobre o serviço..."
                       value={newRecord.notes}
                       onChange={e => setNewRecord({...newRecord, notes: e.target.value})}
                    ></textarea>
                 </div>

                 <button type="submit" className="w-full py-4 bg-brand-600 text-white rounded-xl font-bold shadow-lg hover:bg-brand-700 transition-colors">
                    Salvar Registro
                 </button>
              </form>
           </div>
        </div>
      )
  }

  return (
    <div className="pb-24">
      <div className="flex justify-between items-end mb-6 sticky top-0 bg-[#f8fafc] z-10 py-2">
         <div>
            <h2 className="text-2xl font-bold text-gray-800">Histórico</h2>
            <p className="text-sm text-gray-500">{activeVehicle.model} • {vehicleRecords.length} serviços</p>
         </div>
         <button 
           onClick={() => setIsAdding(true)}
           className="bg-brand-600 text-white w-12 h-12 rounded-full shadow-lg flex items-center justify-center hover:scale-105 transition-transform"
         >
            <i className="fa-solid fa-plus text-lg"></i>
         </button>
      </div>

      <div className="space-y-4">
        {vehicleRecords.length === 0 ? (
            <div className="text-center py-12 text-gray-400">
                <i className="fa-solid fa-clipboard-list text-4xl mb-3 opacity-30"></i>
                <p>Nenhuma manutenção registrada.</p>
            </div>
        ) : (
            <div className="relative border-l-2 border-brand-100 ml-4 space-y-8">
                {vehicleRecords.map((record) => (
                    <div key={record.id} className="relative pl-6">
                        <div className="absolute -left-[9px] top-0 w-4 h-4 rounded-full bg-brand-500 border-4 border-[#f8fafc]"></div>
                        <div className="bg-white p-4 rounded-2xl shadow-sm border border-gray-100">
                            <div className="flex justify-between items-start mb-2">
                                <span className="font-bold text-gray-800 text-lg">{record.type}</span>
                                <span className="text-emerald-600 font-bold font-mono">
                                    R$ {record.cost.toFixed(2)}
                                </span>
                            </div>
                            <div className="flex items-center gap-4 text-xs text-gray-500 mb-3">
                                <span className="flex items-center gap-1">
                                    <i className="fa-regular fa-calendar"></i>
                                    {new Date(record.date).toLocaleDateString('pt-BR')}
                                </span>
                                <span className="flex items-center gap-1">
                                    <i className="fa-solid fa-road"></i>
                                    {record.mileageAtService} km
                                </span>
                            </div>
                            {record.notes && (
                                <p className="text-sm text-gray-600 bg-gray-50 p-2 rounded-lg italic">
                                    "{record.notes}"
                                </p>
                            )}
                        </div>
                    </div>
                ))}
            </div>
        )}
      </div>
    </div>
  );
};

export default MaintenanceHistory;