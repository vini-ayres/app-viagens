export const Radius = {
  small: 12,
  medium: 16,
  large: 20,
  pill: 999,
} as const;

export const Shadow = {
  card: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 3,
  },
} as const;

export const Brand = {
  primary: '#208AEF',
  /** Lighter blue-green end of the primary button gradient. */
  primaryAccent: '#2BC0D9',
  onPrimary: '#ffffff',
  success: '#1F9254',
  danger: '#D64545',
} as const;

/** Diagonal gradient used by primary (blue) buttons. */
export const PRIMARY_GRADIENT = `linear-gradient(135deg, ${Brand.primary} 0%, ${Brand.primaryAccent} 100%)`;

export const BadgeColor = {
  success: Brand.success,
  neutral: '#60646C',
  info: Brand.primary,
} as const;

export const CategoryTint = {
  passaporte: '#208AEF',
  reserva: '#D97C32',
  seguro: '#1F9254',
  voucher: '#B259D9',
  outro: '#60646C',
  documentos: '#208AEF',
  bagagem: '#D97C32',
  antes_de_viajar: '#B259D9',
} as const;

export function withOpacity(hex: string, alpha: number): string {
  const sanitized = hex.replace('#', '');
  const r = parseInt(sanitized.substring(0, 2), 16);
  const g = parseInt(sanitized.substring(2, 4), 16);
  const b = parseInt(sanitized.substring(4, 6), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}
