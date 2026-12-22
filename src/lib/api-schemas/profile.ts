import { z } from "zod/v4";

export const AvatarTone = z.enum(["sage", "sky", "sand", "lilac", "rose"]);
export const Appearance = z.enum(["system", "light", "dark"]);

export const Profile = z.object({
  displayName: z.string(),
  avatarTone: AvatarTone,
  appearance: Appearance,
});

export const ProfileUpdate = z.object({
  displayName: z.string().trim().min(1).max(40).optional(),
  avatarTone: AvatarTone.optional(),
  appearance: Appearance.optional(),
});

type Row = { display_name: string; avatar_tone: string; appearance: string };

// A stored value this build does not know falls back to the default rather than failing the read.
export function toProfile(row: Row): z.input<typeof Profile> {
  const tone = AvatarTone.safeParse(row.avatar_tone);
  const appearance = Appearance.safeParse(row.appearance);
  return {
    displayName: row.display_name,
    avatarTone: tone.success ? tone.data : "sage",
    appearance: appearance.success ? appearance.data : "system",
  };
}
