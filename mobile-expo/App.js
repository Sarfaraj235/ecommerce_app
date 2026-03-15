import { StatusBar } from 'expo-status-bar';
import { ActivityIndicator, Platform, SafeAreaView, StyleSheet, View } from 'react-native';
import { WebView } from 'react-native-webview';

// Public URL for the hosted web app.
const WEB_APP_URL = 'https://sarfaraj-ecommerce-nhcrwdjwu-shaikhsarfarajk-3298s-projects.vercel.app/';

export default function App() {
  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.container}>
        <WebView
          source={{ uri: WEB_APP_URL }}
          startInLoadingState
          renderLoading={() => (
            <View style={styles.loading}>
              <ActivityIndicator size="large" />
            </View>
          )}
          javaScriptEnabled
          domStorageEnabled
          originWhitelist={['*']}
          setSupportMultipleWindows={false}
          allowsBackForwardNavigationGestures
        />
        <StatusBar style={Platform.OS === 'ios' ? 'dark' : 'auto'} />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: '#fff',
  },
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  loading: {
    ...StyleSheet.absoluteFillObject,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#fff',
  },
});
