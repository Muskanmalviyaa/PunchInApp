import React, { useEffect } from "react";
import { View, ActivityIndicator } from "react-native";
import { NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { useAppDispatch, useAppSelector } from "./redux/hooks";
import { initializeAuth } from "./redux/authSlice";
import { LoginScreen } from "./screens/LoginScreen";
import { PunchIn } from "./screens/PunchIn";

const Stack = createNativeStackNavigator();

export const Root = () => {
    const dispatch = useAppDispatch();
    const { isAuthenticated, isAuthInitialized } = useAppSelector(state => state.auth);

    useEffect(() => {
        dispatch(initializeAuth());
    }, [dispatch]);

    if (!isAuthInitialized) {
        return (
            <View style={{ flex: 1, justifyContent: "center", alignItems: "center", backgroundColor: "#fff" }}>
                <ActivityIndicator size="large" color="#FAA307" />
            </View>
        );
    }

    return (
       <NavigationContainer>
        <Stack.Navigator screenOptions={{ animation: 'slide_from_right', headerShown: false }}> 
            {isAuthenticated ? (
                <Stack.Screen name="PunchIn" component={PunchIn}/>
            ) : (
                <Stack.Screen name="LoginScreen" component={LoginScreen} />
            )}
        </Stack.Navigator>
       </NavigationContainer>
    );
};