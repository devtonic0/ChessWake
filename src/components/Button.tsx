
import React from 'react';
import { 
  TouchableOpacity, 
  Text, 
  StyleSheet, 
  ActivityIndicator,
  StyleProp,
  ViewStyle,
  TextStyle
} from 'react-native';
import { COLORS, FONT_SIZES, BORDER_RADIUS, SPACING } from '../utils/theme';

interface ButtonProps {
  title: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary' | 'outline';
  disabled?: boolean;
  loading?: boolean;
  style?: StyleProp<ViewStyle>;
  textStyle?: StyleProp<TextStyle>;
}

const Button: React.FC<ButtonProps> = ({
  title,
  onPress,
  variant = 'primary',
  disabled = false,
  loading = false,
  style,
  textStyle
}) => {
  const getButtonStyles = () => {
    switch (variant) {
      case 'primary':
        return [
          styles.button,
          styles.primaryButton,
          disabled && styles.disabledButton,
          style
        ];
      case 'secondary':
        return [
          styles.button,
          styles.secondaryButton,
          disabled && styles.disabledButton,
          style
        ];
      case 'outline':
        return [
          styles.button,
          styles.outlineButton,
          disabled && styles.disabledOutlineButton,
          style
        ];
    }
  };

  const getTextStyles = () => {
    switch (variant) {
      case 'primary':
        return [
          styles.buttonText,
          styles.primaryButtonText,
          disabled && styles.disabledButtonText,
          textStyle
        ];
      case 'secondary':
        return [
          styles.buttonText,
          styles.secondaryButtonText,
          disabled && styles.disabledButtonText,
          textStyle
        ];
      case 'outline':
        return [
          styles.buttonText,
          styles.outlineButtonText,
          disabled && styles.disabledOutlineText,
          textStyle
        ];
    }
  };

  return (
    <TouchableOpacity
      style={getButtonStyles()}
      onPress={onPress}
      disabled={disabled || loading}
      activeOpacity={0.8}
    >
      {loading ? (
        <ActivityIndicator 
          color={variant === 'outline' ? COLORS.GOLD_YELLOW : COLORS.DEEP_CHARCOAL} 
          size="small" 
        />
      ) : (
        <Text style={getTextStyles()}>{title}</Text>
      )}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  button: {
    paddingVertical: SPACING.M,
    paddingHorizontal: SPACING.L,
    borderRadius: BORDER_RADIUS.M,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 50,
  },
  primaryButton: {
    backgroundColor: COLORS.GOLD_YELLOW,
  },
  secondaryButton: {
    backgroundColor: COLORS.DEEP_CHARCOAL,
    borderWidth: 1,
    borderColor: COLORS.SOFT_GRAY,
  },
  outlineButton: {
    backgroundColor: 'transparent',
    borderWidth: 1,
    borderColor: COLORS.GOLD_YELLOW,
  },
  disabledButton: {
    backgroundColor: COLORS.SOFT_GRAY,
    opacity: 0.5,
  },
  disabledOutlineButton: {
    borderColor: COLORS.SOFT_GRAY,
    opacity: 0.5,
  },
  buttonText: {
    fontSize: FONT_SIZES.BODY,
    fontWeight: '600',
  },
  primaryButtonText: {
    color: COLORS.DEEP_CHARCOAL,
  },
  secondaryButtonText: {
    color: COLORS.BRIGHT_WHITE,
  },
  outlineButtonText: {
    color: COLORS.GOLD_YELLOW,
  },
  disabledButtonText: {
    color: COLORS.DEEP_CHARCOAL,
  },
  disabledOutlineText: {
    color: COLORS.SOFT_GRAY,
  },
});

export default Button;