// MAIN IMPORTS
import React, { useEffect, useState, useRef, useCallback } from 'react';
import { 
    View,
    ImageBackground, 
    StyleSheet, 
    FlatList, 
    ActivityIndicator, 
    Platform, 
    BackHandler, 
    Alert,
    Animated,
    TouchableOpacity,
    TouchableWithoutFeedback,
    Text
} from 'react-native';
import { inject, observer } from 'mobx-react';
import { useNotify } from 'rn-notify';
import Icon from 'react-native-vector-icons/MaterialIcons';
import * as Location from 'expo-location';
import * as Device from 'expo-device';
import * as Notifications from 'expo-notifications';
import Constants from 'expo-constants';
import * as TaskManager from 'expo-task-manager';

import { getCurrentPosition } from '../infrastructure/utils/tools.js';
import { MaterialCommunityIcons } from '@expo/vector-icons';

const image = require('../../assets/background.png');
const LOCATION_TASK = 'background-location';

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

Notifications.setNotificationHandler({
    handleNotification: async () => ({
        shouldShowAlert: true,
        shouldPlaySound: true,
        shouldSetBadge: false,
    }),
});

const Paginator = ({ totalItems, itemsPerPage, currentPage, onPageChange }) => {
    const totalPages = Math.ceil(totalItems / itemsPerPage);
    
    return (
        <View style={styles.paginatorContainer}>
            <TouchableOpacity 
                style={[styles.pageButton, currentPage === 1 && styles.pageButtonDisabled]}
                onPress={() => onPageChange(currentPage - 1)}
                disabled={currentPage === 1}
            >
                <Icon name="chevron-left" size={24} color={currentPage === 1 ? '#ccc' : COLORS.primary} />
            </TouchableOpacity>
            
            <View style={styles.pageIndicator}>
                <Text style={styles.pageText}>{`${currentPage} / ${totalPages}`}</Text>
            </View>

            <TouchableOpacity 
                style={[styles.pageButton, currentPage === totalPages && styles.pageButtonDisabled]}
                onPress={() => onPageChange(currentPage + 1)}
                disabled={currentPage === totalPages}
            >
                <Icon name="chevron-right" size={24} color={currentPage === totalPages ? '#ccc' : COLORS.primary} />
            </TouchableOpacity>
        </View>
    );
};

