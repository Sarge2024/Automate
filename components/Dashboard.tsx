import React from 'react';
import { Vehicle, MaintenanceRecord } from '../types';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';

interface DashboardProps {
  vehicles: Vehicle[];
  records: MaintenanceRecord[];
  activeVehicleId: string | null;
  setActiveTab: (tab: string) => void;
}

const Dashboard: React.FC<DashboardProps> = ({ vehicles, records, activeVehicleId, setActiveTab }) => {
  const activeVehicle = vehicles.find(v => v.id === activeVehicleId);

  // Stats calculation
  const totalCost = records.reduce((acc, curr) => acc + curr.cost, 0);
  const activeVehicleCost = activeVehicle 
    ? records.filter(r => r.vehicleId === activeVehicle.id).reduce((acc, curr) => acc + curr.cost, 0)
    : 0;

  // Chart data: Cost by Month (Last 6 months)
  const getChartData = () => {
     const last6Months = Array.from({length: 6}, (_, i) => {
        const d = new Date();
        d.setMonth(d.getMonth() - i);
        return d;
     }).reverse();

     return last6Months.map(date => {
        const monthKey = date.toISOString().slice(0, 7); // YYYY-MM
        const monthCost = records
           .filter(r => r.date.startsWith(monthKey) && (!activeVehicle || r.vehicleId === activeVehicle.id))
           .reduce((acc, curr) => acc + curr.cost, 0);
        
        return {
           name: date.toLocaleDateString('pt-BR', { month: 'short' }),
           cost: monthCost
        };
     });
  };

  const chartData = getChartData();

  return (
    <div className="space-y-6 pb-24">
      {/* Welcome Header */}
      <div className="flex justify-between items-center">
        <div>
           <h1 className="text-2xl font-bold text-gray-900">Olá, Motorista! 👋</h1>
           <p className="text-sm text-gray-500">
             {activeVehicle ? `Gerenciando ${activeVehicle.name}` : 'Visão Geral da Frota'}
           </p>
        </div>
        <div className="w-10 h-10 rounded-full bg-gray-200 overflow-hidden">
            <img src="https://picsum.photos/100/100" alt="Avatar" className="w-full h-full object-cover" />
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 gap-4">
         <div className="bg-gradient-to-br from-brand-500 to-brand-600 rounded-2xl p-4 text-white shadow-lg shadow-brand-200">
            <div className="text-brand-100 text-xs font-medium mb-1">Gasto Total</div>
            <div className="text-2xl font-bold">
               R$ {activeVehicle ? activeVehicleCost.toFixed(0) : totalCost.toFixed(0)}
            </div>
            <div className="text-xs text-brand-100 mt-2 flex items-center gap-1 opacity-80">
               <i className="fa-solid fa-arrow-trend-up"></i> Acumulado
            </div>
         </div>
         
         <div className="bg-white rounded-2xl p-4 text-gray-800 shadow-sm border border-gray-100">
            <div className="text-gray-400 text-xs font-medium mb-1">Veículos</div>
            <div className="text-2xl font-bold">{vehicles.length}</div>
            <button onClick={() => setActiveTab('vehicles')} className="text-xs text-brand-600 mt-2 font-medium">
               Gerenciar <i className="fa-solid fa-arrow-right ml-1"></i>
            </button>
         </div>
      </div>

      {/* Expense Chart */}
      <div className="bg-white p-5 rounded-2xl shadow-sm border border-gray-100">
         <h3 className="font-bold text-gray-800 mb-4">Gastos Recentes</h3>
         <div className="h-48 w-full">
            <ResponsiveContainer width="100%" height="100%">
               <BarChart data={chartData}>
                  <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fontSize: 12, fill: '#9ca3af'}} />
                  <Tooltip 
                     cursor={{fill: '#f3f4f6'}}
                     contentStyle={{borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)'}}
                  />
                  <Bar dataKey="cost" radius={[4, 4, 0, 0]}>
                     {chartData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.cost > 0 ? '#0ea5e9' : '#e5e7eb'} />
                     ))}
                  </Bar>
               </BarChart>
            </ResponsiveContainer>
         </div>
      </div>

      {/* Active Vehicle Status */}
      {activeVehicle && (
         <div className="bg-gray-900 text-white p-5 rounded-2xl shadow-lg relative overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 bg-white opacity-5 rounded-full -mr-10 -mt-10 pointer-events-none"></div>
            <div className="relative z-10">
               <h3 className="font-bold text-lg mb-1">{activeVehicle.make} {activeVehicle.model}</h3>
               <p className="text-gray-400 text-sm mb-4">{activeVehicle.licensePlate} • {activeVehicle.year}</p>
               
               <div className="flex items-center justify-between bg-gray-800 p-3 rounded-xl mb-4">
                  <div className="text-xs text-gray-400">Kilometragem</div>
                  <div className="font-mono font-bold text-brand-400">{activeVehicle.currentMileage} km</div>
               </div>

               <button 
                 onClick={() => setActiveTab('advisor')}
                 className="w-full py-3 bg-brand-500 hover:bg-brand-400 rounded-xl font-medium text-sm flex items-center justify-center gap-2 transition-colors"
               >
                 <i className="fa-solid fa-wand-magic-sparkles"></i> Consultar IA
               </button>
            </div>
         </div>
      )}
    </div>
  );
};

export default Dashboard;