// api.js

export const searchBooks = async (query) => {
    try {
        const response = await fetch(
            `https://openlibrary.org/search.json?q=${encodeURIComponent(query)}`
        );
        const data = await response.json();
        return data.docs || [];
    } catch (error) {
        console.error('Error searching books:', error);
        return [];
    }
};

export const getBookDetails = async (workId) => {
    try {
        // Kitap bilgilerini al
        const response = await fetch(`https://openlibrary.org/works/${workId}.json`);
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        const data = await response.json();

        // Yazar bilgilerini toparla
        let authors = [];

        if (data.authors && Array.isArray(data.authors)) {
            for (const author of data.authors) {
                if (author.author && author.author.key) {
                    try {
                        const authorResponse = await fetch(`https://openlibrary.org${author.author.key}.json`);
                        if (authorResponse.ok) {
                            const authorData = await authorResponse.json();
                            authors.push({
                                name: authorData.name || 'Bilinmeyen Yazar',
                                key: author.author.key
                            });
                        }
                    } catch (e) {
                        console.warn('Yazar detayları alınamadı:', e);
                        authors.push({ name: 'Bilinmeyen Yazar', key: author.author.key });
                    }
                }
            }
        }

        if (authors.length === 0 && data.by_statement) {
            authors = [{ name: data.by_statement, key: 'by-statement' }];
        }

        if (authors.length === 0) {
            try {
                const altResponse = await fetch(`https://openlibrary.org/works/${workId}/editions.json`);
                if (altResponse.ok) {
                    const altData = await altResponse.json();
                    if (altData.entries?.length > 0) {
                        const firstEntry = altData.entries[0];
                        if (firstEntry.authors?.length > 0) {
                            authors = firstEntry.authors.map(author => ({
                                name: author.name || 'Bilinmeyen Yazar',
                                key: author.key || `author-${Math.random()}`
                            }));
                        }
                    }
                }
            } catch (altError) {
                console.warn('Alternatif yazar bilgisi alınamadı:', altError);
            }
        }

        if (authors.length === 0 && data.title) {
            try {
                const searchResponse = await fetch(`https://openlibrary.org/search.json?title=${encodeURIComponent(data.title)}&limit=1`);
                if (searchResponse.ok) {
                    const searchData = await searchResponse.json();
                    if (searchData.docs?.length > 0) {
                        const firstResult = searchData.docs[0];
                        if (firstResult.author_name?.length > 0) {
                            authors = firstResult.author_name.map(name => ({
                                name,
                                key: `search-author-${Math.random()}`
                            }));
                        }
                    }
                }
            } catch (searchError) {
                console.warn('Arama ile yazar bilgisi alınamadı:', searchError);
            }
        }

        if (authors.length === 0) {
            authors = [{ name: 'Yazar Bilinmiyor', key: 'unknown-author' }];
        }

        const cleanDescription = data.description?.value ||
            data.description ||
            'Açıklama bulunamadı';

        const coverUrl = data.covers?.length
            ? `https://covers.openlibrary.org/b/id/${data.covers[0]}-L.jpg`
            : 'https://via.placeholder.com/200x300?text=No+Cover';

        return {
            key: data.key,
            title: data.title,
            cleanDescription,
            coverUrl,
            authors,
            subjects: data.subjects || data.subject || [] // ✅ Burada düzeltme yapıldı
        };
    } catch (error) {
        console.error('Error fetching book details:', error);
        return null;
    }
};

export const getPopularBooks = async () => {
    try {
        const response = await fetch('https://openlibrary.org/trending/daily.json?limit=10');
        const data = await response.json();

        if (data.works && Array.isArray(data.works)) {
            const popularBooksWithDetails = await Promise.all(
                data.works.map(async (work) => {
                    try {
                        const bookDetailResponse = await fetch(`https://openlibrary.org${work.key}.json`);
                        if (bookDetailResponse.ok) {
                            const bookDetails = await bookDetailResponse.json();

                            return {
                                key: work.key,
                                title: work.title,
                                author_name: work.author_name || ['Yazar Bilinmiyor'],
                                cover_i: work.cover_i,
                                subjects: bookDetails.subjects || bookDetails.subject || [] // ✅ Burada düzeltme yapıldı
                            };
                        }
                    } catch (error) {
                        console.error('Popüler kitap detayları alınırken hata:', error);
                    }

                    return {
                        key: work.key,
                        title: work.title,
                        author_name: work.author_name || ['Yazar Bilinmiyor'],
                        cover_i: work.cover_i,
                        subjects: []
                    };
                })
            );

            return popularBooksWithDetails;
        }
        return [];
    } catch (error) {
        console.error('Popüler kitaplar yüklenirken hata:', error);
        return [];
    }
};

export const getMoreBooks = async (page = 1, category = 'all') => {
    try {
        const limit = 20;
        const offset = (page - 1) * limit;

        if (category === 'all') {
            const response = await fetch(`https://openlibrary.org/search.json?q=subject:fiction&limit=${limit}&offset=${offset}`);
            const data = await response.json();

            if (data.docs && Array.isArray(data.docs)) {
                return data.docs.map(book => ({
                    key: book.key,
                    title: book.title,
                    author_name: book.author_name || ['Yazar Bilinmiyor'],
                    cover_i: book.cover_i,
                    subjects: book.subjects || book.subject || [] // ✅ Burada düzeltme yapıldı
                }));
            }
        } else {
            const categoryEndpoints = {
                'fiction': 'fiction',
                'science_fiction': 'science_fiction',
                'fantasy': 'fantasy',
                'romance': 'romance',
                'mystery': 'mystery',
                'horror': 'horror',
                'biography': 'biography',
                'history': 'history',
                'science': 'science',
                'art': 'art',
                'travel': 'travel',
                'sports': 'sports',
                'poetry': 'poetry',
                'drama': 'drama',
                'unknown': 'fiction'
            };

            const subject = categoryEndpoints[category] || 'fiction';
            const response = await fetch(`https://openlibrary.org/subjects/${subject}.json?limit=${limit}&offset=${offset}`);

            if (response.ok) {
                const data = await response.json();

                if (data.works && Array.isArray(data.works)) {
                    return data.works.map(work => ({
                        key: work.key,
                        title: work.title,
                        author_name: work.authors ? work.authors.map(a => a.name) : ['Yazar Bilinmiyor'],
                        cover_i: work.cover_id,
                        subjects: work.subjects || work.subject || [] // ✅ Burada düzeltme yapıldı
                    }));
                }
            }
        }

        return [];
    } catch (error) {
        console.error('Kitaplar yüklenirken hata:', error);
        return [];
    }
};
