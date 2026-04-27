import { useState, useEffect } from 'react';
import LoginScreen from './components/LoginScreen';
import MainApp, { Tab } from './components/MainApp';
import { supabase } from './lib/supabase';

export default function App() {
  const [isAuthenticated, setIsAuthenticated] = useState<boolean | null>(null);
  const [initialRoute, setInitialRoute] = useState<Tab>('home');

  useEffect(() => {
    // Check initial session
    supabase.auth.getSession().then(({ data: { session } }) => {
      setIsAuthenticated(!!session);
    });

    // Listen for changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setIsAuthenticated(!!session);
    });

    return () => subscription.unsubscribe();
  }, []);

  const handleLogin = (role: Tab) => {
    setInitialRoute(role);
    setIsAuthenticated(true);
  }

  if (isAuthenticated === null) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center">
        <span className="material-symbols-outlined animate-spin text-primary text-4xl">refresh</span>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-black flex items-center justify-center p-0 lg:p-8">
      <div className="w-full max-w-[420px] h-[100dvh] lg:h-[850px] lg:max-h-[850px] bg-background lg:rounded-[40px] lg:border-[8px] border-surface-container-high overflow-hidden relative shadow-2xl flex flex-col transform scale-100">
          {!isAuthenticated ? (
            <div className="flex-1 overflow-y-auto overflow-x-hidden no-scrollbar lg:rounded-[32px]">
              <LoginScreen onLogin={handleLogin} />
            </div>
          ) : (
            <div className="flex-1 overflow-y-auto overflow-x-hidden no-scrollbar lg:rounded-[32px]">
               <MainApp initialTab={initialRoute} />
            </div>
          )}
      </div>
    </div>
  );
}
