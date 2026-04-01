interface StarIconProps {
  className?: string;
}

export default function StarIcon({ className }: StarIconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      className={className}
      aria-hidden="true"
    >
      {/* 圆润饱满的星星 - 基于 Material Symbols Rounded 的 star 轮廓风格 */}
      <path d="M12 4.5c.4 0 .9.9 1.4 2 .2.5.5.9.6 1.1.2.2.4.3.9.4l2.2.3c1.2.1 1.5.5.9 1.4-.2.2-.5.7-.9 1.2-.4.5-.8 1-1 1.1-.2.2-.3.5-.2 1.1l.4 2.2c.2 1.1-.1 1.4-1.2 1-.5-.2-1.1-.6-1.5-.8-.4-.2-.7-.4-.9-.4s-.5.2-.9.4c-.4.2-1 .6-1.5.8-1.1.4-1.4 0-1.2-1l.4-2.2c.1-.6 0-.9-.2-1.1-.2-.1-.6-.6-1-1.1-.4-.5-.7-1-.9-1.2-.6-.9-.3-1.3.9-1.4l2.2-.3c.5-.1.7-.2.9-.4.1-.2.4-.6.6-1.1.5-1.1 1-2 1.4-2z" />
    </svg>
  );
}
