// ErrorBoundary component - Catches and handles React component errors
import React, { Component, ErrorInfo, ReactNode } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { AlertTriangle } from 'lucide-react-native';
import { GlassCard, GlassButton } from './GlassCard';
import { THEME } from '../../constants/theme';

interface Props {
  children: ReactNode;
  fallback?: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
  errorInfo: ErrorInfo | null;
}

export class ErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = {
      hasError: false,
      error: null,
      errorInfo: null,
    };
  }

  static getDerivedStateFromError(error: Error): Partial<State> {
    // Update state so the next render will show the fallback UI
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo): void {
    this.setState({
      error,
      errorInfo,
    });

    // In production, you would send this to an error reporting service
    // Example: Sentry.captureException(error, { extra: errorInfo });
  }

  handleReset = (): void => {
    this.setState({
      hasError: false,
      error: null,
      errorInfo: null,
    });
  };

  render(): ReactNode {
    if (this.state.hasError) {
      // Custom fallback UI
      if (this.props.fallback) {
        return this.props.fallback;
      }

      // Default error UI
      return (
        <View style={styles.container}>
          <GlassCard style={styles.errorCard}>
            <View style={styles.errorIconContainer}>
              <AlertTriangle size={64} color={THEME.colors.accent} />
            </View>
            <Text style={styles.errorTitle}>Something went wrong</Text>
            <Text style={styles.errorMessage}>
              {this.state.error?.message || 'An unexpected error occurred'}
            </Text>

            {__DEV__ && this.state.errorInfo && (
              <View style={styles.devInfo}>
                <Text style={styles.devInfoTitle}>Debug Information:</Text>
                <Text style={styles.devInfoText} numberOfLines={10}>
                  {this.state.errorInfo.componentStack}
                </Text>
              </View>
            )}

            <GlassButton
              title="Try Again"
              onPress={this.handleReset}
              variant="primary"
              style={styles.retryButton}
            />
          </GlassCard>
        </View>
      );
    }

    return this.props.children;
  }
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: THEME.colors.background,
    justifyContent: 'center',
    alignItems: 'center',
    padding: THEME.spacing.lg,
  },
  errorCard: {
    width: '100%',
    alignItems: 'center',
    padding: THEME.spacing.xl,
  },
  errorIconContainer: {
    marginBottom: THEME.spacing.md,
  },
  errorTitle: {
    fontSize: THEME.fonts.sizes.xl,
    fontWeight: 'bold',
    color: THEME.colors.text.primary,
    marginBottom: THEME.spacing.sm,
    textAlign: 'center',
  },
  errorMessage: {
    fontSize: THEME.fonts.sizes.md,
    color: THEME.colors.text.secondary,
    textAlign: 'center',
    marginBottom: THEME.spacing.lg,
  },
  devInfo: {
    width: '100%',
    marginTop: THEME.spacing.md,
    padding: THEME.spacing.md,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: THEME.borderRadius.sm,
  },
  devInfoTitle: {
    fontSize: THEME.fonts.sizes.sm,
    fontWeight: '600',
    color: THEME.colors.accent,
    marginBottom: THEME.spacing.xs,
  },
  devInfoText: {
    fontSize: THEME.fonts.sizes.xs,
    color: THEME.colors.text.tertiary,
    fontFamily: 'monospace',
  },
  retryButton: {
    marginTop: THEME.spacing.md,
    minWidth: 150,
  },
});
