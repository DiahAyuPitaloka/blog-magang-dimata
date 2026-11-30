"use client";

import { useState } from "react";

interface AuthorAvatarProps {
  size?: "xs" | "sm" | "md" | "lg";
  className?: string;
}

export default function AuthorAvatar({
  size = "sm",
  className = "",
}: AuthorAvatarProps) {
  const [imgError, setImgError] = useState(false);

  const sizeClasses = {
    xs: "h-6 w-6 text-[10px] rounded-full",
    sm: "h-8 w-8 text-xs rounded-full",
    md: "h-9 w-9 text-xs rounded-full",
    lg: "h-16 w-16 text-xl rounded-2xl",
  }[size];

  if (imgError) {
    return (
      <div
        className={`flex shrink-0 items-center justify-center bg-gradient-to-br from-indigo-600 to-violet-600 font-bold text-white ${sizeClasses} ${className}`}
      >
        DA
      </div>
    );
  }

  return (
    <img
      src="/images/profile.jpg"
      alt="Diah Ayu"
      onError={() => setImgError(true)}
      className={`shrink-0 object-cover ${sizeClasses} ${className}`}
    />
  );
}