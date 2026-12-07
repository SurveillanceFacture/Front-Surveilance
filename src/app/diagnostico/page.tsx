
import { Suspense } from "react";
import DiagnosticoContent from "./DiagnosticoContent";

export default function DiagnosticoPage() {
    return (
        <Suspense fallback={<div>Carregando diagnósticos...</div>}>
            <DiagnosticoContent />
        </Suspense>
    );
}
