import React from 'react';
import { View, Text, Image, StyleSheet, Dimensions, TouchableOpacity } from 'react-native';
import { useTheme } from '../../context/ThemeContext';
import { lightColors, darkColors } from '../../styles/colors';

const { width } = Dimensions.get('window');
const CARD_WIDTH = width / 2 - 24;
const CARD_HEIGHT = 280;

const BookCard = ({ book, onPress, onLongPress }) => {
    if (!book || !book.title) return null;

    const { theme } = useTheme();
    const colors = theme === 'light' ? lightColors : darkColors;

    const coverUrl = book.cover_i
        ? `https://covers.openlibrary.org/b/id/${book.cover_i}-M.jpg`
        : 'https://via.placeholder.com/150';

    return (
        <TouchableOpacity
            onPress={onPress}
            onLongPress={onLongPress}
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
        height: CARD_HEIGHT,
        borderRadius: 12,
        overflow: 'hidden',
        elevation: 3,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.2,
        shadowRadius: 4,
        marginBottom: 8,
    },
    coverImage: {
        width: '100%',
        height: 200,
        resizeMode: 'cover',
    },
    bookInfo: {
        padding: 10,
        height: 80,
        justifyContent: 'center',
    },
    title: {
        fontSize: 14,
        fontWeight: 'bold',
        marginBottom: 4,
        textAlign: 'center',
        lineHeight: 18,
    },
    author: {
        fontSize: 12,
        textAlign: 'center',
        lineHeight: 16,
    },
});

export default BookCard;