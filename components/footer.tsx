import { BRAND_NAME } from "@/lib/brand";
import Link from "next/link";

function Footer() {
  return (
    <footer className="border-t border-border bg-card text-card-foreground">
      <div className="mx-auto flex w-full max-w-7xl flex-col gap-4 px-4 py-10 text-sm sm:flex-row sm:items-center sm:justify-between lg:px-8">
        <p className="text-card-foreground/60">© 2026 {BRAND_NAME}</p>
        <nav className="flex items-center gap-6">
          <Link
            href="/privacy"
            className="text-card-foreground/80 transition-colors hover:text-card-foreground"
          >
            개인정보처리방침
          </Link>
          <Link
            href="/terms"
            className="text-card-foreground/80 transition-colors hover:text-card-foreground"
          >
            이용약관
          </Link>
          <a
            href="mailto:kth9193@gmail.com"
            className="text-card-foreground/80 transition-colors hover:text-card-foreground"
          >
            문의
          </a>
        </nav>
      </div>
    </footer>
  );
}

export default Footer;
