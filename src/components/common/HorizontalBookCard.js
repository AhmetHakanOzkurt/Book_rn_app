import React from 'react';
import { View, Text, Image, StyleSheet, Dimensions, TouchableOpacity } from 'react-native';
import { useTheme } from '../../context/ThemeContext';
import { lightColors, darkColors } from '../../styles/colors';

const { width } = Dimensions.get('window');
const CARD_WIDTH = width * 0.7;
const CARD_HEIGHT = 120; // Sabit yükseklik

const HorizontalBookCard = ({ book, onPress }) => {
    if (!book || !book.title) return null;

    const { theme } = useTheme();
    const colors = theme === 'light' ? lightColors : darkColors;

    const coverUrl = book.cover_i
        ? `https://covers.openlibrary.org/b/id/${book.cover_i}-M.jpg`
        : 'https://via.placeholder.com/150';

    return (
        <TouchableOpacity
            onPress={onPress}
            style={[styles.card, { backgroundColor: colors.cardBackground }]}
        >
            <Image
                source={{ uri: coverUrl }}
                style={styles.coverImage}
                onError={(e) => console.log("Resim yüklenemedi:", e.nativeEvent.error)}
            />
            <View style={styles.bookInfo}>
                <Text style={[styles.title, { color: colors.text }]} numberOfLines={2}>
                    {book.title}
                </Text>
                <Text
                    style={[styles.author, { color: colors.textSecondary }]}
                    numberOfLines={1}
                >
                    {book.author_name?.join(', ') || 'Yazar Bilinmiyor'}
                </Text>
            </View>
        </TouchableOpacity>
    );
};

const styles = StyleSheet.create({
    card: {
        width: CARD_WIDTH,
        height: CARD_HEIGHT, // Sabit yükseklik
        borderRadius: 12,
        overflow: 'hidden',
        elevation: 3,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.2,
        shadowRadius: 4,
        marginHorizontal: 8,
        flexDirection: 'row',
    },
    coverImage: {
        width: 80,
        height: '100%', // Kartın tam yüksekliği
        resizeMode: 'cover',
    },
    bookInfo: {
        flex: 1,
        padding: 10,
        justifyContent: 'center',
    },
    title: {
        fontSize: 16,
        fontWeight: 'bold',
        marginBottom: 4,
        lineHeight: 20, // Satır yüksekliği
    },
    author: {
        fontSize: 14,
        lineHeight: 18, // Satır yüksekliği
    },
});

export default HorizontalBookCard;