// MAIN IMPORTS
import 'react-native-gesture-handler'; //Check
import React, { Fragment } from 'react';
import { Provider } from 'mobx-react';
import { StatusBar } from 'expo-status-bar';
import { Platform } from 'react-native';
import { NotifyProvider } from 'rn-notify';
import { NavigationContainer, DefaultTheme } from '@react-navigation/native';   

// STYLE IMPORTS
import { ThemeProvider } from 'styled-components/native';
import { theme } from './src/infrastructure/theme';
import { useFonts as useOswald, Oswald_400Regular } from '@expo-google-fonts/oswald';
import { useFonts as useLato, Lato_400Regular } from '@expo-google-fonts/lato';

// COMPONENTS IMPORTS
import MainAppComponent from './src/components/MainAppComponent';
import { rootStore } from './src/store/RootStore';


const isAndroid = Platform.OS === 'android';
// MAIN APP COMPONENT
export default function App() {

	// FONTS
	const [ oswaldLoaded ] = useOswald({
		Oswald_400Regular
	});

	const [ latoLoaded ] = useLato({
		Lato_400Regular
	});

	if (!oswaldLoaded || !latoLoaded) {
		return null;
	}
	
	// CUSTOM THEME FOR SCREENS
	const CustomTheme = {
		...DefaultTheme,
		colors: {
			...DefaultTheme.colors,
			background:
				isAndroid ? '#F1D4D6' :
				'#eee',
		},
	};

	// MAIN APP JSX
	return (
		<NotifyProvider>
		<Fragment>
			<Provider rootStore={rootStore}>
				<ThemeProvider theme={theme}>
					<NavigationContainer theme={CustomTheme}>
						<MainAppComponent />
					</NavigationContainer>	
				</ThemeProvider>
			</Provider>
			<StatusBar style={{backgroundColor: '#242c40'}}/>
		</Fragment>
		</NotifyProvider>
	);
}
