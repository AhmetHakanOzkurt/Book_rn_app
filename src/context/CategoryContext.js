import React, { createContext, useContext, useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { categories } from '../data/categories';
import { mapSubjectsToCategory } from '../utils/categoryMapper';

const CategoryContext = createContext();

export const CategoryProvider = ({ children }) => {
    const [selectedCategory, setSelectedCategory] = useState('all');
    const [bookCategories, setBookCategories] = useState({});

    // Kategori eşlemelerini yükle
    useEffect(() => {
        loadCategoryMappings();
    }, []);

    const loadCategoryMappings = async () => {
        try {
            const storedMappings = await AsyncStorage.getItem('bookCategories');
            if (storedMappings) {
                setBookCategories(JSON.parse(storedMappings));
            }
        } catch (error) {
            console.error('Kategori eşlemeleri yüklenemedi:', error);
        }
    };

    const saveCategoryMappings = async (mappings) => {
        try {
            await AsyncStorage.setItem('bookCategories', JSON.stringify(mappings));
            setBookCategories(mappings);
        } catch (error) {
            console.error('Kategori eşlemeleri kaydedilemedi:', error);
        }
    };

    const autoAssignCategory = (book) => {
        const bookId = book.key || book.id;

        // Kitabın konularını al ve temizle
        const subjects = cleanSubjects(book.subjects || book.subject || []);
        const mainSubject = book.subject_name || book.subject || '';

        // Konuları kullanarak kategori belirle
        const category = mapSubjectsToCategory(subjects, mainSubject);

        setBookCategories((prev) => {
            const newMappings = { ...prev, [bookId]: category };
            saveCategoryMappings(newMappings);
            return newMappings;
        });

        return category;
    };

    const assignCategoryToBook = async (bookId, categoryId) => {
        const newMappings = { ...bookCategories, [bookId]: categoryId };
        await saveCategoryMappings(newMappings);
        return true;
    };

    // CategoryContext.js - getBookCategory fonksiyonunu ekleyin
    const getBookCategory = (bookId) => {
        return bookCategories[bookId] || 'unknown';
    };

    const getBooksByCategory = (books, categoryId) => {
        if (!books || !Array.isArray(books)) return [];
        if (categoryId === 'all') return books;

        return books.filter(book => {
            const bookCategory = getBookCategory(book.key);
            return bookCategory === categoryId;
        });
    };

    const value = {
        categories,
        selectedCategory,
        setSelectedCategory,
        assignCategoryToBook,
        autoAssignCategory, // Yeni fonksiyon
        getBookCategory,
        getBooksByCategory,
        bookCategories
    };

    return (
        <CategoryContext.Provider value={value}>
            {children}
        </CategoryContext.Provider>
    );
};

export const useCategory = () => {
    const context = useContext(CategoryContext);
    if (!context) {
        console.warn('useCategory must be used within a CategoryProvider');
        return {
            categories: [],
            selectedCategory: 'all',
            setSelectedCategory: () => { },
            assignCategoryToBook: () => { },
            autoAssignCategory: () => 'unknown',
            getBookCategory: () => 'unknown',
            getBooksByCategory: (books) => books || [],
            bookCategories: {}
        };
    }
    return context;
};