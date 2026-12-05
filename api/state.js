const {read,send,failure}=require('../lib/store');
module.exports=async(req,res)=>{if(req.method!=='GET')return send(res,405,{error:'GET required.'});try{return send(res,200,await read());}catch(e){return failure(res,e);}};
