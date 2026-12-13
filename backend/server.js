import app from './app.js'
const port=Number(process.env.PORT||4000)
app.listen(port,process.env.DEMO==='1'?'127.0.0.1':'0.0.0.0',()=>console.log('Server ready on port '+port))
