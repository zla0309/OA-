import React, { useState } from 'react';
import { View, Text, StyleSheet, TextInput, TouchableOpacity, Alert, ActivityIndicator } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useStore } from '../store/useStore';
import { request } from '../utils/request';

export default function LoginScreen() {
  const router = useRouter();
  const setUserAndToken = useStore(state => state.setUserAndToken);
  
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const handleLogin = async () => {
    if (!username.trim() || !password.trim()) {
      Alert.alert('提示', '请输入账号和密码');
      return;
    }

    setLoading(true);
    try {
      const data = await request('/api/auth/login', {
        method: 'POST',
        body: { username, password }
      });
      
      setUserAndToken(data.user, data.token);
      router.replace('/workbench');
    } catch (err: any) {
      Alert.alert('登录失败', err.message || '用户名或密码错误');
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.logoContainer}>
        <Text style={styles.logoText}>OA</Text>
      </View>
      <Text style={styles.title}>智能OA办公</Text>
      <Text style={styles.subtitle}>高效办公 智慧管理</Text>

      <View style={styles.form}>
        <TextInput 
          style={styles.input} 
          placeholder="请输入手机号/工号/用户名" 
          value={username}
          onChangeText={setUsername}
          placeholderTextColor="rgba(255,255,255,0.5)" 
          autoCapitalize="none"
        />
        <View style={styles.pwdInputWrapper}>
          <TextInput 
            style={styles.pwdInput} 
            placeholder="请输入密码" 
            secureTextEntry={!showPassword}
            value={password}
            onChangeText={setPassword}
            placeholderTextColor="rgba(255,255,255,0.5)" 
            autoCapitalize="none"
          />
          <TouchableOpacity onPress={() => setShowPassword(!showPassword)} style={styles.eyeBtn}>
            <Ionicons name={showPassword ? "eye-outline" : "eye-off-outline"} size={20} color="rgba(255,255,255,0.6)" />
          </TouchableOpacity>
        </View>
        <TouchableOpacity style={styles.btn} onPress={handleLogin} disabled={loading}>
          {loading ? (
            <ActivityIndicator color="#4f46e5" />
          ) : (
            <Text style={styles.btnText}>登 录</Text>
          )}
        </TouchableOpacity>

        <View style={styles.options}>
          <Text style={styles.optionText}>忘记密码？</Text>
          <TouchableOpacity onPress={() => router.push('/register')}>
            <Text style={styles.optionText}>新用户注册</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.sso}>
          <Text style={styles.ssoTitle}>其他登录方式</Text>
          <View style={styles.ssoIcons}>
            <View style={styles.ssoIcon}><Text style={styles.ssoText}>企微</Text></View>
            <View style={styles.ssoIcon}><Text style={styles.ssoText}>钉钉</Text></View>
            <View style={styles.ssoIcon}><Text style={styles.ssoText}>微信</Text></View>
          </View>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#4f46e5',
    padding: 30,
    justifyContent: 'center',
  },
  logoContainer: {
    width: 64,
    height: 64,
    backgroundColor: 'rgba(255,255,255,0.2)',
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20,
  },
  logoText: {
    color: '#fff',
    fontSize: 24,
    fontWeight: 'bold',
  },
  title: {
    color: '#fff',
    fontSize: 28,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  subtitle: {
    color: 'rgba(255,255,255,0.8)',
    fontSize: 14,
    marginBottom: 40,
  },
  form: {
    width: '100%',
  },
  input: {
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderRadius: 25,
    padding: 16,
    paddingHorizontal: 24,
    color: '#fff',
    fontSize: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.2)',
  },
  pwdInputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderRadius: 25,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.2)',
    marginBottom: 16,
    paddingRight: 16,
  },
  pwdInput: {
    flex: 1,
    padding: 16,
    paddingHorizontal: 24,
    color: '#fff',
    fontSize: 16,
  },
  eyeBtn: {
    padding: 8,
  },
  btn: {
    backgroundColor: '#fff',
    borderRadius: 25,
    padding: 16,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 10,
    height: 54,
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowOffset: { width: 0, height: 4 },
    shadowRadius: 10,
    elevation: 4,
  },
  btnText: {
    color: '#4f46e5',
    fontSize: 16,
    fontWeight: 'bold',
    letterSpacing: 2,
  },
  options: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 20,
  },
  optionText: {
    color: 'rgba(255,255,255,0.6)',
    fontSize: 13,
  },
  sso: {
    marginTop: 60,
    alignItems: 'center',
  },
  ssoTitle: {
    color: 'rgba(255,255,255,0.5)',
    fontSize: 12,
    marginBottom: 20,
  },
  ssoIcons: {
    flexDirection: 'row',
    gap: 20,
  },
  ssoIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.1)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  ssoText: {
    color: '#fff',
    fontSize: 11,
  }
});
