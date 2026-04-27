import { useState, useEffect } from 'react';
import { Tab } from './MainApp';
import { supabase } from '../lib/supabase';

interface Props {
  onNavigate: (tab: Tab) => void;
}

export default function HomeScreen({ onNavigate }: Props) {
  const [userName, setUserName] = useState('Cliente');
  const [nextAppointment, setNextAppointment] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function fetchData() {
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        // Fetch profile
        const { data: profile } = await supabase
          .from('profiles')
          .select('full_name')
          .eq('id', user.id)
          .single();
        
        if (profile?.full_name) {
          setUserName(profile.full_name.split(' ')[0]);
        }

        // Fetch next appointment
        const { data: appointment } = await supabase
          .from('appointments')
          .select(`
            appointment_date,
            services (name)
          `)
          .eq('client_id', user.id)
          .gte('appointment_date', new Date().toISOString())
          .order('appointment_date')
          .limit(1)
          .single();
        
        setNextAppointment(appointment);
      }
      setIsLoading(false);
    }

    fetchData();
  }, []);
  return (
    <div className="relative min-h-screen px-5 max-w-lg mx-auto flex flex-col gap-10 pt-8 pb-32 animate-in fade-in duration-500">
      
      {/* Dynamic Background */}
      <div className="fixed inset-0 w-full h-full z-[-1] pointer-events-none">
        <img 
          className="w-full h-full object-cover opacity-50 mix-blend-overlay grayscale" 
          alt="Vintage barbershop background" 
          src="https://images.unsplash.com/photo-1541533848490-bd819e64e1da?q=80&w=2669&auto=format&fit=crop"
        />
        <div className="absolute inset-0 bg-background/80" />
      </div>

      {/* Greeting */}
      <section>
        <h2 
          className="font-display text-5xl font-black uppercase tracking-wide leading-tight mb-2"
          style={{ WebkitTextStroke: '1.5px rgba(255,255,255,0.85)', color: 'transparent' }}
        >
          {new Date().getHours() < 12 ? 'Bom dia' : new Date().getHours() < 18 ? 'Boa tarde' : 'Boa noite'},<br />
          <span style={{ WebkitTextStroke: '1.5px rgba(115,103,240,0.9)' }}>{userName}</span>
        </h2>
        <p className="font-sans text-base text-on-surface-variant/80 font-medium">Seu visual marcante espera por você.</p>
      </section>

      {/* Next Appointment Glass Card */}
      <section className="relative group cursor-pointer" onClick={() => onNavigate(nextAppointment ? 'queue' : 'catalog')}>
        <div className="absolute -inset-1 bg-gradient-to-r from-primary-container/30 to-inverse-primary/30 rounded-[32px] blur-xl opacity-70 group-hover:opacity-100 transition duration-500"></div>
        <div className="relative bg-surface-container/80 backdrop-blur-xl border border-white/10 border-t-white/20 border-l-white/20 rounded-[24px] p-6 shadow-2xl overflow-hidden">
          {isLoading ? (
            <div className="flex justify-center py-10">
              <span className="material-symbols-outlined animate-spin text-primary">refresh</span>
            </div>
          ) : !nextAppointment ? (
            <div className="text-center py-4">
              <h3 className="font-display text-xl font-semibold text-on-surface mb-2">Nenhum agendamento</h3>
              <p className="text-sm text-on-surface-variant mb-6">Que tal reservar seu horário agora?</p>
              <button 
                onClick={() => onNavigate('catalog')}
                className="bg-primary text-on-primary px-6 py-2 rounded-lg font-bold text-xs uppercase"
              >
                Reservar
              </button>
            </div>
          ) : (
            <>
              <div className="flex justify-between items-start mb-6">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <div className="w-2 h-2 rounded-full bg-tertiary shadow-[0_0_8px_rgba(42,229,0,0.8)]"></div>
                    <p className="text-xs font-semibold text-tertiary uppercase tracking-widest">PRÓXIMO</p>
                  </div>
                  <h3 className="font-display text-2xl font-semibold text-on-surface">
                    {new Date(nextAppointment.appointment_date).toLocaleDateString([], { weekday: 'short', day: 'numeric', month: 'short' })}, {new Date(nextAppointment.appointment_date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </h3>
                </div>
                <div className="bg-surface-bright/50 p-3 rounded-full border border-white/5">
                  <span className="material-symbols-outlined text-primary">calendar_clock</span>
                </div>
              </div>
              
              <div className="h-px w-full bg-gradient-to-r from-transparent via-outline-variant/50 to-transparent my-4"></div>
              
              <div className="flex items-center gap-4 mt-4">
                <div className="w-12 h-12 rounded-full border-2 border-surface-bright bg-primary-container/20 flex items-center justify-center">
                   <span className="material-symbols-outlined text-primary">content_cut</span>
                </div>
                <div className="flex-1">
                  <p className="text-sm font-semibold text-on-surface">{nextAppointment.services?.name}</p>
                  <p className="text-sm text-on-surface-variant">Seu horário está confirmado</p>
                </div>
              </div>
              
              <button 
                onClick={() => onNavigate('queue')}
                className="w-full mt-6 bg-gradient-to-r from-[#5648d1] to-[#7367F0] text-white font-medium text-sm py-3 rounded-lg hover:opacity-90 transition-opacity shadow-[0_0_20px_rgba(115,103,240,0.3)]"
              >
                Ver na Fila
              </button>
            </>
          )}
        </div>
      </section>

      {/* Quick Actions Bento */}
      <section className="grid grid-cols-2 gap-3 mt-[-10px]">
        <button 
          onClick={() => onNavigate('queue')}
          className="bg-surface-container-high border border-white/5 p-4 rounded-xl flex items-center gap-3 hover:bg-surface-bright transition-colors text-left"
        >
          <div className="bg-secondary-container/20 p-2 rounded-lg text-secondary-container">
            <span className="material-symbols-outlined text-[20px]">storefront</span>
          </div>
          <div>
            <p className="text-sm font-medium text-on-surface">Entrar na Fila</p>
            <p className="text-[11px] text-on-surface-variant">Espera est. 15m</p>
          </div>
        </button>
        <button 
          onClick={() => onNavigate('catalog')}
          className="bg-surface-container-high border border-white/5 p-4 rounded-xl flex items-center gap-3 hover:bg-surface-bright transition-colors text-left"
        >
          <div className="bg-primary-container/20 p-2 rounded-lg text-primary-container">
            <span className="material-symbols-outlined text-[20px]">auto_awesome</span>
          </div>
          <div>
            <p className="text-sm font-medium text-on-surface">Guia de Estilo</p>
            <p className="text-[11px] text-on-surface-variant">Encontre inspiração</p>
          </div>
        </button>
      </section>

      {/* Barber of the Day */}
      <section className="flex flex-col gap-3">
        <div className="flex justify-between items-end mb-1">
          <h3 className="font-display text-2xl font-semibold text-on-surface">Mestre do Ofício</h3>
          <button className="text-sm font-medium text-primary hover:underline">Ver Todos</button>
        </div>
        
        <div className="relative h-72 rounded-2xl overflow-hidden group cursor-pointer border border-white/10 shadow-lg">
          <img 
            alt="Barber of the Day" 
            className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" 
            src="https://lh3.googleusercontent.com/aida-public/AB6AXuA1DJan09N5W5xWRTFYnL4-coheR_lOGl9T24_9hKNktJxtu-clnJAGOVsD37UCn-Iw7bahf0mML7qw7mMKdEarT4Ztk3mBXCiIhI3bMuee0wqmGmya8ZXpEUxcn27A6DBiJPWa70spDpSEILnGFfoFLsL0tGP1yVwcIXGdnk12XkxWzKanWRC8uahB5J95IGIlNzQ2QIHqsSMuLBpKmhS1Lx-s2iuv7QIUkKxtVP8uBkAqKdzQHjUevju0_-zhwFb2WYQhLVyRlTw" 
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0b0e11] via-[#0b0e11]/60 to-transparent"></div>
          
          <div className="absolute top-3 right-3 bg-surface/50 backdrop-blur-md px-3 py-1 rounded-full border border-white/10 flex items-center gap-1">
            <span className="material-symbols-outlined text-secondary-container text-[14px]" style={{fontVariationSettings: "'FILL' 1"}}>star</span>
            <span className="text-xs font-semibold text-on-surface">4.9</span>
          </div>
          
          <div className="absolute bottom-0 left-0 w-full p-6">
            <span className="px-3 py-1 bg-primary/20 text-primary border border-primary/30 text-[10px] font-bold uppercase rounded-full tracking-wider mb-3 inline-block backdrop-blur-sm">
              Estilista em Destaque
            </span>
            <div className="flex justify-between items-end">
              <div>
                <h4 className="font-display text-2xl font-bold text-on-surface leading-tight">Dante Silva</h4>
                <p className="text-sm text-on-surface-variant mt-1">Especialista em Degradê de Precisão</p>
              </div>
              <div className="bg-white/10 backdrop-blur-md border border-white/20 w-10 h-10 flex items-center justify-center rounded-full text-white group-hover:bg-primary group-hover:border-primary transition-colors">
                <span className="material-symbols-outlined text-[20px]">arrow_forward</span>
              </div>
            </div>
          </div>
        </div>
      </section>

    </div>
  );
}
