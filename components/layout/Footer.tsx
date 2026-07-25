import Link from "next/link";

export function Footer() {
  const creator = process.env.NEXT_PUBLIC_CREATOR_NAME || "LEGACY//SHIFT";

  return (
    <footer className="border-t border-[--border] bg-[--bg] py-8 px-4">
      <div className="max-w-7xl mx-auto">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 text-xs text-[--text-muted]">
          <div>
            <p className="font-mono text-[--cyan] text-sm mb-2">LEGACY//SHIFT</p>
            <p>
              An interactive simulation and creative experiment. Not a scientific
              survey or claim about private opinions.
            </p>
          </div>
          <div className="flex flex-col gap-1">
            <Link href="/methodology" className="hover:text-[--text] transition-colors">
              Methodology
            </Link>
            <Link href="/methodology#download" className="hover:text-[--text] transition-colors">
              Data Download
            </Link>
            <Link href="/methodology#disclosure" className="hover:text-[--text] transition-colors">
              Simulation Disclosure
            </Link>
          </div>
          <div className="text-right sm:text-right">
            <p>Generated July 24, 2026</p>
            <p className="mt-1">{creator}</p>
            <p className="mt-2 text-[--text-dim]">
              Public-figure nodes are AI-generated simulations, not authentic
              statements.
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}
