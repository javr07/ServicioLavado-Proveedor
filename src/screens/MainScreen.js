// MAIN IMPORTS
import React, { useEffect, useState } from 'react';
import { View, Platform, TouchableOpacity } from 'react-native';
import { HeaderBackButton } from '@react-navigation/stack';
import { createDrawerNavigator, DrawerItem, DrawerContentScrollView, DrawerItemList } from '@react-navigation/drawer';
import { DrawerActions } from '@react-navigation/native';
import { inject, observer } from 'mobx-react';
import Constants from 'expo-constants';
import Icon from 'react-native-vector-icons/MaterialIcons';
import FontAwesomeIcon from 'react-native-vector-icons/FontAwesome5';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors } from '../infrastructure/theme/colors';
import { Switch, Text } from 'react-native-paper';
import { useNotify } from 'rn-notify';
import * as Location from 'expo-location';
import * as TaskManager from 'expo-task-manager';

// COMPONENTS IMPORTS
import CardsServScreen from './CardsServScreen';
import ServiceNowScreen from './ServiceNowScreen';

const isAndroid = Platform.OS === 'android';
const LOCATION_TASK = 'background-location';
const palette = {
  primary: {
    main: '#FFB800',
    light: '#FFD54F',
    dark: '#F9A825',
    contrast: '#1A1A1A'
  },
  neutral: {
    50: '#FAFAFA',
    100: '#F5F5F5',
    200: '#EEEEEE',
    300: '#E0E0E0',
    800: '#424242',
    900: '#212121'
  },
  background: {
    default: '#FFFFFF',
    paper: '#F8F9FA'
  }
};

