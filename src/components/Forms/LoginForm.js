import React, { useEffect, useRef } from 'react';
import Constants from 'expo-constants';
import { inject, observer } from 'mobx-react';
import PriButton from '../Buttons/PriButton';
import Icon from 'react-native-vector-icons/MaterialIcons';
import { 
	ImageBackground, 
	View, 
	Text, 
	TextInput,	
	TouchableOpacity, 
	StyleSheet, 
	ScrollView, 
	Image,
	Animated,
  Easing } from 'react-native';
import { colors } from '../../infrastructure/theme/colors';

const image = require('../../../assets/background.png');
const image2 = require('../../../assets/Back1.png');
const image3 = require('../../../assets/Back2.png');
const image4 = require('../../../assets/Back3.png');
const logo = require('../../../assets/logo.png');

function LoginForm({
  authStore,
  __handleLoginErrors,
  handleChange,
  handleBlur,
  handleSubmit,
  touched,
  values,
  isValid,
  errors,
  navigation,
}) {

  // Estados de animación
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(50)).current;
  const scaleAnim = useRef(new Animated.Value(0.95)).current;

  const AnimatedTouchable = Animated.createAnimatedComponent(TouchableOpacity);

  // Efecto para iniciar las animaciones
  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 150,
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 150,
        easing: Easing.out(Easing.ease),
        useNativeDriver: true,
      }),
      Animated.timing(scaleAnim, {
        toValue: 1,
        duration: 150,
        easing: Easing.out(Easing.ease),
        useNativeDriver: true,
      })
    ]).start();
  }, []);

  return (
    <View style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollView}>
        <ImageBackground style={styles.image} source={image4}>
			<View style={styles.overlay}>
				<Animated.Image 
				source={logo} 
				style={[
					styles.logo,
					{
					opacity: fadeAnim,
						transform: [
							{ scale: scaleAnim }
						]
					}
				]} 
				/>
				
				<Animated.View 
				style={[
					styles.formContainer,
					{
					opacity: fadeAnim,
					transform: [
						{ translateY: slideAnim }
					]
					}
				]}
				>
				<View style={styles.inputContainer}>
					<Text style={styles.label}>{'Correo electrónico'}</Text>
					<View style={styles.inputWrapper}>
					<TextInput
						name="email"
						type="text"
						style={styles.textInput}
						allowFontScaling={false}
						keyboardType="email-address"
						autoCapitalize="none"
						onBlur={handleBlur('email')}
						error={errors.email}
						touched={touched.email}
						onChangeText={handleChange('email')}
						value={values.email}
						placeholderTextColor="#999"
						placeholder="ejemplo@correo.com"
					/>
					</View>
				</View>

				<View style={styles.inputContainer}>
					<Text style={styles.label}>{'Contraseña'}</Text>
					<View style={styles.inputWrapper}>
					<TextInput
						name="password"
						type="text"
						style={styles.textInput}
						secureTextEntry={authStore.showPassword}
						allowFontScaling={false}
						autoCapitalize="none"
						onBlur={handleBlur('password')}
						error={errors.password}
						touched={touched.password}
						onChangeText={handleChange('password')}
						value={values.password}
						placeholder="••••••••"
						placeholderTextColor="#999"
					/>
					<TouchableOpacity 
						style={styles.iconContainer}
						onPress={() => authStore.handleShowPassword()}
					>
						<Icon
						name={authStore.showPassword ? 'visibility' : 'visibility-off'}
						size={24}
						color="#4C4C4C"
						/>
					</TouchableOpacity>
					</View>
				</View>
				</Animated.View>

				<Animated.View 
				style={[
					styles.buttonsContainer,
					{
					opacity: fadeAnim,
					transform: [
						{ translateY: slideAnim }
					]
					}
				]}
				>
				<AnimatedTouchable 
					style={[styles.loginButton]}
					onPress={isValid ? handleSubmit : () => __handleLoginErrors(errors)}
					onPressIn={() => {
					Animated.spring(scaleAnim, {
						toValue: 0.95,
						useNativeDriver: true,
					}).start();
					}}
					onPressOut={() => {
					Animated.spring(scaleAnim, {
						toValue: 1,
						useNativeDriver: true,
					}).start();
					}}
				>
					<Text style={styles.loginButtonText}>{'Ingresar'}</Text>
				</AnimatedTouchable>

				<TouchableOpacity 
					style={styles.resetButton}
					onPress={() => navigation.navigate('ResetPassword')}
				>
					<Text style={styles.resetButtonText}>{'Recuperar contraseña'}</Text>
				</TouchableOpacity>

				<View style={styles.registerContainer}>
					<Text style={styles.registerText}>{'¿Nuevo?'}</Text>
					<TouchableOpacity onPress={() => navigation.navigate('Register')}>
					<Text style={styles.registerLink}>{'Registrar'}</Text>
					</TouchableOpacity>
				</View>
				</Animated.View>

				<Animated.View 
				style={[
					styles.bottomContainer,
					{
					opacity: fadeAnim
					}
				]}
				>
				<Text style={styles.version}>{`Versión v${Constants.expoConfig.version}`}</Text>
				</Animated.View>
			</View>
			</ImageBackground>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollView: {
    flexGrow: 1,
  },
  image: {
    flex: 1,
    resizeMode: 'cover',
  },
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(255,255,255,0.95)',
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  logo: {
    height: 150,
    width: 220,
    marginTop: 40,
    marginBottom: 20,
    resizeMode: 'contain',
  },
  formContainer: {
    width: '100%',
    maxWidth: 400,
    marginTop: 30,
    paddingHorizontal: 15,
  },
  inputContainer: {
    marginBottom: 20,
  },
  label: {
    color: '#4C4C4C',
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 8,
    marginLeft: 4,
  },
  inputWrapper: {
    backgroundColor: '#fff',
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#f5b900',
    height: 55,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 15,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 3,
	transform: [{ scale: 1 }],
    transition: 'transform 0.2s'
  },
  textInput: {
    flex: 1,
    color: '#4C4C4C',
    fontSize: 16,
    height: '100%',
  },
  iconContainer: {
    padding: 8,
  },
  buttonsContainer: {
    width: '100%',
    maxWidth: 400,
    marginTop: 30,
    paddingHorizontal: 15,
  },
  loginButton: {
    backgroundColor: '#f5b900',
    height: 55,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 15,
    shadowColor: '#f5b900',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 5,
	transform: [{ scale: 1 }],
    transition: 'transform 0.2s',
  },
  loginButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '600',
  },
  resetButton: {
    backgroundColor: '#4C4C4C',
    height: 55,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 25,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 4,
  },
  resetButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '600',
  },
  registerContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 10,
  },
  registerText: {
    color: '#4C4C4C',
    fontSize: 16,
    marginRight: 8,
  },
  registerLink: {
    color: '#f5b900',
    fontSize: 16,
    fontWeight: '600',
  },
  bottomContainer: {
    position: 'absolute',
    bottom: 30,
    width: '100%',
    alignItems: 'center',
  },
  version: {
    color: '#4C4C4C',
    fontSize: 14,
    fontWeight: '500',
    opacity: 0.8,
  }
});

export default inject('rootStore')(observer(LoginForm));