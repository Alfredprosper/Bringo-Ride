import React, { useState } from 'react';  // Import React and useState hook
import { View, Text, TextInput, Button, FlatList, StyleSheet } from 'react-native';  // Components for UI
import axios from 'axios';  // Axios for HTTP requests

export default function OrderScreen({ route, navigation }) {
  const { chef, token } = route.params;  // Get chef info and token from route params
  const [orderItems, setOrderItems] = useState([]);  // State for order items
  const [newItem, setNewItem] = useState({ name: '', price: '', quantity: '1' });  // New item state

  // Add new item to order
  const addItem = () => {
    if (newItem.name && newItem.price) {
      setOrderItems([...orderItems, { ...newItem, price: parseFloat(newItem.price), quantity: parseInt(newItem.quantity) }]);
      setNewItem({ name: '', price: '', quantity: '1' });
    }
  };

  // Place order by sending order data to the backend
  const placeOrder = async () => {
    const total = orderItems.reduce((sum, item) => sum + item.price * item.quantity, 0);  // Calculate total price
    try {
      await axios.post('http://<YOUR_IP>:3000/api/orders', {
        chefId: chef._id,
        items: orderItems,
        total,
        userId: 'USER_ID_HERE', // Handle user ID with token later
      }, { headers: { Authorization: token } });
      alert('Order placed');
      navigation.goBack();  // Go back after placing the order
    } catch (err) {
      alert('Failed to place order');
    }
  };

  return (
    <View style={styles.container}>
      <Text>Ordering from {chef.name}</Text>
      <TextInput placeholder="Item name" value={newItem.name} onChangeText={val => setNewItem({ ...newItem, name: val })} style={styles.input} />
      <TextInput placeholder="Price" value={newItem.price} keyboardType="numeric" onChangeText={val => setNewItem({ ...newItem, price: val })} style={styles.input} />
      <TextInput placeholder="Qty" value={newItem.quantity} keyboardType="numeric" onChangeText={val => setNewItem({ ...newItem, quantity: val })} style={styles.input} />
      <Button title="Add item" onPress={addItem} />
      <FlatList data={orderItems} keyExtractor={(_, i) => i.toString()} renderItem={({ item }) => (
        <Text>{item.name} x{item.quantity} - ${item.price}</Text>
      )} />
      <Button title="Place Order" onPress={placeOrder} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { padding: 20 },
  input: { borderWidth: 1, padding: 8, marginBottom: 10, borderRadius: 4 }
});