// popup.js v4.0 — progress cache restore on reopen

const LANGS = {
  ja:{
    appName:'ChatGPT エクスポーター', appDesc:'会話を自動で HTML に一括保存',
    modeAll:'📚 全ての会話', modeCurrent:'📄 現在の会話',
    secMode:'モード', secConfig:'設定',
    lblMax:'最大件数', lblMaxDesc:'9999 = すべて',
    lblWait:'待機時間 (ms)', lblWaitDesc:'回線が遅い場合は増やす',
    lblSkipRow:'スキップする件数', lblSkipRowDesc:'スキップする件数',
    lblScroll:'全履歴を読み込む', lblScrollDesc:'サイドバーをスクロール',
    lblProject:'プロジェクトを含める（開発中）', lblProjectDesc:'Project 内の会話もエクスポート',
    btnStart:'▶  エクスポート開始', btnRunning:'⏳  エクスポート中...',
    btnStop:'⬛  停止',
    statInit:'初期化中...',
    statDone:(ok,f)=>`✅ 完了：${ok} 件成功、${f} 件失敗`,
    statStopped:'停止しました',
    resumeBanner:'前回のエクスポートが進行中です',
    toggleShow:'▸ 詳細を表示', toggleHide:'▾ 詳細を非表示',
    warnNotChatGPT:'⚠️ chatgpt.com のページで使用してください',
    errConnect:'ページに接続できません。更新後に再試行してください。',
  },
  zh:{
    appName:'ChatGPT 导出工具', appDesc:'全自动批量导出会话',
    modeAll:'📚 全部会话', modeCurrent:'📄 当前会话',
    secMode:'模式', secConfig:'配置',
    lblMax:'最大数量', lblMaxDesc:'9999 = 全部',
    lblWait:'等待 (ms)', lblWaitDesc:'网速慢时加大',
    lblSkipRow:'跳过件数', lblSkipRowDesc:'跳过件数',
    lblScroll:'加载全部历史', lblScrollDesc:'滚动侧边栏触发懒加载',
    lblProject:'包含 Project', lblProjectDesc:'同时导出 Project 内的会话',
    btnStart:'▶  开始导出', btnRunning:'⏳  导出中...',
    btnStop:'⬛  停止',
    statInit:'正在初始化...',
    statDone:(ok,f)=>`✅ 完成：${ok} 成功，${f} 失败`,
    statStopped:'已停止',
    resumeBanner:'上次导出正在进行中',
    toggleShow:'▸ 显示详情', toggleHide:'▾ 隐藏详情',
    warnNotChatGPT:'⚠️ 请在 chatgpt.com 页面上使用',
    errConnect:'无法连接页面，请刷新后重试',
  },
  en:{
    appName:'ChatGPT Exporter', appDesc:'Bulk export conversations to HTML',
    modeAll:'📚 All Chats', modeCurrent:'📄 Current Chat',
    secMode:'Mode', secConfig:'Config',
    lblMax:'Max count', lblMaxDesc:'9999 = export all',
    lblWait:'Wait (ms)', lblWaitDesc:'Increase if slow',
    lblSkipRow:'Skip rows count', lblSkipRowDesc:'Skip rows count',
    lblScroll:'Load all history', lblScrollDesc:'Scroll sidebar lazy load',
    lblProject:'Include Projects', lblProjectDesc:'Export Project conversations too',
    btnStart:'▶  Start Export', btnRunning:'⏳  Exporting...',
    btnStop:'⬛  Stop',
    statInit:'Initializing...',
    statDone:(ok,f)=>`✅ Done: ${ok} ok, ${f} failed`,
    statStopped:'Stopped',
    resumeBanner:'Previous export is still in progress',
    toggleShow:'▸ Show details', toggleHide:'▾ Hide details',
    warnNotChatGPT:'⚠️ Please open on chatgpt.com',
    errConnect:'Cannot connect. Please refresh and retry.',
  }
};
const getLang=()=>{const l=(navigator.language||'en').toLowerCase();return l.startsWith('ja')?'ja':l.startsWith('zh')?'zh':'en';};
const T=LANGS[getLang()];
const $=id=>document.getElementById(id);

// ── i18n 適用 ─────────────────────────────────────────────────────────────────
function applyI18n(){
  $('appName').textContent=T.appName;$('appDesc').textContent=T.appDesc;
  $('tabAll').textContent=T.modeAll;$('tabCur').textContent=T.modeCurrent;
  $('secMode').textContent=T.secMode;$('secConfig').textContent=T.secConfig;
  $('lblMax').textContent=T.lblMax;$('lblMaxDesc').textContent=T.lblMaxDesc;
  $('lblWait').textContent=T.lblWait;$('lblWaitDesc').textContent=T.lblWaitDesc;
  $('lblSkipRow').textContent=T.lblSkipRow;$('lblSkipRowDesc').textContent=T.lblSkipRowDesc;
  $('lblScroll').textContent=T.lblScroll;$('lblScrollDesc').textContent=T.lblScrollDesc;
  $('lblProject').textContent=T.lblProject;$('lblProjectDesc').textContent=T.lblProjectDesc;
  $('btnGo').textContent=T.btnStart;
  $('btnStop').textContent=T.btnStop;
  $('statText').textContent=T.statInit;
  $('tlog').textContent=T.toggleShow;
}
applyI18n();

