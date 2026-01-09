import {
	IAuthenticateGeneric,
	ICredentialType,
	INodeProperties,
} from 'n8n-workflow';

export class ShoppingCartApiCredentials implements ICredentialType {
	name = 'shoppingCartApiCredentials';
	displayName = 'Shopping Cart API Auth';
	documentationUrl = 'https://github.com/comsis-mx/node-api-shopping-cart';
	properties: INodeProperties[] = [
		{
			displayName: 'Base URL',
			name: 'baseUrl',
			type: 'string',
			default: 'http://localhost:14420',
			description: 'API Base URL (e.g. http://localhost:14420 or your Cloud Run domain)',
		},
		{
			displayName: 'API Key',
			name: 'apiKey',
			type: 'string',
			typeOptions: {
				password: true,
			},
			default: '',
			description: 'The API Key for the x-api-key header',
		},
	];
	authenticate: IAuthenticateGeneric = {
		type: 'generic',
		properties: {
			headers: {
				'x-api-key': '={{$credentials.apiKey}}',
			},
		},
	};
}