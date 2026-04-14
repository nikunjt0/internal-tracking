export function AvatarCircle({
  name,
  color,
  size = 32,
}: {
  name: string;
  color: string;
  size?: number;
}) {
  const initial = (name?.trim()?.[0] ?? "?").toUpperCase();
  return (
    <div
      className="flex items-center justify-center rounded-full text-white font-medium"
      style={{
        width: size,
        height: size,
        backgroundColor: color,
        fontSize: Math.floor(size * 0.45),
      }}
      aria-label={name}
      title={name}
    >
      {initial}
    </div>
  );
}
