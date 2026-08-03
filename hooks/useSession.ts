import { authClient } from "@/lib/authClient";
import { deleteTmpUserData } from "@/features/auth/api/user";

export interface CompatSession {
  isLoggedIn: boolean;
  userId: string;
  email: string;
  username: string;
  description: string;
  image?: string;
}

export default function useSession() {
  const { data, isPending: isLoading, refetch } = authClient.useSession();

  const session: CompatSession = {
    isLoggedIn: !!data?.user,
    userId: data?.user?.id ?? "",
    email: data?.user?.email ?? "",
    username: data?.user?.name ?? "",
    description: data?.user.description ?? "",
    image: data?.user.image ?? "",
  };

  const login = () => authClient.signIn.anonymous();

  // 로그아웃: 세션만 종료(데이터는 보존, TTL cron이 정리). A-1
  const logout = async () => {
    await authClient.signOut();
  };

  // 회원탈퇴: 내 계정·세션·클립을 영구 삭제 후 세션 종료. A-2
  // DELETE 인가를 위해 삭제는 인증 상태에서 먼저 수행 → 이때 Session row가
  // cascade로 사라져 뒤따르는 signOut이 실패할 수 있으나, 세션은 이미 무효이므로 무시.
  const withdraw = async () => {
    await deleteTmpUserData();
    await authClient.signOut().catch(() => {});
  };

  return { session, isLoading, login, logout, withdraw, refetch };
}
