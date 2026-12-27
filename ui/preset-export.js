// Keep the original import formats. Only Windows chooses a native file path.
window.PresetExport=(()=>{
 const formats={mix:['json',190000],studio:['json',200000],template:['sela',20*1048576]}
 function bind(button,kind,read){
  const [ext,limit]=formats[kind]
  const status=document.createElement('span')
  status.className='exportStatus'
  status.setAttribute('role','status')
  button.after(status)
  button.onclick=async()=>{
   if(button.disabled)return
   const t=Experience.t
   button.disabled=true
   status.textContent=''
   try{
    const {name,value}=await read()
    const data=JSON.stringify(value)
    if(new TextEncoder().encode(data).length>limit)throw 'size'
    const native=window.__TAURI__?.core?.invoke
    if(native){
     const saved=await native('export_preset',{kind,name:name.trim()||kind,data})
     if(saved===false){status.textContent=t('Export cancelled.','Ekspor dibatalkan.');return}
     if(saved!==true)throw Error()
     status.textContent=t('File saved.','File tersimpan.')
    }else{
     const a=document.createElement('a')
     a.download='SELA-'+(name.trim()||kind).replace(/[^\p{L}\p{N} _-]/gu,'_').slice(0,64)+'.'+ext
     a.href=URL.createObjectURL(new Blob([data],{type:ext==='json'?'application/json':'application/octet-stream'}))
     a.hidden=true
     status.after(a)
     try{a.click()}finally{a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),60000)}
     status.textContent=t('Check your downloads.','Cek folder unduhan.')
    }
    if(kind==='template')status.textContent+=' '+t('Share only assets you may distribute.','Bagikan hanya aset yang boleh kamu distribusikan.')
   }catch(err){
    status.textContent=err==='size'?t('File exceeds the import limit.','File melebihi batas ukuran impor.'):
     err==='extension'?t('Use the file extension .','Gunakan ekstensi .')+ext:
     t('Could not save. Try another folder.','Gagal menyimpan. Coba folder lain.')
   }finally{button.disabled=false}
  }
 }
 return {bind}
})()
