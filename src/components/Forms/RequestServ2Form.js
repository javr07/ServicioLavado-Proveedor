import React, { useState } from 'react';
import { View, ImageBackground, StyleSheet, FlatList, TextInput, ActivityIndicator } from 'react-native';
import { Surface, Text } from 'react-native-paper';
import { inject, observer } from 'mobx-react';
import { colors } from '../../infrastructure/theme/colors';

import { useNotify } from 'rn-notify';
import PriButton from '../Buttons/PriButton';
import CheckIcon from '../Buttons/CheckIcon';


const image = require('../../../assets/background.png');

function RequestServ2Form (props) {
	const { configStore } = props.rootStore;
	const notify = useNotify();

	const [comment, setComment] = useState(null);
	const [ isPosting, setIsPosting] = useState(false);
	
	const __handleConfirm = () => {
		PostCheckBelonging();
	}
	const __handleOmit = () => {
		props.navigation.goBack();
	}
	const PostCheckBelonging = () => {
		setIsPosting(true);
		var urlBase = configStore.configObject.endpoint + 'proveedor/CheckBelonging';
		console.log(urlBase);
		var date = new Date();
		const dTime = new Date(date.getTime() - (date.getTimezoneOffset() * 60000)).toISOString();
		const postData = {
			idServicio: props.service.IdServicio,
			dt: dTime,
			observación: comment
		};
		const requestOptions = {
			method: 'PUT',
			headers: {
				Accept: 'application/json',
				'Content-Type': 'application/json',
			},
			body: JSON.stringify(postData),
		};
		console.log(postData);
		fetch(urlBase, requestOptions)
		.then((response) => response.json())
		.then((jsonRes) => {
			if (jsonRes.status == 200) {
				setIsPosting(false);
				console.log(jsonRes);
				configStore.setBelongingsOK(true);
				__handleOmit();
				notify.success({
					message: 'Artículos en vehículo verificados ✅',
					duration: 3000,
				});
			}
			else {
				setIsPosting(false);
				console.log(jsonRes);
				notify.error({
					message: 'Nuestro servicio tiene problemas 🙃. Por favor, intenta de nuevo.',
					duration: 3000,
				});
			}
		}).catch((e) => {
			setIsPosting(false);
			console.log(e);
		});
	};
	const ItemFlat = ({item}) => {
		return <CheckIcon
					iconName={item.iconName}
					iconSize={50} 
					iconColor={colors.brand.primaryAlt}
					checked={item.checked} 
					onCheck={item.onCheck}
					labelText={item.label}
					isMic={item.isMic}
				/>
	};
	const itemData = [
		{
			iconName: 'laptop-chromebook',
			checked: props.service.Computadora,
			onCheck: () => {},
			label: 'Computadora',
			isMic: false
		},
		{
			iconName: 'key-chain-variant',
			checked: props.service.Llave,
			onCheck: () => {},
			label: 'Llaves',
			isMic: true
		},		
		{
			iconName: 'bag-personal',
			checked: props.service.Bolso,
			onCheck: () => {},
			label: 'Mochila/Bolsa',
			isMic: true
		},
		{
			iconName: 'attach-money',
			checked: props.service.Dinero,
			onCheck: () => {},
			label: 'Dinero',
			isMic: false
		},
		{
			iconName: 'file-document-multiple-outline',
			checked: props.service.Documento,
			onCheck: () => {},
			label: 'Documentos',
			isMic: true
		},
		{
			iconName: 'phone-android',
			checked: props.service.Celular,
			onCheck: () => {},
			label: 'Celular',
			isMic: false
		},
	];

	return (
		<ImageBackground style={styles.image} source={image}>
			<View style={{...styles.formContainer, flex: 1}}>
				<Surface style={styles.surfaceBox}>
					<Text style={styles.textTitle}>Artículos declarados en el vehículo</Text>
				</Surface>
					{/* Cuadricula de iconos */}
					<FlatList
						data={itemData}
						numColumns={2}
						renderItem={ItemFlat}
						keyExtractor={(item) => item.label}
						contentContainerStyle={{alignItems:'center'}}
						ListFooterComponent={
							<View style={{flex: 1, MargingBottom: 50}}>
								<View style={styles.inputContainer2}>
									<Text style={{...styles.label, fontWeight:'normal', fontSize: 11 }}>
									*Confirmo que los artículos declarados por el cliente se encuentran y tengo conocimiento de ello.
									</Text>
									<Text style={{...styles.label, marginTop: 10}}>Observaciones</Text>
									<TextInput
										name="comment"
										type='text'
										style={styles.textInput}
										allowFontScaling={false}
										multiline={true}

										onChangeText={(value) => setComment(value)}
										value={comment}
									/>
								</View>
								<View style={styles.buttonsContainer2}>
									<PriButton
										text='Regresar'
										color={colors.brand.muted}
										marginBottom={15}
										onPress={() => __handleOmit()}
										styleChanges={{flex:1, padding: 10}}
									/>
									<PriButton
										text='Aceptar'
										color={colors.brand.secondaryAlt}
										marginBottom={15}
										onPress={() => __handleConfirm()}
										styleChanges={{flex:1, padding: 10}}
									/>
								</View>
							</View>
						}
					/>
					{ isPosting && 
					(<View style={styles.loading} pointerEvents='box-only'>
						<ActivityIndicator size='large' color={colors.brand.primary}/>
					</View>)
				}
			</View>	
		</ImageBackground>
	);
}

const styles = StyleSheet.create({
	image: {
		flex: 1,
		resizeMode: 'cover',
		alignItems: 'center',
	},
	loading: {
		position: 'absolute',
		left: 0,
		right: 0,
		top: 0,
		bottom: 0,
		alignItems: 'center',
		justifyContent: 'center',
		backgroundColor: 'rgba(201, 206, 209,0.3)'
	},
	textInput: {
		color: colors.text.primary,
		borderBottomColor: colors.brand.primary,
		borderBottomWidth: 4,
		fontSize: 16,
		margin: 10,
		paddingBottom: 5
	},
	textTitle: {
		color: 'white',
		fontSize: 18,
		padding: 18,
		fontWeight: 'bold',
		textAlign: 'center'
	},
	surfaceBox: {
		backgroundColor: colors.brand.primary,
		borderColor: colors.brand.primary,
		borderWidth: 2,
		marginTop: 10,
		borderRadius: 15,
	},
	label: {
		color: colors.text.primary,
		alignSelf: 'baseline',
		fontSize: 14,
		fontWeight: 'bold',
	},
	formContainer: {
		marginLeft: '1%',
		width: '75%',
		marginTop: 5,
	},
	buttonsContainer2: {
		justifyContent: 'center',
		width: '100%',
		marginTop: 30,
		marginBottom: 20,
		flexDirection: 'row'
	},
	inputContainer2: {
		marginBottom: 5,
		marginTop: 30,
		width: '100%',
	},
	textSubtitle: {
		fontSize: 16,
		color: colors.brand.secondaryAlt,
	},
	inner: {
		flex: 1,
	},

});

export default inject('rootStore')(observer(RequestServ2Form));
