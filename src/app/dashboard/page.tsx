"use client"
import { useState } from "react";
import Notificacao from "@/components/notificacao/notificacao";
import DefaultLayout from "@/components/layout/DefaultLayout";

export default function Dashboard() {
    const [mostrar, setMostrar] = useState(false);

    return (
        <DefaultLayout>

            <div>
                <button onClick={() => setMostrar(true)}>
                    Testar notificação
                </button>

                {mostrar && (
                    <Notificacao
                        titulo="Auditoria concluída!"
                        mensagem="A comparação dos arquivos ERP e XML foi finalizada."
                        duracao={4000}
                        onFechar={() => setMostrar(false)}
                    />
                )}
            </div>
        </DefaultLayout>
    );
}