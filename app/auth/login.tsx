import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, KeyboardAvoidingView, Platform, Alert, Image } from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import { authAPI } from '@/utils/api';
import { storage } from '@/utils/storage';
import { DUMMY_USERS, USE_DUMMY_DATA } from '@/utils/dummyData';

export default function Login() {
  const [formData, setFormData] = useState({
    username: '',
    password: '',
  });
  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {
    const { username, password } = formData;

    if (!username.trim() || !password.trim()) {
      Alert.alert('Error', 'Please fill all fields');
      return;
    }

    setLoading(true);
    try {
      // Check dummy data first if enabled
      if (USE_DUMMY_DATA) {
        const dummyUser = DUMMY_USERS.find(
          (u) => u.username === username && u.password === password
        );

        if (dummyUser) {
          // Save dummy token and user data
          await storage.saveToken('dummy-token-' + dummyUser.id);
          await storage.saveUser({
            id: dummyUser.id,
            username: dummyUser.username,
            email: dummyUser.email,
            fullName: dummyUser.fullName,
            phone: dummyUser.phone,
          });

          Alert.alert('Success', 'Login successful! (Dummy Mode)');
          router.replace('/(tabs)');
          return;
        }
      }

      // If not found in dummy data or dummy disabled, try backend
      const response = await authAPI.login(username, password);
      
      // Save token and user data
      await storage.saveToken(response.data.token);
      await storage.saveUser(response.data.user);
      
      Alert.alert('Success', 'Login successful!');
      router.replace('/(tabs)');
    } catch (error: any) {
      Alert.alert('Error', error.response?.data?.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      style={styles.container}
    >
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <View style={styles.logoContainer}>
            <Image source={require('@/assets/images/logo.png')} style={styles.logo} resizeMode="contain" />
          </View>
          <Text style={styles.appName}>HealthAppoint</Text>
          <Text style={styles.tagline}>Book your health care appointment</Text>
          {/* <Text style={styles.title}>Welcome Back</Text> */}
          {/* <Text style={styles.subtitle}>Login to your account</Text> */}
        </View>

        <View style={styles.form}>
          {USE_DUMMY_DATA && (
            <View style={styles.dummyInfoBox}>
              <Ionicons name="information-circle" size={20} color="#006db0" />
              <View style={styles.dummyInfoContent}>
                <Text style={styles.dummyInfoTitle}>Demo Mode Active</Text>
                <Text style={styles.dummyInfoText}>
                  Try: testuser / password123
                </Text>
              </View>
            </View>
          )}

          <Input
            label="Username"
            placeholder="Enter your username"
            value={formData.username}
            onChangeText={(text) => setFormData({ ...formData, username: text })}
          />

          <Input
            label="Password"
            placeholder="Enter your password"
            value={formData.password}
            onChangeText={(text) => setFormData({ ...formData, password: text })}
            secureTextEntry
          />

          <Button
            title="Login"
            onPress={handleLogin}
            loading={loading}
            style={styles.button}
          />

          <View style={styles.footer}>
            <Text style={styles.footerText}>Don't have an account? </Text>
            <Text
              style={styles.signupLink}
              onPress={() => router.push('/auth/send-otp')}
            >
              Sign Up
            </Text>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  scrollContent: {
    flexGrow: 1,
    padding: 24,
    paddingTop: 60,
  },
  header: {
    alignItems: 'center',
    marginBottom: 40,
  },
  logoContainer: {
    width: 150,
    height: 150,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  logo: {
    width: '100%',
    height: '100%',
  },
  appName: {
    fontSize: 28,
    fontWeight: '700',
    color: '#006db0',
    marginBottom: 2,
  },
  tagline: {
    fontSize: 14,
    color: '#666',
    marginBottom: 16,
    fontStyle: 'italic',
  },
  title: {
    fontSize: 32,
    fontWeight: '700',
    color: '#333',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
  },
  form: {
    flex: 1,
  },
  dummyInfoBox: {
    flexDirection: 'row',
    backgroundColor: '#E3F2FD',
    padding: 12,
    borderRadius: 8,
    marginBottom: 16,
    gap: 8,
    alignItems: 'flex-start',
  },
  dummyInfoContent: {
    flex: 1,
  },
  dummyInfoTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#006db0',
    marginBottom: 2,
  },
  dummyInfoText: {
    fontSize: 12,
    color: '#0277BD',
  },
  button: {
    marginTop: 8,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: 24,
  },
  footerText: {
    fontSize: 14,
    color: '#666',
  },
  signupLink: {
    fontSize: 14,
    color: '#006db0',
    fontWeight: '600',
  },
});
