import React, { useState } from 'react';  // Import React and useState hook
import { View, TextInput, Button, Text, StyleSheet } from 'react-native';  // Components to build the UI
import axios from 'axios';  // Axios for making HTTP requests

export default function LoginScreen({ navigation }) {
  // UseState hooks to manage input fields
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  // Function to handle login
  const login = async () => {
    try {
      // Send POST request to login API with email and password
      const res = await axios.post('http://192.168.159.169:3000/api/auth/login', {
  email,
  password
});
      
      // If login is successful, navigate to Home screen with user data
      if (res.data.success) {
        navigation.navigate('Home', { token: res.data.token, role: res.data.role });
      } else {
        alert(res.data.message);  // Show message if login fails
      }
    } catch (err) {
      alert('Login failed');  // Handle any errors
    }
  };

  return (
    <View style={styles.container}>
      <Text>Email</Text>
      <TextInput value={email} onChangeText={setEmail} style={styles.input} />  {/* Email input */}
      <Text>Password</Text>
      <TextInput value={password} onChangeText={setPassword} secureTextEntry style={styles.input} />  {/* Password input */}
      <Button title="Login" onPress={login} />  {/* Login button */}
      <Text onPress={() => navigation.navigate('Signup')} style={styles.link}>Don't have an account? Signup</Text>  {/* Link to Signup */}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: 'center', padding: 20 },
  input: { borderWidth: 1, marginBottom: 10, padding: 8, borderRadius: 4 },
  link: { color: 'blue', marginTop: 10, textAlign: 'center' }
});