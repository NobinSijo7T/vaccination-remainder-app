import React, { useState } from 'react';
import {
  StyleSheet,
  Text,
  TextInput,
  TextInputProps,
  TouchableOpacity,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { BorderRadius, Colors, Shadows, Spacing, Typography } from '../../theme';

interface AppInputProps extends TextInputProps {
  label?: string;
  error?: string;
  hint?: string;
  leftIcon?: string;
  rightIcon?: string;
  onRightIconPress?: () => void;
  required?: boolean;
}

const AppInput: React.FC<AppInputProps> = ({
  label,
  error,
  hint,
  leftIcon,
  rightIcon,
  onRightIconPress,
  required,
  secureTextEntry,
  style,
  ...rest
}) => {
  const [visible, setVisible] = useState(!secureTextEntry);
  const [focused, setFocused] = useState(false);

  const isPassword = secureTextEntry !== undefined;

  const borderColor = error
    ? Colors.error
    : focused
    ? Colors.primary
    : Colors.gray200;

  return (
    <View style={styles.container}>
      {label && (
        <Text style={styles.label}>
          {label}
          {required && <Text style={styles.asterisk}> *</Text>}
        </Text>
      )}
      <View
        style={[
          styles.inputWrapper,
          { borderColor },
          focused && styles.focusedWrapper,
        ]}
      >
        {leftIcon && (
          <Ionicons
            name={leftIcon as any}
            size={19}
            color={focused ? Colors.primary : Colors.gray400}
            style={styles.leftIcon}
          />
        )}
        <TextInput
          {...rest}
          secureTextEntry={isPassword ? !visible : false}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          style={[
            styles.input,
            leftIcon ? styles.inputWithLeft : null,
            (rightIcon || isPassword) ? styles.inputWithRight : null,
            style,
          ]}
          placeholderTextColor={Colors.gray400}
        />
        {isPassword ? (
          <TouchableOpacity onPress={() => setVisible(!visible)} style={styles.rightIcon}>
            <Ionicons
              name={visible ? 'eye-outline' : 'eye-off-outline'}
              size={20}
              color={Colors.gray400}
            />
          </TouchableOpacity>
        ) : rightIcon ? (
          <TouchableOpacity onPress={onRightIconPress} style={styles.rightIcon}>
            <Ionicons name={rightIcon as any} size={20} color={Colors.gray400} />
          </TouchableOpacity>
        ) : null}
      </View>
      {error ? (
        <Text style={styles.error}>{error}</Text>
      ) : hint ? (
        <Text style={styles.hint}>{hint}</Text>
      ) : null}
    </View>
  );
};

const styles = StyleSheet.create({
  container: { marginBottom: Spacing.base },
  label: {
    fontSize: Typography.fontSize.sm,
    fontWeight: '600',
    color: Colors.gray700,
    marginBottom: Spacing.xs,
  },
  asterisk: { color: Colors.error },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.inputBackground,
    borderWidth: 1.5,
    borderRadius: BorderRadius.lg,
    ...Shadows.sm,
  },
  focusedWrapper: {
    ...Shadows.md,
  },
  input: {
    flex: 1,
    height: 50,
    paddingHorizontal: Spacing.base,
    fontSize: Typography.fontSize.base,
    color: Colors.gray900,
  },
  inputWithLeft: { paddingLeft: Spacing.sm },
  inputWithRight: { paddingRight: Spacing.sm },
  leftIcon: { marginLeft: Spacing.base },
  rightIcon: { paddingRight: Spacing.base, paddingLeft: Spacing.sm },
  error: {
    fontSize: Typography.fontSize.xs,
    color: Colors.error,
    marginTop: Spacing.xs,
    marginLeft: 2,
  },
  hint: {
    fontSize: Typography.fontSize.xs,
    color: Colors.gray500,
    marginTop: Spacing.xs,
    marginLeft: 2,
  },
});

export default AppInput;
