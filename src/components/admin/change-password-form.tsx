"use client";

import { useActionState, useState } from "react";
import { Eye, EyeOff, KeyRound } from "lucide-react";
import { changePasswordAction, type AdminFormState } from "@/actions/admin";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useActionNotification } from "@/lib/notify";
import { MIN_PASSWORD_LENGTH } from "@/lib/validation";

const initial: AdminFormState = { status: "idle" };

export function ChangePasswordForm() {
  const [state, action, pending] = useActionState(changePasswordAction, initial);
  const [show, setShow] = useState(false);
  const type = show ? "text" : "password";
  useActionNotification(state);

  return (
    <form action={action} className="space-y-5">
      <div className="space-y-2">
        <Label htmlFor="pw-current">Current password</Label>
        <Input id="pw-current" name="current" type={type} autoComplete="current-password" required />
      </div>
      <div className="space-y-2">
        <Label htmlFor="pw-next">New password</Label>
        <Input
          id="pw-next"
          name="next"
          type={type}
          autoComplete="new-password"
          minLength={MIN_PASSWORD_LENGTH}
          maxLength={128}
          required
          aria-describedby="pw-next-hint"
        />
        <p id="pw-next-hint" className="text-xs text-muted-foreground">
          At least {MIN_PASSWORD_LENGTH} characters. A few random words make a strong, memorable password.
        </p>
      </div>
      <div className="space-y-2">
        <Label htmlFor="pw-confirm">Confirm new password</Label>
        <Input
          id="pw-confirm"
          name="confirm"
          type={type}
          autoComplete="new-password"
          minLength={MIN_PASSWORD_LENGTH}
          maxLength={128}
          required
        />
      </div>

      <label className="flex cursor-pointer items-center gap-2 text-sm text-muted-foreground">
        <input
          type="checkbox"
          checked={show}
          onChange={(event) => setShow(event.target.checked)}
          className="size-4 accent-primary"
        />
        {show ? <EyeOff aria-hidden="true" className="size-4" /> : <Eye aria-hidden="true" className="size-4" />}
        Show passwords
      </label>

      <Button type="submit" disabled={pending}>
        <KeyRound aria-hidden="true" data-icon="inline-start" />
        {pending ? "Changing…" : "Change password"}
      </Button>
    </form>
  );
}
