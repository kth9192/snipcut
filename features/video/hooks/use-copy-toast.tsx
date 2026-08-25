import { useSystemStore } from "@/stores/systemStore";
import { CircleCheck } from "lucide-react";

export function useCopyToast() {
  const copyWithToast = async (writeTxt: string, message = "링크 복사됨") => {
    try {
      await navigator.clipboard.writeText(writeTxt);
      useSystemStore.getState().showToast(
        <div className="flex items-center gap-1">
          <CircleCheck className="size-4" />
          <span>{message}</span>
        </div>,
      );
    } catch (error) {
      console.error(error);
    }
  };

  return { copyWithToast };
}
