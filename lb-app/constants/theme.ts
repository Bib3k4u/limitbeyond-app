/**
 * Fitness App Theme - Dark theme with yellow/green accents
 */

import { Platform } from 'react-native';

// Primary accent colors from design
const primaryYellow = '#FFD700'; // Bright neon yellow
const primaryGreen = '#00FF88'; // Bright neon green
const accentOrange = '#FF6B35'; // Orange for calories
const accentBlue = '#4A90E2'; // Blue for secondary elements

export const Colors = {
  light: {
    text: '#11181C',
    background: '#fff',
    tint: primaryYellow,
    icon: '#687076',
    tabIconDefault: '#687076',
    tabIconSelected: primaryYellow,
  },
  dark: {
    text: '#FFFFFF',
    background: '#000000', // Pure black background
    cardBackground: '#1A1A1A', // Dark gray for cards
    tint: primaryYellow,
    icon: '#9BA1A6',
    tabIconDefault: '#9BA1A6',
    tabIconSelected: primaryYellow,
    // Specific colors from design
    primaryYellow,
    primaryGreen,
    accentOrange,
    accentBlue,
    textSecondary: '#9BA1A6',
    border: '#2A2A2A',
  },
};

export const Fonts = Platform.select({
  ios: {
    /** iOS `UIFontDescriptorSystemDesignDefault` */
    sans: 'system-ui',
    /** iOS `UIFontDescriptorSystemDesignSerif` */
    serif: 'ui-serif',
    /** iOS `UIFontDescriptorSystemDesignRounded` */
    rounded: 'ui-rounded',
    /** iOS `UIFontDescriptorSystemDesignMonospaced` */
    mono: 'ui-monospace',
  },
  default: {
    sans: 'normal',
    serif: 'serif',
    rounded: 'normal',
    mono: 'monospace',
  },
  web: {
    sans: "system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif",
    serif: "Georgia, 'Times New Roman', serif",
    rounded: "'SF Pro Rounded', 'Hiragino Maru Gothic ProN', Meiryo, 'MS PGothic', sans-serif",
    mono: "SFMono-Regular, Menlo, Monaco, Consolas, 'Liberation Mono', 'Courier New', monospace",
  },
});
