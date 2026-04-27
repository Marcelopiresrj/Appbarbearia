import { useState, useEffect } from 'react';
import { Tab, Service } from './MainApp';
import { supabase } from '../lib/supabase';

interface Props {
  onNavigate: (tab: Tab) => void;
  onSelectService: (service: Service) => void;
}

const CATEGORIES = ['Todos os Estilos', 'Degradês', 'Clássicos', 'Texturas Modernas'];

// Placeholder images for services since the DB doesn't have them yet
const SERVICE_IMAGES: Record<string, string> = {
  'Corte Social': "https://lh3.googleusercontent.com/aida-public/AB6AXuAI8tTSXMYZ8lHBg6-fzmdLv1kjPYwjiqyLqc2LnUTaxQlB3s5U71ArDOqcwDyAmfEqdQTHUJTeomcHfsWk1J-_qIk57hAeStVpshICMibyNgjb-3JaNnkTZKJPCle-W8WJcyaFvPOVoIqOpybPyjLJztuGG_m_fNAPHfnuOH8Siv_LdzQXnwm4FiEIOJX-cEOvHMs0d48ecC3nGufA0Snir2JX2g5P7dAWybgkVL_El0BeZLNs75NPRVKKQX3QUDsvGpqhoXASBOc",
  'Barba Nobre': "https://lh3.googleusercontent.com/aida-public/AB6AXuAoLc1uGrQK6ZSwGWxSbJ-URE7Vx5hkWCruY6cX5ukdsCE_XiLQrB7U2t-tJ6c6xnAef14_AIW4Q0aWeuYSKEfVhq4TPD86HOUrMTKQKX3tHzH39SOAt6FUYCMtycLEr6m8ZWRghYX733H4KbQS6URwVIvYaq9hS_j8xkKoME5c-SzkmLbDgn-3Jh3vpA59KbCcqhulxfOahTvJrIgeM5VzHEmNef1YeblyiR1fImgchK_Xu7DD45fNOlru_LUUpwaAOrdgifIvsy0",
  'Combo Nobre': "https://lh3.googleusercontent.com/aida-public/AB6AXuB4ll702O2ZjohxegSCc5oq2gt20gylE7_hzRhMrxiIOtZBnhS0uBmHSxkkPN68-gIFoJe-LbG1BgQAb1c1r0pl0k_-Y8aVGYriyuMyMUQNnqD178dU5OxmCViA3VkBw4YQ_WLYB11BvjwXZb4FjDErz0dkEYiEsxX6bbx566rLyF1c5_t3l4O2OPN3a5p8qzGqwnqEbbe4mfqtpbu_3Lo-7V5LoDCFFU3Rwdbjv8gRieU7y1TxZ7Ue792iKtRuDQwQpgaSiTv3zHw",
  'Sobrancelha': "https://images.unsplash.com/photo-1620331713240-ed6041a57659?q=80&w=2670&auto=format&fit=crop",
  'default': "https://lh3.googleusercontent.com/aida-public/AB6AXuBSyaLMt76N0xnA0bA7jB03Yb76wo3e_e120gt65hTddmHlqHPhgYNS2lYpbOL7WFzpfSbvXBWRaS04RjsVhLhvd9y5jmb9LNyjbMMuoLAjRMpoz1O-0OvIuxZy40IAIKxHQx9YoJLcylMx2BY6JDeRhNWTDS4Z1xWxantPe1RlrVvsMHRKNI_Kpk9U_CuTIPR8NnOUxgH-Xq6nvQSePsmk-nPqqDl6SUIp_tuuSkmSlljWk1kfhIJac8ILAEuSp-Ru535n9QhHh5I"
};

export default function CatalogScreen({ onNavigate, onSelectService }: Props) {
  const [services, setServices] = useState<Service[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function fetchServices() {
      const { data, error } = await supabase
        .from('services')
        .select('*')
        .order('name');
      
      if (error) {
        console.error('Error fetching services:', error);
      } else {
        setServices(data || []);
      }
      setIsLoading(false);
    }

    fetchServices();
  }, []);
  return (
    <div className="px-5 max-w-7xl mx-auto w-full animate-in fade-in duration-500 pb-10 mt-6">
      <section className="mb-8">
        <h2 className="font-display text-3xl font-bold text-on-surface mb-2">Catálogo de Assinatura</h2>
        <p className="text-lg text-on-surface-variant max-w-2xl">
          Explore nossa seleção exclusiva de cortes premium. Executados com precisão por mestres artesãos em um ambiente moderno.
        </p>

        <div className="flex flex-wrap gap-3 mt-6">
          {CATEGORIES.map((cat, i) => (
            <button 
              key={cat}
              className={`px-6 py-1.5 rounded-full text-sm font-medium transition-all ${
                i === 0 
                  ? 'bg-primary/20 border border-primary text-primary drop-shadow-[0_0_8px_rgba(197,192,255,0.3)]'
                  : 'bg-surface-container border border-white/5 text-on-surface-variant hover:bg-surface-container-highest'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </section>

      <div className="grid grid-cols-1 gap-6">
        {isLoading ? (
          <div className="flex justify-center py-10">
            <span className="material-symbols-outlined animate-spin text-primary text-4xl">refresh</span>
          </div>
        ) : services.length === 0 ? (
          <p className="text-center text-on-surface-variant py-10">Nenhum serviço encontrado.</p>
        ) : services.map((service, index) => (
          <article 
            key={service.id} 
            className="group relative overflow-hidden rounded-[24px] bg-surface-container/60 backdrop-blur-2xl border-t border-l border-white/10 flex flex-col transition-all duration-300 hover:shadow-[0_20px_40px_rgba(0,0,0,0.6)] hover:-translate-y-1"
          >
            <div className="relative h-64 w-full overflow-hidden">
               <div className="absolute inset-0 bg-gradient-to-t from-surface-container/90 via-transparent to-transparent z-10"></div>
               <img 
                alt={service.name} 
                className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" 
                src={SERVICE_IMAGES[service.name] || SERVICE_IMAGES.default} 
               />
               <div className="absolute top-3 right-3 z-20 bg-background/80 backdrop-blur-md px-3 py-1.5 rounded-full border border-white/10 flex items-center gap-1.5">
                  <span className="material-symbols-outlined text-[16px] text-tertiary">timer</span>
                  <span className="text-xs font-semibold text-on-surface">{service.duration_minutes} MIN</span>
               </div>
            </div>
            
            <div className="p-6 flex flex-col flex-grow relative z-20 -mt-16">
               <div className="flex justify-between items-end mb-2">
                  <h3 className="font-display text-2xl font-semibold text-on-surface">{service.name}</h3>
                  <span className="font-display text-xl font-semibold text-secondary-container drop-shadow-[0_0_12px_rgba(255,219,60,0.2)]">R$ {service.price}</span>
               </div>
               <p className="text-base text-on-surface-variant mb-6 flex-grow">{service.description}</p>
               
               <button 
                onClick={() => onSelectService(service)}
                className={`w-full py-3 rounded-lg font-medium text-sm transition-colors flex items-center justify-center gap-2 border border-white/10 group/btn ${
                  index === 0 
                  ? 'bg-inverse-primary hover:bg-primary hover:text-on-primary text-on-primary-fixed'
                  : 'bg-surface-container-highest hover:bg-inverse-primary hover:text-on-primary-fixed text-on-surface'
                }`}
              >
                <span>Reservar Agora</span>
                <span className="material-symbols-outlined text-[18px] group-hover/btn:translate-x-1 transition-transform">arrow_forward</span>
              </button>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
