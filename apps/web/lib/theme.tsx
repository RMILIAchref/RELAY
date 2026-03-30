import Color from 'color';

export function generateThemeVars(primaryHex: string): Record<string, string> {
  const base = Color(primaryHex);

  return {
    '--color-primary-50':  base.lighten(0.55).hex(),
    '--color-primary-100': base.lighten(0.40).hex(),
    '--color-primary-200': base.lighten(0.25).hex(),
    '--color-primary-400': base.lighten(0.10).hex(),
    '--color-primary-600': primaryHex,
    '--color-primary-700': base.darken(0.10).hex(),
    '--color-primary-800': base.darken(0.22).hex(),
    '--color-primary-900': base.darken(0.35).hex(),
    
    // Derived semantic tokens
    '--color-btn-primary':    primaryHex,
    '--color-btn-primary-hover': base.darken(0.10).hex(),
    '--color-link':           primaryHex,
    '--color-focus-ring':     base.alpha(0.4).hexa(),
  };
}

export function ThemeProvider({ primaryColor }: { primaryColor: string }) {
  const vars = generateThemeVars(primaryColor);
  const css  = Object.entries(vars).map(([k, v]) => `${k}:${v}`).join(';');
  return <style>{`:root{${css}}`}</style>;
}
