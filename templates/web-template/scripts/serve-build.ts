import { spawn } from 'node:child_process';
import { accessSync, constants } from 'node:fs';
import { createServer } from 'node:http';
import sirv from 'sirv';
import { previewHost, previewPort, previewReady } from './preview.ts';

let serve: ReturnType<typeof sirv> | undefined;
const server = createServer((request, response) => {
	if (serve) {
		serve(request, response);
	} else {
		response.writeHead(503).end();
	}
});
server.on('error', (error) => {
	console.error(error.message);
	process.exitCode = 1;
});

function build() {
	return new Promise<void>((resolve, reject) => {
		const child = spawn('pnpm', ['build'], { stdio: 'inherit' });
		child.once('error', reject);
		child.once('exit', (code, signal) => {
			if (code === 0) {
				resolve();
			} else {
				reject(new Error(`static build failed: ${code ?? signal ?? 'unknown status'}`));
			}
		});
	});
}

async function start() {
	if (process.argv.includes('--build')) await build();
	accessSync('build/index.html', constants.R_OK);
	serve = sirv('build');
	console.log(previewReady);
}

server.listen(previewPort, previewHost, () => {
	void start().catch((error: unknown) => {
		console.error(error);
		process.exitCode = 1;
		server.close();
	});
});
