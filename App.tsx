import './src/i18n';
import { initSentry, Sentry } from './src/config/sentry';
import { Provider } from 'react-redux';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { ThemeProvider } from './src/theme/ThemeProvider';
import { store } from './src/store';
import { RootNavigator } from './src/navigation/RootNavigator';

initSentry();

function App() {
  return (
    <Provider store={store}>
      <ThemeProvider>
        <SafeAreaProvider>
          <RootNavigator />
        </SafeAreaProvider>
      </ThemeProvider>
    </Provider>
  );
}

export default Sentry.wrap(App);
