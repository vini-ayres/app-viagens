import { Directory, File, Paths } from "expo-file-system";

const vaultDirectory = new Directory(Paths.document, "documents");

function ensureVaultDirectory(): void {
  if (!vaultDirectory.exists) {
    vaultDirectory.create();
  }
}

/**
 * Copies a file picked via expo-document-picker into the app's permanent
 * document storage, so it survives after the picker's cache is cleared.
 */
export async function copyPickedFileToVault(
  sourceUri: string,
  fileName: string
): Promise<string> {
  ensureVaultDirectory();
  const source = new File(sourceUri);
  const destination = new File(vaultDirectory, fileName);
  if (destination.exists) {
    destination.delete();
  }
  await source.copy(destination);
  return destination.uri;
}

export function deleteVaultFile(localUri: string): void {
  const file = new File(localUri);
  if (file.exists) {
    file.delete();
  }
}

export function vaultFileExists(localUri: string): boolean {
  return new File(localUri).exists;
}
