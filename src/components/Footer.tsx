import { Arrow } from "@/utils/templateMotion"

interface FooterProps {
  onResetDemo: () => void
  onOpenHostOnboarding: () => void
}

export function Footer({ onResetDemo, onOpenHostOnboarding }: FooterProps) {
  return (
    <footer className="hj-foot" data-spy="contact" id="hj-contact">
      <div>
        <h5>
          Tu Cartagena, <span className="hj-serif">con sello local.</span>
        </h5>
        <button
          type="button"
          className="hj-foot-btn"
          onClick={onOpenHostOnboarding}
        >
          Publicar como prestador local
          <Arrow />
        </button>
      </div>
      <small>
        <strong className="font-bold text-white">yosoyctg</strong> — turismo inclusivo y formal
        <br />
        La Boquilla · Crespo · Marbella · Gran Malecón del Mar
        <br />
        <button
          type="button"
          onClick={onResetDemo}
          className="mt-2 underline underline-offset-2 opacity-80 hover:opacity-100"
        >
          Restablecer datos demo
        </button>
      </small>
    </footer>
  )
}
