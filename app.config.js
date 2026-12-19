export default ({ config }) => {
    config.android.config.googleMaps.apiKey = process.env.ANDROID_MAP_KEY;
    //config.ios.config.googleMapsApiKey = process.env.IOS_MAP_KEY;
    return {
        ...config,
    };
};