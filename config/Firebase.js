// MAIN IMPORTS
import { initializeApp } from 'firebase/app';
import { getReactNativePersistence, initializeAuth } from 'firebase/auth/react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

//From local env and expo secret eas build
const firebaseConfig = {
	apiKey : process.env.API_KEY,
	authDomain : process.env.AUTH_DOMAIN,
	databaseURL : process.env.DATABASE_URL,
	projectId : process.env.PROJECT_ID,
	storageBucket : process.env.STORAGE_BUCKET,
	messagingSenderId : process.env.MESSAGING_SENDER_ID,
	appId : process.env.APP_ID,
};

const firebaseApp = initializeApp(firebaseConfig);
const auth = initializeAuth(firebaseApp, {
	persistence: getReactNativePersistence(AsyncStorage)
});
export { auth };
