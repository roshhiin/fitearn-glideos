import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useQueryClient } from "@tanstack/react-query";
import {
  FormItem,
  FormLabel,
  FormControl,
  FormDescription,
} from "../components/Form";
import { Input } from "../components/Input";
import { Textarea } from "../components/Textarea";
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "../components/Select";
import { Button } from "../components/Button";
import { toast } from "../components/Toast";

export default function Create() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const [titleEn, setTitleEn] = useState("");
  const [titleGu, setTitleGu] = useState("");
  const [titleHi, setTitleHi] = useState("");
  const [videoUrl, setVideoUrl] = useState("");
  const [thumbnailUrl, setThumbnailUrl] = useState("");
  const [ingredients, setIngredients] = useState("");
  const [calories, setCalories] = useState("");
  const [macros, setMacros] = useState("");
  const [safetyRating, setSafetyRating] = useState("Safe");
  const [languageTag, setLanguageTag] = useState("EN");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");

    if (!titleEn.trim() && !titleGu.trim() && !titleHi.trim()) {
      setError("At least one title is required.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/app-api/recipes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title_en: titleEn.trim(),
          title_gu: titleGu.trim(),
          title_hi: titleHi.trim(),
          video_url: videoUrl.trim(),
          thumbnail_image: thumbnailUrl.trim(),
          ingredients_list: ingredients.trim(),
          calories: calories ? parseInt(calories) : 0,
          protein_carbs_fat: macros.trim(),
          safety_rating: safetyRating,
          language_tag: languageTag,
        }),
      });

      if (!res.ok) throw new Error("Failed to create recipe");

      queryClient.invalidateQueries({ queryKey: ["recipes"] });
      toast.success("Recipe published");
      navigate("/");
    } catch {
      setError("Could not publish recipe. Try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="mx-auto max-w-lg py-6">
      <h1 className="mb-6 text-2xl font-semibold tracking-tight text-primary">
        Create Recipe
      </h1>

      <form onSubmit={handleSubmit}>
        <div className="space-y-6">
          {/* Titles section */}
          <div>
            <h2 className="mb-3 text-lg font-semibold text-primary">Titles</h2>
            <div className="space-y-4">
              <FormItem>
                <FormLabel>English Title *</FormLabel>
                <FormControl>
                  <Input
                    value={titleEn}
                    onChange={(e) => setTitleEn(e.target.value)}
                    placeholder="Spicy paneer salad"
                  />
                </FormControl>
              </FormItem>
              <FormItem>
                <FormLabel>Gujarati Title</FormLabel>
                <FormControl>
                  <Input
                    value={titleGu}
                    onChange={(e) => setTitleGu(e.target.value)}
                    placeholder="મસાલેદાર પનીર સલાડ"
                  />
                </FormControl>
              </FormItem>
              <FormItem>
                <FormLabel>Hindi Title</FormLabel>
                <FormControl>
                  <Input
                    value={titleHi}
                    onChange={(e) => setTitleHi(e.target.value)}
                    placeholder="मसालेदार पनीर सलाद"
                  />
                </FormControl>
              </FormItem>
            </div>
          </div>

          {/* Media section */}
          <div>
            <h2 className="mb-3 text-lg font-semibold text-primary">Media</h2>
            <div className="space-y-4">
              <FormItem>
                <FormLabel>Video URL</FormLabel>
                <FormControl>
                  <Input
                    value={videoUrl}
                    onChange={(e) => setVideoUrl(e.target.value)}
                    placeholder="https://youtube.com/watch?v=..."
                  />
                </FormControl>
                <FormDescription>YouTube or MP4 link</FormDescription>
              </FormItem>
              <FormItem>
                <FormLabel>Thumbnail Image URL</FormLabel>
                <FormControl>
                  <Input
                    value={thumbnailUrl}
                    onChange={(e) => setThumbnailUrl(e.target.value)}
                    placeholder="https://example.com/thumb.jpg"
                  />
                </FormControl>
              </FormItem>
            </div>
          </div>

          {/* Nutrition section */}
          <div>
            <h2 className="mb-3 text-lg font-semibold text-primary">
              Nutrition
            </h2>
            <div className="space-y-4">
              <FormItem>
                <FormLabel>Ingredients</FormLabel>
                <FormControl>
                  <Textarea
                    value={ingredients}
                    onChange={(e) => setIngredients(e.target.value)}
                    placeholder="Paneer 200g, bell peppers, spinach, olive oil..."
                    rows={3}
                  />
                </FormControl>
              </FormItem>
              <div className="grid grid-cols-2 gap-4">
                <FormItem>
                  <FormLabel>Calories</FormLabel>
                  <FormControl>
                    <Input
                      type="number"
                      value={calories}
                      onChange={(e) => setCalories(e.target.value)}
                      placeholder="350"
                    />
                  </FormControl>
                </FormItem>
                <FormItem>
                  <FormLabel>Macros (P | C | F)</FormLabel>
                  <FormControl>
                    <Input
                      value={macros}
                      onChange={(e) => setMacros(e.target.value)}
                      placeholder="25g P | 40g C | 10g F"
                    />
                  </FormControl>
                </FormItem>
              </div>
            </div>
          </div>

          {/* Meta section */}
          <div>
            <h2 className="mb-3 text-lg font-semibold text-primary">Details</h2>
            <div className="grid grid-cols-2 gap-4">
              <FormItem>
                <FormLabel>Safety Rating</FormLabel>
                <FormControl>
                  <Select value={safetyRating} onValueChange={setSafetyRating}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Safe">Safe</SelectItem>
                      <SelectItem value="Caution">Caution</SelectItem>
                      <SelectItem value="Avoid">Avoid</SelectItem>
                    </SelectContent>
                  </Select>
                </FormControl>
              </FormItem>
              <FormItem>
                <FormLabel>Recipe Language</FormLabel>
                <FormControl>
                  <Select value={languageTag} onValueChange={setLanguageTag}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="EN">English</SelectItem>
                      <SelectItem value="GU">Gujarati</SelectItem>
                      <SelectItem value="HI">Hindi</SelectItem>
                    </SelectContent>
                  </Select>
                </FormControl>
              </FormItem>
            </div>
          </div>

          {error && <p className="text-sm text-error">{error}</p>}

          <Button type="submit" isLoading={submitting} className="w-full">
            Publish Recipe
          </Button>
        </div>
      </form>
    </div>
  );
}
