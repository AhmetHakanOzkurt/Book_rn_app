// CategorySelector.js
import React, { memo } from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet } from 'react-native';
import { useCategory } from '../../context/CategoryContext';
import { useTheme } from '../../context/ThemeContext';
import { lightColors, darkColors } from '../../styles/colors';

const CategorySelector = () => {
    const { categories, selectedCategory, setSelectedCategory } = useCategory();
    const { theme } = useTheme();
    const colors = theme === 'light' ? lightColors : darkColors;

    return (
        <View style={styles.container}>
            <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.scrollContent}
            >
                <TouchableOpacity
                    style={[
                        styles.categoryButton,
                        selectedCategory === 'all' && styles.activeCategoryButton,
                        {
                            backgroundColor: selectedCategory === 'all' ? '#ff4757' : colors.cardBackground,
                            borderColor: colors.border
                        }
                    ]}
                    onPress={() => setSelectedCategory('all')}
                >
                    <Text style={[
                        styles.categoryText,
                        { color: selectedCategory === 'all' ? 'white' : colors.text }
                    ]}>
                        Tümü
                    </Text>
                </TouchableOpacity>

                {categories.map(category => (
                    <TouchableOpacity
                        key={category.id}
                        style={[
                            styles.categoryButton,
                            selectedCategory === category.id && styles.activeCategoryButton,
                            {
                                backgroundColor: selectedCategory === category.id ? category.color : colors.cardBackground,
                                borderColor: colors.border
                            }
                        ]}
                        onPress={() => setSelectedCategory(category.id)}
                    >
                        <Text style={[
                            styles.categoryText,
                            { color: selectedCategory === category.id ? 'white' : colors.text }
                        ]}>
                            {category.name}
                        </Text>
                    </TouchableOpacity>
                ))}
            </ScrollView>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        marginVertical: 10,
    },
    scrollContent: {
        paddingHorizontal: 16,
        paddingVertical: 8,
    },
    categoryButton: {
        paddingHorizontal: 16,
        paddingVertical: 8,
        borderRadius: 20,
        marginRight: 10,
        borderWidth: 1,
    },
    activeCategoryButton: {
        elevation: 4,
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.3,
        shadowRadius: 3,
    },
    categoryText: {
        fontSize: 14,
        fontWeight: '500',
    },
});

export default memo(CategorySelector);