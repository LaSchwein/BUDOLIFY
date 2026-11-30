import { StyleSheet as BaseStyleSheet, Text, TextInput, View } from 'react-native';
import { withThemeStyles, useAppTheme, adaptThemeColor } from '@/lib/theme';

type ProfileFieldProps = {
  label: string;
  value: string;
  editable?: boolean;
  onChangeText?: (value: string) => void;
  autoCapitalize?: 'none' | 'sentences' | 'words' | 'characters';
  keyboardType?: 'default' | 'email-address' | 'phone-pad' | 'url';
};

export function ProfileField({
  label,
  value,
  editable = true,
  onChangeText,
  autoCapitalize,
  keyboardType,
}: ProfileFieldProps) {
  const { isDark } = useAppTheme();
  return (
    <View style={styles.field}>
      <Text style={[styles.label, isDark && styles.darkLabel]}>{label}</Text>
      <TextInput
        value={value}
        onChangeText={onChangeText}
        editable={editable}
        autoCapitalize={autoCapitalize}
        keyboardType={keyboardType}
        placeholder={label}
      placeholderTextColor={isDark ? '#adb8aa' : adaptThemeColor('color', '#85877e')}
        style={[
          styles.input,
          isDark && styles.darkInput,
          !editable && styles.readOnlyInput,
          isDark && !editable && styles.darkReadOnlyInput,
        ]}
      />
    </View>
  );
}

const StyleSheet = withThemeStyles(BaseStyleSheet);


const styles = StyleSheet.create({
  field: {
    gap: 6,
    marginBottom: 13,
  },
  label: {
    color: '#35463a',
    fontSize: 10,
    fontWeight: '700',
  },
  input: {
    minHeight: 43,
    borderWidth: 1,
    borderColor: '#dedfd5',
    borderRadius: 8,
    backgroundColor: '#fffefa',
    color: '#26372e',
    fontSize: 12,
    paddingHorizontal: 11,
  },
  readOnlyInput: {
    color: '#767c70',
    backgroundColor: '#f5f5ef',
  },
  darkInput: {
    borderColor: '#39473e',
    backgroundColor: '#19231e',
    color: '#e2e9e0',
  },
  darkLabel: {
    color: '#dce5d8',
  },
  darkReadOnlyInput: {
    backgroundColor: '#232f28',
    color: '#b8c3b4',
  },
});
