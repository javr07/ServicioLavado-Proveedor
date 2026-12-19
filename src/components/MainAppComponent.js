// MAIN IMPORTS
import React from 'react';
import { StatusBar, SafeAreaView } from 'react-native';
import { createStackNavigator } from '@react-navigation/stack';
import { inject, observer } from 'mobx-react';
// STYLE IMPORTS
import styled from 'styled-components/native';

// COMPONENTS IMPORTS
import MainScreen from '../screens/MainScreen';
import LoginScreen from '../screens/LoginScreen';
import RegisterScreen from '../screens/RegisterScreen';
import ResetPasswordScreen from '../screens/ResetPasswordScreen';
import RequestServ2Screen from '../screens/RequestServ2Screen';
import CancelServScreen from '../screens/CancelServScreen';
import CameraComponent from './CameraComponents/CameraComponent';
import ServiceNowScreen from '../screens/ServiceNowScreen'

// STYLED COMPONENTS
const SafeAreaViewStyled = styled(SafeAreaView)`
flex:1;
${StatusBar.currentHeight && `margin-top: ${StatusBar.currentHeight}px`};
`;

function MainAppComponent ({ navigation, rootStore }) {
	// SCREENS STACK
	const LoginStack = createStackNavigator();
	// CLOSE DRAWER ON INIT
	() => navigation.closeDrawer();
	const { authStore } = rootStore;

	return (
		<SafeAreaViewStyled>
			<LoginStack.Navigator initialRouteName='Login' screenOptions={{ headerShown: false }}>
				<LoginStack.Screen
					name='Login'
					component={LoginScreen}
					options={{
						headerShown: false,
						animationTypeForReplace: authStore.user.user ? 'pop' : 'push',
					}}
				/>
				<LoginStack.Screen
					name='Register'
					component={RegisterScreen}
					options={{
						headerShown: false,
					}}
				/>
				<LoginStack.Screen
					name='ResetPassword'
					component={ResetPasswordScreen}
					options={{
						headerShown: false,
					}}
				/>
				<LoginStack.Screen name='Main' component={MainScreen}/>
				<LoginStack.Screen name='BelongingServ' component={RequestServ2Screen}/>
				<LoginStack.Screen name='CancelServ' component={CancelServScreen}/>
				<LoginStack.Screen name='CameraScreen' component={CameraComponent}/>
				<LoginStack.Screen name='ServiceNow' component={ServiceNowScreen}/>
			</LoginStack.Navigator>
		</SafeAreaViewStyled>
	);
}
export default inject('rootStore')(observer(MainAppComponent));

