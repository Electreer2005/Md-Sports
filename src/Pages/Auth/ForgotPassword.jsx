import { useState } from 'react'
import { Link } from 'react-router-dom'
import { FiMail, FiArrowLeft, FiCheckCircle, FiAlertCircle } from 'react-icons/fi'
import logo from '../../assets/logo.jpeg'
import { useAuth } from '../../context/AuthContext'
import styles from './Auth.module.css'

export default function ForgotPassword() {
  const { forgotPassword } = useAuth()
  const [email, setEmail] = useState('')
  const [error, setError] = useState('')
  const [sent, setSent] = useState(false)
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')

    if (!email.trim()) return setError('Ingresa tu correo')
    if (!/\S+@\S+\.\S+/.test(email)) return setError('Correo inválido')

    setLoading(true)
    try {
      await forgotPassword(email.trim())
      setSent(true)
    } catch (err) {
      setError(err.message || 'No se pudo enviar el correo. Intenta de nuevo.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className={styles.AuthPage}>
      <Link to="/login" className={styles.BackLink} aria-label="Volver al inicio de sesión">
        <FiArrowLeft />
      </Link>

      <div className={styles.AuthContainer}>
        {sent ? (
          /* ---- Estado: correo enviado ---- */
          <div className={styles.SuccessState}>
            <div className={styles.SuccessIcon}>
              <FiCheckCircle aria-hidden="true" />
            </div>
            <h2 className={styles.title}>Revisa tu correo</h2>
            <p className={styles.SuccessText}>
              Si <strong>{email}</strong> está registrado, te enviamos un enlace
              para restablecer tu contraseña. El enlace vence en 15 minutos.
            </p>
            <p className={styles.SuccessHint}>
              ¿No lo recibiste? Revisa spam o{' '}
              <button
                type="button"
                className={styles.LinkButton}
                onClick={() => setSent(false)}
              >
                intenta de nuevo
              </button>
            </p>
            <Link to="/login" className="btn btn-primary" style={{ width: '100%' }}>
              Volver al inicio de sesión
            </Link>
          </div>
        ) : (
          /* ---- Estado: formulario ---- */
          <form className={styles.formContainer} onSubmit={handleSubmit} noValidate>
            <img src={logo} alt="" className={styles.AuthLogo} />
            <h2 className={styles.title}>Recuperar contraseña</h2>
            <p className={styles.Subtitle}>
              Ingresa tu correo y te enviaremos un enlace para crear una nueva contraseña.
            </p>

            <div className={styles.InputBox}>
              <label htmlFor="email">Correo</label>
              <div className={`${styles.InputGroup} ${error ? styles.InputError : ''}`}>
                <FiMail className={styles.InputIcon} aria-hidden="true" />
                <input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value)
                    if (error) setError('')
                  }}
                  placeholder="tu@correo.com"
                  autoComplete="email"
                  autoFocus
                />
              </div>
              {error && (
                <span className={styles.ErrorMessage} role="alert">
                  <FiAlertCircle aria-hidden="true" /> {error}
                </span>
              )}
            </div>

            <button
              type="submit"
              className="btn btn-primary"
              disabled={loading}
            >
              {loading ? 'Enviando…' : 'Enviar enlace'}
            </button>
          </form>
        )}

        {!sent && (
          <div className={styles.FormText}>
            <p>
              ¿Recordaste tu contraseña? <Link to="/login">Inicia sesión</Link>
            </p>
          </div>
        )}
      </div>
    </div>
  )
}