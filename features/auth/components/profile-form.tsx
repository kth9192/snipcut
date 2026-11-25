"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { authClient } from "@/lib/auth-client";
import { useSystemStore } from "@/stores/systemStore";
import { CircleCheck } from "lucide-react";
import { useState } from "react";
import {
  BIO_MAX,
  NAME_MAX,
  NAME_MIN,
  ProfileUpdateSchema,
} from "../types/profile";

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
    const parsed = ProfileUpdateSchema.safeParse({
      name: value,
      description: bio,
    });

    if (!parsed.success) {
      setError(parsed.error.issues[0].message);
      return;
    }

    setIsPending(true);
    setError(null);
    const { error: updateError } = await authClient.updateUser(parsed.data);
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
        maxLength={NAME_MAX}
      />
      <p className="text-xs text-muted-foreground">
        공개 클립에 표시되는 이름이에요. {NAME_MIN}~{NAME_MAX}자.
      </p>

      <Label htmlFor="description" className="text-sm font-medium">
        소개
      </Label>
      <Textarea
        id="description"
        value={bio}
        onChange={(e) => setBio(e.target.value)}
        placeholder="소개를 입력하세요"
        maxLength={BIO_MAX}
        rows={3}
      />
      <p className="text-xs text-muted-foreground">
        프로필에 표시돼요. {BIO_MAX}자 이내.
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
