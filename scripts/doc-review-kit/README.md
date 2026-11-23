# doc-review kit

모델이 **자기가 쓴 주장을 근거와 대조하고 기록을 남기기 전에는 턴을 끝내지 못하게** 하는 완료 게이트.
스택·언어·문서 배치를 모른다. git 저장소이기만 하면 된다.

snipcut에서 추렸다. 그쪽의 `docs-check.mjs`(28KB)·`design-check.mjs`(20KB)는 그 저장소의
문서 이름과 Tailwind 토큰에 박혀 있어 빼고, 스택을 모르는 부분만 가져왔다.

## 설치

1. 네 파일을 저장소 루트 기준 같은 경로에 둔다.

   ```
   scripts/doc-review-check.mjs
   .agents/skills/doc-review/SKILL.md
   .claude/settings.json     ← 이미 있으면 hooks 항목만 합친다
   .codex/hooks.json         ← Codex 안 쓰면 버린다
   ```

2. `.gitignore`에 한 줄. 검토 기록은 현재 작업본에만 유효하다.

   ```
   /.doc-review/
   ```

3. `AGENTS.md`(또는 `CLAUDE.md`)에 한 줄. **이게 없으면 모델이 절차를 안 읽는다.**

   ```
   **문서·코드 변경 후 완료 전** `.agents/skills/doc-review/SKILL.md`로 변경된 주장·주석을
   검토하고 검토 기록 JSON을 `node scripts/doc-review-check.mjs --record`에 표준 입력으로 넘긴다.
   ```

4. 그 저장소에 정적 검사가 있으면 `doc-review-check.mjs`의 `CHECKS` 배열에 경로를 넣는다.
   비워 두면 게이트는 검토 기록만 본다. 없는 경로는 건너뛴다.

   ```js
   const CHECKS = ["scripts/lint-docs.mjs"];
   ```

   각 스크립트는 `--all`을 받고 위반 시 0이 아닌 코드로 끝나야 한다.

## 실측 (빈 git 저장소에서 확인)

| 상황 | 결과 |
| --- | --- |
| `--start` — 기준 HEAD 기록 | 통과. 기존 기준은 안 덮는다 |
| 편집 없는 턴의 `--stop` | 통과. 질문 턴이 안 막힌다 |
| 편집 후 검토 기록 없이 `--stop` | **exit 2로 차단** |
| 필드를 안 채운 템플릿으로 `--verify` | **거부** — 빈 `scope`에서 멈춘다 |
| 채운 기록으로 `--verify` → `--stop` | 통과. receipt 생성 |
| 근거 필드 없이 `--record` | **거부** — 빈 `scope`에서 멈춘다 |
| `files`를 빠뜨리고 `--record` | **거부** — `빠짐: ["a.md"]`처럼 고칠 목록을 보여 준다 |
| 채운 기록으로 `--record` → `--stop` | 통과. review.json·receipt를 한 번에 생성 (2026-11-23) |
| 검증 뒤 파일을 또 고치고 `--stop` | 알림만 (아래 한계) |

## 한계

- **편집 훅을 거치지 않은 변경은 못 막는다.** 게이트는 `Edit`/`Write` 훅이 남긴
  `.doc-review/touched.json`이 있는 턴에만 건다. 모델이 셸로 파일을 고치면 알림 한 줄로 끝난다.
  질문 턴이 남의 작업 중 파일 때문에 막히는 걸 피하려고 일부러 이렇게 좁힌 것이다.
- **내용의 진위는 보증하지 않는다.** 검토 기록은 모델의 판단이고, 이 도구는 *기록이 현재
  파일 상태와 일치하는지*만 해시로 본다. 근거 없이 그럴듯하게 채우면 통과한다.
- 기준이 커밋 기반이라 **새 작업본에서는 편집 전에 `--start`**가 돌아야 한다. SessionStart 훅이
  그 일을 하는데, 훅이 안 붙는 환경에서는 손으로 친다.
- Windows/git-bash에서 확인했다. `--stop`은 stdin을 읽으므로 손으로 부를 땐 `echo '{}' |`를 붙인다.

## 이 저장소에서의 위치

`scripts/doc-review-check.mjs`의 **일반화 분기**다. 복사본이 아니다 — 루트본은 `CHECKS`가
`docs-check.mjs`·`design-check.mjs`로 고정돼 있고, 이쪽은 비어 있다. 그 한 곳만 다르다.

⚠️ **게이트 로직을 고치면 두 곳에 적용해야 한다.** 이 비용을 알고 들인 사본이다.
루트본이 정본이고, 이 kit은 밖으로 내보낼 때 맞춰 가져간다.
