import { useQuery, useQueryClient } from '@tanstack/react-query';
import { createContext, useContext } from 'react';
import { authService } from '../services/auth.service';

const AuthContext = createContext(null);
const SESSION_KEY = ['session'];

/** Fetches the session once; a 401 simply means "logged out". */
async function fetchSession() {
  try {
    return await authService.me();
  } catch (error) {
    if (error.response?.status === 401) return null;
    throw error;
  }
}

export function AuthProvider({ children }) {
  const queryClient = useQueryClient();
  const { data, isLoading } = useQuery({
    queryKey: SESSION_KEY,
    queryFn: fetchSession,
    // Refreshed when the tab regains focus, so e.g. an admin approval shows up without re-login.
    staleTime: 60_000,
    refetchOnWindowFocus: true,
    retry: false,
  });

  /** Store `{ user, profile }` returned by login/register. */
  const setSession = (session) => queryClient.setQueryData(SESSION_KEY, session);

  const updateSession = (changes) =>
    queryClient.setQueryData(SESSION_KEY, (session) => (session ? { ...session, ...changes } : session));

  const logout = async () => {
    await authService.logout().catch(() => {});
    queryClient.clear(); // drop every cached response that belonged to this user
    setSession(null);
  };

  const value = {
    user: data?.user ?? null,
    profile: data?.profile ?? null,
    isLoading,
    setSession,
    updateSession,
    logout,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used inside <AuthProvider>');
  return context;
}
