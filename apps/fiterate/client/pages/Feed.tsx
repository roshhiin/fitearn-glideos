import React, { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Play, Flame } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "../components/Dialog";
import { Button } from "../components/Button";
import { toast } from "../components/Toast";

type Recipe = {
  id: number;
  title_en: string;
  title_gu: string;
  title_hi: string;
  video_url: string;
  thumbnail_image: string;
  creator_name: string;
  creator_avatar: string;
  ingredients_list: string;
  calories: number;
  protein_carbs_fat: string;
  safety_rating: string;
  language_tag: string;
  created_at: string;
};

type UserProfile = {
  id: number;
  email: string;
  name: string;
  role: string;
  language_pref: string;
};

const SAFETY_COLORS: Record<string, string> = {
  Safe: "bg-success-weak text-success",
  Caution: "bg-warning-weak text-warning",
  Avoid: "bg-error-weak text-error",
};

function getEmbedUrl(url: string): string | null {
  if (!url) return null;
  const ytMatch = url.match(
    /(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/)([a-zA-Z0-9_-]+)/,
  );
  if (ytMatch) return `https://www.youtube.com/embed/${ytMatch[1]}`;
  return url;
}

export default function Feed() {
  const queryClient = useQueryClient();
  const [selectedRecipe, setSelectedRecipe] = useState<Recipe | null>(null);

  const { data: user } = useQuery<UserProfile | null>({
    queryKey: ["user"],
    queryFn: () => fetch("/app-api/user").then((r) => r.json()),
  });

  const lang = user?.language_pref || "EN";

  const {
    data: recipes = [],
    isLoading,
    error,
  } = useQuery<Recipe[]>({
    queryKey: ["recipes"],
    queryFn: () => fetch("/app-api/recipes").then((r) => r.json()),
  });

  function titleFor(recipe: Recipe) {
    if (lang === "GU" && recipe.title_gu) return recipe.title_gu;
    if (lang === "HI" && recipe.title_hi) return recipe.title_hi;
    return recipe.title_en;
  }

  async function handleDelete(id: number) {
    await fetch(`/app-api/recipes/${id}`, { method: "DELETE" });
    queryClient.invalidateQueries({ queryKey: ["recipes"] });
    setSelectedRecipe(null);
    toast("Recipe removed");
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-20">
        <p className="text-secondary">Loading recipes…</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center gap-3 py-20">
        <p className="text-secondary">Could not load the feed.</p>
        <Button
          variant="secondary"
          onClick={() =>
            queryClient.invalidateQueries({ queryKey: ["recipes"] })
          }
        >
          Retry
        </Button>
      </div>
    );
  }

  if (recipes.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center gap-4 py-20">
        <Flame className="size-12 text-secondary" />
        <p className="text-secondary text-sm">No recipes yet.</p>
        <p className="text-secondary text-xs">
          Be the first to share a healthy recipe.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6 py-6">
      {recipes.map((recipe) => (
        <div
          key={recipe.id}
          onClick={() => setSelectedRecipe(recipe)}
          className="cursor-pointer overflow-hidden rounded-lg border border-border bg-raised hover:bg-inset"
        >
          {/* Thumbnail */}
          <div className="relative aspect-video bg-inset">
            {recipe.thumbnail_image ? (
              <img
                src={recipe.thumbnail_image}
                alt={titleFor(recipe)}
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="flex h-full items-center justify-center">
                <Play className="size-12 text-secondary" />
              </div>
            )}
            {recipe.video_url && (
              <div className="absolute inset-0 flex items-center justify-center bg-background/30">
                <div className="flex items-center justify-center rounded-full bg-background/70 p-3">
                  <Play className="size-6 text-accent-fg" />
                </div>
              </div>
            )}
            {/* Safety badge */}
            <div className="absolute left-3 top-3">
              <span
                className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ${
                  SAFETY_COLORS[recipe.safety_rating] ||
                  "bg-inset text-secondary"
                }`}
              >
                {recipe.safety_rating}
              </span>
            </div>
          </div>

          {/* Card body */}
          <div className="p-4">
            {/* Creator row */}
            <div className="mb-3 flex items-center gap-3">
              <div className="flex size-9 items-center justify-center overflow-hidden rounded-full bg-inset text-xs font-semibold text-secondary">
                {recipe.creator_avatar ? (
                  <img
                    src={recipe.creator_avatar}
                    alt={recipe.creator_name}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  (recipe.creator_name || "?")[0].toUpperCase()
                )}
              </div>
              <span className="text-sm font-medium text-primary">
                {recipe.creator_name || "Anonymous"}
              </span>
            </div>

            {/* Title */}
            <h3 className="mb-2 text-base font-semibold text-primary">
              {titleFor(recipe)}
            </h3>

            {/* Macros + cals row */}
            <div className="flex flex-wrap items-center gap-3 text-xs text-secondary">
              {recipe.calories > 0 && (
                <span className="font-medium text-primary">
                  {recipe.calories} kcal
                </span>
              )}
              {recipe.protein_carbs_fat && (
                <span className="rounded-full bg-inset px-2 py-0.5">
                  {recipe.protein_carbs_fat}
                </span>
              )}
            </div>
          </div>
        </div>
      ))}

      {/* Detail dialog */}
      <Dialog
        open={!!selectedRecipe}
        onOpenChange={() => setSelectedRecipe(null)}
      >
        <DialogContent className="sm:max-w-lg">
          {selectedRecipe && (
            <>
              <DialogHeader>
                <DialogTitle>{titleFor(selectedRecipe)}</DialogTitle>
              </DialogHeader>
              <div className="space-y-4">
                {/* Video embed */}
                {getEmbedUrl(selectedRecipe.video_url) && (
                  <div className="aspect-video overflow-hidden rounded-md bg-inset">
                    <iframe
                      src={getEmbedUrl(selectedRecipe.video_url)!}
                      className="h-full w-full"
                      allowFullScreen
                      title={titleFor(selectedRecipe)}
                    />
                  </div>
                )}

                {/* Info grid */}
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <p className="text-xs text-secondary">Calories</p>
                    <p className="text-sm font-semibold text-primary">
                      {selectedRecipe.calories || "—"} kcal
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-secondary">Macros</p>
                    <p className="text-sm font-semibold text-primary">
                      {selectedRecipe.protein_carbs_fat || "—"}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-secondary">Language</p>
                    <p className="text-sm font-semibold text-primary">
                      {selectedRecipe.language_tag}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-secondary">Safety</p>
                    <span
                      className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ${
                        SAFETY_COLORS[selectedRecipe.safety_rating] ||
                        "bg-inset text-secondary"
                      }`}
                    >
                      {selectedRecipe.safety_rating}
                    </span>
                  </div>
                </div>

                {selectedRecipe.ingredients_list && (
                  <div>
                    <p className="mb-1 text-xs text-secondary">Ingredients</p>
                    <p className="whitespace-pre-wrap text-sm text-primary">
                      {selectedRecipe.ingredients_list}
                    </p>
                  </div>
                )}

                <div className="flex gap-2 pt-2">
                  {user?.name === selectedRecipe.creator_name && (
                    <Button
                      variant="secondary"
                      onClick={() => handleDelete(selectedRecipe.id)}
                    >
                      Delete
                    </Button>
                  )}
                </div>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
