// Start the MongoDB-backed API and Vite frontend for local Atlas testing.
import {spawn} from 'node:child_process'
import {createRequire} from 'node:module'
import {resolve,dirname} from 'node:path'
const root = process.cwd()
const require=createRequire(new URL('./frontend/package.json',import.meta.url))
const vite=resolve(dirname(require.resolve('vite/package.json')),'bin/vite.js')
const backend=spawn(process.execPath,['server.js'],{cwd:resolve(root,'backend'),stdio:'inherit'})
const frontend=spawn(process.execPath,[vite],{cwd:resolve(root,'frontend'),stdio:'inherit'})
const children=[backend,frontend]
function stop(){for(const child of children)if(child.exitCode===null)child.kill()}
for(const child of children)child.once('exit',code=>{if(code)process.exitCode=code;stop()})
process.on('SIGINT',stop)
process.on('SIGTERM',stop)
