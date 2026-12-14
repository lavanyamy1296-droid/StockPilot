const http=require("http"),fs=require("fs"),path=require("path"),crypto=require("crypto");
const dir=__dirname,port=process.env.PORT||3000;
const read=n=>{try{return JSON.parse(fs.readFileSync(path.join(dir,"data",n),"utf8"))}catch{return []}};
const write=(n,v)=>fs.writeFileSync(path.join(dir,"data",n),JSON.stringify(v,null,2));
const send=(r,s,d)=>{r.writeHead(s,{"Content-Type":"application/json; charset=utf-8"});r.end(JSON.stringify(d))};
const body=req=>new Promise((ok,no)=>{let x="";req.on("data",c=>x+=c);req.on("end",()=>{try{ok(JSON.parse(x||"{}"))}catch{no(Error("Invalid JSON"))}})});
const txt=x=>String(x??"").trim().slice(0,150),num=x=>Number.isFinite(Number(x))&&Number(x)>=0?Number(x):null;
const server=http.createServer(async(req,res)=>{
 const u=new URL(req.url,"http://localhost"),p=decodeURIComponent(u.pathname);
 if(p.startsWith("/api/"))try{
  let ps=read("products.json"),ms=read("movements.json");
  if(req.method==="GET"&&p==="/api/health")return send(res,200,{ok:true,service:"StockPilot API"});
  if(req.method==="GET"&&p==="/api/dashboard")return send(res,200,{productCount:ps.length,totalUnits:ps.reduce((a,x)=>a+x.quantity,0),stockValue:ps.reduce((a,x)=>a+x.price*x.quantity,0),lowStock:ps.filter(x=>x.quantity>0&&x.quantity<=x.reorderLevel).length,outOfStock:ps.filter(x=>!x.quantity).length,recentMovements:ms.slice(0,6)});
  if(req.method==="GET"&&p==="/api/products"){let q=(u.searchParams.get("q")||"").toLowerCase(),c=u.searchParams.get("category")||"all",s=u.searchParams.get("status")||"all";return send(res,200,ps.filter(x=>(`${x.name} ${x.sku} ${x.category} ${x.supplier}`).toLowerCase().includes(q)&&(c==="all"||x.category===c)&&(s==="all"||(s==="low"&&x.quantity>0&&x.quantity<=x.reorderLevel)||(s==="out"&&!x.quantity))))}
  if(req.method==="GET"&&p==="/api/movements")return send(res,200,ms.slice(0,100));
  if(req.method==="POST"&&p==="/api/products"){let b=await body(req),price=num(b.price),quantity=num(b.quantity),reorderLevel=num(b.reorderLevel),sku=txt(b.sku).toUpperCase();if(!txt(b.name)||!sku||!txt(b.category)||price===null||quantity===null||reorderLevel===null)return send(res,400,{error:"Enter product details and valid non-negative numbers."});if(ps.some(x=>x.sku.toLowerCase()===sku.toLowerCase()))return send(res,409,{error:"SKU already exists."});let x={id:crypto.randomUUID(),sku,name:txt(b.name),category:txt(b.category),supplier:txt(b.supplier),price,quantity,reorderLevel,updatedAt:new Date().toISOString()};ps.unshift(x);write("products.json",ps);if(quantity){ms.unshift({id:crypto.randomUUID(),productId:x.id,productName:x.name,type:"IN",quantity,note:"Opening stock",createdAt:new Date().toISOString()});write("movements.json",ms)}return send(res,201,x)}
  let m=p.match(/^\/api\/products\/([^/]+)$/);
  if(m&&req.method==="PATCH"){let b=await body(req),x=ps.find(v=>v.id===m[1]);if(!x)return send(res,404,{error:"Product not found"});for(let k of ["name","sku","category","supplier"])if(b[k]!==undefined)x[k]=txt(b[k]);for(let k of ["price","reorderLevel"])if(b[k]!==undefined){let n=num(b[k]);if(n===null)return send(res,400,{error:"Invalid number"});x[k]=n}if(ps.some(v=>v.id!==x.id&&v.sku.toLowerCase()===x.sku.toLowerCase()))return send(res,409,{error:"SKU already exists"});write("products.json",ps);return send(res,200,x)}
  if(m&&req.method==="DELETE"){if(!ps.some(x=>x.id===m[1]))return send(res,404,{error:"Product not found"});write("products.json",ps.filter(x=>x.id!==m[1]));return send(res,200,{ok:true})}
  let sm=p.match(/^\/api\/products\/([^/]+)\/movement$/);
  if(sm&&req.method==="POST"){let b=await body(req),x=ps.find(v=>v.id===sm[1]),q=num(b.quantity);if(!x)return send(res,404,{error:"Product not found"});if(!Number.isInteger(q)||q<1||!["IN","OUT"].includes(b.type))return send(res,400,{error:"Enter a whole quantity above zero and choose IN or OUT"});if(b.type==="OUT"&&q>x.quantity)return send(res,400,{error:"Not enough stock available"});x.quantity+=b.type==="IN"?q:-q;x.updatedAt=new Date().toISOString();let mv={id:crypto.randomUUID(),productId:x.id,productName:x.name,type:b.type,quantity:q,note:txt(b.note),createdAt:new Date().toISOString()};ms.unshift(mv);write("products.json",ps);write("movements.json",ms);return send(res,201,{product:x,movement:mv})}
  return send(res,404,{error:"API route not found"});
 }catch(e){return send(res,400,{error:e.message})}
 const file=path.resolve(dir,"public",p==="/"?"index.html":p.slice(1)); 
 fs.readFile(file,(e,d)=>{if(e){res.writeHead(404);return res.end("Not found")}let ext=path.extname(file);res.writeHead(200,{"Content-Type":({".html":"text/html; charset=utf-8",".css":"text/css; charset=utf-8",".js":"text/javascript; charset=utf-8"})[ext]||"application/octet-stream"});res.end(d)});
});
server.listen(port,()=>console.log(`StockPilot running at http://localhost:${port}`));
