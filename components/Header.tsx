import Image from "next/image";
import Link from "next/link";

export default function Header() {
  return (
    <header className="site-header">
      <Link href="/" className="brand" aria-label="deployscience labs home">
        <Image
          src="/images/logo.png"
          alt="deployscience labs mark"
          width={28}
          height={28}
          priority
        />
        <span>deployscience labs</span>
      </Link>
    </header>
  );
}
