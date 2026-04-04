"use client";

import { useState, useTransition, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Flame, Leaf, Baby, AlertTriangle, Check, Loader2 } from "lucide-react";
import { updatePreferences } from "@/app/actions/support";
import { createClient } from "@/lib/supabase/client";

const spiceLevels = [
  { value: "mild", label: "Mild", emoji: "🌶️" },
  { value: "medium", label: "Medium", emoji: "🌶️🌶️" },
  { value: "hot", label: "Hot", emoji: "🌶️🌶️🌶️" },
  { value: "extra_hot", label: "Extra Hot", emoji: "🌶️🌶️🌶️🌶️" },
];

const proteins = [
  { value: "beef", label: "Beef" },
  { value: "chicken", label: "Chicken" },
  { value: "pork", label: "Pork" },
  { value: "vegetarian", label: "Vegetarian" },
  { value: "vegan", label: "Vegan" },
];

const commonAllergens = [
  "Gluten", "Dairy", "Eggs", "Soy", "Tree Nuts", "Peanuts", "Shellfish", "Sesame",
];

export default function PreferencesPage() {
  const [isPending, startTransition] = useTransition();
  const [loaded, setLoaded] = useState(false);
  const [spice, setSpice] = useState("medium");
  const [selectedProteins, setSelectedProteins] = useState<string[]>([]);
  const [allergens, setAllergens] = useState<string[]>([]);
  const [kidFriendly, setKidFriendly] = useState(false);
  const [autoFill, setAutoFill] = useState(true);
  const [saved, setSaved] = useState(false);

  // Load existing preferences from Supabase on mount
  useEffect(() => {
    async function load() {
      const supabase = createClient();
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;
      const { data } = await supabase
        .from("user_preferences")
        .select("*")
        .eq("user_id", user.id)
        .single();
      if (data) {
        setSpice(data.spice_preference ?? "medium");
        setSelectedProteins(data.protein_preferences ?? []);
        setAllergens(data.allergen_exclusions ?? []);
        setKidFriendly(data.is_kid_friendly_mode ?? false);
        setAutoFill(data.auto_fill_enabled ?? true);
      }
      setLoaded(true);
    }
    load();
  }, []);

  function toggleProtein(val: string) {
    setSelectedProteins((prev) =>
      prev.includes(val) ? prev.filter((p) => p !== val) : [...prev, val]
    );
  }

  function toggleAllergen(val: string) {
    setAllergens((prev) =>
      prev.includes(val) ? prev.filter((a) => a !== val) : [...prev, val]
    );
  }

  function handleSave() {
    setSaved(false);
    startTransition(async () => {
      await updatePreferences({
        spicePreference: spice,
        proteinPreferences: selectedProteins,
        allergenExclusions: allergens,
        isKidFriendlyMode: kidFriendly,
        autoFillEnabled: autoFill,
      });
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
    });
  }

  if (!loaded) {
    return (
      <div className="flex items-center justify-center py-16">
        <Loader2 className="h-6 w-6 animate-spin text-warm-400" />
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-warm-900">Your Taste Profile</h1>
        <p className="mt-1 text-sm text-warm-500">
          Tell us what you love (and what to avoid) — we&apos;ll make sure every box is perfect for you
        </p>
      </div>

      {/* Spice */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Flame className="h-5 w-5 text-red-500" /> Spice Preference
          </CardTitle>
          <CardDescription>From mild to fire — we pair our four Mama&apos;s Salsas to match</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-3">
            {spiceLevels.map((level) => (
              <button
                key={level.value}
                onClick={() => setSpice(level.value)}
                className={`flex items-center gap-2 rounded-lg border px-4 py-2 text-sm font-medium transition ${
                  spice === level.value
                    ? "border-brand-500 bg-brand-500/10 text-brand-400"
                    : "border-warm-200 text-warm-600 hover:border-warm-300"
                }`}
              >
                <span>{level.emoji}</span>
                {level.label}
                {spice === level.value && <Check className="h-4 w-4" />}
              </button>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Protein */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Leaf className="h-5 w-5 text-green-500" /> Protein Preferences
          </CardTitle>
          <CardDescription>Pick your favorites and Chef&apos;s Picks will prioritize them in your box</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-3">
            {proteins.map((p) => (
              <button
                key={p.value}
                onClick={() => toggleProtein(p.value)}
                className={`flex items-center gap-2 rounded-lg border px-4 py-2 text-sm font-medium transition ${
                  selectedProteins.includes(p.value)
                    ? "border-brand-500 bg-brand-500/10 text-brand-400"
                    : "border-warm-200 text-warm-600 hover:border-warm-300"
                }`}
              >
                {p.label}
                {selectedProteins.includes(p.value) && <Check className="h-4 w-4" />}
              </button>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Allergens */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <AlertTriangle className="h-5 w-5 text-amber-500" /> Allergen Exclusions
          </CardTitle>
          <CardDescription>Your safety matters. Excluded allergens are strictly enforced in every box and auto-fill.</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-3">
            {commonAllergens.map((a) => (
              <button
                key={a}
                onClick={() => toggleAllergen(a)}
                className={`flex items-center gap-2 rounded-lg border px-4 py-2 text-sm font-medium transition ${
                  allergens.includes(a)
                    ? "border-red-500 bg-red-500/15 text-red-400"
                    : "border-warm-200 text-warm-600 hover:border-warm-300"
                }`}
              >
                {a}
                {allergens.includes(a) && <Check className="h-4 w-4" />}
              </button>
            ))}
          </div>
          {allergens.length > 0 && (
            <p className="mt-3 text-sm text-red-600">
              Items containing {allergens.join(", ")} will be excluded from your box and auto-fill suggestions.
            </p>
          )}
        </CardContent>
      </Card>

      {/* Toggles */}
      <Card>
        <CardHeader><CardTitle>Additional Settings</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between rounded-lg border border-warm-200 p-4">
            <div className="flex items-center gap-3">
              <Baby className="h-5 w-5 text-blue-500" />
              <div>
                <p className="font-medium text-warm-900">Kid-Friendly Mode</p>
                <p className="text-sm text-warm-500">Only suggest mild, kid-approved options</p>
              </div>
            </div>
            <button
              onClick={() => setKidFriendly(!kidFriendly)}
              className={`relative h-6 w-11 rounded-full transition ${kidFriendly ? "bg-brand-600" : "bg-warm-200"}`}
            >
              <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition ${kidFriendly ? "left-5.5" : "left-0.5"}`} />
            </button>
          </div>
          <div className="flex items-center justify-between rounded-lg border border-warm-200 p-4">
            <div className="flex items-center gap-3">
              <Check className="h-5 w-5 text-green-500" />
              <div>
                <p className="font-medium text-warm-900">Auto-Fill Enabled</p>
                <p className="text-sm text-warm-500">Let Chef&apos;s Picks fill empty slots based on your preferences</p>
              </div>
            </div>
            <button
              onClick={() => setAutoFill(!autoFill)}
              className={`relative h-6 w-11 rounded-full transition ${autoFill ? "bg-brand-600" : "bg-warm-200"}`}
            >
              <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition ${autoFill ? "left-5.5" : "left-0.5"}`} />
            </button>
          </div>
        </CardContent>
      </Card>

      <Button size="lg" onClick={handleSave} disabled={isPending}>
        {isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : saved ? <Check className="h-4 w-4" /> : null}
        {isPending ? "Saving..." : saved ? "Saved!" : "Save Preferences"}
      </Button>
    </div>
  );
}
