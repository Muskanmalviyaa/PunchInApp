import AsyncStorage from "@react-native-async-storage/async-storage";

export const saveToken = async (accessToken, refreshToken) => {
    try {
        await AsyncStorage.setItem('access_token', accessToken);
        if (refreshToken) {
            await AsyncStorage.setItem('refresh_token', refreshToken);
        }
    } catch (error) {
        console.error("Error saving token", error);
    }
};

export const getAccessToken = async () => {
    try {
        return await AsyncStorage.getItem('access_token');
    } catch (error) {
        console.error("Error getting access token", error);
        return null;
    }
};

export const getRefreshToken = async () => {
    try {
        return await AsyncStorage.getItem('refresh_token');
    } catch (error) {
        console.error("Error getting refresh token", error);
        return null;
    }
};

export const clearToken = async () => {
    try {
        await AsyncStorage.removeItem('access_token');
        await AsyncStorage.removeItem('refresh_token');
    } catch (error) {
        console.error("Error clearing token", error);
    }
};

const tokenStorage = {
    saveToken,
    getAccessToken,
    getRefreshToken,
    clearToken,
    getToken: async (type = 'access') => {
        if (type === 'refresh_token' || type === 'refresh') {
            return await AsyncStorage.getItem('refresh_token');
        }
        return await AsyncStorage.getItem('access_token');
    }
};

export default tokenStorage;