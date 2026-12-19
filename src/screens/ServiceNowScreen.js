// MAIN IMPORTS
import React, { useEffect, useState, useRef } from 'react';
import { View,ImageBackground, StyleSheet, ScrollView, ActivityIndicator, Linking, TouchableOpacity, Dimensions, Platform} from 'react-native';
import { inject, observer } from 'mobx-react';
import { useNotify } from 'rn-notify';
import { colors } from '../infrastructure/theme/colors.js';
import { Surface, Text, Card } from 'react-native-paper';
//import { SwiperFlatList } from 'react-native-swiper-flatlist'; //Esto lo usaba para la publicidad. ¿lo usaremos?

import Icon from 'react-native-vector-icons/MaterialIcons';
import StartButton from '../components/Buttons/StartButton.js';
import MapModal from '../components/MapComponents/MapModal.js';
import SecButton from '../components/Buttons/SecButton.js';
// import { LinearGradient } from 'expo-linear-gradient';
import { FadeInDown, FadeInRight } from 'react-native-reanimated';
import { Animated } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';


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
    },
    gradient: {
        cancel: ['#FF5252', '#FF1744'],
        details: ['#4CAF50', '#388E3C'],
    }
};
const image = require('../../assets/background.png');

const ServiceNowScreen = ({ navigation, rootStore }) => {

	const SLIDER_WIDTH = Dimensions.get('window').width + 80
	const ITEM_WIDTH = Math.round(SLIDER_WIDTH * 0.65)

	const { configStore } = rootStore;
	const [ service, setService] = useState();
	const [ isDataReady, setDataReady] = useState(false);
	const [ isMapHide, setMapHide] = useState(false);
	const fadeAnim = useRef(new Animated.Value(0)).current;

	const notify = useNotify();

	
	useEffect(() => {
		// Animación de entrada
		Animated.timing(fadeAnim, {
			toValue: 1,
			duration: 500,
			useNativeDriver: true
		}).start();

		// Carga inicial de datos
		loadService();

		// Listener de enfoque
		const unsubscribe = navigation.addListener('focus', () => {
			configStore.setCurrentScreen('ServNow Screen');
			loadService();
		});

		// Cleanup
		return () => {
			if (unsubscribe) {
				unsubscribe();
			}
		};
	}, [navigation, configStore]);
	

	const loadService = () => {
		console.log("asignando servicios");
		const services = Object.assign([], configStore.services);
		setDataServ(services);
	};
	const setDataServ = (data) => {
		if(data && data.length > 0){
			const coords = {
				latitude: data[0].Latitud,
				longitude: data[0].Longitud
			}
			configStore.setServiceCoords(coords);
			setService(data[0]);
			setDataReady(true);
		} else {
			notify.info({
				message: 'No hay servicios activos. Recuerda Aceptar los servicios',
				duration: 4500,
			});
			setDataReady(true);
		}
	}

	const PostUpdateServ = () => {
		var urlBase = configStore.configObject.endpoint + 'proveedor/changeStatusServ';
		console.log(urlBase);
		var date = new Date();
		const dTime = new Date(date.getTime() - (date.getTimezoneOffset() * 60000)).toISOString();
		const postData = {
			idServicio: service.IdServicio,
			inicio: !service.Inicio,
			dt: dTime
		};
		const requestOptions = {
			method: 'PUT',
			headers: {
				Accept: 'application/json',
				'Content-Type': 'application/json',
			},
			body: JSON.stringify(postData),
		};
		console.log(postData);
		fetch(urlBase, requestOptions)
		.then((response) => response.json())
		.then((jsonRes) => {
			if (jsonRes.status == 200) {
				console.log(jsonRes);
				settingValues()
			}
			else {
				console.log(jsonRes);
				notify.error({
					message: 'Nuestro servicio tiene problemas 🙃. Por favor, intenta de nuevo.',
					duration: 3000,
				});
			}
		}).catch((e) => {
			console.log(e);
		});	
	};
	const settingValues = () => {
		if (service.Inicio == 0) {
			const servUpdate = {
				...service,
				Inicio: !service.Inicio
			};
			setService(servUpdate);
			notify.success({
				message: 'Servicio iniciado ⏱️',
				duration: 3000,
			});
		} else {
			configStore.setBelongingsOK(true);
			configStore.setBelongingsOK(false);//Para obligar actualización en caso de un inicio frío
			notify.success({
				message: 'Servicio finalizado 🎉',
				duration: 5000,
			});
			navigation.goBack();
		}
				
	}
	const handleOpenMapExt = () => {
		//CON EL OBJETO DE SERVICE ENVIAR LA UBICACIÓN DEL CLIENTE COMO PARÁMETRO PARA ABRIR EN MAPS. APLICACIÓN EXTERNA.
		const scheme = Platform.select({ ios: 'maps://0,0?q=', android: 'geo:0,0?q=' });
		const latLng = `${service.Latitud},${service.Longitud}`;
		const label =  encodeURIComponent('Servicio de '+ service.Cliente);
		const url = Platform.select({
		ios: `${scheme}${label}@${latLng}`,
		android: `${scheme}${latLng}(${label})`
		});
		Linking.openURL(url);
	}
	const __handleStart = () => {
		//Comprobar si tiene objetos registrados en el veh
		if(service.Inicio == 0 &&  service.Servicio !== null && configStore.belongingsOK == false){
			navigation.navigate('BelongingServ', {service: service});
		} else{
			PostUpdateServ();
		}
	}
	const GetVehInfo =  () => {
		let modelData = configStore.vehiclesModel.find((element) => element.IdModelo === service.IdModelo);
		let brandData = configStore.vehiclesBrand.find((element) => element.IdMarca === modelData.IdMarca);
		let typeData = configStore.vehiclesType.find((element) => element.TipoVehi === modelData.TipoVehi);
		return typeData.Nombre+": "+brandData.Nombre +"  "+ modelData.Nombre;
	}
	const handleChangeColor = (newColor) => {
		if(newColor == '#fdfefe'){
			return '#cacfd2';
		} else {
			return '#F1F1F1';
		}
	}
	const changeMapHide = () => {
		setMapHide(!isMapHide);
	}

	// COMPONENT JSX
	return (
        <View style={styles.container}>
            <ImageBackground 
                style={styles.backgroundImage} 
                source={image}
                imageStyle={{ opacity: 0.9 }}
            >
                <ScrollView 
                    contentContainerStyle={styles.scrollContent}
                    showsVerticalScrollIndicator={false}
                >
                    {!isDataReady ? (
                        <ActivityIndicator size="large" color={COLORS.primary} />
                    ) : (
                        <Animated.View 
                            entering={FadeInDown.duration(500)}
                            style={styles.mainContent}
                        >
                            <View
								style={[styles.headerGradient, {
									backgroundColor: COLORS.primary
								}]}
							>
								<Text style={styles.headerTitle}>
									Servicio #{service.IdServicio}
								</Text>
							</View>

                            {/* Contenido principal */}
                            <View style={styles.cardContent}>
                                <View style={styles.section}>
									<View style={styles.topInfoContainer}>
										<View style={styles.packageContainer}>
											<Text style={styles.packageName}>
												{service.Paquete}
											</Text>
											<View style={styles.priceTag}>
												<MaterialCommunityIcons 
													name="credit-card-outline" 
													size={20} 
													color={colors.brand.primary} 
												/>
												<Text style={styles.priceText}>
													${service.TotalPago}
												</Text>
											</View>
										</View>
										<View style={styles.dividerVertical} />
										<View style={styles.vehicleQuickInfo}>
											<Icon 
												name="directions-car" 
												size={20} 
												color={service.Color} 
											/>
											<Text style={styles.vehicleQuickText}>
												{GetVehInfo().split(':')[1]}
											</Text>
										</View>
										<View style={styles.dividerVertical} />
										<View style={styles.cardInfo}>
											<MaterialCommunityIcons 
												name="credit-card" 
												size={20} 
												color={COLORS.text.secondary} 
											/>
											<Text style={styles.cardText}>
												{'XXX-' + service.Placa}
											</Text>
										</View>
									</View>
								</View>

                                {/* Sección del vehículo */}
                                {/* <View style={styles.section}>
                                    <Text style={styles.sectionTitle}>Vehículo</Text>
                                    <View style={styles.vehicleInfo}>
                                        <Icon 
                                            name="directions-car" 
                                            size={28} 
                                            color={service.Color} 
                                            style={styles.vehicleIcon}
                                        />
                                        <Text style={styles.vehicleText}>
                                            {GetVehInfo()}
                                        </Text>
                                    </View>
                                    <View style={styles.plateContainer}>
                                        <Text style={styles.plateText}>
                                            {'XXX-' + service.Placa}
                                        </Text>
                                    </View>
                                </View> */}

                                {/* Sección del cliente */}
                                <View style={styles.section}>
                                    <Text style={styles.sectionTitle}>Cliente</Text>
                                    <View style={styles.clientInfo}>
                                        <Icon 
                                            name="person" 
                                            size={24} 
                                            color={COLORS.primary} 
                                        />
                                        <Text style={styles.clientName}>
                                            {service.Cliente}
                                        </Text>
                                    </View>
                                </View>

                                {/* Sección de ubicación */}
                                <View style={styles.section}>
                                    <View style={styles.locationHeader}>
                                        <Text style={styles.sectionTitle}>
                                            Ubicación
                                        </Text>
                                        <TouchableOpacity 
                                            style={styles.mapButton}
                                            onPress={handleOpenMapExt}
                                        >
                                            <Icon 
                                                name="map" 
                                                size={20} 
                                                color={COLORS.primary} 
                                            />
                                            <Text style={styles.mapButtonText}>
                                                Ver en mapa
                                            </Text>
                                        </TouchableOpacity>
                                    </View>
                                    
                                    {!isMapHide && (
                                        <View style={styles.mapContainer}>
                                            <MapModal 
                                                title={'Servicio de ' + service.Cliente}
                                                navigation={navigation}
                                            />
                                        </View>
                                    )}
                                </View>

                                {/* Botón de acción */}
                                <View style={styles.actionButtonContainer}>
									<TouchableOpacity
										style={[
											styles.actionButton,
											styles.backButton
										]}
										onPress={() => navigation.navigate('AdmServicios')}
									>
										<Icon 
											name="arrow-back" 
											size={20} 
											color={COLORS.surface}
											style={{ marginRight: 8 }}
										/>
										<Text style={styles.actionButtonText}>
											Inicio
										</Text>
									</TouchableOpacity>
									<TouchableOpacity
										style={[
											styles.actionButton,
											{ 
												backgroundColor: service.Inicio ? 
													COLORS.button.cancel : 
													COLORS.button.accept 
											}
										]}
										onPress={__handleStart}
									>
										<Text style={styles.actionButtonText}>
											{service.Inicio ? 'Finalizar' : 'Iniciar'}
										</Text>
									</TouchableOpacity>
								</View>
                            </View>
                        </Animated.View>
                    )}
                </ScrollView>
            </ImageBackground>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: COLORS.background,
    },
    backgroundImage: {
        flex: 1,
        width: '100%',
    },
    scrollContent: {
        flexGrow: 1,
        padding: 16,
    },
    mainContent: {
        borderRadius: 5,
        overflow: 'hidden',
        backgroundColor: COLORS.surface,
        elevation: 4,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 8,
    },
    headerGradient: {
        padding: 20,
        alignItems: 'center',
    },
    headerTitle: {
        fontSize: 24,
        fontWeight: 'bold',
        color: COLORS.surface,
        letterSpacing: 0.5,
    },
    cardContent: {
        padding: 20,
    },
    section: {
        marginBottom: 24,
    },
    packageName: {
        fontSize: 28,
        fontWeight: '700',
        color: COLORS.text.primary,
        marginBottom: 8,
    },
    priceTag: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: `${COLORS.primary}10`,
        paddingHorizontal: 16,
        paddingVertical: 8,
        borderRadius: 5,
        alignSelf: 'flex-start',
    },
    priceText: {
        fontSize: 20,
        fontWeight: '600',
        color: COLORS.primary,
        marginLeft: 8,
    },
    sectionTitle: {
        fontSize: 16,
        fontWeight: '600',
        color: COLORS.text.secondary,
        marginBottom: 12,
        textTransform: 'uppercase',
        letterSpacing: 1,
    },
    vehicleInfo: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: COLORS.background,
        padding: 16,
        borderRadius: 12,
        marginBottom: 12,
    },
    vehicleIcon: {
        padding: 8,
        backgroundColor: `${COLORS.primary}10`,
        borderRadius: 8,
        marginRight: 12,
    },
    vehicleText: {
        fontSize: 16,
        color: COLORS.text.primary,
        flex: 1,
        fontWeight: '500',
    },
    plateContainer: {
        alignSelf: 'flex-start',
        borderWidth: 2,
        borderColor: COLORS.text.tertiary,
        borderRadius: 8,
        padding: 8,
        backgroundColor: COLORS.surface,
    },
    plateText: {
        fontSize: 16,
        fontWeight: '600',
        color: COLORS.text.primary,
        letterSpacing: 1,
    },
    clientInfo: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: COLORS.background,
        padding: 16,
        borderRadius: 12,
    },
    clientName: {
        fontSize: 16,
        color: COLORS.text.primary,
        marginLeft: 12,
        fontWeight: '500',
    },
    locationHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 16,
    },
    mapButton: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: `${COLORS.primary}10`,
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 20,
    },
    mapButtonText: {
        color: COLORS.primary,
        marginLeft: 6,
        fontWeight: '500',
    },
    mapContainer: {
        height: 200,
        borderRadius: 12,
        overflow: 'hidden',
        marginBottom: 16,
    },
    actionButtonContainer: {
        marginTop: 24,
    },
    actionButton: {
        paddingVertical: 16,
        borderRadius: 12,
        alignItems: 'center',
        justifyContent: 'center',
        elevation: 2,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
    },
    actionButtonText: {
        color: COLORS.surface,
        fontSize: 18,
        fontWeight: '600',
        letterSpacing: 0.5,
    },
    toggleMapButton: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: COLORS.background,
        padding: 12,
        borderRadius: 12,
        marginBottom: 12,
    },
    toggleMapText: {
        marginLeft: 8,
        fontSize: 14,
        color: COLORS.text.secondary,
        fontWeight: '500',
    },
    divider: {
        height: 1,
        backgroundColor: COLORS.background,
        marginVertical: 16,
    },
    statusBadge: {
        position: 'absolute',
        top: 16,
        right: 16,
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 20,
        backgroundColor: COLORS.success + '20',
    },
    statusText: {
        color: COLORS.success,
        fontWeight: '600',
        fontSize: 12,
        textTransform: 'uppercase',
    },
    errorContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        padding: 20,
    },
    errorText: {
        fontSize: 16,
        color: COLORS.text.secondary,
        textAlign: 'center',
        marginTop: 12,
    },
    loadingContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
	section: {
        marginBottom: 16, // Reducido de 24 a 16
        backgroundColor: COLORS.surface,
        borderRadius: 12,
        padding: 12,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 2,
    },
    packageName: {
        fontSize: 22, // Reducido de 28 a 22
        fontWeight: '700',
        color: COLORS.text.primary,
        marginBottom: 4, // Reducido de 8 a 4
    },
    priceTag: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: `${COLORS.primary}10`,
        paddingHorizontal: 12, // Reducido de 16 a 12
        paddingVertical: 6, // Reducido de 8 a 6
        borderRadius: 8,
        alignSelf: 'flex-start',
    },
    priceText: {
        fontSize: 18, // Reducido de 20 a 18
        fontWeight: '600',
        color: COLORS.primary,
        marginLeft: 6, // Reducido de 8 a 6
    },
    sectionTitle: {
        fontSize: 14, // Reducido de 16 a 14
        fontWeight: '600',
        color: COLORS.text.secondary,
        marginBottom: 8, // Reducido de 12 a 8
        textTransform: 'uppercase',
        letterSpacing: 0.5, // Reducido de 1 a 0.5
    },
    vehicleInfo: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: `${COLORS.primary}05`, // Más sutil
        padding: 12, // Reducido de 16 a 12
        borderRadius: 8,
        marginBottom: 8, // Reducido de 12 a 8
    },
    vehicleIcon: {
        padding: 6, // Reducido de 8 a 6
        backgroundColor: `${COLORS.primary}10`,
        borderRadius: 6,
        marginRight: 8, // Reducido de 12 a 8
    },
    vehicleText: {
        fontSize: 14, // Reducido de 16 a 14
        color: COLORS.text.primary,
        flex: 1,
        fontWeight: '500',
    },
    plateContainer: {
        alignSelf: 'flex-start',
        borderWidth: 1, // Reducido de 2 a 1
        borderColor: COLORS.text.tertiary,
        borderRadius: 6,
        padding: 6, // Reducido de 8 a 6
        backgroundColor: COLORS.surface,
    },
    plateText: {
        fontSize: 14, // Reducido de 16 a 14
        fontWeight: '600',
        color: COLORS.text.primary,
        letterSpacing: 0.5,
    },
    clientInfo: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: `${COLORS.primary}05`,
        padding: 12, // Reducido de 16 a 12
        borderRadius: 8,
    },
    clientName: {
        fontSize: 14, // Reducido de 16 a 14
        color: COLORS.text.primary,
        marginLeft: 8, // Reducido de 12 a 8
        fontWeight: '500',
    },
    cardContent: {
        padding: 16, // Reducido de 20 a 16
        gap: 12, // Añadido gap para espaciado consistente
    },
	topInfoContainer: {
		flexDirection: 'row',
		alignItems: 'center',
		justifyContent: 'space-between',
		backgroundColor: COLORS.surface,
		padding: 12,
		borderRadius: 8,
	},
	packageContainer: {
		flex: 2,
		flexDirection: 'column',
	},
	packageName: {
		fontSize: 16,
		fontWeight: '600',
		color: COLORS.text.primary,
		marginBottom: 2,
	},
	priceTag: {
		flexDirection: 'row',
		alignItems: 'center',
		backgroundColor: `${COLORS.primary}10`,
		paddingHorizontal: 8,
		paddingVertical: 4,
		borderRadius: 6,
		alignSelf: 'flex-start',
	},
	priceText: {
		fontSize: 14,
		fontWeight: '600',
		color: COLORS.primary,
		marginLeft: 4,
	},
	dividerVertical: {
		width: 1,
		height: '80%',
		backgroundColor: COLORS.text.tertiary,
		marginHorizontal: 12,
		opacity: 0.5,
	},
	vehicleQuickInfo: {
		flex: 2,
		flexDirection: 'row',
		alignItems: 'center',
		gap: 8,
	},
	vehicleQuickText: {
		fontSize: 14,
		color: COLORS.text.primary,
		fontWeight: '500',
		flex: 1,
	},
	cardInfo: {
		flex: 1,
		flexDirection: 'row',
		alignItems: 'center',
		gap: 6,
	},
	cardText: {
		fontSize: 14,
		color: COLORS.text.secondary,
		fontWeight: '500',
	},
	actionButtonContainer: {
		marginTop: 24,
		flexDirection: 'row',
		gap: 12,
	},
	actionButton: {
		flex: 1,
		paddingVertical: 16,
		borderRadius: 12,
		alignItems: 'center',
		justifyContent: 'center',
		elevation: 2,
		flexDirection: 'row',
		shadowColor: '#000',
		shadowOffset: { width: 0, height: 2 },
		shadowOpacity: 0.1,
		shadowRadius: 4,
	},
	backButton: {
		backgroundColor: COLORS.text.secondary,
	},
	actionButtonText: {
		color: COLORS.surface,
		fontSize: 16,
		fontWeight: '600',
		letterSpacing: 0.5,
	},
});

export default inject('rootStore')(observer(ServiceNowScreen));
