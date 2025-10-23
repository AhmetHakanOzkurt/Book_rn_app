import React, { useState, useEffect } from 'react';
import {
    View,
    Text,
    Image,
    ScrollView,
    TouchableOpacity,
    ActivityIndicator,
    StyleSheet,
    Alert
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialIcons';
import LinearGradient from 'react-native-linear-gradient';
import { useTheme } from '../context/ThemeContext';
import { lightColors, darkColors } from '../styles/colors';
import { getBookDetails } from '../services/api';
import { getFavorites, addFavorite, removeFavorite } from '../services/storage';

const BookDetailScreen = ({ route }) => {
    let rawKey = route.params.bookId;
    const bookId = rawKey.replace('/works/', '');
    const { theme } = useTheme();
    const colors = theme === 'light' ? lightColors : darkColors;

    const [book, setBook] = useState(null);
    const [loading, setLoading] = useState(true);
    const [isFavorite, setIsFavorite] = useState(false);
    const [loadingFavorite, setLoadingFavorite] = useState(true);



    const handleAddFavorite = async () => {
        try {
            // Kitabın kategorisini belirle
            const categoryId = autoAssignCategory(book);
            const bookWithCategory = {
                ...book,
                categoryId,
                // Eksik olabilecek alanları tamamla
                cover_i: book.cover_i || book.covers?.[0],
                subjects: book.subjects || book.subject || []
            };

            // Favorilere ekle
            const success = await addFavorite(bookWithCategory);

            if (success) {
                Alert.alert('Başarılı', 'Kitap favorilere eklendi');
            } else {
                Alert.alert('Bilgi', 'Bu kitap zaten favorilerinizde');
            }
        } catch (error) {
            console.error('Favori ekleme hatası:', error);
            Alert.alert('Hata', 'Kitap favorilere eklenemedi');
        }
    };

    // Favori durumunu kontrol et
    useEffect(() => {
        const checkFavoriteStatus = async () => {
            try {
                const favorites = await getFavorites();
                setIsFavorite(favorites.some(fav => fav.key === bookId));
            } catch (error) {
                console.error("Favori durumu kontrol edilemedi:", error);
            } finally {
                setLoadingFavorite(false);
            }
        };
        const fetchBookDetails = async () => {
            try {
                const details = await getBookDetails(bookId);
                if (!details) throw new Error('Geçersiz kitap verisi');

                setBook(details);
                console.log("Kitap detayları yüklendi:", details);
            } catch (error) {
                console.error("Kitap detayları yüklenemedi:", error);
                // Hata durumunda bile en azından temel bilgileri gösterelim
                setBook({
                    title: route.params.title || 'Bilinmeyen Kitap',
                    authors: [{ name: route.params.author || 'Yazar Bilinmiyor' }],
                    cleanDescription: 'Kitap detayları yüklenemedi.',
                    coverUrl: 'https://via.placeholder.com/200x300?text=No+Cover'
                });
            } finally {
                setLoading(false);
            }
        };

        checkFavoriteStatus();
        fetchBookDetails();
    }, [bookId]);

    // Favori ekle/çıkar işlemi
    const toggleFavorite = async () => {
        try {
            if (isFavorite) {
                await removeFavorite(bookId);
                setIsFavorite(false);
                Alert.alert('Başarılı', 'Favorilerden kaldırıldı');
            } else {
                // Yazar bilgisini doğru formatta al
                let authorNames = [];
                if (book.authors && Array.isArray(book.authors)) {
                    authorNames = book.authors.map(author => author.name);
                } else if (route.params.author) {
                    authorNames = [route.params.author];
                } else {
                    authorNames = ['Yazar Bilinmiyor'];
                }

                // Kitap bilgilerini book state'inden al
                const favoriteData = {
                    key: bookId,
                    title: book.title,
                    author_name: authorNames,
                    cover_i: book.covers?.[0] || null
                };

                await addFavorite(favoriteData);
                setIsFavorite(true);
                Alert.alert('Başarılı', 'Favorilere eklendi');
            }
        } catch (error) {
            Alert.alert('Hata', 'İşlem başarısız oldu');
            console.error("Favori işlemi hatası:", error);
        }
    };
    // Yükleniyor ekranı
    if (loading) {
        return (
            <View style={[styles.center, { backgroundColor: colors.background }]}>
                <ActivityIndicator size="large" color={colors.primary} />
                <Text style={{ marginTop: 10, color: colors.text }}>Yükleniyor...</Text>
            </View>
        );
    }

    // Hata ekranı
    if (!book) {
        return (
            <View style={[styles.center, { backgroundColor: colors.background }]}>
                <Icon name="error-outline" size={40} color={colors.textSecondary} />
                <Text style={{ marginTop: 10, color: colors.text }}>Kitap bilgileri yüklenemedi</Text>
            </View>
        );
    }

    // Ana ekran
    return (
        <LinearGradient
            colors={[colors.primary, colors.secondary]}
            style={styles.container}
        >
            <ScrollView contentContainerStyle={styles.scrollContent}>
                {/* Kapak Resmi */}
                <View style={styles.coverContainer}>
                    <Image
                        source={{ uri: book.coverUrl }}
                        style={styles.coverImage}
                        resizeMode="contain"
                    />
                    <View style={styles.ratingBadge}>
                        <Icon name="star" size={16} color="#FFD700" />
                        <Text style={styles.ratingText}>4.8</Text>
                    </View>
                </View>

                {/* Detaylar */}
                <View style={styles.detailsContainer}>
                    <Text style={[styles.title, { color: colors.text }]}>{book.title}</Text>
                    <Text style={[styles.author, { color: colors.textSecondary }]}>
                        {book.authors.map(a => a.name).join(', ') || 'Yazar Bilinmiyor'}
                    </Text>

                    {/* Favori Butonu */}
                    <TouchableOpacity
                        onPress={toggleFavorite}
                        style={[styles.favoriteButton, { backgroundColor: colors.cardBackground }]}
                        disabled={loadingFavorite}
                    >
                        <Icon
                            name={isFavorite ? 'favorite' : 'favorite-border'}
                            size={24}
                            color="#ff4757"
                        />
                        <Text style={[styles.favoriteText, { color: colors.text }]}>
                            {loadingFavorite
                                ? 'Yükleniyor...'
                                : isFavorite
                                    ? 'Favorilerden Çıkar'
                                    : 'Favorilere Ekle'}
                        </Text>
                    </TouchableOpacity>

                    {/* Açıklama */}
                    <View style={styles.section}>
                        <Text style={[styles.sectionTitle, { color: colors.text }]}>Açıklama</Text>
                        <Text style={[styles.description, { color: colors.text }]}>
                            {book.cleanDescription}
                        </Text>
                    </View>

                    {/* Ekstra Bilgi */}
                    <View style={styles.detailsRow}>
                        <View style={styles.detailItem}>
                            <Icon name="menu-book" size={20} color={colors.textSecondary} />
                            <Text style={[styles.detailText, { color: colors.text }]}>320 sayfa</Text>
                        </View>
                        <View style={styles.detailItem}>
                            <Icon name="category" size={20} color={colors.textSecondary} />
                            <Text style={[styles.detailText, { color: colors.text }]}>Kişisel Gelişim</Text>
                        </View>
                    </View>
                </View>
            </ScrollView>
        </LinearGradient>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    scrollContent: {
        paddingBottom: 30,
    },
    center: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    coverContainer: {
        alignItems: 'center',
        marginTop: 20,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 6,
    },
    coverImage: {
        width: 200,
        height: 300,
        borderRadius: 12,
        backgroundColor: '#fff',
    },
    ratingBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: 'rgba(0,0,0,0.7)',
        paddingHorizontal: 10,
        paddingVertical: 4,
        borderRadius: 20,
        marginTop: 10,
    },
    ratingText: {
        color: '#fff',
        marginLeft: 5,
        fontWeight: 'bold',
    },
    detailsContainer: {
        padding: 20,
    },
    title: {
        fontSize: 24,
        fontWeight: 'bold',
        marginBottom: 8,
        textAlign: 'center',
    },
    author: {
        fontSize: 16,
        marginBottom: 16,
        textAlign: 'center',
    },
    favoriteButton: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 12,
        borderRadius: 25,
        marginVertical: 16,
    },
    favoriteText: {
        marginLeft: 8,
        fontWeight: '500',
    },
    section: {
        marginTop: 20,
    },
    sectionTitle: {
        fontSize: 18,
        fontWeight: 'bold',
        marginBottom: 10,
        borderBottomWidth: 1,
        borderBottomColor: 'rgba(0,0,0,0.1)',
        paddingBottom: 5,
    },
    description: {
        fontSize: 16,
        lineHeight: 24,
    },
    detailsRow: {
        flexDirection: 'row',
        justifyContent: 'space-around',
        marginTop: 25,
    },
    detailItem: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    detailText: {
        marginLeft: 8,
    },
});

export default BookDetailScreen;
