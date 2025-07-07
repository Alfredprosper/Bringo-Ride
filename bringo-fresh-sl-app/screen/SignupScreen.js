import React, { useState } from 'react';
import { View, TextInput, Button, Text, StyleSheet } from 'react-native';
import axios from 'axios';

export default function SignupScreen({ navigation }) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('user'); // you can later change to 'chef' if needed

  const signup = async () => {
    try {
      const res = await axios.post('http://192.168.159.169:3000/api/auth/signup', {
        name,
        email,
        phoneNumber,
        password,
        role,
      });

      if (res.data.success) {
        alert('Signup successful! Please log in.');
        navigation.navigate('Login');
      } else {
        alert(res.data.message);
      }
    } catch (err) {
      console.error('Signup error:', err.message);
      alert('Signup failed: ' + err.message);
    }
  };

  return (
    <View style={styles.container}>
      <Text>Name</Text>
      <TextInput value={name} onChangeText={setName} style={styles.input} />
      
      <Text>Email</Text>
      <TextInput value={email} onChangeText={setEmail} style={styles.input} />
      
      <Text>Phone Number</Text>
      <TextInput value={phoneNumber} onChangeText={setPhoneNumber} style={styles.input} />
      
      <Text>Password</Text>
      <TextInput value={password} onChangeText={setPassword} secureTextEntry style={styles.input} />
      
      <Button title="Signup" onPress={signup} />

      <Text onPress={() => navigation.navigate('Login')} style={styles.link}>
        Already have an account? Login
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: 'center', padding: 20 },
  input: { borderWidth: 1, marginBottom: 10, padding: 8, borderRadius: 4 },
  link: { color: 'blue', marginTop: 10, textAlign: 'center' }
});