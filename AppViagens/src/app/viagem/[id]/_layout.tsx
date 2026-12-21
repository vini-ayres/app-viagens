import { useLocalSearchParams } from 'expo-router';
import { NativeTabs } from 'expo-router/native-tabs';
import { useColorScheme } from 'react-native';

import { Colors } from '@/constants/theme';
import { TripIdProvider } from '@/hooks/use-trip-id';

export default function TripTabsLayout() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const scheme = useColorScheme();
  const colors = Colors[scheme === 'dark' ? 'dark' : 'light'];

  return (
    <TripIdProvider id={id}>
      <NativeTabs
        backgroundColor={colors.background}
        indicatorColor={colors.backgroundElement}
        labelStyle={{ selected: { color: colors.text } }}>
        <NativeTabs.Trigger name="index">
          <NativeTabs.Trigger.Label>Resumo</NativeTabs.Trigger.Label>
          <NativeTabs.Trigger.Icon sf="doc.text" md="description" />
        </NativeTabs.Trigger>

        <NativeTabs.Trigger name="cofre">
          <NativeTabs.Trigger.Label>Documentos</NativeTabs.Trigger.Label>
          <NativeTabs.Trigger.Icon sf="lock.doc" md="folder" />
        </NativeTabs.Trigger>

        <NativeTabs.Trigger name="checklist">
          <NativeTabs.Trigger.Label>Checklist</NativeTabs.Trigger.Label>
          <NativeTabs.Trigger.Icon sf="checklist" md="checklist" />
        </NativeTabs.Trigger>

        <NativeTabs.Trigger name="roteiro">
          <NativeTabs.Trigger.Label>Roteiro</NativeTabs.Trigger.Label>
          <NativeTabs.Trigger.Icon sf="calendar" md="event" />
        </NativeTabs.Trigger>
      </NativeTabs>
    </TripIdProvider>
  );
}