const Item = React.memo(({ 
    serv, 
    index, 
    shouldAnimate, 
    isSelected,
    setSelectedCard,
    selectedCard,
    getVehicleInfo,
    __handleCancelServ,
    __handleDetailsServ,
    navigation // Añade esta prop
}) => {
    const [hasAnimated, setHasAnimated] = useState(false);
    const initialSlideAnim = useRef(new Animated.Value(shouldAnimate && !hasAnimated ? 400 : 0)).current;
    const scaleAnim = useRef(new Animated.Value(1)).current;
    const elevationAnim = useRef(new Animated.Value(1)).current;

    const getStatusText = (activo, cancelado) => {
        if(activo == true){
            return 'Ahora';
        } 
        if(cancelado == false){
            return 'Pasado';
        }else {
            return 'Cancelado';
        }
    };

    useEffect(() => {
        if (shouldAnimate && !hasAnimated) {
            const delay = index * 150;
            
            Animated.sequence([
                Animated.delay(delay),
                Animated.spring(initialSlideAnim, {
                    toValue: 0,
                    tension: 50,
                    friction: 7,
                    useNativeDriver: true
                })
            ]).start(() => {
                setHasAnimated(true);
            });
        }
    }, [shouldAnimate]);

    useEffect(() => {
        if (hasAnimated) {
            Animated.parallel([
                Animated.spring(scaleAnim, {
                    toValue: isSelected ? 1.02 : 1,
                    tension: 20,
                    friction: 20,
                    useNativeDriver: true
                }),
                Animated.spring(elevationAnim, {
                    toValue: isSelected ? 1.1 : 1,
                    tension: 20,
                    friction: 20,
                    useNativeDriver: true
                })
            ]).start();
        }
    }, [isSelected, hasAnimated]);
    
    const handlePress = useCallback(() => {
        setSelectedCard(serv.IdServicio === selectedCard ? null : serv.IdServicio);
    }, [serv.IdServicio, selectedCard]);

    const getBadgeStyle = () => {
        if (serv.EsActivo) {
            return styles.activeBadge;
        } else if (serv.Cancelado) {
            return styles.canceledBadge;
        } else {
            return styles.pastBadge;
        }
    };

    const getBadgeTextStyle = () => {
        if (serv.EsActivo) {
            return styles.activeStatusText;
        } else if (serv.Cancelado) {
            return styles.canceledStatusText;
        } else {
            return styles.pastStatusText;
        }
    };

    return (
        <Animated.View
            style={[
                styles.cardContainer,
                selectedCard === serv.IdServicio && styles.selectedCard,
                {
                    transform: [
                        { translateX: initialSlideAnim },
                        { scale: scaleAnim },
                        { translateY: Animated.multiply(elevationAnim, new Animated.Value(-5)) }
                    ],
                    backgroundColor: selectedCard === serv.IdServicio ? '#fff9e6' : '#fff',
                    opacity: selectedCard ? (isSelected ? 1 : 0.6) : 1,
                }
            ]}
        >
            <TouchableOpacity
                activeOpacity={0.95}
                onPress={handlePress}
            >
                <View style={[styles.cardHeader, serv.EsActivo ? styles.activeHeader : styles.inactiveHeader]}>
                    <Text style={styles.packageName}>{serv.Paquete}</Text>
                    <View style={[styles.statusBadge, getBadgeStyle()]}>
                        <Text style={[styles.statusText, getBadgeTextStyle()]}>
                            {getStatusText(serv.EsActivo, serv.Cancelado)}
                        </Text>
                    </View>
                </View>

                <View style={styles.cardBody}>
                    <View style={styles.priceContainer}>
                        <Text style={styles.priceLabel}>Precio</Text>
                        <View style={styles.priceWrapper}>
                            <MaterialCommunityIcons 
                                name="credit-card-outline" 
                                size={22} 
                                color={COLORS.primary}
                                style={styles.priceIcon} 
                            />
                            <Text style={styles.priceValue}>${serv.TotalPago}</Text>
                        </View>
                    </View>

                    <View style={styles.divider} />
                    <View style={styles.infoRow}>
                        <Icon 
                            name="directions-car" 
                            size={20} 
                            color="#f5b900" 
                            style={styles.infoIcon} 
                        />
                        <Text style={styles.vehicleInfo}>
                            {getVehicleInfo(serv.IdModelo)}
                        </Text>
                    </View>

                    {serv.EsActivo ? (
                        <View style={styles.activeInfo}>
                            <View style={styles.carInfo}>
                                {/* <View style={[styles.carIconContainer, { backgroundColor: serv.Color + '20' }]}>
                                    <Icon name="local-taxi" size={24} color={serv.Color} />
                                </View> */}
                                <View style={styles.plateContainer}>
                                    <Icon name="pin" size={20} color="#f5b900" style={styles.infoIcon} />
                                    <Text style={styles.normalText}>Pagado con: </Text>
                                    <Text style={styles.plateText}>{'XXX-' + serv.Placa}</Text>
                                </View>
                            </View>
                            <View style={styles.infoRow}>
                                <Icon name="person" size={20} color="#f5b900" style={styles.infoIcon} />
                                <Text style={styles.clientName}>{serv.Cliente}</Text>
                            </View>
                        </View>
                    ) : (
                        <View style={styles.infoRow}>
                            <Icon name="tag" size={20} color="#f5b900" style={styles.infoIcon} />
                            <Text style={styles.serviceId}>{'Servicio #' + serv.IdServicio}</Text>
                        </View>
                    )}

                    <View style={styles.infoRow}>
                        <Icon 
                            name="access-time" 
                            size={20} 
                            color="#f5b900" 
                            style={styles.infoIcon} 
                        />
                        <Text style={styles.dateText}>
                            {serv.DTAceptado ? serv.DTAceptado : 'Aún no aceptado'}
                        </Text>
                    </View>

                    {serv.EsActivo ? (
                        <View style={styles.buttonContainer}>
                            {serv.DTAceptado ? (
                                <>
                                    <TouchableOpacity
                                        style={styles.actionButton}
                                        onPress={() => __handleCancelServ(serv)}
                                        activeOpacity={0.6}
                                    >
                                        <MaterialCommunityIcons 
                                            name="close-circle-outline" 
                                            size={22} 
                                            color={COLORS.button.cancel}
                                        />
                                        <Text style={[styles.actionButtonText, { color: COLORS.button.cancel }]}>
                                            Cancelar
                                        </Text>
                                    </TouchableOpacity>
                                    <TouchableOpacity
                                        style={styles.actionButton}
                                        onPress={() => __handleDetailsServ()}
                                        activeOpacity={0.6}
                                    >
                                        <MaterialCommunityIcons 
                                            name="clipboard-text-outline" 
                                            size={22} 
                                            color={COLORS.button.details}
                                        />
                                        <Text style={[styles.actionButtonText, { color: COLORS.button.details }]}>
                                            Detalles
                                        </Text>
                                    </TouchableOpacity>
                                </>
                        ) : null}
                        </View>
                    ) : null}
                </View>
            </TouchableOpacity>
        </Animated.View>
    );
}, (prevProps, nextProps) => {
    return prevProps.serv.IdServicio === nextProps.serv.IdServicio &&
        prevProps.shouldAnimate === nextProps.shouldAnimate &&
        prevProps.isSelected === nextProps.isSelected;
});


