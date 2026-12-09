// Envolve o worker do tesseract: o arquivo de idioma é servido a partir de
// eng-traineddata.js (base64), porque a hospedagem não serve arquivos .gz.
(function(){
  const nativeFetch=self.fetch.bind(self);
  self.fetch=function(url,opt){
    const u=String(url);
    if(/\/eng\.traineddata\.gz$/.test(u)){
      if(!self.ENG_TRAINEDDATA_B64)importScripts(u.replace(/eng\.traineddata\.gz$/,'eng-traineddata.js'));
      const b=atob(self.ENG_TRAINEDDATA_B64),a=new Uint8Array(b.length);
      for(let i=0;i<b.length;i++)a[i]=b.charCodeAt(i);
      return Promise.resolve(new Response(a,{status:200}));
    }
    return nativeFetch(url,opt);
  };
})();
importScripts(self.TESS_WORKER_URL||'worker.min.js');
