// MAIN IMPORTS
import React, { useEffect, useState } from 'react';
import { View, StyleSheet, Alert, Platform, ActivityIndicator } from 'react-native';
import { inject, observer } from 'mobx-react';
import { Formik } from 'formik';
import * as Yup from 'yup';
import { useNotify } from 'rn-notify';
import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view';
import { Buffer } from 'buffer';
import { colors } from '../infrastructure/theme/colors';

const isAndroid = Platform.OS === 'android';

// COMPONENT IMPORTS
import LoginForm from '../components/Forms/LoginForm';


const LoginScreen = ({ navigation, rootStore }) => {
	const { configStore, authStore } = rootStore;
	const [initialValue, setInitialValue] = useState({
		email: '',
		password: ''
	});
	const [ isDataReady, setDataReady] = useState(true);
	const notify = useNotify();
	// FUNCTIONS
	const __handleLoginErrors = (errors) => {
		if (errors.email) {
			notify.error({
				message: `Algo no está bien: ${errors.email}`,
				duration: 3000,
			});
		} else {
			notify.error({
				message: `Algo no está bien: ${errors.password}`,
				duration: 3000,
			});
		}
	};
	const sendCodenUpdate = (user) =>{
		var urlBase = configStore.configObject.endpoint + 'proveedor/UpdateCode';
		var date = new Date();
		const dTime = new Date(date.getTime() - (date.getTimezoneOffset() * 60000)).toISOString();
		const codeBase = Buffer.from(user.user.email + "USER" + user._tokenResponse.refreshToken, "utf-8").toString("base64"); 
		const postData = {
			code: codeBase,
			dt: dTime,
		};
		const requestOptions = {
			method: 'POST',
			headers: {
				Accept: 'application/json',
				'Content-Type': 'application/json',
			},
			body: JSON.stringify(postData),
		};
		console.log(requestOptions);
		fetch(urlBase, requestOptions)
		.then((response) =>  response.json())
		.then(async (jsonRes) => {
			if (jsonRes.status != 200) {
				console.log(jsonRes);
				notify.error({
					message: 'Nuestro servicio tiene problemas 🙃. Por favor, intenta más tarde.',
					duration: 5000,
				});
			} else {
				authStore.storeAccessToken(codeBase);
				setDataReady(true);
				/* await authStore.storeEmail(user.user.email);
				await authStore.addCurrentUser(user); */
				navigation.navigate('Main', { screen: 'AdmServicios' });
			}
		})
		.catch((error) => {
			console.log(error);
		});
	}

	const __handleSubmit = async (values, actions) => {
		try {
			setDataReady(false);
			const user = await authStore.login(values.email, values.password);
			if (user?.user) {
				if (user.user.emailVerified) {
					console.log('Envío a Main');
					sendCodenUpdate(user);
				} else {
					setDataReady(true);
					Alert.alert('', 'Por verificar código', [
						{
							text    : 'Verificación de correo',
							onPress : async () => {
								await user.user
									.sendEmailVerification()
									.then(function() {
										notify.info({
											message:'Verificación enviada.',
											duration:3000,
										});
									})
									.catch(function(error) {
										notify.error({
											message:'No pudimos enviar el correo, verifica tu usuario o contacta soporte.',
											duration:3000,
										});
									});
							}
						},
						{
							text    : '',
							onPress : () => console.log('Envío de código de verificación cancelado.')
						}
					]);
					authStore.logoutUnverified();
				}
			} else {
				setDataReady(true);
				if (user.code == 'auth/user-disabled') {
					notify.error({
						message:'Correo sin verificación.',
						duration:3000,
					});
				} else if (user.code == 'auth/wrong-password') {
					notify.error({
						message:'Contraseña incorrecta.',
						duration:3000,
					});
				} else if (user.code == 'auth/user-not-found') {
					notify.error({
						message:'Parece que este usuario no existe.',
						duration:3000,
					});
				} else if (user.code == 'auth/too-many-requests') {
					notify.error({
						message:'Usuario bloqueado.',
						duration:3000,
					});
				} else if (user.code == 'auth/invalid-login-credentials') {
					notify.error({
						message:'Información de ingreso no válida.',
						duration:3000,
					});
				}else {
					notify.error({
						message:`Algo no está bien: ${errors.code}`,
						duration:3000,
					})
				}
			}
		} catch (error) {
			setDataReady(true);
			console.log(error);
		}
	};

	
	// USEEFFECT
	useEffect(() => {
		const unsubscribe = navigation.addListener('focus', () => {
			authStore.getEmail().then((mail) => {
				setInitialValue({
					email: mail? mail : '',
					password: ''
				})
			})
			configStore.getPersistentIsAvailable();
			configStore.setCurrentScreen('Login Screen');
			//authStore.getAccessToken();
		});
		return () => {
			if (unsubscribe) {
				unsubscribe();
			}
		};
	}, [navigation]);
	// LOGIN SCHEMA
	const LoginSchema = Yup.object().shape({
		email    : Yup.string().email('Correo inválido').required('Correo obligatorio'),
		password : Yup.string().required('Contraseña requerida')
	});
	// COMPONENT JSX
	return (
		<Formik
			enableReinitialize={true}
			initialValues={initialValue}
			validateOnMount={true}
			validationSchema={LoginSchema}
			onSubmit={(values, actions) => {
				__handleSubmit(values, actions);
			}}
		>
			{({ handleChange, handleBlur, handleSubmit, values, touched, isValid, errors }) => (
				<View style={styles.container}>
				{ !isDataReady && 
					(<View style={styles.loading} pointerEvents='box-only'>
						<ActivityIndicator size='large' color={colors.brand.primary}/>
					</View>)
				}
					{
						!isAndroid ? <KeyboardAwareScrollView
							behavior={

									isAndroid ? 'position' :
									'position'
							}
							contentContainerStyle={{
								flex      :
									isAndroid ? 0 :
									1,
								flexBasis : '100%'
							}}
							enableOnAndroid={false}
							style={{ flex: 1, flexDirection: 'column' }}
						>
							<LoginForm
								authStore={authStore}
								__handleLoginErrors={__handleLoginErrors}
								handleChange={handleChange}
								handleBlur={handleBlur}
								handleSubmit={handleSubmit}
								touched={touched}
								values={values}
								isValid={isValid}
								errors={errors}
								navigation={navigation}
							/>
						</KeyboardAwareScrollView> :
						<KeyboardAwareScrollView
							contentContainerStyle={{
								flex: 1
							}}
						>
							<LoginForm
									authStore={authStore}
									__handleLoginErrors={__handleLoginErrors}
									handleChange={handleChange}
									handleBlur={handleBlur}
									handleSubmit={handleSubmit}
									touched={touched}
									values={values}
									isValid={isValid}
									errors={errors}
									navigation={navigation}
								/>
						</KeyboardAwareScrollView>}
				</View>
			)}
		</Formik>
	);
};

const styles = StyleSheet.create({
	container : {
		flex: 1
	},
	loading: {
		position: 'absolute',
		left: 0,
		right: 0,
		top: 0,
		bottom: 0,
		alignItems: 'center',
		justifyContent: 'center',
		backgroundColor: 'rgba(201, 206, 209,0.3)'
	},
});

export default inject('rootStore')(observer(LoginScreen));
