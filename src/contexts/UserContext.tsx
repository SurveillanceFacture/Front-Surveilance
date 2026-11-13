
"use client";

import { createContext, useContext, useState } from "react";

interface Usuario {
    name: string;
    role: string;
    email: string;
    avatarUrl?: string;
}

interface UserContextType {
    user: Usuario;
    setUser: React.Dispatch<React.SetStateAction<Usuario>>;
}

const usuarioInicial: Usuario = {
    name: "dudu bernal",
    role: "aluno",
    email: "exemplo@empresa.com.br",
    avatarUrl: undefined,
};

const UserContext = createContext<UserContextType | undefined>(undefined);

export function UserProvider({ children }: { children: React.ReactNode }) {
    const [user, setUser] = useState<Usuario>(usuarioInicial);

    return (
        <UserContext.Provider value={{ user, setUser }}>
            {children}
        </UserContext.Provider>
    );
}

export function useUser() {
    const context = useContext(UserContext);

    if (!context) {
        throw new Error("useUser deve ser utilizado dentro de UserProvider");
    }

    return context;
}
