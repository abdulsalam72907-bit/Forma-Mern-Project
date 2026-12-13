// Start both development servers with one command, using local demo storage.
import {spawn} from 'node:child_process'
import {createRequire} from 'node:module'
import {resolve,dirname} from 'node:path'
const require=createRequire(new URL('./frontend/package.json',import.meta.url))
const vite=resolve(dirname(require.resolve('vite/package.json')),'bin/vite.js')
const start=(file,cwd)=>spawn(process.execPath,[file],{cwd,stdio:'inherit'})
const children=[start('local.js','backend'),start(vite,'frontend')]
function stop(){for(const child of children)if(child.exitCode===null)child.kill()}
for(const child of children)child.once('exit',code=>{if(code)process.exitCode=code;stop()})
process.on('SIGINT',stop)
process.on('SIGTERM',stop)
