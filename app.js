let recorder=null, chunks=[], stream=null, recordingUrl=null, startedAt=0, timerHandle=null, lastBlob=null;
const recordBtn=document.querySelector("#recordBtn"), stopBtn=document.querySelector("#stopBtn");
const statusEl=document.querySelector("#recordStatus"), timerEl=document.querySelector("#timer");
const playback=document.querySelector("#playback"), saveActions=document.querySelector("#saveActions");
function showTime(){const s=Math.floor((Date.now()-startedAt)/1000);timerEl.textContent=String(Math.floor(s/60)).padStart(2,"0")+":"+String(s%60).padStart(2,"0")}
recordBtn.addEventListener("click",async()=>{
  if(!navigator.mediaDevices?.getUserMedia||!window.MediaRecorder){statusEl.textContent="This browser does not support audio recording. Please use an updated Chrome browser.";return}
  try{
    stream=await navigator.mediaDevices.getUserMedia({audio:true});
    chunks=[];
    const mime=["audio/webm;codecs=opus","audio/webm","audio/mp4"].find(t=>MediaRecorder.isTypeSupported(t));
    recorder=new MediaRecorder(stream,mime?{mimeType:mime}:undefined);
    recorder.ondataavailable=e=>{if(e.data.size)chunks.push(e.data)};
    recorder.onstop=()=>{
      lastBlob=new Blob(chunks,{type:recorder.mimeType||"audio/webm"});
      if(recordingUrl)URL.revokeObjectURL(recordingUrl);
      recordingUrl=URL.createObjectURL(lastBlob);
      playback.src=recordingUrl;playback.hidden=false;saveActions.hidden=false;
      statusEl.textContent="Recording ready. Listen, download or share it.";
      stream?.getTracks().forEach(t=>t.stop());stream=null;
    };
    recorder.start();startedAt=Date.now();timerHandle=setInterval(showTime,500);
    recordBtn.disabled=true;stopBtn.disabled=false;statusEl.textContent="Recording… sing into your microphone.";
  }catch(err){statusEl.textContent=err.name==="NotAllowedError"?"Microphone permission was denied. Allow microphone access in Chrome settings and try again.":"Could not start recording. Check your microphone and try again."}
});
stopBtn.addEventListener("click",()=>{if(recorder&&recorder.state!=="inactive"){recorder.stop();clearInterval(timerHandle);recordBtn.disabled=false;stopBtn.disabled=true}});
document.querySelector("#downloadBtn").addEventListener("click",()=>{
  if(!lastBlob)return;const ext=lastBlob.type.includes("mp4")?"m4a":"webm";const a=document.createElement("a");a.href=recordingUrl;a.download=`magic-song-recording.${ext}`;a.click();
});
document.querySelector("#shareBtn").addEventListener("click",async()=>{
  if(!lastBlob)return;const ext=lastBlob.type.includes("mp4")?"m4a":"webm";const file=new File([lastBlob],`magic-song-recording.${ext}`,{type:lastBlob.type});
  try{if(navigator.canShare?.({files:[file]})){await navigator.share({files:[file],title:"My Magic Song recording",text:"Listen to my song!"})}else{statusEl.textContent="File sharing is not supported here. Download the recording and attach it in your favorite app."}}catch(e){if(e.name!=="AbortError")statusEl.textContent="Sharing did not work. Download the recording and share it manually."}
});
document.querySelector("#demoPlay").addEventListener("click",()=>{statusEl.textContent="Add a licensed or self-owned backing track before preview playback is available.";});
document.querySelector("#search").addEventListener("input",e=>{if(e.target.value.trim())e.target.setCustomValidity("");});
