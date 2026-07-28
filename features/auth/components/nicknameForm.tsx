"use client";

import { useState } from "react";
import { CircleCheck } from "lucide-react";
import { authClient } from "@/lib/authClient";
import { useSystemStore } from "@/stores/systemStore";
import { Button } from "@/components/ui/button";

const MIN = 2;
const MAX = 20;

interface NicknameFormProps {
  name: string;
  onSaved: () => void;
}

export default function NicknameForm({ name, onSaved }: NicknameFormProps) {
  const [value, setValue] = useState(name);
  const [error, setError] = useState<string | null>(null);
  const [isPending, setIsPending] = useState(false);

  const handleSave = async () => {
    const trimmed = value.trim();
    if (trimmed.length < MIN || trimmed.length > MAX) {
      setError(`닉네임은 ${MIN}~${MAX}자로 입력해주세요`);
      return;
    }

    setIsPending(true);
    setError(null);
    const { error: updateError } = await authClient.updateUser({
      name: trimmed,
    });
    setIsPending(false);

    if (updateError) {
      setError("닉네임 변경에 실패했어요. 잠시 후 다시 시도해주세요");
      return;
    }

    onSaved();
    useSystemStore.getState().showToast(
      <div className="flex items-center gap-1">
        <CircleCheck className="size-4" />
        <span>닉네임이 변경됐어요</span>
      </div>,
    );
  };

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        if (!isPending) handleSave();
      }}
      className="flex flex-col gap-2"
    >
      <label htmlFor="nickname" className="text-sm font-medium">
        닉네임
      </label>
      <input
        id="nickname"
        type="text"
        value={value}
        onChange={(e) => setValue(e.target.value)}
        placeholder="닉네임을 입력하세요"
        maxLength={MAX}
        autoFocus
        className="h-11 w-full rounded-lg border border-input bg-background px-4 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      />
      <p className="text-xs text-muted-foreground">
        공개 클립에 표시되는 이름이에요. {MIN}~{MAX}자.
      </p>
      {error && <p className="text-sm text-destructive">{error}</p>}
      <div className="mt-2">
        <Button type="submit" disabled={isPending}>
          {isPending ? "저장 중…" : "저장"}
        </Button>
      </div>
    </form>
  );
}
