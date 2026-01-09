import {
	IExecuteFunctions,
} from 'n8n-core';

import {
	IDataObject,
	INodeExecutionData,
	INodeType,
	INodeTypeDescription,
	HttpMethod,
} from 'n8n-workflow';

export class ShoppingCartApi implements INodeType {
	description: INodeTypeDescription = {
		displayName: 'Shopping Cart & WMS',
		name: 'shoppingCartApi',
		icon: 'fa:shopping-cart',
		group: ['transform'],
		version: 1,
		subtitle: '={{$parameter["operation"] + ": " + $parameter["resource"]}}',
		description: 'Interacts with the E-commerce and WMS system. Ideal for AI agents.',
		defaults: {
			name: 'Shopping Cart API',
		},
		inputs: ['main'],
		outputs: ['main'],
		credentials: [
			{
				name: 'shoppingCartApiCredentials',
				required: true,
			},
		],
		properties: [
			// ----------------------------------
			// Resource Selection
			// ----------------------------------
			{
				displayName: 'Resource',
				name: 'resource',
				type: 'options',
				noDataExpression: true,
				options: [
					{ name: 'Catalog (Products)', value: 'catalog' },
					{ name: 'Cart & Session', value: 'cart' },
					{ name: 'Orders', value: 'order' },
					{ name: 'Inventory (WMS)', value: 'inventory' },
					{ name: 'Finance', value: 'finance' },
				],
				default: 'catalog',
			},

			// ----------------------------------
			// Operations: Catalog
			// ----------------------------------
			{
				displayName: 'Operation',
				name: 'operation',
				type: 'options',
				noDataExpression: true,
				displayOptions: { show: { resource: ['catalog'] } },
				options: [
					{
						name: 'Get Menu (Hierarchical)',
						value: 'getMenu',
						description: 'Retrieves the complete structured menu. Useful for displaying options to the user.',
						action: 'Get menu',
					},
					{
						name: 'List Products',
						value: 'getProducts',
						description: 'Flat list of products. Useful for searching product IDs by name.',
						action: 'List products',
					},
					{
						name: 'Get Product Details',
						value: 'getProductPrices',
						description: 'Gets price and stock for a specific product.',
						action: 'Get product details',
					},
				],
				default: 'getProducts',
			},

			// ----------------------------------
			// Operations: Cart & Session
			// ----------------------------------
			{
				displayName: 'Operation',
				name: 'operation',
				type: 'options',
				noDataExpression: true,
				displayOptions: { show: { resource: ['cart'] } },
				options: [
					{
						name: 'Create/Get Session',
						value: 'createSession',
						description: 'Starts or retrieves a user session (required for purchasing).',
						action: 'Create session',
					},
					{
						name: 'Add to Cart',
						value: 'addToCart',
						description: 'Adds a product to the shopping cart.',
						action: 'Add to cart',
					},
					{
						name: 'Get Cart Content',
						value: 'getCart',
						description: 'View current cart content.',
						action: 'Get cart',
					},
				],
				default: 'createSession',
			},

			// ----------------------------------
			// Operations: Orders
			// ----------------------------------
			{
				displayName: 'Operation',
				name: 'operation',
				type: 'options',
				noDataExpression: true,
				displayOptions: { show: { resource: ['order'] } },
				options: [
					{
						name: 'Checkout (Create Order)',
						value: 'createOrder',
						description: 'Finalizes the purchase, creates the order, and deducts inventory.',
						action: 'Create order',
					},
					{
						name: 'Get Order Details',
						value: 'getOrder',
						description: 'Gets details of a specific order.',
						action: 'Get order',
					},
				],
				default: 'createOrder',
			},

			// ----------------------------------
			// Operations: Inventory
			// ----------------------------------
			{
				displayName: 'Operation',
				name: 'operation',
				type: 'options',
				noDataExpression: true,
				displayOptions: { show: { resource: ['inventory'] } },
				options: [
					{
						name: 'Check Stock',
						value: 'getStock',
						description: 'Checks detailed stock by location.',
						action: 'Check stock',
					},
					{
						name: 'Procurement (Auto-Buy List)',
						value: 'procurement',
						description: 'Calculates what needs to be purchased based on low stock and recipes.',
						action: 'Get procurement list',
					},
					{
						name: 'Planning Calculator',
						value: 'planning',
						description: 'Calculates necessary inputs to produce X amount of products.',
						action: 'Plan production',
					},
				],
				default: 'getStock',
			},

			// ----------------------------------
			// Fields
			// ----------------------------------
			{
				displayName: 'Product ID',
				name: 'productId',
				type: 'string',
				default: '',
				displayOptions: {
					show: {
						operation: ['getProductPrices', 'addToCart', 'getStock'],
					},
				},
				description: 'Product UUID.',
			},
			{
				displayName: 'Session ID',
				name: 'sessionId',
				type: 'string',
				default: '',
				displayOptions: {
					show: {
						operation: ['addToCart', 'getCart', 'createOrder'],
					},
				},
			},
			{
				displayName: 'Custom User Code',
				name: 'customCode',
				type: 'string',
				default: '',
				displayOptions: {
					show: {
						operation: ['createSession'],
					},
				},
				description: 'User identifier (e.g. phone or email).',
			},
			{
				displayName: 'Quantity',
				name: 'quantity',
				type: 'number',
				default: 1,
				displayOptions: {
					show: {
						operation: ['addToCart'],
					},
				},
			},
			{
				displayName: 'Payment Method',
				name: 'paymentMethod',
				type: 'options',
				options: [
					{ name: 'Cash', value: 'cash' },
					{ name: 'Card', value: 'card' },
					{ name: 'Transfer', value: 'transfer' },
				],
				default: 'cash',
				displayOptions: {
					show: {
						operation: ['createOrder'],
					},
				},
			},
			{
				displayName: 'Received Amount',
				name: 'receivedAmount',
				type: 'number',
				default: 0,
				displayOptions: {
					show: {
						operation: ['createOrder'],
					},
				},
			},
			{
				displayName: 'Order ID',
				name: 'orderId',
				type: 'string',
				default: '',
				displayOptions: {
					show: {
						operation: ['getOrder'],
					},
				},
			},
			{
				displayName: 'Planning Items (JSON)',
				name: 'planningItems',
				type: 'json',
				default: '[{ "product_id": "uuid", "quantity": 10 }]',
				displayOptions: {
					show: {
						operation: ['planning'],
					},
				},
				description: 'List of products to plan.',
			},
		],
	};