const CardsServScreen = ({ navigation, rootStore }) => {
    const { configStore, authStore } = rootStore;
    const [ arrayTable, setArrayTable] = useState([]);
    const [ vehiclesT, setVehiclesT] = useState([]);
    const [ vehiclesM, setVehiclesM] = useState([]);
    const [ vehiclesB, setVehiclesB] = useState([]);
    const [ isDataReady, setDataReady] = useState(false);
    const [ isRefreshing, setRefreshing] = useState(false);
    const [selectedCard, setSelectedCard] = useState(null);
    const [shouldAnimate, setShouldAnimate] = useState(true);
    const [currentPage, setCurrentPage] = useState(1);
    const [itemsPerPage] = useState(3);
    
    const [notification, setNotification] = useState(Notifications.Notification);
    const notificationListener = useRef(Notifications.Subscription);
    const responseListener = useRef(Notifications.Subscription);
    const notify = useNotify();

    // Animaciones
    const fadeAnim = useRef(new Animated.Value(0)).current;
    const cardScale = useRef(new Animated.Value(1)).current;
    const fadeBackground = useRef(new Animated.Value(1)).current;

    useEffect(() => {
        Animated.timing(fadeAnim, {
            toValue: 1,
            duration: 300,
            useNativeDriver: true
        }).start();
    }, []);

    useEffect(() => {
        const backHandler = BackHandler.addEventListener("hardwareBackPress", () => {
            if (configStore.currentScreen === 'CardServ Screen') {
                Alert.alert('', 'Espera, ¿Realmente deseas salir?', [
                    {
                        text: 'Cancelar',
                        onPress: () => null,
                        style: 'cancel',
                    },
                    {
                        text: 'Salir',
                        onPress: () => __handleLogout(),
                    },
                ]);
                return true;
            }
        });

        const focusListener = navigation.addListener('focus', () => {
            mainFetchServices();
            configStore.setCurrentScreen('CardServ Screen');
        });

        return () => {
            backHandler.remove();
            focusListener();
        };
    }, []);

    useEffect(() => {
        fetchCatalogs();
    }, [configStore.belongingsOK]);

    useEffect(() => {
        requestBackLocPermissions();
        return () => {
            Location.stopLocationUpdatesAsync(LOCATION_TASK);
        }
    }, []);

    useEffect(() => {
        registerForPushNotificationsAsync()
            .then((token) => {
                if(token !== null){
                    UpdateToken(token);
                }   
            })
            .catch((error) => console.log(error));

        notificationListener.current =
            Notifications.addNotificationReceivedListener((notification) => {
                setNotification(notification);
            });

        responseListener.current =
            Notifications.addNotificationResponseReceivedListener((response) => {
                console.log(response);
            });

        return () => {
            notificationListener.current &&
                Notifications.removeNotificationSubscription(notificationListener.current);
            responseListener.current &&
                Notifications.removeNotificationSubscription(responseListener.current);
        };
    }, []);
  
    const handlePageChange = (pageNumber) => {
        setCurrentPage(pageNumber);
    };

    const requestBackLocPermissions = async () => {
        if(configStore.isAvailable == 1){
            console.log("TRACKING");
            let permission = await Location.requestForegroundPermissionsAsync();
            if (permission.status !== 'granted') {
                notify.error({
                    message: 'Permiso a ubicación negado. Tu ubicación es necesaria para recibir servicios.',
                    duration: 3000
                });
                return false;
            }
            try {
                await Location.getCurrentPositionAsync({accuracy: Location.Accuracy.Lowest});
            } catch (error) {
                notify.error({
                    message: 'Tu ubicación es necesaria para recibir servicios',
                    duration: 3000
                });
            }
            const { status: backgroundStatus, canAskAgain } = await Location.requestBackgroundPermissionsAsync();
            if (backgroundStatus === 'granted') {
                var isDefined = await TaskManager.isTaskRegisteredAsync(LOCATION_TASK); 
                if (!isDefined) {
                    await Location.startLocationUpdatesAsync(LOCATION_TASK, {
                        accuracy: Location.Accuracy.Balanced,
                        deferredUpdatesDistance: 150,
                        deferredUpdatesInterval: 30000,
                        foregroundService: {
                            killServiceOnDestroy: true,
                            notificationBody: 'La app está usando tu ubicación para recibir servicios',
                            notificationTitle: 'Localización'
                        }
                    });
                } else  {
                    if (!canAskAgain) {
                        notify.error({
                            message: 'Tu ubicación es necesaria para recibir servicios.',
                            duration: 3000
                        });
                    } else {
                        await Location.requestBackgroundPermissionsAsync();
                    }
                }
            }
        } else {
            console.log("TRACKING OFF");
            TaskManager.isTaskRegisteredAsync(LOCATION_TASK).then((isDefined) => {
                if (isDefined) {
                    Location.stopLocationUpdatesAsync(LOCATION_TASK);
                    TaskManager.unregisterAllTasksAsync();
                } 
            }); 
        }
    };

    TaskManager.defineTask(LOCATION_TASK, ({ data, error }) => {
        if (error) {
            console.log(error.message);
            notify.info({
                message: error,
                duration: 5000,
            });
            return;
        }
        if (data) {
            const { locations } = data;
            console.log('BACKGROUND change ',locations);
            __sendLocationUpdate(locations[0].coords);
        }
    });

    const __sendLocationUpdate = (coords) => {
        var urlBase = configStore.configObject.endpoint + 'proveedor/UpdateLocation';
        var date = new Date();
        const dTime = new Date(date.getTime() - (date.getTimezoneOffset() * 60000)).toISOString();
        const postData = {
            user: authStore.user.user.email,
            dt: dTime,
            lat: coords.latitude,
            lon: coords.longitude
        };
        const requestOptions = {
            method: 'POST',
            headers: {
                Accept: 'application/json',
                'Content-Type': 'application/json',
                'Authorization': authStore.accessToken
            },
            body: JSON.stringify(postData),
        };
        fetch(urlBase, requestOptions)
        .then((response) => response.json())
        .then((jsonRes) => {
            if (jsonRes.status != 200) {
                notify.info({
                    message: 'Por tu seguridad es necesario volver a iniciar sesión.',
                    duration: 10000,
                });
                __handleLogout();
            }
        })
        .catch((error) => {
            console.log(error);
        });
    };

    const __handleLogout = () => {
        TaskManager.isTaskRegisteredAsync(LOCATION_TASK).then(async (isDefined) => {
            if (isDefined) {
                await Location.stopLocationUpdatesAsync(LOCATION_TASK);
                await TaskManager.unregisterAllTasksAsync();
                authStore.logout();
                navigation.navigate('Login');
            } else {
                authStore.logout();
                navigation.navigate('Login');
            }
        }); 
    };

    async function registerForPushNotificationsAsync() {
        if (Platform.OS === 'android') {
            Notifications.setNotificationChannelAsync('default', {
                name: 'default',
                importance: Notifications.AndroidImportance.MAX,
                vibrationPattern: [0, 250, 200, 250, 200, 250],
                lightColor: '#E15554',
            });
        }

        if (Device.isDevice) {
            const { status: existingStatus } = await Notifications.getPermissionsAsync();
            let finalStatus = existingStatus;
            if (existingStatus !== 'granted') {
                const { status } = await Notifications.requestPermissionsAsync();
                finalStatus = status;
            }
            if (finalStatus !== 'granted') {
                notify.error({
                    message: 'Notificaciones desactivadas 😖',
                    duration: 3000,
                });
                return;
            }
            const projectId = Constants?.expoConfig?.extra?.eas?.projectId ?? Constants?.easConfig?.projectId;
            if (!projectId) {
                notify.error({
                    message: 'Project ID not found',
                    duration: 3000,
                });
            }
            try {
                const pushTokenString = (await Notifications.getExpoPushTokenAsync({
                    projectId,
                })).data;
                return pushTokenString;
            } catch (e) {
                notify.error({
                    message: `${e}`,
                    duration: 3000,
                });
            }
        } else {
            notify.error({
                message: 'Must use physical device for push notifications',
                duration: 3000,
            });
        }
    }

    const UpdateToken = (token) => {
        var urlBase = configStore.configObject.endpoint + 'proveedor/UpdatePushUser';
        const postData = {
            user: authStore.user.user.email,
            id: token
        };
        const requestOptions = {
            method: 'POST',
            headers: {
                Accept: 'application/json',
                'Content-Type': 'application/json',
                'Authorization': authStore.accessToken
            },
            body: JSON.stringify(postData),
        };
        fetch(urlBase, requestOptions)
        .then((response) => response.json())
        .then((jsonRes) => {
            if (jsonRes.status != 200) {
                notify.error({
                    message: 'Nuestro servicio UPU tiene problemas 🙃. Por favor, intenta más tarde.',
                    duration: 3000,
                });
            }
        })
        .catch((error) => {
            console.log(error);
        });
    };

    const fetchCatalogs = () => {
        if(vehiclesT.length == 0){
            fetch(configStore.configObject.endpoint + `cliente/GetVehiclesCAT` )
            .then((response) =>  response.json())
            .then((jsonRes) => {
                if (jsonRes.status != 200) {
                    notify.error({
                        message: 'Nuestro servicio GVC tiene problemas 🙃. Por favor, intenta más tarde.',
                        duration: 3000,
                    });
                } else {
                    setVehiclesT(jsonRes.data[0].Tipos);
                    setVehiclesB(jsonRes.data[0].Marcas);
                    setVehiclesM(jsonRes.data[0].Modelos);
                    configStore.setVehiclesType(jsonRes.data[0].Tipos);
                    configStore.setVehiclesBrand(jsonRes.data[0].Marcas);
                    configStore.setVehiclesModel(jsonRes.data[0].Modelos);
                    mainFetchServices();
                }
            })
            .catch((error) => {
                console.log(error);
            });
        } else {
            mainFetchServices();
        }
    };

    const onRefresh = () => {
        setRefreshing(true);
        setShouldAnimate(false);
        fetchServices();
    }

    const mainFetchServices = () => {
        setDataReady(false);
        fetchServices();
    }

    const fetchServices = () => {
        if(!authStore.accessToken) return null;
        
        var urlBase = configStore.configObject.endpoint + 'proveedor/GetServices';
        const postData = {
            proveedor: authStore.user.user.email
        };
        const requestOptions = {
            method: 'POST',
            headers: {
                Accept: 'application/json',
                'Content-Type': 'application/json',
                'Authorization': authStore.accessToken
            },
            body: JSON.stringify(postData),
        };

        fetch(urlBase, requestOptions)
        .then((response) => response.json())
        .then((jsonRes) => {
            console.warn('enrique', jsonRes)
            if (jsonRes.status != 200) {
                notify.error({
                    message: 'Nuestro servicio GS tiene problemas 🙃. Por favor, intenta más tarde.',
                    duration: 3000,
                });
            } else {
                setDataTable(jsonRes.data);
            }
        })
        .catch((error) => {
            console.log(error);
        });
    };

    const setDataTable = (dataTable) => {
        if(dataTable){
            if(dataTable.length > 0){
                setArrayTable(dataTable);
                setShouldAnimate(true);
                setTimeout(() => {
                    setShouldAnimate(false);
                }, 3 * 150 + 500);
                setDataReady(true);
                setRefreshing(false);
                const haveNow = dataTable.some((element) => element.EsActivo == 1 && element.DTAceptado !== null);
                configStore.setHaveNow(haveNow);
                configStore.setServices(dataTable);

                setTimeout(() => {
                    setShouldAnimate(false);
                }, dataTable.length * 150 + 500);
            } else {
                notify.info({
                    message: 'No hay servicios activos o pasados. Recuerda habilitar tu estado a Activo.',
                    duration: 4500,
                });
                setDataReady(true);
                setRefreshing(false);
            }
        }
    };

    const PostUpdateServ = (postData) => {
        var urlBase = configStore.configObject.endpoint + 'proveedor/AddService';
        const requestOptions = {
            method: 'POST',
            headers: {
                Accept: 'application/json',
                'Content-Type': 'application/json',
                'Authorization': authStore.accessToken
            },
            body: JSON.stringify(postData),
        };
        fetch(urlBase, requestOptions)
        .then((response) => response.json())
        .then((jsonRes) => {
            if (jsonRes.status == 200) {
                if(postData.aceptacion == 1){
                    notify.success({
                        message: 'Servicio registrado ✅ Por iniciar',
                        duration: 4000,
                    });
                } else {
                    notify.info({
                        message: 'Servicio rechazado',
                        duration: 4000,
                    });
                }
                configStore.setBelongingsOK(true);
                configStore.setBelongingsOK(false);
            }
            else {
                notify.error({
                    message: 'Nuestro servicio tiene problemas 🙃. Por favor, intenta más tarde.',
                    duration: 3000,
                });
            }
        }).catch((e) => {
            console.log(e);
        }); 
    };

    const __handleDetailsServ = () => {
        navigation.navigate('ServiceNow');
    }

    const __handleCancelServ = (service) => {
        if (!service) return;
        
        navigation.navigate('CancelServ', {
            service: service
        });
    };

    const __handleRejectServ = (service) => {
        const postData = {
            idServicio: service.IdServicio,
            outProv: "",
            aceptacion: 0,
            idModelo: service.IdModelo,
            vehLat: service.Latitud,
            vehLon: service.Longitud
        };
        PostUpdateServ(postData);
    }

    const __handleAcceptServ = (service) => {
        requestPosition(service);
    }

    const requestPosition = async (service) => {
        let permission = await Location.requestForegroundPermissionsAsync();
        if (permission.status !== 'granted') {
            notify.error({
                message: 'Permiso a ubicación negado. Tu ubicación es necesaria.',
                duration: 3000
            });
        } else {
            getPositionAndSendUpdate(service);
        } 
    };

    const getPositionAndSendUpdate = (service) => {
        getCurrentPosition().then((location) => {
            if (location) {
                var date = new Date();
                const dTime = new Date(date.getTime() - (date.getTimezoneOffset() * 60000)).toISOString();
                const postData = {
                    idServicio: service.IdServicio,
                    provLat: location.coords.latitude,
                    provLon: location.coords.longitude,
                    aceptacion: 1,
                    dtAcep: dTime
                };
                PostUpdateServ(postData);
            }
        }).catch((e) => {
            console.log(e.message);
            notify.error({
                message: 'Sin ubicación válida.',
                duration: 3000
            });
        });
    }

    const getVehicleInfo = (idModelo) => {
        try {
            const modelo = vehiclesM.find(m => m.IdModelo === idModelo);
            if (!modelo) return 'Información no disponible';

            const marca = vehiclesB.find(b => b.IdMarca === modelo.IdMarca);
            if (!marca) return 'Información no disponible';

            const tipo = vehiclesT.find(t => t.TipoVehi === modelo.TipoVehi);
            if (!tipo) return 'Información no disponible';

            return `${tipo.Nombre}: ${marca.Nombre} ${modelo.Nombre}`;
        } catch (error) {
            return 'Información no disponible';
        }
    };

    const renderItem = useCallback(({ item, index }) => (
        <Item 
            serv={item} 
            index={index} 
            shouldAnimate={shouldAnimate} 
            isSelected={selectedCard === item.IdServicio}
            setSelectedCard={setSelectedCard}
            selectedCard={selectedCard}
            getVehicleInfo={getVehicleInfo}
            __handleCancelServ={__handleCancelServ}
            __handleDetailsServ={__handleDetailsServ}
            navigation={navigation}
            key={item.IdServicio}
        />
    ), [selectedCard, shouldAnimate, setSelectedCard, getVehicleInfo, navigation]);

    return (
        <ImageBackground style={styles.backgroundImage} source={image}>
            <TouchableWithoutFeedback onPress={() => setSelectedCard(null)}>
                <View style={styles.container}>
                    {!isDataReady ? (
                        <ActivityIndicator 
                            style={styles.loader} 
                            size="large" 
                            color="#f5b900"
                        />
                    ) : (
                        <View style={styles.contentContainer}>
                            <FlatList
                                style={styles.list}
                                data={arrayTable.slice(
                                    (currentPage - 1) * itemsPerPage,
                                    currentPage * itemsPerPage
                                )}
                                renderItem={renderItem}
                                keyExtractor={item => item.IdServicio.toString()}
                                onRefresh={onRefresh}
                                refreshing={isRefreshing}
                                showsVerticalScrollIndicator={false}
                                contentContainerStyle={styles.listContent}
                                removeClippedSubviews={true}
                                maxToRenderPerBatch={3}
                                windowSize={3}
                                initialNumToRender={3}
                                updateCellsBatchingPeriod={50}
                            />
                            <Paginator 
                                totalItems={arrayTable.length}
                                itemsPerPage={itemsPerPage}
                                currentPage={currentPage}
                                onPageChange={handlePageChange}
                            />
                        </View>
                    )}
                </View>
            </TouchableWithoutFeedback>
        </ImageBackground>
    );
}

