// MAIN IMPORTS
import React, { useEffect, useRef, useState } from 'react';
import { StyleSheet, Text, View, ImageBackground } from 'react-native';
import { Camera } from 'expo-camera';
import { useIsFocused } from '@react-navigation/native';
import { inject, observer } from 'mobx-react';
import { colors } from '../../infrastructure/theme/colors';

// COMPONENTS IMPORTS
import CameraIcon from './CameraIcon';

// COMPONENT
const CameraComponent = ({navigation, rootStore }) => {
	// STATES
	const { cameraStore } = rootStore;
	const { hasPermission, type, flashMode } = cameraStore;
	const isFocused = useIsFocused();
	const cameraRef = useRef(null);
	const [ isPreviewVisible, setPreviewVisible ] = useState(false);
	const [ capturedImage, setCapturedImage ] = useState(null);

	useEffect(() => {
		(async () => {
			const { status } = await Camera.requestCameraPermissionsAsync();
			cameraStore.setHasPermission(status === 'granted');
		})();
	}, []);

	if (hasPermission === null) {
		return <View />;
	}
	if (hasPermission === false) {
		return <Text>Sin acceso a cámara </Text>;
	}

	// FUNCTIONS
	const __handleFlashMode = () => {
		cameraStore.setFlashMode(
			flashMode === Camera.Constants.FlashMode.off ? Camera.Constants.FlashMode.torch :
			Camera.Constants.FlashMode.off,
		);
	};

	const __handleCameraType = () => {
		cameraStore.setType(
			type === Camera.Constants.Type.back ? Camera.Constants.Type.front :
			Camera.Constants.Type.back,
		);
	};

	const __handleTakePicture = async () => {
		if (!cameraRef) return;
		const photo = await cameraRef.current.takePictureAsync({ quality: 0.5, ImageType: 'jpg',  });
		setPreviewVisible(true);
		setCapturedImage(photo);
		cameraStore.setTaked(false);
	};
	const __handleRetakePicture = async () => {
		setCapturedImage(null);
		setPreviewVisible(false);
		cameraStore.setPhotos(null);
		navigation.goBack();
	};

	const __handleSaveCurrent = async () => {
		//console.log(capturedImage);
		cameraStore.setPhotos(capturedImage);
		setPreviewVisible(false);
		setCapturedImage(null);
		cameraStore.setTaked(true);
		navigation.goBack();
	};

	// COMPONENT JSX
	return (
		<View style={styles.container}>
			{
				isFocused && !isPreviewVisible ? <Camera
					ref={cameraRef}
					style={styles.container}
					type={type}
					flashMode={flashMode}
				>
					<View style={styles.container}>
						{/* FLIP CAMERA ICON */}
						<CameraIcon
							onPress={__handleCameraType}
							left='5%'
							top='3%'
							size={40}
							name='flip-camera-ios'
							color='rgba(225, 228, 232,0.7)'
						/>

						{/* FLASH MODE ICON */}
						{
							flashMode === Camera.Constants.FlashMode.torch ? <CameraIcon
								onPress={__handleFlashMode}
								left='85%'
								top='3%'
								size={40}
								name='flash-on'
								color='#e8df5a'
							/> :
							<CameraIcon
								onPress={__handleFlashMode}
								left='85%'
								top='3%'
								size={40}
								name='flash-off'
								color='rgba(225, 228, 232,0.7)'
							/>}
						{/* SHUTTER ICON */}
						<CameraIcon
							onPress={__handleTakePicture}
							left='40%'
							bottom='3%'
							size={80}
							name='camera'
							color='rgba(225, 228, 232,0.7)'
						/>
					</View>
				</Camera> :
				<View
					style={{
						backgroundColor: 'transparent',
						flex: 1,
						width: '100%',
						height: '100%',
					}}
				>
					<ImageBackground
						source={{ uri: capturedImage && capturedImage.uri }}
						style={{
							flex: 1,
							resizeMode: 'contain',
						}}
					>
						<View style={styles.container}>
							{/* SAVE ICON */}
							<CameraIcon
								onPress={__handleSaveCurrent}
								right='20%'
								bottom='3%'
								size={65}
								name='check-circle'
								color={colors.ui.success}
							/>
							{/* RETAKE ICON */}
							<CameraIcon
								onPress={__handleRetakePicture}
								left='20%'
								bottom='3%'
								size={65}
								name='cancel'
								color={colors.ui.error}
							/>
						</View>
					</ImageBackground>
				</View>}
		</View>
	);
};

const styles = StyleSheet.create({
	container: {
		flex: 1,
	},
});

export default inject('rootStore')(observer(CameraComponent));
