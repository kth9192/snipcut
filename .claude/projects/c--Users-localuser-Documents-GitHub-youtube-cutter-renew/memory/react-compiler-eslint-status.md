---
name: react-compiler-eslint-status
description: React Compiler는 Next 16+Turbopack에서 작동 확인·활성화됨. eslint 10은 별개 이유로 보류.
metadata:
  type: project
---

**React Compiler**: `next.config.ts`의 최상위 `reactCompiler: true`로 **활성화됨** (2026-06-17, 커밋 35faeff). Next 16 + **Turbopack에서 정상 작동 검증** — dev 미minify 출력에 `react/compiler-runtime` import 20회·`useMemoCache` 57회 주입 확인, 경고 없음. 실행은 `babel-plugin-react-compiler@1.0.0`.

**Why:** 사용자가 "예전에 React Compiler 켰을 때 Next 호환·eslint 10 이슈가 있었다"고 기억 → 재검증 결과 **현재는 둘 다 문제 없음**. 과거 이슈는 Next 16 이전 + 구버전 `eslint-plugin-react-compiler`(RC) 시절 얘기로 추정.

**How to apply:**
- React Compiler 린트는 별도 `eslint-plugin-react-compiler`가 아니라 **`eslint-plugin-react-hooks@7` recommended-latest**가 세분화 룰로 제공(`static-components`/`use-memo`/`purity`/`immutability` 등). RC 플러그인은 제거됨.
- **eslint 10은 여전히 보류** — `eslint-config-next`가 끌어오는 transitive `eslint-plugin-react@7.37.5`가 eslint 10 비호환(`context.getFilename` 제거). **React Compiler와 무관**한 별개 차단 사유. 상류 지원 시 재개.
- 컴파일러 작동 재검증법: dev 빌드 후 `.next`에서 `react/compiler-runtime`/`useMemoCache` grep.
