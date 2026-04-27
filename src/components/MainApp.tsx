import { useState } from 'react';
import { Home, Layers, Hourglass, Calendar, Bell, Menu } from 'lucide-react';
import { cn } from '../lib/utils';
import HomeScreen from './HomeScreen';
import CatalogScreen from './CatalogScreen';
import QueueScreen from './QueueScreen';
import BookScreen from './BookScreen';
import AlertsScreen from './AlertsScreen';
import AdminScreen from './AdminScreen';

export type Tab = 'home' | 'catalog' | 'queue' | 'book' | 'alerts' | 'admin';

export interface Service {
  id: string;
  name: string;
  description: string;
  price: number;
  duration_minutes: number;
}

interface MainAppProps {
  initialTab?: Tab;
}

export default function MainApp({ initialTab = 'home' }: MainAppProps) {
  const [currentTab, setCurrentTab] = useState<Tab>(initialTab);
  const [selectedService, setSelectedService] = useState<Service | null>(null);

  const tabs = [
    { id: 'home', icon: Home, label: 'Início' },
    { id: 'catalog', icon: Layers, label: 'Catálogo' },
    { id: 'queue', icon: Hourglass, label: 'Fila' },
    { id: 'book', icon: Calendar, label: 'Reservar' },
    { id: 'alerts', icon: Bell, label: 'Alertas' },
  ] as const;

  return (
    <div className="relative min-h-full bg-background flex flex-col font-sans">
      {/* Dynamic Header (Hide on Admin, Admin has its own) */}
      {currentTab !== 'admin' && (
        <header className="fixed top-0 w-full z-50 bg-[#0F0C1D]/80 backdrop-blur-xl border-b border-white/10 shadow-2xl flex justify-between items-center px-6 h-16 transition-all">
          <button 
            className="text-[#7367F0] hover:opacity-80 transition-opacity active:scale-95 flex items-center justify-center p-2 -ml-2 rounded-full"
            onClick={() => setCurrentTab('home')}
          >
            <span className="material-symbols-outlined text-[24px]">content_cut</span>
          </button>
          
          <h1 className="text-xl font-black tracking-widest text-white uppercase font-display select-none pointer-events-none">BARBER NOBRE</h1>
          
          <button 
            className="w-8 h-8 rounded-full overflow-hidden border border-white/20 flex-shrink-0 cursor-pointer hover:opacity-80 transition-opacity active:scale-95"
            onClick={() => setCurrentTab('admin')}
          >
            <img 
              alt="User profile photo" 
              className="w-full h-full object-cover" 
              src="https://lh3.googleusercontent.com/aida-public/AB6AXuA511SC02PX_p3dJZvtL9I4a245g854eRtvhqIVJkp9jJAG68KJU7OhBm-DEO0zpE0_6eNuGb9xLgz_ndqQn-Y4rky5iPqSXeKhjYZMurGYshZkJBkCvQA0169nX4M8Z_n_0VM3_zEoBSyjk3_EFCHbtVCo056qnKSsG7OiE4xHtdfUzvfSQCNPl8NW9q0TdstskPyDjdy3GOfeqKEMegkyyu-nU2RwlFO0J173s-GpTHyqtdtIpCsafFvHzYVhUW2vGncHDR0YRZk" 
            />
          </button>
        </header>
      )}

      {/* Screen Content */}
      <div className={cn("flex-grow overflow-x-hidden", currentTab !== 'admin' ? "pt-16 pb-24" : "")}>
        {currentTab === 'home' && <HomeScreen onNavigate={setCurrentTab} />}
        {currentTab === 'catalog' && (
          <CatalogScreen 
            onNavigate={setCurrentTab} 
            onSelectService={(s) => {
              setSelectedService(s);
              setCurrentTab('book');
            }} 
          />
        )}
        {currentTab === 'queue' && <QueueScreen onNavigate={setCurrentTab} />}
        {currentTab === 'book' && (
          <BookScreen 
            onNavigate={setCurrentTab} 
            selectedService={selectedService} 
          />
        )}
        {currentTab === 'alerts' && <AlertsScreen onNavigate={setCurrentTab} />}
        {currentTab === 'admin' && <AdminScreen onNavigate={setCurrentTab} />}
      </div>

      {/* Bottom Nav */}
      {currentTab !== 'admin' && (
        <nav className="fixed bottom-0 w-full z-50 rounded-t-[32px] border-t border-white/10 bg-[#1E1B33]/95 backdrop-blur-2xl shadow-[0_-10px_40px_rgba(0,0,0,0.5)] flex justify-around items-center pb-6 pt-4 px-2">
          {tabs.map(tab => {
            const Icon = tab.icon;
            const isActive = currentTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setCurrentTab(tab.id as Tab)}
                className={cn(
                  "flex flex-col items-center justify-center transition-all duration-300 w-16 active:scale-90 relative",
                  isActive ? "text-[#7367F0] drop-shadow-[0_0_8px_rgba(115,103,240,0.8)]" : "text-slate-500 hover:text-white"
                )}
              >
                {isActive && (
                   <div className="absolute -top-3 w-8 h-1 bg-[#7367F0] rounded-full shadow-[0_0_10px_#7367F0]" />
                )}
                <Icon size={24} className={cn("mb-1", isActive && "duration-300 scale-110")} strokeWidth={isActive ? 2.5 : 2} />
                <span className="text-[10px] font-semibold uppercase tracking-wider mt-1">{tab.label}</span>
              </button>
            )
          })}
        </nav>
      )}
    </div>
  )
}
