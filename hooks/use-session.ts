import { deleteTmpUserData } from "@/features/auth/api/user";
import { authClient } from "@/lib/auth-client";
import { useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { useSyncExternalStore } from "react";

const subscribeToNothing = () => () => {};

export interface CompatSession {
  isLoggedIn: boolean;
  userId: string;
  email: string;
  username: string;
  description: string;
  isAnonymous: boolean;
}

export default function useSession() {
  const router = useRouter();

  const queryClient = useQueryClient();

  // 서버는 세션을 알 방법이 없다 — 홈이 정적 프리렌더라 요청도 쿠키도 없다.
  // hydration 첫 렌더까지 서버와 같은 답(「모름」)을 내야 트리가 안 어긋난다.
  // ⚠️ `isLoading` 가드만으로는 못 막는다. 그 값 자체가 서버(true)와 클라(false)에서
  //    갈려서, 2026-09-10에 걸어보고 첫 어긋남이 그대로였다.
  // ⚠️ useEffect+setState 형태는 `react-hooks/set-state-in-effect`에 걸려 검사가 죽는다.

  const isHydrated = useSyncExternalStore(
    subscribeToNothing,
    () => true,
    () => false,
  );

  const { data, isPending, refetch } = authClient.useSession();
  const isLoading = !isHydrated || isPending;

  const session: CompatSession = {
    isLoggedIn: !!data?.user,
    userId: data?.user.id ?? "",
    email: data?.user.email ?? "",
    username: data?.user.name ?? "",
    description: data?.user.description ?? "",
    isAnonymous: !!data?.user.isAnonymous,
  };

  const loginAnonymous = async () => {
    const result = await authClient.signIn.anonymous();
    router.refresh();

    return result;
  };

  // 익명 세션이 있는 채로 호출하면 anonymous 플러그인이 onLinkAccount를 돌려
  // 클립을 새 계정으로 옮긴다(`lib/auth.ts`). 로그아웃 상태면 그냥 신규 가입.
  const loginWithGoogle = () =>
    authClient.signIn.social({
      provider: "google",
      callbackURL: `${window.location.pathname + window.location.search}`,
    });

  // 로그아웃: 세션만 종료
  const logout = async () => {
    await authClient.signOut();
    queryClient.clear();
    router.refresh();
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
