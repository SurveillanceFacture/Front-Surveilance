import styles from "./login.module.css"


const Cadastro = () => {
    return (
        <>
            <main id={styles.main}>
                <div className={styles.campoLogin}>
                    <div className={styles.headerlogin}>
                        <h1 className={styles.tituloLogin}>Cadastro</h1>
                        <img className={styles.logo} src="../imgs/logoSimples.jpg" alt="logoSurveillance" />
                    </div>

                    <form id={styles.forms}>
                        <div className={styles.campoPreenchimento}>

                            <div className={styles.campoPreenchimento}>
                                <label className={styles.label} htmlFor="email">Email</label>
                                <input className={styles.input} placeholder="exemplo@empresa.com.br" type="email" required></input>
                            </div>

                            <label className={styles.label} htmlFor="senha">Senha</label>
                            <input className={styles.input} placeholder="••••••••••••" type="password" required></input>

                            <div className={styles.campoPreenchimento}>
                                <label className={styles.label} htmlFor="senha">Confirmar Senha</label>
                                <input className={styles.input} placeholder="••••••••••••" type="password" required></input>
                            </div>

                        </div>



                        <button className={styles.btnLogin}>Cadastrar</button>
                    </form>
                    <p className={styles.direitos}>Surveillance fracture © 2026</p>
                </div>
            </main>
        </>
    )
}

export default Cadastro;