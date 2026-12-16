"use client";

import { useEffect, useState } from "react";
import { Heart } from "lucide-react";

const STORAGE_KEY = "atlasen:wishlist:v1";
const CHANGE_EVENT = "atlasen:wishlist-change";

function readWishlist(): string[] {
  try {
    const parsed: unknown = JSON.parse(window.localStorage.getItem(STORAGE_KEY) ?? "[]");
    return Array.isArray(parsed)
      ? parsed.filter((value): value is string => typeof value === "string").slice(0, 250)
      : [];
  } catch {
    return [];
  }
}

export default function WishlistButton({
  slug,
  className = ""
}: {
  slug: string;
  className?: string;
}) {
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    const sync = () => setSaved(readWishlist().includes(slug));
    sync();
    window.addEventListener("storage", sync);
    window.addEventListener(CHANGE_EVENT, sync);
    return () => {
      window.removeEventListener("storage", sync);
      window.removeEventListener(CHANGE_EVENT, sync);
    };
  }, [slug]);

  function toggleSaved() {
    const current = readWishlist();
    const next = current.includes(slug)
      ? current.filter((item) => item !== slug)
      : [...current, slug].slice(-250);

    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      setSaved(next.includes(slug));
      window.dispatchEvent(new Event(CHANGE_EVENT));
    } catch {
      // Private browsing or storage restrictions should not break navigation.
      setSaved(false);
    }
  }

  return (
    <button
      type="button"
      className={`wishlist-button ${saved ? "is-saved" : ""} ${className}`.trim()}
      aria-label={saved ? "Favorilerden çıkar" : "Favorilere ekle"}
      aria-pressed={saved}
      title={saved ? "Favorilerden çıkar" : "Favorilere ekle"}
      onClick={toggleSaved}
    >
      <Heart size={17} strokeWidth={1.6} fill={saved ? "currentColor" : "none"} />
    </button>
  );
}
