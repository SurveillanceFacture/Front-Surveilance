import { IUsuario } from "./IUsuario";
import { ILoginRequest } from "./ILogin";

export interface IAuthContext {
    usuario: IUsuario | null;
    token: string | null;
    autenticado: boolean;
    carregando: boolean;
    login: (dados: ILoginRequest) => Promise<IUsuario>;
    logout: () => void;
}