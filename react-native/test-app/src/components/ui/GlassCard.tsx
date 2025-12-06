// Glass design system components - Belong's signature UI
import React from 'react';
import { 
  View, 
  Text,
  TouchableOpacity,
  ActivityIndicator,
  ViewStyle, 
  TextStyle,
  StyleSheet 
} from 'react-native';
import { BlurView } from 'expo-blur';
import { LinearGradient } from 'expo-linear-gradient';
import { THEME } from '../../constants/theme';

// Glass Card Component
interface GlassCardProps {
  children: React.ReactNode;
  blurIntensity?: number;
  borderRadius?: number;
  style?: ViewStyle;
  gradientColors?: readonly string[];
  contentContainerStyle?: ViewStyle;
}

export const GlassCard: React.FC<GlassCardProps> = ({
  children,
  blurIntensity = THEME.glass.blurIntensity,
  borderRadius = THEME.borderRadius.md,
  gradientColors = THEME.glass.gradientColors.card,
  style,
  contentContainerStyle = { padding: THEME.spacing.md },
}) => {
    return (
      <View style={StyleSheet.flatten([{ borderRadius, overflow: 'hidden' }, style])}>
        <BlurView 
          intensity={blurIntensity} 
          style={StyleSheet.absoluteFillObject}
          tint="dark"
        />
        
        <LinearGradient
          colors={gradientColors as [string, string]}
          style={StyleSheet.absoluteFillObject}
        />
        
        <View 
          style={{
            ...StyleSheet.absoluteFillObject,
            borderRadius,
            borderWidth: 1,
            borderColor: THEME.colors.border,
          }}
        />
        
        <View style={StyleSheet.flatten([styles.contentContainer, contentContainerStyle])}>
          {children}
        </View>
      </View>
    );
};

// Glass Button Component
interface GlassButtonProps {
  title: string | React.ReactElement;
  onPress: () => void;
  loading?: boolean;
  disabled?: boolean;
  style?: ViewStyle;
  textStyle?: TextStyle;
  variant?: 'primary' | 'secondary';
  accessibilityLabel?: string;
  accessibilityHint?: string;
  accessibilityRole?: 'button' | 'link' | 'none';
  accessibilityState?: { disabled?: boolean };
}

export const GlassButton: React.FC<GlassButtonProps> = ({
  title,
  onPress,
  loading = false,
  disabled = false,
  style,
  textStyle,
  variant = 'primary',
  accessibilityLabel,
  accessibilityHint,
  accessibilityRole = 'button',
  accessibilityState,
}) => {
  const gradientColors = variant === 'primary'
    ? THEME.glass.gradientColors.primary
    : THEME.glass.gradientColors.secondary;

  const borderRadius = THEME.borderRadius.md;

  return (
    <View style={StyleSheet.flatten([styles.button, { borderRadius, overflow: 'hidden' }, style])}>
      <BlurView
        intensity={THEME.glass.blurIntensity}
        style={StyleSheet.absoluteFillObject}
        tint="dark"
      />

      <LinearGradient
        colors={gradientColors as [string, string]}
        style={StyleSheet.absoluteFillObject}
      />

      <View
        style={{
          ...StyleSheet.absoluteFillObject,
          borderRadius,
          borderWidth: 1,
          borderColor: THEME.colors.border,
        }}
      />

      <TouchableOpacity
        onPress={onPress}
        disabled={disabled || loading}
        style={styles.buttonTouchable}
        activeOpacity={0.7}
        accessibilityLabel={accessibilityLabel || (typeof title === 'string' ? title : '')}
        accessibilityHint={accessibilityHint}
        accessibilityRole={accessibilityRole}
        accessibilityState={accessibilityState || { disabled: disabled || loading }}
      >
        {loading ? (
          <ActivityIndicator color={THEME.colors.text.primary} size="small" />
        ) : (
          <Text style={[styles.buttonText, textStyle]}>{title}</Text>
        )}
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  contentContainer: {
    padding: THEME.spacing.md,
  },
  button: {
    minHeight: 48,
    justifyContent: 'center',
    alignItems: 'center',
  },
  buttonContent: {
    width: '100%',
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center',
  },
  buttonTouchable: {
    width: '100%',
    paddingVertical: 14,
    paddingHorizontal: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  buttonText: {
    color: THEME.colors.text.primary,
    fontSize: THEME.fonts.sizes.md,
    fontWeight: '600',
    textAlign: 'center',
  },
});