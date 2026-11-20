import CustomSpinner from "@/components/spinner";

// 데이터를 기다리는 동안 보이는 화면이다. 예전엔 `<div>loading</div>` 글자뿐이었다.
// `(public)` 그룹 안에서 옮길 때는 이 경계가 다시 뜨지 않아 `(public)/loading.tsx`가 같은 화면을 다시 낸다.
// ⚠️ 루트에 이 파일이 있으면 응답이 먼저 흘러 나가서, 페이지가 나중에 `notFound()`를
// 불러도 상태 코드가 200으로 남는 것으로 보인다(가설, 2026-11-18 — `/clip/99999999` 200).
// `noindex`가 붙어 검색 노출 피해는 없어 지우지 않고 스피너로만 바꿨다.
function Loading() {
  return (
    <div className="flex flex-1 items-center justify-center py-24">
      <CustomSpinner className="text-muted-foreground" />
    </div>
  );
}

export default Loading;
