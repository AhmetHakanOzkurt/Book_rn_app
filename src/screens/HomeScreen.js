// HomeScreen.js - Kategori sistemi düzeltilmiş sürüm
import React, { useEffect, useState, useCallback } from 'react';
import {
    View,
    Text,
    FlatList,
    StyleSheet,
    ActivityIndicator,
    Dimensions,
    RefreshControl,
    TouchableOpacity,
    Modal,
    ScrollView,
    Alert
} from 'react-native';
import { useTheme } from '../context/ThemeContext';
import { useCategory } from '../context/CategoryContext';
import { useNavigation } from '@react-navigation/native';
import { getPopularBooks, getMoreBooks } from '../services/api';
import { addFavorite } from '../services/storage';
import LinearGradient from 'react-native-linear-gradient';
import BookCard from '../components/common/BookCard';
import HorizontalBookCard from '../components/common/HorizontalBookCard';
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

const HomeScreen = () => {
    const navigation = useNavigation();
    const { theme } = useTheme();
    const {
        selectedCategory,
        getBooksByCategory,
        assignCategoryToBook,
        autoAssignCategory,
        categories,
        getBookCategory
    } = useCategory();

    const [popularBooks, setPopularBooks] = useState([]);
    const [allBooks, setAllBooks] = useState([]);
    const [filteredBooks, setFilteredBooks] = useState([]);
    const [loading, setLoading] = useState(true);
    const [loadingMore, setLoadingMore] = useState(false);
    const [refreshing, setRefreshing] = useState(false);
    const [showCategoryModal, setShowCategoryModal] = useState(false);
    const [selectedBook, setSelectedBook] = useState(null);
    const [isInitialLoad, setIsInitialLoad] = useState(true);

    const colors = theme === 'light' ? lightColors : darkColors;

    // Kitapları otomatik kategorize et
    const categorizeBooks = (books) => {
        return books.map(book => {
            // Eğer kitabın kategorisi yoksa otomatik ata
            if (!book.categoryId || book.categoryId === 'unknown') {
                const categoryId = autoAssignCategory(book);
                return { ...book, categoryId };
            }
            return book;
        });
    };

    // Kategori filtreleme fonksiyonu
    const filterBooksByCategory = (books, category) => {
        if (category === 'all') {
            return books;
        }

        return books.filter(book => {
            // Kitabın mevcut kategorisini al
            const bookCategory = book.categoryId || getBookCategory(book.key);
            return bookCategory === category;
        });
    };

    const handleAddFavorite = async (book) => {
        try {
            const categoryId = book.categoryId || autoAssignCategory(book);
            const bookWithCategory = {
                ...book,
                categoryId,
                cover_i: book.cover_i || book.cover_id,
                subjects: book.subjects || book.subject || []
            };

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

    const loadData = async (isRefreshing = false) => {
        if (isRefreshing) {
            setRefreshing(true);
        } else {
            setLoading(true);
        }

        try {
            // Popüler kitapları yükle ve kategorize et
            const popular = await getPopularBooks();
            if (popular && popular.length > 0) {
                const categorizedPopular = categorizeBooks(popular);
                setPopularBooks(categorizedPopular);
            }

            // Tüm kitapları yükle ve kategorize et
            const books = await getMoreBooks(1, 'all'); // Her zaman tüm kitapları çek
            if (books && books.length > 0) {
                const categorizedBooks = categorizeBooks(books);
                setAllBooks(categorizedBooks);

                // Seçili kategoriye göre filtrele
                const filtered = filterBooksByCategory(categorizedBooks, selectedCategory);
                setFilteredBooks(filtered);
            } else {
                setFilteredBooks([]);
            }
        } catch (error) {
            console.error('Veri yükleme hatası:', error);
        } finally {
            setLoading(false);
            setRefreshing(false);
            setIsInitialLoad(false);
        }
    };

    // İlk yükleme
    useEffect(() => {
        loadData();
    }, []);

    // Kategori değiştiğinde filtreleme yap
    useEffect(() => {
        if (!isInitialLoad && allBooks.length > 0) {
            const filtered = filterBooksByCategory(allBooks, selectedCategory);
            setFilteredBooks(filtered);
        }
    }, [selectedCategory]);

    const handleRefresh = () => {
        loadData(true);
    };

    const handleLoadMore = useCallback(async () => {
        if (loadingMore) return;

        setLoadingMore(true);
        try {
            const nextPage = Math.floor(allBooks.length / 20) + 1;
            const moreBooks = await getMoreBooks(nextPage, 'all');

            if (moreBooks && moreBooks.length > 0) {
                const categorizedBooks = categorizeBooks(moreBooks);
                const updatedBooks = [...allBooks, ...categorizedBooks];
                setAllBooks(updatedBooks);

                // Yeni kitapları da filtrele
                const filtered = filterBooksByCategory(updatedBooks, selectedCategory);
                setFilteredBooks(filtered);
            }
        } catch (error) {
            console.error('Daha fazla kitap yüklenemedi:', error);
        } finally {
            setLoadingMore(false);
        }
    }, [loadingMore, allBooks, selectedCategory]);

    const handleAssignCategory = async (book, categoryId) => {
        try {
            await assignCategoryToBook(book.key, categoryId);

            // Yerel state'i güncelle
            const updatedBooks = allBooks.map(b =>
                b.key === book.key ? { ...b, categoryId } : b
            );
            setAllBooks(updatedBooks);

            // Filtreyi yeniden uygula
            const filtered = filterBooksByCategory(updatedBooks, selectedCategory);
            setFilteredBooks(filtered);
        } catch (error) {
            console.error('Kategori atama hatası:', error);
        } finally {
            setShowCategoryModal(false);
        }
    };

    const renderBookItem = ({ item }) => (
        <View style={styles.bookItem}>
            <BookCard
                book={item}
                onPress={() => navigation.navigate("BookDetail", { bookId: item.key })}
                onLongPress={() => {
                    setSelectedBook(item);
                    setShowCategoryModal(true);
                }}
                onAddFavorite={() => handleAddFavorite(item)}
            />
        </View>
    );

    const renderHorizontalBookItem = ({ item }) => (
        <HorizontalBookCard
            book={item}
            onPress={() => navigation.navigate("BookDetail", { bookId: item.key })}
        />
    );

    const renderFooter = () => {
        if (!loadingMore) return null;
        return (
            <View style={styles.footer}>
                <ActivityIndicator size="large" color={colors.text} />
                <Text style={[styles.footerText, { color: colors.text }]}>
                    Daha fazla kitap yükleniyor...
                </Text>
            </View>
        );
    };

    const renderEmptyComponent = () => {
        if (loading) return null;

        return (
            <View style={styles.emptyContainer}>
                <Icon name="book" size={60} color={colors.textSecondary} />
                <Text style={[styles.emptyText, { color: colors.textSecondary }]}>
                    {selectedCategory === 'all'
                        ? 'Henüz kitap bulunamadı'
                        : `"${categories.find(c => c.id === selectedCategory)?.name}" kategorisinde kitap bulunamadı`}
                </Text>
                {selectedCategory !== 'all' && (
                    <Text style={[styles.emptySubText, { color: colors.textSecondary }]}>
                        Kitaplara uzun basarak bu kategoriye atayabilirsiniz
                    </Text>
                )}
                <TouchableOpacity
                    style={[styles.refreshButton, { backgroundColor: colors.primary }]}
                    onPress={() => loadData(true)}
                >
                    <Text style={[styles.refreshButtonText, { color: 'white' }]}>
                        Tekrar Dene
                    </Text>
                </TouchableOpacity>
            </View>
        );
    };

    const renderHeader = () => (
        <View>
            <View style={styles.header}>
                <Text style={[styles.title, { color: colors.text }]}>
                    Kitap Dünyasına Hoş Geldiniz
                </Text>
            </View>

            {/* Popüler Kitaplar */}
            <View style={styles.section}>
                <Text style={[styles.sectionTitle, { color: colors.text }]}>
                    Popüler Kitaplar
                </Text>

                {loading ? (
                    <ActivityIndicator size="large" color={colors.text} style={styles.loader} />
                ) : (
                    <FlatList
                        data={popularBooks}
                        keyExtractor={(item) => item.key}
                        renderItem={renderHorizontalBookItem}
                        horizontal
                        showsHorizontalScrollIndicator={false}
                        contentContainerStyle={styles.horizontalList}
                    />
                )}
            </View>

            <CategorySelector />

            <View style={styles.section}>
                <Text style={[styles.sectionTitle, { color: colors.text }]}>
                    {selectedCategory === 'all'
                        ? 'Tüm Kitaplar'
                        : `${categories.find(c => c.id === selectedCategory)?.name} Kitapları`}
                </Text>
                {filteredBooks.length > 0 && (
                    <Text style={[styles.bookCount, { color: colors.textSecondary }]}>
                        {filteredBooks.length} kitap bulundu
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
                data={filteredBooks}
                keyExtractor={(item) => item.key}
                renderItem={renderBookItem}
                ListHeaderComponent={renderHeader}
                ListEmptyComponent={renderEmptyComponent}
                ListFooterComponent={renderFooter}
                numColumns={2}
                columnWrapperStyle={styles.columnWrapper}
                contentContainerStyle={styles.booksContainer}
                onEndReached={handleLoadMore}
                onEndReachedThreshold={0.5}
                refreshControl={
                    <RefreshControl
                        refreshing={refreshing}
                        onRefresh={handleRefresh}
                        colors={['#ff4757']}
                    />
                }
                showsVerticalScrollIndicator={false}
            />

            {/* Kategori Atama Modal */}
            <Modal
                visible={showCategoryModal}
                transparent={true}
                animationType="slide"
                onRequestClose={() => setShowCategoryModal(false)}
            >
                <View style={styles.modalOverlay}>
                    <View style={[styles.modalContent, { backgroundColor: colors.cardBackground }]}>
                        <Text style={[styles.modalTitle, { color: colors.text }]}>
                            Kategori Seçin
                        </Text>
                        <Text style={[styles.bookTitle, { color: colors.text }]} numberOfLines={2}>
                            {selectedBook?.title}
                        </Text>

                        <Text style={[styles.currentCategory, { color: colors.textSecondary }]}>
                            Mevcut: {categories.find(c => c.id === (selectedBook?.categoryId || getBookCategory(selectedBook?.key)))?.name || 'Belirsiz'}
                        </Text>

                        <ScrollView style={styles.categoriesList}>
                            {categories.map(category => (
                                <TouchableOpacity
                                    key={category.id}
                                    style={[
                                        styles.categoryOption,
                                        { backgroundColor: category.color || colors.cardBackground }
                                    ]}
                                    onPress={() => handleAssignCategory(selectedBook, category.id)}
                                >
                                    <Text style={[
                                        styles.categoryOptionText,
                                        { color: getTextColorForBackground(category.color) }
                                    ]}>
                                        {category.name}
                                    </Text>
                                </TouchableOpacity>
                            ))}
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
    header: { marginBottom: 20, paddingTop: 10 },
    title: {
        fontSize: 24,
        fontWeight: 'bold',
        textAlign: 'center',
        marginVertical: 10,
    },
    section: { marginBottom: 20 },
    sectionTitle: {
        fontSize: 20,
        fontWeight: 'bold',
        marginBottom: 8,
        paddingHorizontal: 16,
    },
    bookCount: {
        fontSize: 14,
        paddingHorizontal: 16,
        marginBottom: 8,
    },
    horizontalList: { paddingHorizontal: 8, paddingBottom: 10 },
    booksContainer: { paddingBottom: 20 },
    columnWrapper: {
        justifyContent: 'space-between',
        paddingHorizontal: 16,
        marginBottom: 16,
    },
    bookItem: { width: CARD_WIDTH },
    loader: { marginVertical: 20 },
    footer: { paddingVertical: 20, alignItems: 'center' },
    footerText: { marginTop: 8, fontSize: 14 },
    emptyContainer: {
        padding: 20,
        alignItems: 'center',
        justifyContent: 'center',
        minHeight: 200,
    },
    emptyText: {
        marginTop: 16,
        fontSize: 16,
        textAlign: 'center',
        fontWeight: '600',
    },
    emptySubText: {
        marginTop: 8,
        fontSize: 14,
        textAlign: 'center',
    },
    refreshButton: {
        marginTop: 16,
        paddingHorizontal: 20,
        paddingVertical: 10,
        borderRadius: 8,
    },
    refreshButtonText: {
        fontWeight: 'bold',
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
        marginBottom: 20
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
        alignItems: 'center'
    },
    closeButtonText: {
        color: 'white',
        fontWeight: 'bold'
    },
});

export default HomeScreen;