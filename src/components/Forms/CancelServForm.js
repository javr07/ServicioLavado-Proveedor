import React, { useEffect, useState } from 'react';
import { View, ImageBackground, StyleSheet, ScrollView, TextInput, Image, Text, Animated, TouchableOpacity  } from 'react-native';
import { inject, observer } from 'mobx-react';
import { colors } from '../../infrastructure/theme/colors';
import { useNotify } from 'rn-notify';
import * as Location from 'expo-location';


// COMPONENT IMPORTS
import { getCurrentPosition } from '../../infrastructure/utils/tools';
import SecButton from '../Buttons/SecButton';
import CameraIcon from '../CameraComponents/CameraIcon';
import { MaterialCommunityIcons } from '@expo/vector-icons';


const image = require('../../../assets/background.png');
const COLORS = {
    primary: '#FF9F1C',
    secondary: '#2EC4B6',
    accent: '#FF3366',
    success: '#00C853',
    warning: '#FFB300',
    error: '#FF3D00',
    background: '#F8F9FA',
    surface: '#FFFFFF',
    text: {
        primary: '#1A1A1A',
        secondary: '#757575',
        tertiary: '#9E9E9E'
    },
    button: {
        cancel: '#FF5252',
        details: '#4CAF50',
        reject: '#FF5252',
        accept: '#66BB6A'
    }
};

