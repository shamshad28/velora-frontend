import { Monitor, Moon, Sun } from 'lucide-react'
import { useId } from 'react'
import { useTheme, type ThemePreference } from '../context/themeContext'

export function ThemeToggle() {
  const { effectiveScheme, toggleTheme } = useTheme()
  const isDark = effectiveScheme === 'dark'
  const label = isDark ? 'Switch to light mode' : 'Switch to dark mode'

  return (
    <button
      type="button"
      className="btn btn-ghost btn-sm theme-toggle"
      onClick={toggleTheme}
      aria-label={label}
      title={label}
    >
      {isDark ? <Sun size={15} /> : <Moon size={15} />}
      <span>{isDark ? 'Light' : 'Dark'}</span>
    </button>
  )
}

export function ThemeSelector() {
  const { preference, systemScheme, setPreference } = useTheme()
  const groupName = useId()

  const options: { value: ThemePreference; label: string; icon: typeof Monitor }[] = [
    {
      value: 'system',
      label: `System (Currently ${systemScheme})`,
      icon: Monitor,
    },
    {
      value: 'light',
      label: 'Light',
      icon: Sun,
    },
    {
      value: 'dark',
      label: 'Dark',
      icon: Moon,
    },
  ]

  return (
    <fieldset className="theme-fieldset">
      <legend className="sr-only">Color theme</legend>
      <div className="theme-segmented">
        {options.map(({ value, label, icon: Icon }) => {
          const active = preference === value
          return (
            <label
              key={value}
              className={`theme-option ${active ? 'is-active' : ''}`}
            >
              <input
                type="radio"
                name={groupName}
                value={value}
                checked={active}
                onChange={() => setPreference(value)}
              />
              <Icon size={15} />
              <span>{label}</span>
            </label>
          )
        })}
      </div>
    </fieldset>
  )
}
