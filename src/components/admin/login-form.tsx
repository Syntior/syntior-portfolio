"use client";

import { useActionState } from "react";
import { LogIn } from "lucide-react";
import { loginAction, type AdminFormState } from "@/actions/admin";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const initial: AdminFormState = { status: "idle" };

export function LoginForm() {
  const [state, action, pending] = useActionState(loginAction, initial);

  return (
    <form action={action} className="space-y-5">
      {state.status === "error" && state.message ? (
        <p role="alert" className="rounded-lg border border-destructive/50 bg-destructive/10 p-3 text-sm">
          {state.message}
        </p>
      ) : null}

      <div className="space-y-2">
        <Label htmlFor="admin-email">Email</Label>
        <Input id="admin-email" name="email" type="email" autoComplete="username" required autoFocus />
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
