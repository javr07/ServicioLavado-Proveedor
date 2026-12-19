// MAIN IMPORTS
import React from 'react';
import { Marker } from 'react-native-maps';
import { colors } from '../../infrastructure/theme/colors';

// COMPONENT IMPORTS
import CarSVG from './CarSVG';

//EL USO DE UN MARCADOR PERSONALIZADO TIENE UN ERROR EN LA LIBRERÍA. ESTO SE IMPLEMENTARÁ EN LA SIGUIENTE VERSIÓN CUANDO SE SUBA EK SDK A 49 Y REANIMATED A >=3.3.0

function CarMarker({ carCoords }) {
	return (
		<Marker
			coordinate={carCoords}
			anchor={{ x: 0.5, y: 0.5 }}
		>
			<CarSVG
				color={ colors.brand.primary }
			/>
		</Marker>
	);
}

export default CarMarker;
