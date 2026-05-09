import Link from "next/link";

type Crumb = { label: string; href?: string };

export default function Breadcrumb({ crumbs }: { crumbs: Crumb[] }) {
  return (
    <nav className="flex items-center gap-1.5 text-sm text-steel mb-6">
      {crumbs.map((crumb, i) => (
        <span key={i} className="flex items-center gap-1.5">
          {i > 0 && <span className="text-teal">/</span>}
          {crumb.href ? (
            <Link href={crumb.href} className="hover:text-navy transition-colors">
              {crumb.label}
            </Link>
          ) : (
            <span className="text-navy font-medium">{crumb.label}</span>
          )}
        </span>
      ))}
    </nav>
  );
}
