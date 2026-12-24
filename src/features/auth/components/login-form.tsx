"use client";

import { useState } from "react";
import { Logo } from "@/shared/brand/logo";
import { WoodRings } from "@/shared/brand/wood-rings";
import { Button } from "@/shared/ui/button";
import { TextField } from "@/shared/ui/field";
import { authClient } from "../client";
import { toEmail } from "../login-name";

export function LoginForm() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function signIn(event: React.FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError("");
    const result = await authClient.signIn.email({ email: toEmail(email), password }).catch(() => null);
    // Carga completa: así no queda en memoria nada de una sesión anterior.
    if (result && !result.error) return window.location.replace("/");
    setBusy(false);
    setPassword("");
    // El mismo mensaje exista o no la cuenta.
    setError(
      !result
        ? "Sin conexión. Inténtalo de nuevo."
        : result.error.status === 429
          ? "Demasiados intentos. Espera un minuto."
          : "Usuario o contraseña incorrectos.",
    );
  }

  return (
    <main className="relative isolate grid min-h-dvh flex-1 place-items-center p-4">
      <WoodRings className="absolute inset-0 -z-10 h-full w-full" />
      <form method="post" onSubmit={signIn} className="glass w-full max-w-sm animate-rise space-y-5 p-8 sm:p-10">
        <Logo className="h-7" />
        <h1 className="font-display text-2xl">Entra al taller</h1>
        <TextField id="email" label="Usuario o correo" autoComplete="username" autoCapitalize="none" required value={email} onChange={(e) => setEmail(e.target.value)} />
        <TextField id="password" label="Contraseña" type="password" autoComplete="current-password" required value={password} onChange={(e) => setPassword(e.target.value)} />
        {error && (
          <p role="alert" className="text-sm text-danger">
            {error}
          </p>
        )}
        <Button type="submit" icon="arrow" disabled={busy || !email.trim() || !password} className="w-full">
          {busy ? "Entrando…" : "Entrar"}
        </Button>
      </form>
    </main>
  );
}
