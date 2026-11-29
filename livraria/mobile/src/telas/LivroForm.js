import { useEffect, useState } from 'react';
import { ScrollView, Text, TextInput, TouchableOpacity, StyleSheet } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { API_URL, COR, nomesStatus } from '../config';

export default function LivroForm({ route, navigation }) {
  const id = route.params ? route.params.id : null; 
  const [titulo, setTitulo] = useState('');
  const [autor, setAutor] = useState('');
  const [genero, setGenero] = useState('');
  const [status, setStatus] = useState('quero_ler');
  const [nota, setNota] = useState(null);
  const [resenha, setResenha] = useState('');
  const [erro, setErro] = useState('');
  const [salvando, setSalvando] = useState(false);

  useEffect(() => {
    if (id) {
      carregarLivro();
    }
  }, []);

  async function carregarLivro() {
    const token = await AsyncStorage.getItem('token');
    const resposta = await fetch(API_URL + '/livros/' + id, {
      headers: { Authorization: 'Bearer ' + token },
    });
    const livro = await resposta.json();
    setTitulo(livro.titulo);
    setAutor(livro.autor);
    setGenero(livro.genero || '');
    setStatus(livro.status);
    setNota(livro.nota);
    setResenha(livro.resenha || '');
  }

  async function salvar() {
    if (salvando) return; 
    setErro('');
    setSalvando(true);

    const token = await AsyncStorage.getItem('token');
    const livro = {
      titulo: titulo,
      autor: autor,
      genero: genero || null,
      status: status,
      nota: nota,
      resenha: resenha || null,
    };

    const url = id ? API_URL + '/livros/' + id : API_URL + '/livros';
    const metodo = id ? 'PUT' : 'POST';

    try {
      const resposta = await fetch(url, {
        method: metodo,
        headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + token },
        body: JSON.stringify(livro),
      });
      if (!resposta.ok) {
        const dados = await resposta.json();
        setErro(dados.erro);
        setSalvando(false);
        return;
      }
      navigation.navigate('Livros');
    } catch (err) {
      setErro('Não foi possível conectar na API');
      setSalvando(false);
    }
  }

  function botaoOpcao(selecionado, texto, aoClicar) {
    return (
      <TouchableOpacity
        key={texto}
        style={[estilos.opcao, selecionado && estilos.opcaoAtiva]}
        onPress={aoClicar}
      >
        <Text style={selecionado ? estilos.opcaoTextoAtivo : estilos.opcaoTexto}>{texto}</Text>
      </TouchableOpacity>
    );
  }

  return (
    <ScrollView style={estilos.tela} keyboardShouldPersistTaps="handled">
      {erro !== '' && <Text style={estilos.erro}>{erro}</Text>}

      <Text style={estilos.label}>Título</Text>
      <TextInput placeholderTextColor="#888" style={estilos.input} value={titulo} onChangeText={setTitulo} />

      <Text style={estilos.label}>Autor</Text>
      <TextInput placeholderTextColor="#888" style={estilos.input} value={autor} onChangeText={setAutor} />

      <Text style={estilos.label}>Gênero</Text>
      <TextInput placeholderTextColor="#888" style={estilos.input} value={genero} onChangeText={setGenero} />

      <Text style={estilos.label}>Status</Text>
      <ScrollView horizontal>
        {Object.keys(nomesStatus).map((chave) =>
          botaoOpcao(status === chave, nomesStatus[chave], () => setStatus(chave))
        )}
      </ScrollView>

      <Text style={estilos.label}>Nota</Text>
      <ScrollView horizontal>
        {botaoOpcao(nota === null, 'Sem nota', () => setNota(null))}
        {[0, 1, 2, 3, 4, 5].map((n) => botaoOpcao(nota === n, String(n), () => setNota(n)))}
      </ScrollView>

      <Text style={estilos.label}>Resenha</Text>
      <TextInput placeholderTextColor="#888"
        style={[estilos.input, { height: 110, textAlignVertical: 'top' }]}
        multiline
        value={resenha}
        onChangeText={setResenha}
      />

      <TouchableOpacity
        style={[estilos.botao, salvando && { opacity: 0.6 }]}
        onPress={salvar}
        disabled={salvando}
      >
        <Text style={estilos.textoBotao}>{salvando ? 'Salvando...' : 'Salvar'}</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const estilos = StyleSheet.create({
  tela: { flex: 1, padding: 16, backgroundColor: '#f4f1ec' },
  label: { marginTop: 12, marginBottom: 4, color: '#6f665e' },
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
  },
  opcao: {
    borderWidth: 1,
    borderColor: COR,
    borderRadius: 20,
    paddingVertical: 6,
    paddingHorizontal: 14,
    marginRight: 8,
    backgroundColor: 'white',
  },
  opcaoAtiva: { backgroundColor: COR },
  opcaoTexto: { color: COR },
  opcaoTextoAtivo: { color: 'white' },
  botao: { backgroundColor: COR, padding: 14, borderRadius: 8, alignItems: 'center', marginTop: 24, marginBottom: 40 },
  textoBotao: { color: 'white', fontSize: 16, fontWeight: 'bold' },
  erro: { backgroundColor: '#fdecea', color: '#b3261e', padding: 10, borderRadius: 8 },
});