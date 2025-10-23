import React from 'react';
import { StatusBar, LogBox } from 'react-native'; // LogBox'ı import edin
import { ThemeProvider } from './src/context/ThemeContext';
import { CategoryProvider } from './src/context/CategoryContext';
import AppNavigator from './src/navigation/AppNavigator';
import { NavigationContainer } from '@react-navigation/native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';

// Tüm logları gizle (isteğe bağlı, hata ayıklama sırasında)
LogBox.ignoreAllLogs();

const App = () => {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <ThemeProvider>
        <CategoryProvider>
          <NavigationContainer>
            <StatusBar barStyle="light-content" />
            <AppNavigator />
          </NavigationContainer>
        </CategoryProvider>
      </ThemeProvider>
    </GestureHandlerRootView>
  );
};

export default App;