	async execute(this: IExecuteFunctions): Promise<INodeExecutionData[][]> {
		const items = this.getInputData();
		const returnData: INodeExecutionData[] = [];
		const resource = this.getNodeParameter('resource', 0) as string;
		const operation = this.getNodeParameter('operation', 0) as string;

		// Obtener credenciales para la Base URL
		const credentials = await this.getCredentials('shoppingCartApiCredentials');
		const baseUrl = (credentials.baseUrl as string).replace(/\/$/, ''); // Quitar slash final si existe

		for (let i = 0; i < items.length; i++) {
			let method: HttpMethod = 'GET';
			let endpoint = '';
			let body: IDataObject = {};
			let qs: IDataObject = {};

			try {
				if (resource === 'catalog') {
					if (operation === 'getMenu') {
						endpoint = '/menu';
					} else if (operation === 'getProducts') {
						endpoint = '/products';
					} else if (operation === 'getProductPrices') {
						const id = this.getNodeParameter('productId', i) as string;
						endpoint = `/products/${id}/prices`;
					}
				} else if (resource === 'cart') {
					if (operation === 'createSession') {
						method = 'POST';
						endpoint = '/sessions';
						const customCode = this.getNodeParameter('customCode', i) as string;
						body = {
							type: 'guest',
							custom_code: customCode,
							origin: 'n8n-agent',
						};
					} else if (operation === 'addToCart') {
						method = 'POST';
						endpoint = '/cart';
						body = {
							session_id: this.getNodeParameter('sessionId', i),
							product_id: this.getNodeParameter('productId', i),
							quantity: this.getNodeParameter('quantity', i),
						};
					} else if (operation === 'getCart') {
						const sessionId = this.getNodeParameter('sessionId', i) as string;
						endpoint = `/cart/${sessionId}`;
					}
				} else if (resource === 'order') {
					if (operation === 'createOrder') {
						method = 'POST';
						endpoint = '/orders';
						body = {
							session_id: this.getNodeParameter('sessionId', i),
							payment_method: this.getNodeParameter('paymentMethod', i),
							received_amount: this.getNodeParameter('receivedAmount', i),
						};
					} else if (operation === 'getOrder') {
						const orderId = this.getNodeParameter('orderId', i) as string;
						endpoint = `/orders/${orderId}`;
					}
				} else if (resource === 'inventory') {
					if (operation === 'getStock') {
						const productId = this.getNodeParameter('productId', i) as string;
						endpoint = `/inventory/stock/${productId}`;
					} else if (operation === 'procurement') {
						endpoint = '/inventory/procurement';
					} else if (operation === 'planning') {
						method = 'POST';
						endpoint = '/inventory/planning';
						const rawJson = this.getNodeParameter('planningItems', i);
						body = typeof rawJson === 'string' ? JSON.parse(rawJson) : rawJson;
					}
				}

				const options = {
					method,
					uri: `${baseUrl}${endpoint}`,
					body,
					qs,
					json: true,
				};

				// Usamos el helper requestWithAuthentication para que inyecte la API Key definida en credenciales
				const response = await this.helpers.requestWithAuthentication.call(this, 'shoppingCartApiCredentials', options);

				returnData.push({
					json: response,
				});

			} catch (error) {
				if (this.continueOnFail()) {
					returnData.push({ json: { error: error.message } });
					continue;
				}
				throw error;
			}
		}

		return [returnData];
	}
}