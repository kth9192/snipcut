import { authClient } from "@/lib/authClient";
import { deleteTmpUserData } from "@/features/auth/api/user";
import { useQueryClient } from "@tanstack/react-query";

export interface CompatSession {
  isLoggedIn: boolean;
  userId: string;
  email: string;
  username: string;
  description: string;
  isAnonymous: boolean;
}

export default function useSession() {
  const queryClient = useQueryClient();
  const { data, isPending: isLoading, refetch } = authClient.useSession();

  const session: CompatSession = {
    isLoggedIn: !!data?.user,
    userId: data?.user.id ?? "",
    email: data?.user.email ?? "",
    username: data?.user.name ?? "",
    description: data?.user.description ?? "",
    isAnonymous: !!data?.user.isAnonymous,
  };

  const loginAnonymous = () => authClient.signIn.anonymous();

  // 익명 세션이 있는 채로 호출하면 anonymous 플러그인이 onLinkAccount를 돌려
  // 클립을 새 계정으로 옮긴다(`lib/auth.ts`). 로그아웃 상태면 그냥 신규 가입.
  const loginWithGoogle = () =>
    authClient.signIn.social({ provider: "google", callbackURL: "/" });

  // 로그아웃: 세션만 종료
  const logout = async () => {
    await authClient.signOut();
    queryClient.clear();
  };

  // 회원탈퇴: 내 계정·세션·클립을 영구 삭제 후 세션 종료. A-2
  // DELETE 인가를 위해 삭제는 인증 상태에서 먼저 수행 → 이때 Session row가
  // cascade로 사라져 뒤따르는 signOut이 실패할 수 있으나, 세션은 이미 무효이므로 무시.
  const withdraw = async () => {
    await deleteTmpUserData();
    await authClient.signOut().catch(() => {});
    queryClient.clear();
  };

  return {
    session,
    isLoading,
    loginAnonymous,
    loginWithGoogle,
    logout,
    withdraw,
    refetch,
  };
}
