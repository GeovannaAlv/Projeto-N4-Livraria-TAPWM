import { useCallback, useState } from 'react';
import { View, Text, TextInput, FlatList, TouchableOpacity, StyleSheet } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { API_URL, COR, nomesStatus, mostrarNota } from '../config';

export default function Livros({ navigation }) {
  const [livros, setLivros] = useState([]);
  const [busca, setBusca] = useState('');
  const [status, setStatus] = useState('');
  const [erro, setErro] = useState('');

  useFocusEffect(
    useCallback(() => {
      carregar();
    }, [busca, status])
  );

  async function carregar() {
    const token = await AsyncStorage.getItem('token');
    const url = API_URL + '/livros?busca=' + encodeURIComponent(busca) + '&status=' + status;
    try {
      const resposta = await fetch(url, { headers: { Authorization: 'Bearer ' + token } });
      const dados = await resposta.json();
      if (resposta.status === 401) {
        await AsyncStorage.removeItem('token');
        navigation.replace('Login');
        return;
      }
      if (!resposta.ok) {
        setErro(dados.erro);
        return;
      }
      setErro('');
      setLivros(dados);
    } catch (err) {
      setErro('Não foi possível conectar na API');
    }
  }

  async function sair() {
    await AsyncStorage.removeItem('token');
    navigation.replace('Login');
  }

  function botaoFiltro(valor, texto) {
    return (
      <TouchableOpacity
        style={[estilos.filtro, status === valor && estilos.filtroAtivo]}
        onPress={() => setStatus(valor)}
      >
        <Text style={status === valor ? estilos.filtroTextoAtivo : estilos.filtroTexto}>{texto}</Text>
      </TouchableOpacity>
    );
  }

  return (
    <View style={estilos.tela}>
      <View style={estilos.topo}>
        <TouchableOpacity style={estilos.botao} onPress={() => navigation.navigate('LivroForm')}>
          <Text style={estilos.textoBotao}>+ Novo livro</Text>
        </TouchableOpacity>
        <TouchableOpacity onPress={sair}>
          <Text style={estilos.sair}>Sair</Text>
        </TouchableOpacity>
      </View>

      <TextInput placeholderTextColor="#888"
        style={estilos.input}
        placeholder="Buscar por título ou autor"
        value={busca}
        onChangeText={setBusca}
      />

      <View style={estilos.filtros}>
        {botaoFiltro('', 'Todos')}
        {botaoFiltro('quero_ler', 'Quero ler')}
        {botaoFiltro('lendo', 'Lendo')}
        {botaoFiltro('lido', 'Lido')}
      </View>

      {erro !== '' && <Text style={estilos.erro}>{erro}</Text>}

      <FlatList
        data={livros}
        keyExtractor={(item) => String(item.id)}
        ListEmptyComponent={<Text style={estilos.vazio}>Nenhum livro encontrado.</Text>}
        renderItem={({ item }) => (
          <TouchableOpacity
            style={estilos.card}
            onPress={() => navigation.navigate('LivroDetalhe', { id: item.id })}
          >
            <Text style={estilos.status}>{nomesStatus[item.status]}</Text>
            <Text style={estilos.titulo}>{item.titulo}</Text>
            <Text>{item.autor}</Text>
            <Text style={estilos.nota}>{mostrarNota(item.nota)}</Text>
          </TouchableOpacity>
        )}
      />
    </View>
  );
}

const estilos = StyleSheet.create({
  tela: { flex: 1, padding: 12, backgroundColor: '#f4f1ec' },
  topo: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 },
  botao: { backgroundColor: COR, paddingVertical: 10, paddingHorizontal: 16, borderRadius: 8 },
  textoBotao: { color: 'white', fontWeight: 'bold' },
  sair: { color: COR, fontWeight: 'bold' },
  input: {
    color: '#2b2622',
    color: '#2b2622',
    color: '#2b2622',
    backgroundColor: 'white',
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 8,
    padding: 10,
    fontSize: 16,
    marginBottom: 10,
  },
  filtros: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 10 },
  filtro: { borderWidth: 1, borderColor: COR, borderRadius: 20, paddingVertical: 5, paddingHorizontal: 12 },
  filtroAtivo: { backgroundColor: COR },
  filtroTexto: { color: COR },
  filtroTextoAtivo: { color: 'white' },
  card: { backgroundColor: 'white', padding: 14, borderRadius: 10, marginBottom: 10 },
  status: { fontSize: 12, color: '#6f665e' },
  titulo: { fontSize: 18, fontWeight: 'bold' },
  nota: { color: '#c58b00', marginTop: 4 },
  vazio: { textAlign: 'center', marginTop: 30, color: '#6f665e' },
  erro: { backgroundColor: '#fdecea', color: '#b3261e', padding: 10, borderRadius: 8, marginBottom: 10 },
});