import { forwardRef, useId, type InputHTMLAttributes, type ReactNode } from "react"

interface AuthFieldProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string
  error?: string
  trailing?: ReactNode
}

/** Campo con etiqueta flotante: descansa en la línea y sube al enfocar o escribir (solo CSS). */
export const AuthField = forwardRef<HTMLInputElement, AuthFieldProps>(function AuthField(
  { label, error, trailing, placeholder = " ", ...input },
  ref,
) {
  const id = useId()
  const messageId = `${id}-message`
  return (
    <div>
      <div className="ctg-field" data-invalid={error ? "" : undefined}>
        <div className="ctg-field-box">
          <input
            ref={ref}
            id={id}
            placeholder={placeholder}
            aria-invalid={Boolean(error)}
            aria-describedby={error ? messageId : undefined}
            {...input}
          />
          <label htmlFor={id}>{label}</label>
        </div>
        {trailing}
      </div>
      {error && (
        <p id={messageId} className="mt-1.5 pl-1 text-[13px] font-medium text-rojo">{error}</p>
      )}
    </div>
  )
})
