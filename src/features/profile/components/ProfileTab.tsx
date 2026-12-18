"use client";

import { useRef, useState } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { FormField } from "@/components/common/FormField";
import { SettingsCard } from "@/features/settings/components/SettingsCard";
import { useMe, useProfile, useProfileActions, type Profile } from "../hooks/useProfile";
import { UserAvatar } from "./UserAvatar";

const PHOTO_SIZE = 160; // px: photos are made this small in the browser before saving

// Photo, full name, display name and email (saved on your account, the same in every store)
export function ProfileTab() {
  const { profile, isLoading } = useProfile();
  if (isLoading) return <p className="text-[12.5px] text-theme-text-muted">Loading…</p>;
  // key: the form starts again from the saved profile after it changes elsewhere
  return <ProfileForm key={profile.email} profile={profile} />;
}

function ProfileForm({ profile }: { profile: Profile }) {
  const { me } = useMe();
  const { saveProfile, isSavingProfile } = useProfileActions();
  const fileInput = useRef<HTMLInputElement>(null);
  const [draft, setDraft] = useState({ name: profile.name, displayName: profile.displayName, email: profile.email, avatarUrl: profile.avatarUrl, currentPassword: "" });
  const [photoError, setPhotoError] = useState("");
  const [saveError, setSaveError] = useState("");
  const [saved, setSaved] = useState(false);

  const change = (changes: Partial<typeof draft>) => {
    setDraft({ ...draft, ...changes });
    setSaved(false);
    setSaveError("");
  };

  const emailChanged = draft.email.trim().toLowerCase() !== profile.email.toLowerCase();
  const errors = {
    name: !draft.name.trim() ? "Name is required" : "",
    email: !/^\S+@\S+\.\S+$/.test(draft.email.trim()) ? "Enter a valid email" : "",
    currentPassword: emailChanged && !draft.currentPassword ? "Type your current password to change your email" : "",
  };

  const pickPhoto = async (file?: File) => {
    if (!file) return;
    if (!file.type.startsWith("image/")) return setPhotoError("Pick an image (PNG or JPG)");
    setPhotoError("");
    change({ avatarUrl: await smallPhoto(file) });
  };

  const save = async () => {
    try {
      await saveProfile({
        name: draft.name.trim(),
        displayName: draft.displayName.trim(),
        avatarUrl: draft.avatarUrl,
        ...(emailChanged ? { email: draft.email.trim(), currentPassword: draft.currentPassword } : {}),
      });
      setDraft({ ...draft, currentPassword: "" });
      setSaved(true);
    } catch (error) {
      setSaveError(error instanceof Error ? error.message : "Could not save");
    }
  };

  return (
    <div className="space-y-4">
      <SettingsCard title="Profile photo">
        <div className="flex items-center gap-4">
          <UserAvatar key={draft.avatarUrl} name={draft.name || profile.name} avatarUrl={draft.avatarUrl || undefined} size={64} />
          <div className="space-y-1.5">
            <div className="flex gap-2">
              <Button variant="secondary" size="sm" icon="upload" onClick={() => fileInput.current?.click()}>
                Upload photo
              </Button>
              {draft.avatarUrl && (
                <Button variant="ghost" size="sm" onClick={() => change({ avatarUrl: "" })}>
                  Remove
                </Button>
              )}
            </div>
            <p className="text-[11px] text-theme-text-muted">PNG or JPG. Without a photo your initials are shown.</p>
            {photoError && <p className="text-[11px] text-rose-500">{photoError}</p>}
          </div>
          <input ref={fileInput} type="file" accept="image/*" hidden aria-label="Profile photo file" onChange={(e) => pickPhoto(e.target.files?.[0])} />
        </div>
      </SettingsCard>

      <SettingsCard title="Personal details" description="Your email is used to log in.">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <FormField label="Full name" error={errors.name}>
            <Input value={draft.name} onChange={(e) => change({ name: e.target.value })} className="h-8 w-full" />
          </FormField>
          <FormField label="Display name" help="Customers see this name on your replies. Leave empty to use your full name.">
            <Input value={draft.displayName} onChange={(e) => change({ displayName: e.target.value })} placeholder={draft.name} className="h-8 w-full" />
          </FormField>
          <FormField label="Email" error={errors.email}>
            <Input value={draft.email} onChange={(e) => change({ email: e.target.value })} className="h-8 w-full" />
          </FormField>
          <FormField label="Role" help="Only an administrator can change roles (Settings → Agents).">
            <Input value={me?.role === "administrator" ? "Administrator" : "Agent"} disabled className="h-8 w-full" />
          </FormField>
          {emailChanged && (
            <FormField label="Current password" error={errors.currentPassword}>
              <Input type="password" value={draft.currentPassword} onChange={(e) => change({ currentPassword: e.target.value })} className="h-8 w-full" />
            </FormField>
          )}
        </div>
      </SettingsCard>

      <div className="flex items-center gap-3">
        <Button icon="save" disabled={!!(errors.name || errors.email || errors.currentPassword) || isSavingProfile} onClick={save}>
          {isSavingProfile ? "Saving…" : "Update profile"}
        </Button>
        {saved && <span className="text-[12px] text-emerald-600 dark:text-emerald-400">✓ Profile updated</span>}
        {saveError && <span className="text-[12px] text-rose-500">{saveError}</span>}
      </div>
    </div>
  );
}

// The photo, cut to a square and made small (a few KB), as "data:image/jpeg;base64,…"
function smallPhoto(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => {
      const side = Math.min(image.width, image.height);
      const canvas = document.createElement("canvas");
      canvas.width = canvas.height = PHOTO_SIZE;
      canvas.getContext("2d")!.drawImage(image, (image.width - side) / 2, (image.height - side) / 2, side, side, 0, 0, PHOTO_SIZE, PHOTO_SIZE);
      URL.revokeObjectURL(image.src);
      resolve(canvas.toDataURL("image/jpeg", 0.85));
    };
    image.onerror = reject;
    image.src = URL.createObjectURL(file);
  });
}
