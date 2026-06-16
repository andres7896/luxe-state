"use client";

import { useOptimistic, useTransition } from "react";
import { Heart } from "lucide-react";
import { toggleFeaturedAction } from "@/lib/actions/property";

interface FavoriteButtonProps {
  propertyId: string;
  initialIsFeatured: boolean;
  className?: string;
  iconClassName?: string;
}

export function FavoriteButton({ 
  propertyId, 
  initialIsFeatured, 
  className = "",
  iconClassName = "w-5 h-5"
}: FavoriteButtonProps) {
  const [isPending, startTransition] = useTransition();
  const [optimisticIsFeatured, toggleOptimistic] = useOptimistic(
    initialIsFeatured,
    (state) => !state
  );

  const handleToggle = () => {
    // Optimistically update UI
    toggleOptimistic(null);
    
    // Call server action to update DB
    startTransition(async () => {
      try {
        await toggleFeaturedAction(propertyId);
      } catch (error) {
        console.error("Failed to toggle feature state:", error);
      }
    });
  };

  return (
    <button
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        handleToggle();
      }}
      disabled={isPending}
      className={`flex items-center justify-center transition-all ${className} ${isPending ? 'opacity-50 cursor-not-allowed' : ''}`}
      aria-label={optimisticIsFeatured ? "Remove from featured" : "Mark as featured"}
    >
      <Heart
        className={`transition-colors duration-300 ${iconClassName}`}
      />
    </button>
  );
}
