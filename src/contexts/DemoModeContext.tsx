import React, { createContext, useContext, useState, useEffect } from 'react';
import { User } from '@supabase/supabase-js';

interface DemoModeContextType {
  isDemoMode: boolean;
  setDemoMode: (isDemo: boolean) => void;
  demoUser: User | null;
}

const DemoModeContext = createContext<DemoModeContextType | undefined>(undefined);

export const useDemoMode = () => {
  const context = useContext(DemoModeContext);
  if (context === undefined) {
    throw new Error('useDemoMode must be used within a DemoModeProvider');
  }
  return context;
};

interface DemoModeProviderProps {
  children: React.ReactNode;
}

export const DemoModeProvider: React.FC<DemoModeProviderProps> = ({ children }) => {
  const [isDemoMode, setIsDemoMode] = useState(false);
  const [demoUser, setDemoUser] = useState<User | null>(null);

  const setDemoMode = (isDemo: boolean) => {
    setIsDemoMode(isDemo);
    
    // Create a mock demo user when entering demo mode
    if (isDemo) {
      const mockDemoUser: User = {
        id: 'demo-user-id',
        email: 'demo@example.com',
        aud: 'authenticated',
        role: 'authenticated',
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
        app_metadata: {},
        user_metadata: {
          full_name: 'Demo User'
        },
        confirmation_sent_at: null,
        email_confirmed_at: new Date().toISOString(),
        phone: null,
        phone_confirmed_at: null,
        last_sign_in_at: new Date().toISOString(),
        confirmed_at: new Date().toISOString(),
        recovery_sent_at: null,
        email_change_sent_at: null,
        new_email: null,
        invited_at: null,
        action_link: null,
        email_change: null,
        phone_change: null,
        new_phone: null,
        phone_change_sent_at: null,
        identities: [],
        factors: [],
        is_anonymous: false
      };
      setDemoUser(mockDemoUser);
    } else {
      setDemoUser(null);
    }
  };

  const value = {
    isDemoMode,
    setDemoMode,
    demoUser,
  };

  return (
    <DemoModeContext.Provider value={value}>
      {children}
    </DemoModeContext.Provider>
  );
};

// Utility function to check if an email is the demo email
export const isDemoEmail = (email: string | undefined): boolean => {
  return email === 'demo@example.com';
};
