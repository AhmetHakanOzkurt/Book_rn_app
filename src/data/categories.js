// data/categories.js - Renklerle güncellenmiş
export const categories = [
    {
        id: 'fiction',
        name: 'Kurgu',
        keywords: ['fiction', 'novel', 'story', 'literature'],
        color: '#6c5ce7'
    },
    {
        id: 'science_fiction',
        name: 'Bilim Kurgu',
        keywords: ['science fiction', 'sci-fi', 'scifi', 'space', 'future', 'technology'],
        color: '#0984e3'
    },
    {
        id: 'fantasy',
        name: 'Fantastik',
        keywords: ['fantasy', 'magic', 'dragon', 'wizard', 'magical'],
        color: '#a29bfe'
    },
    {
        id: 'mystery',
        name: 'Gizem',
        keywords: ['mystery', 'detective', 'thriller', 'crime', 'suspense', 'murder'],
        color: '#636e72'
    },
    {
        id: 'romance',
        name: 'Romantik',
        keywords: ['romance', 'love', 'romantic', 'relationship'],
        color: '#fd79a8'
    },
    {
        id: 'horror',
        name: 'Korku',
        keywords: ['horror', 'ghost', 'supernatural', 'scary', 'terror'],
        color: '#2d3436'
    },
    {
        id: 'history',
        name: 'Tarih',
        keywords: ['history', 'historical', 'war', 'ancient', 'civilization'],
        color: '#fdcb6e'
    },
    {
        id: 'science',
        name: 'Bilim',
        keywords: ['science', 'physics', 'biology', 'chemistry', 'mathematics', 'research'],
        color: '#00b894'
    },
    {
        id: 'art',
        name: 'Sanat',
        keywords: ['art', 'painting', 'music', 'artist', 'creative', 'design'],
        color: '#e17055'
    },
    {
        id: 'biography',
        name: 'Biyografi',
        keywords: ['biography', 'memoir', 'autobiography', 'life story', 'personal'],
        color: '#00cec9'
    },
    {
        id: 'poetry',
        name: 'Şiir',
        keywords: ['poetry', 'poem', 'verse', 'poetic'],
        color: '#fab1a0'
    },
    {
        id: 'drama',
        name: 'Drama',
        keywords: ['drama', 'play', 'theatre', 'theater', 'dramatic'],
        color: '#74b9ff'
    },
    {
        id: 'travel',
        name: 'Seyahat',
        keywords: ['travel', 'journey', 'adventure', 'exploration', 'places'],
        color: '#55a3ff'
    },
    {
        id: 'sports',
        name: 'Spor',
        keywords: ['sports', 'sport', 'athletics', 'fitness', 'game'],
        color: '#ff6348'
    },
    {
        id: 'unknown',
        name: 'Belirsiz',
        keywords: [],
        color: '#b2bec3'
    }
];

export const getCategoryById = (id) => {
    return categories.find(category => category.id === id) || categories.find(category => category.id === 'unknown');
};

export const getCategoryColor = (id) => {
    const category = getCategoryById(id);
    return category?.color || '#b2bec3';
};

export const getCategoryName = (id) => {
    const category = getCategoryById(id);
    return category?.name || 'Belirsiz';
};