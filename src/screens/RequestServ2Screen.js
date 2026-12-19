// MAIN IMPORTS
import React from 'react';
import { View, StyleSheet, Platform } from 'react-native';
import { inject, observer } from 'mobx-react';
//import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view';


// COMPONENTS IMPORTS
import RequestServ2Form from '../components/Forms/RequestServ2Form';


const isAndroid = Platform.OS === 'android';//REALMENTE NO LO NECESITAMOS?

function RequestServ2Screen({ route,  navigation }) {
	// STATES

    const { service, } = route.params;

	return ( 
        <View style={styles.container}>
            <RequestServ2Form
                navigation={navigation}
                service={service}
            />
        </View>
	);
}

const styles = StyleSheet.create({
	container : {
		flex : 1,
	}
});

export default inject('rootStore')(observer(RequestServ2Screen));
