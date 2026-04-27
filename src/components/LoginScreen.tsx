import { useState } from 'react';
import { Eye, EyeOff, Mail, Lock, Loader2 } from 'lucide-react';
import { cn } from '../lib/utils';
import { Tab } from './MainApp';
import { supabase } from '../lib/supabase';

interface LoginScreenProps {
  onLogin: (role: Tab) => void;
}

export default function LoginScreen({ onLogin }: LoginScreenProps) {
  const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setErrorMsg(null);

    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) throw error;

      if (data.user) {
        // Fetch user role from profiles table
        const { data: profile, error: profileError } = await supabase
          .from('profiles')
          .select('role')
          .eq('id', data.user.id)
          .single();

        if (profileError) {
          console.error('Error fetching profile:', profileError);
          onLogin('home'); // Default to client if profile not found
        } else {
          onLogin(profile.role === 'admin' ? 'admin' : 'home');
        }
      }
    } catch (err: any) {
      setErrorMsg(err.message || 'Erro ao entrar. Verifique suas credenciais.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <main className="relative min-h-full h-full w-full flex flex-col items-center justify-between font-sans">
      <div className="absolute inset-0 w-full h-full z-0 bg-background">
        <img 
          className="w-full h-full object-cover opacity-60 mix-blend-overlay" 
          alt="Vintage rustic barbershop interior" 
          src="https://images.unsplash.com/photo-1503951914875-452162b0f3f1?q=80&w=2670&auto=format&fit=crop"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-background/40 via-background/80 to-background z-10" />
        <div className="absolute bottom-0 left-0 right-0 h-3/4 bg-gradient-to-t from-background to-transparent z-10" />
      </div>

      <div className="relative z-20 w-full max-w-md mx-auto mt-24 mb-auto flex flex-col items-center gap-4">
          <div className="flex flex-col items-center gap-2">
            <span className="material-symbols-outlined text-outline text-5xl">content_cut</span>
            <h1 
              className="text-5xl font-black tracking-widest uppercase font-display text-center leading-tight mt-2"
              style={{ WebkitTextStroke: '1px rgba(255,255,255,0.8)', color: 'transparent' }}
            >
              BARBER<br/>NOBRE
            </h1>
          </div>
      </div>

      <section className="relative z-20 w-full max-w-md mx-auto mt-auto sm:mb-lg pb-10 sm:pb-0">
        <div className="bg-surface-container-high/60 backdrop-blur-xl border-t border-l border-inverse-surface/10 sm:border sm:rounded-[2rem] rounded-t-[2rem] p-6 sm:p-10 flex flex-col gap-6 shadow-[0_-8px_32px_rgba(0,0,0,0.4)]">
          <div className="text-center w-full mb-2">
            <h2 className="font-display text-2xl font-semibold text-on-surface">Bem-vindo</h2>
            <p className="text-base text-on-surface-variant mt-1">Entre para acessar sua conta</p>
          </div>

          <form onSubmit={handleLogin} className="flex flex-col gap-4 w-full">
            {errorMsg && (
              <div className="bg-error/10 border border-error/20 text-error text-xs p-3 rounded-lg flex items-center gap-2 animate-in fade-in slide-in-from-top-1">
                <span className="material-symbols-outlined text-[16px]">error</span>
                {errorMsg}
              </div>
            )}
            
            <div className="relative group">
              <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-outline group-focus-within:text-primary transition-colors" size={20} />
              <input 
                className="w-full pl-12 pr-4 py-4 bg-surface-container-highest/50 border border-outline-variant/30 rounded-xl text-base text-on-surface placeholder:text-outline focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-all shadow-inner" 
                placeholder="E-mail" 
                type="email" 
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
            
            <div className="relative group">
              <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-outline group-focus-within:text-primary transition-colors" size={20} />
              <input 
                className="w-full pl-12 pr-12 py-4 bg-surface-container-highest/50 border border-outline-variant/30 rounded-xl text-base text-on-surface placeholder:text-outline focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-all shadow-inner" 
                placeholder="Senha" 
                type={showPassword ? "text" : "password"} 
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
              <button 
                className="absolute right-4 top-1/2 -translate-y-1/2 text-outline hover:text-on-surface transition-colors focus:outline-none flex items-center justify-center p-1" 
                type="button"
                onClick={() => setShowPassword(!showPassword)}
              >
                {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
              </button>
            </div>

            <div className="flex justify-between w-full shadow-outline-variant items-center">
               <div className="text-xs font-semibold text-outline flex items-center gap-1">
                  <span className="material-symbols-outlined text-[16px]">info</span>
                  Role baseada no Perfil
               </div>
              <a className="text-sm font-medium text-primary hover:text-primary-fixed transition-colors" href="#">Esqueci minha senha</a>
            </div>

            <button 
              disabled={isLoading}
              className="w-full mt-2 py-4 bg-gradient-to-r from-primary-container to-primary text-on-primary-container text-sm rounded-xl font-bold uppercase tracking-wider shadow-[0_0_20px_rgba(138,128,255,0.2)] hover:shadow-[0_0_25px_rgba(138,128,255,0.4)] hover:brightness-110 active:scale-[0.98] transition-all flex items-center justify-center gap-2 disabled:opacity-50" 
              type="submit"
            >
              {isLoading ? (
                <Loader2 className="animate-spin" size={20} />
              ) : (
                <>
                  Entrar
                  <span className="material-symbols-outlined">login</span>
                </>
              )}
            </button>
          </form>

          <div className="flex items-center gap-4 w-full my-4">
            <div className="h-px bg-outline-variant/30 flex-1"></div>
            <span className="text-xs font-semibold text-outline uppercase tracking-wider">Ou continue com</span>
            <div className="h-px bg-outline-variant/30 flex-1"></div>
          </div>
          
          <div className="flex gap-4 w-full justify-center">
            <button className="flex-1 py-3 px-4 rounded-xl border border-outline-variant/40 bg-surface-container/40 hover:bg-surface-container-high hover:border-outline transition-all flex items-center justify-center gap-2 text-on-surface" type="button">
              <svg className="w-5 h-5" viewBox="0 0 24 24">
                <path fill="currentColor" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                <path fill="currentColor" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                <path fill="currentColor" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
                <path fill="currentColor" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
              </svg>
              <span className="text-sm font-medium">Google</span>
            </button>
            <button className="flex-1 py-3 px-4 rounded-xl border border-outline-variant/40 bg-surface-container/40 hover:bg-surface-container-high hover:border-outline transition-all flex items-center justify-center gap-2 text-on-surface" type="button">
              <span className="material-symbols-outlined text-on-surface text-[20px]" style={{fontVariationSettings: "'FILL' 1"}}>phone_iphone</span>
              <span className="text-sm font-medium">Apple</span>
            </button>
          </div>

          <div className="w-full text-center mt-4">
            <span className="text-base text-on-surface-variant">Ainda não é cliente?</span>
            <a className="text-sm font-medium text-primary ml-1 hover:text-primary-fixed hover:underline transition-colors" href="#">Criar conta</a>
          </div>
        </div>
      </section>
    </main>
  );
}
