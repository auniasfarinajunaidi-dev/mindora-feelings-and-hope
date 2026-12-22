import { createFileRoute } from "@tanstack/react-router";

import { Profile, ProfileUpdate, toProfile } from "@/lib/api-schemas/profile";
import { apiGet, apiHandlers, apiPatch } from "@/lib/api-route";

const COLUMNS = "display_name, avatar_tone, appearance";

export const Route = createFileRoute("/api/public/profile")({
  server: {
    handlers: apiHandlers(
      apiGet({
        name: "getProfile",
        output: Profile,
        handler: async ({ supabase, userId }) => {
          const { data, error } = await supabase.from("profiles").select(COLUMNS).eq("id", userId).maybeSingle();
          if (error) throw error;
          if (data) return toProfile(data);
          // An account made before its profile row existed gets one on first read.
          const created = await supabase.from("profiles").insert({ id: userId }).select(COLUMNS).single();
          if (created.error) throw created.error;
          return toProfile(created.data);
        },
      }),
      apiPatch({
        name: "updateProfile",
        input: ProfileUpdate,
        output: Profile,
        handler: async ({ input, supabase, userId }) => {
          const { data, error } = await supabase
            .from("profiles")
            .upsert(
              {
                id: userId,
                ...(input.displayName !== undefined ? { display_name: input.displayName } : {}),
                ...(input.avatarTone !== undefined ? { avatar_tone: input.avatarTone } : {}),
                ...(input.appearance !== undefined ? { appearance: input.appearance } : {}),
                updated_at: new Date().toISOString(),
              },
              { onConflict: "id" },
            )
            .select(COLUMNS)
            .single();
          if (error) throw error;
          return toProfile(data);
        },
      }),
    ),
  },
});