function CancelServForm (props) {
	const { authStore, configStore, cameraStore } = props.rootStore;
	const notify = useNotify();

	const [coords, setCoords] = useState();
	const [motive, setMotive] = useState();
	
	//props.service; AQUI VIENE TODO EL OBJETO DEL SERVICIO
	
    const __handleCancel = () => {
        //check inputs
        //PostCancelServ();
        //PostPhotos();
        //Navigate to list (main)
    }
	const PostCancelServ = async () => {
		var urlBase = configStore.configObject.endpoint + 'proveedor/CancelService';
		console.log(urlBase);
		const postData = {
			cliente: authStore.user.user.email
		};
		const requestOptions = {
			method: 'POST',
			headers: {
				Accept: 'application/json',
				'Content-Type': 'application/json',
			},
			body: JSON.stringify(postData),
		};
		fetch(urlBase, requestOptions)
		.then((response) => response.json())
		.then((jsonRes) => {
			if (jsonRes.status == 200) {
				console.log(jsonRes);
				
			}
			else {
				console.log(jsonRes);
				notify.error({
					message: 'Nuestro servicio tiene problemas 🙃. Por favor, intenta más tarde.',
					duration: 3000,
				});
			}
		}).catch((e) => {
			console.log(e);
		});	
	};
	const requestPosition = async () => {
		let permission = await Location.requestForegroundPermissionsAsync();
		if (permission.status !== 'granted') {
			notify.error({
				message: 'Permiso a ubicación negado. Tu ubicación te ayudará a elegir en el mapa.',
				duration: 3000
			});
		} else {
			getPosition();
		} 
	};
	const getPosition = async () => {
		getCurrentPosition().then(async (location) => {
			if (location) {
				const coordinates = {
					latitude       : location.coords.latitude,
					longitude      : location.coords.longitude,
					latitudeDelta  : 0.002,
					longitudeDelta : 0.002
				};
				console.log('Location cancel: ', location);
				setCoords(coordinates);
			}
		}).catch(() => {
			notify.error({
				message: 'Sin ubicación válida.',
				duration: 3000
			});
		});
	}

	const __handleDeletePhoto = () => {
		cameraStore.setTaked(false);
		cameraStore.setPhotos(null);
	}
	const __handleCamera = async () => {
		if(cameraStore.photos){
			notify.info({
				message:'Solo una fotografía de evidencia 📸',
				duration: 3000,
			})
		} else {
			props.navigation.navigate('CameraScreen');
		}
	};
	// useEffect(() => {	
	// 	const unsubscribe = props.navigation.addListener('blur', () => {
	// 		cameraStore.setPhotos(null);
	// 		cameraStore.setTaked(false);
	// 	});
	// 	const unsubscribeFocus = navigation.addListener('focus', async () => {
	// 		configStore.setCurrentScreen('Cancel Screen');
	// 	});
	// 	return () => {
	// 		unsubscribe.remove();
	// 		unsubscribeFocus.remove();
	// 	};
	// }, []); 
	useEffect(() => {    
		const unsubscribeBlur = props.navigation.addListener('blur', () => {
			cameraStore.setPhotos(null);
			cameraStore.setTaked(false);
		});
		
		const unsubscribeFocus = props.navigation.addListener('focus', () => {
			configStore.setCurrentScreen('Cancel Screen');
		});

		// Retorna una función de limpieza que remueve ambos listeners
		return () => {
			if (unsubscribeBlur && typeof unsubscribeBlur === 'function') {
				unsubscribeBlur();
			}
			if (unsubscribeFocus && typeof unsubscribeFocus === 'function') {
				unsubscribeFocus();
			}
		};
	}, [props.navigation, cameraStore, configStore]);

	return (
		<View style={styles.container}>
			<ScrollView contentContainerStyle={styles.scrollContent}>
				<ImageBackground style={styles.image} source={image}>
					<View style={styles.formCard}>
						<View style={styles.headerContainer}>
							<Text style={styles.headerTitle}>Cancelar Servicio</Text>
							<Text style={styles.serviceNumber}>Servicio #{props.service.IdServicio}</Text>
						</View>

						<View style={styles.contentContainer}>
							<View style={styles.inputSection}>
								<Text style={styles.label}>Motivo de cancelación</Text>
								<TextInput
									multiline
									style={styles.textInput}
									value={motive}
									onChangeText={setMotive}
									placeholder="Describe el motivo de la cancelación..."
									placeholderTextColor={COLORS.text.tertiary}
								/>
							</View>

							<TouchableOpacity
								style={styles.photoButton}
								onPress={__handleCamera}
							>
								<MaterialCommunityIcons 
									name="camera" 
									size={24} 
									color={COLORS.primary}
								/>
								<Text style={styles.photoButtonText}>
									Anexar fotografía
								</Text>
							</TouchableOpacity>

							{cameraStore.taked && cameraStore.photos && (
								<View style={styles.photoContainer}>
									<TouchableOpacity
										style={styles.deletePhotoButton}
										onPress={__handleDeletePhoto}
									>
										<MaterialCommunityIcons 
											name="close-circle" 
											size={24} 
											color={COLORS.button.cancel}
										/>
									</TouchableOpacity>
									<Image
										source={{uri: cameraStore.photos.uri}}
										style={styles.photo}
									/>
								</View>
							)}

							<View style={styles.buttonContainer}>
								<TouchableOpacity
									style={[styles.button, styles.backButton]}
									onPress={() => props.navigation.goBack()}
								>
									<Text style={styles.buttonText}>Regresar</Text>
								</TouchableOpacity>
								<TouchableOpacity
									style={[styles.button, styles.cancelButton]}
									onPress={__handleCancel}
								>
									<Text style={styles.buttonText}>Cancelar servicio</Text>
								</TouchableOpacity>
							</View>
						</View>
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
    scrollContent: {
        flexGrow: 1,
    },
    image: {
        flex: 1,
        resizeMode: 'cover',
    },
    formCard: {
        margin: 16,
        backgroundColor: COLORS.surface,
        borderRadius: 12,
        elevation: 4,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.2,
        shadowRadius: 4,
        overflow: 'hidden',
    },
    headerContainer: {
        padding: 16,
        backgroundColor: COLORS.primary,
    },
    headerTitle: {
        fontSize: 24,
        fontWeight: '600',
        color: COLORS.surface,
        marginBottom: 8,
    },
    serviceNumber: {
        fontSize: 16,
        color: 'rgba(255,255,255,0.9)',
    },
    contentContainer: {
        padding: 16,
    },
    inputSection: {
        marginBottom: 24,
    },
    label: {
        fontSize: 16,
        fontWeight: '500',
        color: COLORS.text.secondary,
        marginBottom: 8,
    },
    textInput: {
        backgroundColor: `${COLORS.primary}08`,
        borderRadius: 8,
        padding: 12,
        minHeight: 100,
        color: COLORS.text.primary,
        fontSize: 16,
    },
    photoButton: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: `${COLORS.primary}08`,
        padding: 12,
        borderRadius: 8,
        marginBottom: 16,
    },
    photoButtonText: {
        marginLeft: 8,
        fontSize: 16,
        color: COLORS.primary,
        fontWeight: '500',
    },
    photoContainer: {
        position: 'relative',
        marginBottom: 24,
    },
    deletePhotoButton: {
        position: 'absolute',
        top: 8,
        right: 8,
        zIndex: 1,
        backgroundColor: COLORS.surface,
        borderRadius: 12,
        padding: 4,
    },
    photo: {
        width: '100%',
        height: 200,
        borderRadius: 8,
    },
    buttonContainer: {
        flexDirection: 'row',
        gap: 12,
    },
    button: {
        flex: 1,
        padding: 16,
        borderRadius: 8,
        alignItems: 'center',
        justifyContent: 'center',
    },
    backButton: {
        backgroundColor: COLORS.text.tertiary,
    },
    cancelButton: {
        backgroundColor: COLORS.button.cancel,
    },
    buttonText: {
        color: COLORS.surface,
        fontSize: 16,
        fontWeight: '600',
    },
});

export default inject('rootStore')(observer(CancelServForm));
