import Color from 'color';

/**
 * Generates a full Tailwind CSS palette (50-900) based on a single hex color.
 * It calculates lighter strings for 50-400 and darker strings for 700-900,
 * keeping the provided hex as the 600 base.
 * @param hex A valid hex color string (e.g. "#2563EB")
 * @returns An object containing CSS custom properties for the palette.
 */
export function getThemeVariables(hex: string): Record<string, string> {
  const variables: Record<string, string> = {};

  try {
    const baseColor = Color(hex);

    // Lighten
    variables['--color-primary-50'] = baseColor.lighten(0.95).hex();
    variables['--color-primary-100'] = baseColor.lighten(0.8).hex();
    variables['--color-primary-200'] = baseColor.lighten(0.6).hex();
    variables['--color-primary-300'] = baseColor.lighten(0.4).hex();
    variables['--color-primary-400'] = baseColor.lighten(0.2).hex();
    
    // Base (used for main actions)
    variables['--color-primary-500'] = baseColor.lighten(0.1).hex();
    variables['--color-primary-600'] = baseColor.hex();
    
    // Darken
    variables['--color-primary-700'] = baseColor.darken(0.2).hex();
    variables['--color-primary-800'] = baseColor.darken(0.4).hex();
    variables['--color-primary-900'] = baseColor.darken(0.6).hex();
    
  } catch (err) {
    // Fallback gracefully to default blue if invalid hex
    variables['--color-primary-50'] = '#eff6ff';
    variables['--color-primary-100'] = '#dbeafe';
    variables['--color-primary-200'] = '#bfdbfe';
    variables['--color-primary-300'] = '#93c5fd';
    variables['--color-primary-400'] = '#60a5fa';
    variables['--color-primary-500'] = '#3b82f6';
    variables['--color-primary-600'] = '#2563eb';
    variables['--color-primary-700'] = '#1d4ed8';
    variables['--color-primary-800'] = '#1e40af';
    variables['--color-primary-900'] = '#1e3a8a';
  }

  return variables;
}
