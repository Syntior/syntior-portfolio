"use client";

import { useActionState, useState } from "react";
import { LogIn } from "lucide-react";
import { loginAction, type AdminFormState } from "@/actions/admin";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useActionNotification } from "@/lib/notify";

const initial: AdminFormState = { status: "idle" };

export function LoginForm() {
  const [state, action, pending] = useActionState(loginAction, initial);
  // Controlled, so the email survives a failed attempt (React resets
  // uncontrolled fields after a form action). The password is cleared on purpose.
  const [email, setEmail] = useState("");
  useActionNotification(state);

  return (
    <form action={action} className="space-y-5">
      <div className="space-y-2">
        <Label htmlFor="admin-email">Email</Label>
        <Input
          id="admin-email"
          name="email"
          type="email"
          autoComplete="username"
          required
          autoFocus
          value={email}
          onChange={(event) => setEmail(event.target.value)}
        />
      </div>
      <div className="space-y-2">
        <Label htmlFor="admin-password">Password</Label>
        <Input id="admin-password" name="password" type="password" autoComplete="current-password" required />
      </div>

      <Button type="submit" size="lg" className="w-full font-brand" disabled={pending}>
        <LogIn aria-hidden="true" data-icon="inline-start" />
        {pending ? "Signing in…" : "Sign in"}
      </Button>
    </form>
  );
}
