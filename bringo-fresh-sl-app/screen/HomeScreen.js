import React, { useEffect, useState } from 'react';
import { View, Text, FlatList, StyleSheet } from 'react-native';
import axios from 'axios';

export default function HomeScreen() {
  const [chefs, setChefs] = useState([]);

  useEffect(() => {
    const fetchChefs = async () => {
      try {
        const res = await axios.get('http://192.168.159.169:3000/api/admin');
        setChefs(res.data);
      } catch (err) {
        console.error('Error fetching chefs:', err.message);
      }
    };
    fetchChefs();
  }, []);

  const renderItem = ({ item }) => (
    <View style={styles.card}>
      <Text style={styles.name}>{item.name} - {item.location}</Text>
      {item.menu.map((meal, index) => (
        <View key={index} style={styles.menuItem}>
          <Text>{meal.title} - Le{meal.price}</Text>
          <Text style={styles.desc}>{meal.description}</Text>
        </View>
      ))}
    </View>
  );

  return (
    <FlatList
      data={chefs}
      keyExtractor={(item) => item._id}
      renderItem={renderItem}
      contentContainerStyle={styles.container}
    />
  );
}

const styles = StyleSheet.create({
  container: { padding: 20 },
  card: { backgroundColor: '#fff', padding: 15, marginBottom: 15, borderRadius: 10, elevation: 2 },
  name: { fontWeight: 'bold', fontSize: 16 },
  menuItem: { marginTop: 5 },
  desc: { color: 'gray' }
});