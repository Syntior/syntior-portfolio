import { redirect } from "next/navigation";
import { LoginForm } from "@/components/admin/login-form";
import { LogoMark } from "@/components/brand/logo";
import { getAdmin } from "@/lib/admin-auth";

export const metadata = { title: "Sign in" };

export default async function AdminLoginPage() {
  if (await getAdmin()) redirect("/admin");

  return (
    <div className="grid min-h-screen place-items-center bg-secondary/60 px-4 py-12">
      <div className="w-full max-w-sm">
        <div className="mb-6 flex items-center justify-center gap-2">
          <LogoMark className="size-9 sm:size-9" />
          <span className="font-logo text-2xl font-semibold tracking-tight text-primary">Syntior</span>
          <span className="text-2xl text-muted-foreground">Admin</span>
        </div>
        <div className="rounded-2xl bg-card p-6 shadow-[0_10px_40px_-12px] shadow-foreground/15 ring-1 ring-border sm:p-8">
          <h1 className="font-brand text-2xl font-medium tracking-tight">Sign in</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            For Syntior team members only.
          </p>
          <div className="mt-6">
            <LoginForm />
          </div>
        </div>
      </div>
    </div>
  );
}