const EnhancedCardsServScreen = React.memo(CardsServScreen);

const styles = StyleSheet.create({
    backgroundImage: {
        flex: 1,
        width: '100%',
    },
    container: {
        flex: 1,
        paddingTop: 10,
    },
    contentContainer: {
        flex: 1,
        justifyContent: 'space-between',
    },
    loader: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center'
    },
    list: {
        flex: 1
    },
    listContent: {
        paddingHorizontal: 16,
        paddingBottom: 20
    },
    cardContainer: {
        marginVertical: 6,
        marginHorizontal: 2,
        borderRadius: 8,
        backgroundColor: COLORS.surface,
        elevation: 2,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        overflow: 'hidden',
    },

    selectedCard: {
        borderColor: COLORS.primary,
        borderWidth: 1,
        backgroundColor: `${COLORS.primary}05`,
    },

    cardHeader: {
        padding: 12,
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        borderBottomWidth: 1,
        borderBottomColor: 'rgba(0,0,0,0.05)',
    },
    activeHeader: {
        borderLeftWidth: 4,
        borderLeftColor: COLORS.primary,
        backgroundColor: '#424242', // Gris oscuro para cards activas
        paddingLeft: 12,
    },

    inactiveHeader: {
        borderLeftWidth: 4,
        borderLeftColor: COLORS.text.tertiary,
        backgroundColor: '#757575', // Gris medio para cards inactivas
        paddingLeft: 12,
    },

    packageName: {
        fontSize: 16,
        fontWeight: '600',
        color: '#FFFFFF', // Texto en blanco
        letterSpacing: -0.3,
        textShadowColor: 'rgba(0,0,0,0.2)',
        textShadowOffset: { width: 0, height: 1 },
        textShadowRadius: 2,
    },

    statusBadge: {
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 4,
        marginLeft: 8,
        backgroundColor: 'rgba(255,255,255,0.15)', // Badge semi-transparente
    },
    pastBadge: {
        backgroundColor: COLORS.warning,
    },
    canceledBadge: {
        backgroundColor: '#FFE5E5',
    },
    statusText: {
        fontSize: 11,
        fontWeight: '600',
        letterSpacing: 0.5,
        textTransform: 'uppercase',
        color: '#FFFFFF', // Texto en blanco
    },

    activeStatusText: {
        color: COLORS.primary
    },
    pastStatusText: {
        color: COLORS.text
    },
    canceledStatusText: {
        color: COLORS.error
    },
    cardBody: {
        padding: 12,
        backgroundColor: COLORS.surface,
    },
    priceContainer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 12,
    },
    priceLabel: {
        fontSize: 13,
        color: COLORS.text.secondary,
        fontWeight: '500',
    },

    priceValue: {
        fontSize: 18,
        color: COLORS.primary,
        fontWeight: '700',
        letterSpacing: -0.5,
    },

    infoRow: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 8,
    },
    divider: {
        height: 1,
        backgroundColor: '#E0E0E0',
        marginVertical: 12,
    },
    infoIcon: {
        width: 28,
        height: 28,
        borderRadius: 6,
        backgroundColor: `${COLORS.primary}10`,
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 8,
    },
    vehicleInfo: {
        fontSize: 13,
        color: COLORS.text.primary,
        flex: 1,
        fontWeight: '500',
    },
    activeInfo: {
        marginVertical: 8
    },
    carInfo: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 8,
        gap: 8,
    },
    carIconContainer: {
        padding: 8,
        borderRadius: 12,
        marginRight: 12,
        elevation: 2,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.2,
        shadowRadius: 2,
    },
    plateContainer: {
        backgroundColor: `${COLORS.primary}08`,
        // paddingHorizontal: 8,
        // paddingVertical: 4,
        borderRadius: 4,
        flexDirection: 'row',
        alignItems: 'center',
    },

    plateText: {
        fontSize: 13,
        color: COLORS.primary,
        fontWeight: '600',
        letterSpacing: 0.5,
    },
    clientName: {
        fontSize: 14,
        color: COLORS.text,
        flex: 1,
    },
    serviceId: {
        fontSize: 14,
        color: COLORS.textLight,
        flex: 1,
    },
    dateText: {
        fontSize: 14,
        color: COLORS.textLight,
        flex: 1,
    },
    buttonContainer: {
        flexDirection: 'row',
        justifyContent: 'flex-end',
        gap: 20,
        marginTop: 12,
        paddingTop: 12,
        borderTopWidth: 1,
        borderTopColor: '#eee',
    },

    button: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: 10,
        borderRadius: 6,
        elevation: 1,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.1,
        shadowRadius: 2,
    },
    buttonText: {
        color: COLORS.surface,
        fontSize: 13,
        fontWeight: '600',
        marginLeft: 6,
        letterSpacing: 0.2,
    },
    cancelButton: {
        backgroundColor: COLORS.error
    },
    detailsButton: {
        backgroundColor: COLORS.secondary
    },
    rejectButton: {
        backgroundColor: COLORS.error
    },
    acceptButton: {
        backgroundColor: COLORS.success
    },
    // Nuevos estilos para el paginador
    paginatorContainer: {
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        paddingVertical: 10,
        backgroundColor: 'rgba(255, 255, 255, 0.9)',
        borderTopWidth: 1,
        borderTopColor: '#E0E0E0',
        marginTop: 'auto',
        paddingBottom: Platform.OS === 'ios' ? 20 : 10,
    },
    pageButton: {
        padding: 10,
        borderRadius: 20,
        backgroundColor: 'rgba(255, 159, 28, 0.1)',
        width: 44,
        height: 44,
        justifyContent: 'center',
        alignItems: 'center',
        marginHorizontal: 8,
    },
    pageButtonDisabled: {
        backgroundColor: 'rgba(200, 200, 200, 0.1)',
        opacity: 0.5,
    },
    pageIndicator: {
        paddingHorizontal: 20,
        backgroundColor: 'rgba(255, 159, 28, 0.1)',
        borderRadius: 15,
        paddingVertical: 8,
        minWidth: 80,
        alignItems: 'center',
    },
    pageText: {
        fontSize: 16,
        fontWeight: '600',
        color: COLORS.primary,
    },
    activeHeaderGradient: {
        backgroundColor: '#424242',
    },

    pastHeaderGradient: {
        backgroundColor: '#757575',
    },

    canceledHeaderGradient: {
        backgroundColor: '#616161',
    },
    button: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: 12,
        borderRadius: 8,
        elevation: 3,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.2,
        shadowRadius: 4,
        marginHorizontal: 4,
    },
    buttonContent: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
    },
    buttonGlow: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: 'rgba(255,255,255,0.1)',
        transform: [{ scale: 0 }],
    },
    buttonIcon: {
        marginRight: 8,
    },
    buttonText: {
        color: '#FFFFFF',
        fontSize: 14,
        fontWeight: '600',
        marginLeft: 8,
        letterSpacing: 0.5,
    },
    cancelButton: {
        backgroundColor: COLORS.button.cancel,
    },
    detailsButton: {
        backgroundColor: COLORS.button.details,
    },
    priceWrapper: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: `${COLORS.primary}08`,
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 8,
    },
    priceIcon: {
        marginRight: 8,
    },
    priceValue: {
        fontSize: 18,
        color: COLORS.primary,
        fontWeight: '700',
        letterSpacing: 0.5,
    },
    actionButton: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
    },
    actionButtonText: {
        fontSize: 14,
        fontWeight: '600',
        letterSpacing: 0.3,
    },
});

export default inject('rootStore')(observer(CardsServScreen));

