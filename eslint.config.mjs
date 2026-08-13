import nextConfig from "eslint-config-next/core-web-vitals";
import reactHooks from "eslint-plugin-react-hooks";

// `@typescript-eslint`는 eslint-config-next가 **자기 config 객체 안에서만** 등록한다
// (`**/*.ts(x)` 대상). flat config에서 룰은 플러그인이 등록된 객체에 있어야 하므로
// 인스턴스를 꺼내 재사용한다 — pnpm strict 노드 모듈이라 직접 임포트는 막히고
// (`ERR_MODULE_NOT_FOUND`), 새로 의존성을 달면 next가 쓰는 사본과 버전이 갈린다.
// 상류가 등록을 그만두면 `find`가 undefined를 주고 eslint가 "could not find plugin"
// 으로 **크게** 터진다 — 조용히 꺼지지 않으므로 이 형태를 택했다.
const tsPlugin = nextConfig.find((c) => c.plugins?.["@typescript-eslint"])
  ?.plugins["@typescript-eslint"];

const config = [
  ...nextConfig,
  {
    plugins: {
      "react-hooks": reactHooks,
    },
    // react-hooks v7 recommended-latest가 React Compiler 진단 룰을 모두 포함
    // (별도 eslint-plugin-react-compiler 불필요)
    rules: {
      ...reactHooks.configs["recommended-latest"].rules,
      // rules.md R3을 문서에서 룰로 승격. `create()`가 반환하는 값은 훅인데
      // React·컴파일러 모두 **이름으로만** 훅을 식별하므로, `use` 접두사가 없으면
      // 조건문 안으로 호이스팅돼도 아무 도구가 못 잡는다(실제로 한 달간 오진했다).
      // 두 형태를 모두 잡는다: `create(fn)` 과 `create<T>()(fn)`(커링).
      // 커링 쪽은 `init.callee`가 Identifier가 아니라 CallExpression이라
      // 셀렉터가 하나면 실제 코드(이 저장소가 쓰는 형태)를 못 잡고 조용히 헛돈다.
      "no-restricted-syntax": [
        "error",
        {
          selector:
            "VariableDeclarator[init.callee.name='create'][id.name!=/^use[A-Z]/]",
          message:
            "store는 `use` 접두사 필수 — create()가 반환하는 건 훅이다 (docs/rules.md R3)",
        },
        {
          selector:
            "VariableDeclarator[init.callee.callee.name='create'][id.name!=/^use[A-Z]/]",
          message:
            "store는 `use` 접두사 필수 — create()가 반환하는 건 훅이다 (docs/rules.md R3)",
        },
      ],
    },
  },
  {
    files: ["**/*.ts", "**/*.tsx"],
    plugins: { "@typescript-eslint": tsPlugin },
    // rules.md R12를 문서에서 룰로 승격. 죽은 import와 아무도 안 부르는 함수가
    // 조용히 통과하던 사각지대다 — 좋아요 작업에서 5건, 승격 이관에서 1건 놓쳤고
    // 그중 하나는 인증 모듈에 UI 라이브러리를 끌어들이고 있었다.
    // ⚠️ 기본값 `ignoreRestSiblings: true`에 의존한다 — `const { like, ...rest }`로
    // 경계에서 필드를 걷어내는 패턴이 조회 경로 3곳에 있고, 끄면 전부 에러가 된다.
    rules: { "@typescript-eslint/no-unused-vars": "error" },
  },
  {
    files: ["features/auth/**/*"],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          patterns: [
            {
              group: ["@/features/video*", "**/features/video*"],
              message: "features/auth → features/video 크로스 임포트 금지",
            },
          ],
        },
      ],
    },
  },
  {
    files: ["features/video/**/*"],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          patterns: [
            {
              group: ["@/features/auth*", "**/features/auth*"],
              message: "features/video → features/auth 크로스 임포트 금지",
            },
          ],
        },
      ],
    },
  },
];

export default config;
