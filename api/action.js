const {mutate,send,failure}=require('../lib/store');
module.exports=async(req,res)=>{if(req.method!=='POST')return send(res,405,{error:'POST required.'});try{let a=typeof req.body==='string'?JSON.parse(req.body):req.body;if(!a||JSON.stringify(a).length>700000)return send(res,400,{error:'Invalid request size.'});return send(res,200,await mutate(a));}catch(e){return failure(res,e);}};
