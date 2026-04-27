import { useState, useEffect } from 'react';
import { Tab } from './MainApp';
import { supabase } from '../lib/supabase';

interface AppointmentWithService {
  id: string;
  appointment_date: string;
  status: string;
  services: {
    name: string;
    duration_minutes: number;
  };
  profiles: {
    full_name: string;
    avatar_url: string;
  };
}

export default function QueueScreen({ onNavigate }: { onNavigate: (tab: Tab) => void }) {
  const [appointments, setAppointments] = useState<AppointmentWithService[]>([]);
  const [currentUserId, setCurrentUserId] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function fetchData() {
      const { data: { user } } = await supabase.auth.getUser();
      setCurrentUserId(user?.id || null);

      const { data, error } = await supabase
        .from('appointments')
        .select(`
          id,
          appointment_date,
          status,
          services (name, duration_minutes),
          profiles (full_name, avatar_url)
        `)
        .in('status', ['pending', 'confirmed'])
        .order('appointment_date');

      if (error) {
        console.error('Error fetching queue:', error);
      } else {
        setAppointments(data as any || []);
      }
      setIsLoading(false);
    }

    fetchData();
  }, []);

  const myPosition = appointments.findIndex(a => a.id && currentUserId && (a as any).client_id === currentUserId) + 1;
  const waitTime = appointments
    .slice(0, myPosition > 0 ? myPosition - 1 : appointments.length)
    .reduce((acc, a) => acc + (a.services?.duration_minutes || 30), 0);
  return (
    <div className="relative px-5 max-w-2xl mx-auto w-full mt-8 animate-in fade-in duration-500 pb-10">
      
      {/* Decorative Tech Background */}
      <div className="fixed inset-0 tech-grid pointer-events-none z-0"></div>
      <div className="fixed top-0 left-1/2 -translate-x-1/2 w-[800px] h-[400px] bg-primary/10 blur-[100px] rounded-full pointer-events-none z-0"></div>

          {/* Wait Time Hero Metric */}
      <section className="bg-[#1E1B33]/80 backdrop-blur-xl border-t border-l border-white/10 rounded-2xl p-6 mb-8 relative overflow-hidden shadow-lg z-10">
         <div className="absolute -right-10 -top-10 w-40 h-40 bg-primary/20 blur-[50px] rounded-full pointer-events-none"></div>
         
         <div className="flex justify-between items-start mb-4">
           <h1 className="text-xs font-semibold text-on-surface-variant uppercase tracking-widest flex items-center gap-2">
             <span className="w-2 h-2 rounded-full bg-tertiary animate-pulse shadow-[0_0_8px_rgba(42,229,0,0.8)]"></span>
             Status da Fila ao Vivo
           </h1>
           <span className="text-xs font-semibold bg-surface-variant text-on-surface px-2 py-1 rounded-md">
             {isLoading ? '...' : `Total: ${appointments.length}`}
           </span>
         </div>
         
         <div className="flex items-baseline gap-2 mt-4">
           <span className="font-display text-[56px] font-bold text-white tracking-tight leading-none">
             {isLoading ? '--' : waitTime}
           </span>
           <span className="text-lg text-primary font-medium">minutos</span>
         </div>
         <p className="text-base text-on-surface-variant mt-1">Tempo de espera estimado</p>
         
         {/* Faux Graph */}
         <div className="mt-8 relative h-16 w-full flex items-end justify-between gap-1 opacity-70">
            {[40, 55, 70, 60, 85, 100].map((h, i) => (
              <div key={i} className="w-full bg-primary/20 rounded-t-sm" style={{ height: `${h}%` }}></div>
            ))}
            <div className="absolute inset-0 bg-gradient-to-t from-[#1E1B33]/90 to-transparent pointer-events-none"></div>
         </div>
         
         <div className="flex justify-between items-center mt-2 border-t border-outline-variant/30 pt-3">
           <div className="flex flex-col">
             <span className="text-xs font-semibold text-on-surface-variant uppercase">Sua Posição</span>
             <span className="font-display text-2xl font-bold text-white">
                {isLoading ? '--' : myPosition > 0 ? `#${myPosition}` : 'N/A'}
             </span>
           </div>
           <div className="h-8 w-[1px] bg-outline-variant/50"></div>
           <div className="flex flex-col text-right">
             <span className="text-xs font-semibold text-on-surface-variant uppercase">Serviços</span>
             <span className="text-base font-medium text-on-surface">{appointments.length} ativos</span>
           </div>
         </div>
      </section>

      {/* Timeline */}
      <section className="z-10 relative">
        <h2 className="text-sm font-medium text-on-surface-variant mb-4 px-2 tracking-wide uppercase">Ordem da Fila</h2>
        
        {isLoading ? (
          <div className="flex justify-center py-10">
            <span className="material-symbols-outlined animate-spin text-primary text-4xl">refresh</span>
          </div>
        ) : appointments.length === 0 ? (
          <div className="bg-surface-container/40 rounded-xl p-8 text-center border border-white/5">
            <p className="text-on-surface-variant">A fila está vazia no momento.</p>
          </div>
        ) : (
          <div className="relative ml-4 pl-6 border-l border-outline-variant/30 flex flex-col gap-6 pb-6">
            {appointments.map((appointment, idx) => {
              const isMe = (appointment as any).client_id === currentUserId;
              return (
                <div key={appointment.id} className="relative">
                  <div className={cn(
                    "absolute -left-[31px] top-4 w-4 h-4 rounded-full border-[3px] border-background z-10",
                    isMe ? "bg-secondary-fixed shadow-[0_0_10px_rgba(255,225,109,0.5)]" : "bg-primary shadow-[0_0_10px_rgba(197,192,255,0.6)]"
                  )}></div>
                  <div className={cn(
                    "backdrop-blur-md border rounded-xl p-3 flex items-center gap-4 transition-all",
                    isMe ? "bg-surface-container border-secondary-fixed/30" : "bg-[#1E1B33]/60 border-white/5"
                  )}>
                    {isMe && <div className="absolute left-0 top-0 bottom-0 w-1 bg-secondary-fixed"></div>}
                    <div className="w-12 h-12 rounded-full overflow-hidden bg-surface-variant flex-shrink-0">
                      <img 
                        alt={appointment.profiles?.full_name} 
                        className="w-full h-full object-cover" 
                        src={appointment.profiles?.avatar_url || `https://ui-avatars.com/api/?name=${encodeURIComponent(appointment.profiles?.full_name || 'U')}&background=random`} 
                      />
                    </div>
                    <div className="flex-1">
                      <h3 className={cn("text-lg font-semibold", isMe ? "text-secondary-fixed" : "text-on-surface")}>
                        {isMe ? 'Você' : appointment.profiles?.full_name || 'Cliente'}
                      </h3>
                      <div className="flex items-center gap-2 text-on-surface-variant text-sm mt-0.5">
                        <span className="material-symbols-outlined text-[14px]">content_cut</span>
                        <span>{appointment.services?.name}</span>
                        <span className="w-1 h-1 rounded-full bg-outline-variant"></span>
                        <span>{new Date(appointment.appointment_date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                      </div>
                    </div>
                    <div className={cn(
                      "px-2 py-1 rounded text-[10px] font-bold uppercase tracking-wider",
                      isMe ? "bg-secondary-fixed/10 text-secondary-fixed" : "bg-primary/10 text-primary"
                    )}>
                      #{idx + 1}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

    </div>
  );
}
