import type { ChecklistCategory, DocumentCategory } from '@/models';
import type { SymbolName } from '@/utils/symbol';

export const DOCUMENT_CATEGORY_OPTIONS: { value: DocumentCategory; label: string }[] = [
  { value: 'passaporte', label: 'Passaporte' },
  { value: 'reserva', label: 'Reserva' },
  { value: 'seguro', label: 'Seguro' },
  { value: 'voucher', label: 'Voucher' },
  { value: 'outro', label: 'Outro' },
];

export const DOCUMENT_CATEGORY_LABEL: Record<DocumentCategory, string> = Object.fromEntries(
  DOCUMENT_CATEGORY_OPTIONS.map((option) => [option.value, option.label])
) as Record<DocumentCategory, string>;

export const DOCUMENT_CATEGORY_ICON: Record<DocumentCategory, SymbolName> = {
  passaporte: { ios: 'person.text.rectangle', android: 'badge', web: 'badge' },
  reserva: { ios: 'bed.double', android: 'bed', web: 'bed' },
  seguro: { ios: 'shield.lefthalf.filled', android: 'shield', web: 'shield' },
  voucher: { ios: 'ticket', android: 'confirmation_number', web: 'confirmation_number' },
  outro: { ios: 'folder', android: 'folder', web: 'folder' },
};

export const CHECKLIST_CATEGORY_OPTIONS: { value: ChecklistCategory; label: string }[] = [
  { value: 'documentos', label: 'Documentos' },
  { value: 'bagagem', label: 'Bagagem' },
  { value: 'antes_de_viajar', label: 'Antes de viajar' },
  { value: 'outro', label: 'Outro' },
];

export const CHECKLIST_CATEGORY_LABEL: Record<ChecklistCategory, string> = Object.fromEntries(
  CHECKLIST_CATEGORY_OPTIONS.map((option) => [option.value, option.label])
) as Record<ChecklistCategory, string>;
