import React, { useState, useEffect } from 'react';
import { View, TextInput, FlatList, ActivityIndicator } from 'react-native';
import BookCard from '../components/common/BookCard';
import { searchBooks } from '../services/api';
import { useNavigation } from '@react-navigation/native';

const useDebounce = (value, delay) => {
    const [debouncedValue, setDebouncedValue] = useState(value);

    useEffect(() => {
        const handler = setTimeout(() => {
            setDebouncedValue(value);
        }, delay);

        return () => {
            clearTimeout(handler);
        };
    }, [value, delay]);

    return debouncedValue;
};

const SearchScreen = () => {
    const navigation = useNavigation();
    const [searchQuery, setSearchQuery] = useState("");
    const [searchResults, setSearchResults] = useState([]);
    const [isSearching, setIsSearching] = useState(false);

    const debouncedSearchQuery = useDebounce(searchQuery, 300);

    useEffect(() => {
        const search = async () => {
            if (debouncedSearchQuery.trim().length < 3) {
                setSearchResults([]);
                return;
            }

            setIsSearching(true);
            try {
                const results = await searchBooks(debouncedSearchQuery);
                setSearchResults(results);
            } catch (error) {
                console.error("Arama hatası:", error);
            } finally {
                setIsSearching(false);
            }
        };

        search();
    }, [debouncedSearchQuery]);

    return (
        <View style={{ flex: 1, padding: 16 }}>
            <TextInput
                placeholder="Kitap, yazar veya konu ara..."
                value={searchQuery}
                onChangeText={setSearchQuery}
                style={{
                    padding: 12,
                    borderWidth: 1,
                    borderRadius: 8,
                    marginBottom: 16,
                    backgroundColor: '#fff'
                }}
            />

            {isSearching ? (
                <ActivityIndicator size="large" color="#ff4757" style={{ marginVertical: 20 }} />
            ) : (
                <FlatList
                    data={searchResults}
                    keyExtractor={(item) => item.key}
                    renderItem={({ item }) => (
                        <BookCard
                            book={item}
                            onPress={() => navigation.navigate('BookDetail', {
                                bookId: item.key,
                                title: item.title,
                                author: item.author_name?.join(', ') || 'Yazar Bilinmiyor'
                            })}
                        />
                    )}
                    numColumns={2}
                    columnWrapperStyle={{ justifyContent: 'space-between', marginBottom: 16 }}
                    contentContainerStyle={{ paddingBottom: 20 }}
                />
            )}
        </View>
    );
};

export default SearchScreen;