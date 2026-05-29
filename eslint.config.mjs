import nextConfig from "eslint-config-next/core-web-vitals";
import reactCompilerPlugin from "eslint-plugin-react-compiler";

const config = [
  ...nextConfig,
  {
    plugins: {
      "react-compiler": reactCompilerPlugin,
    },
    rules: {
      "react-compiler/react-compiler": "error",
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
