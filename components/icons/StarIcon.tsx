interface StarIconProps {
  className?: string;
}

export default function StarIcon({ className }: StarIconProps) {
  return (
    <span
      className={`material-symbols-rounded ${className || ''}`}
      style={{
        fontVariationSettings: '"FILL" 1, "wght" 400, "GRAD" 0, "opsz" 24',
      }}
      aria-hidden="true"
    >
      star
    </span>
  );
}
