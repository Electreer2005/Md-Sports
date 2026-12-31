import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import {
  FiLock, FiEye, FiEyeOff, FiArrowLeft,
  FiCheck, FiAlertCircle, FiCheckCircle, FiXCircle,
} from 'react-icons/fi'
import logo from '../../assets/logo.jpeg'
import { useAuth } from '../../context/AuthContext'
import styles from './Auth.module.css'

/* Reglas de contraseña */
const RULES = [
  { id: 'length', label: 'Mínimo 8 caracteres', test: (v) => v.length >= 8 },
  { id: 'upper',  label: 'Una mayúscula',       test: (v) => /[A-Z]/.test(v) },
  { id: 'lower',  label: 'Una minúscula',       test: (v) => /[a-z]/.test(v) },
  { id: 'number', label: 'Un número',           test: (v) => /\d/.test(v) },
]

export default function ResetPassword() {
  const { resetPassword } = useAuth()
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()
  const token = searchParams.get('token')

  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirm, setShowConfirm] = useState(false)
  const [errors, setErrors] = useState({})
  const [loading, setLoading] = useState(false)
  const [done, setDone] = useState(false)

  const passed = useMemo(
    () => RULES.filter((r) => r.test(password)).length,
    [password]
  )
  const strength = passed / RULES.length // 0 → 1
  const strengthLabel = ['Muy débil', 'Débil', 'Aceptable', 'Fuerte', 'Excelente'][passed]

  /* Si no hay token, mostramos error */
  const tokenValid = Boolean(token && token.length >= 10)

  /* Redirige tras éxito */
  useEffect(() => {
    if (!done) return
    const t = setTimeout(() => navigate('/login'), 2200)
    return () => clearTimeout(t)
  }, [done, navigate])

  const validate = () => {
    const e = {}
    if (!RULES.every((r) => r.test(password)))
      e.password = 'La contraseña no cumple todos los requisitos'
    if (!confirm) e.confirm = 'Confirma tu contraseña'
    else if (password !== confirm) e.confirm = 'Las contraseñas no coinciden'
    return e
  }

  const handleSubmit = async (ev) => {
    ev.preventDefault()
    const e = validate()
    if (Object.keys(e).length) return setErrors(e)

    setLoading(true)
    try {
      await resetPassword(token, password)
      setDone(true)
    } catch (err) {
      setErrors({ form: err.message || 'El enlace expiró o es inválido. Solicita uno nuevo.' })
    } finally {
      setLoading(false)
    }
  }

  /* ---- Token inválido / ausente ---- */
  if (!tokenValid) {
    return (
      <div className={styles.AuthPage}>
        <Link to="/login" className={styles.BackLink} aria-label="Volver">
          <FiArrowLeft />
        </Link>
        <div className={styles.AuthContainer}>
          <div className={styles.SuccessState}>
            <div className={`${styles.SuccessIcon} ${styles.ErrorIcon}`}>
              <FiXCircle aria-hidden="true" />
            </div>
            <h2 className={styles.title}>Enlace inválido</h2>
            <p className={styles.SuccessText}>
              Este enlace de recuperación no es válido o ya fue utilizado.
              Solicita uno nuevo para continuar.
            </p>
            <Link
              to="/forgot-password"
              className="btn btn-primary"
              style={{ width: '100%' }}
            >
              Solicitar nuevo enlace
            </Link>
          </div>
        </div>
      </div>
    )
  }

  /* ---- Estado: contraseña actualizada ---- */
  if (done) {
    return (
      <div className={styles.AuthPage}>
        <div className={styles.AuthContainer}>
          <div className={styles.SuccessState}>
            <div className={styles.SuccessIcon}>
              <FiCheckCircle aria-hidden="true" />
            </div>
            <h2 className={styles.title}>¡Contraseña actualizada!</h2>
            <p className={styles.SuccessText}>
              Tu contraseña se cambió correctamente. Te llevaremos al inicio
              de sesión en unos segundos…
            </p>
            <Link to="/login" className="btn btn-primary" style={{ width: '100%' }}>
              Ir a iniciar sesión
            </Link>
          </div>
        </div>
      </div>
    )
  }

  /* ---- Formulario ---- */
  return (
    <div className={styles.AuthPage}>
      <Link to="/login" className={styles.BackLink} aria-label="Volver">
        <FiArrowLeft />
      </Link>

      <div className={styles.AuthContainer}>
        <form className={styles.formContainer} onSubmit={handleSubmit} noValidate>
          <img src={logo} alt="" className={styles.AuthLogo} />
          <h2 className={styles.title}>Nueva contraseña</h2>
          <p className={styles.Subtitle}>
            Crea una contraseña segura para tu cuenta.
          </p>

          {/* Nueva contraseña */}
          <div className={styles.InputBox}>
            <label htmlFor="password">Nueva contraseña</label>
            <div className={`${styles.InputGroup} ${errors.password ? styles.InputError : ''}`}>
              <FiLock className={styles.InputIcon} aria-hidden="true" />
              <input
                id="password"
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value)
                  if (errors.password) setErrors((p) => ({ ...p, password: '' }))
                }}
                placeholder="Mínimo 8 caracteres"
                autoComplete="new-password"
                autoFocus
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

            {/* Medidor de fuerza */}
            {password && (
              <div className={styles.StrengthMeter} data-strength={passed}>
                <div className={styles.StrengthBar}>
                  <span style={{ width: `${strength * 100}%` }} />
                </div>
                <span className={styles.StrengthLabel}>{strengthLabel}</span>
              </div>
            )}

            {/* Requisitos */}
            <ul className={styles.Rules}>
              {RULES.map((r) => {
                const ok = r.test(password)
                return (
                  <li key={r.id} className={ok ? styles.RuleOk : ''}>
                    {ok ? <FiCheck aria-hidden="true" /> : <span aria-hidden="true">·</span>}
                    {r.label}
                  </li>
                )
              })}
            </ul>

            {errors.password && (
              <span className={styles.ErrorMessage} role="alert">
                <FiAlertCircle aria-hidden="true" /> {errors.password}
              </span>
            )}
          </div>

          {/* Confirmar */}
          <div className={styles.InputBox}>
            <label htmlFor="confirm">Confirmar contraseña</label>
            <div className={`${styles.InputGroup} ${errors.confirm ? styles.InputError : ''}`}>
              <FiLock className={styles.InputIcon} aria-hidden="true" />
              <input
                id="confirm"
                type={showConfirm ? 'text' : 'password'}
                value={confirm}
                onChange={(e) => {
                  setConfirm(e.target.value)
                  if (errors.confirm) setErrors((p) => ({ ...p, confirm: '' }))
                }}
                placeholder="Repite tu contraseña"
                autoComplete="new-password"
              />
              <button
                type="button"
                className={styles.TogglePassword}
                onClick={() => setShowConfirm((v) => !v)}
                aria-label={showConfirm ? 'Ocultar contraseña' : 'Mostrar contraseña'}
                aria-pressed={showConfirm}
              >
                {showConfirm ? <FiEyeOff /> : <FiEye />}
              </button>
            </div>
            {errors.confirm && (
              <span className={styles.ErrorMessage} role="alert">
                <FiAlertCircle aria-hidden="true" /> {errors.confirm}
              </span>
            )}
          </div>

          {errors.form && (
            <span className={styles.ErrorMessage} role="alert">
              <FiAlertCircle aria-hidden="true" /> {errors.form}
            </span>
          )}

          <button type="submit" className="btn btn-primary" disabled={loading}>
            {loading ? 'Actualizando…' : 'Actualizar contraseña'}
          </button>
        </form>
      </div>
    </div>
  )
}