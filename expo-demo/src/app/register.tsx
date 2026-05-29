import React, { useState } from 'react';
import { View, Text, StyleSheet, TextInput, TouchableOpacity, Alert, ActivityIndicator, Platform } from 'react-native';
import { useRouter } from 'expo-router';
import { request } from '../utils/request';

export default function RegisterScreen() {
  const router = useRouter();
  
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleRegister = async () => {
    if (!name.trim() || !phone.trim() || !username.trim() || !password.trim()) {
      if (Platform.OS === 'web') window.alert('请完整填写所有注册信息');
      else Alert.alert('提示', '请完整填写所有注册信息');
      return;
    }

    if (phone.length !== 11) {
      if (Platform.OS === 'web') window.alert('请输入正确的11位手机号码');
      else Alert.alert('提示', '请输入正确的11位手机号码');
      return;
    }

    setLoading(true);
    try {
      await request('/api/auth/register', {
        method: 'POST',
        body: { 
          name, 
          phone, 
          username, 
          password,
          // 默认分配为 普通员工(3) 和 其他部门(4)
          deptId: 4, 
          roleId: 3,
          status: 1, // 1表示在职状态
          empNo: `EMP${Math.floor(Math.random() * 90000) + 10000}`
        }
      });
      
      if (Platform.OS === 'web') {
        window.alert('恭喜您，账号注册成功！请使用该账号进行登录');
        router.replace('/login');
      } else {
        Alert.alert('注册成功', '恭喜您，账号注册成功！请使用该账号进行登录', [
          { text: '去登录', onPress: () => router.replace('/login') }
        ]);
      }
    } catch (err: any) {
      if (Platform.OS === 'web') {
        window.alert(err.message || '该用户名或手机号已被占用，请重试');
      } else {
        Alert.alert('注册失败', err.message || '该用户名或手机号已被占用，请重试');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <TouchableOpacity style={styles.backBtn} onPress={() => router.replace('/login')}>
        <Text style={styles.backText}>返回</Text>
      </TouchableOpacity>

      <Text style={styles.title}>新用户注册</Text>
      <Text style={styles.subtitle}>加入智催OA，开启高效办公新体验</Text>

      <View style={styles.form}>
        <TextInput 
          style={styles.input} 
          placeholder="请输入真实姓名 (如: 张三)" 
          value={name}
          onChangeText={setName}
          placeholderTextColor="rgba(255,255,255,0.5)" 
        />
        <TextInput 
          style={styles.input} 
          placeholder="请输入11位手机号码" 
          value={phone}
          onChangeText={setPhone}
          keyboardType="phone-pad"
          placeholderTextColor="rgba(255,255,255,0.5)" 
        />
        <TextInput 
          style={styles.input} 
          placeholder="请设置登录账号 (如: zhangsan)" 
          value={username}
          onChangeText={setUsername}
          autoCapitalize="none"
          placeholderTextColor="rgba(255,255,255,0.5)" 
        />
        <TextInput 
          style={styles.input} 
          placeholder="请设置登录密码" 
          secureTextEntry 
          value={password}
          onChangeText={setPassword}
          autoCapitalize="none"
          placeholderTextColor="rgba(255,255,255,0.5)" 
        />
        <TouchableOpacity style={styles.btn} onPress={handleRegister} disabled={loading}>
          {loading ? (
            <ActivityIndicator color="#4f46e5" />
          ) : (
            <Text style={styles.btnText}>立即注册</Text>
          )}
        </TouchableOpacity>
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
  backBtn: {
    position: 'absolute',
    top: 50,
    left: 30,
  },
  backText: {
    color: 'rgba(255,255,255,0.8)',
    fontSize: 16,
  },
  title: {
    color: '#fff',
    fontSize: 28,
    fontWeight: 'bold',
    marginBottom: 8,
    marginTop: 20,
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
  }
});
