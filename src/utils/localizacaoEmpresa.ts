const localizacoesPorCnpj: Record<string, string> = {
    "12207271000100": "São Paulo, SP",
    "65996699000137": "Santo André, SP",
    "57135829000119": "São Bernardo do Campo, SP",
    "98765432000110": "São Caetano do Sul, SP",
    "12345678000190": "São Paulo, SP",
    "11222333000181": "Mauá, SP",
};

export function obterLocalizacaoEmpresa(cnpj: string): string {
    return localizacoesPorCnpj[cnpj] ?? "Localização não informada";
}