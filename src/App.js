import React from 'react';
import { Provider } from 'react-redux';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { store } from './redux/store';
import { Root } from "./Root";

export const App = () => {
    return (
        <Provider store={store}>
            <SafeAreaProvider>
                <Root/>
            </SafeAreaProvider>
        </Provider>
    );
}

export default App;