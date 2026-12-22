import { Image } from 'expo-image';
import { router, useLocalSearchParams } from 'expo-router';
import * as Sharing from 'expo-sharing';
import { SymbolView } from 'expo-symbols';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, View } from 'react-native';
import { WebView } from 'react-native-webview';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Layout } from '@/constants/layout';
import { Brand } from '@/constants/style';
import { Fonts, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import type { TripDocument } from '@/models';
import { getDocument } from '@/storage/documentsRepository';

function isImage(document: TripDocument): boolean {
  return (
    document.mimeType.startsWith('image/') ||
    /\.(png|jpe?g|gif|webp|heic)$/i.test(document.originalFileName)
  );
}

export default function VisualizarDocumentoScreen() {
  const { docId } = useLocalSearchParams<{ docId: string }>();
  const [document, setDocument] = useState<TripDocument | null | undefined>(undefined);
  const theme = useTheme();

  useEffect(() => {
    let isMounted = true;
    (async () => {
      const found = await getDocument(docId);
      if (isMounted) setDocument(found ?? null);
    })();
    return () => {
      isMounted = false;
    };
  }, [docId]);

  async function handleShare() {
    if (document && (await Sharing.isAvailableAsync())) {
      await Sharing.shareAsync(document.localUri);
    }
  }

  return (
    <ThemedView style={styles.container}>
      <SafeAreaView style={styles.container} edges={['top', 'left', 'right', 'bottom']}>
        <View style={styles.header}>
          <ThemedText
            type="smallBold"
            numberOfLines={1}
            style={[styles.title, { fontFamily: Fonts.rounded }]}>
            {document?.name ?? 'Documento'}
          </ThemedText>
          <View style={styles.actions}>
            {document && (
              <Pressable
                accessibilityLabel="Compartilhar"
                hitSlop={12}
                onPress={handleShare}
                style={[styles.iconButton, { backgroundColor: theme.backgroundElement }]}>
                <SymbolView
                  name={{ ios: 'square.and.arrow.up', android: 'share', web: 'share' }}
                  size={16}
                  tintColor={Brand.primary}
                />
              </Pressable>
            )}
            <Pressable
              accessibilityLabel="Fechar"
              hitSlop={12}
              onPress={() => router.back()}
              style={[styles.iconButton, { backgroundColor: theme.backgroundElement }]}>
              <SymbolView
                name={{ ios: 'xmark', android: 'close', web: 'close' }}
                size={16}
                tintColor={theme.text}
              />
            </Pressable>
          </View>
        </View>

        <View style={styles.body}>
          {document === undefined && <ActivityIndicator color={Brand.primary} />}
          {document === null && (
            <ThemedText themeColor="textSecondary">Documento não encontrado.</ThemedText>
          )}
          {document && isImage(document) && (
            <Image source={{ uri: document.localUri }} style={styles.fill} contentFit="contain" />
          )}
          {document && !isImage(document) && (
            <WebView
              source={{ uri: document.localUri }}
              originWhitelist={['*']}
              allowFileAccess
              allowingReadAccessToURL={document.localUri}
              startInLoadingState
              style={[styles.fill, { backgroundColor: theme.background }]}
            />
          )}
        </View>
      </SafeAreaView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.three,
    paddingHorizontal: Layout.screenPadding,
    paddingTop: Spacing.three,
    paddingBottom: Spacing.three,
  },
  title: { flex: 1 },
  actions: { flexDirection: 'row', gap: Spacing.two },
  iconButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  body: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  fill: { flex: 1, alignSelf: 'stretch' },
});
