import { BRAND_NAME } from "@/lib/brand";
import type { Metadata } from "next";

export const metadata: Metadata = {
  // 루트 template(`%s · Snipcut`)이 붙으므로 제목에는 서비스명을 다시 적지 않는다
  title: "개인정보처리방침",
};

function PrivacyPage() {
  return (
    <main className="mx-auto w-full flex-1 max-w-3xl px-4 py-16">
      <h1 className="font-heading text-3xl font-bold tracking-tight">
        개인정보처리방침
      </h1>
      <p className="mt-2 text-sm text-muted-foreground">시행일: 2026년 6월 29일</p>

      <div className="mt-10 space-y-8 text-sm leading-relaxed">
        <section>
          <h2 className="text-lg font-semibold">1. 운영 방식</h2>
          <p className="mt-2 text-muted-foreground">
            {BRAND_NAME}은 개인이 운영하는 비상업 도구로, 유튜브 영상의 구간을 잘라
            저장하고 공유하는 기능을 제공합니다. 회원가입 없이 자동 생성되는 익명
            계정으로 동작하며, 이메일·실명 등 개인을 직접 식별하는 정보는
            수집하지 않습니다.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-semibold">2. 수집하는 정보</h2>
          <ul className="mt-2 list-disc space-y-1 pl-5 text-muted-foreground">
            <li>
              <strong className="font-medium text-foreground">세션 정보</strong>{" "}
              — 로그인 세션 유지 및 보안을 위해 접속 IP 주소와 브라우저
              정보(User-Agent)를 저장합니다.
            </li>
            <li>
              <strong className="font-medium text-foreground">
                저장 콘텐츠
              </strong>{" "}
              — 사용자가 저장한 클립 정보(유튜브 영상 주소·영상 ID·구간 시작/끝·
              클립 제목).
            </li>
            <li>
              <strong className="font-medium text-foreground">쿠키</strong> —
              로그인 세션 유지를 위한 세션 토큰 쿠키.
            </li>
          </ul>
        </section>

        <section>
          <h2 className="text-lg font-semibold">3. 이용 목적</h2>
          <p className="mt-2 text-muted-foreground">
            서비스 제공(클립 저장·재생), 로그인 세션 유지, 사용자가 공개로 설정한
            클립의 공유를 위해서만 정보를 이용합니다.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-semibold">4. 보관 및 파기</h2>
          <ul className="mt-2 list-disc space-y-1 pl-5 text-muted-foreground">
            <li>
              30일 이상 활동이 없는 익명 계정과 해당 데이터는 자동으로
              삭제됩니다.
            </li>
            <li>
              단, 공개로 설정한 클립은 공유 지속성을 위해 계정 활동과 무관하게
              보존됩니다.
            </li>
            <li>
              사용자는 “데이터 삭제하고 탈퇴” 기능으로 계정과 저장한 모든 클립을
              즉시 영구 삭제할 수 있습니다.
            </li>
          </ul>
        </section>

        <section>
          <h2 className="text-lg font-semibold">5. 제3자 제공</h2>
          <p className="mt-2 text-muted-foreground">
            수집한 정보를 제3자에게 제공하거나 판매하지 않습니다. 다만 영상
            재생은 YouTube 임베드를 통해 이뤄지며, 이 과정에서 Google(YouTube)의
            개인정보 정책이 별도로 적용됩니다.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-semibold">6. 문의</h2>
          <p className="mt-2 text-muted-foreground">
            개인정보 관련 문의는{" "}
            <a
              href="mailto:kth9193@gmail.com"
              className="font-medium text-foreground underline underline-offset-4"
            >
              kth9193@gmail.com
            </a>
            으로 보내주세요.
          </p>
        </section>
      </div>
    </main>
  );
}

export default PrivacyPage;
