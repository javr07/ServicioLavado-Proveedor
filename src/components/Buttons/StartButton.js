import React from 'react';
import { StyleSheet, TouchableOpacity, Text, View } from 'react-native';


const StartButton = ({ text, onPress, color, marginTop, marginBottom, disabled, styleChanges, bColor }) => {
	return (
		<View style={styleChanges}>
			<TouchableOpacity onPress={onPress} disabled={disabled}>
				<View
					style={{
						
						borderRadius      : 100,
						paddingVertical   : 12,
						paddingHorizontal : 10,
						backgroundColor   : color,
						width             : 150,
                        height            : 150,
						marginTop         : marginTop,
						marginBottom      : marginBottom,
                        borderColor: bColor,
                        shadowColor: bColor,
                        shadowOpacity: .6,
                        elevation: 4,
						justifyContent: 'center'
						 
						 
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
		fontSize      : 20,
		textAlign     : 'center',
	}
});

export default StartButton;
