import type { Route } from "next";

export type GnbNav = { href: Route; label: string };

export const MY_CONTENT_LINKS: GnbNav[] = [
  { href: "/me/clips", label: "내 클립" },
  {
    href: "/me/liked",
    label: "좋아한 클립",
  },
  {
    href: "/me/bookmarked",
    label: "북마크",
  },
];

export const PROFILE_LINK: GnbNav = { href: "/me", label: "내 프로필" };

export const ACCOUNT_LINK: GnbNav = {
  href: "/me#account",
  label: "구글 계정 연결",
};
