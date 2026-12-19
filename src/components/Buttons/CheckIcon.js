import React from 'react';
import { StyleSheet, View } from 'react-native';
import Icon from 'react-native-vector-icons/MaterialIcons';
import IconMIC from 'react-native-vector-icons/MaterialCommunityIcons';
import { Checkbox } from 'react-native-paper';
import { colors } from '../../infrastructure/theme/colors';


const CheckIcon = ({ iconName, iconSize, iconColor, checked, onCheck, labelText, isMic }) => {
	return (
		<View style={{ alignItems: 'center', paddingTop: 15}}>
			{isMic ? (<IconMIC  name={iconName} size={iconSize} color={iconColor} style={{marginBottom: 15}}/>) :
					 (<Icon  name={iconName} size={iconSize} color={iconColor} style={{marginBottom: 15}}/>)  }
            <Checkbox.Item
                status={checked == true ? 'checked' : 'unchecked'}
                onPress={() => onCheck()}
                label={labelText}
                labelStyle={styles.buttonText}
				color={colors.brand.primary}
            />
		</View>
	);
};

const styles = StyleSheet.create({
	buttonText : {
		color: '#333',
		fontWeight: 'bold',
		alignSelf: 'center',
		fontSize: 14,
		textAlign: 'center'
	}
});

export default CheckIcon;
