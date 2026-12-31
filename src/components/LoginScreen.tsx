import { useEffect, useRef, useState } from "react";
import {
  Animated,
  Easing,
  Image,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
  type TextInputProps,
} from "react-native";
import { useColors } from "../constants/colors";
import { theme } from "../constants/theme";
import { smoothLayout } from "../utils/motion";

const EMAIL_REGEX = /^\S+@\S+\.\S+$/;

function Field({ label, ...props }: TextInputProps & { label: string }) {
  const colors = useColors();
  const [focused, setFocused] = useState(false);
  return (
    <View style={styles.fieldWrap}>
      <Text style={[styles.fieldLabel, { color: colors.muted }]}>{label}</Text>
      <TextInput
        {...props}
        accessibilityLabel={label}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        style={[
          styles.input,
          {
            color: colors.text,
            borderBottomColor: focused ? colors.accent : colors.border,
          },
        ]}
      />
    </View>
  );
}

export default function LoginScreen({
  onContinue,
}: {
  onContinue: (name?: string) => void;
}) {
  const colors = useColors();
  const [isSignUp, setIsSignUp] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");

  // Smooth entrance animation
  const fade = useRef(new Animated.Value(0)).current;
  const lift = useRef(new Animated.Value(18)).current;
  const logoScale = useRef(new Animated.Value(0.88)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fade, {
        toValue: 1,
        duration: 420,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
      Animated.timing(lift, {
        toValue: 0,
        duration: 420,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
      Animated.spring(logoScale, {
        toValue: 1,
        friction: 6,
        tension: 90,
        useNativeDriver: true,
      }),
    ]).start();
  }, [fade, lift, logoScale]);

  const submit = () => {
    if (isSignUp && !name.trim()) return setError("Enter your name.");
    if (!EMAIL_REGEX.test(email.trim())) return setError("Enter a valid email address.");
    if (password.length < 8) return setError("Use at least 8 characters for your password.");
    setError("");
    onContinue(isSignUp ? name.trim() : undefined);
  };

  const switchMode = () => {
    smoothLayout(200);
    setIsSignUp((v) => !v);
    setError("");
  };

  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
    >
      <ScrollView
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={styles.scrollContent}
      >
        <Animated.View
          style={[
            styles.inner,
            {
              opacity: fade,
              transform: [{ translateY: lift }],
            },
          ]}
        >
          <Animated.View style={{ transform: [{ scale: logoScale }] }}>
            <Image
              source={require("../../assets/images/splash-icon.png")}
              style={styles.logo}
              accessibilityLabel="Medichan logo"
            />
          </Animated.View>
          <Text style={[styles.brand, { color: colors.text }]}>medichan</Text>
          <Text style={[styles.subtitle, { color: colors.muted }]}>
            {isSignUp ? "Create your account" : "Welcome back"}
          </Text>

          {isSignUp ? (
            <Field label="Name" value={name} onChangeText={setName} autoComplete="name" />
          ) : null}
          <Field
            label="Email"
            value={email}
            onChangeText={setEmail}
            autoCapitalize="none"
            autoCorrect={false}
            autoComplete="email"
            keyboardType="email-address"
          />
          <Field
            label="Password"
            value={password}
            onChangeText={setPassword}
            autoCapitalize="none"
            autoCorrect={false}
            autoComplete={isSignUp ? "new-password" : "current-password"}
            secureTextEntry={!showPassword}
            onSubmitEditing={submit}
          />
          <Pressable
            accessibilityRole="button"
            onPress={() => setShowPassword((v) => !v)}
            hitSlop={8}
            style={styles.togglePassword}
          >
            <Text style={[styles.toggleLabel, { color: colors.muted }]}>
              {showPassword ? "Hide password" : "Show password"}
            </Text>
          </Pressable>

          <Text
            accessibilityLiveRegion="polite"
            style={[styles.errorText, { color: colors.danger }]}
          >
            {error}
          </Text>

          <Pressable
            accessibilityRole="button"
            onPress={submit}
            style={({ pressed }) => [
              styles.primaryBtn,
              { backgroundColor: colors.accent },
              pressed && styles.primaryPressed,
            ]}
          >
            <Text style={[styles.primaryLabel, { color: colors.bg }]}>
              {isSignUp ? "Create account" : "Sign in"}
            </Text>
          </Pressable>

          <Pressable
            accessibilityRole="button"
            onPress={() => onContinue()}
            style={({ pressed }) => [styles.guestBtn, pressed && styles.linkPressed]}
          >
            <Text style={[styles.guestLabel, { color: colors.text }]}>Continue as guest</Text>
          </Pressable>

          <Pressable
            accessibilityRole="button"
            onPress={switchMode}
            style={({ pressed }) => [styles.switchBtn, pressed && styles.linkPressed]}
          >
            <Text style={[styles.switchLabel, { color: colors.muted }]}>
              {isSignUp ? "Already have an account? Sign in" : "New here? Create an account"}
            </Text>
          </Pressable>
        </Animated.View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: "center",
    padding: theme.spacing.xl,
  },
  inner: {
    width: "100%",
    maxWidth: 400,
    alignSelf: "center",
  },
  logo: {
    width: 140,
    height: 140,
    borderRadius: 70,
    alignSelf: "center",
    backgroundColor: "#FFFFFF",
  },
  brand: {
    fontSize: 30,
    fontWeight: "300",
    letterSpacing: 4,
    textAlign: "center",
    marginTop: 12,
  },
  subtitle: {
    textAlign: "center",
    marginTop: 6,
    marginBottom: 32,
  },
  fieldWrap: {
    marginBottom: theme.spacing.lg,
  },
  fieldLabel: {
    fontSize: 13,
  },
  input: {
    fontSize: 16,
    paddingVertical: 10,
    borderBottomWidth: 2,
  },
  togglePassword: {
    alignSelf: "flex-end",
  },
  toggleLabel: {
    fontSize: 13,
  },
  errorText: {
    fontWeight: "700",
    minHeight: 20,
    marginVertical: 12,
  },
  primaryBtn: {
    borderRadius: theme.radius.pill,
    paddingVertical: 15,
  },
  primaryPressed: {
    opacity: 0.85,
    transform: [{ scale: 0.99 }],
  },
  primaryLabel: {
    textAlign: "center",
    fontWeight: "800",
    fontSize: 16,
  },
  guestBtn: {
    paddingVertical: 14,
    marginTop: 8,
  },
  guestLabel: {
    textAlign: "center",
    fontWeight: "700",
  },
  switchBtn: {
    paddingVertical: 8,
  },
  switchLabel: {
    textAlign: "center",
  },
  linkPressed: {
    opacity: 0.7,
  },
});
