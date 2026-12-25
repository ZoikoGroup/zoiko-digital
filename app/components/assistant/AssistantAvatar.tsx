import Image from "next/image";

export default function AssistantAvatar({ size }: { size: number }) {
  return (
    <Image
      src="/images/icon.png"
      alt=""
      width={size}
      height={size}
      className="shrink-0 rounded-[28%]"
      style={{ width: size, height: size }}
    />
  );
}
