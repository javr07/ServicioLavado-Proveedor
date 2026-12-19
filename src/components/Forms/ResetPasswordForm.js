import React, { useEffect, useRef } from 'react';
import { 
  View, 
  Text, 
  ImageBackground, 
  StyleSheet, 
  TouchableOpacity, 
  TextInput, 
  Image,
  Animated,
  Easing,
  ScrollView
} from 'react-native';
import { colors } from '../../infrastructure/theme/colors';
import PriButton from '../Buttons/PriButton';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';

const image = require('../../../assets/background.png');
const image4 = require('../../../assets/Back3.png');
const logo = require('../../../assets/logo.png');

function ResetPasswordForm(props) {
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
              <Animated.View 
				style={[
					styles.headerWrapper,
					{
					opacity: fadeAnim,
					transform: [{ translateY: slideAnim }]
					}
				]}
				>
				<View style={styles.headerContainer}>
					<View style={styles.iconContainer}>
					<Icon name='lock-reset' color={colors.brand.secondary} size={28} />
					</View>
					<View style={styles.textContainer}>
					<Text style={styles.headerTitle}>
						{'¿Olvidaste tu contraseña?'}
					</Text>
					<Text style={styles.headerSubtitle}>
						{'No te preocupes, te ayudamos a recuperarla'}
					</Text>
					</View>
				</View>

				<View style={styles.descriptionContainer}>
					<Text style={styles.descriptionText}>
					{'Ingresa el correo electrónico asociado a tu cuenta y te enviaremos las instrucciones para restablecer tu contraseña.'}
					</Text>
				</View>
			  </Animated.View>

              <View style={styles.inputContainer}>
                <Text style={styles.label}>{'Correo electrónico'}</Text>
                <View style={styles.inputWrapper}>
                  <TextInput
                    name='email'
                    type='text'
                    style={styles.textInput}
                    allowFontScaling={false}
                    keyboardType='email-address'
                    autoCapitalize='none'
                    onBlur={props.handleBlur('email')}
                    error={props.errors.email}
                    touched={props.touched.email}
                    onChangeText={props.handleChange('email')}
                    value={props.email}
                    placeholder="ejemplo@correo.com"
                    placeholderTextColor="#999"
                  />
                </View>
                {props.errors.email && props.touched.email && 
                  <Text style={styles.errorText}>{props.errors.email}</Text>
                }
              </View>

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
                  style={[styles.resetButton]}
                  onPress={props.isValid ? props.handleSubmit : () => props.__handleRestorePasswordErrors(props.errors)}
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
                  <Text style={styles.resetButtonText}>{'Recuperar contraseña'}</Text>
                </AnimatedTouchable>

                <TouchableOpacity 
                  style={styles.backButton}
                  onPress={() => props.navigate('Login')}
                >
                  <Text style={styles.backButtonText}>{'Regresar'}</Text>
                </TouchableOpacity>
              </Animated.View>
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
  headerWrapper: {
    width: '100%',
    marginBottom: 30,
  },
  headerContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(245,185,0,0.1)',
    borderRadius: 16,
    padding: 16,
    marginBottom: 20,
  },
  iconContainer: {
    backgroundColor: 'rgba(245,185,0,0.2)',
    borderRadius: 12,
    padding: 12,
    marginRight: 15,
  },
  textContainer: {
    flex: 1,
  },
  headerTitle: {
    color: '#4C4C4C',
    fontSize: 20,
    fontWeight: '700',
    marginBottom: 4,
  },
  headerSubtitle: {
    color: '#666',
    fontSize: 14,
    fontWeight: '500',
  },
  descriptionContainer: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.05,
    shadowRadius: 3,
    elevation: 2,
  },
  descriptionText: {
    color: '#666',
    fontSize: 15,
    lineHeight: 22,
    textAlign: 'left',
    fontWeight: '400',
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
  },
  textInput: {
    flex: 1,
    color: '#4C4C4C',
    fontSize: 16,
    height: '100%',
  },
  errorText: {
    color: 'red',
    fontSize: 12,
    marginTop: 4,
    marginLeft: 4,
  },
  buttonsContainer: {
    width: '100%',
    marginTop: 30,
  },
  resetButton: {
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
  },
  resetButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '600',
  },
  backButton: {
    alignItems: 'center',
    marginTop: 10,
    backgroundColor: 'transparent',
    padding: 12,
    borderRadius: 8,
  },
  backButtonText: {
    color: '#f5b900',
    fontSize: 16,
    fontWeight: '600',
  },
  // Estilos adicionales para efectos de hover/press
  resetButtonPressed: {
    transform: [{ scale: 0.98 }],
    opacity: 0.9,
  },
  backButtonPressed: {
    backgroundColor: 'rgba(245,185,0,0.1)',
  }
});

export default ResetPasswordForm;