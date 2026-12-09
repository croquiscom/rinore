import net from 'node:net';
import yargs from 'yargs';
import { start as startCoffeeScript } from './coffeescript.js';
import * as rinore_context from './context.js';
import { start as startJavascript } from './javascript.js';
import { start as startTypescript } from './typescript.js';
function createArgvParser() {
    return yargs()
        .option('l', {
        description: 'REPL language. javascript or coffeescript or typescript. The default is javascript',
        string: true,
    })
        .alias('l', 'language')
        .option('r', {
        array: true,
        description: 'preload the given module',
        string: true,
    })
        .alias('r', 'require')
        .option('prompt', {
        description: 'set prompt',
        string: true,
    })
        .option('historyFile', {
        description: 'the name of the history file',
        string: true,
    })
        .option('type-check', {
        boolean: true,
        default: true,
        description: 'TypeScript only. Check types with ts-node. --no-type-check strips types without checking',
    })
        .option('listen', {
        description: 'listen on port instead of starting REPL',
        number: true,
    })
        .help('help')
        .alias('h', 'help')
        .pkgConf('rinore');
}
function startInternal(options) {
    if (options.language === 'coffeescript') {
        return startCoffeeScript(options);
    }
    else if (options.language === 'typescript') {
        return startTypescript(options);
    }
    else {
        return startJavascript(options);
    }
}
export const start = (options = {}) => {
    const argv = createArgvParser().parseSync([]);
    options.historyFile = options.historyFile || argv.historyFile;
    options.language = options.language || argv.language;
    options.prompt = options.prompt || argv.prompt;
    options.typeCheck = options.typeCheck ?? argv.typeCheck;
    return startInternal(options);
};
export const startCLI = async () => {
    const argv = createArgvParser().parseSync(process.argv.slice(2));
    await rinore_context.loadModules(argv.require ?? []);
    if (argv.listen) {
        const server = net.createServer((socket) => {
            start({
                historyFile: argv.historyFile,
                input: socket,
                language: argv.language,
                output: socket,
                prompt: argv.prompt,
                terminal: true,
                typeCheck: argv.typeCheck,
            }).on('exit', () => {
                socket.end();
            });
        });
        process.on('SIGINT', () => {
            server.close();
            process.exit();
        });
        await new Promise((resolve) => {
            server.listen(argv.listen, () => {
                resolve();
            });
        });
        console.log(`Rinore is listening on ${argv.listen}`);
    }
    startInternal({
        historyFile: argv.historyFile,
        language: argv.language,
        prompt: argv.prompt,
        typeCheck: argv.typeCheck,
    }).on('exit', () => {
        // exit CLI process even if there are scheduled works
        setImmediate(() => {
            process.exit(0);
        });
    });
};
const context = rinore_context.context;
export { context };
