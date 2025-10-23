
import { categories } from '../data/categories';

// Yardımcı: kelime sınırıyla eşleşme kontrolü
const includesWord = (text, word) => {
    try {
        const escaped = word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        const re = new RegExp(`(^|[^a-z])${escaped}([^a-z]|$)`); // kaba kelime sınırı (en-US verisi için yeterli)
        return re.test(text);
    } catch (_) {
        return text.includes(word);
    }
};

// Konuları kategorilere eşleyen fonksiyon (çatışma çözümü ve önceliklendirme ile)
export const mapSubjectsToCategory = (subjects) => {
    if (!subjects || subjects.length === 0) {
        return 'unknown';
    }

    const lowered = subjects
        .filter(Boolean)
        .map(s => String(s).toLowerCase());

    const any = (arr) => lowered.some(s => arr.some(k => includesWord(s, k)));

    // Tür bayrakları
    const isFiction = any(['fiction', 'novel', 'story', 'literature']);
    const isSciFi = any(['science fiction', 'sci-fi', 'scifi', 'space']);
    const isFantasy = any(['fantasy', 'magic', 'dragon']);
    const isHorror = any(['horror', 'ghost', 'supernatural']);
    const isMystery = any(['mystery', 'detective', 'thriller', 'crime']);
    const isRomance = any(['romance', 'love']);
    const isHistory = any(['history', 'historical']);
    const isScience = any(['science', 'physics', 'biology', 'chemistry']);
    const isArt = any(['art', 'painting', 'music']);
    const isBiography = any(['biography', 'memoir']);

    // Öncelik: belirgin kurgu alt türleri > biyografi > bilim/sanat > tarih (yalnız kurgu değilse) > düz kurgu
    if (isSciFi) return 'science_fiction';
    if (isFantasy) return 'fantasy';
    if (isHorror) return 'horror';
    if (isMystery) return 'mystery';
    if (isRomance) return 'romance';
    if (isBiography) return 'biography';
    if (isScience) return 'science';
    if (isArt) return 'art';

    // "historical fiction" gibi durumlarda tarih yerine kurguya düşmesini sağla
    if (isHistory && !isFiction) return 'history';

    if (isFiction) return 'fiction';

    return 'unknown';
};



// API'den gelen konuları temizleme fonksiyonu
export const cleanSubjects = (subjects) => {
    if (!subjects || !Array.isArray(subjects)) return [];

    return subjects.map(subject => {
        if (typeof subject === 'string') {
            // Fazla uzun konuları kısalt
            if (subject.length > 50) {
                return subject.substring(0, 50) + '...';
            }
            return subject;
        }
        return String(subject);
    });
};