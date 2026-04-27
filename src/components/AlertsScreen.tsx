import { Tab } from './MainApp';

interface Props {
  onNavigate: (tab: Tab) => void;
}

export default function AlertsScreen({ onNavigate }: Props) {
  return (
    <div className="px-5 max-w-2xl mx-auto w-full mt-8 animate-in fade-in duration-500 pb-10">
      
      <div className="flex justify-between items-end mb-8">
        <h1 className="font-display text-3xl font-bold text-on-background leading-tight">Alertas</h1>
        <button className="text-xs font-semibold text-primary hover:text-primary-fixed transition-colors">Marcar lidas</button>
      </div>

      <div className="space-y-4">
        <h2 className="text-xs font-semibold text-on-surface-variant uppercase tracking-widest mb-2">Hoje</h2>
        
        {/* Unread Notification: Appointment */}
        <div className="relative bg-surface-container/60 backdrop-blur-xl border border-white/5 border-t-white/10 border-l-white/10 rounded-xl p-4 flex gap-4 cursor-pointer hover:bg-surface-container-high transition-colors group">
          <div className="absolute right-4 top-4 w-2 h-2 rounded-full bg-primary drop-shadow-[0_0_6px_rgba(197,192,255,0.8)]"></div>
          <div className="w-12 h-12 rounded-full bg-primary-container/20 flex items-center justify-center shrink-0 border border-primary/20 group-hover:scale-105 transition-transform">
            <span className="material-symbols-outlined text-primary">calendar_month</span>
          </div>
          <div className="flex-1 pr-4">
            <h3 className="text-sm font-medium text-on-surface mb-1">Lembrete de Agendamento</h3>
            <p className="text-base text-on-surface-variant">Seu "Corte Executivo & Barba" é em 30 minutos com Marcus.</p>
            <span className="text-xs font-semibold text-outline mt-2 block tracking-wider">10 min atrás</span>
          </div>
        </div>

        {/* Unread Notification: Catalog */}
        <div className="relative bg-surface-container/60 backdrop-blur-xl border border-white/5 border-t-white/10 border-l-white/10 rounded-xl p-4 flex gap-4 cursor-pointer hover:bg-surface-container-high transition-colors group">
          <div className="absolute right-4 top-4 w-2 h-2 rounded-full bg-primary drop-shadow-[0_0_6px_rgba(197,192,255,0.8)]"></div>
          <div className="w-12 h-12 rounded-full bg-secondary-container/10 flex items-center justify-center shrink-0 border border-secondary/10 group-hover:scale-105 transition-transform">
            <span className="material-symbols-outlined text-secondary-fixed">style</span>
          </div>
          <div className="flex-1 pr-4">
            <h3 className="text-sm font-medium text-on-surface mb-1">Novo Estilo Adicionado</h3>
            <p className="text-base text-on-surface-variant">O 'Textured Fringe Fade' acaba de ser adicionado ao catálogo. Confira para sua próxima visita.</p>
            <span className="text-xs font-semibold text-outline mt-2 block tracking-wider">2 horas atrás</span>
          </div>
        </div>
      </div>

      <div className="space-y-4 mt-10">
        <h2 className="text-xs font-semibold text-on-surface-variant uppercase tracking-widest mb-2 mt-6">Início desta semana</h2>
        
        {/* Read Notification: Promo */}
        <div className="relative bg-surface-container-low/40 backdrop-blur-md border border-white/5 rounded-xl p-4 flex gap-4 cursor-pointer hover:bg-surface-container-high/60 transition-colors opacity-80">
          <div className="w-12 h-12 rounded-full bg-tertiary-container/10 flex items-center justify-center shrink-0 border border-tertiary/10">
            <span className="material-symbols-outlined text-tertiary-fixed-dim">local_offer</span>
          </div>
          <div className="flex-1">
            <h3 className="text-sm font-medium text-on-surface mb-1">Upgrade VIP de Fim de Semana</h3>
            <p className="text-base text-on-surface-variant">Ganhe um tratamento de toalha quente cortesia com qualquer serviço agendado para este fim de semana.</p>
            <span className="text-xs font-semibold text-outline mt-2 block tracking-wider">Terça-feira, 16:15</span>
          </div>
        </div>

        {/* Read Notification: Review */}
        <div className="relative bg-surface-container-low/40 backdrop-blur-md border border-white/5 rounded-xl p-4 flex gap-4 cursor-pointer hover:bg-surface-container-high/60 transition-colors opacity-80">
          <div className="w-12 h-12 rounded-full bg-surface-bright flex items-center justify-center shrink-0 border border-outline-variant">
            <span className="material-symbols-outlined text-on-surface">star</span>
          </div>
          <div className="flex-1">
            <h3 className="text-sm font-medium text-on-surface mb-1">Avalie sua última visita</h3>
            <p className="text-base text-on-surface-variant">Como foi seu corte com David? Deixe uma avaliação rápida para ganhar pontos.</p>
            <span className="text-xs font-semibold text-outline mt-2 block tracking-wider">Segunda-feira, 11:30</span>
          </div>
        </div>
      </div>

    </div>
  );
}
