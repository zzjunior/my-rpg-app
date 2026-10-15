import { Moon, Sun } from 'lucide-react'

import { Button } from '@/components/ui/button'
import { useTheme } from '@/features/theme/ThemeProvider'

export function ThemeToggle({ showLabel = false, className }: { showLabel?: boolean; className?: string }) {
  const { theme, toggleTheme } = useTheme()
  const isDark = theme === 'dark'
  const Icon = isDark ? Sun : Moon

  return (
    <Button
      variant="ghost"
      size={showLabel ? 'default' : 'icon'}
      className={className}
      onClick={toggleTheme}
      aria-label={isDark ? 'Ativar tema claro' : 'Ativar tema escuro'}
    >
      <Icon aria-hidden="true" />
      {showLabel && (isDark ? 'Tema claro' : 'Tema escuro')}
    </Button>
  )
}
