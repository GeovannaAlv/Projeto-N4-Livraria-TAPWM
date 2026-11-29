import { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet } from 'react-native';
import { API_URL, COR } from '../config';

export default function Cadastro({ navigation }) {
  const [nome, setNome] = useState('');
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [erro, setErro] = useState('');
  const [sucesso, setSucesso] = useState('');

  async function cadastrar() {
    setErro('');
    setSucesso('');
    try {
      const resposta = await fetch(API_URL + '/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ nome: nome, email: email.trim(), senha: senha }),
      });
      const dados = await resposta.json();
      if (!resposta.ok) {
        setErro(dados.erro);
        return;
      }
      setSucesso(dados.mensagem);
      setNome('');
      setEmail('');
      setSenha('');
    } catch (err) {
      setErro('Não foi possível conectar na API');
    }
  }

  return (
    <View style={estilos.tela}>
      {erro !== '' && <Text style={estilos.erro}>{erro}</Text>}
      {sucesso !== '' && <Text style={estilos.sucesso}>{sucesso}</Text>}

      <TextInput placeholderTextColor="#888" style={estilos.input} placeholder="Nome completo" value={nome} onChangeText={setNome} />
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
        placeholder="Senha (mínimo 6 caracteres)"
        secureTextEntry
        value={senha}
        onChangeText={setSenha}
      />

      <TouchableOpacity style={estilos.botao} onPress={cadastrar}>
        <Text style={estilos.textoBotao}>Cadastrar</Text>
      </TouchableOpacity>

      <TouchableOpacity onPress={() => navigation.goBack()}>
        <Text style={estilos.link}>Já tem conta? Entrar</Text>
      </TouchableOpacity>
    </View>
  );
}

const estilos = StyleSheet.create({
  tela: { flex: 1, padding: 24, backgroundColor: '#f4f1ec' },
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
  sucesso: { backgroundColor: '#e8f5e9', color: '#2e7d32', padding: 10, borderRadius: 8, marginBottom: 12 },
});