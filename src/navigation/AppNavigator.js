import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createStackNavigator } from '@react-navigation/stack';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import HomeScreen from '../screens/HomeScreen';
import SearchScreen from '../screens/SearchScreen';
import FavoritesScreen from '../screens/FavoritesScreen';
import BookDetailScreen from '../screens/BookDetailScreen';

const Stack = createStackNavigator();
const Tab = createBottomTabNavigator();

// Ana Sayfa Yığını
function HomeStack() {
    return (
        <Stack.Navigator screenOptions={{ headerShown: false }}>
            <Stack.Screen name="Home" component={HomeScreen} />
            <Stack.Screen name="BookDetail" component={BookDetailScreen} />
        </Stack.Navigator>
    );
}

// Arama Yığını
function SearchStack() {
    return (
        <Stack.Navigator screenOptions={{ headerShown: false }}>
            <Stack.Screen name="Search" component={SearchScreen} />
            <Stack.Screen name="BookDetail" component={BookDetailScreen} />
        </Stack.Navigator>
    );
}

// Favoriler Yığını (YENİ EKLENDİ)
function FavoritesStack() {
    return (
        <Stack.Navigator screenOptions={{ headerShown: false }}>
            <Stack.Screen name="Favorites" component={FavoritesScreen} />
            <Stack.Screen name="BookDetail" component={BookDetailScreen} />
        </Stack.Navigator>
    );
}

// Ana Sekmeler
function MainTabs() {
    return (
        <Tab.Navigator
            screenOptions={({ route }) => ({
                headerShown: false,
                tabBarIcon: ({ focused, color, size }) => {
                    let iconName;

                    if (route.name === 'AnaSayfa') {
                        iconName = focused ? 'home' : 'home-outline';
                    } else if (route.name === 'Arama') {
                        iconName = focused ? 'magnify' : 'magnify';
                    } else if (route.name === 'Favoriler') {
                        iconName = focused ? 'heart' : 'heart-outline';
                    }

                    return <Icon name={iconName} size={28} color={color} />;
                },
                tabBarActiveTintColor: '#ff4757',
                tabBarInactiveTintColor: 'gray',
                tabBarStyle: {
                    backgroundColor: '#fff',
                    height: 60,
                    paddingBottom: 5
                },
                tabBarLabelStyle: {
                    fontSize: 12,
                    marginBottom: 5
                }
            })}
        >
            <Tab.Screen
                name="AnaSayfa"
                component={HomeStack}
                options={{ title: 'Ana Sayfa' }}
            />
            <Tab.Screen
                name="Arama"
                component={SearchStack}
                options={{ title: 'Ara' }}
            />
            <Tab.Screen
                name="Favoriler"
                component={FavoritesStack}  // FavoritesScreen yerine FavoritesStack kullanıldı
                options={{ title: 'Favoriler' }}
            />
        </Tab.Navigator>
    );
}

export default MainTabs;