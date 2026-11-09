"use client"; // Garanta que é um Client Component se estiver no Next.js
import styles from "./notificacao.module.css"
import { toast, Toaster } from "sonner";

export function Notificacao() {
  function enviarNotificacao() {
    // Em vez de pedir permissão ao SO, você simplesmente dispara o componente estilizado
    toast.error("Uma nova divergência foi identificada!", {
      description: "Verifique o painel do Surveillance imediatamente.",
      action: {
        label: "Ver",
        onClick: () => console.log("Redirecionar usuário..."),
      },
      // Você pode injetar classes Tailwind ou CSS inline aqui para customizar 100%
      className: styles.notificacao, 
    });
  }

  return (
    <>
      {/* O Toaster gerencia a pilha de alertas na tela */}
      <Toaster position="top-right" richColors /> 
      
      <button onClick={enviarNotificacao} className="px-4 py-2 bg-blue-600 text-white rounded">
        Testar notificação
      </button>
    </>
  );
}
