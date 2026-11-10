import styles from "./login.module.css"


const Login = () => {
    return (
        <>
            <main id={styles.main}>
                <div className={styles.campoLogin}>
                    <div className={styles.headerlogin}>
                        <h1 className={styles.tituloLogin}>Login</h1>
                        <img className={styles.logo} src="../imgs/logoSimples.jpg" alt="logoSurveillance" />
                        <h2 className={styles.subTituloLogin}>Use suas credenciais de acessar o sistema</h2>
                    </div>

                    <form id={styles.forms}>
                        <div className={styles.campoPreenchimento}>
                            <label className={styles.label} htmlFor="email">Email</label>
                            <input className={styles.input} placeholder="exemplo@empresa.com.br" type="email" required></input>
                        </div>

                        <div className={styles.campoPreenchimento}>
                            <label className={styles.label} htmlFor="senha">Senha</label>
                            <input className={styles.input} placeholder="••••••••••••" type="password" required></input>
                        </div>

                        <div>
                            <label className={styles.labelCheck}>
                                <input className={styles.inputCheck} type="checkbox" />
                                Lembrar deste dispositivo por 30 dias
                            </label>
                        </div>

                        <button className={styles.btnLogin}>Logar</button>
                    </form>
                    <p className={styles.direitos}>Surveillance fracture © 2026</p>
                </div>
            </main>
        </>
    )
}

export default Login;