import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { pageHead } from "@/lib/portal";
import { Brand } from "@/components/portal-ui";
export const Route = createFileRoute("/auth")({
  head: () => pageHead("Acesso administrativo"),
  component: Auth,
});
function Auth() {
  const [mode, setMode] = useState<"login" | "signup" | "reset">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [pending, setPending] = useState(false);
  const navigate = useNavigate();
  const client = useQueryClient();
  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setPending(true);
    setMessage("");
    try {
      if (mode === "login") {
        const result = await supabase.auth.signInWithPassword({ email, password });
        if (result.error) {
          setMessage(
            "Não foi possível entrar. Confira o e-mail, a senha e a confirmação da conta.",
          );
          return;
        }
        client.invalidateQueries({ queryKey: ["session-user"] });
        await navigate({ to: "/admin" });
      } else if (mode === "signup") {
        const result = await supabase.auth.signUp({
          email,
          password,
          options: { emailRedirectTo: window.location.origin + "/auth" },
        });
        setMessage(
          result.error
            ? "Não foi possível criar a conta. Tente novamente."
            : "Confira seu e-mail para confirmar a conta. Somente a conta autorizada terá acesso administrativo.",
        );
      } else {
        const result = await supabase.auth.resetPasswordForEmail(email, {
          redirectTo: window.location.origin + "/recuperar-senha",
        });
        setMessage(
          result.error
            ? "Não foi possível enviar o link. Tente novamente."
            : "Se a conta existe, você receberá um link para redefinir a senha.",
        );
      }
    } catch {
      setMessage("O serviço não respondeu. Tente novamente.");
    } finally {
      setPending(false);
    }
  }
  return (
    <div className="auth-box">
      <Brand />
      <h1>
        {mode === "signup"
          ? "Criar minha conta"
          : mode === "reset"
            ? "Recuperar acesso"
            : "Acesso à redação"}
      </h1>
      <p>Entre para gerenciar as notícias e os eventos do PACE360.</p>
      <form onSubmit={submit}>
        <label>
          E-mail
          <input
            aria-label="E-mail"
            type="email"
            autoComplete="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </label>
        {mode !== "reset" && (
          <label>
            Senha
            <input
              aria-label="Senha"
              type="password"
              minLength={8}
              autoComplete={mode === "signup" ? "new-password" : "current-password"}
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </label>
        )}
        <button className="button primary full-width" disabled={pending}>
          {pending
            ? "Aguarde…"
            : mode === "signup"
              ? "Criar conta"
              : mode === "reset"
                ? "Enviar link de recuperação"
                : "Entrar"}
        </button>
      </form>
      {message && (
        <p className="form-message" role="status">
          {message}
        </p>
      )}
      <button
        className="text-button"
        onClick={() => {
          setMode(mode === "login" ? "signup" : "login");
          setMessage("");
        }}
      >
        {mode === "login" ? "Primeiro acesso? Crie sua conta" : "Já tenho conta"}
      </button>
      {mode === "login" && (
        <button className="text-button" onClick={() => setMode("reset")}>
          Esqueci minha senha
        </button>
      )}
    </div>
  );
}
