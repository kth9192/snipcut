import { BRAND_NAME } from "@/lib/brand";
import type { Metadata } from "next";

export const metadata: Metadata = {
  // 루트 template(`%s · Snipcut`)이 붙으므로 제목에는 서비스명을 다시 적지 않는다
  title: "이용약관",
};

function TermsPage() {
  return (
    <main className="mx-auto w-full flex-1 max-w-3xl px-4 py-16">
      <h1 className="font-heading text-3xl font-bold tracking-tight">
        이용약관
      </h1>
      <p className="mt-2 text-sm text-muted-foreground">
        시행일: 2026년 8월 6일
      </p>

      <div className="mt-10 space-y-8 text-sm leading-relaxed">
        <section>
          <h2 className="text-lg font-semibold">1. 서비스의 성격</h2>
          <p className="mt-2 text-muted-foreground">
            {BRAND_NAME}은 개인이 운영하는 비상업 도구로, 유튜브 영상에서 원하는
            구간을 지정해 저장하고 반복 재생·공유할 수 있게 합니다. 이용료는
            없으며, 이 약관에 동의하는 것을 전제로 서비스를 제공합니다.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-semibold">2. 영상은 저장하지 않습니다</h2>
          <p className="mt-2 text-muted-foreground">
            {BRAND_NAME}은 영상 파일을 복제·저장·다운로드하지 않습니다. 재생은
            전적으로 YouTube 임베드 플레이어를 통해 이뤄지며, 이 서비스가
            보관하는 것은 영상 주소와 구간의 시작·끝 지점, 그리고 사용자가 붙인
            클립 제목뿐입니다. 따라서 원본 영상이 YouTube에서 삭제되거나
            비공개·재생 제한으로 바뀌면 해당 클립도 재생되지 않습니다.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-semibold">3. 계정</h2>
          <ul className="mt-2 list-disc space-y-1 pl-5 text-muted-foreground">
            <li>
              회원가입 없이 자동 생성되는 익명 계정으로 서비스를 이용할 수
              있습니다.
            </li>
            <li>
              선택에 따라 구글 계정을 연결할 수 있으며, 연결하면 익명 계정에
              저장해 둔 클립이 연결된 계정으로 이어집니다.
            </li>
            <li>
              언제든 “데이터 삭제하고 탈퇴”로 계정과 저장한 모든 클립을 즉시
              영구 삭제할 수 있습니다. 삭제된 데이터는 복구할 수 없습니다.
            </li>
            <li>
              30일 이상 활동이 없는 익명 계정은 자동으로 삭제될 수 있습니다.
              자세한 기준은 개인정보처리방침을 확인해 주세요.
            </li>
          </ul>
        </section>

        <section>
          <h2 className="text-lg font-semibold">
            4. 이용자가 만든 내용에 대한 책임
          </h2>
          <p className="mt-2 text-muted-foreground">
            영상 자체는 YouTube에 게시되어 그 정책이 적용된 것을 임베드해
            재생합니다(2조). 따라서 이 서비스에서 이용자가 새로 만들어 내는
            것은 클립 제목, 닉네임과 소개글, 그리고 어느 구간을 잘라 어떤
            이름을 붙일지에 대한 선택이며, 그 내용에 대한 책임은 이를 작성한
            이용자에게 있습니다.
          </p>
          <ul className="mt-2 list-disc space-y-1 pl-5 text-muted-foreground">
            <li>
              클립 제목·닉네임·소개글에 타인을 비방하거나 모욕하는 표현, 허위
              사실, 광고성 문구를 쓰지 않아야 합니다.
            </li>
            <li>
              원본 영상의 맥락을 왜곡해 오해를 일으키는 방식으로 구간을 자르거나
              제목을 붙이지 않아야 합니다.
            </li>
            <li>
              이 서비스는 YouTube 임베드 플레이어를 사용하므로, 이용자는 YouTube
              서비스 약관을 함께 준수해야 합니다.
            </li>
            <li>
              위 사항에 어긋나는 제목·닉네임·소개글이나 클립은 사전 통지 없이
              수정·삭제될 수 있습니다.
            </li>
          </ul>
        </section>

        <section>
          <h2 className="text-lg font-semibold">5. 공개 클립</h2>
          <p className="mt-2 text-muted-foreground">
            클립을 공개로 설정하면 링크를 가진 누구나 열람·공유할 수 있고,
            둘러보기 목록에 노출되며 큐레이터 프로필의 공개 클립 수에
            반영됩니다. 공개 여부는 언제든
            바꿀 수 있으나, 공개된 동안 다른 사람이 복사해 간 링크나 내용까지
            회수할 수는 없습니다.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-semibold">
            6. 서비스의 변경·중단 및 면책
          </h2>
          <p className="mt-2 text-muted-foreground">
            {BRAND_NAME}은 개인이 무상으로 운영하는 서비스로, 기능이 예고 없이
            변경되거나 서비스가 중단될 수 있습니다. 서비스는 “있는 그대로”
            제공되며, 특정 목적에의 적합성이나 무중단·무오류 동작을 보증하지
            않습니다. 운영자의 고의 또는 중대한 과실이 없는 한, 서비스 이용
            과정에서 발생한 데이터 손실이나 손해에 대해 책임을 지지 않습니다.
            중요한 클립은 별도로 백업해 두시길 권합니다.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-semibold">7. 약관의 변경</h2>
          <p className="mt-2 text-muted-foreground">
            약관이 변경되면 이 페이지에 개정된 내용과 시행일을 게시합니다. 변경
            이후에도 서비스를 계속 이용하면 변경된 약관에 동의한 것으로 봅니다.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-semibold">8. 준거법 및 문의</h2>
          <p className="mt-2 text-muted-foreground">
            이 약관은 대한민국 법률에 따릅니다. 서비스 관련 문의는{" "}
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

export default TermsPage;