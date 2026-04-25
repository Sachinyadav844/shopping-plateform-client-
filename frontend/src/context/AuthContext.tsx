import { createContext, useContext, useEffect, useState, ReactNode } from "react";
import { supabase } from "@/integrations/supabase/client";
import type { User, Session } from "@supabase/supabase-js";
import { sendEmailOtp, verifyEmailOtp } from "@/services/emailOtpService";

interface AuthContextType {
  user: User | null;
  session: Session | null;
  isAdmin: boolean;
  loading: boolean;
  signIn: (email: string, password: string) => Promise<{ error: Error | null }>;
  signUp: (email: string, password: string, fullName: string) => Promise<{ error: Error | null }>;
  signOut: () => Promise<void>;
  resetPassword: (email: string) => Promise<{ error: Error | null }>;
  sendSignupOtp: (email: string) => Promise<{ error: Error | null }>;
  verifySignupOtp: (email: string, token: string) => Promise<{ error: Error | null }>;
  sendLoginOtp: (email: string) => Promise<{ error: Error | null }>;
  verifyLoginOtp: (email: string, token: string) => Promise<{ error: Error | null }>;
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  session: null,
  isAdmin: false,
  loading: true,
  signIn: async () => ({ error: null }),
  signUp: async () => ({ error: null }),
  signOut: async () => {},
  resetPassword: async () => ({ error: null }),
  sendSignupOtp: async () => ({ error: null }),
  verifySignupOtp: async () => ({ error: null }),
  sendLoginOtp: async () => ({ error: null }),
  verifyLoginOtp: async () => ({ error: null }),
});

export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [loading, setLoading] = useState(true);

  const checkAdminRole = async (userId: string, userEmail?: string) => {
    try {
      console.log('Checking admin role for userId:', userId);
      
      // TEMPORARY: Test admin bypass
      if (userEmail === "sachinyadavv4534@gmail.com") {
        console.log('[TEST MODE] Admin role granted for test email');
        setIsAdmin(true);
        return;
      }
      
      const { data, error } = await supabase
        .from("user_roles")
        .select("role")
        .eq("user_id", userId)
        .eq("role", "admin")
        .maybeSingle();

      if (error) {
        console.error('Error checking admin role:', error);
        setIsAdmin(false);
        return;
      }

      const isAdminRole = !!data;
      console.log('Admin role check result:', isAdminRole);
      setIsAdmin(isAdminRole);
    } catch (err) {
      console.error('Unexpected error in checkAdminRole:', err);
      setIsAdmin(false);
    }
  };

  useEffect(() => {
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (_event, session) => {
        console.log('Auth state change:', _event, !!session);
        setSession(session);
        setUser(session?.user ?? null);
        if (session?.user) {
          await checkAdminRole(session.user.id, session.user.email);
        } else {
          setIsAdmin(false);
        }
        setLoading(false);
      }
    );

    supabase.auth.getSession().then(async ({ data: { session } }) => {
      console.log('Initial session:', !!session);
      setSession(session);
      setUser(session?.user ?? null);
      if (session?.user) {
        await checkAdminRole(session.user.id, session.user.email);
      }
      setLoading(false);
    });

    return () => subscription.unsubscribe();
  }, []);

  const signIn = async (email: string, password: string) => {
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    return { error: error as Error | null };
  };

  const signUp = async (email: string, password: string, fullName: string) => {
    const { error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: { full_name: fullName },
        emailRedirectTo: window.location.origin,
      },
    });
    return { error: error as Error | null };
  };

  const resetPassword = async (email: string) => {
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/reset-password`,
    });
    return { error: error as Error | null };
  };

  const sendSignupOtp = async (email: string) => {
    try {
      const result = await sendEmailOtp(email);
      if (!result.success) {
        return { error: new Error(result.message) };
      }
      return { error: null };
    } catch (err) {
      return { error: err instanceof Error ? err : new Error("Failed to send OTP") };
    }
  };

  const verifySignupOtp = async (email: string, token: string) => {
    try {
      const result = await verifyEmailOtp(email, token);
      if (!result.success) {
        return { error: new Error(result.message) };
      }
      return { error: null };
    } catch (err) {
      return { error: err instanceof Error ? err : new Error("OTP verification failed") };
    }
  };

  const sendLoginOtp = async (email: string) => {
    try {
      const result = await sendEmailOtp(email);
      if (!result.success) {
        return { error: new Error(result.message) };
      }
      return { error: null };
    } catch (err) {
      return { error: err instanceof Error ? err : new Error("Failed to send OTP") };
    }
  };

  const verifyLoginOtp = async (email: string, token: string) => {
    try {
      const result = await verifyEmailOtp(email, token);
      if (!result.success) {
        return { error: new Error(result.message) };
      }
      return { error: null };
    } catch (err) {
      return { error: err instanceof Error ? err : new Error("OTP verification failed") };
    }
  };

  const signOut = async () => {
    await supabase.auth.signOut();
    setIsAdmin(false);
  };

  return (
    <AuthContext.Provider value={{ user, session, isAdmin, loading, signIn, signUp, signOut, resetPassword, sendSignupOtp, verifySignupOtp, sendLoginOtp, verifyLoginOtp }}>
      {children}
    </AuthContext.Provider>
  );
};
