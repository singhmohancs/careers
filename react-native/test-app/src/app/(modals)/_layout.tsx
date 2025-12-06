// Modal layout for player and other modals
import { Stack, useRouter } from 'expo-router';
import { TouchableOpacity, StyleSheet, View } from 'react-native';
import { ChevronDown } from 'lucide-react-native';
import { THEME } from '../../constants/theme';
import { BlurView } from 'expo-blur';

export default function ModalLayout() {
  const router = useRouter();

  return (
    <Stack
      screenOptions={{
        headerStyle: {
          backgroundColor: THEME.colors.background,
        },
        headerTintColor: THEME.colors.text.primary,
        presentation: 'modal',
        headerShadowVisible: false,
      }}
    >
      <Stack.Screen
        name="player"
        options={{
          title: 'Now Playing',
          headerTransparent: true,
          headerLeft: () => (
            <TouchableOpacity
              onPress={() => router.back()}
              accessibilityLabel="Close player"
              accessibilityRole="button"
              accessibilityState={{ disabled: false }}
              accessibilityHint="Close player"
              style={styles.touchableContainer}
            >
              <ChevronDown size={24} color={THEME.colors.text.secondary} />
            </TouchableOpacity>
          ),
        }}
      />
      <Stack.Screen
        name="challenge-detail"
        options={{
          title: 'Challenge Details',
          headerTransparent: true,
          headerLeft: () => (
            <TouchableOpacity
              onPress={() => router.back()}
              accessibilityLabel="Close challenge details"
              accessibilityRole="button"
              accessibilityState={{ disabled: false }}
              accessibilityHint="Close challenge details"
              style={styles.touchableContainer}
            >
              <ChevronDown size={24} color={THEME.colors.text.secondary} />
            </TouchableOpacity>
          ),
        }}
      />
    </Stack>
  );
}

const styles = StyleSheet.create({
  touchableContainer: {
    display: 'flex',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingLeft: 5,
  }
});