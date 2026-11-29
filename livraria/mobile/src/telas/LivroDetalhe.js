import { useCallback, useState } from 'react';
import { ScrollView, View, Text, TouchableOpacity, Alert, StyleSheet } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { API_URL, COR, nomesStatus, mostrarNota } from '../config';

export default function LivroDetalhe({ route, navigation }) {
  const { id } = route.params;
  const [livro, setLivro] = useState(null);
  const [erro, setErro] = useState('');
  
  useFocusEffect(
    useCallback(() => {
      carregar();
    }, [])
  );

  async function carregar() {
    const token = await AsyncStorage.getItem('token');
    try {
      const resposta = await fetch(API_URL + '/livros/' + id, {
        headers: { Authorization: 'Bearer ' + token },
      });
      const dados = await resposta.json();
      if (!resposta.ok) {
        setErro(dados.erro);
        return;
      }
      setLivro(dados);
    } catch (err) {
      setErro('Não foi possível conectar na API');
    }
  }

  function confirmarRemocao() {
    Alert.alert('Remover livro', 'Tem certeza?', [
      { text: 'Cancelar' },
      { text: 'Remover', onPress: remover },
    ]);
  }

  async function remover() {
    const token = await AsyncStorage.getItem('token');
    await fetch(API_URL + '/livros/' + id, {
      method: 'DELETE',
      headers: { Authorization: 'Bearer ' + token },
    });
    navigation.goBack();
  }

  if (erro !== '') return <Text style={estilos.erro}>{erro}</Text>;
  if (!livro) return <Text style={{ margin: 20 }}>Carregando...</Text>;

  return (
    <ScrollView style={estilos.tela}>
      <View style={estilos.card}>
        <Text style={estilos.status}>{nomesStatus[livro.status]}</Text>
        <Text style={estilos.titulo}>{livro.titulo}</Text>
        <Text style={estilos.autor}>{livro.autor}</Text>
        {livro.genero ? <Text style={estilos.genero}>{livro.genero}</Text> : null}
        <Text style={estilos.nota}>{mostrarNota(livro.nota)}</Text>

        <Text style={estilos.subtitulo}>Resenha</Text>
        <Text style={estilos.texto}>{livro.resenha || 'Nenhuma resenha escrita ainda.'}</Text>
      </View>

      <TouchableOpacity
        style={estilos.botao}
        onPress={() => navigation.navigate('LivroForm', { id: livro.id })}
      >
        <Text style={estilos.textoBotao}>Editar</Text>
      </TouchableOpacity>

      <TouchableOpacity style={[estilos.botao, { backgroundColor: '#b3261e' }]} onPress={confirmarRemocao}>
        <Text style={estilos.textoBotao}>Remover</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const estilos = StyleSheet.create({
  tela: { flex: 1, padding: 16, backgroundColor: '#f4f1ec' },
  card: { backgroundColor: 'white', padding: 16, borderRadius: 10 },
  status: { fontSize: 12, color: '#6f665e' },
  titulo: { fontSize: 24, fontWeight: 'bold' },
  autor: { fontSize: 16, color: '#6f665e' },
  genero: { color: '#6f665e', marginTop: 2 },
  nota: { color: '#c58b00', fontSize: 18, marginTop: 8 },
  subtitulo: { fontWeight: 'bold', marginTop: 16, marginBottom: 4 },
  texto: { fontSize: 16, lineHeight: 22 },
  botao: { backgroundColor: COR, padding: 14, borderRadius: 8, alignItems: 'center', marginTop: 12 },
  textoBotao: { color: 'white', fontSize: 16, fontWeight: 'bold' },
  erro: { backgroundColor: '#fdecea', color: '#b3261e', padding: 10, margin: 16, borderRadius: 8 },
});