import { accessSync, constants } from 'node:fs';
import { createServer } from 'node:http';
import sirv from 'sirv';
import { previewHost, previewPort, previewReady } from './preview.ts';

accessSync('build/index.html', constants.R_OK);
const server = createServer(sirv('build'));
server.on('error', (error) => {
	console.error(error.message);
	process.exitCode = 1;
});
server.listen(previewPort, previewHost, () => console.log(previewReady));
