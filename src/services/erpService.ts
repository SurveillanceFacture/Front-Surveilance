
import { api } from "@/services/api";

export const erpService = {
    /**
     * GET /api/erp
     * Lista os resumos dos arquivos ERP importados.
     */
    async buscar() {
        try {
            const response = await api.get<unknown[]>("erp");
            return response.data;
        } catch (error) {
            throw error;
        }
    },

    /**
     * PUT /api/erp
     * Importa ou substitui o arquivo ERP.
     */
    async importar(arquivo: File) {
        try {
            const formData = new FormData();
            formData.append("arquivo", arquivo);

            const response = await api.put("erp", formData);

            return response.data;
        } catch (error) {
            throw error;
        }
    },

    /**
     * GET /api/estoque-inicial
     * Lista os resumos dos estoques iniciais importados.
     */
    async buscarEstoqueInicial() {
        try {
            const response = await api.get<unknown[]>(
                "estoque-inicial"
            );

            return response.data;
        } catch (error) {
            throw error;
        }
    },

    /**
     * PUT /api/estoque-inicial
     * Importa ou substitui o arquivo de estoque inicial.
     */
    async importarEstoqueInicial(arquivo: File) {
        try {
            const formData = new FormData();
            formData.append("arquivo", arquivo);

            const response = await api.put(
                "estoque-inicial",
                formData
            );

            return response.data;
        } catch (error) {
            throw error;
        }
    },
};
