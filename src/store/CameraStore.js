import { action, makeAutoObservable, observable } from 'mobx';
import { Camera } from 'expo-camera';
import { Platform } from 'react-native';

class CameraScanner {
	hasPermission = null;
	taked = false;
	photos = null;
	idService = null;
	type = null;
	flashMode = null;
	// type = Camera.Constants.Type.back;
	// type = Platform.OS === 'web' 
	// 	? 'back'  // valor por defecto para web
	// 	: _expoCamera.Camera.Constants.Type?.back || 'back';
	// // flashMode = Camera.Constants.FlashMode.off;
	// flashMode = Platform.OS === 'web' 
	// 	? 'off' 
	// 	: Camera.Constants.FlashMode?.off || 'off';

	constructor () {
		makeAutoObservable(this, {
			hasPermission: observable,
			type: observable,
			flashMode: observable,
			taked: observable,
			idService: observable,
			photos: observable,

			setHasPermission: action,
			setType: action,
			setFlashMode: action,
			setTaked: action,
			setIdService: action,
		});

		// AHORA AQUÍ:
		this.type = Platform.OS === 'web'
		? 'back'
		: Camera?.Constants?.Type?.back || 'back';
	
	  	this.flashMode = Platform.OS === 'web'
		? 'off'
		: Camera?.Constants?.FlashMode?.off || 'off';
	}

	setPhotos (photos) {
		this.photos = photos;
	}

	setTaked (taked) {
		this.taked = taked;
	}

	setIdService (reportId) {
		this.reportId = reportId;
	}

	setHasPermission (hasPermission) {
		this.hasPermission = hasPermission;
		console.log(this.hasPermission);
	}

	setType (type) {
		this.type = type;
	}

	setFlashMode (flashMode) {
		this.flashMode = flashMode;
	}
}

export default CameraScanner;
