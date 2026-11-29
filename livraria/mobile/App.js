import { useEffect, useState } from 'react';
import { ActivityIndicator } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { COR } from './src/config';
import Login from './src/telas/Login';
import Cadastro from './src/telas/Cadastro';
import Livros from './src/telas/Livros';
import LivroForm from './src/telas/LivroForm';
import LivroDetalhe from './src/telas/LivroDetalhe';

const Stack = createNativeStackNavigator();

export default function App() {
  const [telaInicial, setTelaInicial] = useState(null);
  
  useEffect(() => {
    AsyncStorage.getItem('token').then((token) => {
      setTelaInicial(token ? 'Livros' : 'Login');
    });
  }, []);

  if (!telaInicial) {
    return <ActivityIndicator size="large" color={COR} style={{ marginTop: 100 }} />;
  }

  return (
    <NavigationContainer>
      <Stack.Navigator
        initialRouteName={telaInicial}
        screenOptions={{
          headerStyle: { backgroundColor: COR },
          headerTintColor: 'white',
        }}
      >
        <Stack.Screen name="Login" component={Login} options={{ title: 'Livraria' }} />
        <Stack.Screen name="Cadastro" component={Cadastro} options={{ title: 'Criar conta' }} />
        <Stack.Screen name="Livros" component={Livros} options={{ title: 'Meus livros' }} />
        <Stack.Screen name="LivroForm" component={LivroForm} options={{ title: 'Livro' }} />
        <Stack.Screen name="LivroDetalhe" component={LivroDetalhe} options={{ title: 'Detalhes' }} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}