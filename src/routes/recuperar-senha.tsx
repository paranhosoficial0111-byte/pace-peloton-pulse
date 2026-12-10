import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { pageHead } from "@/lib/portal";
export const Route = createFileRoute("/recuperar-senha")({
  head: () => pageHead("Redefinir senha"),
  component: Reset,
});
function Reset() {
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [pending, setPending] = useState(false);
  return (
    <div className="auth-box">
      <h1>Nova senha</h1>
      <p>Abra esta página pelo link recebido no e-mail de recuperação.</p>
      <form
        onSubmit={async (e) => {
          e.preventDefault();
          setPending(true);
          const result = await supabase.auth.updateUser({ password });
          setMessage(
            result.error
              ? "Não foi possível alterar a senha. Solicite um novo link."
              : "Senha alterada. Você já pode entrar com sua nova senha.",
          );
          setPending(false);
        }}
      >
        <label>
          Nova senha
          <input
            type="password"
            aria-label="Nova senha"
            autoComplete="new-password"
            minLength={8}
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </label>
        <button className="button primary full-width" disabled={pending}>
          {pending ? "Salvando…" : "Salvar nova senha"}
        </button>
      </form>
      {message && (
        <p role="status" className="form-message">
          {message}
        </p>
      )}
      <Link to="/auth" className="button outline full-width">
        Voltar ao acesso
      </Link>
    </div>
  );
}
