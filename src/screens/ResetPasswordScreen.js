// MAIN IMPORTS
import React, { useEffect } from 'react';
import { View, Alert, Platform, StyleSheet } from 'react-native';
import { inject, observer } from 'mobx-react';
import { Formik } from 'formik';
import * as Yup from 'yup';
import { useNotify } from 'rn-notify';
import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view';

const isAndroid = Platform.OS === 'android';

// COMPONENTS IMPORTS
import ResetPasswordForm from '../components/Forms/ResetPasswordForm';

function RestorePasswordScreen({ navigation, rootStore }) {
	// USE CONTEXT
	const { configStore, authStore } = rootStore;
	const notify = useNotify();
	const __handleRestorePasswordErrors = (errors) => {
		if (errors.email) {
			notify.error({
				message: `Algo no está bien: ${errors.email}`,
				duration: 5000,
			});
		}
	};

	const __handleSubmit = async (values, actions) => {
		try {
			const response = await authStore.restorePassword(values.email);
			if(!response){
				notify.success({
					message: 'Correo enviado a ' + values.email,
					duration: 5000,
				});
				actions.resetForm();
			} else {
				if (response.code == 'auth/user-not-found') {
					notify.error({
						message: 'El correo ' + values.email + ' no está vinculado a una cuenta',
						duration: 5000,
					});
				} else {
					notify.error({
						message: `Algo no está bien: ${errors.code}`,
						duration: 5000,
					});
				}
			}
		} catch (error) {
			console.log(error);
		}
	};

	// USEEFFECT
	useEffect(() => {
		configStore.setCurrentScreen('Restore Password Screen');
	}, []);

	// LOGIN SCHEMA
	const RestorePasswordSchema = Yup.object().shape({
		email : Yup.string().email('Correo inválido').required('Correo obligatorio')
	});

	// COMPONENT JSX
	return (
		<Formik
			initialValues={{ email: '' }}
			validateOnMount={true}
			validationSchema={RestorePasswordSchema}
			onSubmit={(values, actions) => {
				__handleSubmit(values, actions);
			}}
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
							extraHeight={200}
						>
							<ResetPasswordForm
								navigate={navigation.navigate}
								__handleRestorePasswordErrors={__handleRestorePasswordErrors}
								handleChange={handleChange}
								handleBlur={handleBlur}
								handleSubmit={handleSubmit}
								email={values.email}
								isValid={isValid}
								touched={touched}
								errors={errors}
							/>
						</KeyboardAwareScrollView> :
						<View style={styles.container}>
							<ResetPasswordForm
								navigate={navigation.navigate}
								__handleRestorePasswordErrors={__handleRestorePasswordErrors}
								handleChange={handleChange}
								handleBlur={handleBlur}
								handleSubmit={handleSubmit}
								email={values.email}
								isValid={isValid}
								touched={touched}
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
		flex: 1
	}
});
export default inject('rootStore')(observer(RestorePasswordScreen));
