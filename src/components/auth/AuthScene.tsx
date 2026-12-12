import { useEffect, useRef, useState, type FormEvent } from "react"
import type { AccountProfile, AccountRole } from "@/types/accounts"
import { getInitials } from "@/utils/format"
import { Arrow } from "@/utils/templateMotion"
import { Chimba, Chiva, Palenquera } from "@/components/CartagenaTearFooter"
import { CloseIcon, EyeIcon, EyeOffIcon, GoogleIcon } from "@/components/Icons"
import { AuthField } from "./AuthField"

type AuthMode = "login" | "register"

interface AuthSceneProps {
  mode: AuthMode
  registrationRole: AccountRole
  accounts: AccountProfile[]
  onSelectAccount: (id: string) => void
  onLogin: (email: string) => boolean
  onRegister: (role: AccountRole, name: string, email: string) => boolean
  onGoogleAuth: (role: AccountRole, name: string, email: string) => void
  onModeChange: (mode: AuthMode) => void
  onClose: () => void
}

const GOOGLE_DEMO_PROFILES = [
  { name: "Camila Mendoza", email: "camila.mendoza@gmail.com" },
  { name: "Mateo Arango", email: "mateo.arango@gmail.com" },
]

const ROLES = [
  { role: "turista", label: "Quiero explorar" },
  { role: "prestador", label: "Quiero ofrecer" },
] as const

const COPY = {
  login: {
    title: "Qué bueno",
    accent: "tenerte de vuelta",
    submit: "Iniciar sesión",
    switchQuestion: "¿Primera vez por aquí?",
    switchLabel: "Crear cuenta",
  },
  register: {
    title: "Crea tu cuenta",
    accent: "y vive Cartagena",
    submit: "Crear cuenta",
    switchQuestion: "¿Ya tienes cuenta?",
    switchLabel: "Iniciar sesión",
  },
} as const

const DEMO_LOGINS = [
  ["demo-tourist-valentina", "turista"],
  ["demo-provider-martha", "Martha (prestador)"],
  ["demo-provider-carpas-b", "Carpas B"],
  ["demo-liaison-boquilla", "enlace local"],
  ["demo-admin", "administración"],
] as const

const MIN_PASSWORD = 8
const isEmail = (value: string) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value.trim())

/**
 * Acceso en una ventana flotante de cristal, deliberadamente callado: una ilustración y una
 * sola acción de color. La ilustración informa: saluda en el login y refleja el rol elegido
 * en el registro. Se monta al abrir el diálogo, así que siempre empieza limpio.
 */
