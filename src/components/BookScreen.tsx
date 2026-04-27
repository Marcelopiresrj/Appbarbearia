import { useState } from 'react';
import { Tab, Service } from './MainApp';
import { cn } from '../lib/utils';
import { supabase } from '../lib/supabase';

interface Props {
  onNavigate: (tab: Tab) => void;
  selectedService: Service | null;
}

export default function BookScreen({ onNavigate, selectedService }: Props) {
  const [selectedDate, setSelectedDate] = useState('12'); // Use the date number
  const [selectedTime, setSelectedTime] = useState('10:30 AM');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Placeholder images for services
  const SERVICE_IMAGES: Record<string, string> = {
    'Corte Social': "https://lh3.googleusercontent.com/aida-public/AB6AXuAI8tTSXMYZ8lHBg6-fzmdLv1kjPYwjiqyLqc2LnUTaxQlB3s5U71ArDOqcwDyAmfEqdQTHUJTeomcHfsWk1J-_qIk57hAeStVpshICMibyNgjb-3JaNnkTZKJPCle-W8WJcyaFvPOVoIqOpybPyjLJztuGG_m_fNAPHfnuOH8Siv_LdzQXnwm4FiEIOJX-cEOvHMs0d48ecC3nGufA0Snir2JX2g5P7dAWybgkVL_El0BeZLNs75NPRVKKQX3QUDsvGpqhoXASBOc",
    'Barba Nobre': "https://lh3.googleusercontent.com/aida-public/AB6AXuAoLc1uGrQK6ZSwGWxSbJ-URE7Vx5hkWCruY6cX5ukdsCE_XiLQrB7U2t-tJ6c6xnAef14_AIW4Q0aWeuYSKEfVhq4TPD86HOUrMTKQKX3tHzH39SOAt6FUYCMtycLEr6m8ZWRghYX733H4KbQS6URwVIvYaq9hS_j8xkKoME5c-SzkmLbDgn-3Jh3vpA59KbCcqhulxfOahTvJrIgeM5VzHEmNef1YeblyiR1fImgchK_Xu7DD45fNOlru_LUUpwaAOrdgifIvsy0",
    'Combo Nobre': "https://lh3.googleusercontent.com/aida-public/AB6AXuB4ll702O2ZjohxegSCc5oq2gt20gylE7_hzRhMrxiIOtZBnhS0uBmHSxkkPN68-gIFoJe-LbG1BgQAb1c1r0pl0k_-Y8aVGYriyuMyMUQNnqD178dU5OxmCViA3VkBw4YQ_WLYB11BvjwXZb4FjDErz0dkEYiEsxX6bbx566rLyF1c5_t3l4O2OPN3a5p8qzGqwnqEbbe4mfqtpbu_3Lo-7V5LoDCFFU3Rwdbjv8gRieU7y1TxZ7Ue792iKtRuDQwQpgaSiTv3zHw",
    'Sobrancelha': "https://images.unsplash.com/photo-1620331713240-ed6041a57659?q=80&w=2670&auto=format&fit=crop",
    'default': "https://lh3.googleusercontent.com/aida-public/AB6AXuBSyaLMt76N0xnA0bA7jB03Yb76wo3e_e120gt65hTddmHlqHPhgYNS2lYpbOL7WFzpfSbvXBWRaS04RjsVhLhvd9y5jmb9LNyjbMMuoLAjRMpoz1O-0OvIuxZy40IAIKxHQx9YoJLcylMx2BY6JDeRhNWTDS4Z1xWxantPe1RlrVvsMHRKNI_Kpk9U_CuTIPR8NnOUxgH-Xq6nvQSePsmk-nPqqDl6SUIp_tuuSkmSlljWk1kfhIJac8ILAEuSp-Ru535n9QhHh5I"
  };

  const handleBook = async () => {
    if (!selectedService) return;
    
    setIsSubmitting(true);
    
    try {
      const { data: { user }, error: userError } = await supabase.auth.getUser();
      
      if (userError || !user) {
        throw new Error('Você precisa estar logado para agendar.');
      }

      // Construct a valid ISO date for Supabase timestamptz
      // Assuming today's month/year for simplicity in this demo
      const today = new Date();
      const appointmentDate = new Date(today.getFullYear(), today.getMonth(), parseInt(selectedDate));
      
      // Parse time (e.g., "10:30 AM")
      const [time, period] = selectedTime.split(' ');
      let [hours, minutes] = time.split(':').map(Number);
      if (period === 'PM' && hours < 12) hours += 12;
      if (period === 'AM' && hours === 12) hours = 0;
      
      appointmentDate.setHours(hours, minutes, 0, 0);

      const { error } = await supabase
        .from('appointments')
        .insert([
          {
            client_id: user.id,
            service_id: selectedService.id,
            appointment_date: appointmentDate.toISOString(),
            status: 'pending'
          }
        ]);

      if (error) throw error;

      alert('Reserva realizada com sucesso!');
      onNavigate('queue');
    } catch (err: any) {
      alert('Erro ao realizar reserva: ' + err.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const dates = [
    { day: 'Dom', date: '10', disabled: true },
    { day: 'Seg', date: '11', disabled: false },
    { day: 'Ter', date: '12', disabled: false },
    { day: 'Qua', date: '13', disabled: false },
    { day: 'Qui', date: '14', disabled: false },
    { day: 'Sex', date: '15', disabled: false },
  ];

  const timesMorning = ['09:00 AM', '09:30 AM', '10:00 AM', '10:30 AM', '11:00 AM', '11:30 AM'];
  const timesAfternoon = ['12:30 PM', '01:00 PM', '02:00 PM'];

  return (
    <div className="px-5 max-w-md mx-auto w-full mt-8 animate-in fade-in duration-500 pb-28">
      
      {/* Booking Context */}
      {!selectedService ? (
        <div className="bg-surface-container-high/60 backdrop-blur-xl rounded-xl p-8 text-center border border-white/10">
          <p className="text-on-surface-variant mb-4">Selecione um serviço primeiro.</p>
          <button onClick={() => onNavigate('catalog')} className="bg-primary text-on-primary px-6 py-2 rounded-lg font-bold uppercase tracking-wider text-xs">
            Ver Catálogo
          </button>
        </div>
      ) : (
        <div className="bg-surface-container/60 backdrop-blur-xl border border-outline-variant/30 border-t-white/10 border-l-white/10 rounded-xl p-6 mb-8 shadow-lg relative overflow-hidden">
          <div className="absolute -top-10 -right-10 w-32 h-32 bg-primary/10 rounded-full blur-3xl pointer-events-none"></div>
          <div className="flex items-center gap-6 relative z-10">
            <img 
              alt={selectedService.name} 
              className="w-16 h-16 rounded-lg object-cover shadow-md border border-outline-variant/20" 
              src={SERVICE_IMAGES[selectedService.name] || SERVICE_IMAGES.default} 
            />
            <div className="flex-1">
              <h2 className="font-display text-2xl font-bold text-on-surface">{selectedService.name}</h2>
              <p className="text-base text-on-surface-variant flex items-center gap-1 mt-1 line-clamp-1">
                <span className="material-symbols-outlined text-[16px]">info</span>
                {selectedService.description}
              </p>
            </div>
            <div className="text-right">
              <span className="font-display text-2xl font-bold text-secondary-container drop-shadow-[0_0_12px_rgba(255,219,60,0.2)]">R$ {selectedService.price}</span>
              <p className="text-xs font-semibold text-on-surface-variant mt-1 uppercase tracking-wider">{selectedService.duration_minutes} MIN</p>
            </div>
          </div>
        </div>
      )}

      {/* Date Selection */}
      <section className="mb-8">
        <h3 className="font-display text-xl font-bold text-on-surface mb-4">Selecionar Data</h3>
        <div className="flex overflow-x-auto no-scrollbar gap-3 pb-3 -mx-5 px-5">
           {dates.map((d) => (
             <button 
               key={d.date}
               disabled={d.disabled}
               onClick={() => setSelectedDate(d.date)}
               className={cn(
                 "flex flex-col items-center justify-center min-w-[72px] h-[96px] rounded-xl shrink-0 transition-all relative overflow-hidden group",
                 d.disabled ? "bg-surface-container-low border border-outline-variant/10 opacity-50 cursor-not-allowed" : 
                 selectedDate === d.date ? "bg-primary-container/20 border border-primary shadow-[0_0_15px_rgba(197,192,255,0.15)]" : "bg-surface-container border border-outline-variant/30 hover:bg-surface-variant"
               )}
             >
                {selectedDate === d.date && <div className="absolute inset-0 bg-primary/5"></div>}
                {!d.disabled && selectedDate !== d.date && <div className="absolute inset-0 bg-gradient-to-b from-white/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity"></div>}
                
                <span className={cn("text-xs font-bold uppercase relative z-10 transition-colors tracking-widest", selectedDate === d.date ? "text-primary" : d.disabled ? "text-on-surface-variant" : "text-on-surface-variant group-hover:text-on-surface")}>
                  {d.day}
                </span>
                <span className={cn("font-display text-[28px] font-bold mt-1 relative z-10", selectedDate === d.date ? "text-primary" : "text-on-surface")}>
                  {d.date}
                </span>
             </button>
           ))}
        </div>
      </section>

      {/* Time Selection */}
      <section className="mb-8">
         <div className="flex items-center justify-between mb-4">
            <h3 className="font-display text-xl font-bold text-on-surface">Horários Disponíveis</h3>
            <span className="text-xs font-semibold text-on-surface-variant bg-surface-container px-3 py-1.5 rounded-full tracking-wider uppercase">Manhã</span>
         </div>
         <div className="grid grid-cols-3 gap-3">
            {timesMorning.map((t, i) => {
              const disabled = i === 0;
              const selected = selectedTime === t;
              return (
                <button 
                  key={t}
                  disabled={disabled}
                  onClick={() => setSelectedTime(t)}
                  className={cn(
                    "py-3 rounded-lg text-sm font-medium transition-colors",
                    disabled ? "bg-surface-container-low border border-outline-variant/10 text-outline opacity-50 cursor-not-allowed line-through" : 
                    selected ? "bg-primary border border-primary text-on-primary shadow-[0_0_15px_rgba(197,192,255,0.3)] font-bold" : "bg-surface-container border border-outline-variant/30 text-on-surface hover:bg-surface-variant"
                  )}
                >
                  {t}
                </button>
              )
            })}
         </div>

         <div className="flex items-center justify-end mb-4 mt-8">
            <span className="text-xs font-semibold text-on-surface-variant bg-surface-container px-3 py-1.5 rounded-full tracking-wider uppercase">Tarde</span>
         </div>
         <div className="grid grid-cols-3 gap-3">
             {timesAfternoon.map((t) => {
              const selected = selectedTime === t;
              return (
                <button 
                  key={t}
                  onClick={() => setSelectedTime(t)}
                  className={cn(
                    "py-3 rounded-lg text-sm font-medium transition-colors",
                    selected ? "bg-primary border border-primary text-on-primary shadow-[0_0_15px_rgba(197,192,255,0.3)] font-bold" : "bg-surface-container border border-outline-variant/30 text-on-surface hover:bg-surface-variant"
                  )}
                >
                  {t}
                </button>
              )
            })}
         </div>
      </section>

      {/* FAB */}
      <div className="fixed bottom-[90px] left-0 w-full px-5 z-40 max-w-md mx-auto left-1/2 -translate-x-1/2">
        <button 
          onClick={handleBook}
          disabled={!selectedService || isSubmitting}
          className="w-full bg-gradient-to-r from-primary to-primary-container text-on-primary-container font-display text-[18px] py-[16px] rounded-xl shadow-[0_4px_20px_rgba(197,192,255,0.25)] hover:shadow-[0_4px_25px_rgba(197,192,255,0.4)] active:scale-[0.98] transition-all flex items-center justify-center gap-2 font-bold disabled:opacity-50 disabled:grayscale disabled:scale-100"
        >
          {isSubmitting ? (
            <span className="material-symbols-outlined animate-spin">refresh</span>
          ) : (
            <>Confirmar Reserva <span className="material-symbols-outlined">arrow_forward</span></>
          )}
        </button>
      </div>

    </div>
  );
}
