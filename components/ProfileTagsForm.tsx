"use client";

import { useState, useTransition } from "react";
import { updateProfileDetails } from "@/lib/actions/profile";
import { PERSONALITY_TAGS } from "@/lib/personality-tags";
import { TASTELIST_COVER_COLOR_NAMES, TASTELIST_COVER_COLORS } from "@/lib/tastelist-colors";

export default function ProfileTagsForm({
  bio: initialBio,
  profileColor: initialColor,
  personalityTags: initialPersonalityTags,
  customTags: initialCustomTags,
}: {
  bio: string | null;
  profileColor: string;
  personalityTags: string[];
  customTags: string[];
}) {
  const [bio, setBio] = useState(initialBio ?? "");
  const [color, setColor] = useState(initialColor);
  const [personalityTags, setPersonalityTags] = useState<string[]>(initialPersonalityTags);
  const [customTagsText, setCustomTagsText] = useState(initialCustomTags.join(", "));
  const [isPending, startTransition] = useTransition();
  const [message, setMessage] = useState<string | null>(null);

  const customTagsCount = customTagsText
    .split(",")
    .map((t) => t.trim())
    .filter(Boolean).length;
  const total = personalityTags.length + customTagsCount;

  function toggleTag(key: string) {
    setPersonalityTags((prev) => (prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key]));
  }

  function submit() {
    setMessage(null);
    const fd = new FormData();
    fd.set("bio", bio);
    fd.set("profileColor", color);
    fd.set("customTags", customTagsText);
    personalityTags.forEach((t) => fd.append("personalityTags", t));

    startTransition(async () => {
      try {
        await updateProfileDetails(fd);
        setMessage("Perfil actualizado. 🎉");
      } catch (err) {
        setMessage(err instanceof Error ? err.message : "Error al guardar");
      }
    });
  }

  return (
    <div className="flex flex-col gap-4">
      <div>
        <label className="text-xs font-bold text-ink-soft">Bio</label>
        <textarea
          value={bio}
          onChange={(e) => setBio(e.target.value)}
          rows={2}
          maxLength={200}
          placeholder="Cuéntanos algo de ti"
          className="input mt-1"
        />
      </div>

      <div>
        <label className="text-xs font-bold text-ink-soft">Color de tu avatar</label>
        <div className="mt-1.5 flex gap-2">
          {TASTELIST_COVER_COLOR_NAMES.map((c) => (
            <button
              key={c}
              type="button"
              aria-label={c}
              onClick={() => setColor(c)}
              style={{ background: TASTELIST_COVER_COLORS[c] }}
              className={`h-10 w-10 rounded-full ${color === c ? "ring-2 ring-offset-2 ring-ink" : ""}`}
            />
          ))}
        </div>
      </div>

      <div>
        <label className="text-xs font-bold text-ink-soft">
          Tags de personalidad — elige entre 3 y 5 en total (predefinidos + propios)
        </label>
        <div className="mt-1.5 flex flex-wrap gap-2">
          {PERSONALITY_TAGS.map((t) => (
            <button
              key={t.key}
              type="button"
              onClick={() => toggleTag(t.key)}
              className={`rounded-full px-3 py-1.5 text-xs font-bold transition ${
                personalityTags.includes(t.key) ? "bg-mint text-white" : "border-2 border-black/10 bg-white text-ink"
              }`}
            >
              {t.emoji} {t.label}
            </button>
          ))}
        </div>
        <input
          value={customTagsText}
          onChange={(e) => setCustomTagsText(e.target.value)}
          placeholder="Tus propios tags, separados por coma"
          className="input mt-2"
        />
        <p className={`mt-1 text-xs font-semibold ${total > 0 && (total < 3 || total > 5) ? "text-berry-text" : "text-ink-soft"}`}>
          {total} de 3-5 tags elegidos
        </p>
      </div>

      <button
        type="button"
        disabled={isPending || (total > 0 && (total < 3 || total > 5))}
        onClick={submit}
        className="btn-primary self-start"
      >
        {isPending ? "Guardando..." : "Guardar perfil"}
      </button>
      {message && <p className="text-sm font-semibold text-mint-text">{message}</p>}
    </div>
  );
}
