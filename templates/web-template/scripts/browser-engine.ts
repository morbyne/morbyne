export function browserEngine(value = process.env.WEB_ENGINE) {
	switch (value) {
		case undefined:
		case 'chromium':
			return 'chromium';
		case 'firefox':
		case 'webkit':
			return value;
		default:
			throw new Error(`unknown browser engine: ${value}`);
	}
}
