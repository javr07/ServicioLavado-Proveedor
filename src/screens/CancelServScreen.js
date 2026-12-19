// MAIN IMPORTS
//import React, { useEffect } from 'react';
import { View, StyleSheet, Platform } from 'react-native';
import { inject, observer } from 'mobx-react';
import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view';

// COMPONENTS IMPORTS
import CancelServForm from '../components/Forms/CancelServForm';


const isAndroid = Platform.OS === 'android';

function CancelServScreen({ route, navigation, rootStore }) {

	// STATES

    const { service } = route.params;
	// FUNCTIONS
	


	// COMPONENT JSX
	return (
        <View style={styles.container}>
            {!isAndroid ? (
                <KeyboardAwareScrollView
                    behavior={isAndroid ? 'padding' : 'position'}
                    style={{ flex: 1 }}
                    contentContainerStyle={{
                        flex: isAndroid ? 0 : 1,
                        flexBasis: '100%'
                    }}
                    extraHeight={250}
                >
                    <CancelServForm
                        navigation={navigation}
                        service={service}
                        rootStore={rootStore}  // Añade esta línea
                    />
                </KeyboardAwareScrollView>
            ) : (
                <View style={styles.container}>
                    <CancelServForm
                        navigation={navigation}
                        service={service}
                        rootStore={rootStore}  // Añade esta línea
                    />
                </View>
            )}
        </View>
    );
}

const styles = StyleSheet.create({
	container : {
		flex : 1
	}
});

export default inject('rootStore')(observer(CancelServScreen));
