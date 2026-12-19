import React from 'react';
import { StyleSheet, TouchableOpacity, Text, View } from 'react-native';


const PriButton = ({ text, onPress, color, marginTop, marginBottom, disabled, styleChanges }) => {
	return (
		<View style={styleChanges}>
			<TouchableOpacity onPress={onPress} disabled={disabled}>
				<View
					style={{
						
						borderRadius      : 20,
						paddingVertical   : 12,
						paddingHorizontal : 10,
						backgroundColor   : color,
						width             : '100%',
						marginTop         : marginTop,
						marginBottom      : marginBottom,
						alignSelf         : 'center',
						 
					}}
				>
					<Text allowFontScaling={false} style={styles.buttonText}>
						{text}
					</Text>
				</View>
			</TouchableOpacity>
		</View>
	);
};

const styles = StyleSheet.create({
	buttonText : {
		color         : 'white',
		fontWeight    : 'bold',
		textTransform : 'uppercase',
		fontSize      : 16,
		textAlign     : 'center'
	}
});

export default PriButton;
