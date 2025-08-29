'use client';

import { createContext, useContext, useEffect, useState } from 'react';
import { Session, User } from '@supabase/supabase-js';
import { supabase } from '@/lib/supabase';

type AuthContextType = {
  user: User | null;
  session: Session | null;
  isLoading: boolean;
  isOrganization: boolean;
  isEmployee: boolean;
  signOut: () => Promise<void>;
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isOrganization, setIsOrganization] = useState(false);
  const [isEmployee, setIsEmployee] = useState(false);

  useEffect(() => {
    // Get session from supabase
    const getSession = async () => {
      const { data, error } = await supabase.auth.getSession();
      if (error) {
        console.error('Error getting session:', error);
        setIsLoading(false);
        return;
      }

      setSession(data.session);
      setUser(data.session?.user ?? null);

      if (data.session?.user) {
        // Check if user is an organization or employee
        const { data: orgData } = await supabase
          .from('organizations')
          .select('id')
          .eq('email', data.session.user.email)
          .single();

        const { data: empData } = await supabase
          .from('employees')
          .select('id')
          .eq('email', data.session.user.email)
          .single();

        setIsOrganization(!!orgData);
        setIsEmployee(!!empData);
      }

      setIsLoading(false);
    };

    getSession();

    // Subscribe to auth changes
    const { data: authListener } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        setSession(session);
        setUser(session?.user ?? null);

        if (session?.user) {
          // Check if user is an organization or employee
          const { data: orgData } = await supabase
            .from('organizations')
            .select('id')
            .eq('email', session.user.email)
            .single();

          const { data: empData } = await supabase
            .from('employees')
            .select('id')
            .eq('email', session.user.email)
            .single();

          setIsOrganization(!!orgData);
          setIsEmployee(!!empData);
        } else {
          setIsOrganization(false);
          setIsEmployee(false);
        }

        setIsLoading(false);
      }
    );

    return () => {
      authListener.subscription.unsubscribe();
    };
  }, []);

  const signOut = async () => {
    await supabase.auth.signOut();
  };

  const value = {
    user,
    session,
    isLoading,
    isOrganization,
    isEmployee,
    signOut,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}