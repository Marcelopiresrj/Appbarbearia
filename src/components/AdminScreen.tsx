import { useState, useEffect } from 'react';
import { Tab } from './MainApp';
import { supabase } from '../lib/supabase';
import { cn } from '../lib/utils';

interface Props {
  onNavigate: (tab: Tab) => void;
}

export default function AdminScreen({ onNavigate }: Props) {
  const [appointments, setAppointments] = useState<any[]>([]);
  const [services, setServices] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [stats, setStats] = useState({ total: 0, revenue: 0, pending: 0 });
  const [editingService, setEditingService] = useState<any | null>(null);
  const [view, setView] = useState<'dashboard' | 'services'>('dashboard');

  const fetchAdminData = async () => {
    setIsLoading(true);
    // Fetch today's appointments
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    const { data: apps } = await supabase
      .from('appointments')
      .select(`
        id,
        appointment_date,
        status,
        client_id,
        service_id,
        profiles (full_name),
        services (name, price)
      `)
      .order('appointment_date', { ascending: true });
    
    if (apps) {
      // Filter for today in local time for stats, but show all in list? 
      // Let's just show all for now but filter today for widgets
      const todayApps = apps.filter(a => new Date(a.appointment_date) >= today);
      setAppointments(apps);
      
      const total = todayApps.length;
      const revenue = todayApps.reduce((acc, curr: any) => acc + (curr.services?.price || 0), 0);
      const pending = apps.filter((a: any) => a.status === 'pending').length;
      
      setStats({ total, revenue, pending });
    }

    // Fetch all services
    const { data: svcs } = await supabase.from('services').select('*').order('name');
    if (svcs) setServices(svcs);

    setIsLoading(false);
  };

  useEffect(() => {
    fetchAdminData();
  }, []);

  const updateAppointmentStatus = async (id: string, status: string) => {
    const { error } = await supabase
      .from('appointments')
      .update({ status })
      .eq('id', id);
    
    if (error) {
      alert('Erro ao atualizar status: ' + error.message);
    } else {
      fetchAdminData();
    }
  };

  const saveService = async (service: any) => {
    const { error } = await supabase
      .from('services')
      .update({ 
        name: service.name, 
        price: service.price, 
        duration_minutes: service.duration_minutes,
        description: service.description 
      })
      .eq('id', service.id);
    
    if (error) {
      alert('Erro ao salvar serviço: ' + error.message);
    } else {
      setEditingService(null);
      fetchAdminData();
    }
  };
  return (
    <div className="min-h-full bg-background flex flex-col font-sans text-on-surface">
      {/* Admin Header */}
      <header className="fixed top-0 w-full z-50 flex items-center justify-between px-6 h-16 bg-[#0F0C1D]/80 backdrop-blur-md border-b border-white/10 shadow-none">
        <div className="flex items-center gap-4">
          <button 
            className="text-[#7367F0] hover:bg-white/5 transition-colors p-2 rounded-full active:scale-95 duration-200 md:hidden"
            onClick={() => onNavigate('home')}
          >
            <span className="material-symbols-outlined">arrow_back</span>
          </button>
          <h1 className="text-xl font-bold tracking-widest text-white uppercase font-display">Suíte Executiva</h1>
        </div>
        <div className="flex items-center gap-4">
          <button className="w-10 h-10 rounded-full overflow-hidden border border-outline-variant hover:bg-white/5 transition-colors active:scale-95 duration-200">
            <img className="w-full h-full object-cover" src="https://lh3.googleusercontent.com/aida-public/AB6AXuDY22WBg94rJvRR3hG5J2yQqui_uF3LUVOdiquYkBejD4VdRIuuiz05wvFBNMU2v-2V8pKkgMeG7IhBAWPo7T18DmqJSaHF5Czue9akXZzDjKn9C47UV1f0cewQ8Fsee5UKaE3WTYp0FAt2uWI9_yF_a7dTS9kRnWfMBZPs3oVihw3teL4qEoN6SwlTAxDRoSlQJ1abaErNL2Rz-c_HhNincWHlVYWXvXLVcrbxCRF00-1xutuKZlXgDg9b9ikqiaF3NuyKTnGwxV0" />
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="pt-20 pb-24 flex flex-col px-4 max-w-[1600px] mx-auto gap-8 w-full">
        {/* Header Section */}
        <div className="flex flex-col gap-4 mt-6">
          <div className="flex justify-between items-end">
            <div>
              <h2 className="font-display text-3xl font-bold text-white mb-2 leading-tight">
                {view === 'dashboard' ? 'Painel de Controle' : 'Gerenciar Serviços'}
              </h2>
              <p className="text-base text-on-surface-variant">
                {new Date().toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' })}
              </p>
            </div>
            <div className="flex gap-2">
               <button 
                onClick={() => setView('dashboard')}
                className={cn("px-4 py-2 rounded-lg text-sm font-medium transition-all", view === 'dashboard' ? "bg-primary text-on-primary" : "bg-surface-container text-on-surface-variant")}
               >
                 Dashboard
               </button>
               <button 
                onClick={() => setView('services')}
                className={cn("px-4 py-2 rounded-lg text-sm font-medium transition-all", view === 'services' ? "bg-primary text-on-primary" : "bg-surface-container text-on-surface-variant")}
               >
                 Serviços
               </button>
            </div>
          </div>
        </div>

        {view === 'dashboard' ? (
          <>
            {/* Widgets */}
            <section className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {/* Widget 1 */}
              <div className="glass-panel rounded-xl p-6 flex flex-col justify-between relative overflow-hidden group">
                <div className="absolute -right-6 -top-6 w-24 h-24 bg-primary/10 rounded-full blur-xl group-hover:bg-primary/20 transition-all duration-500"></div>
                <div className="flex justify-between items-start mb-4">
                  <div className="w-12 h-12 rounded-full bg-surface-container flex items-center justify-center border border-outline-variant">
                    <span className="material-symbols-outlined text-primary">content_cut</span>
                  </div>
                </div>
                <div>
                  <p className="text-sm font-medium text-on-surface-variant mb-1">Cortes Hoje</p>
                  <p className="font-display text-[32px] font-bold text-white leading-none">{stats.total}</p>
                </div>
              </div>

              {/* Widget 2 */}
              <div className="glass-panel rounded-xl p-6 flex flex-col justify-between relative overflow-hidden group">
                <div className="absolute -right-6 -top-6 w-24 h-24 bg-secondary-container/10 rounded-full blur-xl group-hover:bg-secondary-container/20 transition-all duration-500"></div>
                <div className="flex justify-between items-start mb-4">
                  <div className="w-12 h-12 rounded-full bg-surface-container flex items-center justify-center border border-outline-variant">
                    <span className="material-symbols-outlined text-secondary-fixed-dim">payments</span>
                  </div>
                </div>
                <div>
                  <p className="text-sm font-medium text-on-surface-variant mb-1">Faturamento Hoje</p>
                  <p className="font-display text-[32px] font-bold text-white leading-none">R$ {stats.revenue}</p>
                </div>
              </div>

              {/* Widget 3 */}
              <div className="glass-panel rounded-xl p-6 flex flex-col justify-between relative overflow-hidden border-l-4 border-l-error">
                <div className="flex justify-between items-start mb-4">
                  <div className="w-12 h-12 rounded-full bg-error-container/30 flex items-center justify-center border border-error/30">
                    <span className="material-symbols-outlined text-error">notifications_active</span>
                  </div>
                </div>
                <div>
                  <p className="text-sm font-medium text-on-surface-variant mb-1">Pendentes</p>
                  <div className="flex items-end gap-3">
                    <p className="font-display text-[32px] font-bold text-white leading-none">{stats.pending}</p>
                  </div>
                </div>
              </div>
            </section>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              {/* Main Queue */}
              <section className="flex flex-col gap-4">
                <h3 className="font-display text-2xl font-bold text-white flex items-center gap-2 mb-2">
                  <span className="material-symbols-outlined text-primary">schedule</span>
                  Fila de Clientes
                </h3>

                {isLoading ? (
                  <div className="flex justify-center py-10">
                    <span className="material-symbols-outlined animate-spin text-primary">refresh</span>
                  </div>
                ) : appointments.filter(a => a.status === 'confirmed').length === 0 ? (
                  <div className="glass-panel rounded-xl p-10 text-center">
                    <p className="text-on-surface-variant">Nenhum cliente confirmado na fila.</p>
                  </div>
                ) : (
                  appointments.filter(a => a.status === 'confirmed').map((app, index) => (
                    <div key={app.id} className={cn("glass-panel rounded-xl p-5 border-l-4 flex flex-col items-start gap-4 relative overflow-hidden", index === 0 ? "border-l-primary neon-glow" : "border-l-transparent")}>
                      <div className="flex items-center gap-4 w-full">
                        <div className="w-14 h-14 rounded-full bg-surface-container border-2 border-outline-variant flex items-center justify-center">
                          <span className="material-symbols-outlined text-on-surface-variant">person</span>
                        </div>
                        <div className="flex-1">
                          <div className="flex items-center gap-2">
                            <h4 className="font-display text-lg font-bold text-white">{app.profiles?.full_name}</h4>
                            {index === 0 && <span className="bg-primary/20 text-primary px-2 py-0.5 rounded text-[10px] font-bold uppercase">Em Atendimento</span>}
                          </div>
                          <p className="text-sm text-on-surface-variant">{app.services?.name} • {new Date(app.appointment_date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</p>
                        </div>
                        <button 
                          onClick={() => updateAppointmentStatus(app.id, 'completed')}
                          className="bg-tertiary/20 text-tertiary p-2 rounded-lg border border-tertiary/30"
                        >
                          <span className="material-symbols-outlined">check_circle</span>
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </section>

              {/* New Requests */}
              <section className="flex flex-col gap-4">
                <h3 className="font-display text-2xl font-bold text-white flex items-center gap-2 mb-2">
                  <span className="material-symbols-outlined text-error">bookmark_add</span>
                  Novas Solicitações
                </h3>

                {appointments.filter(a => a.status === 'pending').length === 0 ? (
                  <div className="glass-panel rounded-xl p-10 text-center opacity-50">
                    <p className="text-on-surface-variant">Sem novas solicitações.</p>
                  </div>
                ) : (
                  appointments.filter(a => a.status === 'pending').map(app => (
                    <div key={app.id} className="glass-panel rounded-xl p-5 border border-error/20 bg-error-container/5">
                      <div className="flex justify-between items-start mb-4">
                        <div>
                          <p className="font-bold text-white">{app.profiles?.full_name}</p>
                          <p className="text-xs text-on-surface-variant uppercase">{new Date(app.appointment_date).toLocaleDateString()} • {new Date(app.appointment_date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</p>
                        </div>
                        <span className="bg-surface text-on-surface-variant px-2 py-1 rounded text-[10px] uppercase font-bold border border-outline-variant">Pendente</span>
                      </div>
                      <p className="text-base text-gray-300 mb-4">{app.services?.name}</p>
                      <div className="flex gap-2">
                        <button 
                          onClick={() => updateAppointmentStatus(app.id, 'confirmed')}
                          className="flex-1 bg-tertiary text-on-tertiary text-xs font-bold py-2 rounded-lg uppercase tracking-wider hover:opacity-90"
                        >
                          Aceitar
                        </button>
                        <button 
                          onClick={() => updateAppointmentStatus(app.id, 'cancelled')}
                          className="flex-1 bg-error/20 text-error border border-error/30 text-xs font-bold py-2 rounded-lg uppercase tracking-wider hover:bg-error/30"
                        >
                          Recusar
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </section>
            </div>
          </>
        ) : (
          <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {services.map(service => (
              <div key={service.id} className="glass-panel rounded-xl p-6 flex flex-col gap-4 border border-white/5 relative group">
                <div className="flex justify-between items-start">
                  <div className="w-12 h-12 rounded-lg bg-primary-container/20 flex items-center justify-center">
                    <span className="material-symbols-outlined text-primary">edit_note</span>
                  </div>
                  <button 
                    onClick={() => setEditingService(service)}
                    className="p-2 rounded-lg hover:bg-white/5 text-primary transition-colors"
                  >
                    <span className="material-symbols-outlined">edit</span>
                  </button>
                </div>
                <div>
                  <h4 className="font-display text-xl font-bold text-white">{service.name}</h4>
                  <p className="text-sm text-on-surface-variant line-clamp-2 mt-1">{service.description}</p>
                </div>
                <div className="flex justify-between items-center mt-2">
                  <span className="text-2xl font-bold text-secondary-container">R$ {service.price}</span>
                  <span className="text-xs font-semibold text-on-surface-variant uppercase">{service.duration_minutes} min</span>
                </div>
              </div>
            ))}
          </section>
        )}
      </main>

      {/* Edit Service Modal */}
      {editingService && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-300">
          <div className="bg-surface-container border border-white/10 rounded-[32px] w-full max-w-lg overflow-hidden shadow-2xl animate-in zoom-in-95 duration-300">
            <div className="p-8">
              <h3 className="font-display text-2xl font-bold text-white mb-6">Editar Serviço</h3>
              <div className="flex flex-col gap-5">
                <div>
                  <label className="block text-xs font-bold text-on-surface-variant uppercase mb-2 ml-1">Nome do Serviço</label>
                  <input 
                    type="text" 
                    value={editingService.name} 
                    onChange={e => setEditingService({...editingService, name: e.target.value})}
                    className="w-full bg-background border border-outline-variant rounded-xl px-4 py-3 text-white focus:outline-none focus:border-primary transition-colors"
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-on-surface-variant uppercase mb-2 ml-1">Preço (R$)</label>
                    <input 
                      type="number" 
                      value={editingService.price} 
                      onChange={e => setEditingService({...editingService, price: Number(e.target.value)})}
                      className="w-full bg-background border border-outline-variant rounded-xl px-4 py-3 text-white focus:outline-none focus:border-primary transition-colors"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-on-surface-variant uppercase mb-2 ml-1">Duração (Min)</label>
                    <input 
                      type="number" 
                      value={editingService.duration_minutes} 
                      onChange={e => setEditingService({...editingService, duration_minutes: Number(e.target.value)})}
                      className="w-full bg-background border border-outline-variant rounded-xl px-4 py-3 text-white focus:outline-none focus:border-primary transition-colors"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-bold text-on-surface-variant uppercase mb-2 ml-1">Descrição</label>
                  <textarea 
                    rows={3}
                    value={editingService.description} 
                    onChange={e => setEditingService({...editingService, description: e.target.value})}
                    className="w-full bg-background border border-outline-variant rounded-xl px-4 py-3 text-white focus:outline-none focus:border-primary transition-colors resize-none"
                  />
                </div>
              </div>
              <div className="flex gap-3 mt-8">
                <button 
                  onClick={() => setEditingService(null)}
                  className="flex-1 bg-surface-container-high text-white font-bold py-4 rounded-xl uppercase text-sm border border-white/5"
                >
                  Cancelar
                </button>
                <button 
                  onClick={() => saveService(editingService)}
                  className="flex-1 bg-primary text-on-primary font-bold py-4 rounded-xl uppercase text-sm shadow-[0_0_20px_rgba(115,103,240,0.3)]"
                >
                  Salvar
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
      </main>
    </div>
  );
}
