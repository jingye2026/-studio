
(function(){
"use strict";
var $=function(id){return document.getElementById(id)};
function esc(s){return s.replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;")}
function clamp(v,a,b){return Math.max(a,Math.min(b,v))}
function round1(v){return Math.round(v*10)/10}

/* tabs */
function showTool(which){
  var en=which==="en";
  $("panel-en").hidden=!en; $("panel-zh").hidden=en;
  $("tab-en").setAttribute("aria-selected",en?"true":"false");
  $("tab-zh").setAttribute("aria-selected",en?"false":"true");
}
$("tab-en").addEventListener("click",function(){showTool("en")});
$("tab-zh").addEventListener("click",function(){showTool("zh")});
document.querySelectorAll("[data-goto-tool]").forEach(function(a){
  a.addEventListener("click",function(){showTool(a.getAttribute("data-goto-tool"))});
});

/* ---------- photo upload (作文照片：拍照／選取、多張、縮圖、刪除) ---------- */
var uploads={en:[],zh:[]};
function uploadCount(prefix){return uploads[prefix].length}
function renderThumbs(prefix){
  var grid=$(prefix+"-thumbs"),status=$(prefix+"-upload-status"),list=uploads[prefix];
  grid.innerHTML="";
  list.forEach(function(item,i){
    var fig=document.createElement("figure");fig.className="thumb";
    var img=document.createElement("img");img.src=item.url;
    img.alt="作文照片第 "+(i+1)+" 張預覽";
    var cap=document.createElement("figcaption");
    cap.textContent="第 "+(i+1)+" 張・"+item.name;cap.title=item.name;
    var del=document.createElement("button");
    del.type="button";del.className="thumb-del";del.textContent="✕";
    del.setAttribute("aria-label","刪除第 "+(i+1)+" 張作文照片");
    del.addEventListener("click",function(){
      URL.revokeObjectURL(item.url);
      uploads[prefix].splice(i,1);
      renderThumbs(prefix);
    });
    fig.appendChild(img);fig.appendChild(cap);fig.appendChild(del);
    grid.appendChild(fig);
  });
  if(list.length){
    status.textContent="已上傳 "+list.length+" 張作文照片。照片會交由 AI 讀圖批改；也可以同時貼上文字。可再按「拍照上傳」或「上傳圖片」補上其他頁，或按照片右上角 ✕ 刪除單張。";
    status.className="upload-status has";
  }else{
    status.textContent="尚未上傳照片";
    status.className="upload-status";
  }
}
function setupUpload(prefix){
  function handle(input){
    Array.prototype.forEach.call(input.files||[],function(file){
      if(file.type&&file.type.indexOf("image/")!==0)return;
      uploads[prefix].push({name:file.name||"作文照片",url:URL.createObjectURL(file),file:file});
    });
    input.value="";
    renderThumbs(prefix);
  }
  var input=$(prefix+"-upload"),camera=$(prefix+"-camera");
  $(prefix+"-upload-btn").addEventListener("click",function(){input.click()});
  $(prefix+"-camera-btn").addEventListener("click",function(){camera.click()});
  input.addEventListener("change",function(){handle(input)});
  camera.addEventListener("change",function(){handle(camera)});
}
function clearUploads(prefix){
  uploads[prefix].forEach(function(item){URL.revokeObjectURL(item.url)});
  uploads[prefix]=[];
  $(prefix+"-upload").value="";$(prefix+"-camera").value="";
  renderThumbs(prefix);
}
/* 清除重來：照片、題目、文字、結果與分數區全部回到初始狀態 */
var gradeToken={en:0,zh:0};
var gradeAbort={en:null,zh:null};
function resetTool(prefix){
  gradeToken[prefix]++;
  if(gradeAbort[prefix]){try{gradeAbort[prefix].abort()}catch(e){}gradeAbort[prefix]=null}
  clearUploads(prefix);
  $(prefix+"-prompt").value="";$(prefix+"-task").value="";$(prefix+"-text").value="";
  if(prefix==="en"){$("en-source").value="mock";enMeta()}
  else{$("zh-type").value="feel";$("zh-source").value="C";zhMeta()}
  var result=$(prefix+"-result");
  result.innerHTML="";result.hidden=true;
  if(lastResultEl===result){lastResultEl=null;printStale=true;$("print-sheet").innerHTML=""}
  document.body.classList.remove("print-preview");
  var btn=$(prefix+"-run");btn.disabled=false;btn.textContent="開始評分與修正";
  $("panel-"+prefix).scrollIntoView({behavior:"smooth",block:"start"});
}
setupUpload("en");setupUpload("zh");

/* ---------- print report (只印報告、自動縮放至最多 4 面 A4) ---------- */
var lastResultEl=null,printStale=true;
function printTitleFor(el){
  return el.id==="zh-result"?"國寫批改報告":"高中英文作文批改報告";
}
function autoFitPrint(page){
  /* Measure a clone at true A4 text width (192mm ≈ 725px, usable height
     279mm ≈ 1054px) and pick the largest type size that stays within
     4 pages, with headroom for page-break waste. Content is never cut. */
  var measure=page.cloneNode(true);
  measure.className="print-page print-measure";
  document.body.appendChild(measure);
  var sizes=[10,9.6,9.2,8.8,8.4,8,7.6,7.2,6.8,6.4,6,5.6],chosen=null;
  for(var i=0;i<sizes.length;i++){
    measure.style.fontSize=sizes[i]+"pt";
    measure.style.lineHeight=sizes[i]<=8?"1.32":"1.38";
    if(measure.scrollHeight<=1054*3.8){chosen=sizes[i];break}
  }
  if(chosen===null){
    /* Still too long at the smallest listed size: keep shrinking
       proportionally until the measured height fits 4 pages. */
    chosen=Math.max(4.2,5.6*(1054*3.8)/measure.scrollHeight);
    measure.style.fontSize=chosen+"pt";
    measure.style.lineHeight="1.28";
    if(measure.scrollHeight>1054*3.8){
      chosen=Math.max(3.8,chosen*(1054*3.8)/measure.scrollHeight);
    }
  }
  measure.remove();
  page.style.fontSize=chosen+"pt";
  page.style.lineHeight=chosen<=8?"1.32":"1.38";
}
function preparePrint(el){
  var sheet=$("print-sheet");
  var page=el.cloneNode(true);
  page.removeAttribute("id");page.removeAttribute("hidden");
  page.className="print-page";
  var actions=page.querySelector(".result-actions");
  if(actions)actions.remove();
  page.querySelectorAll("[data-print]").forEach(function(b){b.remove()});
  var prefix=el.id==="zh-result"?"zh":"en";
  var photoNote=uploadCount(prefix)?"｜作文照片 "+uploadCount(prefix)+" 張（AI 讀圖來源）":"";
  var today=new Date();
  var dateText=today.getFullYear()+"/"+(today.getMonth()+1)+"/"+today.getDate();
  var head=document.createElement("div");head.className="print-head";
  head.innerHTML="<b>競業私塾｜"+esc(printTitleFor(el))+"</b>"+
    "<span>"+dateText+esc(photoNote)+"<br>列印版面：A4・最多 4 面</span>";
  page.insertBefore(head,page.firstChild);
  sheet.innerHTML="";sheet.appendChild(page);
  autoFitPrint(page);
  printStale=false;
  return page;
}
function openPrint(el){
  preparePrint(el);
  document.body.classList.add("print-preview");
  $("print-sheet").scrollTop=0;
  setTimeout(function(){try{window.print()}catch(e){}},80);
}
$("print-now").addEventListener("click",function(){try{window.print()}catch(e){}});
$("print-back").addEventListener("click",function(){
  document.body.classList.remove("print-preview");
});
window.addEventListener("beforeprint",function(){
  if(printStale&&lastResultEl&&!lastResultEl.hidden)preparePrint(lastResultEl);
});
function wirePrintButtons(el){
  el.querySelectorAll("[data-print]").forEach(function(b){
    b.addEventListener("click",function(){openPrint(el)});
  });
}
/* ---------- 下載 PDF 報告（與列印報告相同版面、最多 4 面 A4） ---------- */
var pdfLibsPromise=null;
function loadScriptOnce(src){
  return new Promise(function(resolve,reject){
    var sc=document.createElement("script");sc.src=src;sc.async=true;
    sc.onload=function(){resolve()};
    sc.onerror=function(){reject(new Error("PDF 函式庫載入失敗"))};
    document.head.appendChild(sc);
  });
}
function loadPdfLibs(){
  if(window.html2canvas&&window.jspdf&&window.jspdf.jsPDF)return Promise.resolve();
  if(!pdfLibsPromise){
    pdfLibsPromise=Promise.all([
      loadScriptOnce("https://cdnjs.cloudflare.com/ajax/libs/html2canvas/1.4.1/html2canvas.min.js"),
      loadScriptOnce("https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js")
    ]).catch(function(err){pdfLibsPromise=null;throw err});
  }
  return pdfLibsPromise;
}
function downloadPdf(el,opt,btn){
  var toast=el.querySelector("[data-toast]");
  var filename=String(opt.filename||"批改報告.pdf").replace(/\.txt$/i,".pdf");
  if(!/\.pdf$/i.test(filename))filename+=".pdf";
  var label=btn.textContent;
  btn.disabled=true;btn.textContent="產生 PDF 中…";
  if(toast)toast.textContent="";
  loadPdfLibs().then(function(){
    return document.fonts&&document.fonts.ready?document.fonts.ready:null;
  }).then(function(){
    var page=preparePrint(el);
    var capture=page.cloneNode(true);
    capture.style.width="725px";capture.style.maxWidth="none";
    capture.style.padding="0";capture.style.margin="0";capture.style.boxShadow="none";
    var holder=document.createElement("div");
    holder.style.cssText="position:absolute;left:-10000px;top:0;width:725px;background:#fff";
    holder.appendChild(capture);document.body.appendChild(holder);
    var estH=Math.max(capture.scrollHeight,1);
    var scale=Math.max(1,Math.min(2,9000/estH,Math.sqrt(14000000/(725*estH))));
    return window.html2canvas(capture,{scale:scale,backgroundColor:"#ffffff",logging:false})
      .then(function(canvas){holder.remove();return canvas},
            function(err){holder.remove();throw err});
  }).then(function(canvas){
    var W=canvas.width,H=canvas.height;
    var contentW=192,contentH=279,margin=9; /* A4 mm, 與列印版面相同 */
    var heightMm=H/W*contentW;
    var jsPDF=window.jspdf.jsPDF;
    var pdf=new jsPDF({unit:"mm",format:"a4",orientation:"portrait"});
    var pages,imgW,x;
    if(heightMm<=contentH*4){
      pages=Math.max(1,Math.ceil(heightMm/contentH));
      imgW=contentW;x=margin;
    }else{
      pages=4;imgW=contentW*(contentH*4)/heightMm;x=(210-imgW)/2;
    }
    /* 分頁切點盡量落在空白列，避免切斷表格列或文字行 */
    var maxSlicePx=W*contentH/imgW,bounds=[0];
    try{
      var sctx=canvas.getContext("2d");
      for(var bi=1;bi<pages;bi++){
        var ideal=H*bi/pages,win=Math.min(140,H/pages*0.05);
        var lo=Math.max(bounds[bi-1]+10,ideal-win,H-(pages-bi)*maxSlicePx);
        var hi=Math.min(H-10,ideal+win,bounds[bi-1]+maxSlicePx);
        var best=Math.round(Math.max(lo,Math.min(hi,ideal))),bestScore=Infinity;
        if(hi>lo){
          var y0=Math.floor(lo),rows=Math.ceil(hi)-y0;
          var data=sctx.getImageData(0,y0,W,rows).data;
          for(var y=y0;y<y0+rows;y++){
            var cnt=0,rowOff=(y-y0)*W*4;
            for(var px=0;px<W;px+=3){
              var o=rowOff+px*4;
              if(data[o]<245||data[o+1]<245||data[o+2]<245)cnt++;
            }
            var score=cnt*1000+Math.abs(y-ideal);
            if(score<bestScore){bestScore=score;best=y}
          }
        }
        bounds.push(best);
      }
    }catch(e){
      bounds=[0];
      for(var bj=1;bj<pages;bj++)bounds.push(Math.round(H*bj/pages));
    }
    bounds.push(H);
    for(var i=0;i<pages;i++){
      var sy=bounds[i],sh=bounds[i+1]-bounds[i];
      var slice=document.createElement("canvas");
      slice.width=W;slice.height=sh;
      var ctx=slice.getContext("2d");
      ctx.fillStyle="#ffffff";ctx.fillRect(0,0,W,sh);
      ctx.drawImage(canvas,0,sy,W,sh,0,0,W,sh);
      if(i>0)pdf.addPage();
      pdf.addImage(slice.toDataURL("image/jpeg",0.92),"JPEG",x,margin,imgW,sh/W*imgW);
    }
    pdf.save(filename);
    if(toast)toast.textContent="已下載 PDF ✓";
  }).catch(function(){
    /* 函式庫載入或產生失敗時，退回列印檢視另存 PDF，不下載文字檔 */
    if(toast)toast.textContent="改用列印視窗存 PDF";
    openPrint(el);
  }).then(function(){
    btn.disabled=false;btn.textContent=label;
  });
}
function wireResultActions(el,opt){
  el.querySelector("[data-download]").addEventListener("click",function(){
    downloadPdf(el,opt,this);
  });
  el.querySelector("[data-reset]").addEventListener("click",function(){
    resetTool(el.id==="zh-result"?"zh":"en");
  });
}
function noteWithPhotos(el,note){
  var prefix=el.id==="zh-result"?"zh":"en";
  return uploadCount(prefix)
    ?note+"（另已上傳 "+uploadCount(prefix)+" 張作文照片作為 AI 讀圖來源。）"
    :note;
}

/* ---------- shared result renderer ---------- */
function renderResult(el,opt){
  var bars=opt.bars.map(function(b){
    var pct=clamp(b[1]/b[2]*100,0,100);
    return '<div class="bar"><label><span>'+esc(b[0])+'</span><span>'+b[1]+' / '+b[2]+'</span></label>'+
      '<div class="track"><div class="fill" style="width:'+pct+'%"></div></div></div>';
  }).join("");
  var fixes;
  if(opt.fixes.length){
    fixes='<ul class="fix-list">'+opt.fixes.map(function(f){
      return '<li><span class="from">'+esc(f[0])+'</span> → <span class="to">'+esc(f[1])+'</span>'+
        (f[2]?'<span class="why">'+esc(f[2])+'</span>':"")+'</li>';
    }).join("")+"</ul>";
  }else{
    fixes='<div class="ok-box">沒有偵測到常見的拼字或用法錯誤，繼續保持！</div>';
  }
  var advice='<ul class="advice">'+opt.advice.map(function(a){return "<li>"+esc(a)+"</li>"}).join("")+"</ul>";
  el.innerHTML=
    '<div class="score-head"><div class="score-big">'+opt.score+'<small> / '+opt.max+' 分</small></div>'+
    (opt.grade?'<span class="grade-badge">'+esc(opt.grade)+'</span>':"")+
    '<p class="score-note">'+esc(noteWithPhotos(el,opt.note))+'</p>'+
    '<button type="button" class="btn btn-primary print-btn" data-print>列印報告（最多 4 面 A4）</button></div>'+
    '<div class="bars">'+bars+'</div>'+
    '<h4>逐處修正（共 '+opt.fixes.length+' 處）</h4>'+fixes+
    '<h4>老師建議</h4>'+advice+
    '<h4>修正後版本</h4><div class="revised">'+esc(opt.revised)+'</div>'+
    '<div class="result-actions"><button type="button" class="btn btn-primary" data-print>列印報告（最多 4 面 A4）</button>'+
    '<button type="button" class="btn btn-navy" data-copy>複製修正後版本</button>'+
    '<button type="button" class="btn btn-plain" data-download>下載 PDF 報告</button>'+
    '<button type="button" class="btn btn-reset" data-reset>清除重來</button><span class="toast" data-toast></span></div>';
  el.hidden=false;
  lastResultEl=el;printStale=true;wirePrintButtons(el);
  el.querySelector("[data-copy]").addEventListener("click",function(){
    var done=function(){el.querySelector("[data-toast]").textContent="已複製 ✓"};
    if(navigator.clipboard&&navigator.clipboard.writeText){
      navigator.clipboard.writeText(opt.revised).then(done,function(){fallbackCopy(opt.revised);done()});
    }else{fallbackCopy(opt.revised);done()}
  });
  wireResultActions(el,opt);
  el.scrollIntoView({behavior:"smooth",block:"nearest"});
}
function fallbackCopy(text){
  var ta=document.createElement("textarea");ta.value=text;ta.style.position="fixed";ta.style.opacity="0";
  document.body.appendChild(ta);ta.select();
  try{document.execCommand("copy")}catch(e){}
  ta.remove();
}

/* ---------- table result renderer (EN / 國寫感性題) ---------- */
function diagTable(headers,rows){
  var h="<thead><tr>"+headers.map(function(x){return "<th>"+esc(x)+"</th>"}).join("")+"</tr></thead>";
  var b=rows.map(function(r){
    var cls=r.__total?' class="total-row"':"";
    var cells=(r.__total?r.cells:r).map(function(c,i){
      return '<td data-label="'+esc(headers[i]||"")+'">'+c+"</td>";
    }).join("");
    return "<tr"+cls+">"+cells+"</tr>";
  }).join("");
  return '<table class="diag-table">'+h+"<tbody>"+b+"</tbody></table>";
}
function renderTableResult(el,opt){
  el.innerHTML='<div class="score-head">'+(opt.score===null||opt.score===undefined?"":'<div class="score-big">'+opt.score+'<small> / '+opt.max+' 分</small></div>')+
    (opt.grade?'<span class="grade-badge">'+esc(opt.grade)+"</span>":"")+
    '<p class="score-note">'+esc(noteWithPhotos(el,opt.note))+"</p>"+
    '<button type="button" class="btn btn-primary print-btn" data-print>列印報告（最多 4 面 A4）</button></div>'+
    '<div class="diag-wrap">'+opt.html+"</div>"+
    '<div class="result-actions"><button type="button" class="btn btn-primary" data-print>列印報告（最多 4 面 A4）</button>'+
    '<button type="button" class="btn btn-navy" data-copy>'+esc(opt.copyLabel||"複製修正後版本")+'</button>'+
    '<button type="button" class="btn btn-plain" data-download>下載 PDF 報告</button>'+
    '<button type="button" class="btn btn-reset" data-reset>清除重來</button><span class="toast" data-toast></span></div>';
  el.hidden=false;
  lastResultEl=el;printStale=true;wirePrintButtons(el);
  el.querySelector("[data-copy]").addEventListener("click",function(){
    var done=function(){el.querySelector("[data-toast]").textContent="已複製 ✓"};
    if(navigator.clipboard&&navigator.clipboard.writeText){
      navigator.clipboard.writeText(opt.copyText).then(done,function(){fallbackCopy(opt.copyText);done()});
    }else{fallbackCopy(opt.copyText);done()}
  });
  wireResultActions(el,opt);
  el.scrollIntoView({behavior:"smooth",block:"nearest"});
}
function trunc(s,n){s=String(s||"").trim();return s.length>n?s.slice(0,n)+"…":s}

/* ---------- English ---------- */
var enText=$("en-text");
function enWords(t){return (t.match(/[A-Za-z]+(?:'[A-Za-z]+)?/g)||[])}
function enMeta(){
  var t=enText.value;
  $("en-count").textContent=enWords(t).length+" 字";
  $("en-para").textContent=t.split(/\n\s*\n/).filter(function(p){return p.trim()}).length+" 段";
}
enText.addEventListener("input",enMeta);

var SPELL={teh:"the",recieve:"receive",seperate:"separate",occured:"occurred",goverment:"government",
enviroment:"environment",writting:"writing",studing:"studying",alot:"a lot",wich:"which",thier:"their",
freind:"friend",becuase:"because",untill:"until",existance:"existence",independant:"independent",
knowlege:"knowledge",libary:"library",neccessary:"necessary",occassion:"occasion",posession:"possession",
publich:"public",refering:"referring",rember:"remember",similiar:"similar",tommorrow:"tomorrow",
truely:"truly",vaccuum:"vacuum",withing:"within",langage:"language",peoples:"people",childrens:"children",
informations:"information",advices:"advice",furnitures:"furniture",equipments:"equipment",
homeworks:"homework",knowledges:"knowledge",lifes:"lives",wifes:"wives",happend:"happened",
choosed:"chose",teached:"taught",buyed:"bought",thinked:"thought",goed:"went",eated:"ate",
writed:"wrote",speaked:"spoke",bringed:"brought",catched:"caught",drived:"drove"};

var GRAMMAR=[
 [/\bI am agree\b/gi,"I agree","agree 是動詞，不需要加 be 動詞"],
 [/\bmore better\b/gi,"better","better 本身已是比較級，不加 more"],
 [/\bmore easier\b/gi,"easier","easier 本身已是比較級，不加 more"],
 [/\bdiscuss about\b/gi,"discuss","discuss 是及物動詞，後面直接接受詞"],
 [/\breturn back\b/gi,"return","return 已有「返回」之意，不加 back"],
 [/\brepeat again\b/gi,"repeat","repeat 已有「再一次」之意"],
 [/\bvery unique\b/gi,"unique","unique 不用 very 修飾"],
 [/\bdespite of\b/gi,"despite","despite 後面不加 of"],
 [/\bin spite that\b/gi,"although","in spite of 後接名詞；接子句用 although"],
 [/\bmarried with\b/gi,"married to","married 搭配介系詞 to"],
 [/\bafraid from\b/gi,"afraid of","afraid 搭配介系詞 of"],
 [/\binterested about\b/gi,"interested in","interested 搭配介系詞 in"],
 [/\bgood in English\b/gi,"good at English","擅長用 good at"],
 [/\bdepend of\b/gi,"depend on","depend 搭配介系詞 on"],
 [/\bconsist from\b/gi,"consist of","consist 搭配介系詞 of"],
 [/\bshe don't\b/gi,"she doesn't","第三人稱單數用 doesn't"],
 [/\bhe don't\b/gi,"he doesn't","第三人稱單數用 doesn't"],
 [/\bit don't\b/gi,"it doesn't","第三人稱單數用 doesn't"],
 [/\bthey was\b/gi,"they were","they 搭配 were"],
 [/\bwe was\b/gi,"we were","we 搭配 were"],
 [/\bI has\b/gi,"I have","I 搭配 have"],
 [/\byou was\b/gi,"you were","you 搭配 were"],
 [/\bshould to\b/gi,"should","should 後接原形動詞，不加 to"],
 [/\bcan to\b/gi,"can","can 後接原形動詞，不加 to"],
 [/\bmust to\b/gi,"must","must 後接原形動詞，不加 to"],
 [/\bwant that\b/gi,"want","want 後接 to V 或受詞，不用 that 子句"],
 [/\blet's to\b/gi,"let's","let's 後接原形動詞"],
 [/\bto went\b/gi,"to go","to 後接原形動詞"],
 [/\bto goes\b/gi,"to go","to 後接原形動詞"],
 [/\bdid went\b/gi,"did go","did 後接原形動詞"],
 [/\bdid not went\b/gi,"did not go","did 後接原形動詞"],
 [/\bmore and more better\b/gi,"better and better","比較級的遞增用法"],
 [/\bthe most best\b/gi,"the best","best 已是最高級"],
 [/\ba hour\b/gi,"an hour","hour 的 h 不發音，用 an"],
 [/\ban university\b/gi,"a university","university 開頭是子音音，用 a"],
 [/\ba honest\b/gi,"an honest","honest 的 h 不發音，用 an"],
 [/\bI very like\b/gi,"I like … very much","very 不直接修飾動詞 like"]
];
var TRANSITIONS=["first","second","third","finally","however","therefore","moreover","furthermore",
"in addition","on the other hand","for example","for instance","in conclusion","as a result",
"in contrast","besides","meanwhile","nevertheless","consequently","in other words","above all",
"in my opinion","as far as i am concerned","last but not least","to begin with","in summary"];

$("en-sample").addEventListener("click",function(){
  $("en-source").value="mock";
  $("en-prompt").value="The benefits and drawbacks of social media";
  $("en-task").value="說明社群媒體的好處\n說明社群媒體的壞處並提出自己的看法";
  enText.value="Nowadays, social media plays an important role in our daily life. Many people use it to contact with their freinds and share informations. I am student, and I very like English. I want to learn knowlege online.\n\nFirst, it helps us recieve news quickly. Students can also discuss about their homework online, and they was happy to help each other. Yesterday, my friend go to a library because she don't have a computer at home. Because she was tired. Although she was late, but she still finished her homework.\n\nHowever, some people spend too much time on social media. They have went to bed late and cannot focus in class. In conclusion, social media is a useful tool, but we should use it wisely. If we can control ourselves, it will make our life more better.";
  enMeta();
});
$("en-clear").addEventListener("click",function(){resetTool("en")});

var EN_GENERAL_CATS=["單複數","拼字","標點符號","片語與介系詞","中式英文","語意與搭配","動詞搭配","詞性","冠詞","連接詞"];
var EN_RULES=[
 /* 單複數 */
 [/\b(many|several|various|these|those|two|three|four|five|ten)\s+(student|friend|book|child|reason|problem|thing|day|year|way|idea|class|school)\b/gi,"$1 $2s","單複數","限定詞或數字後接複數可數名詞","否"],
 [/\bmuch\s+(students|people|friends|books|problems)\b/gi,"many $1","單複數","可數名詞複數用 many，不用 much","否"],
 [/\bpeoples\b/gi,"people","單複數","people 本身已是複數形","否"],
 [/\bchildrens\b/gi,"children","單複數","children 已是複數形，不再加 s","否"],
 [/\b(informations|advices|furnitures|equipments|homeworks|knowledges)\b/gi,function(m){return {informations:"information",advices:"advice",furnitures:"furniture",equipments:"equipment",homeworks:"homework",knowledges:"knowledge"}[m.toLowerCase()]},"單複數","不可數名詞不加 s","否"],
 [/\blifes\b/gi,"lives","單複數","life 的複數形是 lives","否"],
 /* 片語與介系詞 */
 [/\bcontact with\b/gi,"contact","片語與介系詞","contact 是及物動詞，後面直接接受詞，不加 with","否"],
 [/\bdiscuss about\b/gi,"discuss","片語與介系詞","discuss 是及物動詞，後面直接接受詞","否"],
 [/\bmarried with\b/gi,"married to","片語與介系詞","married 搭配介系詞 to","否"],
 [/\bafraid from\b/gi,"afraid of","片語與介系詞","afraid 搭配介系詞 of","否"],
 [/\binterested about\b/gi,"interested in","片語與介系詞","interested 搭配介系詞 in","否"],
 [/\bdepend of\b/gi,"depend on","片語與介系詞","depend 搭配介系詞 on","否"],
 [/\bconsist from\b/gi,"consist of","片語與介系詞","consist 搭配介系詞 of","否"],
 [/\bdespite of\b/gi,"despite","片語與介系詞","despite 後面不加 of","否"],
 [/\bgood in (English|math|music|sports)\b/gi,"good at $1","片語與介系詞","表示擅長用 good at","否"],
 [/\barrive to (school|home|the station|Taipei)\b/gi,"arrive at $1","片語與介系詞","arrive at + 地點；arrive in + 大城市／國家","否"],
 [/\blisten (music|the radio|English)\b/gi,"listen to $1","片語與介系詞","listen 後接受詞時要加 to","否"],
 [/\bwait me\b/gi,"wait for me","片語與介系詞","wait for + 人","否"],
 [/\bby foot\b/gi,"on foot","片語與介系詞","步行是 on foot，不是 by foot","否"],
 [/\bin the morning of tomorrow\b/gi,"tomorrow morning","片語與介系詞","tomorrow morning 是固定說法","否"],
 /* 中式英文 */
 [/\bI very like\b/gi,"I like … very much","中式英文","very 不直接修飾動詞 like，改用 like … very much","部分影響"],
 [/\bopen the light\b/gi,"turn on the light","中式英文","開燈用 turn on，不是 open","部分影響"],
 [/\bclose the light\b/gi,"turn off the light","中式英文","關燈用 turn off，不是 close","部分影響"],
 [/\blearn knowlege\b/gi,"gain knowledge","中式英文","knowledge 搭配 gain／acquire，不用 learn knowledge","部分影響"],
 [/\blearn knowledge\b/gi,"gain knowledge","中式英文","knowledge 搭配 gain／acquire，不用 learn knowledge","部分影響"],
 [/\bplay (the )?phone\b/gi,"use $1phone","中式英文","滑手機用 use a phone；play phone 是中式說法","部分影響"],
 [/\bmy English is not good\b/gi,"my English is not very good yet","中式英文","可理解但較生硬；加上 yet 較自然（用字建議，非文法錯誤）","否"],
 /* 語意與搭配 */
 [/\bdo a mistake\b/gi,"make a mistake","語意與搭配","犯錯的搭配動詞是 make","否"],
 [/\bmake (my|your|his|her|our|their)? ?homework\b/gi,"do $1 homework","語意與搭配","做功課的搭配動詞是 do","否"],
 [/\bbig rain\b/gi,"heavy rain","語意與搭配","大雨用 heavy rain 搭配","否"],
 [/\bstrong rain\b/gi,"heavy rain","語意與搭配","大雨用 heavy rain 搭配","否"],
 [/\bI am boring\b/gi,"I am bored","語意與搭配","感到無聊用 bored；boring 指事物令人無聊","是"],
 [/\breturn back\b/gi,"return","語意與搭配","return 已有返回之意，不加 back","否"],
 [/\brepeat again\b/gi,"repeat","語意與搭配","repeat 已有再一次之意","否"],
 /* 動詞搭配 */
 [/\b(should|can|could|must|may|might|will|would) to\b/gi,"$1","動詞搭配","情態動詞後接原形動詞，不加 to","否"],
 [/\blet's to\b/gi,"let's","動詞搭配","let's 後接原形動詞","否"],
 [/\bto (went|goes|came|ate|saw|took|gave|bought|thought)\b/gi,function(m,v){return "to "+{went:"go",goes:"go",came:"come",ate:"eat",saw:"see",took:"take",gave:"give",bought:"buy",thought:"think"}[v.toLowerCase()]},"動詞搭配","to 後接原形動詞","否"],
 [/\benjoy to (play|read|watch|listen|study)\b/gi,"enjoy $1ing","動詞搭配","enjoy 後接 V-ing","否"],
 [/\bavoid to (make|do|go|use)\b/gi,"avoid $1ing","動詞搭配","avoid 後接 V-ing","否"],
 [/\bfinish to (do|read|write|study)\b/gi,"finish $1ing","動詞搭配","finish 後接 V-ing","否"],
 [/\bwant that\b/gi,"want","動詞搭配","want 後接 to V 或受詞，不用 that 子句","部分影響"],
 [/\bI am agree\b/gi,"I agree","動詞搭配","agree 是動詞，不需要加 be 動詞","否"],
 /* 詞性 */
 [/\bmore (better|easier|faster|happier|harder)\b/gi,"$1","詞性","-er 比較級前不加 more","否"],
 [/\bthe most (best|easiest|fastest)\b/gi,"the $1","詞性","最高級前不加 most","否"],
 [/\bvery unique\b/gi,"unique","詞性","unique 本身含絕對意義，不用 very 修飾","否"],
 [/\bvery success\b/gi,"very successful","詞性","very 後接形容詞 successful，不是名詞 success","否"],
 [/\bfeel happily\b/gi,"feel happy","詞性","feel 是連綴動詞，後接形容詞","否"],
 [/\bmore and more better\b/gi,"better and better","詞性","比較級遞增用 better and better","否"],
 /* 冠詞 */
 [/\ba (hour|honest|heir)\b/gi,"an $1","冠詞","hour／honest 的 h 不發音，用 an","否"],
 [/\ban (university|useful|European|one)\b/gi,"a $1","冠詞","university 等字開頭為子音音，用 a","否"],
 [/\b(I am|He is|She is|he is|she is) (student|teacher|doctor|nurse|writer|singer|player)\b/g,"$1 a $2","冠詞","單數可數名詞作補語時要加冠詞 a","否"],
 [/\bThis is (book|pen|dog|cat|car|phone)\b/g,"This is a $1","冠詞","單數可數名詞前要加冠詞 a","否"],
 [/\bin morning\b/gi,"in the morning","冠詞","in the morning 是固定片語","否"],
 [/\bgo to the school\b/gi,"go to school","冠詞","去上學（目的）用 go to school，不加 the","部分影響"],
 /* 連接詞 */
 [/\balthough([^.!?]*?),\s*but\b/gi,"Although$1,","連接詞","although 與 but 不能同時使用，刪去其一","否"],
 [/\bbecause([^.!?]*?),\s*so\b/gi,"Because$1,","連接詞","because 與 so 不能同時使用，刪去其一","否"],
 [/\bin spite that\b/gi,"although","連接詞","in spite of 後接名詞；接子句用 although","部分影響"]
];
var EN_SVA_RULES=[
 [/\b(he|she|it) don't\b/gi,"$1 doesn't","主詞 $1 為第三人稱單數","第三人稱單數否定用 doesn't"],
 [/\b(he|she|it) have\b/gi,"$1 has","主詞 $1 為第三人稱單數","第三人稱單數用 has"],
 [/\b(he|she|it) (go|play|like|want|need|make|take|study|watch|teach)\b/gi,function(m,s,v){var map={go:"goes",play:"plays",like:"likes",want:"wants",need:"needs",make:"makes",take:"takes",study:"studies",watch:"watches",teach:"teaches"};return s+" "+map[v.toLowerCase()]},"主詞為第三人稱單數，動詞未加 s","現在簡單式第三人稱單數動詞加 s／es"],
 [/\b(they|we|you) was\b/gi,"$1 were","主詞 $1 為複數（you 亦同）","複數主詞搭配 were"],
 [/\b(they|we|you) is\b/gi,"$1 are","主詞 $1 為複數（you 亦同）","複數主詞搭配 are"],
 [/\b(they|we|you) has\b/gi,"$1 have","主詞 $1 為複數（you 亦同）","複數主詞用 have"],
 [/\bI (is|has|does)\b/g,function(m,v){return "I "+({is:"am",has:"have",does:"do"}[v])},"主詞 I","I 搭配 am／have／do"],
 [/\b(students|teachers|friends|children|people|parents) (is|was|has)\b/gi,function(m,s,v){return s+" "+({is:"are",was:"were",has:"have"}[v.toLowerCase()])},"主詞 $1 為複數","複數主詞搭配 are／were／have"],
 [/\b(everyone|everybody|someone|somebody) (are|were)\b/gi,function(m,s,v){return s+" "+({are:"is",were:"was"}[v.toLowerCase()])},"主詞 $1 視為單數","不定代名詞 everyone 等視為單數"],
 [/\bThere is (many|several|two|three|four|five)\b/g,"There are $1","there be 後接複數名詞","後接複數時用 There are"],
 [/\bThere are (a|an|one)\b/g,"There is $1","there be 後接單數名詞","後接單數時用 There is"]
];
var EN_TENSE_RULES=[
 [/\b(have|has|had) (went|came|ate|saw|did|wrote|spoke|took|gave)\b/gi,function(m,a,v){return a+" "+{went:"gone",came:"come",ate:"eaten",saw:"seen",did:"done",wrote:"written",spoke:"spoken",took:"taken",gave:"given"}[v.toLowerCase()]},"現在完成式","have／has 後接過去分詞，不是過去式"],
 [/\bdid (not )?(went|came|ate|saw|took|gave|bought|thought)\b/gi,function(m,n,v){return "did "+(n||"")+{went:"go",came:"come",ate:"eat",saw:"see",took:"take",gave:"give",bought:"buy",thought:"think"}[v.toLowerCase()]},"過去簡單式","did 後接原形動詞"],
 [/\b(was|were) (go|come|eat|play|study|watch)\b/gi,function(m,a,v){return a+" "+v+"ing"},"過去進行式","was／were 後接 V-ing 表示當時正在進行"],
 [/\bwill (went|came|was|ate|saw)\b/gi,function(m,v){return "will "+{went:"go",came:"come",was:"be",ate:"eat",saw:"see"}[v.toLowerCase()]},"未來式","will 後接原形動詞"],
 [/\b(choosed|teached|buyed|thinked|goed|eated|writed|speaked|bringed|catched|drived|happend)\b/gi,function(m){return {choosed:"chose",teached:"taught",buyed:"bought",thinked:"thought",goed:"went",eated:"ate",writed:"wrote",speaked:"spoke",bringed:"brought",catched:"caught",drived:"drove",happend:"happened"}[m.toLowerCase()]},"過去簡單式","不規則動詞過去式需用正確字形"]
];
var EN_PRESENT_PAST={go:"went",come:"came",eat:"ate",see:"saw",take:"took",give:"gave",buy:"bought",think:"thought",feel:"felt",is:"was",are:"were",has:"had",have:"had",play:"played",study:"studied",watch:"watched",visit:"visited"};

function gradeEnLocal(){
  var raw=enText.value.trim();
  var source=$("en-source").value, prompt=$("en-prompt").value.trim();
  var taskLines=$("en-task").value.split(/\n/).map(function(s){return s.trim()}).filter(Boolean);
  if(enWords(raw).length<20){
    var enPhotos=uploadCount("en");
    renderTableResult($("en-result"),{score:0,max:20,grade:enPhotos?"照片需 AI 後端":"字數不足",
      note:enPhotos
        ?"已收到 "+enPhotos+" 張作文照片。照片批改需要連上公開網站的 AI 後端，文字初評無法處理照片；也可以先貼上作文文字進行文字初評。"
        :"文章太短，無法評分。請寫完（建議至少 120 字）再送出批改，或上傳手寫作文照片；不為湊數虛構錯誤。",
      html:'<div class="note-box">'+(enPhotos
        ?"照片已上傳（共 "+enPhotos+" 張）。請連上公開網站的 AI 後端以照片批改，或把作文文字貼在上方文字框進行文字初評，報告一樣能列印。"
        :"目前僅 "+enWords(raw).length+" 字。先依題目寫出開頭、主體與結尾，再回來批改。")+"</div>",
      copyText:raw||"（尚未輸入作文）",copyLabel:"複製目前內容",filename:"英文作文批改.pdf",
      report:enPhotos?"已上傳 "+enPhotos+" 張作文照片；照片批改需要連上公開網站的 AI 後端。":"字數不足，無法評分。"});
    return;
  }
  var general=[],sva=[],tense=[],structure=[],revised=raw;
  function capLike(m,to){if(/^[A-Z]/.test(m)&&/^[a-z]/.test(to))return to.charAt(0).toUpperCase()+to.slice(1);return to}
  function applyRules(rules,list,fields){
    rules.forEach(function(r){
      revised=revised.replace(r[0],function(){
        var m=arguments[0],offset=arguments[arguments.length-2];
        var to;
        if(typeof r[1]==="function"){to=r[1].apply(null,arguments)}
        else{to=m.replace(r[0],r[1])}
        to=capLike(m,to);
        if(to!==m){
          var item={from:m,to:to,pos:offset};
          fields.forEach(function(f,i){item[f]=r[2+i]});
          list.push(item);
        }
        return to;
      });
    });
  }
  applyRules(EN_SVA_RULES,sva,["basis","rule"]);
  applyRules(EN_TENSE_RULES,tense,["tenseName","why"]);
  /* tense: time adverb + wrong verb form (both orders) */
  var pastTime="(yesterday|last night|last week|last year|last month)";
  var presVerbs=Object.keys(EN_PRESENT_PAST).join("|");
  revised=revised.replace(new RegExp("\\b"+pastTime+"\\b([^.!?]{0,60}?)\\b("+presVerbs+")\\b","gi"),function(m,t,mid,v,offset){
    var to=t+mid+EN_PRESENT_PAST[v.toLowerCase()];
    tense.push({from:m,to:to,pos:offset,tenseName:"過去簡單式",why:"句中有過去時間副詞 "+t+"，動詞須用過去式"});
    return to;
  });
  revised=revised.replace(new RegExp("\\b("+presVerbs+")\\b([^.!?]{0,60}?)\\b"+pastTime+"\\b","gi"),function(m,v,mid,t,offset){
    if(/^(was|were|had)$/i.test(v))return m;
    var to=EN_PRESENT_PAST[v.toLowerCase()]+mid+t;
    tense.push({from:m,to:to,pos:offset,tenseName:"過去簡單式",why:"句中有過去時間副詞 "+t+"，動詞須用過去式"});
    return to;
  });
  revised=revised.replace(/\b(tomorrow|next week|next year)\b([^.!?]{0,60}?)\b(went|came|was|ate|saw|bought)\b/gi,function(m,t,mid,v,offset){
    var base={went:"go",came:"come",was:"be",ate:"eat",saw:"see",bought:"buy"}[v.toLowerCase()];
    var to=t+mid+"will "+base;
    tense.push({from:m,to:to,pos:offset,tenseName:"未來式",why:"句中有未來時間副詞 "+t+"，不可用過去式"});
    return to;
  });
  applyRules(EN_RULES,general,["cat","why","impact"]);
  /* spelling (per occurrence, repeated errors listed each time) */
  revised=revised.replace(/[A-Za-z]+/g,function(w,offset){
    var low=w.toLowerCase();
    if(SPELL[low]&&["informations","advices","furnitures","equipments","homeworks","knowledges","peoples","childrens","lifes","wifes"].indexOf(low)<0&&
       ["choosed","teached","buyed","thinked","goed","eated","writed","speaked","bringed","catched","drived","happend"].indexOf(low)<0){
      var to=capLike(w,SPELL[low]);
      general.push({from:w,to:to,pos:offset,cat:"拼字",why:"拼字或字形錯誤",impact:"否"});
      return to;
    }
    return w;
  });
  revised=revised.replace(/(^|[\s(])i(?=[\s.,!?;:'’]|$)/g,function(m,pre,offset){
    general.push({from:"i",to:"I",pos:offset,cat:"拼字",why:"代名詞 I 永遠大寫（大小寫錯誤）",impact:"否"});
    return pre+"I";
  });
  revised=revised.replace(/([.!?]\s+)([a-z])/g,function(m,p1,p2,offset){
    general.push({from:p1.trim()+" "+p2,to:p1.trim()+" "+p2.toUpperCase(),pos:offset,cat:"拼字",why:"句首字母要大寫（大小寫錯誤）",impact:"否"});
    return p1+p2.toUpperCase();
  });
  revised=revised.replace(/\s+([,.!?;:])/g,function(m,p,offset){
    general.push({from:" "+p,to:p,pos:offset,cat:"標點符號",why:"標點符號前不加空格",impact:"否"});return p;
  });
  revised=revised.replace(/([,.!?;:])([A-Za-z])/g,function(m,p,l,offset){
    general.push({from:p+l,to:p+" "+l,pos:offset,cat:"標點符號",why:"標點符號後要加一個空格",impact:"否"});return p+" "+l;
  });
  /* sentence structure */
  revised=revised.replace(/(^|[.!?]\s+)(Because|Although|When|If|Since|While)\s+([^,.!?]{3,60})([.!?])/g,function(m,pre,sub,body,end,offset){
    var to=pre+body.charAt(0).toUpperCase()+body.slice(1)+end;
    structure.push({from:sub+" "+body+end,to:body.charAt(0).toUpperCase()+body.slice(1)+end,pos:offset,
      problem:"片段句："+sub+" 引導從屬子句，不能單獨成句",why:"刪去從屬連接詞成為完整句，或補上主要子句"});
    return to;
  });
  revised=revised.replace(/\b(My mother|My father|The teacher|The student|My friend) (he|she|they)\b/g,function(m,s,p,offset){
    structure.push({from:m,to:s,pos:offset,problem:"雙重主詞",why:"英文一句只能有一個主詞，刪去重複代名詞"});
    return s;
  });
  revised=revised.replace(/\b(The|This|That|My|His|Her) ([a-z]+) (very|so|really) (interesting|important|difficult|easy|good|bad|happy|useful|beautiful)\b/g,function(m,a,n,adv,adj,offset){
    var to=a+" "+n+" is "+adv+" "+adj;
    structure.push({from:m,to:to,pos:offset,problem:"缺少 be 動詞，句子不完整",why:"形容詞作補語前須加 be 動詞"});
    return to;
  });
  /* run-on: very long sentence */
  var sentList=raw.match(/[^.!?]+[.!?]+/g)||[raw];
  sentList.forEach(function(s){
    if(enWords(s).length>45){
      structure.push({from:trunc(s.trim(),90),to:"拆成兩句（在主要子句交界處加句號）",pos:raw.indexOf(s),
        problem:"run-on sentence：單句超過 45 字",why:"長句易造成指涉不清，適度拆句並補連接詞"});
    }
  });
  [general,sva,tense,structure].forEach(function(l){l.sort(function(a,b){return a.pos-b.pos})});

  var words=enWords(raw),wc=words.length;
  var paras=raw.split(/\n\s*\n/).filter(function(p){return p.trim()}).length;
  var sentences=sentList.filter(function(s){return enWords(s).length>2}).length||1;
  var avgLen=wc/sentences;
  var lower=" "+raw.toLowerCase()+" ";
  var trans=TRANSITIONS.filter(function(t){return lower.indexOf(t)>-1}).length;
  var uniq={};words.forEach(function(w){uniq[w.toLowerCase()]=1});
  var diversity=Object.keys(uniq).length/wc;
  var longWords=words.filter(function(w){return w.length>=7}).length/wc;
  var totalErr=general.length+sva.length+tense.length+structure.length;
  var errRate=totalErr/Math.max(sentences,1);

  function level(v){return clamp(Math.round(v),0,5)}
  var cScore=level(0.8+(wc>=120?1.7:wc/120*1.7)+(paras>=3?0.9:paras*0.3)+(sentences>=8?0.7:sentences*0.08));
  var oScore=level(0.8+(paras>=3?1.6:paras*0.5)+clamp(trans,0,5)*0.36);
  var gScore=level(4.6-errRate*2.6-(avgLen<7?0.7:0)-(avgLen>30?0.5:0));
  var vScore=level(0.9+diversity*2.2+longWords*1.8-general.filter(function(x){return x.cat==="拼字"}).length*0.15);
  var total=clamp(Math.round((cScore*0.3+oScore*0.2+gScore*0.3+vScore*0.2)*4),0,20);
  if(wc<60)total=Math.min(total,8);
  var gradeLabel=total>=17?"優":total>=13?"可（中上）":total>=9?"可":total>=5?"差":"劣／基礎待建立";
  var sourceNote=source==="official"
    ?"題目標示為正式學測題目；本頁未取得該年度官方評分原則全文核對，屬依大考中心評分架構之模擬評分，不宣稱為大考中心正式評分。段落與字數扣分依適用年度規準，未確認前不自行扣分。"
    :source==="mock"
    ?"依大考中心評分架構之模擬評分（模擬考／自修／自行命題），非大考中心正式評分。"
    :"題目來源未註明，評分假設：依大考中心評分架構之模擬評分，非大考中心正式評分；題目與配分資訊不足處已於題意表標示。";
  var firstSent=trunc((sentList[0]||raw).trim(),90);
  var lastSent=trunc((sentList[sentList.length-1]||"").trim(),90);

  /* 1 題意表 */
  var taskRows=[];
  taskRows.push(["寫作主題",esc(prompt||"未提供題目"),prompt?"部分完成":"無法確認",
    prompt?"已依題目「"+esc(prompt)+"」檢核開頭："+esc(firstSent):"未提供題目，無法判斷切題程度，評分假設為一般學測作文"]);
  if(taskLines.length){
    taskLines.forEach(function(t,i){
      var kw=(t.match(/[A-Za-z]{4,}/g)||[]).map(function(w){return w.toLowerCase()});
      var hit=kw.length?kw.some(function(w){return lower.indexOf(w)>-1}):null;
      taskRows.push(["任務"+(i+1),esc(t),hit===true?"已完成":hit===false?"部分完成":"部分完成",
        hit===null?"任務為中文敘述，須對照題目原文與全文人工確認；本頁先以段落與內容完整度檢核":"依關鍵字與全文內容檢核；未完成部分會反映在內容指標"]);
    });
  }else{
    taskRows.push(["任務一","未提供作答提示","無法確認","評分假設：依一般學測任務（回應主題＋說明理由）檢核，不假裝掌握官方規準"]);
    taskRows.push(["任務二","未提供作答提示","無法確認","若題目有第二段指定任務，請填入作答提示後重新批改"]);
  }
  taskRows.push(["段落安排","依題目要求判斷（未確認年度規準前不自行扣分）",paras>=2?"符合":"部分符合",
    "全文 "+paras+" 段"+(paras<2?"；未分段是否扣 1 分依適用年度規準，本頁不自行扣分":"；多段不扣分")]);
  taskRows.push(["字數要求","依適用規準判斷",wc>=120?"符合":"不足",
    "全文 "+wc+" 字"+(wc<120?"；字數明顯不足是否扣 1 分依適用年度規準，且與未分段不重複扣分":"")]);

  /* 2 評分表 */
  function band(s){return s>=4?"優（4–5）":s===3?"可（3）":s>=1?"差（1–2）":"劣（0）"}
  var errExamples=[general[0],sva[0],tense[0],structure[0]].filter(Boolean)
    .map(function(x){return x.from+" → "+x.to}).join("；")||"未偵測到主要錯誤";
  var scoreRows=[
    ["內容",band(cScore)+"・診斷 "+cScore+"/5","開頭："+esc(firstSent)+"；全文 "+wc+" 字、"+sentences+" 句",
      wc>=120?"主題與細節發展大致完整":"字數或細節不足，限制內容表現"],
    ["組織",band(oScore)+"・診斷 "+oScore+"/5","共 "+paras+" 段，偵測到轉承語 "+trans+" 種；結尾："+esc(lastSent),
      paras>=3&&trans>=3?"開頭、發展、結尾與銜接大致清楚":"段落或轉承語不足，影響連貫"],
    ["文法、句構",band(gScore)+"・診斷 "+gScore+"/5","共偵測 "+totalErr+" 處錯誤（平均每句 "+errRate.toFixed(1)+" 處）："+esc(errExamples),
      errRate>1?"錯誤頻繁，明顯影響文意":"錯誤未嚴重妨礙理解"],
    ["字彙、拼字",band(vScore)+"・診斷 "+vScore+"/5","用字多樣性 "+Math.round(diversity*100)+"%，拼字類錯誤 "+general.filter(function(x){return x.cat==="拼字"}).length+" 處",
      diversity<0.45?"用字重複偏高":"用字大致精確"],
    {__total:true,cells:["整體總分",total+" / 20 分（整數）","整體式評分：先讀完整篇再以四項指標檢核，四項診斷不直接加總為官方公式",
      "主要理由：內容 "+cScore+"、組織 "+oScore+"、文法句構 "+gScore+"、字彙拼字 "+vScore+" 的整體表現"]}
  ];
  /* 3 評語表 */
  var catCount={};general.concat(sva.map(function(){return{cat:"主詞動詞一致"}}),tense.map(function(){return{cat:"時態"}}),structure.map(function(){return{cat:"句子結構"}}))
    .forEach(function(x){catCount[x.cat]=(catCount[x.cat]||0)+1});
  var topCats=Object.keys(catCount).sort(function(a,b){return catCount[b]-catCount[a]}).slice(0,3);
  var commentRows=[
    ["目前整體表現","總分 "+total+"/20（"+gradeLabel+"）。全文 "+wc+" 字、"+paras+" 段，開頭為「"+esc(firstSent)+"」；"+(totalErr?"共偵測 "+totalErr+" 處可修正錯誤。":"未偵測到常見錯誤。")],
    ["最主要的失分原因",topCats.length?topCats.map(function(c){return c+"（"+catCount[c]+" 處）"}).join("、"):"無明顯失分項；可再提升內容深度與句型變化"],
    ["優先修正順序","先處理題意完成度與影響理解的錯誤（"+(topCats[0]||"內容發展")+"），再處理拼字、標點等不影響語意者"],
    ["下一階段目標",(wc<120?"先寫滿 120 字並補具體例證；":"")+(paras<3?"分段並善用轉承語；":"")+"把重複錯誤類型（"+(topCats.join("、")||"句型變化")+"）練到自動正確，再追求句型與用字變化"]
  ];
  /* 4 一般錯誤表 */
  var generalRows=[],seenCat={};
  general.forEach(function(x,i){
    seenCat[x.cat]=1;
    generalRows.push([String(i+1),esc(x.cat),'<span class="from">'+esc(x.from)+'</span>','<span class="to">'+esc(x.to)+"</span>",esc(x.why),esc(x.impact)]);
  });
  EN_GENERAL_CATS.forEach(function(c){
    if(!seenCat[c])generalRows.push(["—",esc(c),"未發現","—","本類已逐句檢核，未發現此類錯誤","—"]);
  });
  function specialTable(list,headers,rowFn){
    var shown=list.slice(0,10);
    var rows=shown.length?shown.map(rowFn):[["—","未發現此類錯誤","—","—","—"]];
    var note=list.length>10?"共偵測 "+list.length+" 個，依文章順序列出前 10 個，另有更多同類錯誤。"
      :list.length===0?"未發現此類錯誤。"
      :list.length<5?"實際錯誤不足 5 個，已全部列出（共 "+list.length+" 個），不為湊數製造錯誤。"
      :"共列出 "+shown.length+" 個（5–10 個範圍內）。";
    return diagTable(headers,rows)+'<p class="count-note">'+esc(note)+"</p>";
  }
  var revisedWords=enWords(revised).length;
  var fixFocus=topCats.length?topCats.join("、"):"無主要錯誤，保留原意僅做格式整理";
  var html=
    "<h4>1. 題意與任務完成度表</h4>"+diagTable(["檢核項目","題目要求","學生完成情形","對評分的影響"],taskRows)+
    "<h4>2. 20 分制評分表與總分</h4>"+diagTable(["評分項目","分項診斷","具體證據","對總分的影響"],scoreRows)+
    "<h4>3. 整體評語與主要失分原因表</h4>"+diagTable(["項目","評語"],commentRows)+
    "<h4>4. 一般錯誤完整診斷表（共 "+general.length+" 處）</h4>"+
      diagTable(["編號","錯誤類別","原文／錯誤片段","建議修正","錯誤原因與規則","是否影響語意"],generalRows)+
    "<h4>5. 主詞動詞一致錯誤表</h4>"+
      specialTable(sva,["編號","原句／錯誤片段","正確寫法","判斷依據","文法規則"],function(x,i){
        return [String(i+1),'<span class="from">'+esc(x.from)+'</span>','<span class="to">'+esc(x.to)+"</span>",esc(x.basis),esc(x.rule)]})+
    "<h4>6. 時態錯誤表</h4>"+
      specialTable(tense,["編號","原句／錯誤片段","正確寫法","應使用的時態","判斷依據與原因"],function(x,i){
        return [String(i+1),'<span class="from">'+esc(x.from)+'</span>','<span class="to">'+esc(x.to)+"</span>",esc(x.tenseName),esc(x.why)]})+
    "<h4>7. 句子結構錯誤表</h4>"+
      specialTable(structure,["編號","原句／錯誤片段","正確寫法","結構問題","修正原理"],function(x,i){
        return [String(i+1),'<span class="from">'+esc(x.from)+'</span>','<span class="to">'+esc(x.to)+"</span>",esc(x.problem),esc(x.why)]})+
    "<h4>8. 修正後的完整英文作文</h4>"+
      diagTable(["項目","內容"],[
        ["修正版英文作文",esc(revised).replace(/\n/g,"<br>")],
        ["修正重點",esc(fixFocus)+"。保留學生原意與主要內容，未新增未表達的經驗或立場"],
        ["修正版字數",revisedWords+" 字（英文單詞數）"]
      ])+
    "<h4>9. 進階優化建議表</h4>"+
      diagTable(["優先順序","改善方向","目前問題","具體做法","修正後的效果"],[
        ["1","題意與內容",wc<120?"字數 "+wc+"，細節不足":"主題已回應，例證可再具體","逐項對照作答提示，每個主張補一個具體例子","提高內容完整度"],
        ["2","組織與連貫",paras<3?"僅 "+paras+" 段":"轉承語 "+trans+" 種","開頭點題、主體分段、結尾回扣，善用 however／therefore／for example","提高可讀性"],
        ["3","文法與句構",topCats.length?"主要錯誤："+esc(topCats.join("、")):"錯誤少，可增加句型變化","優先練習重複錯誤的規則，寫完逐句檢查主詞、時態與句構","降低重複錯誤"],
        ["4","字彙與搭配",diversity<0.45?"用字重複率偏高":"用字大致精確","累積正確片語與搭配詞，避免中式英文直譯","提高用字精確度"]
      ]);
  function plainRows(rows){return rows.map(function(r){return (r.__total?r.cells:r).join("｜").replace(/<[^>]+>/g,"")}).join("\n")}
  var report="競業私塾｜學測英文作文批改（大考中心評分標準・完整錯誤診斷版）\n"+sourceNote+
    "\n題目："+(prompt||"（未填）")+"\n整體總分："+total+" / 20 分\n\n1. 題意與任務完成度表\n"+plainRows(taskRows)+
    "\n\n2. 20 分制評分表\n"+plainRows(scoreRows)+"\n\n3. 整體評語表\n"+plainRows(commentRows)+
    "\n\n4. 一般錯誤完整診斷表\n"+plainRows(generalRows)+
    "\n\n5. 主詞動詞一致（共 "+sva.length+" 個）\n"+(sva.map(function(x){return x.from+" → "+x.to+"（"+x.rule+"）"}).join("\n")||"未發現此類錯誤")+
    "\n\n6. 時態（共 "+tense.length+" 個）\n"+(tense.map(function(x){return x.from+" → "+x.to+"（"+x.tenseName+"："+x.why+"）"}).join("\n")||"未發現此類錯誤")+
    "\n\n7. 句子結構（共 "+structure.length+" 個）\n"+(structure.map(function(x){return x.from+" → "+x.to+"（"+x.problem+"）"}).join("\n")||"未發現此類錯誤")+
    "\n\n8. 修正版英文作文（"+revisedWords+" 字）\n"+revised+"\n修正重點："+fixFocus+
    "\n\n原文：\n"+raw;
  renderTableResult($("en-result"),{score:total,max:20,grade:gradeLabel+"・模擬評分",
    note:sourceNote,html:html,copyText:revised,copyLabel:"複製修正版作文",
    filename:"英文作文批改.pdf",report:report});
}


/* ---------- Chinese ---------- */
var zhText=$("zh-text");
function zhChars(t){return (t.match(/[\u4e00-\u9fff]/g)||[]).length}
function zhMeta(){
  var t=zhText.value;
  $("zh-count").textContent=zhChars(t)+" 字";
  $("zh-para").textContent=t.split(/\n\s*\n/).filter(function(p){return p.trim()}).length+" 段";
  $("zh-target").textContent=$("zh-type").value==="know"?"知性題建議約 400 字":"感性題建議約 600 字";
}
zhText.addEventListener("input",zhMeta);
$("zh-type").addEventListener("change",zhMeta);

var ZH_TYPO={"既使":"即使","迫不急待":"迫不及待","再接再勵":"再接再厲","一愁莫展":"一籌莫展",
"濫芋充數":"濫竽充數","按步就班":"按部就班","甘敗下風":"甘拜下風","直接了當":"直截了當",
"默守成規":"墨守成規","鼎立相助":"鼎力相助","莫明其妙":"莫名其妙","不徑而走":"不脛而走",
"世外桃園":"世外桃源","金壁輝煌":"金碧輝煌","再接再力":"再接再厲","一股作氣":"一鼓作氣",
"美侖美奐":"美輪美奐","穿流不息":"川流不息","談笑風聲":"談笑風生","一望無銀":"一望無垠",
"自暴自起":"自暴自棄","遷就":"遷就","以經":"已經","在乎":"在乎","因該":"應該","覺的":"覺得",
"好象":"好像","做為":"作為","做事":"做事","必需品":"必需品","渡過難關":"度過難關","渡假":"度假","紀念":"紀念","記的":"記得","看的到":"看得到",
"聽的見":"聽得見","跑的快":"跑得快","高興的跳":"高興地跳","慢慢的走":"慢慢地走",
"仔細的看":"仔細地看","努力的學習":"努力地學習","開心的笑":"開心地笑","認真的寫":"認真地寫",
"快樂的玩":"快樂地玩","靜靜的聽":"靜靜地聽","偷偷的看":"偷偷地看","漸漸的":"漸漸地",
"默默的":"默默地","輕輕的":"輕輕地","深深的":"深深地","狠狠的":"狠狠地"};
delete ZH_TYPO["遷就"];delete ZH_TYPO["在乎"];delete ZH_TYPO["必需品"];delete ZH_TYPO["紀念"];delete ZH_TYPO["做事"];

$("zh-sample").addEventListener("click",function(){
  $("zh-type").value="feel";$("zh-source").value="C";
  $("zh-prompt").value="標籤與自我認同";
  $("zh-task").value="寫出一段被貼標籤的經驗\n說明情感轉變與反思\n約 600 字";
  zhText.value="高一那年，我因為數學段考不及格，被同學笑說是「文科腦」。既使我努力的學習，午休時看著考卷上紅色的分數，心裡還是很難受。那天放學，我一個人慢慢的走回家，媽媽什麼也沒問，只把一碗熱湯放在我面前。\n\n後來我開始每天放學後留下來問老師問題。起初我覺的很丟臉，怕別人覺得我笨，但老師說，願意問問題的人，才是真的想學會。慢慢的，我發現標籤只是別人看我的方式，不是我全部的樣子。\n\n現在再想起那張考卷，我不再只感到羞愧。我學會撕下標籤，用自己的行動證明價值。只要再接再勵，一步一步走出屬於自己的路，就能找到真正的自我認同。";
  zhMeta();
});
$("zh-sample-know").addEventListener("click",function(){
  $("zh-type").value="know";$("zh-source").value="C";
  $("zh-prompt").value="標籤與自我認同";
  $("zh-task").value="分析標籤形成的原因\n提出你對標籤與自我認同的看法\n須舉例說明\n約 400 字";
  zhText.value="在這個資訊爆炸的時代，人們很容易被貼上標籤。既使我們努力的學習，也常常因為一次失敗就被認為是不夠努力的人。這種標籤讓許多人一愁莫展，甚至開始懷疑自己。\n\n然而，標籤並不等於一個人的全部。一個學生可能數學不好，但他在音樂上卻有驚人的天分。如果我們只用單一標準看人，就會錯過許多美好的可能。我覺的，真正重要的是認識自己，而不是活在別人的眼光裡。\n\n因此，我們應該學會撕下標籤，用自己的行動證明價值。只要再接再勵，慢慢的走出屬於自己的路，就能找到真正的自我認同。";
  zhMeta();
});
$("zh-clear").addEventListener("click",function(){resetTool("zh")});

var ZH_MATERIALS=[
 {keys:["母親","媽媽","親情","家","父親","阿嬤","奶奶"],
  quote:"誰言寸草心，報得三春暉。",source:"孟郊《遊子吟》",meaning:"子女的孝心難以回報父母如春暉般的恩情",
  idioms:[["寸草春暉","比喻子女難以報答父母恩情","寫親情與感恩時"],["刻骨銘心","印象深刻，永遠不忘","寫難忘的家庭記憶時"]]},
 {keys:["時間","回憶","歲月","畢業","離別","青春"],
  quote:"逝者如斯夫，不舍晝夜。",source:"《論語・子罕》",meaning:"時光如流水不斷流逝，應珍惜當下",
  idioms:[["白駒過隙","時間過得很快","寫歲月流逝時"],["歷久彌新","經久不衰，更加鮮明","寫回憶或情感經時間沉澱時"]]},
 {keys:["標籤","認同","自我","失敗","挫折","努力","成長","夢想"],
  quote:"路漫漫其修遠兮，吾將上下而求索。",source:"屈原《離騷》",meaning:"前路漫長，仍堅持探索與追求",
  idioms:[["再接再厲","一次又一次繼續努力","寫挫折後不放棄時"],["厚積薄發","累積充足後才發揮出來","寫長期努力終有成果時"]]},
 {keys:["科技","手機","網路","社群","媒體","資訊","人工智慧","AI"],
  quote:"不識廬山真面目，只緣身在此山中。",source:"蘇軾《題西林壁》",meaning:"身在其中反而看不清全貌，需跳脫自身角度",
  idioms:[["明辨是非","分清正確與錯誤","寫面對資訊洪流需判斷時"],["適可而止","做到適當程度就停止","寫科技使用須節制時"]]}
];
var ZH_DEFAULT_MATERIAL={quote:"不識廬山真面目，只緣身在此山中。",source:"蘇軾《題西林壁》",
  meaning:"身在其中反而看不清全貌，需跳脫自身角度",
  idioms:[["刻骨銘心","印象深刻，永遠不忘","寫難忘經驗時"],["歷久彌新","經久不衰，更加鮮明","寫情感或領悟經時間沉澱時"]]};

function gradeZhLocal(){
  var raw=zhText.value.trim(),type=$("zh-type").value,source=$("zh-source").value;
  var prompt=$("zh-prompt").value.trim();
  var taskLines=$("zh-task").value.split(/\n/).map(function(s){return s.trim()}).filter(Boolean);
  var isFeel=type==="feel";
  var typeName=isFeel?"感性題":"知性題";
  var target=isFeel?600:400;
  var chars=zhChars(raw);
  if(chars<80){
    var zhPhotos=uploadCount("zh");
    renderTableResult($("zh-result"),{score:0,max:25,grade:zhPhotos?"照片需 AI 後端":"字數不足",
      note:zhPhotos
        ?"已收到 "+zhPhotos+" 張作文照片。照片批改需要連上公開網站的 AI 後端，文字初評無法處理照片；也可以先貼上文章文字進行文字初評。"
        :"文章太短，無法評分。"+typeName+"建議約 "+target+" 字，請寫完再送出批改，或上傳手寫作文照片；不為湊數虛構診斷。",
      html:'<div class="note-box">'+(zhPhotos
        ?"照片已上傳（共 "+zhPhotos+" 張）。請連上公開網站的 AI 後端以照片批改，或把文章文字貼在上方文字框進行文字初評，報告一樣能列印。"
        :"目前僅 "+chars+" 字。先寫出完整段落，再回來批改。")+"</div>",
      copyText:raw||"（尚未輸入文章）",copyLabel:"複製目前內容",filename:"國寫批改.pdf",
      report:zhPhotos?"已上傳 "+zhPhotos+" 張作文照片；照片批改需要連上公開網站的 AI 後端。":"字數不足，無法評分。"});
    return;
  }
  /* typo / wording fixes (original kept separate from corrected) */
  var fixes=[],revised=raw,seen={};
  function addFix(from,to,why){var k=from+"→"+to;if(seen[k])return;seen[k]=1;fixes.push([from,to,why])}
  Object.keys(ZH_TYPO).forEach(function(k){
    if(revised.indexOf(k)>-1){addFix(k,ZH_TYPO[k],"常見錯字／用法錯誤");revised=revised.split(k).join(ZH_TYPO[k])}
  });
  revised=revised.replace(/再(家裡|學校|教室|這裡|那裡|心中|眼中)/g,function(m,p){addFix(m,"在"+p,"表示位置用「在」");return "在"+p});
  revised=revised.replace(/在(次|度|三|來一次)/g,function(m,p){addFix(m,"再"+p,"表示重複用「再」");return "再"+p});
  revised=revised.replace(/,/g,function(){addFix(",","，","中文文章使用全形標點");return "，"});
  revised=revised.replace(/\?/g,function(){addFix("?","？","中文文章使用全形標點");return "？"});
  revised=revised.replace(/!/g,function(){addFix("!","！","中文文章使用全形標點");return "！"});
  revised=revised.replace(/([，。！？；：])\1+/g,function(m,p){addFix(m,p,"標點重複");return p});

  var parasArr=raw.split(/\n\s*\n/).filter(function(p){return p.trim()});
  var paras=parasArr.length;
  var sents=(raw.match(/[^。！？\n]+[。！？]/g)||[raw]).map(function(s){return s.trim()}).filter(function(s){return zhChars(s)>3});
  function quote(i){return trunc(sents[clamp(i,0,sents.length-1)]||raw,70)}
  var deCount=(raw.match(/的/g)||[]).length;
  var longSent=sents.filter(function(s){return zhChars(s)>65}).length;
  var connectives=["然而","但是","因此","所以","首先","其次","最後","例如","舉例","相反","此外","不僅","而且","雖然","即使","如果","因為","由此可見","總而言之","換句話說","後來","起初","現在"]
    .filter(function(c){return raw.indexOf(c)>-1}).length;
  var examples=(raw.match(/(例如|舉例|像是|曾經|有一次|記得|當時|那天|那年)/g)||[]).length;
  var feelWords=(raw.match(/(感動|溫暖|眼淚|微笑|心跳|顫抖|陽光|味道|聲音|回憶|夢想|勇氣|害怕|孤單|幸福|難受|羞愧|丟臉|難過|開心|緊張)/g)||[]).length;
  var senseWords=(raw.match(/(看見|聽見|聞到|摸到|熱湯|紅色|聲音|味道|光|風|雨|手|眼神|笑|哭)/g)||[]).length;
  var reasonWords=(raw.match(/(因為|由於|原因|導致|造成|源於|來自|使得)/g)||[]).length;
  var claimWords=(raw.match(/(我認為|我覺得|我覺的|應該|真正|重要的是|由此可見|因此|所以)/g)||[]).length;
  var reflectWords=(raw.match(/(學會|明白|發現|原來|從此|現在|再想起|領悟|改變|不再)/g)||[]).length;
  var hasEnd=/(因此|所以|總之|由此可見|我相信|我認為|願|希望|未來|從此|這讓我|讓我明白|學會|真正的)/.test(raw.slice(-Math.floor(raw.length*0.35)));
  var lenRatio=clamp(chars/target,0,1.2);

  /* internal diagnostic levels (not official sub-scores) */
  var b1,b2,b3,b4;
  if(isFeel){
    b1=clamp(1.5+lenRatio*2+clamp(examples,0,3)*0.6+clamp(senseWords,0,6)*0.25,0,6);
    b2=clamp(1.5+clamp(feelWords,0,6)*0.45+clamp(reflectWords,0,4)*0.55+(hasEnd?0.7:0),0,6);
  }else{
    b1=clamp(1.5+clamp(reasonWords,0,4)*0.7+lenRatio*1.6,0,6);
    b2=clamp(1.5+clamp(claimWords,0,4)*0.55+clamp(examples,0,3)*0.6+lenRatio*1.2,0,6);
  }
  b3=clamp(1.6+(paras>=3?2.1:paras*0.7)+clamp(connectives,0,6)*0.32-longSent*0.25,0,6);
  b4=clamp(4.6-fixes.length*0.4-(deCount/Math.max(chars,1)>0.045?0.7:0)-longSent*0.3+clamp(senseWords,0,5)*0.15,0,6);
  var bScores=[b1,b2,b3,b4];
  var total=clamp(Math.round((b1+b2+b3+b4)/24*25),0,25);
  if(chars<target*0.45)total=Math.min(total,13);
  var grade=total>=22?"A+":total>=20?"A":total>=18?"B+":total>=16?"B":total>=14?"C+":total>=11?"C":"待加強";
  var nextGrade={"A+":"已達最高教學診斷等級","A":"A+","B+":"A","B":"B+","C+":"B","C":"C+","待加強":"C"}[grade];

  var sourceRows;
  if(source==="A"){
    sourceRows=["A 類：正式學測，且使用者標示有該年度官方評分標準",
      "本頁未取得該年度該題官方標準全文核對，標準確認狀態：待提供官方文件；本次不冒充官方配分，改以教學診斷呈現",
      "教學診斷（與官方整體評分區分；四面向不加總為官方總分）"];
  }else if(source==="B"){
    sourceRows=["B 類：正式學測，但未提供官方評分標準",
      "尚未取得可確認的官方評分標準（不套用其他年度或題目的區間）",
      "教學診斷等級與教學建議分數"];
  }else{
    sourceRows=["C 類：模擬考／出版社／教師自編／自主練習",
      "未提供命題者評分規準，依學測精神建立透明教學診斷規準",
      "教學診斷等級（A+／A／B+／B／C+／C）與教學評估分數（25 分制）"];
  }
  var basisRows=[
    ["題目類型",typeName+(prompt?"："+esc(prompt):"（未提供題目）")],
    ["評分依據",esc(sourceRows[0])],
    ["標準確認狀態",esc(sourceRows[1])],
    ["本次評分方式",esc(sourceRows[2])+"；先判是否回應題目，再判"+(isFeel?"敘事、描寫、情感與反思":"論述品質")],
    ["評分限制","以貼上／轉錄文字為準；照片請先轉錄，不清處標「〔字跡不清〕」，引用保留原錯字與標點，原文與修正句分開。缺頁、遮住或字跡不清會限制分析。"+(taskLines.length?"":"未提供題目要求，檢核表依"+typeName+"一般任務建立，題目沒要求者不列為主要扣分理由。")]
  ];

  /* task checklist: judged from actual counts / corresponding original text only */
  function findSentByKeys(keys){
    var best=null,bestScore=0;
    sents.forEach(function(sent){
      var sc=0;keys.forEach(function(k){if(k&&sent.indexOf(k)>-1)sc++});
      if(sc>bestScore){bestScore=sc;best=sent}
    });
    return bestScore>0?trunc(best,80):null;
  }
  function evalWordReq(t){
    var range=t.match(/(\d+)\s*[-~～至]\s*(\d+)\s*字/);
    var single=t.match(/(\d+)\s*字/);
    var status,need;
    if(range){
      var lo=+range[1],hi=+range[2];need=lo+"–"+hi+" 字";
      status=(chars>=lo&&chars<=hi)?"完整":(chars>=lo*0.7&&chars<=hi*1.3)?"部分":"未完成";
    }else if(single){
      var n=+single[1];
      if(/至少|最少|不少於|以上/.test(t)){need="至少 "+n+" 字";status=chars>=n?"完整":chars>=n*0.7?"部分":"未完成"}
      else if(/至多|不超過|最多|上限|以下|以內/.test(t)){need="至多 "+n+" 字";status=chars<=n?"完整":chars<=n*1.2?"部分":"未完成"}
      else{need="約 "+n+" 字";status=(chars>=n*0.85&&chars<=n*1.25)?"完整":chars>=n*0.5?"部分":"未完成"}
    }else{need="約 "+target+" 字（一般建議，題目未明定）";status=(chars>=target*0.85&&chars<=target*1.25)?"完整":chars>=target*0.5?"部分":"未完成"}
    return {need:need,status:status,
      basis:"學生作文實際字數 "+chars+" 字（漢字計），要求為"+need,
      improve:status==="完整"?"字數符合要求":("目前 "+chars+" 字，與要求「"+need+"」仍有差距，請"+(chars<target?"補足內容篇幅":"精簡篇幅"))};
  }
  function evalParaReq(t){
    var m=t.match(/(\d+)\s*段/);
    var status,need;
    if(m){
      var n=+m[1];
      if(/至少|最少|不少於|以上/.test(t)){need="至少 "+n+" 段";status=paras>=n?"完整":paras>=n-1?"部分":"未完成"}
      else{need=n+" 段";status=paras===n?"完整":Math.abs(paras-n)===1?"部分":"未完成"}
    }else{need="段落安排合理（一般檢核，題目未明定段數）";status=paras>=3?"完整":paras===2?"部分":"未完成"}
    return {need:need,status:status,
      basis:"學生作文實際段落數 "+paras+" 段，要求為"+need,
      improve:status==="完整"?"段落數符合要求":"目前 "+paras+" 段，請依要求調整分段（開頭／主體／結尾）"};
  }
  var CONCEPTS=["標籤","自我認同","認同","原因","成因","看法","觀點","主張","立場","理由","例證","例子","經驗","經歷","事件","情感","感受","情緒","轉變","反思","意義","比較","對策","解決","溝通","現象","問題","影響","人物","描寫","細節","材料","引文","圖表","科技","手機","網路","社群","媒體","母親","父親","親情","時間","回憶","失敗","挫折","努力","成長","夢想","環境","社會","文化","教育","學習","溝通","價值","選擇","自由","責任"];
  function taskTerms(t){
    var terms=[];
    CONCEPTS.forEach(function(c){if(t.indexOf(c)>-1&&terms.indexOf(c)<0)terms.push(c)});
    var cleaned=t.replace(/(分析|說明|提出|寫出|描述|敘述|討論|探討|表達|闡述|指出|呈現|結合|運用|使用|進行|加以|舉例|一段|被|須|必須|請|你|我|的|了|並|且|同時|至少|約)/g," ");
    cleaned.split(/[與及和或、，,；;：:\s]+/).forEach(function(part){
      part=part.trim();
      var containsConcept=CONCEPTS.some(function(c){return c!==part&&part.indexOf(c)>-1});
      if(part.length>=2&&part.length<=6&&!/^\d+$/.test(part)&&!containsConcept&&terms.indexOf(part)<0)terms.push(part);
    });
    return terms;
  }
  function markerFor(t){
    function cnt(re){return (raw.match(re)||[]).length}
    if(/舉例|例子|例證|實例/.test(t))return{count:cnt(/例如|舉例|像是|好比|以[^，。]{1,12}為例/g),label:"明確例證標記（例如／像是／以…為例）",keys:["例如","舉例","像是","好比"]};
    if(/原因|成因|為何|為什麼|形成/.test(t))return{count:reasonWords,label:"因果說明詞（因為／導致／造成等）",keys:["因為","由於","導致","造成","源於","使得","原因"]};
    if(/看法|觀點|主張|立場|判斷|認為/.test(t))return{count:claimWords,label:"主張標記（我認為／應該／因此等）",keys:["我認為","我覺得","我覺的","應該","因此","所以","重要的是"]};
    if(/經驗|經歷|事件|回憶/.test(t))return{count:examples,label:"具體經驗標記（那天／曾經／記得等）",keys:["那天","那年","曾經","有一次","記得","當時"]};
    if(/情感|感受|情緒/.test(t))return{count:feelWords,label:"情感表達詞",keys:["難受","羞愧","感動","害怕","溫暖","難過","開心","丟臉"]};
    if(/轉變|改變|成長/.test(t))return{count:reflectWords+cnt(/轉變/g),label:"轉變標記（後來／慢慢／不再等）",keys:["後來","慢慢","不再","改變","學會","發現"]};
    if(/反思|意義|領悟|體悟/.test(t))return{count:reflectWords,label:"反思標記（學會／明白／發現等）",keys:["學會","明白","發現","原來","領悟","從此"]};
    if(/比較|對比|差異/.test(t))return{count:cnt(/相較|相比|不同|差異|然而|相反/g),label:"比較標記",keys:["相較","相比","不同","然而","相反"]};
    if(/對策|解決|方法|建議/.test(t))return{count:cnt(/應該|可以|透過|藉由|方法|建議/g),label:"對策標記",keys:["應該","可以","透過","藉由","建議"]};
    if(/描寫|細節|畫面/.test(t))return{count:senseWords,label:"感官／動作細節",keys:["看見","聽見","聲音","味道","眼神","熱湯"]};
    return null;
  }
  function evalTaskLine(t){
    var hasWord=/\d+\s*字|字數/.test(t),hasPara=/\d+\s*段|分段|段落/.test(t);
    if(hasWord||hasPara){
      var parts=[],statuses=[];
      if(hasWord){var w=evalWordReq(t);parts.push(w);statuses.push(w.status)}
      if(hasPara){var pa=evalParaReq(t);parts.push(pa);statuses.push(pa.status)}
      var st=statuses.indexOf("未完成")>-1?"未完成":statuses.indexOf("部分")>-1?"部分":"完整";
      return [esc(t),esc(parts.map(function(x){return x.need}).join("；")),st,
        esc(parts.map(function(x){return x.basis}).join("；")),
        esc(parts.filter(function(x){return x.status!=="完整"}).map(function(x){return x.improve}).join("；")||"符合要求")];
    }
    if(/材料|引文|圖表|指定文本/.test(t)&&!findSentByKeys(taskTerms(t))){
      return [esc(t),"依題目結合指定材料","無法確認",
        "未提供指定材料內容，且學生原文中找不到可對應的引用文字，無法確認是否結合材料",
        "請提供指定材料，並在文中明確引用或回應材料內容"];
    }
    var terms=taskTerms(t),marker=markerFor(t);
    var matched=terms.filter(function(k){return raw.indexOf(k)>-1});
    var missing=terms.filter(function(k){return raw.indexOf(k)<0});
    var keys=matched.concat(marker?marker.keys:[]);
    var sent=findSentByKeys(keys);
    if(!terms.length&&!marker){
      return [esc(t),"依題目要求完成此項","無法確認",
        "此要求無法從學生原文中找到可檢核的對應文字，無法確認（不因有填任務文字就判定完成）",
        "請對照題目原文，確認文中是否有直接回應此要求的段落"];
    }
    if(!matched.length&&(!marker||marker.count===0)){
      return [esc(t),"依題目要求完成此項","無法確認",
        "學生原文中未找到與要求關鍵詞（"+esc(terms.join("、")||"—")+"）對應的文字"+(marker?"，亦未偵測到"+marker.label:"")+"，證據不足，無法確認是否完成",
        "在文中直接回應此要求"+(terms.length?"（關鍵詞："+esc(terms.join("、"))+"）":"")+"，並給出具體內容"];
    }
    var coverage=terms.length?matched.length/terms.length:0;
    var strong=marker&&marker.count>=2;
    var status=(coverage>=0.6&&strong)?"完整":"部分";
    var basis=(sent?"原文：「"+sent+"」":"未找到完整對應句")+
      "；要求關鍵詞命中 "+matched.length+"/"+terms.length+(matched.length?"（"+matched.join("、")+"）":"")+
      (marker?"；"+marker.label+"出現 "+marker.count+" 處":"");
    var improve=status==="完整"?"已有對應原文與足夠標記，可再深化內容":
      ("目前僅有部分對應證據"+(missing.length?"，尚未出現："+missing.join("、"):"")+(marker&&marker.count<2?"；"+marker.label+"不足":"")+"，請補具體說明，不要只有提到");
    return [esc(t),"依題目要求完成此項",status,esc(basis),esc(improve)];
  }
  var taskRows;
  if(taskLines.length){
    taskRows=taskLines.map(evalTaskLine);
    if(!taskLines.some(function(t){return /\d+\s*字|字數/.test(t)})){
      var wr=evalWordReq("");taskRows.push(["字數要求（一般建議）",esc(wr.need),wr.status,esc(wr.basis),esc(wr.improve)]);
    }
    if(!taskLines.some(function(t){return /\d+\s*段|分段|段落/.test(t)})){
      var pr=evalParaReq("");taskRows.push(["段落安排（一般檢核）",esc(pr.need),pr.status,esc(pr.basis),esc(pr.improve)]);
    }
  }else{
    var defaultLines=isFeel
      ?[["回應主題","寫出一段具體經驗"],["事件與情境","敘述事件經驗與轉變"],["情感發展","說明情感感受"],["意義反思","提出反思與意義"]]
      :[["核心問題","提出看法與主張"],["原因分析","分析問題形成的原因"],["觀點主張","提出主張與理由"],["例證說明","舉例說明"]];
    taskRows=defaultLines.map(function(d){var r=evalTaskLine(d[1]);r[0]=esc(d[0]);return r});
    var wr2=evalWordReq("約 "+target+" 字");taskRows.push(["字數要求",esc(wr2.need),wr2.status,esc(wr2.basis),esc(wr2.improve)]);
    var pr2=evalParaReq("");taskRows.push(["段落安排",esc(pr2.need),pr2.status,esc(pr2.basis),esc(pr2.improve)]);
  }

  var dims=isFeel?[
    {name:"B1 事件與情境",score:b1,labels:["雜亂","稍微觸及","簡略交代","大致清楚","明確具體","細節鮮明且具有意義"],
     sub:"事件脈絡、情境交代、關鍵轉折、細節選擇",
     good:[["能以具體情境切入，而非空泛開頭","讀者能進入事件現場","再補一個承載情感的細節"],
           ["事件有先後脈絡","敘事不跳躍，情感有發展空間","把關鍵轉折寫得更具體"]],
     bad:[["關鍵轉折交代較簡略","情感轉變容易顯得突然","在轉折處補一句當下的動作或對話，例如：「我停下腳步，第一次沒有低頭走開。」","轉折有依據，情感發展更自然"],
          ["情境細節仍可再選精","細節若與情感無關，只會增加篇幅","保留能承載情感的細節，刪去無功能描寫","細節選擇更集中"],
          ["背景交代可再補一句","讀者需要知道事件為何重要","開頭補時間、地點或人物關係","情境更完整"]]},
    {name:"B2 情感與主旨",score:b2,labels:["情感與題意脫節","情感空泛","情感單一或表層","能表達主要感受","情感與事件相互呼應","情感層次豐富且主旨明確","情感深刻自然且具有餘韻"],
     sub:"主要情感、情感依據、情感轉變、主旨與反思",
     good:[["情感能對應事件，而非只堆形容詞","感受有依據，較真誠","再寫出情感前後層次"],
           ["結尾能收束到主旨","反思與經驗有連結","把領悟寫得更具體"]],
     bad:[["情感轉變的依據可再加強","只寫結果，讀者感受不到過程","補「為何有此感受」：寫出觸動你的那個細節","情感層次更清楚"],
          ["反思與前文連結可再扣緊","反思若太抽象，會像口號","用前文的一個畫面回扣結尾","主旨更有餘韻"],
          ["情感詞彙可更精確","重複使用同一感受詞會顯單一","區分羞愧、害怕、釋然等不同層次","情感更細膩"]]},
    {name:"B3 文章架構",score:b3,labels:["雜亂","鬆散","尚可","適當","完整","嚴謹且具有層次"],
     sub:"開頭功能、事件安排、情感推進、段落銜接、結尾功能",
     good:[["段落安排大致合理","事件與情感能逐步推進","段首可用畫面或時間銜接"],
           ["結尾有收束功能","文章不突然中斷","結尾回扣開頭畫面"]],
     bad:[["段落銜接可再自然","跳段會打斷情感推進","段首加時間或情境轉換句","閱讀更流暢"],
          ["事件比例可再調整","重要轉折若太短，情感鋪陳不足","把篇幅留給關鍵事件","架構更有層次"],
          ["開頭功能可再明確","開頭若太抽象，入題較慢","以具體情境切入再點題","更快抓住讀者"]]},
    {name:"B4 描寫與文辭",score:b4,labels:["不通","通順","平順","流暢","細膩生動","精確自然且具有感染力"],
     sub:"用詞精確度、句型語法、感官與動作描寫、細節與情感連結、修辭與語氣",
     good:[["文句大致通順","讀者能順暢理解","再增加感官或動作細節"],
           ["語氣自然，不刻意煽情","情感較真誠","修辭只在有功能時使用"]],
     bad:[["感官與動作描寫可再增加","只有敘述，畫面感較弱","補一個動作、神情或聲音細節","描寫更生動"],
          ["錯字與用法需修正","錯字會影響文辭表現","依下方修正逐處訂正："+(fixes.length?fixes.map(function(f){return f[0]+"→"+f[1]}).join("、"):"目前未偵測到常見錯字"),"文辭更精確"],
          ["修飾語可再精簡","「的」過多或句子過長會拖沓","刪減重複修飾，長句適度斷開","句子更有節奏"]]}
  ]:[
    {name:"B1 陳述原因",score:b1,labels:["雜亂","稍微觸及","簡略描述","大致描述","明確陳述","具體陳述"],
     sub:"原因交代、因果關係、具體細節",
     good:[["能觸及問題形成的原因","不只描述現象","再補因果鏈"],
           ["原因與題目有關聯","分析方向正確","把原因分層說明"]],
     bad:[["因果關係說明不足","有提到原因，不等於有說明","補「因為……所以……」的推論句","分析更完整"],
          ["原因較籠統","泛論難以說服讀者","把大原因拆成具體因素","陳述更具體"],
          ["細節支持不足","原因缺少實例或現象佐證","補一個生活或社會現象","可信度提升"]]},
    {name:"B2 文章論點",score:b2,labels:["文不對題","空洞","粗淺・泛論","嘗試回應","嘗試溝通並回應","明確回應題目且論證充分"],
     sub:"題目連結性、核心主張、理由與論證、例證與分析",
     good:[["有提出自己的看法","具備論說文基本立場","再用理由支持立場"],
           ["能嘗試回應題目","方向切題","例證後補分析"]],
     bad:[["有立場，但理由支持不足","主張若無論證，容易流於口號","依「主張→理由→例證→分析→回扣」補齊","論證更充分"],
          ["例證與主張關係未說明","例子本身不能自動證明論點","例子後加一句分析它證明了什麼","例證功能明確"],
          ["核心主張可再聚焦","主張太分散會削弱說服力","開頭用一句話點明核心主張","論點更集中"]]},
    {name:"B3 文章架構",score:b3,labels:["雜亂","鬆散","尚可","適當","完整","嚴謹"],
     sub:"開頭功能、主體安排、段落銜接、結尾功能",
     good:[["段落安排大致合理","論述有推進","段首點明本段主張"],
           ["結尾能收束","文章完整","結尾由前文推導而來"]],
     bad:[["段落銜接可再加強","跳段會讓推論斷裂","用「然而／因此／由此可見」銜接","邏輯更清楚"],
          ["主體段功能可再分明","一段塞多個主張會混亂","一段處理一個核心觀點","架構更嚴謹"],
          ["開頭切入可再直接","繞太久才入題會分散焦點","開頭直接點出核心問題","更快進入論述"]]},
    {name:"B4 文章文辭",score:b4,labels:["不通","通順","平順","流暢","暢達"],
     sub:"用詞精確度、句型與語法、語意清晰度、句子節奏",
     good:[["文句大致通順","語意能被理解","再提升用詞精確度"],
           ["語氣平實，不堆砌詞藻","論述較可信","修辭服務論證而非取代論證"]],
     bad:[["用詞精確度可再提升","模糊用詞會削弱主張","把抽象詞換成具體說法","語意更清晰"],
          ["錯字與用法需修正","錯字影響文辭表現","依下方修正逐處訂正："+(fixes.length?fixes.map(function(f){return f[0]+"→"+f[1]}).join("、"):"目前未偵測到常見錯字"),"文辭更精確"],
          ["句子節奏可再調整","長句過多易成病句","適度斷句，長短句交錯","閱讀更流暢"]]}
  ];
  function dimLabel(d){
    var idx=clamp(Math.floor(d.score/6*d.labels.length),0,d.labels.length-1);
    var label=d.labels[idx];
    if(d.name==="B2 文章論點"&&label==="嘗試溝通並回應"&&!/溝通|回應他人|對話/.test(prompt+" "+taskLines.join(" ")))label="嘗試回應";
    return label;
  }
  /* sub-item diagnosis + evidence keys per dimension */
  var explicitExamples=(raw.match(/例如|舉例|像是|好比|以[^，。]{1,12}為例/g)||[]).length;
  if(isFeel){
    dims[0].keys=["那天","那年","當時","後來","媽媽","老師","同學","考卷"];
    dims[0].subs=[["事件脈絡",examples>=2?"大致清楚":examples===1?"簡略交代":"稍微觸及",["那天","那年","當時","後來"],"事件先後是否清楚","補背景與經過"],
      ["情境交代",senseWords>=3?"明確具體":"簡略交代",["媽媽","老師","同學","教室","家"],"背景與人物關係是否交代","補時間、地點或人物關係"],
      ["關鍵轉折",reflectWords>=2?"大致清楚":"簡略交代",["後來","開始","慢慢","不再"],"事件轉變是否合理","在轉折處補動作或對話"],
      ["細節選擇",senseWords>=4?"細節鮮明":"大致清楚",["熱湯","紅色","聲音","眼神","手"],"細節是否支撐主旨","保留承載情感的細節"]];
    dims[1].keys=["難受","羞愧","丟臉","感動","學會","發現","不再","真正的"];
    dims[1].subs=[["主要情感",feelWords>=3?"能表達主要感受":feelWords>=1?"情感單一或表層":"情感空泛",["難受","羞愧","感動","難過","害怕"],"情感是否清楚","寫出感受的具體依據"],
      ["情感依據",examples>=1&&feelWords>=2?"情感與事件相互呼應":"能表達主要感受",["那天","考卷","媽媽","老師"],"是否由事件支撐","以事件細節承載情感"],
      ["情感轉變",reflectWords>=2?"情感與事件相互呼應":"情感單一或表層",["後來","慢慢","不再","現在"],"是否呈現變化","寫出前後感受對照"],
      ["主旨與反思",hasEnd?"情感與事件相互呼應":"情感單一或表層",["學會","發現","真正的","自我"],"反思是否深入","反思扣回前文畫面"]];
    dims[2].keys=["後來","起初","現在","然而","因此","最後"];
    dims[2].subs=[["開頭功能","見原文首句",[],"是否有效切入題目","以具體情境切入"],
      ["事件安排",paras>=3?"適當":"尚可",["後來","起初","開始"],"是否有清楚發展順序","依時間或情感推進分段"],
      ["情感推進",reflectWords>=2?"適當":"尚可",["慢慢","不再","現在"],"是否逐步深化","情感隨事件層層推進"],
      ["段落銜接",connectives>=3?"適當":"尚可",["後來","然而","因此","現在"],"是否重複或跳躍","段首加時間或情境轉換"],
      ["結尾功能",hasEnd?"完整":"尚可",["學會","真正的","從此","未來"],"是否自然統整主旨","結尾回扣開頭或題目"]];
    dims[3].keys=["熱湯","紅色","聲音","慢慢","靜靜","眼神"];
    dims[3].subs=[["用詞精確度",fixes.length?"通順":"平順",fixes.map(function(f){return f[0]}),"用詞是否適切","逐處修正錯字與用法"],
      ["句型與語法",longSent?"通順":"平順",[],"語句是否有病句或過長","長句適度斷開"],
      ["感官與動作描寫",senseWords>=4?"細膩生動":senseWords>=2?"流暢":"平順",["熱湯","聲音","眼神","手","笑"],"描寫是否具體","補動作、神情或感官細節"],
      ["細節與情感連結",senseWords>=2&&feelWords>=2?"流暢":"平順",["熱湯","考卷","媽媽"],"細節是否承載情感","細節與主旨連結"],
      ["修辭與語氣","平順",[],"修辭是否自然","修辭只在有功能時使用"]];
  }else{
    dims[0].keys=["因為","由於","導致","造成","原因","使得","源於"];
    dims[0].subs=[["原因交代",reasonWords>=3?"明確陳述":reasonWords>=1?"簡略描述":"稍微觸及",["因為","由於","原因","導致","造成"],"原因是否清楚或不足；因果詞出現 "+reasonWords+" 處","補原因與結果的連結，例如：「之所以如此，是因為……，進而導致……」"],
      ["因果關係",reasonWords>=2?"大致描述":"簡略描述",["因為","所以","因此","導致","使得"],"推論是否完整","補「因為……所以……」推論句"],
      ["具體細節",explicitExamples>=1||examples>=2?"大致描述":"簡略描述",["例如","像是","學生","社會","生活"],"是否有具體例證或現象支持原因","補一個生活或社會現象佐證"]];
    dims[1].keys=["我認為","我覺得","我覺的","應該","真正","重要的是","因此"];
    dims[1].subs=[["題目連結性",claimWords>=1?"嘗試回應":"空洞",taskTerms(prompt||""),"是否回答核心問題","開頭直接回應題目核心"],
      ["核心主張",claimWords>=2?"嘗試回應":"粗淺・泛論",["我認為","我覺得","我覺的","應該","真正"],"立場是否清楚；有立場不等於有理由","用一句話點明核心主張"],
      ["理由與論證",reasonWords>=2&&claimWords>=2?"嘗試回應":"粗淺・泛論",["因為","因此","所以","由此可見"],"理由是否支持主張；有提到不等於有說明","依主張→理由→例證→分析→回扣補齊"],
      ["例證與分析",explicitExamples>=1?"嘗試回應":"粗淺・泛論",["例如","舉例","像是","好比"],"例證是否有解釋；明確例證標記 "+explicitExamples+" 處","例子後加一句分析它證明了什麼"]];
    dims[2].keys=["然而","因此","所以","首先","其次","最後","由此可見"];
    dims[2].subs=[["開頭功能","見原文首句",[],"是否切入題目","開頭點出核心問題"],
      ["主體安排",paras>=3?"適當":"尚可",["然而","此外","首先","其次"],"段落是否各司其職；全文 "+paras+" 段","一段處理一個核心觀點"],
      ["段落銜接",connectives>=3?"適當":"尚可",["然而","因此","所以","由此可見"],"是否存在跳躍或重複；銜接詞 "+connectives+" 種","用然而／因此／由此可見銜接"],
      ["結尾功能",hasEnd?"完整":"尚可",["因此","所以","總之","真正的","由此可見"],"是否回扣主旨","結論由前文推導並回扣題目"]];
    dims[3].keys=fixes.map(function(f){return f[0]});
    dims[3].subs=[["用詞精確度",fixes.length?"通順":"平順",fixes.map(function(f){return f[0]}),"是否有詞義不當或錯字 "+fixes.length+" 處","逐處修正錯字與用法"],
      ["句型與語法",longSent?"通順":"平順",[],"句型是否有病句或過長句 "+longSent+" 句","長句適度斷開"],
      ["語意清晰度",claimWords>=1?"平順":"通順",["我認為","應該","真正"],"指涉或邏輯是否清楚","抽象詞換成具體說法"],
      ["句子節奏",longSent?"通順":"平順",[],"是否冗長或單調","長短句交錯"]];
  }
  function candidateSents(d){
    var scored=sents.map(function(sent){
      var sc=0;(d.keys||[]).forEach(function(k){if(k&&sent.indexOf(k)>-1)sc++});
      return {sent:sent,sc:sc};
    }).filter(function(x){return x.sc>0}).sort(function(a,b){return b.sc-a.sc});
    var list=scored.map(function(x){return trunc(x.sent,80)});
    if(d.name.indexOf("B3")===0){list=[quote(0),quote(sents.length-1)].concat(list)}
    if(d.name.indexOf("B4")===0&&!list.length)list=[quote(Math.floor(sents.length/2))];
    return list.filter(function(v,i){return list.indexOf(v)===i});
  }
  var dimReportLines=[];
  var dimHtml=dims.map(function(d,di){
    var cands=candidateSents(d);
    function basis(i){
      return cands.length?"原文：「"+esc(cands[i%cands.length])+"」"
        :"目前文章未提供足夠依據，無法確認此項（不虛構原文）";
    }
    var rows=[["程度判定",esc(dimLabel(d))+"（教學診斷標籤，非官方固定等級或獨立配分）",basis(0),
      "子項檢核："+esc(d.sub)+"；全文 "+chars+" 字、"+paras+" 段"]];
    (d.subs||[]).forEach(function(sb,i){
      var sent=sb[2]&&sb[2].length?findSentByKeys(sb[2]):null;
      if(!sent&&sb[0].indexOf("開頭")===0)sent=quote(0);
      if(!sent&&sb[0].indexOf("結尾")===0)sent=quote(sents.length-1);
      rows.push([esc(sb[0]),esc(sb[1]),
        sent?"原文：「"+esc(sent)+"」":"目前文章未提供足夠依據，無法確認此子項",
        esc(sb[3])+"；修改建議："+esc(sb[4])]);
    });
    d.good.forEach(function(g,i){
      rows.push(["優點"+(i+1),esc(g[0]),basis(i),"為何有效："+esc(g[1])+"；進一步提升："+esc(g[2])]);
    });
    d.bad.forEach(function(b,i){
      rows.push(["缺點"+(i+1),esc(b[0]),basis(i+1),
        "為何是問題："+esc(b[1])+"；具體修改範例："+esc(b[2])+"；修改後改善："+esc(b[3])]);
    });
    dimReportLines.push(d.name+"："+dimLabel(d)+"\n"+rows.map(function(r){
      return r.join("｜").replace(/<[^>]+>/g,"")}).join("\n"));
    return "<h5>"+esc(d.name)+"</h5>"+diagTable(["分析項目","程度判定","學生原文依據","評析與修改建議"],rows);
  }).join("");
  var summaryRows=dims.map(function(d){
    return [esc(d.name),esc(d.good.map(function(g){return g[0]}).join("；")),esc(d.bad.map(function(b){return b[0]}).join("；"))];
  });

  var bestDim=dims[bScores.indexOf(Math.max.apply(null,bScores))];
  var weakDim=dims[bScores.indexOf(Math.min.apply(null,bScores))];
  var overallRows=[
    ["整體等級",grade+"（教學診斷等級）"],
    ["建議分數",total+" / 25 分（教學建議分數，非官方分數）"],
    ["評分性質",esc(sourceRows[2])],
    ["主要優勢",esc(bestDim.name)+"相對較佳；原文：「"+esc(quote(0))+"」"],
    ["主要問題",esc(weakDim.name)+"限制提升；原文：「"+esc(quote(sents.length-1))+"」"],
    ["優先改善方向",isFeel?"先補題目完成度與事件—情感連結，再處理文辭":"先補題目完成度與論證品質，再處理詞句潤飾"]
  ];
  var gapRows=[
    ["為何符合目前等級","完成度：全文 "+chars+" 字、"+paras+" 段；最支持面向為"+esc(bestDim.name)+"，原文：「"+esc(quote(1))+"」；限制提升面向為"+esc(weakDim.name)],
    ["為何尚未達到更高等級",grade==="A+"?"已達 A+，以下為精進方向，不刻意貶低：細節選擇與反思／論證可再深化":
      "與 "+nextGrade+" 的差距主要在"+esc(weakDim.name)+"；"+(isFeel?"區分事件不足、細節不足、情感發展不足、反思不足、架構或文辭問題，先處理事件—情感連結":"區分內容缺漏、論證不足、分析不足、架構或文辭問題，先處理論證品質")],
    ["差距類型",isFeel?(examples<2?"事件／細節不足":feelWords<3?"情感發展不足":reflectWords<2?"反思不足":"架構與文辭精進")
      :(reasonWords<2?"內容缺漏／分析不足":examples<1?"論證不足（缺例證）":"架構與文辭精進")]
  ];

  var outlineRows=isFeel?[
    ["開頭","以具體情境切入（時間、地點、一個畫面），不要先下抽象結論"],
    ["事件背景","交代人物關係與事件起因"],
    ["事件發展","寫關鍵經過與轉折，細節承載情感"],
    ["情感深化","事件→重要細節→感受→為何有此感受→改變了什麼理解"],
    ["結尾","回扣開頭畫面或題目，收束反思"],
    ["描寫深化","動作、對話、神情、感官、場景、心理、對比、象徵物件，僅在有功能時使用"],
    ["修改優先順序","離題／未完成→關鍵背景經過→事件情感關聯→關鍵細節與轉折→深化反思→段落銜接→用詞句型標點錯字→最後才名言成語修辭"]
  ]:[
    ["開頭","直接切入核心問題，點明核心主張"],
    ["核心論點",(findSentByKeys(["我認為","我覺得","我覺的","應該","真正","重要的是"])?"學生原文主張：「"+esc(findSentByKeys(["我認為","我覺得","我覺的","應該","真正","重要的是"]))+"」；重寫時以一句話聚焦此主張":"學生原文未找到明確主張句，無法確認核心論點；重寫時先以一句話提出主張")],
    ["主體段一","核心觀點或原因一，附理由"],
    ["主體段二","觀點、例證與分析"],
    ["主體段三","反思、比較或對策延伸（僅題目需要時）"],
    ["結尾","統整並回扣題目，結論由前文推導"],
    ["論證鏈","主張→理由→具體例證→分析→回扣題目（依題型調整，不套同一模板）"],
    ["修改優先順序","離題／未完成→核心主張、原因與關鍵論證→例證與觀點關係→段落銜接→用詞句型標點錯字→最後才名言成語修辭"]
  ];

  var material=ZH_DEFAULT_MATERIAL;
  var hay=prompt+" "+raw;
  for(var mi=0;mi<ZH_MATERIALS.length;mi++){
    if(ZH_MATERIALS[mi].keys.some(function(k){return hay.indexOf(k)>-1})){material=ZH_MATERIALS[mi];break}
  }
  var materialRows=[
    ["名言",esc(material.quote),"作者／出處："+esc(material.source)+"；核心意義："+esc(material.meaning),
     "適用段落：結尾或反思段。融入示範：「"+esc(material.quote)+"」這句話提醒我，真正的成長來自願意面對問題，而不是逃避它。"],
    ["成語一",esc(material.idioms[0][0]),"意義："+esc(material.idioms[0][1])+"；適用情境："+esc(material.idioms[0][2]),
     "融入示範：只要願意"+esc(material.idioms[0][0])+"，每一次經驗都會成為往前走的力量。"],
    ["成語二",esc(material.idioms[1][0]),"意義："+esc(material.idioms[1][1])+"；適用情境："+esc(material.idioms[1][2]),
     "融入示範：這段經驗"+esc(material.idioms[1][0])+"，讓我在回望時仍能看清自己走過的路。"]
  ];

  /* demo essay: rewrite from student's own text, expand to target if short */
  var demoParas=revised.split(/\n\s*\n/).filter(function(p){return p.trim()});
  var demo=demoParas.join("\n\n");
  var insertSentence="「"+material.quote+"」這句話提醒我，真正的改變不是一瞬間完成的，而是在每一次面對問題時，慢慢累積出來的。只要願意"+material.idioms[0][0]+"，這段經驗便會"+material.idioms[1][0]+"，成為往後面對困難時的力量。";
  if(demo.indexOf(material.quote)<0){
    if(demoParas.length>=2){demoParas.splice(demoParas.length-1,0,insertSentence)}
    else{demoParas.push(insertSentence)}
    demo=demoParas.join("\n\n");
  }
  var expandFeel=[
    "回想那段日子，最讓我難忘的不是結果，而是過程中的每一個小細節。那些當下覺得微不足道的畫面，後來都成了提醒自己的記號：原來我不是只能被別人的眼光定義，我也可以用自己的步伐，慢慢走出屬於自己的方向。",
    "現在的我，仍然會遇到不順利的時候，也仍然會懷疑自己。但不同的是，我學會先停下來，看看自己真正想要的是什麼，再決定下一步怎麼走。情感不再只是起伏，它變成一種理解自己的方式。",
    "如果要為這段經驗下一個註解，我想說：成長不是變得毫無弱點，而是願意帶著弱點繼續前進。當我能這樣看待自己，外在的評價就不再是唯一的答案。"
  ];
  var expandKnow=[
    "進一步來看，這個問題不能只靠個人努力解決，也需要環境的配合。當制度與文化願意給人修正與成長的空間，個人的改變才不會只是孤軍奮戰。換句話說，理解問題的成因，是提出有效看法的前提。",
    "當然，任何主張都有它的限制。我們不能因為強調某一面，就忽略另一面的現實；比較不同立場之後，才能看見問題的全貌，也才能讓自己的判斷更站得住腳。"
  ];
  var expand=isFeel?expandFeel:expandKnow,ei=0;
  while(zhChars(demo)<target*0.88&&ei<expand.length){
    demoParas.splice(Math.max(demoParas.length-1,0),0,expand[ei]);ei++;
    demo=demoParas.join("\n\n");
  }
  var demoChars=zhChars(demo);
  var demoNote=chars<target*0.5?"學生原文篇幅不足，示範作文含獨立示範補強段落，已在此明說；核心仍回應原題。":"示範作文以學生原文重寫為核心，未改成完全不同的故事。";
  var afterRows=[
    [isFeel?"核心主旨":"核心主張",esc(prompt?("回應「"+prompt+"」："):"")+(isFeel?"情感由具體事件自然發展，反思與經驗連結":"論點清楚，例證後有分析，結尾由前文推導")],
    ["各段功能",demoParas.map(function(p,i){return "第"+(i+1)+"段："+(i===0?"切入與點題":i===demoParas.length-1?"收束與回扣":"發展"+(isFeel?"事件與情感":"觀點與例證"))}).join("；")],
    [isFeel?"細節與情感":"如何回應題目",isFeel?"以原文畫面承載情感，情感隨事件推進而轉變":"依題目要求逐項回應，主張、理由、例證、分析齊全"],
    ["名言成語融入","名言「"+esc(material.quote)+"」與成語「"+esc(material.idioms[0][0])+"」「"+esc(material.idioms[1][0])+"」自然融入反思段，不堆砌"],
    ["最重要的 3 項提升","1. 補齊題目要求與關鍵內容 2. 加強"+(isFeel?"事件—情感連結與反思":"論證鏈與例證分析")+" 3. 修正錯字並提升段落銜接"]
  ];

  var html=
    "<h4>第一部分：評分依據與題目分析</h4>"+diagTable(["項目","內容"],basisRows)+
    "<h5>題目要求檢核表</h5>"+diagTable(["要求","必須完成內容","學生是否做到","學生原文依據","待補強"],taskRows)+
    "<h4>第二部分：整體評分</h4>"+diagTable(["項目","內容"],overallRows)+
    "<h4>第三部分：四大面向診斷</h4>"+dimHtml+
    "<h5>優缺點總表（彙整）</h5>"+diagTable(["面向","優點（各 2 項）","缺點／可改善處（各 3 項）"],summaryRows)+
    (fixes.length?"<h5>錯字與用法修正（原文與修正句分開）</h5>"+diagTable(["原文","修正","說明"],
      fixes.map(function(f){return ['<span class="from">'+esc(f[0])+'</span>','<span class="to">'+esc(f[1])+"</span>",esc(f[2])]})):"")+
    "<h4>第四部分：等級差距分析</h4>"+diagTable(["項目","分析"],gapRows)+
    "<h4>第五部分：文章重寫策略</h4>"+diagTable(["項目","建議"],outlineRows)+
    "<h4>第六部分：寫作素材</h4>"+diagTable(["類型","素材","意義／出處","融入示範"],materialRows)+
    "<h4>第七部分：完整示範作文（約 "+target+" 字）</h4>"+
    '<div class="note-box">'+esc(demoNote)+"示範作文共 "+demoChars+" 字。</div>"+
    diagTable(["項目","內容"],[["示範作文",esc(demo).replace(/\n/g,"<br>")]])+
    "<h5>範後說明</h5>"+diagTable(["項目","說明"],afterRows);

  function plainRows(rows){return rows.map(function(r){return r.join("｜").replace(/<[^>]+>/g,"")}).join("\n")}
  var report="競業私塾｜國寫"+typeName+"批改\n題目："+(prompt||"（未填）")+
    "\n整體等級："+grade+"（教學診斷）｜建議分數："+total+" / 25\n\n第一部分：評分依據與題目分析\n"+plainRows(basisRows)+
    "\n\n題目要求檢核表\n"+plainRows(taskRows)+"\n\n第二部分：整體評分\n"+plainRows(overallRows)+
    "\n\n第三部分：四大面向診斷\n"+dimReportLines.join("\n\n")+
    "\n優缺點總表\n"+plainRows(summaryRows)+
    "\n\n第四部分：等級差距分析\n"+plainRows(gapRows)+
    "\n\n第五部分：文章重寫策略\n"+plainRows(outlineRows)+
    "\n\n第六部分：寫作素材\n"+plainRows(materialRows)+
    "\n\n第七部分：完整示範作文（"+demoChars+" 字）\n"+demo+"\n\n範後說明\n"+plainRows(afterRows)+
    "\n\n原文：\n"+raw;
  renderTableResult($("zh-result"),{score:total,max:25,grade:grade+" 等第（教學診斷）",
    note:typeName+"・"+sourceRows[2]+"。分數與等級為教學建議，不冒充大考中心官方評分。",
    html:html,copyText:demo,copyLabel:"複製示範作文",
    filename:"國寫"+typeName+"批改.pdf",report:report});
}


/* ---------- AI 批改（同站後端 POST /api/grade；失敗退回本地文字規則初評） ---------- */
function mdInline(s){
  s=esc(String(s));
  s=s.replace(/&lt;br\s*\/?&gt;/gi,"<br>");
  var codes=[];
  s=s.replace(/`([^`]+)`/g,function(m,c){codes.push(c);return "\u0001"+(codes.length-1)+"\u0002"});
  s=s.replace(/\[([^\]]+)\]\((https?:[^)\s]+)\)/g,'<a href="$2" target="_blank" rel="noopener">$1</a>');
  s=s.replace(/\*\*([^*]+)\*\*/g,"<strong>$1</strong>");
  s=s.replace(/__([^_]+)__/g,"<strong>$1</strong>");
  s=s.replace(/(^|[^*])\*([^*\n]+)\*/g,"$1<em>$2</em>");
  s=s.replace(/~~([^~]+)~~/g,"<del>$1</del>");
  s=s.replace(/\u0001(\d+)\u0002/g,function(m,i){return "<code>"+codes[+i]+"</code>"});
  return s;
}
function mdPlain(s){return String(s).replace(/\*\*|__|`|~~/g,"").replace(/\*([^*]+)\*/g,"$1").trim()}
function mdSplitRow(line){
  var t=line.trim().replace(/\\\|/g,"\u0003");
  if(t.charAt(0)==="|")t=t.slice(1);
  if(t.charAt(t.length-1)==="|")t=t.slice(0,-1);
  return t.split("|").map(function(c){return c.replace(/\u0003/g,"|").trim()});
}
function mdIsTableSep(line){
  return !!line&&line.indexOf("-")>-1&&/^\s*\|?[\s:|-]+\|?\s*$/.test(line);
}
function mdIsBlockStart(lines,i){
  var line=lines[i];
  return /^\s*$/.test(line)||/^#{1,6}\s+/.test(line)||/^\s*([-*+]|\d+[.)])\s+/.test(line)||
    /^\s*>/.test(line)||/^\s*(-{3,}|\*{3,}|_{3,})\s*$/.test(line)||/^```/.test(line)||
    (line.indexOf("|")>-1&&mdIsTableSep(lines[i+1]));
}
function markdownToHtml(md){
  var lines=String(md||"").replace(/\r\n?/g,"\n").split("\n"),out=[],i=0;
  while(i<lines.length){
    var line=lines[i];
    if(/^\s*$/.test(line)){i++;continue}
    if(/^```/.test(line)){
      var code=[];i++;
      while(i<lines.length&&!/^```/.test(lines[i])){code.push(lines[i]);i++}
      i++;
      out.push('<pre class="revised">'+esc(code.join("\n"))+"</pre>");
      continue;
    }
    var head=line.match(/^(#{1,6})\s+(.*)$/);
    if(head){
      var tag=head[1].length<=2?"h4":"h5";
      out.push("<"+tag+">"+mdInline(head[2].trim())+"</"+tag+">");
      i++;continue;
    }
    if(/^\s*(-{3,}|\*{3,}|_{3,})\s*$/.test(line)){out.push("<hr>");i++;continue}
    if(line.indexOf("|")>-1&&mdIsTableSep(lines[i+1])){
      var headers=mdSplitRow(line).map(mdPlain);i+=2;
      var rows=[];
      while(i<lines.length&&lines[i].trim()&&lines[i].indexOf("|")>-1){
        var cells=mdSplitRow(lines[i]);
        while(cells.length<headers.length)cells.push("");
        rows.push(cells.slice(0,headers.length).map(function(c){return mdInline(c)}));
        i++;
      }
      out.push(diagTable(headers,rows));
      continue;
    }
    if(/^\s*>/.test(line)){
      var quote=[];
      while(i<lines.length&&/^\s*>/.test(lines[i])){
        quote.push(lines[i].replace(/^\s*>\s?/,""));i++;
      }
      out.push("<blockquote><p>"+quote.map(mdInline).join("<br>")+"</p></blockquote>");
      continue;
    }
    var listMatch=line.match(/^\s*([-*+]|\d+[.)])\s+/);
    if(listMatch){
      var ordered=/^\d/.test(listMatch[1]),items=[];
      while(i<lines.length){
        var m=lines[i].match(/^\s*([-*+]|\d+[.)])\s+(.*)$/);
        if(m&&(/^\d/.test(m[1]))===ordered){items.push(m[2]);i++}
        else if(items.length&&/^\s{2,}\S/.test(lines[i])&&!mdIsBlockStart(lines,i)){
          items[items.length-1]+=" "+lines[i].trim();i++;
        }
        else break;
      }
      var listTag=ordered?"ol":"ul";
      out.push("<"+listTag+">"+items.map(function(item){
        return "<li>"+mdInline(item.replace(/^\[[ xX]\]\s+/,""))+"</li>";
      }).join("")+"</"+listTag+">");
      continue;
    }
    var para=[line.trim()];i++;
    while(i<lines.length&&!mdIsBlockStart(lines,i)){para.push(lines[i].trim());i++}
    out.push("<p>"+para.map(mdInline).join("<br>")+"</p>");
  }
  return out.join("");
}
function readAsDataUrl(file){
  return new Promise(function(resolve,reject){
    var reader=new FileReader();
    reader.onload=function(){resolve(String(reader.result||""))};
    reader.onerror=function(){reject(new Error("照片讀取失敗"))};
    reader.readAsDataURL(file);
  });
}
/* 照片送出前先縮圖：最長邊 1280px、JPEG 品質 0.78（小於 1280px 不放大），
   大幅減少多張直式照片的傳送體積並加快 AI 讀圖速度；縮圖失敗才退回原圖。 */
function imagePayload(item){
  function originalPayload(){
    return readAsDataUrl(item.file).then(function(dataUrl){
      var comma=dataUrl.indexOf(",");
      return {mime_type:item.file.type||"image/jpeg",data:comma>-1?dataUrl.slice(comma+1):""};
    });
  }
  return new Promise(function(resolve){
    var img=new Image();
    img.onload=function(){
      try{
        var w=img.naturalWidth,h=img.naturalHeight;
        if(!w||!h)throw new Error("照片尺寸讀取失敗");
        var maxSide=1280;
        var scale=Math.min(1,maxSide/Math.max(w,h));
        var canvas=document.createElement("canvas");
        canvas.width=Math.max(1,Math.round(w*scale));
        canvas.height=Math.max(1,Math.round(h*scale));
        var ctx=canvas.getContext("2d");
        ctx.fillStyle="#ffffff";
        ctx.fillRect(0,0,canvas.width,canvas.height);
        ctx.drawImage(img,0,0,canvas.width,canvas.height);
        var shrunk=canvas.toDataURL("image/jpeg",0.78);
        resolve({mime_type:"image/jpeg",data:shrunk.slice(shrunk.indexOf(",")+1)});
      }catch(e){
        originalPayload().then(resolve,function(){resolve({mime_type:"image/jpeg",data:""})});
      }
    };
    img.onerror=function(){
      originalPayload().then(resolve,function(){resolve({mime_type:"image/jpeg",data:""})});
    };
    img.src=item.url;
  });
}
/* 串流進行中的結果區：報告逐段填入，列印／複製／下載先停用，完成後才啟用 */
function renderStreamingShell(el){
  el.innerHTML='<div class="score-head"><span class="grade-badge">AI 批改報告</span>'+
    '<p class="score-note" data-stream-status>AI 批改中…已等待 0 秒（報告會陸續出現）</p>'+
    '<button type="button" class="btn btn-primary print-btn" data-print disabled>列印報告（最多 4 面 A4）</button></div>'+
    '<div class="diag-wrap"><div class="md-report" data-stream-report>'+
    '<div class="note-box">報告產生中，內容會陸續出現在這裡，請不要關閉頁面。</div></div></div>'+
    '<div class="result-actions"><button type="button" class="btn btn-primary" data-print disabled>列印報告（最多 4 面 A4）</button>'+
    '<button type="button" class="btn btn-navy" data-copy disabled>複製批改報告</button>'+
    '<button type="button" class="btn btn-plain" data-download disabled>下載 PDF 報告</button>'+
    '<button type="button" class="btn btn-reset" data-reset>清除重來</button><span class="toast" data-toast></span></div>';
  el.hidden=false;
  lastResultEl=el;printStale=true;
  el.querySelector("[data-reset]").addEventListener("click",function(){
    resetTool(el.id==="zh-result"?"zh":"en");
  });
  el.scrollIntoView({behavior:"smooth",block:"nearest"});
  return {status:el.querySelector("[data-stream-status]"),report:el.querySelector("[data-stream-report]")};
}
async function runAiGrade(prefix){
  var isEn=prefix==="en";
  var btn=$(prefix+"-run"),resultEl=$(prefix+"-result");
  if(btn.disabled)return;
  var text=$(prefix+"-text").value;
  var topic=$(prefix+"-prompt").value.trim();
  var photos=uploads[prefix].slice();
  var localGrade=isEn?gradeEnLocal:gradeZhLocal;
  if(!text.trim()&&!photos.length){localGrade();return}
  var type=isEn?"en":($("zh-type").value==="know"?"zh-intellectual":"zh-emotional");
  var originalLabel=btn.textContent;
  var myToken=gradeToken[prefix];
  btn.disabled=true;
  var shell=renderStreamingShell(resultEl);
  var startedAt=Date.now();
  function tick(){
    if(myToken!==gradeToken[prefix])return;
    var msg="AI 批改中…已等待 "+Math.floor((Date.now()-startedAt)/1000)+" 秒（報告會陸續出現）";
    btn.textContent=msg;
    if(shell.status)shell.status.textContent=msg;
  }
  tick();
  var tickTimer=setInterval(tick,1000);
  var controller=window.AbortController?new AbortController():null;
  gradeAbort[prefix]=controller;
  var idleTimer=null;
  function armIdleTimer(){
    if(!controller)return;
    if(idleTimer)clearTimeout(idleTimer);
    /* 串流只要持續有資料就不中斷；連續 150 秒沒收到任何資料才放棄 */
    idleTimer=setTimeout(function(){controller.abort()},150000);
  }
  armIdleTimer();
  var received="",interrupted=false;
  try{
    var images=await Promise.all(photos.map(function(item){return imagePayload(item)}));
    if(myToken!==gradeToken[prefix])return;
    if(!window.JingyeAI)throw new Error("AI 模組尚未載入");
    var taskText=(isEn?$("en-task"):$("zh-task")).value.trim();
    var data=await window.JingyeAI.call("grade",{type:type,topic:topic,task:taskText,text:text,images:images},
      controller?controller.signal:undefined);
    armIdleTimer();
    if(myToken!==gradeToken[prefix])return;
    if(!data||!data.text||!String(data.text).trim()){
      throw new Error("AI 後端沒有回傳批改報告");
    }
    received=String(data.text);
    if(myToken!==gradeToken[prefix])return;
    if(!received.trim())throw new Error("AI 後端沒有回傳批改報告");
    renderTableResult(resultEl,{score:null,grade:"AI 批改報告",
      note:"以下為 AI 批改的完整報告，可列印、複製或下載。",
      html:'<div class="md-report">'+markdownToHtml(received)+"</div>",
      copyText:received,copyLabel:"複製批改報告",
      filename:isEn?"英文作文批改.pdf":("國寫"+($("zh-type").value==="know"?"知性題":"感性題")+"批改.pdf"),
      report:received});
    if(interrupted){
      var warn=document.createElement("div");
      warn.className="note-box fallback-note";
      warn.textContent="連線中斷，以上報告可能不完整，請再按一次「開始評分與修正」重新批改。";
      var actions=resultEl.querySelector(".result-actions");
      if(actions)resultEl.insertBefore(warn,actions);else resultEl.appendChild(warn);
    }
  }catch(err){
    if(myToken!==gradeToken[prefix])return;
    localGrade();
    var detail=err&&err.message?String(err.message):"";
    if(detail.length>120)detail=detail.slice(0,120)+"…";
    var notice=document.createElement("div");
    notice.className="note-box fallback-note";
    notice.textContent=(photos.length&&!text.trim())
      ?"目前連不到 AI 後端：照片批改需要連上公開網站的 AI 後端，文字初評無法處理照片。"+(detail?"（原因："+detail+"）":"")
      :"目前連不到 AI 後端，以下先以文字規則初評。"+(detail?"（原因："+detail+"）":"");
    resultEl.insertBefore(notice,resultEl.firstChild);
  }finally{
    clearInterval(tickTimer);
    if(idleTimer)clearTimeout(idleTimer);
    if(gradeAbort[prefix]===controller)gradeAbort[prefix]=null;
    if(myToken===gradeToken[prefix]){
      btn.disabled=false;
      btn.textContent=originalLabel;
    }
  }
}
$("en-run").addEventListener("click",function(){runAiGrade("en")});
$("zh-run").addEventListener("click",function(){runAiGrade("zh")});

/* ---------- 歷屆題庫（大考中心學測歷屆試題，答案為官方答案；解析由 AI 撰寫） ---------- */

enMeta();zhMeta();
if(window.location.hash==="#zh"||window.location.hash==="#panel-zh"){
  var tabZh=$("tab-zh");
  if(tabZh)tabZh.click();
}
})();