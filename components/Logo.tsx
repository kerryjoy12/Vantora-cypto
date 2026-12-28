import Image from "next/image";
import Link from "next/link";

export function BrandMark({ size = 32 }: { size?: number }) {
  return (
    <Image
      src="/images/vantora-mark.png"
      className="brand-mark"
      width={size}
      height={size}
      alt=""
      aria-hidden="true"
    />
  );
}

export function Brand({ href = "/", compact = false }: { href?: string; compact?: boolean }) {
  const content = (
    <Image
      src="/images/vantora-logo.png"
      className="brand-logo"
      width={720}
      height={200}
      alt={href ? "" : "VANTORA"}
      style={compact ? { height: 26 } : undefined}
    />
  );
  if (!href) return <span className="brand">{content}</span>;
  return (
    <Link href={href} className="brand" aria-label="VANTORA home">
      {content}
    </Link>
  );
}
