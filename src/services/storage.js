import AsyncStorage from '@react-native-async-storage/async-storage';
import { mapSubjectsToCategory } from '../utils/categoryMapper';

export const getFavorites = async () => {
    try {
        const saved = await AsyncStorage.getItem('favorites');
        return saved ? JSON.parse(saved) : [];
    } catch (error) {
        console.error("Favoriler yüklenemedi:", error);
        return [];
    }
};

export const addFavorite = async (book) => {
    try {
        const favorites = await getFavorites();

        // Yazar bilgisini düzgün formatla
        let authorName = book.author_name;
        if (Array.isArray(book.author_name)) {
            authorName = book.author_name;
        } else if (typeof book.author_name === 'string') {
            authorName = [book.author_name];
        } else if (book.authors && Array.isArray(book.authors)) {
            authorName = book.authors.map(author => author.name || author);
        } else {
            authorName = ['Yazar Bilinmiyor'];
        }

        // Subjects için tüm ihtimalleri dene
        const subjects =
            book.subjects ||
            book.subject_facet ||
            book.subject ||
            [];

        // Kategori belirleme
        let categoryId = book.categoryId;
        if (!categoryId || categoryId === 'unknown') {
            categoryId = mapSubjectsToCategory(subjects, book.title || '');
        }

        if (!favorites.some(fav => fav.key === book.key)) {
            const updated = [
                ...favorites,
                {
                    key: book.key,
                    title: book.title,
                    author_name: authorName,
                    cover_i: book.cover_i,
                    cover_id: book.cover_id || book.cover_i,
                    subjects: subjects,
                    categoryId: categoryId
                },
            ];
            await AsyncStorage.setItem('favorites', JSON.stringify(updated));
            return true;
        }
        return false;
    } catch (error) {
        console.error("Favori eklenemedi:", error);
        throw error;
    }
};



export const removeFavorite = async (bookId) => {
    try {
        const favorites = await getFavorites();
        const updated = favorites.filter(fav => fav.key !== bookId);
        await AsyncStorage.setItem('favorites', JSON.stringify(updated));
        return true;
    } catch (error) {
        console.error("Favori kaldırılamadı:", error);
        throw error;
    }
};

// Favori kitapların kategorilerini güncellemek için yardımcı fonksiyon
export const updateFavoriteCategories = async (updateFunction) => {
    try {
        const favorites = await getFavorites();
        const updatedFavorites = await updateFunction(favorites);
        await AsyncStorage.setItem('favorites', JSON.stringify(updatedFavorites));
        return updatedFavorites;
    } catch (error) {
        console.error("Favori kategorileri güncellenemedi:", error);
        throw error;
    }
};
