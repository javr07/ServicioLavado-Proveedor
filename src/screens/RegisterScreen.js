// MAIN IMPORTS
import React, { useEffect } from 'react';
import { View, StyleSheet, Alert, Platform } from 'react-native';
import { inject, observer } from 'mobx-react';
import { Formik } from 'formik';
import * as Yup from 'yup';
import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view';
import { useNotify } from 'rn-notify';
import * as Location from 'expo-location';

// COMPONENTS IMPORTS
import RegisterForm from '../components/Forms/RegisterForm';
import { getCurrentPosition } from '../infrastructure/utils/tools';

const isAndroid = Platform.OS === 'android';

function RegisterScreen({ navigation, rootStore }) {	  
	// STATES
	const { configStore, authStore } = rootStore;
	const { showPassword } = authStore;
	const notify = useNotify();

	// FUNCTIONS
	const requestPosition = async () => {
		let permission = await Location.requestForegroundPermissionsAsync();
		if (permission.status !== 'granted') {
			notify.error({
				message: 'Permiso a ubicación negado. Necesitamos saber desde donde solicitarás servicios.',
				duration: 3000
			});
		} 
	};
	const _handleFirebaseSubmit = async (values) => {
		const user = await authStore.register(values.email, values.password, values.username +" "+ values.userLastname);
				if (user.user) {
					notify.success({
						message: 'Bienvenido al equipo 😀. Estás a un paso, solo falta verificar tu correo antes de iniciar sesión.',
						duration: 6000,
					});
					if (user.user.emailVerified) {
						console.log('Envío a main');
						navigation.navigate('Main', { screen: 'AdmServicios' });
					} else {
						console.log('Envío a login');
						navigation.navigate('Login');
					}
				} else {
					if (user.code == 'auth/email-already-in-use') {
						notify.info({
							message: 'Este correo ya está registrado. ¿Olvidaste tu contraseña? Solicita un cambio',
							duration: 3000,
						});
					} else {
						notify.error({
							message: `Algo inesperado ocurrió. ${error.code}`,
							duration: 3000,
						});
					}
				}
	}
	const _handleLocalSubmit = async (values,lati,long) => {
		var urlBase = configStore.configObject.endpoint + 'proveedor/AddUser';
				const postData = {
					invitacion: values.codigoInv,
					proveedor: values.email,
					lat:lati,
					lon:long,
					telefono: values.telephone
				};
				console.log('ln70',JSON.stringify(postData));
				const requestOptions = {
					method: 'POST',
					headers: {
						Accept: 'application/json',
						'Content-Type': 'application/json',
					},
					body: JSON.stringify(postData),
				};
				console.log('ln 79',requestOptions);
				try {
				const response = await fetch(urlBase, requestOptions);
				const data = await response.json();
				//.then((response) => response.json())
				//.then((data) => {
					console.log('ln 83',data);
					//Aquí deberías verificar si devuelve un status de Código de invitación mal para notificar a usuario.
					switch(data.status){
						case 200: return true; 
						case 503: 
							notify.error({
								message: '89 ¡Upss 🙃 el código de invitación se encuentra asignado a otro correo!. Verificalo y vuelve a intentar. ',
								duration: 5000,
							});
							return false;
						
						case 502:
							notify.error({
								message: '96 Al parecer el código de invitación que ingresaste no existe, puedes volver a intentar 🙃.',
								duration: 5000,
							});
							return false;
						
						case 501:
							notify.error({
								message: '96 ¡Upss tu correo al parecer no existe!, verificalo y vuelve a intentar 🙃.',
								duration: 5000,
							});
							return false;
						
						default:
							notify.error({
								message: 'Ocurrió un error inesperado. 🙃',
								duration: 5000,
							});
							return false;
					}
				
				//});
				} catch (error) {
					console.error('Error en _handleLocalSubmit:', error);
					notify.error({
						message: 'Ocurrió un error al intentar registrar los datos. 🙃',
						duration: 3000,
					});
					return false;
				}
	}
	const __handleSubmit = async (values, actions) => {
		try {
			console.log(values);
			//getCurrentPosition().then(async (location) => {
				const location = await getCurrentPosition();
				if(location){
					console.log('Voy a guardsar');
					//Primero hace el registro local. Aquí debería hacer la validación de código de invitación. Si resulta no válido deberás cancelar el registro de Firebase.
					var isOk = await _handleLocalSubmit(values,location.coords.latitude,location.coords.longitude);
					console.log(isOk);
					if(isOk){
						console.log("ya lo guardo =)");
						await _handleFirebaseSubmit(values);
					} 
					//_handleFirebaseSubmit(values);
				}
			//});
		} catch (error) {
			console.log(error);
		}
	};

	const __handleRegisterErrors = (errors) => {
		if (errors.codigoInv) {
			notify.error({
				message: `Algo no está bien: ${errors.codigoInv}`,
				duration: 5000,
			});
		} else if (errors.email) {
			notify.error({
				message: `Algo no está bien: ${errors.email}`,
				duration: 5000,
			});
			Alert.alert('', `${errors.email}`, [ { text: 'OK' } ]);
		} else if (errors.password) {
			notify.error({
				message: `Algo no está bien: ${errors.password}`,
				duration: 5000,
			});
		}else {
			notify.error({
				message: `Algo no está bien: ${errors.confirmPassword}`,
				duration: 5000,
			});
		}
	};
	
	// REGISTER SCHEMA
	const RegisterSchema = Yup.object().shape({
		codigoInv: Yup.string().trim()
			.required('Código de invitación requerido'),
		telephone: Yup.string().trim()
			.length(10, 'Solo números nacionales con lada')
			.matches('(^[0-9]+$)', 'Solo números nacionales con lada'),
		email: Yup.string().email('Correo electrónico inválido').required('Correo electrónico requerido'),
		password: Yup.string()
			.trim()
			.min(8, 'Contraseña muy corta, mínimo 8')
			.max(18, 'Contraseña muy larga')
			.required('Contraseña requerida')
			.matches('(?=.*[a-zA-Z])(?=.*[0-9])(?=.*[^A-Za-z0-9])(?=.{8,})', 'Mínimo un número, un caracter especial y mayor a 7 caracteres'),
		confirmPassword: Yup.string()
			.required('Repite la contraseña')
			.oneOf([ Yup.ref('password'), null ], 'Las contraseñas deben coincidir')
	});

	useEffect(() => {
		const unsubscribe = navigation.addListener('focus', async () => {
			requestPosition();
			configStore.setCurrentScreen('Register Screen');
		});
		return unsubscribe;
	}, []);

	// COMPONENT JSX
	return (
		<Formik
			/*initialValues={{ username: '', email: '', password: '', confirmPassword: '', alias: '',codigo:'' }}*/
			initialValues={{  email: '', password: '', confirmPassword: '',codigoInv:'',latitud:'',longitud:'',telephone:'' }}
			validateOnMount={true}
			validationSchema={RegisterSchema}
			onSubmit={(values, actions) => __handleSubmit(values, actions)}
		>
			{({ handleChange, handleBlur, handleSubmit, values, touched, isValid, errors }) => (
				<View style={styles.container}>
					{
						!isAndroid ? <KeyboardAwareScrollView
							behavior={
									isAndroid ? 'padding' :
									'position'
							}
							style={{ flex: 1 }}
							contentContainerStyle={{
								flex      :
									isAndroid ? 0 :
									1,
								flexBasis : '100%'
							}}
							extraHeight={250}
						>
							<RegisterForm
								navigate={navigation.navigate}
								showPassword={showPassword}
								__handleRegisterErrors={__handleRegisterErrors}
								handleChange={handleChange}
								handleBlur={handleBlur}
								handleSubmit={handleSubmit}
								values={values}
								touched={touched}
								isValid={isValid}
								errors={errors}
							/>
						</KeyboardAwareScrollView> :
						<View style={styles.container}>
							<RegisterForm
								navigate={navigation.navigate}
								showPassword={showPassword}
								__handleRegisterErrors={__handleRegisterErrors}
								handleChange={handleChange}
								handleBlur={handleBlur}
								handleSubmit={handleSubmit}
								values={values}
								touched={touched}
								isValid={isValid}
								errors={errors}
							/>
						</View>}
				</View>
			)}
		</Formik>
	);
}

const styles = StyleSheet.create({
	container : {
		flex : 1
	}
});

export default inject('rootStore')(observer(RegisterScreen));
