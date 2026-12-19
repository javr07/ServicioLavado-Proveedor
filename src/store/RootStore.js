import Authentication from './AuthStore';
import Configuration from './ConfigStore';
import CameraScanner from './CameraStore';

class RootStore {
	authStore;
	configStore;
	cameraStore;

	constructor () {
		this.authStore = new Authentication(this);
		this.configStore = new Configuration(this);
		this.cameraStore = new CameraScanner(this);
	}
}

export const rootStore = new RootStore();
