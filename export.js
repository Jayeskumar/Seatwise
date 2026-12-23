// Capture the visible demo and its controls only. Never capture chat, keys or settings.
const save=document.createElement('button');
save.id="download-view";
save.setAttribute('data-html2canvas-ignore','true');
save.textContent='Save view as PNG';
save.style='font-size:14px;padding:8px 12px;border-radius:8px';
document.querySelector('header').append(save);
save.onclick=async()=>{
  save.disabled=true;
  const hall=!!document.querySelector("#grid");
  try{
    const canvas=await html2canvas(document.body,{
      backgroundColor:hall?'#eff2f2':'#f8f4e9',scale:1.25,logging:false,
      ignoreElements:n=>n.id==='assistant'||n.id==='agent-app'||n.tagName==='FOOTER'
    });
    const a=document.createElement('a');
    a.href=canvas.toDataURL('image/png');
    a.download=hall?'Seatwise-room-demo.png':'PawPrint-portrait-demo.png';
    a.click();
    save.textContent='Save view again';
  }catch(err){save.textContent='Could not save. Try again.'}
  finally{save.disabled=false}
};
