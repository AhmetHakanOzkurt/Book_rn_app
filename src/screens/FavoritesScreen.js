// FavoritesScreen.js - Kategori sistemi eklenmiş sürüm
import React, { useState, useEffect, useCallback } from 'react';
import {
    View,
    Text,
    FlatList,
    StyleSheet,
    TouchableOpacity,
    Alert,
    Dimensions,
    Modal,
    ScrollView,
    RefreshControl
} from 'react-native';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import { useTheme } from '../context/ThemeContext';
import { useCategory } from '../context/CategoryContext';
import { getFavorites, removeFavorite, updateFavoriteCategories } from '../services/storage';
import LinearGradient from 'react-native-linear-gradient';
import BookCard from '../components/common/BookCard';
import CategorySelector from '../components/common/CategorySelector';
import { lightColors, darkColors } from '../styles/colors';
import Icon from 'react-native-vector-icons/MaterialIcons';

const { width } = Dimensions.get('window');
const CARD_WIDTH = width / 2 - 24;

const getTextColorForBackground = (backgroundColor) => {
    if (!backgroundColor) return 'white';
    const hex = backgroundColor.replace('#', '');
    const r = parseInt(hex.substr(0, 2), 16);
    const g = parseInt(hex.substr(2, 2), 16);
    const b = parseInt(hex.substr(4, 2), 16);
    const brightness = ((r * 299) + (g * 587) + (b * 114)) / 1000;
    return brightness > 128 ? 'black' : 'white';
};

