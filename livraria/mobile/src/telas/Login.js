import { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { API_URL, COR } from '../config';

export default function Login({ navigation }) {
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [erro, setErro] = useState('');

  async function entrar() {
    setErro('');
    try {
      const resposta = await fetch(API_URL + '/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim(), senha: senha }),
      });
      const dados = await resposta.json();
      if (!resposta.ok) {
        setErro(dados.erro);
        return;
      }
      await AsyncStorage.setItem('token', dados.token);
      navigation.replace('Livros');
    } catch (err) {
      setErro('Não foi possível conectar na API');
    }
  }

  return (
    <View style={estilos.tela}>
      <Text style={estilos.titulo}>Livraria</Text>

      {erro !== '' && <Text style={estilos.erro}>{erro}</Text>}

      <TextInput placeholderTextColor="#888"
        style={estilos.input}
        placeholder="Email"
        autoCapitalize="none"
        keyboardType="email-address"
        value={email}
        onChangeText={setEmail}
      />
      <TextInput placeholderTextColor="#888"
        style={estilos.input}
        placeholder="Senha"
        secureTextEntry
        value={senha}
        onChangeText={setSenha}
      />

      <TouchableOpacity style={estilos.botao} onPress={entrar}>
        <Text style={estilos.textoBotao}>Entrar</Text>
      </TouchableOpacity>

      <TouchableOpacity onPress={() => navigation.navigate('Cadastro')}>
        <Text style={estilos.link}>Não tem conta? Cadastre-se</Text>
      </TouchableOpacity>
    </View>
  );
}

const estilos = StyleSheet.create({
  tela: { flex: 1, justifyContent: 'center', padding: 24, backgroundColor: '#f4f1ec' },
  titulo: { fontSize: 30, fontWeight: 'bold', textAlign: 'center', color: COR, marginBottom: 24 },
  input: {
    color: '#2b2622',
    color: '#2b2622',
    color: '#2b2622',
    backgroundColor: 'white',
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 8,
    padding: 12,
    marginBottom: 12,
    fontSize: 16,
  },
  botao: { backgroundColor: COR, padding: 14, borderRadius: 8, alignItems: 'center' },
  textoBotao: { color: 'white', fontSize: 16, fontWeight: 'bold' },
  link: { color: COR, textAlign: 'center', marginTop: 20 },
  erro: { backgroundColor: '#fdecea', color: '#b3261e', padding: 10, borderRadius: 8, marginBottom: 12 },
});