// Estilos personalizados
const drawerStyles = {
  drawer: {
    backgroundColor: palette.background.default,
    width: '85%',
  },
  header: {
    backgroundColor: palette.background.default,
    height: 64,
    borderBottomWidth: 1,
    borderBottomColor: palette.neutral[200],
  },
  userContainer: {
    padding: 24,
    backgroundColor: palette.background.paper,
    marginBottom: 16,
  },
  userName: {
    fontSize: 18,
    fontWeight: '600',
    color: palette.neutral[900],
    marginBottom: 4,
  },
  userRole: {
    fontSize: 14,
    color: palette.neutral[800],
    opacity: 0.8,
  },
  statusContainer: {
    flexDirection: 'row',
    margin: 16,
    padding: 16,
    backgroundColor: `${palette.primary.main}10`,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  statusText: {
    color: palette.primary.dark,
    fontWeight: '600',
    fontSize: 16,
  },
  drawerItem: {
    borderRadius: 8,
    marginHorizontal: 8,
    marginVertical: 2,
  },
  menuButton: {
    padding: 8,
    marginRight: 12,
    backgroundColor: `${palette.primary.main}10`,
    borderRadius: 8,
  },
  headerTitle: {
    color: palette.neutral[900],
    fontSize: 18,
    fontWeight: '600',
    letterSpacing: -0.5,
  },
  userIcon: {
    backgroundColor: palette.primary.main,
    padding: 12,
    borderRadius: 12,
    marginRight: 16,
  },
  versionContainer: {
    padding: 20,
    borderTopWidth: 1,
    borderTopColor: palette.neutral[200],
    alignItems: 'center',
  },
  versionText: {
    color: palette.neutral[800],
    fontSize: 14,
  },
   menuSection: {
    marginTop: 8,
  },
  menuSectionTitle: {
    fontSize: 12,
    fontWeight: '600',
    color: palette.neutral[800],
    marginLeft: 16,
    marginBottom: 8,
    letterSpacing: 0.5,
  },
  drawerItemLabel: {
    fontSize: 15,
    fontWeight: '500',
    color: palette.neutral[900],
  },
  statusSubtext: {
    fontSize: 13,
    color: palette.neutral[800],
    opacity: 0.7,
  },
  footerContainer: {
    borderTopWidth: 1,
    borderTopColor: palette.neutral[200],
    paddingTop: 16,
  },
  logoutButton: {
    borderRadius: 8,
    marginHorizontal: 8,
    marginBottom: 8,
  },
  logoutButtonText: {
    color: palette.primary.dark,
    fontSize: 15,
    fontWeight: '500',
  },
  logoutIcon: {
    marginRight: -20,
  },
  versionContainer: {
    padding: 16,
    alignItems: 'center',
  },
  versionText: {
    color: palette.neutral[800],
    fontSize: 13,
    opacity: 0.7,
  }
};

// COMPONENT
const MainContainerComponent = ({navigation, rootStore }) => {
  const { authStore, configStore } = rootStore;
  const { user } = authStore;
  const [ isActive, setActive ] = useState();

  const notify = useNotify();
  const Drawer = createDrawerNavigator();

  const __handleLogout = async () => {
      try {
          // Detener location tracking
          const isDefined = await TaskManager.isTaskRegisteredAsync(LOCATION_TASK);
          if (isDefined) {
              await Location.stopLocationUpdatesAsync(LOCATION_TASK);
              await TaskManager.unregisterAllTasksAsync();
          }

          // Limpiar el store
          await authStore.logout();

          // Navegar después de un pequeño delay para asegurar que todo se limpió
          setTimeout(() => {
              navigation.reset({
                  index: 0,
                  routes: [{ name: 'Login' }]
              });
          }, 100);
      } catch (error) {
          console.error('Error during logout:', error);
          navigation.reset({
              index: 0,
              routes: [{ name: 'Login' }]
          });
      }
  };

  const initStatus = () => {
    const status = configStore.isAvailable;
    setActive(status == 1 ? true : false);
  }

  const __handleSwitch = () => {
    let localActive = isActive;
    localActive = !localActive 
    console.log("change");
    setActive(localActive)
    //Enviar cambio estado backend
    PutChangeStatus(localActive);
    if(localActive == false){
      console.log("OUT");
      Location.stopLocationUpdatesAsync(LOCATION_TASK);
      TaskManager.unregisterAllTasksAsync();
    } else {
      requestBackLocPermissions();
    }
  }

  const requestBackLocPermissions = async () => {
    const { status: backgroundStatus } = await Location.requestBackgroundPermissionsAsync();
    if (backgroundStatus === 'granted') {
      try {
        await Location.getCurrentPositionAsync({accuracy: Location.Accuracy.Lowest});
      } catch (error) {
        notify.error({
          message: 'Tu ubicación es necesaria para recibir servicios',
          duration: 3000
        });
      }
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
      }
    } else {
      if (!canAskAgain) {
        notify.error({
          message: 'Tu ubicación es necesaria para recibir servicios.',
          duration: 3000
        });
      } else {
        await Location.requestBackgroundPermissionsAsync();
      }
    }
  };

  const PutChangeStatus = async (activeStatus) => {
    var urlBase = configStore.configObject.endpoint + 'proveedor/ChangeStatus';
    
    const postData = {
      proveedor: authStore.user.user.email,
      disponible: activeStatus
    };
    const requestOptions = {
      method: 'PUT',
      headers: {
        Accept: 'application/json',
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(postData),
    };
    console.log(requestOptions);

    fetch(urlBase, requestOptions)
      .then((response) => response.json())
      .then((jsonRes) => {
        if (jsonRes.status != 200) {
          notify.error({
            message: 'Nuestro servicio tiene problemas 🙃. Por favor, intenta más tarde.',
            duration: 3000,
          });
        } else {
          if(activeStatus == true){
            notify.info({
              message: 'Ajustado Disponible ✅. Podrás recibir solicitudes.',
              duration: 3000,
            });
          } else {
            notify.info({
              message: 'Ajustado No Disponible 🔒. No recibirás nuevas solicitudes, esto NO cancela las solicitudes aceptadas.',
              duration: 6000,
            });
          }
        }
      })
      .catch((error) => {
        console.log(error);
      });
    var status = activeStatus == true ? 1 : 0
    configStore.setPersistentIsAvailable(status);
  };

  useEffect(() => {
      const unsubscribe = navigation.addListener('focus', () => {
          initStatus();
      });
      
      return () => {
          if (unsubscribe) {
              unsubscribe();
          }
      };
  }, [navigation]);

  // CUSTOM DRAWER CONTENT
  function DrawerItems(props) {
    const userDisplayName = user?.user?.displayName || 'Usuario';
    return (
      <SafeAreaView style={{ flex: 1 }} forceInset={{ top: 'always', horizontal: 'never' }}>
        {/* Perfil del Usuario */}
        <View style={drawerStyles.userContainer}>
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                <View style={drawerStyles.userIcon}>
                    <FontAwesomeIcon 
                        name='user-circle' 
                        size={24} 
                        color={palette.background.default}
                        solid 
                    />
                </View>
                <View>
                    <Text style={drawerStyles.userName}>
                        {userDisplayName}
                    </Text>
                    <Text style={drawerStyles.userRole}>
                        Proveedor de servicios
                    </Text>
                </View>
            </View>
        </View>

        {/* Control de Disponibilidad */}
        <View style={drawerStyles.statusContainer}>
          <View style={{ flexDirection: 'row', alignItems: 'center' }}>
            <FontAwesomeIcon 
              name={isActive ? 'toggle-on' : 'toggle-off'} 
              size={20} 
              color={palette.primary.main}
              style={{ marginRight: 12 }}
            />
            <View>
              <Text style={drawerStyles.statusText}>
                Disponibilidad
              </Text>
              <Text style={drawerStyles.statusSubtext}>
                {isActive ? 'Disponible para servicios' : 'No disponible'}
              </Text>
            </View>
          </View>
          <Switch
            value={isActive}
            onValueChange={__handleSwitch}
            color={palette.primary.main}
            style={{ transform: [{ scaleX: 0.9 }, { scaleY: 0.9 }] }}
          />
        </View>

        {/* Menú Principal */}
        <DrawerContentScrollView {...props}>
          <View style={drawerStyles.menuSection}>
            <Text style={drawerStyles.menuSectionTitle}>PRINCIPAL</Text>
            <DrawerItemList
              {...props}
              itemStyle={drawerStyles.drawerItem}
              labelStyle={drawerStyles.drawerItemLabel}
            />
          </View>
        </DrawerContentScrollView>

        {/* Footer con Logout y Versión */}
        <View style={drawerStyles.footerContainer}>
          <DrawerItem
            label="Cerrar sesión"
            icon={({ color, size }) => (
              <FontAwesomeIcon 
                name="sign-out-alt" 
                size={20} 
                color={palette.primary.main}
                style={drawerStyles.logoutIcon}
              />
            )}
            onPress={__handleLogout}
            style={drawerStyles.logoutButton}
            labelStyle={drawerStyles.logoutButtonText}
          />
          
          <View style={drawerStyles.versionContainer}>
            <Text style={drawerStyles.versionText}>
              Mi App v{Constants.expoConfig.version}
            </Text>
          </View>
        </View>
      </SafeAreaView>
    );
  }

  // COMPONENT JSX
  return (
    <Drawer.Navigator
      initialRouteName='AdmServicios'
      screenOptions={{
        headerRight: () => (
          <TouchableOpacity
            style={drawerStyles.menuButton}
            onPress={() => navigation.dispatch(DrawerActions.toggleDrawer())}
          >
            <FontAwesomeIcon
              name='bars'
              size={20}
              color={palette.primary.main}
            />
          </TouchableOpacity>
        ),
        headerStyle: drawerStyles.header,
        headerTitleStyle: drawerStyles.headerTitle,
        headerTintColor: palette.primary.main,
        headerTitleAlign: 'center',
        headerShown: true,
        drawerStyle: drawerStyles.drawer,
        drawerActiveBackgroundColor: `${palette.primary.main}10`,
        drawerActiveTintColor: palette.primary.main,
        drawerInactiveTintColor: palette.neutral[800],
      }}
      drawerContent={(props) => <DrawerItems {...props} />}
    >
      <Drawer.Screen
        name='AdmServicios'
        component={CardsServScreen}
        options={{
          title: 'Administrar servicios',
          headerLeft: () => null,
          drawerIcon: () => <Icon name='history' size={25} color={colors.brand.primary} />,
          headerShown: true,
        }}
      />
{/* 
      {configStore.haveNow &&
        <Drawer.Screen
          name='ServiceNow'
          component={ServiceNowScreen}
          options={{
            headerShown: true,
            title: 'Ahora',
            headerLeft: () => (
              <HeaderBackButton 
                onPress={() => {navigation.navigate('AdmServicios')}} 
                label={'Servicios'}
                tintColor={colors.brand.primary}
                labelStyle={{
                  color: colors.brand.primary,
                  fontSize: 16,
                  fontWeight: '500',
                }}
                style={{
                  marginLeft: 8,
                }}
              />
            ),
            drawerIcon: () => (
              <View style={{
                padding: 4,
                borderRadius: 8,
              }}>
                <Icon name='timer' size={25} color={colors.brand.primary} />
              </View>
            ),
            header: () => {
              return (
                <View style={{
                  ...drawerStyles.header,
                  flexDirection: 'row',
                  alignItems: 'center',
                  justifyContent: 'center',
                  paddingHorizontal: 16,
                }}>
                  <HeaderBackButton 
                    onPress={() => {navigation.navigate('AdmServicios')}} 
                    label={'Servicios'}
                    tintColor={colors.brand.primary}
                    labelStyle={{
                      color: colors.brand.primary,
                      fontSize: 16,
                      fontWeight: '500',
                    }}
                  />
                  <View style={{ flex: 1 }}>
                    <Text style={drawerStyles.headerTitle}>
                      Ahora
                    </Text>
                  </View>
                  <View style={{ width: 40 }} /> 
                </View>
              );
            },
          }}
        />
      }
       */}
    </Drawer.Navigator>
  );
};

export default inject('rootStore')(observer(MainContainerComponent));