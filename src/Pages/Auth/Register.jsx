import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { toast } from 'sonner'
import {
  FiMail, FiLock, FiEye, FiEyeOff,
  FiArrowLeft, FiUser, FiCheck, FiAlertCircle,
} from 'react-icons/fi'
import logo from '../../assets/logo.jpeg'
import { useAuth } from '../../context/AuthContext'
import styles from './Auth.module.css'

const INITIAL = { name: '', email: '', password: '', confirmPassword: '' }

export default function Register() {
  const navigate = useNavigate()
  const { register } = useAuth()
  const [loading, setLoading] = useState(false)
  const [formData, setFormData] = useState(INITIAL)
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirm, setShowConfirm] = useState(false)
  const [acceptedTerms, setAcceptedTerms] = useState(false)
  const [errors, setErrors] = useState({})

  const handleChange = (e) => {
    const { name, value } = e.target
    if (errors.form) setErrors((prev) => ({ ...prev, form: '' }))
    setFormData((prev) => ({ ...prev, [name]: value }))
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: '' }))
  }

  const validate = () => {
    const e = {}
    if (formData.name.trim().length < 2) e.name = 'Ingresa tu nombre'
    if (!formData.email.trim()) e.email = 'Ingresa tu correo'
    else if (!/\S+@\S+\.\S+/.test(formData.email)) e.email = 'Correo inválido'
    if (!formData.password) e.password = 'Ingresa una contraseña'
    else if (!/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{8,}$/.test(formData.password))
      e.password = 'Mínimo 8 caracteres, con mayúscula, minúscula y número'
    if (!formData.confirmPassword) e.confirmPassword = 'Confirma tu contraseña'
    else if (formData.password !== formData.confirmPassword)
      e.confirmPassword = 'Las contraseñas no coinciden'
    if (!acceptedTerms) e.terms = 'Debes aceptar los términos'
    return e
  }

  const handleSubmit = async (ev) => {
    ev.preventDefault()
    const e = validate()
    if (Object.keys(e).length > 0) {
      setErrors(e)
      return
    }

    setLoading(true)
    try {
      await register(formData.name.trim(), formData.email.trim(), formData.password)
      toast.success('¡Cuenta creada!')
      navigate('/')
    } catch (err) {
      setErrors({ form: err.message || 'No se pudo crear la cuenta' })
    } finally {
      setLoading(false)
    }
  }

  const passwordsMatch =
    formData.confirmPassword.length > 0 &&
    formData.password === formData.confirmPassword

  return (
    <div className={styles.AuthPage}>
      <Link to="/" className={styles.BackLink} aria-label="Volver al inicio">
        <FiArrowLeft />
      </Link>

      <div className={styles.AuthContainer}>
        <form className={styles.formContainer} onSubmit={handleSubmit} noValidate>
          <img src={logo} alt="" className={styles.AuthLogo} />
          <h2 className={styles.title}>Crear cuenta</h2>

          {/* Nombre */}
          <div className={styles.InputBox}>
            <label htmlFor="name">Nombre</label>
            <div className={`${styles.InputGroup} ${errors.name ? styles.InputError : ''}`}>
              <FiUser className={styles.InputIcon} aria-hidden="true" />
              <input
                id="name"
                name="name"
                type="text"
                value={formData.name}
                onChange={handleChange}
                placeholder="Tu nombre completo"
                autoComplete="name"
              />
            </div>
            {errors.name && (
              <span className={styles.ErrorMessage} role="alert">
                <FiAlertCircle aria-hidden="true" /> {errors.name}
              </span>
            )}
          </div>

          {/* Correo */}
          <div className={styles.InputBox}>
            <label htmlFor="email">Correo</label>
            <div className={`${styles.InputGroup} ${errors.email ? styles.InputError : ''}`}>
              <FiMail className={styles.InputIcon} aria-hidden="true" />
              <input
                id="email"
                name="email"
                type="email"
                value={formData.email}
                onChange={handleChange}
                placeholder="tu@correo.com"
                autoComplete="email"
              />
            </div>
            {errors.email && (
              <span className={styles.ErrorMessage} role="alert">
                <FiAlertCircle aria-hidden="true" /> {errors.email}
              </span>
            )}
          </div>

          {/* Contraseña */}
          <div className={styles.InputBox}>
            <label htmlFor="password">Contraseña</label>
            <div className={`${styles.InputGroup} ${errors.password ? styles.InputError : ''}`}>
              <FiLock className={styles.InputIcon} aria-hidden="true" />
              <input
                id="password"
                name="password"
                type={showPassword ? 'text' : 'password'}
                value={formData.password}
                onChange={handleChange}
                placeholder="Mínimo 8 caracteres"
                autoComplete="new-password"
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
            {errors.password && (
              <span className={styles.ErrorMessage} role="alert">
                <FiAlertCircle aria-hidden="true" /> {errors.password}
              </span>
            )}
          </div>

          {/* Confirmar */}
          <div className={styles.InputBox}>
            <label htmlFor="confirmPassword">Confirmar contraseña</label>
            <div
              className={`${styles.InputGroup}
                ${errors.confirmPassword ? styles.InputError : ''}
                ${passwordsMatch ? styles.InputSuccess : ''}`}
            >
              <FiLock className={styles.InputIcon} aria-hidden="true" />
              <input
                id="confirmPassword"
                name="confirmPassword"
                type={showConfirm ? 'text' : 'password'}
                value={formData.confirmPassword}
                onChange={handleChange}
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
            {errors.confirmPassword && (
              <span className={styles.ErrorMessage} role="alert">
                <FiAlertCircle aria-hidden="true" /> {errors.confirmPassword}
              </span>
            )}
            {passwordsMatch && !errors.confirmPassword && (
              <span className={styles.SuccessMessage}>
                <FiCheck aria-hidden="true" /> Las contraseñas coinciden
              </span>
            )}
          </div>

          {/* Términos */}
          <label className={styles.TermsCheck}>
            <input
              type="checkbox"
              checked={acceptedTerms}
              onChange={(e) => {
                setAcceptedTerms(e.target.checked)
                if (errors.terms) setErrors((p) => ({ ...p, terms: '' }))
              }}
            />
            <span>
              Acepto los <Link to="/terms">términos y condiciones</Link>
            </span>
          </label>
          {errors.terms && (
            <span className={styles.ErrorMessage} role="alert" style={{ marginTop: '-0.6rem' }}>
              <FiAlertCircle aria-hidden="true" /> {errors.terms}
            </span>
          )}

          {errors.form && (
            <span className={styles.ErrorMessage} role="alert">
              <FiAlertCircle aria-hidden="true" /> {errors.form}
            </span>
          )}

          <button type="submit" className="btn btn-primary" disabled={loading}>
            {loading ? 'Creando cuenta…' : 'Crear cuenta'}
          </button>
        </form>

        <div className={styles.FormText}>
          <p>
            ¿Ya tienes cuenta? <Link to="/login">Inicia sesión</Link>
          </p>
        </div>
      </div>
    </div>
  )
}