import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils";

// Primary "Contact Us" CTA with a periodic shine sweep (.btn-shine in globals.css).
export function ContactButton({
  className,
  children = "Contact Us",
  href = "/contact",
}: {
  className?: string;
  children?: React.ReactNode;
  href?: string;
}) {
  return (
    <Link
      href={href}
      className={cn(
        "btn-shine group inline-flex items-center justify-center gap-3 bg-[#E67E00] text-white px-8 py-4 font-bold uppercase text-sm tracking-widest hover:bg-[#d66c00] hover:-translate-y-0.5 hover:shadow-lg hover:shadow-[#E67E00]/30 transition-all",
        className,
      )}
    >
      {children}
      <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
    </Link>
  );
}
