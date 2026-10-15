import { Beer, Castle, Sparkles, Swords, UserRound, type LucideIcon } from 'lucide-react'

export type NavItem = {
  label: string
  subtitle: string
  icon: LucideIcon
  to: string
  mobile: boolean
}

// Fonte unica dos destinos do hub: rotulo tematico + subtitulo direto (spec do hub, secao 3.1).
export const NAV_ITEMS: NavItem[] = [
  { label: 'Taverna', subtitle: 'início', icon: Beer, to: '/', mobile: true },
  { label: 'Heróis', subtitle: 'personagens', icon: Swords, to: '/personagens', mobile: true },
  { label: 'Mesas', subtitle: 'campanhas', icon: Castle, to: '/campanhas', mobile: true },
  // No mobile o Grimorio fica dentro de Perfil (padrao de configuracoes agrupadas no perfil).
  { label: 'Grimório Arcano', subtitle: 'chaves de IA', icon: Sparkles, to: '/configuracoes', mobile: false },
]

export const PROFILE_ITEM: NavItem = {
  label: 'Perfil',
  subtitle: 'conta e tema',
  icon: UserRound,
  to: '/perfil',
  mobile: true,
}
