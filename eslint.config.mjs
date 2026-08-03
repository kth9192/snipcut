import nextConfig from "eslint-config-next/core-web-vitals";
import reactHooks from "eslint-plugin-react-hooks";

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
