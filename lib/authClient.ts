import { createAuthClient } from "better-auth/react";
import {
  anonymousClient,
  inferAdditionalFields,
} from "better-auth/client/plugins";
import type { auth } from "./auth";

// baseURL 미지정: 서버가 같은 앱(/api/auth)이라 better-auth가 브라우저에서
// window.location.origin으로 자동 해석한다. 명시하면 로컬·프리뷰·프로덕션마다
// 값이 갈리고 누락 시 엉뚱한 origin으로 조용히 새므로 두지 않는다.
export const authClient = createAuthClient({
  plugins: [anonymousClient(), inferAdditionalFields<typeof auth>()],
});
