import Link from "next/link";
import { Music2, Flame, User } from "lucide-react";

export default function Navbar() {
  return (
    <nav className="bg-navy text-white px-6 py-4 flex items-center justify-between">
      <Link href="/" className="flex items-center gap-2 font-medium text-lg tracking-tight">
        <Music2 size={20} className="text-teal" />
        <span>Cadently</span>
      </Link>
      <div className="flex items-center gap-5 text-sm text-teal">
        <span className="flex items-center gap-1.5">
          <Flame size={16} />
          3 day streak
        </span>
        <span className="flex items-center gap-1.5 cursor-pointer hover:text-white transition-colors">
          <User size={16} />
          Sign in
        </span>
      </div>
    </nav>
  );
}
