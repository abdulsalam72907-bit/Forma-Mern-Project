import {defineConfig,loadEnv} from 'vite'
export default defineConfig(({mode})=>{
  const env=loadEnv(mode,process.cwd(),'FORMA_')
  const proxy={'/api':{target:env.FORMA_API_TARGET||'http://127.0.0.1:4000',changeOrigin:true}}
  return {server:{host:'127.0.0.1',port:5173,strictPort:true,proxy},preview:{proxy}}
})
