import { initials, type StampTone, stampTone } from "@/lib/staff/people";
import { cn } from "@/lib/utils";

const TONES: Record<StampTone, string> = {
  "ink-green": "bg-ink-green-tint text-ink-green",
  seal: "bg-seal-tint text-seal",
  leaf: "bg-leaf-tint text-leaf",
  brick: "bg-brick-tint text-brick",
  turmeric: "bg-turmeric-tint text-turmeric",
};

const SIZES = {
  sm: "size-9 text-[0.85rem]",
  md: "size-12 text-[1.05rem]",
  lg: "size-20 text-[1.75rem]",
} as const;

type StaffAvatarProps = {
  id: string;
  name: string;
  size?: keyof typeof SIZES;
  className?: string;
};

/** Initials in a small rubber-stamp circle, coloured stably per person. */
export function StaffAvatar({
  id,
  name,
  size = "md",
  className,
}: StaffAvatarProps) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "relative inline-grid shrink-0 place-items-center rounded-full font-display font-semibold",
        TONES[stampTone(id)],
        SIZES[size],
        className,
      )}
    >
      <span className="absolute inset-[3px] rounded-full border border-dashed border-current opacity-35" />
      {initials(name)}
    </span>
  );
}
