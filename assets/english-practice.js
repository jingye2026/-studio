/* ==========================================================================
   競業私塾｜英文題庫與錯題本模組（會考單題／會考克漏字／學測詞彙／學測克漏字／我的錯題本）
   ========================================================================== */
(function(){
"use strict";
var $=function(id){return document.getElementById(id)};
function esc(s){return String(s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;")}
var _banks=window.JINGYE_BANKS||{};
var VOCAB_BANK=_banks.VOCAB_BANK||[];
var CLOZE_BANK=_banks.CLOZE_BANK||[];
var CAP_VOCAB_BANK=_banks.CAP_VOCAB_BANK||[];
var CAP_CLOZE_BANK=_banks.CAP_CLOZE_BANK||[];
var PRACTICE_KEY="jingye-practice-v1";
var practiceStore=(function(){
  var empty={done:{},wrong:{},log:[]};
  try{
    var raw=window.localStorage.getItem(PRACTICE_KEY);
    if(raw){var data=JSON.parse(raw);
      if(data&&typeof data==="object")return {done:data.done||{},wrong:data.wrong||{},log:Array.isArray(data.log)?data.log:[]};}
  }catch(e){}
  return empty;
})();
function savePractice(){
  try{window.localStorage.setItem(PRACTICE_KEY,JSON.stringify(practiceStore))}catch(e){}
}
function rangeYears(range){
  if(range==="recent5")return [111,112,113,114,115];
  if(range==="recent10")return [106,107,108,109,110,111,112,113,114,115];
  var y=parseInt(range,10);return y?[y]:[111,112,113,114,115];
}
function rangeLabel(range){
  if(range==="recent5")return "近五年（111–115 年）";
  if(range==="recent10")return "近十年（106–115 年）";
  return range+" 年";
}
function vocabId(year,qno){return "vocab:"+year+"-"+qno}
function clozeId(year,qno){return "cloze:"+year+"-"+qno}
function bankVocabQuestion(q){
  return {id:vocabId(q.year,q.qno),kind:"vocab",year:q.year,qno:q.qno,
    label:q.year+" 年第 "+q.qno+" 題",sentence:q.sentence,options:q.options,answer:q.answer,
    word:q.exp.word,meaning:q.exp.meaning,options_zh:q.exp.options_zh,explanation:q.exp.explanation};
}
function vocabRangeQuestions(range){
  var years=rangeYears(range);
  return VOCAB_BANK.filter(function(q){return years.indexOf(q.year)>=0})
    .sort(function(a,b){return a.year-b.year||a.qno-b.qno}).map(bankVocabQuestion);
}
function clozeRangePassages(range){
  var years=rangeYears(range);
  return CLOZE_BANK.filter(function(x){return years.indexOf(x.year)>=0})
    .sort(function(a,b){return a.year-b.year||a.passage_no-b.passage_no});
}
function findBankVocab(id){
  for(var i=0;i<VOCAB_BANK.length;i++){var q=VOCAB_BANK[i];
    if(vocabId(q.year,q.qno)===id)return bankVocabQuestion(q);}
  return null;
}
function findBankCloze(id){
  for(var i=0;i<CLOZE_BANK.length;i++){var ps=CLOZE_BANK[i];
    for(var j=0;j<ps.questions.length;j++){var q=ps.questions[j];
      if(clozeId(ps.year,q.qno)===id)return {passage:ps,question:q};}}
  return null;
}
function clozeQuestionObject(passage,q){
  return {id:clozeId(passage.year,q.qno),kind:"cloze",year:passage.year,qno:q.qno,
    label:passage.year+" 年第 "+q.qno+" 格",options:q.options,answer:q.answer,
    word:q.exp.word,meaning:q.exp.meaning,options_zh:q.exp.options_zh,explanation:q.exp.explanation};
}
/* ---------- 會考練習紀錄（獨立 localStorage key，與學測分開存） ---------- */
var CAP_PRACTICE_KEY="jingye-cap-practice-v1";
var capPracticeStore=(function(){
  var empty={done:{},wrong:{},log:[]};
  try{
    var raw=window.localStorage.getItem(CAP_PRACTICE_KEY);
    if(raw){var data=JSON.parse(raw);
      if(data&&typeof data==="object")return {done:data.done||{},wrong:data.wrong||{},log:Array.isArray(data.log)?data.log:[]};}
  }catch(e){}
  return empty;
})();
function saveCapPractice(){
  try{window.localStorage.setItem(CAP_PRACTICE_KEY,JSON.stringify(capPracticeStore))}catch(e){}
}
function capVocabId(year,qno){return "cap-vocab:"+year+"-"+qno}
function capClozeId(year,qno){return "cap-cloze:"+year+"-"+qno}
function capBankVocabQuestion(q){
  return {id:capVocabId(q.year,q.qno),kind:"cap-vocab",year:q.year,qno:q.qno,
    label:q.year+" 年第 "+q.qno+" 題",sentence:q.question,options:q.options,answer:q.answer,
    pic:!!q.pic,img:q.img||null,
    word:q.exp.word,meaning:q.exp.meaning,level:q.exp.level,
    options_zh:q.exp.options_zh,explanation:q.exp.explanation};
}
function capVocabRangeQuestions(range){
  var years=rangeYears(range);
  return CAP_VOCAB_BANK.filter(function(q){return years.indexOf(q.year)>=0})
    .sort(function(a,b){return a.year-b.year||a.qno-b.qno}).map(capBankVocabQuestion);
}
function capClozeRangePassages(range){
  var years=rangeYears(range);
  return CAP_CLOZE_BANK.filter(function(x){return years.indexOf(x.year)>=0})
    .sort(function(a,b){return a.year-b.year||a.passage_no-b.passage_no});
}
function findCapBankVocab(id){
  for(var i=0;i<CAP_VOCAB_BANK.length;i++){var q=CAP_VOCAB_BANK[i];
    if(capVocabId(q.year,q.qno)===id)return capBankVocabQuestion(q);}
  return null;
}
function findCapBankCloze(id){
  for(var i=0;i<CAP_CLOZE_BANK.length;i++){var ps=CAP_CLOZE_BANK[i];
    for(var j=0;j<ps.questions.length;j++){var q=ps.questions[j];
      if(capClozeId(ps.year,q.qno)===id)return {passage:ps,question:q};}}
  return null;
}
function capClozeQuestionObject(passage,q){
  return {id:capClozeId(passage.year,q.qno),kind:"cap-cloze",year:passage.year,qno:q.qno,
    label:passage.year+" 年第 "+q.qno+" 格",options:q.options,answer:q.answer,
    word:q.exp.word,meaning:q.exp.meaning,level:q.exp.level,
    options_zh:q.exp.options_zh,explanation:q.exp.explanation};
}
function recordCapAnswer(rec){
  var ts=Date.now();
  capPracticeStore.done[rec.id]={correct:rec.correct,choice:rec.choice,picked:rec.choice,mode:rec.mode,range:rec.range||"",ts:ts};
  capPracticeStore.log.push({id:rec.id,kind:rec.kind,mode:rec.mode,range:rec.range||"",
    correct:rec.correct,choice:rec.choice,picked:rec.choice,ts:ts});
  if(capPracticeStore.log.length>3000)capPracticeStore.log=capPracticeStore.log.slice(-3000);
  if(!rec.correct){
    capPracticeStore.wrong[rec.id]={id:rec.id,kind:rec.kind,year:rec.year||null,qno:rec.qno||null,
      choice:rec.choice,picked:rec.choice,mode:rec.mode,range:rec.range||"",ts:ts,snapshot:rec.snapshot||null};
  }else if(rec.mode==="wrong"){
    delete capPracticeStore.wrong[rec.id];
  }
  saveCapPractice();
  refreshCapPracticeUI();
}
function capWrongEntries(kind){
  return Object.keys(capPracticeStore.wrong).map(function(k){return capPracticeStore.wrong[k]})
    .filter(function(e){return !kind||e.kind===kind})
    .sort(function(a,b){return (a.year||9999)-(b.year||9999)||(a.qno||9999)-(b.qno||9999)||a.ts-b.ts});
}
function capVocabProgress(range){
  var qs=capVocabRangeQuestions(range);
  var done=qs.filter(function(q){return !!capPracticeStore.done[q.id]}).length;
  return {total:qs.length,done:done,left:qs.length-done,questions:qs};
}
function capClozeProgress(range){
  var ps=capClozeRangePassages(range),doneBlanks=0,totalBlanks=0,donePassages=0;
  ps.forEach(function(passage){
    var d=passage.questions.filter(function(q){return !!capPracticeStore.done[capClozeId(passage.year,q.qno)]}).length;
    doneBlanks+=d;totalBlanks+=passage.questions.length;
    if(d===passage.questions.length)donePassages++;
  });
  return {passages:ps,totalPassages:ps.length,donePassages:donePassages,
    leftPassages:ps.length-donePassages,totalBlanks:totalBlanks,doneBlanks:doneBlanks,
    leftBlanks:totalBlanks-doneBlanks};
}
function refreshCapPracticeUI(){
  var vRange=$("cap-vocab-range").value,vp=capVocabProgress(vRange);
  $("cap-vocab-progress").textContent="本範圍共 "+vp.total+" 題｜已練 "+vp.done+" 題｜還剩 "+vp.left+" 題";
  var vStart=$("cap-vocab-start");
  if(vp.left===0){vStart.disabled=true;vStart.textContent="本範圍已練完";
    var vMsg=$("cap-vocab-msg");
    vMsg.textContent="「"+rangeLabel(vRange)+"」這個範圍練完了。可以改練錯題，或按「重新開始本範圍」從頭再練一次。";
    vMsg.hidden=false;}
  else{vStart.disabled=false;
    vStart.textContent=(vp.done===0?"開始測驗":"繼續測驗")+"（下一組 "+Math.min(5,vp.left)+" 題）";}
  var vWrong=capWrongEntries("cap-vocab").length;
  var vWrongBtn=$("cap-vocab-wrong");
  vWrongBtn.disabled=vWrong===0;
  vWrongBtn.textContent=vWrong?"錯題練習（"+vWrong+" 題）":"錯題練習（目前無錯題）";
  var cRange=$("cap-cloze-range").value,cp=capClozeProgress(cRange);
  $("cap-cloze-progress-line").textContent="本範圍共 "+cp.totalPassages+" 篇 "+cp.totalBlanks+
    " 格｜已練 "+cp.donePassages+" 篇 "+cp.doneBlanks+" 格｜還剩 "+cp.leftPassages+" 篇 "+cp.leftBlanks+" 格";
  var cStart=$("cap-cloze-start");
  if(cp.leftBlanks===0){cStart.disabled=true;cStart.textContent="本範圍已練完";
    var cMsg=$("cap-cloze-msg");
    cMsg.textContent="「"+rangeLabel(cRange)+"」這個範圍練完了。可以改練錯題，或按「重新開始本範圍」從頭再練一次。";
    cMsg.hidden=false;}
  else{cStart.disabled=false;cStart.textContent=cp.doneBlanks===0?"開始測驗（第一篇）":"繼續測驗（下一篇）";}
  var cWrong=capWrongEntries("cap-cloze").length;
  var cWrongBtn=$("cap-cloze-wrong");
  cWrongBtn.disabled=cWrong===0;
  cWrongBtn.textContent=cWrong?"錯題練習（"+cWrong+" 格）":"錯題練習（目前無錯題）";
  renderWrongbook();
}
function aiQuestionId(q){
  var str=q.sentence+"|"+q.options.join("|"),h=0;
  for(var i=0;i<str.length;i++){h=((h<<5)-h+str.charCodeAt(i))|0}
  return "vocab-ai:"+(h>>>0).toString(36);
}
function recordAnswer(rec){
  var ts=Date.now();
  practiceStore.done[rec.id]={correct:rec.correct,choice:rec.choice,picked:rec.choice,mode:rec.mode,range:rec.range||"",ts:ts};
  practiceStore.log.push({id:rec.id,kind:rec.kind,mode:rec.mode,range:rec.range||"",
    correct:rec.correct,choice:rec.choice,picked:rec.choice,ts:ts});
  if(practiceStore.log.length>3000)practiceStore.log=practiceStore.log.slice(-3000);
  if(!rec.correct){
    practiceStore.wrong[rec.id]={id:rec.id,kind:rec.kind,year:rec.year||null,qno:rec.qno||null,
      choice:rec.choice,picked:rec.choice,mode:rec.mode,range:rec.range||"",ts:ts,snapshot:rec.snapshot||null};
  }else if(rec.mode==="wrong"){
    delete practiceStore.wrong[rec.id];
  }
  savePractice();
  refreshPracticeUI();
}
function wrongEntries(kind){
  return Object.keys(practiceStore.wrong).map(function(k){return practiceStore.wrong[k]})
    .filter(function(e){return !kind||e.kind===kind})
    .sort(function(a,b){return (a.year||9999)-(b.year||9999)||(a.qno||9999)-(b.qno||9999)||a.ts-b.ts});
}
function renderOptionsZh(el,q,choice){
  el.innerHTML="";
  if(!Array.isArray(q.options_zh)||q.options_zh.length!==4)return;
  var head=document.createElement("p");
  head.className="vocab-word";head.textContent="四個選項的意思：";
  el.appendChild(head);
  var ul=document.createElement("ul");ul.className="zh-list";
  var letters=["A","B","C","D"];
  q.options.forEach(function(opt,i){
    var li=document.createElement("li");
    if(i===q.answer)li.className="is-answer";
    else if(i===choice)li.className="is-chosen-wrong";
    var a=document.createElement("span");a.className="zh-letter";a.textContent="("+letters[i]+") ";
    var b=document.createElement("span");b.className="zh-word";b.textContent=opt;
    li.appendChild(a);li.appendChild(b);
    li.appendChild(document.createTextNode(" — "+q.options_zh[i]+(i===q.answer?"（正解）":"")));
    ul.appendChild(li);
  });
  el.appendChild(ul);
}
function vocabProgress(range){
  var qs=vocabRangeQuestions(range);
  var done=qs.filter(function(q){return !!practiceStore.done[q.id]}).length;
  return {total:qs.length,done:done,left:qs.length-done,questions:qs};
}
function clozeProgress(range){
  var ps=clozeRangePassages(range),doneBlanks=0,totalBlanks=0,donePassages=0;
  ps.forEach(function(passage){
    var d=passage.questions.filter(function(q){return !!practiceStore.done[clozeId(passage.year,q.qno)]}).length;
    doneBlanks+=d;totalBlanks+=passage.questions.length;
    if(d===passage.questions.length)donePassages++;
  });
  return {passages:ps,totalPassages:ps.length,donePassages:donePassages,
    leftPassages:ps.length-donePassages,totalBlanks:totalBlanks,doneBlanks:doneBlanks,
    leftBlanks:totalBlanks-doneBlanks};
}
function refreshPracticeUI(){
  var vRange=$("vocab-range").value,vp=vocabProgress(vRange);
  $("vocab-past-progress").textContent="本範圍共 "+vp.total+" 題｜已練 "+vp.done+" 題｜還剩 "+vp.left+" 題";
  var vStart=$("vocab-past-start");
  if(vp.left===0){vStart.disabled=true;vStart.textContent="本範圍已練完";}
  else{vStart.disabled=false;
    vStart.textContent=(vp.done===0?"開始測驗":"繼續測驗")+"（下一組 "+Math.min(5,vp.left)+" 題）";}
  var vWrong=wrongEntries("vocab").length;
  var vWrongBtn=$("vocab-past-wrong");
  vWrongBtn.disabled=vWrong===0;
  vWrongBtn.textContent=vWrong?"錯題練習（"+vWrong+" 題）":"錯題練習（目前無錯題）";
  var cRange=$("cloze-range").value,cp=clozeProgress(cRange);
  $("cloze-progress-line").textContent="本範圍共 "+cp.totalPassages+" 篇 "+cp.totalBlanks+
    " 格｜已練 "+cp.donePassages+" 篇 "+cp.doneBlanks+" 格｜還剩 "+cp.leftPassages+" 篇 "+cp.leftBlanks+" 格";
  var cStart=$("cloze-start");
  if(cp.leftBlanks===0){cStart.disabled=true;cStart.textContent="本範圍已練完";}
  else{cStart.disabled=false;cStart.textContent=cp.doneBlanks===0?"開始測驗（第一篇）":"繼續測驗（下一篇）";}
  var cWrong=wrongEntries("cloze").length;
  var cWrongBtn=$("cloze-wrong");
  cWrongBtn.disabled=cWrong===0;
  cWrongBtn.textContent=cWrong?"錯題練習（"+cWrong+" 格）":"錯題練習（目前無錯題）";
  renderWrongbook();
}
function clozeExcerpt(passage,qno){
  var marker="〔"+qno+"〕______",idx=passage.text.indexOf(marker);
  if(idx<0)return passage.text.slice(0,220);
  var start=Math.max(0,idx-110),end=Math.min(passage.text.length,idx+marker.length+110);
  return (start>0?"…":"")+passage.text.slice(start,end).replace(/\s+/g," ")+(end<passage.text.length?"…":"");
}
function renderAnalysisText(box,text){
  box.innerHTML="";
  var wrap=document.createElement("div");wrap.className="analysis-text";
  String(text).split(/\n+/).forEach(function(line){
    line=line.trim();if(!line)return;
    var m=line.match(/^(【[^】]+】)\s*(.*)$/);
    if(m){
      var head=document.createElement("p");head.className="analysis-head";
      head.textContent=m[1];wrap.appendChild(head);
      if(m[2]){var rest=document.createElement("p");rest.textContent=m[2];wrap.appendChild(rest);}
    }else{
      var p=document.createElement("p");p.textContent=line;wrap.appendChild(p);
    }
  });
  box.appendChild(wrap);
}
async function runWrongAnalysis(entry,q,fullContext,btn,status,result){
  var picked=(typeof entry.picked==="number")?entry.picked:entry.choice;
  if(typeof picked!=="number"||picked<0||picked>3||picked===q.answer){
    status.hidden=false;
    status.textContent="這筆紀錄缺少當時的選項，請重練一次後再分析。";
    return;
  }
  if(btn.disabled)return;
  var originalLabel=btn.textContent;
  btn.disabled=true;btn.textContent="AI 分析中…";
  status.hidden=false;
  var startedAt=Date.now();
  function tick(){
    status.textContent="AI 分析中…已等待 "+Math.floor((Date.now()-startedAt)/1000)+" 秒";
  }
  tick();
  var tickTimer=setInterval(tick,1000);
  var controller=window.AbortController?new AbortController():null;
  var timeoutId=controller?setTimeout(function(){controller.abort()},120000):null;
  try{
    if(!window.JingyeAI)throw new Error("AI 模組尚未載入");
    var data=await window.JingyeAI.call("analyze",{kind:entry.kind,context:fullContext,options:q.options,
      answer:q.answer,picked:picked},controller?controller.signal:undefined);
    if(!data||data.error||typeof data.analysis!=="string"||!data.analysis.trim())
      throw new Error("analyze backend error");
    entry.analysis=data.analysis.trim();
    entry.analysisTs=Date.now();
    if(entry.kind&&entry.kind.indexOf("cap-")===0)saveCapPractice();else savePractice();
    renderAnalysisText(result,entry.analysis);
    status.hidden=true;status.textContent="";
    btn.textContent="重新分析";
  }catch(err){
    status.hidden=false;
    status.textContent="錯題分析需要連上公開網站的 AI 後端，請在公開網站開啟這一頁再試一次。上面的四選項中譯與解析仍可先看。";
    btn.textContent=originalLabel;
  }finally{
    clearInterval(tickTimer);
    if(timeoutId)clearTimeout(timeoutId);
    btn.disabled=false;
  }
}
$("wrongbook-clear").addEventListener("click",function(){
  $("wrongbook-clear-msg").hidden=true;
  var box=$("wrongbook-clear-confirm");
  box.hidden=false;
  box.scrollIntoView({behavior:"smooth",block:"nearest"});
});
$("wrongbook-clear-no").addEventListener("click",function(){
  $("wrongbook-clear-confirm").hidden=true;
});
$("wrongbook-clear-yes").addEventListener("click",function(){
  practiceStore={done:{},wrong:{},log:[]};
  capPracticeStore={done:{},wrong:{},log:[]};
  try{window.localStorage.removeItem(PRACTICE_KEY);}catch(e){}
  try{window.localStorage.removeItem(CAP_PRACTICE_KEY);}catch(e){}
  $("wrongbook-clear-confirm").hidden=true;
  $("vocab-past-msg").hidden=true;
  $("cloze-msg").hidden=true;
  $("cap-vocab-msg").hidden=true;
  $("cap-cloze-msg").hidden=true;
  refreshPracticeUI();
  refreshCapPracticeUI();
  var msg=$("wrongbook-clear-msg");
  msg.textContent="紀錄已清除：這台裝置上的練習進度、錯題本與已存的錯題分析都已清掉，可以重新開始練習。";
  msg.hidden=false;
});
function renderWrongbook(){
  var log=practiceStore.log;
  var correct=log.filter(function(e){return e.correct}).length;
  var rate=log.length?Math.round(correct/log.length*100):null;
  var capLog=capPracticeStore.log;
  var capCorrect=capLog.filter(function(e){return e.correct}).length;
  var capRate=capLog.length?Math.round(capCorrect/capLog.length*100):null;
  var vWrong=wrongEntries("vocab"),cWrong=wrongEntries("cloze");
  var capVWrong=capWrongEntries("cap-vocab"),capCWrong=capWrongEntries("cap-cloze");
  $("wrongbook-stats").textContent="學測累計作答 "+log.length+" 題｜學測答對率 "+
    (rate===null?"—":rate+"%")+"｜學測錯題 "+(vWrong.length+cWrong.length)+
    " 題（詞彙 "+vWrong.length+" 題、克漏字 "+cWrong.length+" 格）｜會考累計作答 "+
    capLog.length+" 題｜會考答對率 "+(capRate===null?"—":capRate+"%")+
    "｜會考錯題 "+(capVWrong.length+capCWrong.length)+
    " 題（單題 "+capVWrong.length+" 題、克漏字 "+capCWrong.length+" 格）";
  var vb=$("wrongbook-vocab-btn"),cb=$("wrongbook-cloze-btn");
  vb.disabled=vWrong.length===0;
  vb.textContent=vWrong.length?"詞彙錯題重測（"+vWrong.length+" 題）":"詞彙錯題重測（目前無錯題）";
  cb.disabled=cWrong.length===0;
  cb.textContent=cWrong.length?"克漏字錯題重測（"+cWrong.length+" 格）":"克漏字錯題重測（目前無錯題）";
  var capVb=$("wrongbook-cap-vocab-btn"),capCb=$("wrongbook-cap-cloze-btn");
  capVb.disabled=capVWrong.length===0;
  capVb.textContent=capVWrong.length?"會考單題錯題重測（"+capVWrong.length+" 題）":"會考單題錯題重測（目前無錯題）";
  capCb.disabled=capCWrong.length===0;
  capCb.textContent=capCWrong.length?"會考克漏字錯題重測（"+capCWrong.length+" 格）":"會考克漏字錯題重測（目前無錯題）";
  var clearBtn=$("wrongbook-clear");
  var hasRecords=log.length>0||Object.keys(practiceStore.wrong).length>0||
    Object.keys(practiceStore.done).length>0||capLog.length>0||
    Object.keys(capPracticeStore.wrong).length>0||
    Object.keys(capPracticeStore.done).length>0;
  clearBtn.disabled=!hasRecords;
  clearBtn.textContent=hasRecords?"清除紀錄":"清除紀錄（目前無紀錄）";
  var list=$("wrongbook-list");list.innerHTML="";
  var letters=["A","B","C","D"];
  if(!vWrong.length&&!cWrong.length&&!capVWrong.length&&!capCWrong.length){
    var empty=document.createElement("p");
    empty.className="vocab-summary-note";
    empty.textContent="目前錯題本是空的。開始練習後，答錯的題目會自動收進這裡。";
    list.appendChild(empty);return;
  }
  function appendWrongItem(entry){
    var q=null,context="",fullContext="",imgSrc=null,imgClass="cap-qimg";
    if(entry.kind==="vocab"){
      q=findBankVocab(entry.id)||entry.snapshot;
      if(q){context=q.sentence;fullContext=q.sentence;}
    }else if(entry.kind==="cap-vocab"){
      q=findCapBankVocab(entry.id);
      if(q){context=q.sentence;fullContext=q.sentence;
        if(q.pic&&q.img)imgSrc=q.img;}
    }else if(entry.kind==="cap-cloze"){
      var capFound=findCapBankCloze(entry.id);
      if(capFound){q=capClozeQuestionObject(capFound.passage,capFound.question);
        context=clozeExcerpt(capFound.passage,capFound.question.qno);
        fullContext=capFound.passage.text;
        if(capFound.passage.img){imgSrc=capFound.passage.img;imgClass="cap-passage-img";}}
    }else{
      var found=findBankCloze(entry.id);
      if(found){q=clozeQuestionObject(found.passage,found.question);
        context=clozeExcerpt(found.passage,found.question.qno);
        fullContext=found.passage.text;}
    }
    if(!q)return;
    var item=document.createElement("div");
    item.className="vocab-review-item is-wrong";
    var details=document.createElement("details");
    var head=document.createElement("summary");
    var mark=document.createElement("span");mark.className="mark-no";mark.textContent="✗ ";
    head.appendChild(mark);
    head.appendChild(document.createTextNode(
      (entry.kind==="vocab"?"詞彙":entry.kind==="cap-vocab"?"會考單題":
       entry.kind==="cap-cloze"?"會考克漏字":"克漏字")+"｜"+(q.label||"AI 仿學測練習題")+"・"+
      (q.word||q.options[q.answer])+(q.meaning?"（"+q.meaning+"）":"")));
    details.appendChild(head);
    var body=document.createElement("div");body.className="vocab-review-body";
    if(imgSrc){
      var qImg=document.createElement("img");
      qImg.className=imgClass;qImg.src=imgSrc;qImg.alt="題目圖片";
      body.appendChild(qImg);
      if(imgClass==="cap-passage-img"){
        var imgNote=document.createElement("p");
        imgNote.className="cap-img-note";imgNote.textContent="需看原卷圖表作答";
        body.appendChild(imgNote);
      }
    }
    var sent=document.createElement("p");sent.className="sentence";sent.textContent=context;
    body.appendChild(sent);
    if(typeof entry.choice==="number"&&q.options[entry.choice]){
      var yours=document.createElement("p");
      yours.textContent="你上次的答案：("+letters[entry.choice]+") "+q.options[entry.choice];
      body.appendChild(yours);
    }
    var right=document.createElement("p");
    right.textContent="正確答案：("+letters[q.answer]+") "+q.options[q.answer];
    body.appendChild(right);
    var zhBox=document.createElement("div");
    renderOptionsZh(zhBox,q,entry.choice);
    body.appendChild(zhBox);
    if(q.explanation){var ex=document.createElement("p");ex.textContent=q.explanation;body.appendChild(ex);}
    var analysisBox=document.createElement("div");analysisBox.className="wrong-analysis";
    var analysisResult=document.createElement("div");
    var analysisStatus=document.createElement("p");
    analysisStatus.className="analysis-status";analysisStatus.hidden=true;
    analysisStatus.setAttribute("aria-live","polite");
    var analysisBtn=document.createElement("button");
    analysisBtn.type="button";analysisBtn.className="btn btn-navy";
    if(typeof entry.analysis==="string"&&entry.analysis.trim()){
      renderAnalysisText(analysisResult,entry.analysis);
      analysisBtn.textContent="重新分析";
    }else{
      analysisBtn.textContent="錯題分析";
    }
    analysisBtn.addEventListener("click",function(){
      runWrongAnalysis(entry,q,fullContext,analysisBtn,analysisStatus,analysisResult);
    });
    analysisBox.appendChild(analysisResult);
    analysisBox.appendChild(analysisStatus);
    analysisBox.appendChild(analysisBtn);
    body.appendChild(analysisBox);
    details.appendChild(body);item.appendChild(details);list.appendChild(item);
  }
  function appendWrongGroup(title,entries,emptyText){
    var head=document.createElement("h3");
    head.className="wrongbook-group-title";head.textContent=title;
    list.appendChild(head);
    if(!entries.length){
      var none=document.createElement("p");
      none.className="vocab-summary-note";none.textContent=emptyText;
      list.appendChild(none);return;
    }
    entries.forEach(appendWrongItem);
  }
  appendWrongGroup("學測錯題",vWrong.concat(cWrong),"目前沒有學測錯題。");
  appendWrongGroup("會考錯題",capVWrong.concat(capCWrong),"目前沒有會考錯題。");
}

/* ---------- 學測詞彙題練習（歷屆原題＋同站後端 POST /api/vocab；連不上時提供示範題） ---------- */
var VOCAB_DEMO=[
 {sentence:"Although the medicine tasted bitter, the patient was ______ to stop taking it because it was clearly helping her recover.",
  options:["eager","reluctant","careless","familiar"],answer:1,word:"reluctant",meaning:"不情願的；勉強的",level:"第 4 級",
  options_zh:["渴望的","不情願的；勉強的","粗心的","熟悉的"],explanation:"句意是：藥雖然苦，但因為確實幫助她康復，她不願意停藥。reluctant 表示「不情願的」，符合前後轉折；eager 是「渴望的」，意思相反；careless 是「粗心的」、familiar 是「熟悉的」，都與句意不合。"},
 {sentence:"The new bridge was designed to ______ the heavy traffic between the two cities, especially during rush hour.",
  options:["abandon","announce","accommodate","avoid"],answer:2,word:"accommodate",meaning:"容納；承載",level:"第 5 級",
  options_zh:["放棄；拋棄","宣布","容納；承載","避免"],explanation:"橋梁的設計目的是承載兩座城市之間的大量車流，accommodate 在此表示「容納、承載」。abandon 是「放棄」、announce 是「宣布」、avoid 是「避免」，都不能表達橋梁承載車流的功能。"},
 {sentence:"Regular exercise can ______ the risk of heart disease and help people maintain a healthy weight.",
  options:["raise","ignore","create","reduce"],answer:3,word:"reduce",meaning:"減少；降低",level:"第 2 級",
  options_zh:["提高","忽視","造成","減少；降低"],explanation:"規律運動能降低心臟病風險，reduce 是「減少、降低」。raise 是「提高」，與運動的健康效果相反；create 是「造成」、ignore 是「忽視」，皆不合句意。"},
 {sentence:"The manager gave a ______ explanation of the new policy so that every employee understood exactly what to do.",
  options:["thorough","vague","confusing","careless"],answer:0,word:"thorough",meaning:"徹底的；詳盡的",level:"第 4 級",
  options_zh:["徹底的；詳盡的","模糊的","令人困惑的","粗心的"],explanation:"經理把新政策說明得很詳盡，所以每位員工都確切知道該做什麼，thorough 表示「徹底的、詳盡的」。vague 是「模糊的」、confusing 是「令人困惑的」、careless 是「粗心的」，都與後半句的結果矛盾。"},
 {sentence:"After months of careful research, the scientists finally ______ that the new material could store more energy than expected.",
  options:["pretended","complained","concluded","hesitated"],answer:2,word:"conclude",meaning:"得出結論",level:"第 3 級",
  options_zh:["假裝","抱怨","得出結論","猶豫"],explanation:"經過數月仔細研究，科學家最後得出結論，conclude 表示「得出結論」，後面可接 that 子句。pretend 是「假裝」、complain 是「抱怨」、hesitate 是「猶豫」，都不符合研究後發表發現的語境。"}
];
var vocabState={questions:[],answers:[],index:0,demo:false,loading:false,mode:"ai",range:""};
var vocabSettings={count:10,level:"mixed"};
document.querySelectorAll("[data-vocab-mode]").forEach(function(btn){
  btn.addEventListener("click",function(){
    var mode=btn.getAttribute("data-vocab-mode");
    document.querySelectorAll("[data-vocab-mode]").forEach(function(b){
      b.setAttribute("aria-pressed",b===btn?"true":"false");
    });
    $("vocab-past-panel").hidden=mode!=="past";
    $("vocab-ai-panel").hidden=mode!=="ai";
  });
});
$("vocab-range").addEventListener("change",function(){$("vocab-past-msg").hidden=true;refreshPracticeUI()});
$("cloze-range").addEventListener("change",function(){$("cloze-msg").hidden=true;refreshPracticeUI()});
function twoStepReset(btn,label,fn){
  if(btn.getAttribute("data-armed")==="1"){
    btn.removeAttribute("data-armed");btn.textContent=label;fn();return;
  }
  btn.setAttribute("data-armed","1");
  btn.textContent="確定要重新開始？再按一次";
  setTimeout(function(){
    if(btn.getAttribute("data-armed")==="1"){btn.removeAttribute("data-armed");btn.textContent=label;}
  },4000);
}
$("vocab-past-reset").addEventListener("click",function(){
  twoStepReset(this,"重新開始本範圍",function(){
    var range=$("vocab-range").value;
    vocabRangeQuestions(range).forEach(function(q){delete practiceStore.done[q.id]});
    savePractice();refreshPracticeUI();
    var msg=$("vocab-past-msg");
    msg.textContent="已重新開始「"+rangeLabel(range)+"」：這個範圍的題目會從第一題依序再出一次。錯題本與累計紀錄保留不動。";
    msg.hidden=false;
  });
});
$("cloze-reset").addEventListener("click",function(){
  twoStepReset(this,"重新開始本範圍",function(){
    var range=$("cloze-range").value;
    clozeRangePassages(range).forEach(function(passage){
      passage.questions.forEach(function(q){delete practiceStore.done[clozeId(passage.year,q.qno)]});
    });
    savePractice();refreshPracticeUI();
    var msg=$("cloze-msg");
    msg.textContent="已重新開始「"+rangeLabel(range)+"」：這個範圍的篇章會從第一篇依序再出一次。錯題本與累計紀錄保留不動。";
    msg.hidden=false;
  });
});
function vocabLevelText(level){
  if(level===null||level===undefined)return "";
  var s=String(level).trim();
  if(!s)return "";
  if(/^\d+$/.test(s))return "第 "+s+" 級";
  return s;
}
function vocabWordLine(q){
  var word=q.word||q.options[q.answer]||"";
  var parts=[];
  if(word)parts.push(word);
  if(q.meaning)parts.push("（"+q.meaning+"）");
  var lv=vocabLevelText(q.level);
  return {word:word,rest:parts.slice(1).join("")+(lv?"・"+lv:"")};
}
document.querySelectorAll("[data-vocab-count]").forEach(function(btn){
  btn.addEventListener("click",function(){
    vocabSettings.count=parseInt(btn.getAttribute("data-vocab-count"),10)||10;
    document.querySelectorAll("[data-vocab-count]").forEach(function(b){
      b.setAttribute("aria-pressed",b===btn?"true":"false");
    });
  });
});
document.querySelectorAll("[data-vocab-level]").forEach(function(btn){
  btn.addEventListener("click",function(){
    vocabSettings.level=btn.getAttribute("data-vocab-level")||"mixed";
    document.querySelectorAll("[data-vocab-level]").forEach(function(b){
      b.setAttribute("aria-pressed",b===btn?"true":"false");
    });
  });
});
function vocabSanitize(list){
  if(!Array.isArray(list))return [];
  var out=[];
  list.forEach(function(q){
    if(!q||typeof q.sentence!=="string"||!q.sentence.trim())return;
    if(!Array.isArray(q.options)||q.options.length!==4)return;
    var options=q.options.map(function(o){return String(o===null||o===undefined?"":o).trim()});
    if(options.some(function(o){return !o}))return;
    var answer=typeof q.answer==="number"?q.answer:parseInt(q.answer,10);
    if(!(answer>=0&&answer<=3))return;
    out.push({sentence:q.sentence.trim(),options:options,answer:answer,
      word:String(q.word||"").trim(),meaning:String(q.meaning||"").trim(),
      level:q.level,explanation:String(q.explanation||"").trim(),
      options_zh:(Array.isArray(q.options_zh)&&q.options_zh.length===4)
        ?q.options_zh.map(function(z){return String(z||"").trim()}):null,
      id:q.id||null,kind:q.kind||"vocab",year:q.year||null,qno:q.qno||null,label:q.label||""});
  });
  return out;
}
function vocabBegin(questions,demo,mode,range){
  vocabState.questions=questions;
  vocabState.answers=questions.map(function(){return null});
  vocabState.index=0;
  vocabState.demo=!!demo;
  vocabState.mode=mode||(demo?"demo":"ai");
  vocabState.range=range||"";
  $("vocab-setup").hidden=true;
  $("vocab-summary").hidden=true;
  $("vocab-quiz").hidden=false;
  $("vocab-demo-badge").hidden=!demo;
  vocabRenderQuestion();
  $("vocab-tool").scrollIntoView({behavior:"smooth",block:"start"});
}
function vocabRenderQuestion(){
  var q=vocabState.questions[vocabState.index];
  var total=vocabState.questions.length;
  $("vocab-progress").textContent="第 "+(vocabState.index+1)+" / "+total+" 題";
  $("vocab-fill").style.width=(vocabState.index/total*100)+"%";
  $("vocab-sentence").textContent=q.sentence;
  var badge=$("vocab-quiz-badge");
  var badgeText=q.label||(vocabState.mode==="wrong"?"錯題重測":vocabState.mode==="ai"?"AI 仿學測練習題":"");
  badge.textContent=badgeText;badge.hidden=!badgeText;
  $("vocab-explain").hidden=true;
  var next=$("vocab-next");
  next.hidden=true;
  next.textContent=vocabState.index===total-1?"查看成績":"下一題";
  var box=$("vocab-options");
  box.innerHTML="";
  var letters=["A","B","C","D"];
  q.options.forEach(function(opt,i){
    var btn=document.createElement("button");
    btn.type="button";btn.className="vocab-option";
    var letter=document.createElement("span");letter.className="letter";letter.textContent=letters[i];
    var text=document.createElement("span");text.textContent=opt;
    btn.appendChild(letter);btn.appendChild(text);
    btn.addEventListener("click",function(){vocabAnswer(i)});
    box.appendChild(btn);
  });
}
function vocabAnswer(choice){
  if(vocabState.answers[vocabState.index]!==null)return;
  var q=vocabState.questions[vocabState.index];
  vocabState.answers[vocabState.index]=choice;
  var buttons=$("vocab-options").querySelectorAll(".vocab-option");
  buttons.forEach(function(btn,i){
    btn.disabled=true;
    if(i===q.answer)btn.classList.add("is-correct");
    else if(i===choice)btn.classList.add("is-wrong");
  });
  var total=vocabState.questions.length;
  $("vocab-fill").style.width=((vocabState.index+1)/total*100)+"%";
  var correct=choice===q.answer;
  if(vocabState.mode!=="demo"){
    var qid=q.id||aiQuestionId(q);
    recordAnswer({id:qid,kind:"vocab",mode:vocabState.mode,range:vocabState.range,
      correct:correct,choice:choice,year:q.year,qno:q.qno,
      snapshot:q.id?null:{id:qid,kind:"vocab",label:"AI 仿學測練習題",sentence:q.sentence,
        options:q.options,answer:q.answer,word:q.word,meaning:q.meaning,
        options_zh:q.options_zh,explanation:q.explanation}});
  }
  var verdict=$("vocab-verdict");
  verdict.className="vocab-verdict "+(correct?"ok":"no");
  verdict.textContent=correct
    ?("答對了！"+(vocabState.mode==="wrong"?"已訂正，這題已移出錯題本。":""))
    :"答錯了，正確答案是 ("+["A","B","C","D"][q.answer]+") "+q.options[q.answer]+"。這題已收進錯題本。";
  var line=vocabWordLine(q);
  var wordEl=$("vocab-word");
  wordEl.innerHTML="";
  wordEl.appendChild(document.createTextNode("目標單字："));
  var wordSpan=document.createElement("span");wordSpan.className="word";wordSpan.textContent=line.word;
  wordEl.appendChild(wordSpan);
  wordEl.appendChild(document.createTextNode(line.rest));
  renderOptionsZh($("vocab-options-zh"),q,choice);
  $("vocab-explanation").textContent=q.explanation||"";
  $("vocab-explain").hidden=false;
  var next=$("vocab-next");
  next.hidden=false;
  next.focus();
}
$("vocab-next").addEventListener("click",function(){
  if(vocabState.answers[vocabState.index]===null)return;
  if(vocabState.index<vocabState.questions.length-1){
    vocabState.index++;
    vocabRenderQuestion();
    $("vocab-tool").scrollIntoView({behavior:"smooth",block:"start"});
  }else{
    vocabShowSummary();
  }
});
function vocabShowSummary(){
  var questions=vocabState.questions,answers=vocabState.answers;
  var correctCount=questions.filter(function(q,i){return answers[i]===q.answer}).length;
  $("vocab-quiz").hidden=true;
  $("vocab-summary").hidden=false;
  $("vocab-score").innerHTML="";
  $("vocab-score").appendChild(document.createTextNode("答對 "+correctCount));
  var small=document.createElement("small");
  small.textContent=" / "+questions.length+" 題";
  $("vocab-score").appendChild(small);
  $("vocab-summary-badge").hidden=!vocabState.demo;
  var againBtn=$("vocab-again");
  againBtn.hidden=false;
  if(vocabState.mode==="past"){
    var vp=vocabProgress(vocabState.range);
    $("vocab-summary-note").textContent="範圍「"+rangeLabel(vocabState.range)+"」進度：本範圍共 "+
      vp.total+" 題｜已練 "+vp.done+" 題｜還剩 "+vp.left+" 題。"+
      (vp.left===0?"這個範圍練完了，可以改練錯題，或回到設定重新開始本範圍。":"按下方按鍵接著練下一組未練的題目。");
    againBtn.textContent=vp.left===0?"回到練習設定":"繼續下一組未練（"+Math.min(5,vp.left)+" 題）";
  }else if(vocabState.mode==="wrong"){
    var leftWrong=wrongEntries("vocab").length;
    $("vocab-summary-note").textContent="答對的題目已標記「已訂正」並移出錯題本；錯題本還剩 "+leftWrong+" 題詞彙錯題。";
    againBtn.textContent=leftWrong?"再練錯題（"+leftWrong+" 題）":"回到練習設定";
  }else{
    $("vocab-summary-note").textContent=vocabState.demo
      ?"本組為示範題。按「再練一組」會連上公開網站的 AI 後端出新題；錯題可展開重看解析，也可以直接複習錯題。"
      :"錯題可展開重看解析，也可以直接複習錯題，或再練一組新題；答錯的題目已存進「我的錯題本」。";
    againBtn.textContent="再練一組";
  }
  var list=$("vocab-review-list");
  list.innerHTML="";
  var letters=["A","B","C","D"];
  questions.forEach(function(q,i){
    var ok=answers[i]===q.answer;
    var line=vocabWordLine(q);
    var item=document.createElement("div");
    item.className="vocab-review-item"+(ok?"":" is-wrong");
    var head=document.createElement(ok?"p":"summary");
    var mark=document.createElement("span");
    mark.className=ok?"mark-ok":"mark-no";
    mark.textContent=ok?"✓ ":"✗ ";
    head.appendChild(mark);
    head.appendChild(document.createTextNode(
      "第 "+(i+1)+" 題"+(q.label?"・"+q.label:"")+"・"+line.word+line.rest+
      (ok?(vocabState.mode==="wrong"?"（答對，已訂正）":"（答對）"):"（答錯，展開看解析）")));
    if(ok){
      item.appendChild(head);
      var sent=document.createElement("p");
      sent.className="vocab-review-body";
      sent.textContent=q.sentence;
      item.appendChild(sent);
    }else{
      var details=document.createElement("details");
      details.appendChild(head);
      var body=document.createElement("div");
      body.className="vocab-review-body";
      var sentence=document.createElement("p");
      sentence.className="sentence";sentence.textContent=q.sentence;
      var yours=document.createElement("p");
      yours.textContent="你的答案：("+letters[answers[i]]+") "+q.options[answers[i]];
      var right=document.createElement("p");
      right.textContent="正確答案：("+letters[q.answer]+") "+q.options[q.answer];
      var wordP=document.createElement("p");
      wordP.className="vocab-word";
      wordP.textContent="目標單字："+line.word+line.rest;
      var explain=document.createElement("p");
      explain.textContent=q.explanation||"";
      body.appendChild(sentence);body.appendChild(yours);body.appendChild(right);
      body.appendChild(wordP);
      var zhBox=document.createElement("div");
      renderOptionsZh(zhBox,q,answers[i]);
      body.appendChild(zhBox);
      body.appendChild(explain);
      details.appendChild(body);
      item.appendChild(details);
    }
    list.appendChild(item);
  });
  var wrongCount=questions.length-correctCount;
  var reviewBtn=$("vocab-review");
  reviewBtn.hidden=wrongCount===0;
  reviewBtn.textContent="複習錯題（"+wrongCount+" 題）";
  $("vocab-tool").scrollIntoView({behavior:"smooth",block:"start"});
}
async function vocabStart(){
  if(vocabState.loading)return;
  vocabState.loading=true;
  $("vocab-summary").hidden=true;
  $("vocab-quiz").hidden=true;
  $("vocab-setup").hidden=false;
  $("vocab-fallback").hidden=true;
  var status=$("vocab-status"),startBtn=$("vocab-start");
  var startedAt=Date.now();
  function tick(){
    status.textContent="AI 出題中…已等待 "+Math.floor((Date.now()-startedAt)/1000)+" 秒";
  }
  status.hidden=false;tick();
  var tickTimer=setInterval(tick,1000);
  startBtn.disabled=true;
  var controller=window.AbortController?new AbortController():null;
  var timeoutId=controller?setTimeout(function(){controller.abort()},180000):null;
  try{
    if(!window.JingyeAI)throw new Error("AI 模組尚未載入");
    var data=await window.JingyeAI.call("vocab",{count:vocabSettings.count,level:vocabSettings.level},
      controller?controller.signal:undefined);
    if(!data||data.error)throw new Error("vocab backend error");
    var questions=vocabSanitize(data.questions);
    if(!questions.length)throw new Error("vocab backend returned no questions");
    status.hidden=true;
    vocabBegin(questions,false);
  }catch(err){
    status.hidden=true;
    $("vocab-fallback").hidden=false;
  }finally{
    clearInterval(tickTimer);
    if(timeoutId)clearTimeout(timeoutId);
    startBtn.disabled=false;
    vocabState.loading=false;
  }
}
function startPastVocab(range){
  var next=vocabRangeQuestions(range).filter(function(q){return !practiceStore.done[q.id]}).slice(0,5);
  if(!next.length){
    $("vocab-summary").hidden=true;$("vocab-quiz").hidden=true;$("vocab-setup").hidden=false;
    var msg=$("vocab-past-msg");
    msg.textContent="「"+rangeLabel(range)+"」這個範圍練完了。可以改練錯題，或按「重新開始本範圍」從頭再練一次。";
    msg.hidden=false;refreshPracticeUI();
    $("vocab-tool").scrollIntoView({behavior:"smooth",block:"start"});
    return;
  }
  $("vocab-past-msg").hidden=true;
  vocabBegin(next,false,"past",range);
}
function startVocabWrong(){
  var questions=wrongEntries("vocab").map(function(entry){
    return findBankVocab(entry.id)||entry.snapshot;
  }).filter(function(q){return !!q});
  if(!questions.length)return;
  vocabBegin(questions,false,"wrong","");
}
$("vocab-past-start").addEventListener("click",function(){startPastVocab($("vocab-range").value)});
$("vocab-past-wrong").addEventListener("click",startVocabWrong);
$("wrongbook-vocab-btn").addEventListener("click",startVocabWrong);
$("vocab-start").addEventListener("click",vocabStart);
$("vocab-again").addEventListener("click",function(){
  if(vocabState.mode==="past"){
    if(vocabProgress(vocabState.range).left===0){$("vocab-back").click();return;}
    startPastVocab(vocabState.range);
  }else if(vocabState.mode==="wrong"){
    if(wrongEntries("vocab").length)startVocabWrong();
    else $("vocab-back").click();
  }else vocabStart();
});
$("vocab-demo").addEventListener("click",function(){
  vocabBegin(vocabSanitize(JSON.parse(JSON.stringify(VOCAB_DEMO))),true);
});
$("vocab-review").addEventListener("click",function(){
  var wrong=vocabState.questions.filter(function(q,i){
    return vocabState.answers[i]!==q.answer;
  });
  if(wrong.length)vocabBegin(wrong,vocabState.demo,vocabState.demo?"demo":"wrong","");
});
$("vocab-back").addEventListener("click",function(){
  $("vocab-summary").hidden=true;
  $("vocab-quiz").hidden=true;
  $("vocab-setup").hidden=false;
  refreshPracticeUI();
  $("vocab-tool").scrollIntoView({behavior:"smooth",block:"start"});
});


/* ---------- 學測克漏字練習（歷屆綜合測驗，一次一篇 5 格，依序推進） ---------- */
var clozeState={items:[],answers:[],index:0,mode:"past",range:""};
function clozeBegin(items,mode,range){
  clozeState.items=items;
  clozeState.answers=items.map(function(){return null});
  clozeState.index=0;
  clozeState.mode=mode;clozeState.range=range||"";
  $("cloze-setup").hidden=true;
  $("cloze-summary").hidden=true;
  $("cloze-quiz").hidden=false;
  clozeRender();
  $("cloze-tool").scrollIntoView({behavior:"smooth",block:"start"});
}
function clozeRenderPassage(){
  var item=clozeState.items[clozeState.index];
  var passage=item.passage;
  var status={};
  clozeState.items.forEach(function(it,i){
    if(it.passage===passage&&clozeState.answers[i]!==null)
      status[it.question.qno]=it.question.options[it.question.answer];
  });
  var html=passage.text.split(/\n\s*\n/).map(function(para){
    return "<p>"+esc(para).replace(/〔(\d+)〕______/g,function(m,n){
      var qno=parseInt(n,10);
      if(status[qno])return '<span class="cloze-blank filled">'+esc(status[qno])+"</span>";
      var cur=qno===item.question.qno;
      return '<span class="cloze-blank'+(cur?" current":"")+'">〔'+n+"〕</span>";
    })+"</p>";
  }).join("");
  $("cloze-passage").innerHTML=html;
}
function clozeRender(){
  var item=clozeState.items[clozeState.index];
  var q=clozeQuestionObject(item.passage,item.question);
  var total=clozeState.items.length;
  $("cloze-progress").textContent="第 "+(clozeState.index+1)+" / "+total+" 格";
  $("cloze-fill").style.width=(clozeState.index/total*100)+"%";
  var badge=$("cloze-badge");
  badge.textContent=item.passage.year+" 年克漏字（第 "+item.passage.qnos[0]+"–"+
    item.passage.qnos[item.passage.qnos.length-1]+" 格）"+
    (clozeState.mode==="wrong"?"・錯題重測":"");
  badge.hidden=false;
  clozeRenderPassage();
  $("cloze-blank-label").textContent="請選出第 〔"+item.question.qno+"〕 格最適合的答案：";
  $("cloze-explain").hidden=true;
  var next=$("cloze-next");
  next.hidden=true;
  next.textContent=clozeState.index===total-1?"查看成績":"下一格";
  var box=$("cloze-options");box.innerHTML="";
  var letters=["A","B","C","D"];
  q.options.forEach(function(opt,i){
    var btn=document.createElement("button");
    btn.type="button";btn.className="vocab-option";
    var letter=document.createElement("span");letter.className="letter";letter.textContent=letters[i];
    var text=document.createElement("span");text.textContent=opt;
    btn.appendChild(letter);btn.appendChild(text);
    btn.addEventListener("click",function(){clozeAnswer(i)});
    box.appendChild(btn);
  });
}
function clozeAnswer(choice){
  if(clozeState.answers[clozeState.index]!==null)return;
  var item=clozeState.items[clozeState.index];
  var q=clozeQuestionObject(item.passage,item.question);
  clozeState.answers[clozeState.index]=choice;
  var buttons=$("cloze-options").querySelectorAll(".vocab-option");
  buttons.forEach(function(btn,i){
    btn.disabled=true;
    if(i===q.answer)btn.classList.add("is-correct");
    else if(i===choice)btn.classList.add("is-wrong");
  });
  var total=clozeState.items.length;
  $("cloze-fill").style.width=((clozeState.index+1)/total*100)+"%";
  clozeRenderPassage();
  var correct=choice===q.answer;
  recordAnswer({id:q.id,kind:"cloze",mode:clozeState.mode,range:clozeState.range,
    correct:correct,choice:choice,year:q.year,qno:q.qno,snapshot:null});
  var verdict=$("cloze-verdict");
  verdict.className="vocab-verdict "+(correct?"ok":"no");
  verdict.textContent=correct
    ?("答對了！"+(clozeState.mode==="wrong"?"已訂正，這格已移出錯題本。":""))
    :"答錯了，正確答案是 ("+["A","B","C","D"][q.answer]+") "+q.options[q.answer]+"。這格已收進錯題本。";
  var wordEl=$("cloze-word");wordEl.innerHTML="";
  wordEl.appendChild(document.createTextNode("正解："));
  var wordSpan=document.createElement("span");wordSpan.className="word";wordSpan.textContent=q.word;
  wordEl.appendChild(wordSpan);
  wordEl.appendChild(document.createTextNode(q.meaning?"（"+q.meaning+"）":""));
  renderOptionsZh($("cloze-options-zh"),q,choice);
  $("cloze-explanation").textContent=q.explanation||"";
  $("cloze-explain").hidden=false;
  var next=$("cloze-next");next.hidden=false;next.focus();
}
$("cloze-next").addEventListener("click",function(){
  if(clozeState.answers[clozeState.index]===null)return;
  if(clozeState.index<clozeState.items.length-1){
    clozeState.index++;clozeRender();
    $("cloze-tool").scrollIntoView({behavior:"smooth",block:"start"});
  }else clozeShowSummary();
});
function clozeShowSummary(){
  var items=clozeState.items,answers=clozeState.answers;
  var correctCount=items.filter(function(it,i){return answers[i]===it.question.answer}).length;
  $("cloze-quiz").hidden=true;
  $("cloze-summary").hidden=false;
  $("cloze-score").innerHTML="";
  $("cloze-score").appendChild(document.createTextNode("答對 "+correctCount));
  var small=document.createElement("small");
  small.textContent=" / "+items.length+" 格";
  $("cloze-score").appendChild(small);
  var againBtn=$("cloze-again");
  if(clozeState.mode==="past"){
    var cp=clozeProgress(clozeState.range);
    $("cloze-summary-note").textContent="範圍「"+rangeLabel(clozeState.range)+"」進度：本範圍共 "+
      cp.totalPassages+" 篇 "+cp.totalBlanks+" 格｜已練 "+cp.donePassages+" 篇 "+cp.doneBlanks+
      " 格｜還剩 "+cp.leftPassages+" 篇 "+cp.leftBlanks+" 格。"+
      (cp.leftBlanks===0?"這個範圍練完了，可以改練錯題，或回到設定重新開始本範圍。":"按下方按鍵接著練下一篇未練的篇章。");
    againBtn.textContent=cp.leftBlanks===0?"回到練習設定":"繼續下一篇未練";
  }else{
    var leftWrong=wrongEntries("cloze").length;
    $("cloze-summary-note").textContent="答對的格已標記「已訂正」並移出錯題本；錯題本還剩 "+leftWrong+" 格克漏字錯題。";
    againBtn.textContent=leftWrong?"再練錯題（"+leftWrong+" 格）":"回到練習設定";
  }
  var list=$("cloze-review-list");list.innerHTML="";
  var letters=["A","B","C","D"];
  items.forEach(function(it,i){
    var q=clozeQuestionObject(it.passage,it.question);
    var ok=answers[i]===q.answer;
    var itemEl=document.createElement("div");
    itemEl.className="vocab-review-item"+(ok?"":" is-wrong");
    var head=document.createElement(ok?"p":"summary");
    var mark=document.createElement("span");
    mark.className=ok?"mark-ok":"mark-no";mark.textContent=ok?"✓ ":"✗ ";
    head.appendChild(mark);
    head.appendChild(document.createTextNode(q.label+"・"+q.word+
      (q.meaning?"（"+q.meaning+"）":"")+
      (ok?(clozeState.mode==="wrong"?"（答對，已訂正）":"（答對）"):"（答錯，展開看解析）")));
    if(ok){itemEl.appendChild(head);}
    else{
      var details=document.createElement("details");
      details.appendChild(head);
      var body=document.createElement("div");body.className="vocab-review-body";
      var sent=document.createElement("p");sent.className="sentence";
      sent.textContent=clozeExcerpt(it.passage,it.question.qno);
      var yours=document.createElement("p");
      yours.textContent="你的答案：("+letters[answers[i]]+") "+q.options[answers[i]];
      var right=document.createElement("p");
      right.textContent="正確答案：("+letters[q.answer]+") "+q.options[q.answer];
      var zhBox=document.createElement("div");
      renderOptionsZh(zhBox,q,answers[i]);
      var ex=document.createElement("p");ex.textContent=q.explanation||"";
      body.appendChild(sent);body.appendChild(yours);body.appendChild(right);
      body.appendChild(zhBox);body.appendChild(ex);
      details.appendChild(body);itemEl.appendChild(details);
    }
    list.appendChild(itemEl);
  });
  var wrongCount=items.length-correctCount;
  var reviewBtn=$("cloze-review");
  reviewBtn.hidden=wrongCount===0;
  reviewBtn.textContent="複習錯題（"+wrongCount+" 格）";
  refreshPracticeUI();
  $("cloze-tool").scrollIntoView({behavior:"smooth",block:"start"});
}
function startPastCloze(range){
  var passages=clozeRangePassages(range);
  for(var i=0;i<passages.length;i++){
    var passage=passages[i];
    var undone=passage.questions.filter(function(q){
      return !practiceStore.done[clozeId(passage.year,q.qno)];
    });
    if(undone.length){
      $("cloze-msg").hidden=true;
      clozeBegin(undone.map(function(q){return {passage:passage,question:q}}),"past",range);
      return;
    }
  }
  $("cloze-summary").hidden=true;$("cloze-quiz").hidden=true;$("cloze-setup").hidden=false;
  var msg=$("cloze-msg");
  msg.textContent="「"+rangeLabel(range)+"」這個範圍練完了。可以改練錯題，或按「重新開始本範圍」從頭再練一次。";
  msg.hidden=false;refreshPracticeUI();
  $("cloze-tool").scrollIntoView({behavior:"smooth",block:"start"});
}
function startClozeWrong(){
  var items=wrongEntries("cloze").map(function(entry){return findBankCloze(entry.id)})
    .filter(function(x){return !!x});
  if(!items.length)return;
  clozeBegin(items,"wrong","");
}
$("cloze-start").addEventListener("click",function(){startPastCloze($("cloze-range").value)});
$("cloze-wrong").addEventListener("click",startClozeWrong);
$("wrongbook-cloze-btn").addEventListener("click",startClozeWrong);
$("cloze-again").addEventListener("click",function(){
  if(clozeState.mode==="past"){
    if(clozeProgress(clozeState.range).leftBlanks===0){$("cloze-back").click();return;}
    startPastCloze(clozeState.range);
  }else{
    if(wrongEntries("cloze").length)startClozeWrong();
    else $("cloze-back").click();
  }
});
$("cloze-review").addEventListener("click",function(){
  var wrong=clozeState.items.filter(function(it,i){return clozeState.answers[i]!==it.question.answer});
  if(wrong.length)clozeBegin(wrong,"wrong","");
});
$("cloze-back").addEventListener("click",function(){
  $("cloze-summary").hidden=true;
  $("cloze-quiz").hidden=true;
  $("cloze-setup").hidden=false;
  refreshPracticeUI();
  $("cloze-tool").scrollIntoView({behavior:"smooth",block:"start"});
});
/* ---------- 會考單題練習（111–115 年第一大題，一次 5 題依序推進） ---------- */
var capVocabState={questions:[],answers:[],index:0,mode:"past",range:""};
function capVocabBegin(questions,mode,range){
  capVocabState.questions=questions;
  capVocabState.answers=questions.map(function(){return null});
  capVocabState.index=0;
  capVocabState.mode=mode;capVocabState.range=range||"";
  $("cap-vocab-setup").hidden=true;
  $("cap-vocab-summary").hidden=true;
  $("cap-vocab-quiz").hidden=false;
  capVocabRenderQuestion();
  $("cap-vocab-tool").scrollIntoView({behavior:"smooth",block:"start"});
}
function capVocabRenderQuestion(){
  var q=capVocabState.questions[capVocabState.index];
  var total=capVocabState.questions.length;
  $("cap-vocab-progress2").textContent="第 "+(capVocabState.index+1)+" / "+total+" 題";
  $("cap-vocab-fill").style.width=(capVocabState.index/total*100)+"%";
  var badge=$("cap-vocab-badge");
  badge.textContent=(q.label||"")+(capVocabState.mode==="wrong"?"・錯題重測":"");
  badge.hidden=!badge.textContent;
  var imgBox=$("cap-vocab-img");imgBox.innerHTML="";
  if(q.pic&&q.img){
    var img=document.createElement("img");
    img.className="cap-qimg";img.src=q.img;img.alt="題目圖片";
    imgBox.appendChild(img);
  }
  $("cap-vocab-sentence").textContent=q.sentence;
  $("cap-vocab-explain").hidden=true;
  var next=$("cap-vocab-next");
  next.hidden=true;
  next.textContent=capVocabState.index===total-1?"查看成績":"下一題";
  var box=$("cap-vocab-options");box.innerHTML="";
  var letters=["A","B","C","D"];
  q.options.forEach(function(opt,i){
    var btn=document.createElement("button");
    btn.type="button";btn.className="vocab-option";
    var letter=document.createElement("span");letter.className="letter";letter.textContent=letters[i];
    var text=document.createElement("span");text.textContent=opt;
    btn.appendChild(letter);btn.appendChild(text);
    btn.addEventListener("click",function(){capVocabAnswer(i)});
    box.appendChild(btn);
  });
}
function capVocabAnswer(choice){
  if(capVocabState.answers[capVocabState.index]!==null)return;
  var q=capVocabState.questions[capVocabState.index];
  capVocabState.answers[capVocabState.index]=choice;
  var buttons=$("cap-vocab-options").querySelectorAll(".vocab-option");
  buttons.forEach(function(btn,i){
    btn.disabled=true;
    if(i===q.answer)btn.classList.add("is-correct");
    else if(i===choice)btn.classList.add("is-wrong");
  });
  var total=capVocabState.questions.length;
  $("cap-vocab-fill").style.width=((capVocabState.index+1)/total*100)+"%";
  var correct=choice===q.answer;
  recordCapAnswer({id:q.id,kind:"cap-vocab",mode:capVocabState.mode,range:capVocabState.range,
    correct:correct,choice:choice,year:q.year,qno:q.qno,snapshot:null});
  var verdict=$("cap-vocab-verdict");
  verdict.className="vocab-verdict "+(correct?"ok":"no");
  verdict.textContent=correct
    ?("答對了！"+(capVocabState.mode==="wrong"?"已訂正，這題已移出錯題本。":""))
    :"答錯了，正確答案是 ("+["A","B","C","D"][q.answer]+") "+q.options[q.answer]+"。這題已收進錯題本。";
  var line=vocabWordLine(q);
  var wordEl=$("cap-vocab-word");wordEl.innerHTML="";
  wordEl.appendChild(document.createTextNode("正解："));
  var wordSpan=document.createElement("span");wordSpan.className="word";wordSpan.textContent=line.word;
  wordEl.appendChild(wordSpan);
  wordEl.appendChild(document.createTextNode(line.rest));
  renderOptionsZh($("cap-vocab-options-zh"),q,choice);
  $("cap-vocab-explanation").textContent=q.explanation||"";
  $("cap-vocab-explain").hidden=false;
  var next=$("cap-vocab-next");next.hidden=false;next.focus();
}
$("cap-vocab-next").addEventListener("click",function(){
  if(capVocabState.answers[capVocabState.index]===null)return;
  if(capVocabState.index<capVocabState.questions.length-1){
    capVocabState.index++;capVocabRenderQuestion();
    $("cap-vocab-tool").scrollIntoView({behavior:"smooth",block:"start"});
  }else capVocabShowSummary();
});
function capVocabShowSummary(){
  var questions=capVocabState.questions,answers=capVocabState.answers;
  var correctCount=questions.filter(function(q,i){return answers[i]===q.answer}).length;
  $("cap-vocab-quiz").hidden=true;
  $("cap-vocab-summary").hidden=false;
  $("cap-vocab-score").innerHTML="";
  $("cap-vocab-score").appendChild(document.createTextNode("答對 "+correctCount));
  var small=document.createElement("small");
  small.textContent=" / "+questions.length+" 題";
  $("cap-vocab-score").appendChild(small);
  var againBtn=$("cap-vocab-again");
  if(capVocabState.mode==="past"){
    var vp=capVocabProgress(capVocabState.range);
    $("cap-vocab-summary-note").textContent="範圍「"+rangeLabel(capVocabState.range)+"」進度：本範圍共 "+
      vp.total+" 題｜已練 "+vp.done+" 題｜還剩 "+vp.left+" 題。"+
      (vp.left===0?"這個範圍練完了，可以改練錯題，或回到設定重新開始本範圍。":"按下方按鍵接著練下一組未練的題目。");
    againBtn.textContent=vp.left===0?"回到練習設定":"再練一組（下一組 "+Math.min(5,vp.left)+" 題）";
  }else{
    var leftWrong=capWrongEntries("cap-vocab").length;
    $("cap-vocab-summary-note").textContent="答對的題目已標記「已訂正」並移出錯題本；錯題本還剩 "+leftWrong+" 題會考單題錯題。";
    againBtn.textContent=leftWrong?"再練錯題（"+leftWrong+" 題）":"回到練習設定";
  }
  var list=$("cap-vocab-review-list");list.innerHTML="";
  var letters=["A","B","C","D"];
  questions.forEach(function(q,i){
    var ok=answers[i]===q.answer;
    var line=vocabWordLine(q);
    var item=document.createElement("div");
    item.className="vocab-review-item"+(ok?"":" is-wrong");
    var head=document.createElement(ok?"p":"summary");
    var mark=document.createElement("span");
    mark.className=ok?"mark-ok":"mark-no";mark.textContent=ok?"✓ ":"✗ ";
    head.appendChild(mark);
    head.appendChild(document.createTextNode(
      "第 "+(i+1)+" 題"+(q.label?"・"+q.label:"")+"・"+line.word+line.rest+
      (ok?(capVocabState.mode==="wrong"?"（答對，已訂正）":"（答對）"):"（答錯，展開看解析）")));
    if(ok){
      item.appendChild(head);
      var sent=document.createElement("p");
      sent.className="vocab-review-body";sent.textContent=q.sentence;
      item.appendChild(sent);
    }else{
      var details=document.createElement("details");
      details.appendChild(head);
      var body=document.createElement("div");body.className="vocab-review-body";
      if(q.pic&&q.img){
        var img=document.createElement("img");
        img.className="cap-qimg";img.src=q.img;img.alt="題目圖片";
        body.appendChild(img);
      }
      var sentence=document.createElement("p");
      sentence.className="sentence";sentence.textContent=q.sentence;
      var yours=document.createElement("p");
      yours.textContent="你的答案：("+letters[answers[i]]+") "+q.options[answers[i]];
      var right=document.createElement("p");
      right.textContent="正確答案：("+letters[q.answer]+") "+q.options[q.answer];
      var wordP=document.createElement("p");
      wordP.className="vocab-word";wordP.textContent="正解："+line.word+line.rest;
      var explain=document.createElement("p");explain.textContent=q.explanation||"";
      body.appendChild(sentence);body.appendChild(yours);body.appendChild(right);
      body.appendChild(wordP);
      var zhBox=document.createElement("div");
      renderOptionsZh(zhBox,q,answers[i]);
      body.appendChild(zhBox);body.appendChild(explain);
      details.appendChild(body);item.appendChild(details);
    }
    list.appendChild(item);
  });
  var wrongCount=questions.length-correctCount;
  var reviewBtn=$("cap-vocab-review");
  reviewBtn.hidden=wrongCount===0;
  reviewBtn.textContent="複習錯題（"+wrongCount+" 題）";
  refreshCapPracticeUI();
  $("cap-vocab-tool").scrollIntoView({behavior:"smooth",block:"start"});
}
function startCapPastVocab(range){
  var next=capVocabRangeQuestions(range).filter(function(q){return !capPracticeStore.done[q.id]}).slice(0,5);
  if(!next.length){
    $("cap-vocab-summary").hidden=true;$("cap-vocab-quiz").hidden=true;$("cap-vocab-setup").hidden=false;
    var msg=$("cap-vocab-msg");
    msg.textContent="「"+rangeLabel(range)+"」這個範圍練完了。可以改練錯題，或按「重新開始本範圍」從頭再練一次。";
    msg.hidden=false;refreshCapPracticeUI();
    $("cap-vocab-tool").scrollIntoView({behavior:"smooth",block:"start"});
    return;
  }
  $("cap-vocab-msg").hidden=true;
  capVocabBegin(next,"past",range);
}
function startCapVocabWrong(){
  var questions=capWrongEntries("cap-vocab").map(function(entry){
    return findCapBankVocab(entry.id);
  }).filter(function(q){return !!q});
  if(!questions.length)return;
  capVocabBegin(questions,"wrong","");
}
$("cap-vocab-range").addEventListener("change",function(){$("cap-vocab-msg").hidden=true;refreshCapPracticeUI()});
$("cap-vocab-start").addEventListener("click",function(){startCapPastVocab($("cap-vocab-range").value)});
$("cap-vocab-wrong").addEventListener("click",startCapVocabWrong);
$("wrongbook-cap-vocab-btn").addEventListener("click",startCapVocabWrong);
$("cap-vocab-reset").addEventListener("click",function(){
  twoStepReset(this,"重新開始本範圍",function(){
    var range=$("cap-vocab-range").value;
    capVocabRangeQuestions(range).forEach(function(q){delete capPracticeStore.done[q.id]});
    saveCapPractice();refreshCapPracticeUI();
    var msg=$("cap-vocab-msg");
    msg.textContent="已重新開始「"+rangeLabel(range)+"」：這個範圍的題目會從第一題依序再出一次。錯題本與累計紀錄保留不動。";
    msg.hidden=false;
  });
});
$("cap-vocab-again").addEventListener("click",function(){
  if(capVocabState.mode==="past"){
    if(capVocabProgress(capVocabState.range).left===0){$("cap-vocab-back").click();return;}
    startCapPastVocab(capVocabState.range);
  }else{
    if(capWrongEntries("cap-vocab").length)startCapVocabWrong();
    else $("cap-vocab-back").click();
  }
});
$("cap-vocab-review").addEventListener("click",function(){
  var wrong=capVocabState.questions.filter(function(q,i){
    return capVocabState.answers[i]!==q.answer;
  });
  if(wrong.length)capVocabBegin(wrong,"wrong","");
});
$("cap-vocab-back").addEventListener("click",function(){
  $("cap-vocab-summary").hidden=true;
  $("cap-vocab-quiz").hidden=true;
  $("cap-vocab-setup").hidden=false;
  refreshCapPracticeUI();
  $("cap-vocab-tool").scrollIntoView({behavior:"smooth",block:"start"});
});

/* ---------- 會考克漏字練習（111–115 年，一次一整篇逐格作答） ---------- */
var capClozeState={items:[],answers:[],index:0,mode:"past",range:""};
function capClozeBegin(items,mode,range){
  capClozeState.items=items;
  capClozeState.answers=items.map(function(){return null});
  capClozeState.index=0;
  capClozeState.mode=mode;capClozeState.range=range||"";
  $("cap-cloze-setup").hidden=true;
  $("cap-cloze-summary").hidden=true;
  $("cap-cloze-quiz").hidden=false;
  capClozeRender();
  $("cap-cloze-tool").scrollIntoView({behavior:"smooth",block:"start"});
}
function capClozeRenderPassage(){
  var item=capClozeState.items[capClozeState.index];
  var passage=item.passage;
  var imgBox=$("cap-cloze-img");imgBox.innerHTML="";
  if(passage.img){
    var img=document.createElement("img");
    img.className="cap-passage-img";img.src=passage.img;img.alt="題目圖片";
    imgBox.appendChild(img);
    var note=document.createElement("p");
    note.className="cap-img-note";note.textContent="需看原卷圖表作答";
    imgBox.appendChild(note);
  }
  var status={};
  capClozeState.items.forEach(function(it,i){
    if(it.passage===passage&&capClozeState.answers[i]!==null)
      status[it.question.qno]=it.question.options[it.question.answer];
  });
  var html=passage.text.split(/\n\s*\n/).map(function(para){
    return "<p>"+esc(para).replace(/〔(\d+)〕______/g,function(m,n){
      var qno=parseInt(n,10);
      if(status[qno])return '<span class="cloze-blank filled">'+esc(status[qno])+"</span>";
      var cur=qno===item.question.qno;
      return '<span class="cloze-blank'+(cur?" current":"")+'">〔'+n+"〕</span>";
    })+"</p>";
  }).join("");
  $("cap-cloze-passage").innerHTML=html;
}
function capClozeRender(){
  var item=capClozeState.items[capClozeState.index];
  var q=capClozeQuestionObject(item.passage,item.question);
  var total=capClozeState.items.length;
  $("cap-cloze-progress").textContent="第 "+(capClozeState.index+1)+" / "+total+" 格";
  $("cap-cloze-fill").style.width=(capClozeState.index/total*100)+"%";
  var badge=$("cap-cloze-badge");
  badge.textContent=item.passage.year+" 年會考克漏字（第 "+item.passage.qnos[0]+"–"+
    item.passage.qnos[item.passage.qnos.length-1]+" 格）"+
    (capClozeState.mode==="wrong"?"・錯題重測":"");
  badge.hidden=false;
  capClozeRenderPassage();
  $("cap-cloze-blank-label").textContent="請選出第 〔"+item.question.qno+"〕 格最適合的答案：";
  $("cap-cloze-explain").hidden=true;
  var next=$("cap-cloze-next");
  next.hidden=true;
  next.textContent=capClozeState.index===total-1?"查看成績":"下一格";
  var box=$("cap-cloze-options");box.innerHTML="";
  var letters=["A","B","C","D"];
  q.options.forEach(function(opt,i){
    var btn=document.createElement("button");
    btn.type="button";btn.className="vocab-option";
    var letter=document.createElement("span");letter.className="letter";letter.textContent=letters[i];
    var text=document.createElement("span");text.textContent=opt;
    btn.appendChild(letter);btn.appendChild(text);
    btn.addEventListener("click",function(){capClozeAnswer(i)});
    box.appendChild(btn);
  });
}
function capClozeAnswer(choice){
  if(capClozeState.answers[capClozeState.index]!==null)return;
  var item=capClozeState.items[capClozeState.index];
  var q=capClozeQuestionObject(item.passage,item.question);
  capClozeState.answers[capClozeState.index]=choice;
  var buttons=$("cap-cloze-options").querySelectorAll(".vocab-option");
  buttons.forEach(function(btn,i){
    btn.disabled=true;
    if(i===q.answer)btn.classList.add("is-correct");
    else if(i===choice)btn.classList.add("is-wrong");
  });
  var total=capClozeState.items.length;
  $("cap-cloze-fill").style.width=((capClozeState.index+1)/total*100)+"%";
  capClozeRenderPassage();
  var correct=choice===q.answer;
  recordCapAnswer({id:q.id,kind:"cap-cloze",mode:capClozeState.mode,range:capClozeState.range,
    correct:correct,choice:choice,year:q.year,qno:q.qno,snapshot:null});
  var verdict=$("cap-cloze-verdict");
  verdict.className="vocab-verdict "+(correct?"ok":"no");
  verdict.textContent=correct
    ?("答對了！"+(capClozeState.mode==="wrong"?"已訂正，這格已移出錯題本。":""))
    :"答錯了，正確答案是 ("+["A","B","C","D"][q.answer]+") "+q.options[q.answer]+"。這格已收進錯題本。";
  var wordEl=$("cap-cloze-word");wordEl.innerHTML="";
  wordEl.appendChild(document.createTextNode("正解："));
  var wordSpan=document.createElement("span");wordSpan.className="word";wordSpan.textContent=q.word;
  wordEl.appendChild(wordSpan);
  wordEl.appendChild(document.createTextNode(q.meaning?"（"+q.meaning+"）":""));
  renderOptionsZh($("cap-cloze-options-zh"),q,choice);
  $("cap-cloze-explanation").textContent=q.explanation||"";
  $("cap-cloze-explain").hidden=false;
  var next=$("cap-cloze-next");next.hidden=false;next.focus();
}
$("cap-cloze-next").addEventListener("click",function(){
  if(capClozeState.answers[capClozeState.index]===null)return;
  if(capClozeState.index<capClozeState.items.length-1){
    capClozeState.index++;capClozeRender();
    $("cap-cloze-tool").scrollIntoView({behavior:"smooth",block:"start"});
  }else capClozeShowSummary();
});
function capClozeShowSummary(){
  var items=capClozeState.items,answers=capClozeState.answers;
  var correctCount=items.filter(function(it,i){return answers[i]===it.question.answer}).length;
  $("cap-cloze-quiz").hidden=true;
  $("cap-cloze-summary").hidden=false;
  $("cap-cloze-score").innerHTML="";
  $("cap-cloze-score").appendChild(document.createTextNode("答對 "+correctCount));
  var small=document.createElement("small");
  small.textContent=" / "+items.length+" 格";
  $("cap-cloze-score").appendChild(small);
  var againBtn=$("cap-cloze-again");
  if(capClozeState.mode==="past"){
    var cp=capClozeProgress(capClozeState.range);
    $("cap-cloze-summary-note").textContent="範圍「"+rangeLabel(capClozeState.range)+"」進度：本範圍共 "+
      cp.totalPassages+" 篇 "+cp.totalBlanks+" 格｜已練 "+cp.donePassages+" 篇 "+cp.doneBlanks+
      " 格｜還剩 "+cp.leftPassages+" 篇 "+cp.leftBlanks+" 格。"+
      (cp.leftBlanks===0?"這個範圍練完了，可以改練錯題，或回到設定重新開始本範圍。":"按下方按鍵接著練下一篇未練的篇章。");
    againBtn.textContent=cp.leftBlanks===0?"回到練習設定":"繼續下一篇未練";
  }else{
    var leftWrong=capWrongEntries("cap-cloze").length;
    $("cap-cloze-summary-note").textContent="答對的格已標記「已訂正」並移出錯題本；錯題本還剩 "+leftWrong+" 格會考克漏字錯題。";
    againBtn.textContent=leftWrong?"再練錯題（"+leftWrong+" 格）":"回到練習設定";
  }
  var list=$("cap-cloze-review-list");list.innerHTML="";
  var letters=["A","B","C","D"];
  items.forEach(function(it,i){
    var q=capClozeQuestionObject(it.passage,it.question);
    var ok=answers[i]===q.answer;
    var itemEl=document.createElement("div");
    itemEl.className="vocab-review-item"+(ok?"":" is-wrong");
    var head=document.createElement(ok?"p":"summary");
    var mark=document.createElement("span");
    mark.className=ok?"mark-ok":"mark-no";mark.textContent=ok?"✓ ":"✗ ";
    head.appendChild(mark);
    head.appendChild(document.createTextNode(q.label+"・"+q.word+
      (q.meaning?"（"+q.meaning+"）":"")+
      (ok?(capClozeState.mode==="wrong"?"（答對，已訂正）":"（答對）"):"（答錯，展開看解析）")));
    if(ok){itemEl.appendChild(head);}
    else{
      var details=document.createElement("details");
      details.appendChild(head);
      var body=document.createElement("div");body.className="vocab-review-body";
      if(it.passage.img){
        var img=document.createElement("img");
        img.className="cap-passage-img";img.src=it.passage.img;img.alt="題目圖片";
        body.appendChild(img);
        var note=document.createElement("p");
        note.className="cap-img-note";note.textContent="需看原卷圖表作答";
        body.appendChild(note);
      }
      var sent=document.createElement("p");sent.className="sentence";
      sent.textContent=clozeExcerpt(it.passage,it.question.qno);
      var yours=document.createElement("p");
      yours.textContent="你的答案：("+letters[answers[i]]+") "+q.options[answers[i]];
      var right=document.createElement("p");
      right.textContent="正確答案：("+letters[q.answer]+") "+q.options[q.answer];
      var zhBox=document.createElement("div");
      renderOptionsZh(zhBox,q,answers[i]);
      var ex=document.createElement("p");ex.textContent=q.explanation||"";
      body.appendChild(sent);body.appendChild(yours);body.appendChild(right);
      body.appendChild(zhBox);body.appendChild(ex);
      details.appendChild(body);itemEl.appendChild(details);
    }
    list.appendChild(itemEl);
  });
  var wrongCount=items.length-correctCount;
  var reviewBtn=$("cap-cloze-review");
  reviewBtn.hidden=wrongCount===0;
  reviewBtn.textContent="複習錯題（"+wrongCount+" 格）";
  refreshCapPracticeUI();
  $("cap-cloze-tool").scrollIntoView({behavior:"smooth",block:"start"});
}
function startCapPastCloze(range){
  var passages=capClozeRangePassages(range);
  for(var i=0;i<passages.length;i++){
    var passage=passages[i];
    var undone=passage.questions.filter(function(q){
      return !capPracticeStore.done[capClozeId(passage.year,q.qno)];
    });
    if(undone.length){
      $("cap-cloze-msg").hidden=true;
      capClozeBegin(undone.map(function(q){return {passage:passage,question:q}}),"past",range);
      return;
    }
  }
  $("cap-cloze-summary").hidden=true;$("cap-cloze-quiz").hidden=true;$("cap-cloze-setup").hidden=false;
  var msg=$("cap-cloze-msg");
  msg.textContent="「"+rangeLabel(range)+"」這個範圍練完了。可以改練錯題，或按「重新開始本範圍」從頭再練一次。";
  msg.hidden=false;refreshCapPracticeUI();
  $("cap-cloze-tool").scrollIntoView({behavior:"smooth",block:"start"});
}
function startCapClozeWrong(){
  var items=capWrongEntries("cap-cloze").map(function(entry){return findCapBankCloze(entry.id)})
    .filter(function(x){return !!x});
  if(!items.length)return;
  capClozeBegin(items,"wrong","");
}
$("cap-cloze-range").addEventListener("change",function(){$("cap-cloze-msg").hidden=true;refreshCapPracticeUI()});
$("cap-cloze-start").addEventListener("click",function(){startCapPastCloze($("cap-cloze-range").value)});
$("cap-cloze-wrong").addEventListener("click",startCapClozeWrong);
$("wrongbook-cap-cloze-btn").addEventListener("click",startCapClozeWrong);
$("cap-cloze-reset").addEventListener("click",function(){
  twoStepReset(this,"重新開始本範圍",function(){
    var range=$("cap-cloze-range").value;
    capClozeRangePassages(range).forEach(function(passage){
      passage.questions.forEach(function(q){delete capPracticeStore.done[capClozeId(passage.year,q.qno)]});
    });
    saveCapPractice();refreshCapPracticeUI();
    var msg=$("cap-cloze-msg");
    msg.textContent="已重新開始「"+rangeLabel(range)+"」：這個範圍的篇章會從第一篇依序再出一次。錯題本與累計紀錄保留不動。";
    msg.hidden=false;
  });
});
$("cap-cloze-again").addEventListener("click",function(){
  if(capClozeState.mode==="past"){
    if(capClozeProgress(capClozeState.range).leftBlanks===0){$("cap-cloze-back").click();return;}
    startCapPastCloze(capClozeState.range);
  }else{
    if(capWrongEntries("cap-cloze").length)startCapClozeWrong();
    else $("cap-cloze-back").click();
  }
});
$("cap-cloze-review").addEventListener("click",function(){
  var wrong=capClozeState.items.filter(function(it,i){return capClozeState.answers[i]!==it.question.answer});
  if(wrong.length)capClozeBegin(wrong,"wrong","");
});
$("cap-cloze-back").addEventListener("click",function(){
  $("cap-cloze-summary").hidden=true;
  $("cap-cloze-quiz").hidden=true;
  $("cap-cloze-setup").hidden=false;
  refreshCapPracticeUI();
  $("cap-cloze-tool").scrollIntoView({behavior:"smooth",block:"start"});
});

/* ---------- 每個練習工具自己的「清除紀錄」（只清該工具，不影響其他三個） ---------- */
function clearToolRecords(store,kind,prefixes){
  Object.keys(store.done).forEach(function(id){
    if(prefixes.some(function(pre){return id.indexOf(pre)===0}))delete store.done[id];
  });
  Object.keys(store.wrong).forEach(function(id){
    if(store.wrong[id].kind===kind||
       prefixes.some(function(pre){return id.indexOf(pre)===0}))delete store.wrong[id];
  });
  store.log=store.log.filter(function(e){return e.kind!==kind});
}
function wireToolClear(btnId,confirmId,yesId,noId,msgId,doClear){
  $(btnId).addEventListener("click",function(){
    $(msgId).hidden=true;
    var box=$(confirmId);
    box.hidden=false;
    box.scrollIntoView({behavior:"smooth",block:"nearest"});
  });
  $(noId).addEventListener("click",function(){$(confirmId).hidden=true;});
  $(yesId).addEventListener("click",function(){
    doClear();
    $(confirmId).hidden=true;
    refreshPracticeUI();
    refreshCapPracticeUI();
    var msg=$(msgId);
    msg.textContent="已清除本工具的練習紀錄與錯題";
    msg.hidden=false;
  });
}
wireToolClear("vocab-clear","vocab-clear-confirm","vocab-clear-yes","vocab-clear-no","vocab-past-msg",function(){
  clearToolRecords(practiceStore,"vocab",["vocab:","vocab-ai:"]);savePractice();
});
wireToolClear("cloze-clear","cloze-clear-confirm","cloze-clear-yes","cloze-clear-no","cloze-msg",function(){
  clearToolRecords(practiceStore,"cloze",["cloze:"]);savePractice();
});
wireToolClear("cap-vocab-clear","cap-vocab-clear-confirm","cap-vocab-clear-yes","cap-vocab-clear-no","cap-vocab-msg",function(){
  clearToolRecords(capPracticeStore,"cap-vocab",["cap-vocab:"]);saveCapPractice();
});
wireToolClear("cap-cloze-clear","cap-cloze-clear-confirm","cap-cloze-clear-yes","cap-cloze-clear-no","cap-cloze-msg",function(){
  clearToolRecords(capPracticeStore,"cap-cloze",["cap-cloze:"]);saveCapPractice();
});

refreshPracticeUI();
refreshCapPracticeUI();

window.addEventListener("jy:records-synced",function(){
  try{
    var rawP=window.localStorage.getItem(PRACTICE_KEY);
    if(rawP){var dP=JSON.parse(rawP);if(dP&&typeof dP==="object")practiceStore={done:dP.done||{},wrong:dP.wrong||{},log:Array.isArray(dP.log)?dP.log:[]};}
  }catch(e){}
  try{
    var rawC=window.localStorage.getItem(CAP_PRACTICE_KEY);
    if(rawC){var dC=JSON.parse(rawC);if(dC&&typeof dC==="object")capPracticeStore={done:dC.done||{},wrong:dC.wrong||{},log:Array.isArray(dC.log)?dC.log:[]};}
  }catch(e){}
  refreshPracticeUI();
  refreshCapPracticeUI();
});

})();
