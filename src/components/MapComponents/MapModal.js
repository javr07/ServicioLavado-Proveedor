import React, { useRef, useState, useEffect } from 'react';
import { StyleSheet } from 'react-native';
import { inject, observer } from 'mobx-react';
import { colors } from '../../infrastructure/theme/colors';
import MapView, { Marker, PROVIDER_GOOGLE } from 'react-native-maps';
import * as Location from 'expo-location';

import styled from 'styled-components/native';

// COMPONENT IMPORTS
import MapIcon from '../MapComponents/MapIcon';
import { getCurrentPosition } from '../../infrastructure/utils/tools';
//import CarMarker from './CarMarker';


// STYLED COMPONENTS
const StyledView = styled.View({
	...StyleSheet.absoluteFillObject,
});
const StyledMapView = styled(MapView)({
	flex: 1,
});

function MapModal ({ title, rootStore }) {
	
    const { configStore } = rootStore;
	const mapRef = useRef(null);
    const markerRef = useRef(null);
	
    useEffect(() => {
		getPosition();
	}, []); 
	const getServPosition = async () => {
        const coordinates = {
            latitude       : configStore.serviceCoords.latitude,
            longitude      : configStore.serviceCoords.longitude,
            latitudeDelta  : 0.002,
            longitudeDelta : 0.002
        };
        mapRef.current.animateToRegion(coordinates);
        markerRef.current.showCallout();
	};
    const getPosition = async () => {
        let permission = await Location.requestForegroundPermissionsAsync();
		if (permission.status !== 'granted') {
			notify.error({
				message: 'Permiso a ubicación negado. Tu ubicación te ayudará a elegir en el mapa.',
				duration: 3000
			});
		} else {
            getCurrentPosition().then(async (location) => {
                if (location) {
                    const coordinates = {
                        latitude       : location.coords.latitude,
                        longitude      : location.coords.longitude,
                        latitudeDelta  : 0.002,
                        longitudeDelta : 0.002
                    };
                    console.log('Location: ', location);
                }
            }).catch((e) => {
                notify.error({
                    message: 'Sin ubicación válida.',
                    duration: 3000
                });
                console.log(e);
            }); 
        }
		
	};
	return (
        <StyledView>
            <StyledMapView
                provider={PROVIDER_GOOGLE}
                ref={mapRef}
                showsCompass={true}
                showsMyLocationButton={true}
                rotateEnabled={true}
                showsUserLocation={true}
                initialRegion={configStore.serviceCoords? {
                    latitude:
                    configStore.serviceCoords.latitude,
                    longitude:
                    configStore.serviceCoords.longitude,
                    latitudeDelta: 0.0015,
                    longitudeDelta: 0.005,
                } :
                {
                    latitude       : 19.4219,
                    longitude      : -99.1753,
                    latitudeDelta  : 21.0,
                    longitudeDelta : 21.0
                }
                }
            >
            {
                configStore.serviceCoords != null ?
                <Marker
                    coordinate={configStore.serviceCoords}
                    title={title}
                    key={1}
					pinColor={colors.brand.primary}
                    ref={markerRef}
                /> :
                null
            }
            </StyledMapView>
			{/* Service LOCATION ICON */}
            <MapIcon
                iconName='local-car-wash'
                size={25}
                color={ '#5e6673'}
                borderColor={colors.brand.secondary}
                backgroundColor='white'
                onPress={getServPosition}
                topOk={60}
                right={10}
                type='mi'
            />
        </StyledView>						
	);
}

export default inject('rootStore')(observer(MapModal));
