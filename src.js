import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';
const SUPABASE_URL='https://ejqxvwikerlgasncnazq.supabase.co',SUPABASE_ANON_KEY='sb_publishable_V8K1ICb_F4_qHcCnZzBSqA_3jTXyRKA';
const configured=true;
const supabase=createClient(SUPABASE_URL,SUPABASE_ANON_KEY);
let mode='login',filter='all',files=[],currentUser=null;
const $=id=>document.getElementById(id);
document.querySelectorAll('.tab').forEach(b=>b.onclick=()=>{mode=b.dataset.mode;document.querySelectorAll('.tab').forEach(x=>x.classList.toggle('active',x===b));$('submit').textContent=mode==='login'?'Log in ↗':'Create account ↗';});
$('auth-form').onsubmit=async e=>{e.preventDefault();setStatus('Working…');const email=$('email').value.trim(),password=$('password').value;const result=mode==='signup'?await supabase.auth.signUp({email,password}):await supabase.auth.signInWithPassword({email,password});if(result.error){setStatus(result.error.message);return;}if(mode==='signup'&&!result.data.session){setStatus('Account created! Confirm your email, then sign in.');return;}await showDrive(result.data.user);};
function setStatus(t){$('status').textContent=t;const driveStatus=$('drive-status');if(driveStatus)driveStatus.textContent=t;}const prefix=()=>currentUser?.id+'/';
supabase.auth.onAuthStateChange((evt,session)=>{if(session?.user)showDrive(session.user)});
async function showDrive(user){currentUser=user;$('auth').classList.add('hidden');$('drive').classList.remove('hidden');$('userlabel').textContent=user.email;await loadFiles();}
async function loadFiles(){if(!currentUser)return;const {data,error}=await supabase.storage.from('vault-files').list(prefix(),{limit:200,sortBy:{column:'name',order:'asc'}});if(error){showError(error.message);return;}files=(data||[]).filter(x=>x.name);render();}
function showError(msg){$('file-list').innerHTML='<div class="empty"><h3>Storage setup needed</h3><p>'+esc(msg)+'</p></div>'}
function render(){let list=files.filter(f=>filter==='trash'?f.name.startsWith('trash_'):!f.name.startsWith('trash_'));const q=$('search').value.toLowerCase();list=list.filter(f=>f.name.toLowerCase().includes(q));$('file-count').textContent=list.length+' items';const used=files.reduce((sum,f)=>sum+(f.metadata?.size||0),0);$('storage-label').textContent=(used/1048576).toFixed(2)+' MB used';$('bar').style.width=Math.min(100,used/(500*1048576)*100)+'%';if(!list.length){$('file-list').innerHTML='<div class="empty"><div class="file-icon">⌁</div><h3>'+ (q?'No matches':'Nothing here yet')+'</h3><p>'+ (q?'Try another search.':'Upload your first file to get started.')+'</p></div>';return;}$('file-list').innerHTML=list.map(f=>{let name=f.name.replace(/^trash_\d+_/,'');return '<div class="file-card"><div class="file-icon">'+iconFor(name)+'</div><strong title="'+esc(name)+'">'+esc(name)+'</strong><small>'+((f.metadata?.size||0)/1024).toFixed(1)+' KB</small><div><button data-dl="'+encodeURIComponent(f.name)+'">Download</button><button data-del="'+encodeURIComponent(f.name)+'">'+(filter==='trash'?'Restore':'Delete')+'</button></div></div>'}).join('');document.querySelectorAll('[data-dl]').forEach(b=>b.onclick=()=>downloadFile(decodeURIComponent(b.dataset.dl)));document.querySelectorAll('[data-del]').forEach(b=>b.onclick=()=>moveFile(decodeURIComponent(b.dataset.del)));}
function iconFor(n){let ext=n.split('.').pop().toLowerCase();return ({pdf:'▤',png:'▧',jpg:'▧',jpeg:'▧',gif:'▧',mp4:'▶',doc:'▣',docx:'▣',txt:'≡',zip:'▤'})[ext]||'▧'}function esc(s){return s.replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
$('upload').onchange=async e=>{
  const selected=Array.from(e.target.files||[]);
  e.target.value='';
  if(!selected.length)return;
  if(!currentUser){setStatus('Please sign in first.');return;}
  const uploadControl=document.querySelector('.upload');
  uploadControl.style.opacity='.6';
  uploadControl.style.pointerEvents='none';
  let succeeded=0,failed=[];
  try{
    for(let i=0;i<selected.length;i++){
      const file=selected[i];
      setStatus('Uploading '+(i+1)+' of '+selected.length+': '+file.name);
      const safeName=file.name.replace(/[\/\\]/g,'_');
      const path=prefix()+crypto.randomUUID()+'_'+safeName;
      const {error}=await supabase.storage.from('vault-files').upload(path,file,{upsert:false,cacheControl:'3600'});
      if(error){failed.push(file.name+': '+error.message);}
      else{succeeded++;}
    }
    await loadFiles();
    if(failed.length)setStatus(succeeded+' uploaded; '+failed.length+' failed. '+failed.join(' | '));
    else setStatus(succeeded+' file'+(succeeded===1?'':'s')+' uploaded successfully.');
  }catch(err){
    setStatus('Upload error: '+(err?.message||String(err)));
  }finally{
    uploadControl.style.opacity='';
    uploadControl.style.pointerEvents='';
  }
};
async function downloadFile(name){const {data,error}=await supabase.storage.from('vault-files').download(prefix()+name);if(error){setStatus(error.message);return;}const url=URL.createObjectURL(data),a=document.createElement('a');a.href=url;a.download=name.replace(/^trash_\d+_/,'');a.click();setTimeout(()=>URL.revokeObjectURL(url),1500);}
async function moveFile(name){const source=prefix()+name,target=prefix()+(filter==='trash'?name.replace(/^trash_\d+_/,''):'trash_'+Date.now()+'_'+name);const {error}=await supabase.storage.from('vault-files').move(source,target);if(error)setStatus(error.message);await loadFiles();}
document.querySelectorAll('.nav').forEach(b=>b.onclick=()=>{filter=b.dataset.filter;document.querySelectorAll('.nav').forEach(x=>x.classList.toggle('active',x===b));$('heading').textContent=filter==='all'?'All files':filter==='recent'?'Recent':'Trash';render();});
$('search').oninput=render;$('refresh').onclick=loadFiles;$('logout').onclick=async()=>{await supabase.auth.signOut();currentUser=null;files=[];$('drive').classList.add('hidden');$('auth').classList.remove('hidden');setStatus('Signed out');};