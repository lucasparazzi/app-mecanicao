
import React, { useState, useEffect, useMemo } from 'react';
import { ClipboardList, ArrowLeft, Plus, AlertTriangle, Trash2, X } from 'lucide-react';
import { ServiceOrder } from './types';
import ServiceOrderForm from './components/ServiceOrderForm';
import OrderDetails from './components/OrderDetails';
import Dashboard from './components/Dashboard';

const STORAGE_KEY = 'mecanica_rogerio_orders';

const App: React.FC = () => {
  const [orders, setOrders] = useState<ServiceOrder[]>([]);
  const [view, setView] = useState<'dashboard' | 'new' | 'view'>('dashboard');
  const [selectedOrderId, setSelectedOrderId] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  
  // Estado para o modal de confirmação de exclusão
  const [orderToDelete, setOrderToDelete] = useState<string | null>(null);

  // Carregar dados ao iniciar
  useEffect(() => {
    const savedOrders = localStorage.getItem(STORAGE_KEY);
    if (savedOrders) {
      try {
        setOrders(JSON.parse(savedOrders));
      } catch (e) {
        console.error("Erro ao carregar ordens", e);
      }
    }
  }, []);

  // Salvar ordens automaticamente sempre que a lista mudar
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(orders));
  }, [orders]);

  // Extrair lista de clientes únicos para sugestões
  const previousClients = useMemo(() => {
    const clientsMap: Record<string, any> = {};
    orders.forEach(order => {
      if (!clientsMap[order.clientName]) {
        clientsMap[order.clientName] = {
          name: order.clientName,
          vehicle: order.vehicle
        };
      }
    });
    return Object.values(clientsMap);
  }, [orders]);

  const handleSaveOrder = (order: ServiceOrder) => {
    setOrders(prev => {
      const existingIndex = prev.findIndex(o => o.id === order.id);
      let newOrders;
      if (existingIndex > -1) {
        newOrders = [...prev];
        newOrders[existingIndex] = order;
      } else {
        newOrders = [order, ...prev];
      }
      return newOrders;
    });
    setView('dashboard');
    setSelectedOrderId(null);
  };

  const handleToggleFinish = (id: string) => {
    setOrders(prev => prev.map(o => o.id === id ? { ...o, isFinished: !o.isFinished } : o));
  };

  // Função disparada pelo botão de lixeira
  const requestDelete = (id: string) => {
    setOrderToDelete(id);
  };

  // Execução definitiva da exclusão
  const confirmDelete = () => {
    if (!orderToDelete) return;
    
    setOrders(current => {
      const updated = current.filter(o => o.id !== orderToDelete);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(updated)); // Salva na hora
      return updated;
    });

    if (selectedOrderId === orderToDelete) {
      setSelectedOrderId(null);
      setView('dashboard');
    }
    
    setOrderToDelete(null);
  };

  const handleViewOrder = (id: string) => {
    setSelectedOrderId(id);
    setView('view');
  };

  const filteredOrders = useMemo(() => {
    return orders.filter(o => 
      o.clientName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      o.vehicle.plate.toLowerCase().includes(searchTerm.toLowerCase()) ||
      o.vehicle.model.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [orders, searchTerm]);

  const selectedOrder = orders.find(o => o.id === selectedOrderId);

  return (
    <div className="min-h-screen flex flex-col font-sans text-slate-900 bg-slate-50">
      <header className="bg-slate-900 text-white p-4 shadow-xl no-print sticky top-0 z-40">
        <div className="max-w-5xl mx-auto flex justify-between items-center">
          <div className="flex items-center gap-3 cursor-pointer" onClick={() => { setView('dashboard'); setSelectedOrderId(null); }}>
            <div className="bg-blue-600 p-2 rounded-xl shadow-inner">
              <ClipboardList size={24} />
            </div>
            <div>
              <h1 className="font-black text-lg leading-none tracking-tight">AUTO MECÂNICA</h1>
              <p className="text-[10px] text-blue-400 font-bold tracking-[0.2em] uppercase">Rogério</p>
            </div>
          </div>
          
          <div className="flex gap-4">
             {view !== 'dashboard' && (
               <button 
                onClick={() => { setView('dashboard'); setSelectedOrderId(null); }}
                className="flex items-center gap-2 hover:text-blue-400 transition-colors font-bold text-sm"
               >
                 <ArrowLeft size={18} />
                 <span>Voltar</span>
               </button>
             )}
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-5xl w-full mx-auto p-4 md:p-6 pb-24">
        {view === 'dashboard' && (
          <Dashboard 
            orders={filteredOrders} 
            searchTerm={searchTerm}
            setSearchTerm={setSearchTerm}
            onNew={() => { setSelectedOrderId(null); setView('new'); }}
            onView={handleViewOrder}
            onDelete={requestDelete}
            onToggleFinish={handleToggleFinish}
          />
        )}

        {view === 'new' && (
          <ServiceOrderForm 
            initialData={selectedOrder}
            previousClients={previousClients}
            onSave={handleSaveOrder}
            onCancel={() => { setView('dashboard'); setSelectedOrderId(null); }}
          />
        )}

        {view === 'view' && selectedOrder && (
          <OrderDetails 
            order={selectedOrder}
            onEdit={() => setView('new')}
            onDelete={() => requestDelete(selectedOrder.id)}
            onBack={() => { setView('dashboard'); setSelectedOrderId(null); }}
            onToggleFinish={() => handleToggleFinish(selectedOrder.id)}
          />
        )}
      </main>

      {view === 'dashboard' && (
        <div className="fixed bottom-8 right-8 no-print z-50">
          <button 
            onClick={() => { setSelectedOrderId(null); setView('new'); }}
            className="bg-blue-600 hover:bg-blue-700 text-white p-4 rounded-2xl shadow-2xl flex items-center gap-2 transition-all active:scale-90 group"
          >
            <Plus size={28} className="group-hover:rotate-90 transition-transform" />
            <span className="font-black pr-2 hidden sm:inline uppercase text-sm">Nova Ordem</span>
          </button>
        </div>
      )}

      {/* Modal de Confirmação de Exclusão (Customizado para não falhar em mobile) */}
      {orderToDelete && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/80 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-white w-full max-w-xs rounded-[2rem] shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200">
            <div className="p-8 text-center">
              <div className="w-16 h-16 bg-red-100 text-red-600 rounded-2xl flex items-center justify-center mx-auto mb-4">
                <Trash2 size={32} />
              </div>
              <h3 className="text-xl font-black text-slate-800 uppercase tracking-tight mb-2">Excluir Ordem?</h3>
              <p className="text-slate-500 text-sm font-bold leading-relaxed">
                Esta ação apagará os dados permanentemente e não pode ser desfeita.
              </p>
            </div>
            <div className="flex border-t border-slate-100">
              <button 
                onClick={() => setOrderToDelete(null)}
                className="flex-1 px-6 py-6 font-black uppercase text-xs text-slate-400 hover:bg-slate-50 transition-colors"
              >
                Cancelar
              </button>
              <button 
                onClick={confirmDelete}
                className="flex-1 px-6 py-6 font-black uppercase text-xs text-white bg-red-600 hover:bg-red-700 transition-colors"
              >
                Excluir Agora
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default App;