export function AuthScene({
  mode,
  registrationRole,
  accounts,
  onSelectAccount,
  onLogin,
  onRegister,
  onGoogleAuth,
  onModeChange,
  onClose,
}: AuthSceneProps) {
  const isRegister = mode === "register"
  const copy = COPY[mode]
  const nameRef = useRef<HTMLInputElement>(null)
  const emailRef = useRef<HTMLInputElement>(null)
  const passwordRef = useRef<HTMLInputElement>(null)

  const [role, setRole] = useState<AccountRole>(registrationRole)
  const [name, setName] = useState("")
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [showPassword, setShowPassword] = useState(false)
  const [touched, setTouched] = useState<{ name?: boolean; email?: boolean; password?: boolean }>({})
  const [submitted, setSubmitted] = useState(false)
  const [formError, setFormError] = useState("")
  const [googleOpen, setGoogleOpen] = useState(false)
  const [googleEmail, setGoogleEmail] = useState("")
  const [googleError, setGoogleError] = useState("")

  // Con ratón, listo para escribir al abrir; en táctil no se fuerza el teclado.
  useEffect(() => {
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return
    const frame = requestAnimationFrame(() => (nameRef.current ?? emailRef.current)?.focus())
    return () => cancelAnimationFrame(frame)
  }, [])

  const invalid = {
    name: isRegister && name.trim().length < 2,
    email: !isEmail(email),
    password: isRegister ? password.length < MIN_PASSWORD : password.length === 0,
  }
  const errors = {
    name: invalid.name && (touched.name || submitted) ? "Escribe tu nombre y apellido." : "",
    email: invalid.email && (touched.email || submitted) ? "Ingresa un correo válido, por ejemplo tu@correo.com." : "",
    password:
      invalid.password && (touched.password || submitted)
        ? isRegister
          ? `Usa al menos ${MIN_PASSWORD} caracteres para proteger tu cuenta.`
          : "Ingresa tu contraseña para continuar."
        : "",
  }

  // Salir de un campo vacío no es un error todavía: solo se avisa si ya había algo escrito.
  const touch = (field: keyof typeof touched, value: string) => {
    if (value) setTouched((previous) => ({ ...previous, [field]: true }))
  }

  // Al cambiar de modo se conserva el correo ya escrito.
  const switchMode = () => {
    setPassword("")
    setShowPassword(false)
    setTouched({})
    setSubmitted(false)
    setFormError("")
    setGoogleOpen(false)
    onModeChange(isRegister ? "login" : "register")
  }

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setSubmitted(true)
    setFormError("")
    if (invalid.name) return nameRef.current?.focus()
    if (invalid.email) return emailRef.current?.focus()
    if (invalid.password) return passwordRef.current?.focus()

    const ok = isRegister ? onRegister(role, name, email) : onLogin(email)
    if (ok) return
    setFormError(
      isRegister
        ? "Ya existe una cuenta con ese correo. Inicia sesión para continuar."
        : "No encontramos ese correo. Crea una cuenta o entra con un perfil de prueba.",
    )
    emailRef.current?.focus()
  }

  const handleGoogleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const trimmed = googleEmail.trim()
    if (!isEmail(trimmed)) {
      setGoogleError("Ingresa un correo de Google válido.")
      return
    }
    const derivedName = trimmed
      .split("@")[0]
      .replace(/[._-]+/g, " ")
      .replace(/\b\w/g, (char) => char.toUpperCase())
    onGoogleAuth(role, derivedName || "Viajero Google", trimmed)
  }

  return (
    <div className="ctg-auth">
      <button type="button" onClick={onClose} aria-label="Cerrar" className="ctg-auth-close">
        <CloseIcon />
      </button>

      <div className="ctg-auth-column">
        {googleOpen ? (
          <div className="ctg-panel-enter" key="google">
            <h1 id="account-center-title" className="ctg-auth-title">
              Continúa <em className="hj-serif">con Google</em>
            </h1>

            <div className="mt-8 space-y-3">
              {GOOGLE_DEMO_PROFILES.map((account) => (
                <button
                  key={account.email}
                  type="button"
                  onClick={() => onGoogleAuth(role, account.name, account.email)}
                  className="ctg-auth-account"
                >
                  <span className="ctg-auth-avatar bg-tinta">{getInitials(account.name)}</span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-bold">{account.name}</span>
                    <span className="block truncate text-[13px] text-tinta-muted">{account.email}</span>
                  </span>
                  <Arrow />
                </button>
              ))}
            </div>

            <div className="ctg-auth-or">o usa otro correo</div>
            <form onSubmit={handleGoogleSubmit} noValidate className="space-y-3">
              <AuthField
                label="Correo de Google"
                type="email"
                inputMode="email"
                autoComplete="email"
                autoCapitalize="none"
                spellCheck={false}
                placeholder="tunombre@gmail.com"
                value={googleEmail}
                error={googleError}
                onChange={(event) => {
                  setGoogleEmail(event.target.value)
                  setGoogleError("")
                }}
              />
              <SubmitButton>Entrar con Google</SubmitButton>
            </form>
            <button type="button" onClick={() => setGoogleOpen(false)} className="ctg-auth-text mx-auto mt-5 block">
              Volver al formulario
            </button>
          </div>
        ) : (
          <div className="ctg-panel-enter" key={mode}>
            <Illustration role={isRegister ? role : undefined} />
            <h1 id="account-center-title" className="ctg-auth-title">
              {copy.title} <em className="hj-serif">{copy.accent}</em>
            </h1>

            <form method="post" noValidate onSubmit={handleSubmit} className="mt-8 space-y-3">
              {isRegister && (
                <fieldset className="ctg-auth-roles">
                  <legend className="sr-only">¿Cómo quieres empezar?</legend>
                  {ROLES.map(({ role: value, label }) => (
                    <label key={value}>
                      <input
                        type="radio"
                        name="accountRole"
                        value={value}
                        checked={role === value}
                        onChange={() => setRole(value)}
                        className="sr-only"
                      />
                      {label}
                    </label>
                  ))}
                </fieldset>
              )}

              {isRegister && (
                <AuthField
                  ref={nameRef}
                  label="Nombre completo"
                  name="name"
                  type="text"
                  autoComplete="name"
                  enterKeyHint="next"
                  required
                  placeholder="Valeria Gómez"
                  value={name}
                  error={errors.name}
                  onBlur={() => touch("name", name)}
                  onChange={(event) => setName(event.target.value)}
                />
              )}

              <AuthField
                ref={emailRef}
                label="Correo electrónico"
                name="email"
                type="email"
                inputMode="email"
                autoComplete="username"
                autoCapitalize="none"
                spellCheck={false}
                enterKeyHint="next"
                required
                placeholder="tu@correo.com"
                value={email}
                error={errors.email}
                onBlur={() => touch("email", email)}
                onChange={(event) => {
                  setEmail(event.target.value)
                  setFormError("")
                }}
              />

              <AuthField
                ref={passwordRef}
                label={isRegister ? `Contraseña (mínimo ${MIN_PASSWORD})` : "Contraseña"}
                name="password"
                type={showPassword ? "text" : "password"}
                autoComplete={isRegister ? "new-password" : "current-password"}
                minLength={isRegister ? MIN_PASSWORD : 1}
                enterKeyHint="done"
                required
                value={password}
                error={errors.password}
                onBlur={() => touch("password", password)}
                onChange={(event) => setPassword(event.target.value)}
                trailing={
                  <button
                    type="button"
                    aria-pressed={showPassword}
                    aria-label={showPassword ? "Ocultar contraseña" : "Mostrar contraseña"}
                    onClick={() => setShowPassword((previous) => !previous)}
                    className="ctg-field-toggle"
                  >
                    {showPassword ? <EyeOffIcon className="h-5 w-5" /> : <EyeIcon className="h-5 w-5" />}
                  </button>
                }
              />

              {formError && (
                <p role="alert" className="rounded-2xl bg-rojo/10 px-4 py-3 text-sm font-medium text-rojo-hover">
                  {formError}
                </p>
              )}

              <div className="pt-1.5">
                <SubmitButton>{copy.submit}</SubmitButton>
              </div>
            </form>

            <div className="ctg-auth-or">o</div>
            <button type="button" onClick={() => setGoogleOpen(true)} className="ctg-auth-google">
              <GoogleIcon className="h-5 w-5 shrink-0" />
              Continuar con Google
            </button>

            <p className="ctg-auth-switch">
              {copy.switchQuestion}{" "}
              <button type="button" onClick={switchMode} className="ctg-auth-text">{copy.switchLabel}</button>
            </p>

            {isRegister ? (
              <p className="ctg-auth-demo">Prototipo: tu perfil se guarda solo en este navegador.</p>
            ) : (
              <p className="ctg-auth-demo leading-9">
                Probar como{" "}
                {DEMO_LOGINS.map(([id, label], index) =>
                  accounts.some((account) => account.id === id) ? (
                    <span key={id}>
                      {index > 0 && (index === DEMO_LOGINS.length - 1 ? " o " : ", ")}
                      <button type="button" onClick={() => onSelectAccount(id)}>
                        {label}
                      </button>
                    </span>
                  ) : null
                )}
              </p>
            )}
          </div>
        )}
      </div>
    </div>
  )
}

function Illustration({ role }: { role?: AccountRole }) {
  const Art = role === "turista" ? Chiva : role === "prestador" ? Palenquera : Chimba
  return (
    <div className="ctg-auth-art" data-role={role} key={role} aria-hidden="true">
      <Art />
    </div>
  )
}

function SubmitButton({ children }: { children: string }) {
  return (
    <button type="submit" className="ctg-auth-submit">
      {children}
    </button>
  )
}
