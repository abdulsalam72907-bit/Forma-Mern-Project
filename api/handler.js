let application
export default async function handler(req,res){
  if(process.env.DEMO==='1'||!process.env.MONGO_URI||!(process.env.JWT_SECRET?.length>=32)){
    return res.status(503).json({error:'Set MONGO_URI and JWT_SECRET in Vercel, remove DEMO, then redeploy.'})
  }
  const url=new URL(req.url,'http://localhost')
  const route=url.searchParams.get('__path')
  if(route){
    url.searchParams.delete('__path')
    req.url=(route==='health'?'/health':'/api/'+route)+url.search
  }
  try{
    application ??= import('../backend/app.js').then(m=>m.default)
    const app=await application
    return app(req,res)
  }catch{
    return res.status(503).json({error:'Backend initialization failed. Check database access and environment settings.'})
  }
}
