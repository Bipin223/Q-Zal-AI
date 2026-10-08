import { useState } from "react";
import { Star } from "lucide-react";
import {
  useFavorites,
  toggleFavorite,
  favoriteSignature,
} from "../lib/favorites";
export default function FavoriteButton({
  item,
  label = "Favorite",
  className = "",
  onError,
}) {
  const { items, loading } = useFavorites(),
    [busy, setBusy] = useState(false);
  const saved = items.some(
    (row) => favoriteSignature(row) === favoriteSignature(item),
  );
  async function toggle() {
    if (busy || loading) return;
    setBusy(true);
    try {
      await toggleFavorite(item);
    } catch (error) {
      onError?.(error.message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <button
      type="button"
      className={`favorite-action ${saved ? "is-saved" : ""} ${className}`}
      aria-label={
        saved
          ? `Unfavorite ${label.toLowerCase()}`
          : `Favorite ${label.toLowerCase()}`
      }
      title={saved ? "Remove favorite" : "Save to Favorites"}
      aria-pressed={saved}
      disabled={busy || loading || !item?.text?.trim()}
      data-hover-activate="false"
      onClick={toggle}
    >
      <Star aria-hidden="true" />
      <span>{label}</span>
    </button>
  );
}
