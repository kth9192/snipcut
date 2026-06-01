# 현대화 구현 계획

> 기준 문서: `research.md` | 작업 규칙: `rules.md` | 완료 이력: `done.md`

---

## 리스크 잔존 항목

| 항목 | 상태 |
|------|------|
| `react-spinners` React 19 peerDep 경고 | 런타임 이상 없음, 공식 업데이트 대기 |
| `prisma db push` 미실행 | DATABASE_URL 설정 후 실행 필요 |
| `logout` 순서 (`deleteTmpUserData` → `signOut`) | cascade 삭제 후 signOut 에러 가능 — DB 연결 후 확인 필요 |
