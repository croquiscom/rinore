export interface RinoreOptions {
    language?: string;
    prompt?: string;
    input?: NodeJS.ReadableStream;
    output?: NodeJS.WritableStream;
    terminal?: boolean;
    historyFile?: string;
    /** TypeScript only. false: strip types without type checking. default: true when ts-node is available */
    typeCheck?: boolean;
}
