"use client";

import { useState } from "react";
import { CircleCheck } from "lucide-react";
import { authClient } from "@/lib/authClient";
import { useSystemStore } from "@/stores/systemStore";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

const MIN = 2;
const MAX = 20;
const MAX_BIO = 160;

interface NicknameFormProps {
  name: string;
  description: string;
  onSaved: () => void;
}

export default function ProfileForm({
  name,
  description,
  onSaved,
}: NicknameFormProps) {
  const [value, setValue] = useState(name);
  const [error, setError] = useState<string | null>(null);
  const [bio, setBio] = useState(description);
  const [isPending, setIsPending] = useState(false);

  const handleSave = async () => {
    const trimmed = value.trim();
    const trimmedBio = bio.trim();
    if (trimmed.length < MIN || trimmed.length > MAX) {
      setError(`닉네임은 ${MIN}~${MAX}자로 입력해주세요`);
      return;
    }

    if (trimmedBio.length > MAX_BIO) {
      setError(`소개는 ${MAX_BIO}자 이내로 입력해주세요`);
      return;
    }

    setIsPending(true);
    setError(null);
    const { error: updateError } = await authClient.updateUser({
      name: trimmed,
      description: trimmedBio,
    });
    setIsPending(false);

    if (updateError) {
      setError("프로필 변경에 실패했어요. 잠시 후 다시 시도해주세요");
      return;
    }

    onSaved();
    useSystemStore.getState().showToast(
      <div className="flex items-center gap-1">
        <CircleCheck className="size-4" />
        <span>프로필이 변경됐어요</span>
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
      <Label htmlFor="nickname" className="text-sm font-medium">
        닉네임
      </Label>
      <Input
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

      <Label htmlFor="description" className="text-sm font-medium">
        소개
      </Label>
      <Textarea
        id="description"
        value={bio}
        onChange={(e) => setBio(e.target.value)}
        placeholder="소개를 입력하세요"
        maxLength={MAX_BIO}
        rows={3}
      />
      <p className="text-xs text-muted-foreground">
        프로필에 표시돼요. {MAX_BIO}자 이내.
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
