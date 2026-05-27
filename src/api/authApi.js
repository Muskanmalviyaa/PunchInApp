import api from "./api";
import AsyncStorage from "@react-native-async-storage/async-storage";


export const  loginApi = (data) => {
    const url = '/api/auth/login';
    return api.post(url, data);
};

export const refreshTokenApi = async() => {
    const refreshToken = await AsyncStorage.getItem('refresh_token');
    const data = {
        refreshToken: refreshToken
    }
    const url = '/api/auth/refresh-token';  
    return api.post(url, data);
};