import { SymbolView } from 'expo-symbols';
import { router } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Radius } from '@/constants/style';
import { Fonts, MaxContentWidth, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

// Visual only — there is no real authentication in this prototype. Every
// option below simply moves on to the trips list.
export default function WelcomeScreen() {
  const theme = useTheme();

  function continueToApp() {
    router.replace('/minhas-viagens');
  }

  return (
    <ThemedView style={styles.container}>
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.hero}>
          <View style={styles.iconBadge}>
            <SymbolView
              name={{ ios: 'airplane', android: 'flight', web: 'flight' }}
              size={48}
              tintColor="#ffffff"
            />
          </View>
          <ThemedText type="title" style={[styles.title, { fontFamily: Fonts.rounded }]}>
            Bem-vindo ao{'\n'}Pasta de Viagem
          </ThemedText>
        </View>

        <View style={styles.actions}>
          <Pressable
            style={({ pressed }) => [styles.oauthButton, { borderColor: theme.backgroundSelected }, pressed && styles.pressed]}
            onPress={continueToApp}>
            <ThemedText type="code" style={styles.oauthIcon}>
              G
            </ThemedText>
            <ThemedText type="smallBold">Continuar com Google</ThemedText>
          </Pressable>

          <Pressable
            style={({ pressed }) => [styles.oauthButton, { borderColor: theme.backgroundSelected }, pressed && styles.pressed]}
            onPress={continueToApp}>
            <SymbolView
              name={{ ios: 'apple.logo', android: 'phone_iphone', web: 'phone_iphone' }}
              size={18}
              tintColor={theme.text}
            />
            <ThemedText type="smallBold">Continuar com Apple</ThemedText>
          </Pressable>

          <Pressable onPress={continueToApp} style={styles.emailLink}>
            <ThemedText type="small" themeColor="textSecondary">
              ou entrar com e-mail
            </ThemedText>
          </Pressable>
        </View>
      </SafeAreaView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  safeArea: {
    flex: 1,
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: Spacing.four,
    paddingVertical: Spacing.six,
    maxWidth: MaxContentWidth,
    alignSelf: 'center',
    width: '100%',
  },
  hero: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.four,
  },
  iconBadge: {
    width: 96,
    height: 96,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
    experimental_backgroundImage: 'linear-gradient(180deg, #3C9FFE, #0274DF)',
  },
  title: {
    textAlign: 'center',
    fontSize: 32,
    lineHeight: 38,
  },
  actions: {
    width: '100%',
    gap: Spacing.three,
  },
  oauthButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.two,
    borderWidth: 1,
    borderRadius: Radius.pill,
    paddingVertical: Spacing.three,
  },
  oauthIcon: {
    fontSize: 16,
    fontWeight: '700',
  },
  pressed: {
    opacity: 0.7,
  },
  emailLink: {
    alignItems: 'center',
    paddingVertical: Spacing.two,
  },
});