// ── ChatGPT ページチェック ─────────────────────────────────────────────────
chrome.tabs.query({active:true,currentWindow:true},([tab])=>{
  const url=tab?.url||'';
  if(!url.includes('chatgpt.com')&&!url.includes('chat.openai.com')){
    $('warnBox').textContent=T.warnNotChatGPT;$('warnBox').style.display='block';
    $('btnGo').disabled=true;
  }
});

// ── キャッシュから進捗を復元（タブ切替後に再オープンした場合）────────────────
chrome.storage.local.get(['exportProgress'],(data)=>{
  const p=data.exportProgress;
  if(!p)return;
  const age=Date.now()-p.ts;
  if(age>600000)return; // 10分以上古いキャッシュは無視

  if(p.type==='progress'){
    $('stat').classList.add('on');
    $('statLine').className='stat-line';
    setProg(p.current,p.total,p.text);
    // 進行中バナーを表示
    $('resumeBanner').style.display='block';
    // ボタンを「実行中」状態に
    $('btnGo').disabled=true;
    $('btnGo').textContent=T.btnRunning;
    $('btnStop').style.display='block';
    running=true;
    // content.js からのメッセージを引き続き受け取るため、リスナーは常時起動
  }
  if(p.type==='done'){
    $('stat').classList.add('on');
    setDone(true,T.statDone(p.success,p.failed));
    setProg(p.success+p.failed,p.success+p.failed,'');
  }
  if(p.type==='error'){
    $('stat').classList.add('on');
    setDone(false,'❌ '+p.text);
  }
});

// ── モード切替 ─────────────────────────────────────────────────────────────
let mode='current';
document.querySelectorAll('.tab').forEach(btn=>{
  btn.addEventListener('click',()=>{
    document.querySelectorAll('.tab').forEach(b=>b.classList.remove('on'));
    btn.classList.add('on');mode=btn.dataset.mode;
  });
});

// ── ログ展開 ───────────────────────────────────────────────────────────────
$('tlog').addEventListener('click',()=>{
  const v=$('logArea').classList.toggle('on');
  $('tlog').textContent=v?T.toggleHide:T.toggleShow;
});

function addLog(msg,cls){
  const d=document.createElement('div');if(cls)d.className=cls;
  d.textContent=msg;$('logArea').appendChild(d);
  $('logArea').scrollTop=$('logArea').scrollHeight;
}
function setProg(cur,tot,text){
  const pct=tot>0?Math.round(cur/tot*100):0;
  $('progBar').style.width=pct+'%';$('progTxt').textContent=`${cur} / ${tot}`;
  if(text!==undefined)$('statText').textContent=text;
}
let running=false;
function setDone(ok,msg){
  $('statLine').className='stat-line '+(ok?'done':'err');
  $('statText').textContent=msg;
  $('btnGo').disabled=false;$('btnGo').textContent=T.btnStart;
  $('btnStop').style.display='none';
  $('resumeBanner').style.display='none';
  running=false;
  chrome.storage.local.remove('exportProgress');
}

// ── 開始 ───────────────────────────────────────────────────────────────────
$('btnGo').addEventListener('click',async()=>{
  if(running)return;running=true;
  $('btnGo').disabled=true;$('btnGo').textContent=T.btnRunning;
  $('btnStop').style.display='block';$('stat').classList.add('on');
  $('statLine').className='stat-line';$('logArea').innerHTML='';
  $('progBar').style.width='0%';$('progTxt').textContent='0 / 0';
  $('statText').textContent=T.statInit;
  $('resumeBanner').style.display='none';

  const config={
    mode,
    maxCount:parseInt($('maxCount').value)||9999,
    waitTime:parseInt($('waitTime').value)||5000,
    scrollLoad:$('scrollLoad').checked,
    includeProjects:$('includeProjects').checked,
    skipCount:parseInt($('skipCount').value)||0,
  };
  const [tab]=await chrome.tabs.query({active:true,currentWindow:true});
  chrome.tabs.sendMessage(tab.id,{action:'startExport',config},resp=>{
    if(chrome.runtime.lastError){setDone(false,T.errConnect);}
  });
});

// ── 停止 ───────────────────────────────────────────────────────────────────
$('btnStop').addEventListener('click',async()=>{
  const [tab]=await chrome.tabs.query({active:true,currentWindow:true});
  chrome.tabs.sendMessage(tab.id,{action:'stopExport'});
  setDone(false,T.statStopped);
});

// ── 進捗受信 ────────────────────────────────────────────────────────────────
chrome.runtime.onMessage.addListener(msg=>{
  if(msg.type==='progress'){
    setProg(msg.current,msg.total,msg.text);
    if(msg.log)addLog(msg.log,msg.logType||'');
  }
  if(msg.type==='done'){
    setProg(msg.success+msg.failed,msg.success+msg.failed,'');
    $('progBar').style.width='100%';
    setDone(true,T.statDone(msg.success,msg.failed));
  }
  if(msg.type==='error'){
    setDone(false,'❌ '+msg.text);
    addLog('❌ '+msg.text,'fail');
  }
  return true;
});
