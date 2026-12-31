import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { toast } from 'sonner'
import { FiMail, FiLock, FiEye, FiEyeOff, FiArrowLeft } from 'react-icons/fi'
import logo from '../../assets/logo.jpeg'
import { useAuth } from '../../context/AuthContext'
import styles from './Auth.module.css'

export default function Login() {
  const navigate = useNavigate()
  const { login } = useAuth()

  const [showPassword, setShowPassword] = useState(false)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')

    if (!email.trim() || !password) {
      return setError('Completa correo y contraseña')
    }

    setLoading(true)
    try {
      await login(email.trim(), password)
      toast.success('¡Bienvenido de nuevo!')
      navigate('/')
    } catch (err) {
      setError(err.message || 'No se pudo iniciar sesión')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className={styles.AuthPage}>
      <Link to="/" className={styles.BackLink} aria-label="Volver al inicio">
        <FiArrowLeft />
      </Link>

      <div className={styles.AuthContainer}>
        <form className={styles.formContainer} onSubmit={handleSubmit} noValidate>
          <img src={logo} alt="" className={styles.AuthLogo} />
          <h2 className={styles.title}>Iniciar sesión</h2>

          <div className={styles.InputBox}>
            <label htmlFor="email">Correo</label>
            <div className={`${styles.InputGroup} ${error ? styles.InputError : ''}`}>
              <FiMail className={styles.InputIcon} aria-hidden="true" />
              <input
                id="email"
                type="email"
                value={email}
                onChange={(e) => { setEmail(e.target.value); if (error) setError('') }}
                placeholder="Ingrese su correo"
                autoComplete="email"
                required
              />
            </div>
          </div>

          <div className={styles.InputBox}>
            <label htmlFor="password">Contraseña</label>
            <div className={`${styles.InputGroup} ${error ? styles.InputError : ''}`}>
              <FiLock className={styles.InputIcon} aria-hidden="true" />
              <input
                id="password"
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => { setPassword(e.target.value); if (error) setError('') }}
                placeholder="Ingrese su contraseña"
                autoComplete="current-password"
                required
              />
              <button
                type="button"
                className={styles.TogglePassword}
                onClick={() => setShowPassword((v) => !v)}
                aria-label={showPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'}
                aria-pressed={showPassword}
              >
                {showPassword ? <FiEyeOff /> : <FiEye />}
              </button>
            </div>
          </div>

          {error && <span className={styles.ErrorMessage} role="alert">{error}</span>}

          <div className={styles.ForgotPassword}>
            <Link to="/forgot-password">¿Olvidaste tu contraseña?</Link>
          </div>

          <button type="submit" className="btn btn-primary" disabled={loading}>
            {loading ? 'Ingresando…' : 'Iniciar sesión'}
          </button>
        </form>

        <div className={styles.FormText}>
          <p>¿No tienes cuenta? <Link to="/register">Regístrate aquí</Link></p>
        </div>
      </div>
    </div>
  )
}