import React from 'react';
import { StyleSheet, TouchableOpacity, Text, View } from 'react-native';

const SecButton = ({ text, onPress, color, marginTop, marginBottom, disabled, width, styleChanges }) => {
	return (
		<View style={styleChanges}>
			<TouchableOpacity onPress={onPress} disabled={disabled}>
				<View
					style={{
						borderRadius      : 20,
						paddingVertical   : 10,
						paddingHorizontal : 8,
						backgroundColor   : color,
						width             : width ? width : '75%',
						alignSelf         : 'center',
						marginTop         : marginTop,
						marginBottom      : marginBottom,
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
	buttonText: {
		color         : 'white',
		fontWeight    : 'regular',
		fontSize      : 14,
		textAlign     : 'center'
	}
});

export default SecButton;
