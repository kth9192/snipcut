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
