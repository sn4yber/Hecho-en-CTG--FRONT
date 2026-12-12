import CartagenaTearFooter from "@/components/CartagenaTearFooter"

interface FooterProps {
  onOpenHostOnboarding: () => void
}

export function Footer({ onOpenHostOnboarding }: FooterProps) {
  return <CartagenaTearFooter onOpenHostOnboarding={onOpenHostOnboarding} />
}
