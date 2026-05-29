import { authClient } from '@/features/auth/api/authClient';
import { deleteTmpUserData } from '@/features/auth/api/user';

export interface CompatSession {
  isLoggedIn: boolean;
  userId: string;
  email: string;
  username: string;
}

export default function useSession() {
  const { data, isPending: isLoading } = authClient.useSession();

  const session: CompatSession = {
    isLoggedIn: !!data?.user,
    userId: data?.user?.id ?? '',
    email: data?.user?.email ?? '',
    username: data?.user?.name ?? '',
  };

  const login = () => authClient.signIn.anonymous();

  const logout = async () => {
    await deleteTmpUserData();
    await authClient.signOut();
  };

  return { session, isLoading, login, logout };
}
