const http=require('node:http');
const fs=require('node:fs');
const https=require('node:https');
const origin='http://localhost:48173';
const marker='todoist-v1';

function handle(req,res){
 res.setHeader('Cache-Control','no-store');
 res.setHeader('X-Cookin',marker);
 if(req.url==='/api/todoist'){
  if(req.headers.origin!==origin){res.writeHead(403);return res.end()}
  res.setHeader('Access-Control-Allow-Origin',origin);
  res.setHeader('Access-Control-Allow-Headers','Authorization, Content-Type');
  res.setHeader('Access-Control-Allow-Methods','POST');
  res.setHeader('Access-Control-Expose-Headers','X-Cookin-Upstream');
  if(req.method==='OPTIONS'){res.writeHead(204);return res.end()}
  if(req.method!=='POST'||!req.headers.authorization){res.writeHead(403);return res.end()}
  const upstream=https.request('https://api.todoist.com/api/v1/sync',{
   method:'POST',headers:{Authorization:req.headers.authorization,'Content-Type':'application/x-www-form-urlencoded'}
  },reply=>{
   res.writeHead(reply.statusCode,{'Content-Type':'application/json','X-Cookin-Upstream':'todoist'});
   reply.pipe(res)
  });
  upstream.setTimeout(18000,()=>upstream.destroy());
  upstream.on('error',()=>{if(!res.headersSent)res.writeHead(502);res.end()});
  return req.pipe(upstream)
 }
 if(req.url==='/api/cookin-version'){
  res.setHeader('Access-Control-Allow-Origin',origin);
  return res.end(marker)
 }
 if(req.socket.localPort!==48173||!['/','/index.html'].includes(req.url.split('?')[0])){res.writeHead(404);return res.end()}
 res.setHeader('Content-Type','text/html; charset=utf-8');
 res.end(fs.readFileSync('index.html'))
}
function launch(port=48173){
 const open=()=>require('node:child_process').exec('start '+origin);
 const fail=()=>{console.error('Port '+port+' is occupied. Close the previous cookin server and restart.');process.exitCode=1};
 const server=http.createServer(handle);
 server.on('error',e=>{
  if(e.code!=='EADDRINUSE')throw e;
  http.get('http://127.0.0.1:'+port+'/',r=>{
   r.resume();
   if(r.headers['x-cookin']===marker)return open();
   if(port===48173&&r.headers['x-cookin']==='local')return launch(48174);
   fail()
  }).on('error',fail)
 });
 server.listen(port,'127.0.0.1',()=>{console.log('Serving cookin on port '+port+' - keep this window open');open()})
}
if(require.main===module)launch();
module.exports={handle,launch};