const FavoritesScreen = () => {
    const navigation = useNavigation();
    const { theme } = useTheme();
    const {
        selectedCategory,
        setSelectedCategory,
        categories,
        assignCategoryToBook,
        autoAssignCategory,
        getBookCategory
    } = useCategory();

    const [favorites, setFavorites] = useState([]);
    const [filteredFavorites, setFilteredFavorites] = useState([]);
    const [showCategoryModal, setShowCategoryModal] = useState(false);
    const [selectedBook, setSelectedBook] = useState(null);
    const [refreshing, setRefreshing] = useState(false);

    const colors = theme === 'light' ? lightColors : darkColors;

    // Favorileri yükle ve kategorileri güncelle
    const loadFavorites = async () => {
        try {
            const favoriteBooks = await getFavorites();

            // Her kitap için kategori kontrolü yap
            const updatedFavorites = favoriteBooks.map(book => {
                let categoryId = book.categoryId || getBookCategory(book.key);

                // Eğer kategori hala yoksa otomatik ata
                if (!categoryId || categoryId === 'unknown') {
                    categoryId = autoAssignCategory(book);
                }

                return { ...book, categoryId };
            });

            // Güncellenmiş favorileri kaydet
            await updateFavoriteCategories(() => updatedFavorites);

            setFavorites(updatedFavorites);
            filterFavoritesByCategory(updatedFavorites, selectedCategory);
        } catch (error) {
            console.error('Favoriler yüklenemedi:', error);
        }
    };

    // Kategori filtreleme
    const filterFavoritesByCategory = (favs, category) => {
        if (category === 'all') {
            setFilteredFavorites(favs);
        } else {
            const filtered = favs.filter(book => {
                const bookCategory = book.categoryId || getBookCategory(book.key);
                return bookCategory === category;
            });
            setFilteredFavorites(filtered);
        }
    };

    // Sayfa odağa geldiğinde favorileri yükle
    useFocusEffect(
        useCallback(() => {
            loadFavorites();
        }, [])
    );

    // Kategori değiştiğinde filtreleme yap
    useEffect(() => {
        filterFavoritesByCategory(favorites, selectedCategory);
    }, [selectedCategory]);

    // Yenileme fonksiyonu
    const handleRefresh = async () => {
        setRefreshing(true);
        await loadFavorites();
        setRefreshing(false);
    };

    // Favoriyi kaldır
    const handleRemoveFavorite = async (bookId) => {
        Alert.alert(
            'Favorilerden Kaldır',
            'Bu kitabı favorilerden kaldırmak istediğinize emin misiniz?',
            [
                { text: 'İptal', style: 'cancel' },
                {
                    text: 'Kaldır',
                    onPress: async () => {
                        try {
                            await removeFavorite(bookId);
                            await loadFavorites();
                            Alert.alert('Başarılı', 'Kitap favorilerden kaldırıldı');
                        } catch (error) {
                            Alert.alert('Hata', 'Kitap kaldırılamadı');
                        }
                    },
                    style: 'destructive'
                }
            ]
        );
    };

    // Kategori güncelle
    const handleUpdateCategory = async (book, categoryId) => {
        try {
            // Context'te güncelle
            await assignCategoryToBook(book.key, categoryId);

            // Storage'da güncelle
            await updateFavoriteCategories((favs) =>
                favs.map(f => f.key === book.key ? { ...f, categoryId } : f)
            );

            // Yerel state'i güncelle
            await loadFavorites();

            setShowCategoryModal(false);
            Alert.alert('Başarılı', 'Kategori güncellendi');
        } catch (error) {
            console.error('Kategori güncellenemedi:', error);
            Alert.alert('Hata', 'Kategori güncellenemedi');
        }
    };

    // Kategori istatistikleri
    const getCategoryStats = () => {
        const stats = {};
        categories.forEach(cat => {
            stats[cat.id] = favorites.filter(book =>
                (book.categoryId || getBookCategory(book.key)) === cat.id
            ).length;
        });
        return stats;
    };

    const categoryStats = getCategoryStats();

    const renderBookItem = ({ item }) => (
        <View style={styles.bookItem}>
            <BookCard
                book={item}
                onPress={() => navigation.navigate("BookDetail", { bookId: item.key })}
                onLongPress={() => {
                    setSelectedBook(item);
                    setShowCategoryModal(true);
                }}
            />
            <TouchableOpacity
                style={[styles.removeButton, { backgroundColor: colors.error || '#ff4757' }]}
                onPress={() => handleRemoveFavorite(item.key)}
            >
                <Icon name="delete" size={20} color="white" />
            </TouchableOpacity>

            {/* Kategori etiketi */}
            <View style={[
                styles.categoryBadge,
                { backgroundColor: categories.find(c => c.id === (item.categoryId || getBookCategory(item.key)))?.color || colors.primary }
            ]}>
                <Text style={styles.categoryBadgeText}>
                    {categories.find(c => c.id === (item.categoryId || getBookCategory(item.key)))?.name || 'Belirsiz'}
                </Text>
            </View>
        </View>
    );

    const renderEmptyComponent = () => (
        <View style={styles.emptyContainer}>
            <Icon name="favorite-border" size={60} color={colors.textSecondary} />
            <Text style={[styles.emptyText, { color: colors.textSecondary }]}>
                {selectedCategory === 'all'
                    ? 'Henüz favori kitabınız yok'
                    : `"${categories.find(c => c.id === selectedCategory)?.name}" kategorisinde favori kitap yok`}
            </Text>
            <TouchableOpacity
                style={[styles.exploreButton, { backgroundColor: colors.primary }]}
                onPress={() => navigation.navigate('AnaSayfa')}
            >
                <Text style={styles.exploreButtonText}>Kitapları Keşfet</Text>
            </TouchableOpacity>
        </View>
    );

    const renderHeader = () => (
        <View>
            <View style={styles.header}>
                <Text style={[styles.title, { color: colors.text }]}>
                    Favori Kitaplarım
                </Text>
                <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
                    Toplam {favorites.length} kitap
                </Text>
            </View>

            {/* Kategori İstatistikleri */}
            <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                style={styles.statsContainer}
                contentContainerStyle={styles.statsContent}
            >
                {categories.map(category => {
                    const count = categoryStats[category.id] || 0;
                    if (count === 0 && category.id !== 'unknown') return null;

                    return (
                        <View
                            key={category.id}
                            style={[
                                styles.statCard,
                                { backgroundColor: category.color || colors.cardBackground }
                            ]}
                        >
                            <Text style={[
                                styles.statCount,
                                { color: getTextColorForBackground(category.color) }
                            ]}>
                                {count}
                            </Text>
                            <Text style={[
                                styles.statLabel,
                                { color: getTextColorForBackground(category.color) }
                            ]}>
                                {category.name}
                            </Text>
                        </View>
                    );
                })}
            </ScrollView>

            <CategorySelector />

            <View style={styles.sectionHeader}>
                <Text style={[styles.sectionTitle, { color: colors.text }]}>
                    {selectedCategory === 'all'
                        ? 'Tüm Favoriler'
                        : `${categories.find(c => c.id === selectedCategory)?.name} Kategorisi`}
                </Text>
                {filteredFavorites.length > 0 && (
                    <Text style={[styles.bookCount, { color: colors.textSecondary }]}>
                        {filteredFavorites.length} kitap
                    </Text>
                )}
            </View>
        </View>
    );

    return (
        <LinearGradient
            colors={[colors.primary, colors.secondary]}
            style={styles.container}
        >
            <FlatList
                data={filteredFavorites}
                keyExtractor={(item) => item.key}
                renderItem={renderBookItem}
                ListHeaderComponent={renderHeader}
                ListEmptyComponent={renderEmptyComponent}
                numColumns={2}
                columnWrapperStyle={styles.columnWrapper}
                contentContainerStyle={styles.listContent}
                refreshControl={
                    <RefreshControl
                        refreshing={refreshing}
                        onRefresh={handleRefresh}
                        colors={['#ff4757']}
                    />
                }
                showsVerticalScrollIndicator={false}
            />

            {/* Kategori Güncelleme Modal */}
            <Modal
                visible={showCategoryModal}
                transparent={true}
                animationType="slide"
                onRequestClose={() => setShowCategoryModal(false)}
            >
                <View style={styles.modalOverlay}>
                    <View style={[styles.modalContent, { backgroundColor: colors.cardBackground }]}>
                        <Text style={[styles.modalTitle, { color: colors.text }]}>
                            Kategoriyi Değiştir
                        </Text>
                        <Text style={[styles.bookTitle, { color: colors.text }]} numberOfLines={2}>
                            {selectedBook?.title}
                        </Text>

                        <Text style={[styles.currentCategory, { color: colors.textSecondary }]}>
                            Mevcut: {categories.find(c => c.id === (selectedBook?.categoryId || getBookCategory(selectedBook?.key)))?.name || 'Belirsiz'}
                        </Text>

                        <ScrollView style={styles.categoriesList}>
                            {categories.map(category => {
                                const isSelected = category.id === (selectedBook?.categoryId || getBookCategory(selectedBook?.key));
                                return (
                                    <TouchableOpacity
                                        key={category.id}
                                        style={[
                                            styles.categoryOption,
                                            {
                                                backgroundColor: category.color || colors.cardBackground,
                                                borderWidth: isSelected ? 2 : 0,
                                                borderColor: colors.primary
                                            }
                                        ]}
                                        onPress={() => handleUpdateCategory(selectedBook, category.id)}
                                    >
                                        <Text style={[
                                            styles.categoryOptionText,
                                            { color: getTextColorForBackground(category.color) }
                                        ]}>
                                            {category.name}
                                            {isSelected && ' ✓'}
                                        </Text>
                                    </TouchableOpacity>
                                );
                            })}
                        </ScrollView>

                        <TouchableOpacity
                            style={[styles.closeButton, { backgroundColor: colors.primary }]}
                            onPress={() => setShowCategoryModal(false)}
                        >
                            <Text style={styles.closeButtonText}>Kapat</Text>
                        </TouchableOpacity>
                    </View>
                </View>
            </Modal>
        </LinearGradient>
    );
};

