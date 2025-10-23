import React, { createContext, useContext, useEffect, useState } from 'react';
import { Platform, Appearance } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

const ThemeContext = createContext();

export const ThemeProvider = ({ children }) => {
    const [theme, setTheme] = useState('light');

    // AsyncStorage'dan kaydedilmiş tema
    useEffect(() => {
        const loadTheme = async () => {
            const savedTheme = await AsyncStorage.getItem('theme');
            if (savedTheme) {
                setTheme(savedTheme);
            } else if (Platform.OS !== 'web') {
                // Sistem temasını algıla
                const colorScheme = Appearance.getColorScheme();
                setTheme(colorScheme || 'light');
            }
        };
        loadTheme();
    }, []);

    // Sistem temasındaki değişiklikleri dinle
    useEffect(() => {
        if (Platform.OS === 'web') return;

        const listener = Appearance.addChangeListener(({ colorScheme }) => {
            setTheme(colorScheme || 'light');
        });

        return () => listener.remove();
    }, []);

    const toggleTheme = async () => {
        const newTheme = theme === 'light' ? 'dark' : 'light';
        setTheme(newTheme);
        await AsyncStorage.setItem('theme', newTheme);
    };

    return (
        <ThemeContext.Provider value={{ theme, toggleTheme }}>
            {children}
        </ThemeContext.Provider>
    );
};

export const useTheme = () => useContext(ThemeContext);
