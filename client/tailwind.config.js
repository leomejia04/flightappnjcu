/** @type {import('tailwindcss').Config} */
export default {
	content: [
		'./index.html',
		'./src/**/*.{js,jsx,ts,tsx}',
	],
	darkMode: 'class',
	theme: {
		extend: {
			colors: {
				primary: '#005DAA',
				sky: '#87CEEB',
				bg: '#F5F5F5',
				accent: '#FFD54F',
				pure: '#FFFFFF',
			},
		}
	},
	plugins: [],
}


