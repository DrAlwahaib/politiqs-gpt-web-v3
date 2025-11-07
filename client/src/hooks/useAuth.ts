import { trpc } from '../lib/trpc';

export function useAuth() {
  const { data: user, isLoading, refetch } = trpc.auth.me.useQuery();

  return {
    user: user || null,
    isAuthenticated: !!user,
    isLoading,
    isAdmin: user?.role === 'admin',
    refetch,
  };
}
