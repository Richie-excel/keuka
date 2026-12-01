import { useTranslation } from 'react-i18next'
import { useTheme } from 'next-themes'
import { Monitor, Moon, Sun } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

const THEMES = [
  { value: 'light', icon: Sun, labelKey: 'nav.themeLight' },
  { value: 'dark', icon: Moon, labelKey: 'nav.themeDark' },
  { value: 'system', icon: Monitor, labelKey: 'nav.themeSystem' },
] as const

/**
 * Light, dark, or follow the device. Three visible buttons, like the language
 * switcher beside it, so the current choice can be seen at a glance.
 */
export function ThemeToggle() {
  const { t } = useTranslation()
  const { theme = 'light', setTheme } = useTheme()

  return (
    <div role="group" aria-label={t('nav.theme')} className="inline-flex items-center gap-0.5 rounded-xl border border-cocoa-100 bg-cocoa-50 p-0.5 dark:border-white/10 dark:bg-white/5">
      {THEMES.map(({ value, icon: Icon, labelKey }) => (
        <Button
          key={value}
          type="button"
          variant="ghost"
          size="sm"
          aria-pressed={theme === value}
          aria-label={t(labelKey)}
          title={t(labelKey)}
          onClick={() => setTheme(value)}
          className={cn(
            'min-h-8 min-w-9 rounded-xl px-2 py-3 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1',
            theme === value
              ? 'bg-card text-card-foreground shadow-sm dark:bg-white/20'
              : 'text-muted-foreground hover:bg-accent hover:text-accent-foreground',
          )}
        >
          <Icon className="size-4" aria-hidden="true" />
        </Button>
      ))}
    </div>
  )
}
