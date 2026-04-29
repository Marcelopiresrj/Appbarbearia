import { useState } from 'react';
import { Eye, EyeOff, Mail, Lock, Loader2 } from 'lucide-react';
import { cn } from '../lib/utils';
import { Tab } from './MainApp';
import { supabase } from '../lib/supabase';

interface LoginScreenProps {
  onLogin: (role: Tab) => void;
}

export default function LoginScreen({ onLogin }: LoginScreenProps) {
  const [isRegister, setIsRegister] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setErrorMsg(null);

    try {
      if (isRegister) {
        // Register logic
        const { data, error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            data: {
              full_name: fullName,
              phone: phone,
            }
          }
        });

        if (error) throw error;
        
        if (data.user) {
          setErrorMsg('Conta criada com sucesso! Verifique seu e-mail para confirmar (se necessário) ou tente entrar.');
          setIsRegister(false);
        }
      } else {
        // Login logic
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
      }
    } catch (err: any) {
      setErrorMsg(err.message || 'Erro na autenticação. Verifique os dados.');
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

      <div className="relative z-20 w-full max-w-md mx-auto mt-20 mb-auto flex flex-col items-center gap-4">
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
            <h2 className="font-display text-2xl font-semibold text-on-surface">
              {isRegister ? 'Criar Conta' : 'Bem-vindo'}
            </h2>
            <p className="text-base text-on-surface-variant mt-1">
              {isRegister ? 'Preencha os dados para se cadastrar' : 'Entre para acessar sua conta'}
            </p>
          </div>

          <form onSubmit={handleAuth} className="flex flex-col gap-4 w-full">
            {errorMsg && (
              <div className={cn(
                "border text-xs p-3 rounded-lg flex items-center gap-2 animate-in fade-in slide-in-from-top-1",
                errorMsg.includes('sucesso') ? "bg-primary/10 border-primary/20 text-primary" : "bg-error/10 border-error/20 text-error"
              )}>
                <span className="material-symbols-outlined text-[16px]">
                  {errorMsg.includes('sucesso') ? 'check_circle' : 'error'}
                </span>
                {errorMsg}
              </div>
            )}
            
            {isRegister && (
              <>
                <div className="relative group">
                  <span className="material-symbols-outlined absolute left-4 top-1/2 -translate-y-1/2 text-outline group-focus-within:text-primary transition-colors">person</span>
                  <input 
                    className="w-full pl-12 pr-4 py-4 bg-surface-container-highest/50 border border-outline-variant/30 rounded-xl text-base text-on-surface placeholder:text-outline focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-all shadow-inner" 
                    placeholder="Nome Completo" 
                    type="text" 
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    required
                  />
                </div>
                <div className="relative group">
                  <span className="material-symbols-outlined absolute left-4 top-1/2 -translate-y-1/2 text-outline group-focus-within:text-primary transition-colors">phone</span>
                  <input 
                    className="w-full pl-12 pr-4 py-4 bg-surface-container-highest/50 border border-outline-variant/30 rounded-xl text-base text-on-surface placeholder:text-outline focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-all shadow-inner" 
                    placeholder="Telefone" 
                    type="tel" 
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    required
                  />
                </div>
              </>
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

            {!isRegister && (
              <div className="flex justify-end w-full items-center">
                <a className="text-sm font-medium text-primary hover:text-primary-fixed transition-colors" href="#">Esqueci minha senha</a>
              </div>
            )}

            <button 
              disabled={isLoading}
              className="w-full mt-2 py-4 bg-gradient-to-r from-primary-container to-primary text-on-primary-container text-sm rounded-xl font-bold uppercase tracking-wider shadow-[0_0_20px_rgba(138,128,255,0.2)] hover:shadow-[0_0_25px_rgba(138,128,255,0.4)] hover:brightness-110 active:scale-[0.98] transition-all flex items-center justify-center gap-2 disabled:opacity-50" 
              type="submit"
            >
              {isLoading ? (
                <Loader2 className="animate-spin" size={20} />
              ) : (
                <>
                  {isRegister ? 'Cadastrar' : 'Entrar'}
                  <span className="material-symbols-outlined">{isRegister ? 'person_add' : 'login'}</span>
                </>
              )}
            </button>
          </form>

          <div className="flex items-center gap-4 w-full my-2">
            <div className="h-px bg-outline-variant/30 flex-1"></div>
            <span className="text-xs font-semibold text-outline uppercase tracking-wider">Ou</span>
            <div className="h-px bg-outline-variant/30 flex-1"></div>
          </div>
          
          <div className="w-full text-center">
            <span className="text-base text-on-surface-variant">
              {isRegister ? 'Já tem uma conta?' : 'Ainda não é cliente?'}
            </span>
            <button 
              onClick={() => {
                setIsRegister(!isRegister);
                setErrorMsg(null);
              }}
              className="text-sm font-bold text-primary ml-1 hover:text-primary-fixed hover:underline transition-colors"
            >
              {isRegister ? 'Fazer Login' : 'Criar conta'}
            </button>
          </div>
        </div>
      </section>
    </main>
  );
}
