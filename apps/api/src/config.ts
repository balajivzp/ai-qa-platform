/** The only module that reads process.env (NODE 7.1). */
export const config = { port: Number(process.env['PORT'] ?? 3000) }
