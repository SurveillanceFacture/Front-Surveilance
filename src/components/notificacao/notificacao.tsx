import { useEffect, useState } from "react";
import styles from "./notificacao.module.css";

type NotificacaoProps = {
  titulo: string;
  mensagem: string;
  duracao?: number;
  logoSrc?: string;
  onFechar?: () => void;
};

export default function Notificacao({ titulo, mensagem, duracao = 4, logoSrc = "/imgs/logoSimples.jpg", onFechar }: NotificacaoProps) {
  const [visivel, setVisivel] = useState(true);
  const [saindo, setSaindo] = useState(false);

  function fechar() {
    setSaindo(true);
  }

  useEffect(() => {
    if (duracao <= 0) return;

    const temporizador = setTimeout(() => {
      fechar();
    }, duracao);

    return () => clearTimeout(temporizador);
  }, [duracao]);

  useEffect(() => {
    if (!saindo) return;

    const temporizador = setTimeout(() => {
      setVisivel(false);
      onFechar?.();
    }, 400);

    return () => clearTimeout(temporizador);
  }, [saindo, onFechar]);

  if (!visivel) return null;

  return (
    <div className={`${styles.notificacao} ${saindo ? styles.saindo : ""}`}>
      <div className={styles.cabecalho}>
        <img
          src={logoSrc}
          alt="Surveillance"
          className={styles.logo}
        />

        <h2>SURVEILLANCE</h2>

        <button
          className={styles.fechar}
          onClick={fechar}
          aria-label="Fechar notificação"
        >
          ×
        </button>
      </div>

      <div className={styles.conteudo}>
        <h3>{titulo}</h3>
        <p>{mensagem}</p>
      </div>
    </div>
  );
}






