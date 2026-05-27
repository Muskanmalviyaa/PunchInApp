import { Pressable, StyleSheet, Text, TextInput, View, ActivityIndicator, Alert } from "react-native";
import MainView from "../components/MainView";
import { useState } from "react";
import { useAppDispatch, useAppSelector } from "../redux/hooks";
import { login } from "../redux/authSlice";

export const LoginScreen = () => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const dispatch = useAppDispatch();
    const { loading, error } = useAppSelector(state => state.auth);

    const handleLogin = async () => {
        try {
            await dispatch(login({ email, password })).unwrap();
        } catch (err) {
            // console.log("Login error: ", err);
            Alert.alert("Login Failed", typeof err === 'string' ? err : (err?.message || "Invalid credentials"));
        }
    }

    return (
        <MainView>
            <View style={styles.loginView}>
                <Text style={styles.title}>Punch In App</Text>

                <TextInput
                    style={styles.textInput}
                    placeholder="Email Id"
                    value={email}
                    onChangeText={(text) => setEmail(text)}
                    keyboardType="email-address"
                    autoCapitalize="none"
                />
                {error ? <Text style={styles.errorText}>{error}</Text> : null}

                <TextInput
                    style={styles.textInput}
                    placeholder="Password"
                    secureTextEntry
                    value={password}
                    onChangeText={(text) => setPassword(text)}
                />
                {error ? <Text style={styles.errorText}>{error}</Text> : null}

                <Pressable
                    style={[styles.button, loading && styles.buttonDisabled]}
                    onPress={handleLogin}
                    disabled={loading}
                >
                    {loading ? (
                        <ActivityIndicator color="#fff" />
                    ) : (
                        <Text style={styles.buttonText}>Login</Text>
                    )}
                </Pressable>
            </View>
        </MainView>
    )
}

const styles = StyleSheet.create({
    loginView: {
        flex: 1,
        width: "100%",
        alignItems: 'flex-start',
        justifyContent: 'center',
        marginLeft: '10%',

    },
    textInput: {
        height: 40,
        borderColor: '#424242',
        borderWidth: 1,
        width: '80%',
        marginVertical: 10,
        paddingHorizontal: 10,
        borderRadius: 10,
        backgroundColor: '#fff',
    },
    button: {
        height: 40,
        backgroundColor: '#FAA307',
        width: '80%',
        marginVertical: 10,
        justifyContent: 'center',
        alignItems: 'center',
        borderRadius: 10,
    },
    buttonDisabled: {
        backgroundColor: '#fcd385',
    },
    buttonText: {
        color: '#fff',
        fontSize: 16,
        fontWeight: 'bold',
    },
    title: {
        fontSize: 28,
        fontWeight: 'bold',
        color: '#FAA307',
        marginBottom: 30,
        width: "80%",
        textAlign: 'center',
    },
    errorText: {        
        color: 'red',
        marginBottom: 10,
        fontWeight: '400',
    }
})  