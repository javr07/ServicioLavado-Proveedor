import { action, makeAutoObservable, observable } from 'mobx';
import AsyncStorage from '@react-native-async-storage/async-storage';

class Configuration {
	currentScreen;
	configObject = 
	{
	endpoint : "https://api.example.com/endpoints/index.php/",
	    mail: "contacto@example.com",
	};
	isAvailable = 1;
	paquetes = [];
	vehiclesType = [];
	vehiclesBrand = [];
	vehiclesModel = [];
	modalVisible = false;
	belongingsOK = false;
	haveNow = false;
	services = [];
	serviceCoords;
	serviceProposed = {};

	constructor () {
		makeAutoObservable(this, {
			currentScreen: observable,
			configObject: observable, 

			paquetes: observable,
			vehiclesType: observable,
			vehiclesBrand: observable,
			vehiclesModel: observable,
			isAvailable: observable,
			belongingsOK: observable,
			haveNow: observable,
			services: observable,
			serviceCoords: observable,
			serviceProposed: observable,

			setCurrentScreen: action,
			setConfigObject: action,
			getPersistentIsAvailable: action, 
			setPersistentIsAvailable: action,
			removePersistentConfigObject: action,
			setVehiclesType: action,
			setVehiclesBrand: action,
			setVehiclesModel: action,
			setBelongingsOK: action,
			setHaveNow: action,
			setServices: action,
			setServiceCoords: action,
			setServiceProposed: action
		});
	}

	setModalVisible() {
		this.modalVisible = !this.modalVisible;
	}
	setIsAvailable(stateAvailable) {
		this.isAvailable = stateAvailable;
	}
	setCurrentScreen(screen) {
		this.currentScreen = screen;
		console.log(this.currentScreen);
	}

	setConfigObject(config) {
		this.configObject = config;
		console.log(this.configObject);
	}

	setPaquetes(fetchedData) {
		this.paquetes = fetchedData;
	}
	setVehiclesType(fetchedData) {
		this.vehiclesType = fetchedData;
	}
	setVehiclesBrand(fetchedData) {
		this.vehiclesBrand = fetchedData;
	}
	setVehiclesModel(fetchedData) {
		this.vehiclesModel = fetchedData;
		//console.log(this.vehiclesModel);
	}
	setBelongingsOK(value) {
		this.belongingsOK = value;
	}
	setHaveNow(value) {
		this.haveNow = value;
	}
	setServices(value) {
		this.services = value;
	}
	setServiceCoords(value) {
		this.serviceCoords = value;
	}
	setServiceProposed(value) {
		this.serviceProposed = value;
	}

	// PERSISTENT STORAGE
	async getPersistentIsAvailable() {
		try {
			const jsonConfigObject = await AsyncStorage.getItem('available');
			if (jsonConfigObject != null) {
				this.setIsAvailable(JSON.parse(jsonConfigObject));
				this.setIsAvailable(jsonConfigObject);
				console.log('Configuration Object retrieved.');
				console.log(this.isAvailable);
			}
		} catch (e) {
			console.log(e);
		}
	}

	async setPersistentIsAvailable(configObject) {
		try {
			console.log(configObject);
			this.setIsAvailable(configObject);
			let configJson = JSON.stringify(configObject);
			const response = await AsyncStorage.setItem('available', configJson);
			if (response) {
				console.log('Persistent Configuration Stored.');
				return response;
			}
		} catch (error) {
			console.log(error);
		}
	}

	setRegion(region) {
		this.region = region;
	}


	async removePersistentConfigObject() {
		try {
			await AsyncStorage.removeItem('configObject');
			console.log('Configuración borrada');
		} catch (error) {
			console.log(error);
		}
	}
	
}

export default Configuration;