const styles = StyleSheet.create({
    container: { flex: 1 },
    header: {
        padding: 16,
        alignItems: 'center',
    },
    title: {
        fontSize: 24,
        fontWeight: 'bold',
        marginBottom: 4,
    },
    subtitle: {
        fontSize: 16,
    },
    statsContainer: {
        marginVertical: 16,
        maxHeight: 80,
    },
    statsContent: {
        paddingHorizontal: 16,
    },
    statCard: {
        paddingHorizontal: 16,
        paddingVertical: 12,
        borderRadius: 12,
        marginRight: 12,
        alignItems: 'center',
        minWidth: 80,
    },
    statCount: {
        fontSize: 20,
        fontWeight: 'bold',
    },
    statLabel: {
        fontSize: 12,
        marginTop: 4,
    },
    sectionHeader: {
        paddingHorizontal: 16,
        marginBottom: 16,
    },
    sectionTitle: {
        fontSize: 20,
        fontWeight: 'bold',
        marginBottom: 4,
    },
    bookCount: {
        fontSize: 14,
    },
    listContent: {
        paddingBottom: 20,
    },
    columnWrapper: {
        justifyContent: 'space-between',
        paddingHorizontal: 16,
        marginBottom: 16,
    },
    bookItem: {
        width: CARD_WIDTH,
        position: 'relative',
    },
    removeButton: {
        position: 'absolute',
        top: 8,
        right: 8,
        width: 36,
        height: 36,
        borderRadius: 18,
        justifyContent: 'center',
        alignItems: 'center',
        elevation: 5,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.3,
        shadowRadius: 3,
        zIndex: 10,
    },
    categoryBadge: {
        position: 'absolute',
        bottom: 8,
        left: 8,
        right: 8,
        paddingVertical: 4,
        paddingHorizontal: 8,
        borderRadius: 12,
        alignItems: 'center',
        elevation: 3,
    },
    categoryBadgeText: {
        color: 'white',
        fontSize: 12,
        fontWeight: 'bold',
    },
    emptyContainer: {
        padding: 40,
        alignItems: 'center',
        justifyContent: 'center',
        minHeight: 300,
    },
    emptyText: {
        marginTop: 16,
        fontSize: 16,
        textAlign: 'center',
    },
    exploreButton: {
        marginTop: 24,
        paddingHorizontal: 24,
        paddingVertical: 12,
        borderRadius: 8,
    },
    exploreButtonText: {
        color: 'white',
        fontWeight: 'bold',
        fontSize: 16,
    },
    modalOverlay: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: 'rgba(0, 0, 0, 0.5)',
    },
    modalContent: {
        width: '85%',
        borderRadius: 12,
        padding: 20,
        maxHeight: '80%',
    },
    modalTitle: {
        fontSize: 18,
        fontWeight: 'bold',
        marginBottom: 10,
        textAlign: 'center',
    },
    bookTitle: {
        fontSize: 16,
        marginBottom: 8,
        textAlign: 'center',
        fontWeight: '500',
    },
    currentCategory: {
        fontSize: 14,
        marginBottom: 16,
        textAlign: 'center',
        fontStyle: 'italic',
    },
    categoriesList: {
        maxHeight: 300,
        marginBottom: 20,
    },
    categoryOption: {
        padding: 15,
        borderRadius: 8,
        marginBottom: 10,
        alignItems: 'center',
    },
    categoryOptionText: {
        fontWeight: 'bold',
        fontSize: 15,
    },
    closeButton: {
        padding: 15,
        borderRadius: 8,
        alignItems: 'center',
    },
    closeButtonText: {
        color: 'white',
        fontWeight: 'bold',
    },
});

export default FavoritesScreen;