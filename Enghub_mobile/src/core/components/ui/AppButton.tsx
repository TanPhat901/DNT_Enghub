import React from 'react';
import { TouchableOpacity, Text, StyleSheet, ActivityIndicator, TouchableOpacityProps } from 'react-native';

interface AppButtonProps extends TouchableOpacityProps {
  title: string;
  isLoading?: boolean;
  variant?: 'primary' | 'secondary' | 'outline';
  size?: 'default' | 'small';
}

export default function AppButton({ title, isLoading, variant = 'primary', size = 'default', style, ...props }: AppButtonProps) {
  const getButtonStyle = () => {
    switch (variant) {
      case 'secondary':
        return styles.secondary;
      case 'outline':
        return styles.outline;
      default:
        return styles.primary;
    }
  };

  const getTextStyle = () => {
    switch (variant) {
      case 'outline':
        return styles.textOutline;
      default:
        return styles.textLight;
    }
  };

  return (
    <TouchableOpacity 
      style={[
        styles.button,
        size === 'small' && styles.buttonSmall,
        getButtonStyle(),
        props.disabled && styles.disabled,
        style,
      ]} 
      {...props}
    >
      {isLoading ? (
        <ActivityIndicator color={variant === 'outline' ? '#1D4ED8' : 'white'} />
      ) : (
        <Text style={[styles.text, size === 'small' && styles.textSmall, getTextStyle()]}>{title}</Text>
      )}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  button: {
    paddingVertical: 14,
    paddingHorizontal: 24,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
  },
  buttonSmall: {
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: 8,
  },
  primary: {
    backgroundColor: '#1D4ED8', // Xanh dương đậm
  },
  secondary: {
    backgroundColor: '#64748B', // Xám
  },
  outline: {
    backgroundColor: 'transparent',
    borderWidth: 1.5,
    borderColor: '#1D4ED8',
  },
  disabled: {
    opacity: 0.6,
  },
  text: {
    fontSize: 16,
    fontWeight: '600',
  },
  textSmall: {
    fontSize: 13,
  },
  textLight: {
    color: '#FFFFFF',
  },
  textOutline: {
    color: '#1D4ED8',
  }
});
