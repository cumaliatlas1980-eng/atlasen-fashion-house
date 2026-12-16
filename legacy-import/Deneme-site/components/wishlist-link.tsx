"use client";

import Link from "next/link";
import { Heart } from "lucide-react";
import { useEffect, useState } from "react";

const STORAGE_KEY = "atlasen:wishlist:v1";
const CHANGE_EVENT = "atlasen:wishlist-change";

function readCount(): number {
  try {
    const parsed: unknown = JSON.parse(window.localStorage.getItem(STORAGE_KEY) ?? "[]");
    return Array.isArray(parsed) ? parsed.filter((value) => typeof value === "string").length : 0;
  } catch {
    return 0;
  }
}

export default function WishlistLink() {
  const [count, setCount] = useState(0);

  useEffect(() => {
    const sync = () => setCount(readCount());
    sync();
    window.addEventListener("storage", sync);
    window.addEventListener(CHANGE_EVENT, sync);
    return () => {
      window.removeEventListener("storage", sync);
      window.removeEventListener(CHANGE_EVENT, sync);
    };
  }, []);

  return (
    <Link className="header-wishlist" href="/wishlist" aria-label={`Favorilerim, ${count} kayıt`}>
      <span className="wishlist-icon-wrap">
        <Heart size={17} strokeWidth={1.7} />
        {count > 0 && <span className="wishlist-count">{count > 99 ? "99+" : count}</span>}
      </span>
      <span>FAVORİLER</span>
    </Link>
  );
}
