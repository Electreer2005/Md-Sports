import { useNavigate } from 'react-router-dom'
import logo from '../../assets/logo.jpeg'
import styles from './Auth.module.css'

export default function Splash() {
  const navigate = useNavigate()
  
  const HandleLogin = () => {
    navigate("/login")
  }
  
  return (
    <main className={styles.SplashContainer}>
      <div className={styles.SplashLogo}>
        <img src={logo} alt="Logo de la radio" />
      </div>

      <p className={styles.SplashText}>
        La mejor radio deportiva de todo el país
      </p>

      <button
        type="button"
        className="btn btn-primary btn-lg"
        onClick={HandleLogin}
      >
        Ingresar
      </button>
    </main>
  )
}