"use strict";(()=>{var Me=/^(?:utm_.+|fbclid|gclid|dclid|msclkid|twclid|gbraid|wbraid|mc_cid|mc_eid|_ga|_gl|igshid|igsh)$/i,ft=/(^|[^a-z0-9])(access_token|id_token|refresh_token|auth|authorization|signature|sig|session(id)?|sid|ticket|secret|password|passwd|passcode|token|jwt|code|key|api_?key|x-amz-[^= &#]+|x-goog-[^= &#]+|oauth_[^= &#]+)\s*=/i,st=/\/(?:magic-?link|reset-?password|password\/reset|sign-?in|login|oauth2?|sso|auth\/callback)(?:[/?#]|$)/i,lt=/^(?:chatgpt\.com|chat\.openai\.com)$/i;function Te(a){let e=new URL(a);return e.protocol+"//"+e.hostname+"/*"}function Le(a){for(let e of[...a.keys()])Me.test(e)&&a.delete(e);return a.toString()}function it(a){if(!/^https?:$/.test(a.protocol)||a.username||a.password||a.hostname==="chromewebstore.google.com"||a.hostname==="chrome.google.com"&&/^\/webstore(?:\/|$)/.test(a.pathname))return!1;for(let t of a.searchParams.keys())if(!Me.test(t)&&/(?:^auth(?:orization|key|code)?$|accesskey|api[-_]?key|token|signature|secret|password|credential|session(?:id)?|passcode|jwt|^sig$|^key$|^code$)/i.test(t))return!1;let e=a.pathname+a.search+a.hash;for(let t=0;t<3;t++){if(ft.test(e)||st.test(e)||/[?&#][^=&#]*(?:token|secret|api[-_]?key|signature|password|credential|sessionid)=/i.test(e))return!1;if(!/%[a-f\d]{2}/i.test(e))break;try{e=decodeURIComponent(e)}catch{break}}return!0}function Re(a,e=""){if(!a||a.length>8192)return null;try{let t=new URL(a);if(!it(t))return null;if(t.search=Le(t.searchParams),/^#!|^#.*[/?=&]/.test(t.hash)){let[s,f]=t.hash.split(/\?(.*)/s);if(f){let l=Le(new URLSearchParams(f));t.hash=s+(l?"?"+l:"")}}else t.hash="";if(t.href.length>8192)return null;let r=t.href,o=/^(?:www\.|m\.)?sahibinden\.com$/.test(t.hostname)&&/^\/ilan\/[^/]+-(\d{6,14})\/detay\/?$/i.exec(t.pathname);if(o&&(r=t.origin+"/ilan/"+o[1]+"/detay"),lt.test(t.hostname)){let s=/^(?:\/g\/[\w-]+(?:\/project)?)?\/c\/([\w-]+)\/?$/.exec(t.pathname);if(s)r=t.origin+"/c/"+s[1];else if(!/^\/share\/[\w-]+\/?$/.test(t.pathname))return null}return{key:r,url:t.href,host:t.hostname,title:e.trim().slice(0,300).trimEnd()||t.hostname}}catch{return null}}var $=["data-message-id","data-turn-id","data-comment-id","data-post-id","data-item-id","data-listing-id","data-id","id","data-testid","data-test-id","data-qa","data-test","itemprop"];function pe(a){return typeof a=="string"&&a.length<=128&&/^[\p{L}\p{N}_.:-]+$/u.test(a)}function U(a){return typeof a=="string"&&/^[a-z][a-z\d-]{0,62}$/.test(a)}var Be=["input","textarea","select","option","button[contenteditable]",'[contenteditable]:not([contenteditable="false" i])','[role="textbox"]','[role="searchbox"]','[role="combobox"]','[role="spinbutton"]',".monaco-editor",".cm-editor",".CodeMirror","[data-pagepins-host]"].join(","),Fe='script,style,noscript,template,iframe,canvas,object,[hidden],[inert],[aria-hidden="true" i]';function v(a){return!!a&&(document.designMode.toLowerCase()==="on"||a instanceof HTMLElement&&a.isContentEditable||!!a.closest(Be))}function Z(a){return a.matches(Be)||a.matches(Fe)}function A(a){return a.isConnected&&a.getRootNode()===document&&!v(a)&&!a.closest(Fe)}var dt=new Set("address article aside blockquote br dd details dialog div dl dt fieldset figcaption figure footer form h1 h2 h3 h4 h5 h6 header hr li main nav ol p pre section summary table tbody td tfoot th thead tr ul".split(" "));function Y(a){return dt.has(a.localName)}function z(a){let e=a instanceof Element?a:a.parentElement??document.body;for(;!Y(e)&&e!==document.body&&e.parentElement;)e=e.parentElement;return e}var B=new Map;function J(){B.clear()}function Q(a){return"["+a.key+'="'+CSS.escape(a.value)+'"]'}function P(a){if(!a)return document.body;let e=Q(a);if(B.has(e))return B.get(e)??null;let t=document.querySelectorAll(e),r=t.length===1?t[0]:null;return B.size>=4096&&B.clear(),B.set(e,r),r}function Ee(a){let e=[];for(let t of $){let r=a.getAttribute(t);pe(r)&&(t==="id"&&/^(?::|_r_|radix-|headlessui-|react-|mui-|ember\d)/i.test(r)||t==="data-testid"&&/^conversation-turn-\d+$/i.test(r)||e.push({key:t,value:r}))}return e}function ut(a){let e=null;for(let t=a;t&&t!==document.body;t=t.parentElement)for(let r of Ee(t)){let o=r.key==="data-message-id"||r.key==="data-turn-id";if((!e||o)&&P(r)===t){if(o)return r;e=r}}return e}function qe(a){let e=0,t=a.previousElementSibling;for(;t;)t.localName===a.localName&&e++,t=t.previousElementSibling;return e}function ee(a){let e=ut(a),t=P(e),r=[];for(let s=a;s&&s!==t&&r.length<16;s=s.parentElement)r.push({tag:U(s.localName)?s.localName:"div",index:qe(s)});let o=Array.from(a.classList).filter(pe).slice(0,4);return{scope:e,tag:U(a.localName)?a.localName:"div",attr:Ee(a)[0]??null,classes:o,path:r.reverse()}}function te(a,e){let t=a;for(let r=e.path.length-1;r>=0;r--){let o=e.path[r];if(!t||t.localName!==o.tag||qe(t)!==o.index)return!1;t=t.parentElement}return!e.path.length||e.path.length===16||t===P(e.scope)}function He(a,e){return e.attr!==null&&a.getAttribute(e.attr.key)===e.attr.value}function Oe(a,e){return e.classes.length>0&&e.classes.every(t=>a.classList.contains(t))}function ze(a){let e=a.getAttribute("alt")||a.getAttribute("aria-label")||"";if(a instanceof HTMLImageElement&&!e){let r=a.currentSrc||a.src;/^https?:/i.test(r)&&URL.canParse(r)&&(e=new URL(r).pathname)}if(!e){let r=document.createTreeWalker(a,NodeFilter.SHOW_ELEMENT|NodeFilter.SHOW_TEXT,s=>s instanceof Element?Z(s)?NodeFilter.FILTER_REJECT:NodeFilter.FILTER_SKIP:NodeFilter.FILTER_ACCEPT),o=0;for(let s=r.nextNode();s&&e.length<128&&o<24;s=r.nextNode())e+=(s.nodeValue??"").slice(0,128).trim(),o++}if(e=e.slice(0,128).replace(/\s+/gu,""),!e)return"";let t=2166136261;for(let r=0;r<e.length;r++)t=Math.imul(t^e.charCodeAt(r),16777619);return(t>>>0).toString(16).padStart(8,"0")}function We(a){let e=a.target,t=P(e.scope);if(!t||!A(t))return null;if(!e.path.length)return t;if(e.attr){let f=t.querySelectorAll(Q(e.attr));if(f.length===1)return f[0]}let r=e.tag+e.classes.map(f=>"."+CSS.escape(f)).join(""),o=t.querySelectorAll(r);if(e.classes.length&&o.length===1&&te(o[0],e)||(!o.length&&e.classes.length&&(o=t.querySelectorAll(e.tag)),o.length===1&&e.scope&&!a.fingerprint))return o[0];if(o.length>2e3||!a.fingerprint)return null;let s=null;for(let f of o)if(A(f)&&ze(f)===a.fingerprint){if(s)return null;s=f}return s}function Ge(a){let e=We(a);return e&&A(e)&&e.getClientRects().length?e:null}function Ue(a){return Math.min(1,Math.max(0,a))}function me(a,e,t){J();for(let r=a;r&&r!==document.body&&r!==document.documentElement;r=r.parentElement){if(!U(r.localName)||!A(r))continue;let o=r.getBoundingClientRect();if(!o.width||!o.height)continue;let s=ee(r),f=P(s.scope);if(!f)continue;if(r!==f){s.attr&&f.querySelectorAll(Q(s.attr)).length!==1&&(s.attr=null);let i=s.tag+s.classes.map(u=>"."+CSS.escape(u)).join("");s.classes.length&&f.querySelectorAll(i).length!==1&&(s.classes=[])}let l={kind:"point",target:s,fingerprint:ze(r),x:Ue((e-o.left)/o.width),y:Ue((t-o.top)/o.height)};if(We(l)===r)return l}return{kind:"free",x:e+window.scrollX,y:t+window.scrollY}}function Ne(a,e){let t=a.start;for(let r of a.node.data.matchAll(/\S+/gu)){if(e<t+r[0].length)return r.index+e-t;t+=r[0].length+1}return null}function Ie(a,e){let t=a.node.data.slice(0,e).trimStart().replace(/\s+/gu," ").length;return Math.min(a.start+t,a.end)}function re(a,e){let t=0,r=a.length;for(;t<r;){let o=t+r>>>1;e(a[o])?r=o:t=o+1}return t}var W=class{text;#e=[];constructor(e){let t=[],r=0,o=!1,s=0,f=e.firstChild;for(;f;){let l=!0;if(f instanceof Element)Z(f)?(v(f)&&(s++,o=!0),l=!1):Y(f)&&(o=!0);else if(f instanceof Text&&f.length){let i=f.data,u=i.trim().replace(/\s+/gu," ");if(!u)o=!0;else{r&&(o||/^\s/u.test(i))&&(t.push(" "),r++);let d=r+u.length;this.#e.push({node:f,start:r,end:d,section:s}),t.push(u),r=d,o=/\s$/u.test(i)}}if(l&&f.firstChild)f=f.firstChild;else{for(;f&&f!==e&&!f.nextSibling;)f=f.parentNode,f instanceof Element&&Y(f)&&(o=!0);f=f===e?null:f?.nextSibling??null}}this.text=t.join("")}offsets(e){let t=this.#e,r=t[re(t,l=>e.comparePoint(l.node,l.node.length)>=0)],o=t[re(t,l=>e.comparePoint(l.node,0)>0)-1];if(!r||!o||r.section!==o.section)return null;let s=r.node===e.startContainer?Ie(r,e.startOffset):r.start,f=o.node===e.endContainer?Ie(o,e.endOffset):o.end;return this.text[s]===" "&&s++,this.text[f-1]===" "&&f--,s>=f||f-s>12e3?null:{start:s,end:f}}range(e,t){let r=this.#e,o=r[re(r,u=>u.end>e)],s=r[re(r,u=>u.end>=t)];if(!o||!s||o.section!==s.section||!o.node.isConnected||!s.node.isConnected)return null;let f=Ne(o,e),l=Ne(s,t-1);if(f===null||l===null)return null;let i=document.createRange();return i.setStart(o.node,f),i.setEnd(s.node,l+1),i}},F=new Map,ae=0;function Ve(a){let e=F.get(a);if(e)return e;let t=new W(a);return(F.size>=256||ae>3e6)&&xe(),F.set(a,t),ae+=t.text.length,t}function xe(a){if(!a||a.length>100){F.clear(),ae=0;return}for(let[e,t]of F)(!e.isConnected||a.some(r=>e.contains(r.target)||r.type==="childList"&&Array.from(r.addedNodes).some(o=>o.contains(e))))&&(F.delete(e),ae-=t.text.length)}function R(a){J(),xe(a)}function ce(a){return a instanceof Element?a:a.parentElement}function Ke(a){let e=ce(a.startContainer),t=ce(a.endContainer);if(a.collapsed||!e||!t||!A(e)||!A(t))return null;R();let r=ee(z(a.commonAncestorContainer)),o=P(r.scope);if(!o||!o.contains(e)||!o.contains(t))return null;let s=new W(o),f=s.offsets(a);if(!f)return null;let{start:l,end:i}=f,u=s.text,d=u.slice(l,i);return{kind:"text",target:r,start:l,end:i,quote:d,unique:u.indexOf(d)===u.lastIndexOf(d),prefix:u.slice(Math.max(0,l-64),l),suffix:u.slice(i,i+64)}}function pt(a,e,t){let r=new RegExp("\\p{N}[., ]?$","u"),o=new RegExp("^[., ]?\\p{N}","u");return(!new RegExp("^\\p{N}","u").test(a.quote)||r.exec(e)?.[0]===r.exec(a.prefix)?.[0])&&(!new RegExp("\\p{N}$","u").test(a.quote)||o.exec(t)?.[0]===o.exec(a.suffix)?.[0])}function mt(a,e,t){let r=0,o=0;for(;r<a.prefix.length&&a.prefix.at(-1-r)===e.at(-1-r);)r++;for(;o<a.suffix.length&&a.suffix[o]===t[o];)o++;return r+o}function Xe(a){for(let e of a.getClientRects())if(e.width&&e.height)return e;return a.getBoundingClientRect()}function xt(a){let e=P(a.target.scope);if(!e||!A(e))return null;let t=Ve(e),{text:r}=t,{quote:o,target:s}=a,f=null,l=-1,i=-1,u=-1,d=0;for(let m=r.indexOf(o);m!==-1;m=r.indexOf(o,m+1)){if(++d>1024)return null;let x=m+o.length,g=r.slice(Math.max(0,m-64),m),S=r.slice(x,x+64);if(!pt(a,g,S))continue;let y=t.range(m,x);if(!y)continue;let w=z(y.commonAncestorContainer),T=mt(a,g,S),k=T;He(w,s)&&(k+=4),Oe(w,s)&&(k+=2),m===a.start&&k++,w.localName===s.tag&&te(w,s)&&k++,k>i?(u=i,i=k,l=T,f=y):u=Math.max(u,k)}if(!f||!a.unique&&d===1)return null;if(!s.scope&&o.length<24&&d===1){let m=a.prefix.length+a.suffix.length;if(m?l<Math.min(6,m):r!==o)return null}if((!a.unique||d>1)&&(i<10||i-u<6))return null;let n=f,p=ce(n.startContainer);return!p||!A(p)||!Xe(n).height?null:{element:p,range:n,rect:()=>Xe(n)}}function je(a){if(a.kind==="text")return xt(a);if(a.kind==="free"){let t=document.documentElement;return{element:t,rect:()=>new DOMRect(Math.min(t.scrollWidth,a.x)-window.scrollX,Math.min(t.scrollHeight,a.y)-window.scrollY)}}let e=Ge(a);return e?{element:e,rect:()=>{let t=e.getBoundingClientRect();return new DOMRect(t.left+t.width*a.x,t.top+t.height*a.y)}}:null}async function b(a,e){let t=await chrome.runtime.sendMessage({op:a,...e});if(!t?.ok)throw new Error(t?.error||"PagePins ba\u011Flant\u0131s\u0131 kesildi. Sayfay\u0131 yenileyin.");return t.value}var L={state:a=>b("state",{key:a}),add:(a,e)=>b("add",{key:a,draft:e}),patch:(a,e)=>b("patch",{id:a.id,revision:a.revision,key:a.page.key,base:Object.fromEntries(Object.keys(e).map(t=>[t,a[t]])),change:e}),ack:(a,e)=>b("ack",{key:a,id:e}),tab:a=>b("tab",{tabId:a}),auto:(a,e,t)=>b("auto",{tabId:a,enabled:e,key:t}),mode:(a,e,t)=>b("mode",{tabId:a,mode:e,key:t}),hide:(a,e,t)=>b("hide",{tabId:a,hidden:e,key:t}),jump:(a,e,t,r)=>b("jump",{tabId:a,id:e,rebind:t,key:r}),open:(a,e=!1)=>b("open",{id:a,rebind:e}),purge:(a,e)=>b("purge",{id:a,revision:e}),restore:a=>b("restore",{pins:a}),subscribe:a=>{let e,t=r=>{r?.type==="changed"&&(clearTimeout(e),e=window.setTimeout(a,175))};return chrome.runtime.onMessage.addListener(t),()=>{clearTimeout(e),chrome.runtime.onMessage.removeListener(t)}}};var _e={xmlns:"http://www.w3.org/2000/svg",width:24,height:24,viewBox:"0 0 24 24",fill:"none",stroke:"currentColor","stroke-width":2,"stroke-linecap":"round","stroke-linejoin":"round"};var $e=([a,e,t])=>{let r=document.createElementNS("http://www.w3.org/2000/svg",a);return Object.keys(e).forEach(o=>{e[o]!=null&&r.setAttribute(o,String(e[o]))}),t?.length&&t.forEach(o=>{let s=$e(o);r.appendChild(s)}),r},he=(a,e={})=>{let r={..._e,...e};return $e(["svg",r,a])};var ge=[["path",{d:"M5 12h14"}],["path",{d:"m12 5 7 7-7 7"}]];var D=[["path",{d:"M20 6 9 17l-5-5"}]];var G=[["circle",{cx:"12",cy:"12",r:"10"}],["line",{x1:"12",x2:"12",y1:"8",y2:"12"}],["line",{x1:"12",x2:"12.01",y1:"16",y2:"16"}]];var fe=[["circle",{cx:"12",cy:"12",r:"1"}],["circle",{cx:"19",cy:"12",r:"1"}],["circle",{cx:"5",cy:"12",r:"1"}]];var Ce=[["circle",{cx:"12",cy:"9",r:"1"}],["circle",{cx:"19",cy:"9",r:"1"}],["circle",{cx:"5",cy:"9",r:"1"}],["circle",{cx:"12",cy:"15",r:"1"}],["circle",{cx:"19",cy:"15",r:"1"}],["circle",{cx:"5",cy:"15",r:"1"}]];var Se=[["path",{d:"m9 11-6 6v3h9l3-3"}],["path",{d:"m22 12-4.6 4.6a2 2 0 0 1-2.8 0l-5.2-5.2a2 2 0 0 1 0-2.8L14 4"}]];var se=[["path",{d:"M9 17H7A5 5 0 0 1 7 7h2"}],["path",{d:"M15 7h2a5 5 0 1 1 0 10h-2"}],["line",{x1:"8",x2:"16",y1:"12",y2:"12"}]];var be=[["path",{d:"M5 12h14"}]];var we=[["path",{d:"M13.97 15.76a3 3 0 0 1 1.8-1.8l5.71-2.08a1 1 0 0 0-.1-1.8l-17-7a1 1 0 0 0-1.3 1.3l7 17a1 1 0 0 0 1.86-.04z"}]];var ke=[["path",{d:"M12 22a1 1 0 0 1 0-20 10 9 0 0 1 10 9 5 5 0 0 1-5 5h-2.25a1.75 1.75 0 0 0-1.4 2.8l.3.4a1.75 1.75 0 0 1-1.4 2.8z"}],["circle",{cx:"13.5",cy:"6.5",r:".5",fill:"currentColor"}],["circle",{cx:"17.5",cy:"10.5",r:".5",fill:"currentColor"}],["circle",{cx:"6.5",cy:"12.5",r:".5",fill:"currentColor"}],["circle",{cx:"8.5",cy:"7.5",r:".5",fill:"currentColor"}]];var ye=[["path",{d:"M11.525 2.295a.53.53 0 0 1 .95 0l2.31 4.679a2.12 2.12 0 0 0 1.595 1.16l5.166.756a.53.53 0 0 1 .294.904l-3.736 3.638a2.12 2.12 0 0 0-.611 1.878l.882 5.14a.53.53 0 0 1-.771.56l-4.618-2.428a2.12 2.12 0 0 0-1.973 0L6.396 21.01a.53.53 0 0 1-.77-.56l.881-5.139a2.12 2.12 0 0 0-.611-1.879L2.16 9.795a.53.53 0 0 1 .294-.906l5.165-.755a2.12 2.12 0 0 0 1.597-1.16z"}]];var E=[["path",{d:"M21 9a2.4 2.4 0 0 0-.706-1.706l-3.588-3.588A2.4 2.4 0 0 0 15 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2z"}],["path",{d:"M15 3v5a1 1 0 0 0 1 1h5"}]];var q=[["path",{d:"M10 11v6"}],["path",{d:"M14 11v6"}],["path",{d:"M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6"}],["path",{d:"M3 6h18"}],["path",{d:"M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"}]];var N=[["path",{d:"M18 6 6 18"}],["path",{d:"m6 6 12 12"}]];var ve={lemon:"Limon",peach:"\u015Eeftali",rose:"G\xFCl",mint:"Nane",sky:"G\xF6ky\xFCz\xFC",lilac:"Leylak"},M={lemon:"#FFF1A6",peach:"#FFD6AD",rose:"#FFC9D9",mint:"#BDF1D5",sky:"#C6E6FF",lilac:"#E0D2FF"},Ze=2e4;var Ye=`/* Keep host-page resets, inherited writing modes and dark themes out. */
:host {
  all: initial !important;
  position: fixed !important;
  inset: 0 !important;
  display: block !important;
  overflow: clip !important;
  pointer-events: none !important;
  z-index: 2147483647 !important;
  isolation: isolate !important;
  color-scheme: light !important;
  color: #25232a !important;
  direction: ltr !important;
  font: 500 14px/1.4 system-ui, -apple-system, 'Segoe UI', sans-serif !important;
  text-align: left !important;
  writing-mode: horizontal-tb !important;
  user-select: none !important;
  -webkit-font-smoothing: antialiased !important;
}
:host::before, :host::after { content: none !important }
*, *::before, *::after { box-sizing: border-box }
[hidden] { display: none !important }
button, textarea { all: unset; box-sizing: border-box; color: inherit; font: inherit }
button {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex: 0 0 auto;
  gap: 6px;
  border-radius: 7px;
  min-width: 26px;
  min-height: 26px;
  padding: 4px;
  cursor: pointer;
  transition: background .14s ease, opacity .14s ease, box-shadow .14s ease;
}
button:hover, button[aria-expanded="true"] { background-color: #231d3012 }
button:active { background-color: #231d3021 }
button:focus-visible { outline: 2px solid #5133c7; outline-offset: 1px }
button svg { flex-shrink: 0; pointer-events: none }
.card, .pin, .tether, .preview, .placement, .ink, .glow {
  position: absolute;
  inset: 0 auto auto 0;
}
.card, .pin, .toolbar, .toast, .hint, .placement { pointer-events: auto }
.card {
  color: #302934;
  display: flex;
  flex-direction: column;
  padding: 5px 9px 5px;
  filter: drop-shadow(0 6px 12px #22183624) drop-shadow(0 2px 2px #22183618);
  transition: filter .18s ease;
}
.card::before, .preview::before {
  content: "";
  position: absolute;
  z-index: -1;
  inset: 0;
  border-radius: 13px;
  background: linear-gradient(165deg, #fff4, transparent 57%), var(--paper);
  clip-path: polygon(0 0, 100% 0, 100% calc(100% - 23px), calc(100% - 23px) 100%, 0 100%);
  box-shadow: inset 0 0 0 1px #2218360a, inset 0 2px 2px #fff5;
}
.card:hover, .card:focus-within, .card.moving {
  filter: drop-shadow(0 9px 16px #22183630) drop-shadow(0 2px 2px #22183620);
}
.head, .foot { display: flex; align-items: center; flex: 0 0 auto; gap: 2px }
.head { height: 28px }
.foot { height: 24px }
.head button, .foot button { opacity: .66 }
.card:hover button, .card:focus-within button, button.favorite[aria-pressed="true"] { opacity: 1 }
.favorite[aria-pressed="true"] svg { fill: currentColor }
button.grip { justify-content: flex-start; flex: 1; cursor: grab; touch-action: none }
.grip svg { height: 19px; width: 19px }
button.grip:active { cursor: grabbing }
.body {
  display: block;
  width: 100%;
  min-height: 0;
  flex: 1;
  padding: 4px 7px;
  font: 480 15px/1.48 system-ui, -apple-system, 'Segoe UI', sans-serif;
  letter-spacing: -.2px;
  cursor: text;
  resize: none;
  user-select: text;
  white-space: pre-wrap;
  overflow-wrap: anywhere;
  overflow: auto;
  scrollbar-width: thin;
  scrollbar-color: #30293440 transparent;
  overscroll-behavior: contain;
  border-radius: 5px;
}
.body:focus-visible { box-shadow: inset 0 0 0 1px #30293422 }
.body::selection { background: #4932b9; color: #fff }
.body::placeholder { color: #302934a6 }
.foot .delete, .save-status { opacity: 0 }
.card:focus-within .save-status, .card:hover .save-status,
.card[data-state=pending] .save-status { opacity: .76 }
.save-status, .retry {
  display: inline-flex;
  gap: 3px;
  align-items: center;
  margin: 0 21px 0 auto;
  font-size: 11px;
  font-weight: 600;
  transition: opacity .18s ease;
}
.card .retry { opacity: 1; color: #851230 }
.delete:hover { background: #d4123419; color: #981e28 }
button.resize {
  position: absolute;
  bottom: 0; right: 0;
  width: 31px; height: 31px;
  touch-action: none;
  cursor: nwse-resize;
  background: none;
}
.resize::before {
  position: absolute;
  right: 0; bottom: 0;
  content: '';
  height: 23px; width: 23px;
  background: color-mix(in srgb, var(--paper) 82%, #5e453c);
  border-top-left-radius: 7px;
  box-shadow: -2px -2px 3px #33242812;
  clip-path: polygon(-40% -40%, 140% -40%, -40% 140%);
}
.pin {
  padding: 0;
  width: 32px; height: 32px;
  border-radius: 50% 50% 50% 6px;
  color: #302934;
  box-shadow: 0 2px 8px #1b133543, inset 0 0 0 1px #3029341f;
  background: var(--paper);
  animation: pop .16s ease;
}
.pin:hover { background: var(--paper); box-shadow: 0 3px 13px #1b13356b, inset 0 0 0 1px #30293438 }
.tether {
  transform-origin: left center;
  background-color: color-mix(in srgb,var(--paper) 60%, #483753);
  height: 1.5px;
  opacity: .9;
}
.tether.far { opacity: 0 }
.tether:has(+ .card:is(:focus-within,:hover,.moving)) { opacity: 1 }
.tether::before {
  content: "";
  position: absolute;
  inset: -4px auto auto -5px;
  height: 10px; width: 10px;
  border: 1.5px solid #fff;
  border-radius: 50%;
  background: color-mix(in srgb,var(--paper) 84%, #483753);
  box-shadow: 0 1px 5px #28163a50;
}
.ink, .glow { border-radius: 4px; pointer-events: none }
.ink { background: var(--paper); opacity: .44 }
.glow, .flash { animation: glow 1.45s ease }
.glow { opacity: 0 }
@keyframes glow {
  0%, 26% { opacity: 1; outline: 3px solid #6846df; outline-offset: 4px }
  100% { outline: 3px solid transparent; outline-offset: 10px }
}
.swatches, .toolbar, .hint, .toast {
  display: flex;
  align-items: center;
  gap: 4px;
}
.card .swatches, .toolbar, .hint, .toast {
  position: absolute;
  isolation: isolate;
  z-index: 2147483646;
  padding: 7px;
  background: #fff;
  color: #292534;
  font-size: 13px;
  line-height: 1.4;
  font-weight: 590;
  border: 1px solid #2a21441f;
  border-radius: 14px;
  box-shadow: 0 5px 25px #20163427, 0 2px 5px #20163414;
  animation: pop .16s ease;
}
.card .swatches { right: 7px; top: 34px; gap: 3px }
.swatch {
  min-height: 23px; min-width: 23px;
  width: 23px; height: 23px; padding: 0;
  background: var(--paper);
  border-radius: 50%;
  box-shadow: inset 0 0 0 1px #29233219;
}
.swatch svg { width: 14px; height: 14px; stroke-width: 2.5 }
.swatch:not([aria-pressed="true"]) svg { opacity: 0 }
.swatch:hover { background-color: var(--paper); box-shadow: 0 0 0 2px white, 0 0 0 3px #46345c69 }
.toolbar {
  max-width: calc(100% - 12px);
  flex-wrap: wrap;
  justify-content: center;
  gap: 6px;
  border-radius: 13px;
}
.toolbar .swatches { padding: 0 2px }
.attach, .undo, .confirm { padding: 6px 9px; font-weight: 620 }
.attach, .confirm { background: #efeafd; color: #5033be }
.attach:hover, .confirm:hover { background: #e2dafb }
.placement { inset: 0; cursor: crosshair; z-index: 2147483644 }
.preview {
  width: 110px;
  height: 76px;
  opacity: .88;
  padding: 10px 13px;
  font-size: 13px;
  font-weight: 600;
  filter: drop-shadow(0 4px 8px #28163a2e);
}
.preview::after {
  content: "";
  display: block;
  margin-top: 9px;
  width: 65%;
  height: 3px;
  border-radius: 5px;
  background: #473a3024;
  box-shadow: 0 9px #473a3024;
}
.hint, .toast {
  max-width: calc(100% - 16px);
  width: max-content;
  left: 50%;
  translate: -50% 0;
  padding-left: 13px;
  gap: 8px;
}
.hint { top: 16px }
.hint > svg { flex: none; color: #6746da }
.toast {
  z-index: 2147483647;
  bottom: 20px;
  background: #2b2638;
  color: #fff;
  font-weight: 500;
}
.toast .undo { background: #ffffff1c; color: #fff }
.toast button:hover { background: #ffffff30 }
.toast button:focus-visible { outline-color: #d2c6ff }
@keyframes pop { from { opacity: 0; scale: .95 } }
@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after { animation: none !important; transition: none !important }
  .flash, .glow { opacity: 1; outline: 2px solid #6846df; outline-offset: 2px }
}
`;var c=(a,e,t)=>Math.max(e,Math.min(a,t));function h(a,e,t){let r=document.createElement(a);return r.className=e,t!==void 0&&(r.textContent=t),r}function I(a,e=16){return he(a,{width:e,height:e,"stroke-width":1.9,"aria-hidden":"true"})}function C(a,e,t,r,o=!1){let s=h("button",a);return s.type="button",s.title=e,s.setAttribute("aria-label",e),t&&s.append(I(t)),o&&s.append(e),r&&s.addEventListener("click",r),s}function V(a,e){let t=h("div","swatches");t.role="group",t.ariaLabel="Renk se\xE7in";for(let r of Object.keys(ve)){let o=C("swatch",ve[r],D,()=>a(r));o.setAttribute("aria-pressed",String(r===e)),o.style.setProperty("--paper",M[r]),o.dataset.color=r,t.append(o)}return t}var le=class{host=h("div","");root=this.host.attachShadow({mode:"closed"});notice;timer;constructor(){this.host.setAttribute("data-pagepins-host",""),this.host.setAttribute("data-pagepins",""),this.host.lang="tr",this.host.dir="ltr";let e=new CSSStyleSheet;e.replaceSync(Ye),this.root.adoptedStyleSheets=[e];for(let t of["keydown","keypress","keyup","input","change","beforeinput","paste","cut","copy","click","dblclick","contextmenu","mousedown","mouseup","pointerdown","pointerup","pointermove","touchstart","touchend"])this.root.addEventListener(t,r=>r.stopPropagation())}mount(){return this.host.isConnected||document.documentElement.append(this.host),this.root}dismiss(){clearTimeout(this.timer),this.notice?.remove(),this.notice=void 0}toast(e,t,r,o=5200){this.dismiss();let s=this.notice=h("div","toast");s.role="status",s.append(h("span","",e)),r&&t&&s.append(C("undo",t,void 0,()=>{this.dismiss(),r()},!0)),s.append(C("close","Kapat",N,()=>this.dismiss())),this.mount().append(s),o&&(this.timer=window.setTimeout(()=>this.dismiss(),o))}dispose(){this.dismiss(),this.host.remove()}};var K={width:242,height:170},Je=194,Qe=124,H=32,et=()=>Math.min(innerWidth,document.documentElement.clientWidth||innerWidth),tt=()=>Math.min(innerHeight,document.documentElement.clientHeight||innerHeight);function X(a,e,t,r,o){let s=Math.min(o.right+5,a+t)-Math.max(o.left-5,a),f=Math.min(o.bottom+5,e+r)-Math.max(o.top-5,e);return Math.max(s,0)*Math.max(f,0)}function j(a,e){if(!(!a.width||!a.height)&&(e?a.height<=180:a.width<=300&&a.height<=88))return a}function rt(a,e,t,r,o){let s=(o?.left??a)-t-16,f=(o?.right??a)+16,l=(o?.bottom??e)+12,i=(o?.top??e)-r-12;return[[f,e-19],[s,e-19],[a+16,l],[a+16,i],[a-t+8,l],[a-t+8,i],[f,l+r],[s,l+r]]}function _(a,e,t,r,o=K,s){let f=[...t.querySelectorAll(".card:not([hidden])")].map(n=>n.getBoundingClientRect()),{width:l,height:i}=o,u=1/0,d={dx:16,dy:12};for(let[n,p]of rt(a,e,l,i,r)){let m=c(n,8,et()-l-8),x=c(p,8,tt()-i-8),S=f.reduce((y,w)=>y+X(m,x,l,i,w),0)+(s?.25*X(m,x,l,i,s):0)+(r?2*X(m,x,l,i,r):0)+Math.abs(m-n)+Math.abs(x-p)+.1*Math.abs(x-e);S<u&&(u=S,d={dx:Math.round(m-a),dy:Math.round(x-e)})}return d}var ie=class{constructor(e,t,r){this.surface=e;this.pin=t;this.actions=r;this.box.ariaLabel="Yap\u0131\u015Fkan not",this.box.dataset.id=this.marker.dataset.id=t.id,this.box.hidden=this.marker.hidden=this.tether.hidden=!0;let o=C("grip","Ta\u015F\u0131 \xB7 S\xFCr\xFCkleyin veya ok tu\u015Flar\u0131n\u0131 kullan\u0131n",Ce),s=C("collapse","K\xFC\xE7\xFClt",be,()=>{this.actions.change({minimized:!0}),this.marker.focus({preventScroll:!0})}),f=h("div","head");f.append(o,this.favorite,this.palette,s),this.input.placeholder="Bir not yaz\u0131n\u2026",this.input.ariaLabel="Not metni",this.input.maxLength=Ze,this.input.autocomplete="off",this.input.spellcheck=!1,this.input.addEventListener("input",()=>this.actions.change({text:this.input.value})),this.input.addEventListener("keydown",d=>{d.isComposing||(d.key==="Escape"||d.key==="Enter"&&(d.ctrlKey||d.metaKey))&&(d.preventDefault(),this.input.blur())});let l=C("delete","\xC7\xF6pe ta\u015F\u0131",q,this.actions.remove),i=C("resize","Boyutland\u0131r \xB7 S\xFCr\xFCkleyin veya ok tu\u015Flar\u0131n\u0131 kullan\u0131n"),u=h("div","foot");u.append(l,this.status,this.retry,i),this.box.append(f,this.input,u),this.box.addEventListener("focusin",()=>this.raise()),this.box.addEventListener("pointerdown",()=>this.raise()),this.box.addEventListener("focusout",d=>{this.box.contains(d.relatedTarget)||this.showColors(!1)}),this.box.addEventListener("keydown",d=>{d.key==="Escape"&&this.choices&&(this.showColors(!1),this.palette.focus({preventScroll:!0}))}),this.handle(o,!1),this.handle(i,!0),this.surface.mount().append(this.tether,this.box,this.marker),this.raise(),this.update(t,"saved")}surface;pin;actions;box=h("section","card");marker=C("pin","Notu a\xE7",E,()=>{this.actions.change({minimized:!1}),this.focus()});tether=h("div","tether");input=h("textarea","body");status=h("span","save-status");retry=C("retry","Tekrar dene",G,()=>this.actions.retry(),!0);favorite=C("favorite","Favori",ye,()=>this.actions.change({favorite:!this.pin.favorite}));palette=C("palette","Rengi de\u011Fi\u015Ftir",ke,()=>this.showColors(!this.choices));choices;position;preview;state;z=1;showColors(e){this.palette.setAttribute("aria-expanded",String(e));let t=this.choices;if(this.choices=void 0,t?.remove(),!e)return;let r=V(o=>{this.showColors(!1),this.actions.change({color:o}),this.focus()},this.pin.color);this.choices=r,this.box.append(r),r.querySelector('button[aria-pressed="true"]')?.focus({preventScroll:!0})}handle(e,t){let r=(o,s,f)=>this.position?t?{width:Math.round(c(o.width+s,Je,Math.min(1400,innerWidth-o.x-8))),height:Math.round(c(o.height+f,Qe,Math.min(1400,innerHeight-o.y-8)))}:{dx:Math.round(c(o.x+s,8,innerWidth-o.width-8)-this.position.x),dy:Math.round(c(o.y+f,8,innerHeight-o.height-8)-this.position.y)}:{};e.addEventListener("pointerdown",o=>{if(o.button!==0||!o.isPrimary)return;o.preventDefault(),e.setPointerCapture(o.pointerId),this.showColors(!1),this.box.classList.add("moving");let s=this.box.getBoundingClientRect();e.onpointermove=l=>{l.pointerId===o.pointerId&&(this.preview=r(s,l.clientX-o.clientX,l.clientY-o.clientY),this.draw())};let f=l=>{if(l.pointerId!==o.pointerId)return;e.onpointermove=e.onpointerup=e.onlostpointercapture=null,this.box.classList.remove("moving");let i=this.preview;this.preview=void 0,i&&l.type==="pointerup"&&this.actions.change(i),this.draw()};e.onpointerup=e.onlostpointercapture=f}),e.addEventListener("keydown",o=>{let s=o.shiftKey?1:10,f=o.key==="ArrowLeft"?-s:o.key==="ArrowRight"?s:0,l=o.key==="ArrowUp"?-s:o.key==="ArrowDown"?s:0;!f&&!l||(o.preventDefault(),this.actions.change(r(this.box.getBoundingClientRect(),f,l)))})}raise(){this.z=this.actions.raise(),this.box.style.zIndex=this.marker.style.zIndex=String(this.z)}update(e,t){this.pin=e;for(let r of[this.box,this.marker,this.tether])r.style.setProperty("--paper",M[e.color]);this.input.value!==e.text&&(this.input.value=e.text),this.favorite.setAttribute("aria-pressed",String(e.favorite)),t!==this.state&&(this.state=t,this.box.dataset.state=t,this.status.hidden=t==="failed",this.retry.hidden=t!=="failed",this.status.replaceChildren(I(t==="saved"?D:fe,13),t==="saved"?"Kaydedildi":"Kaydediliyor")),this.draw()}locate(e,t,r,o,s){this.position={x:e,y:t,visible:r,avoid:o,clip:s},this.draw()}draw(){let e=this.position,t=!e?.visible,r=this.preview?{...this.pin,...this.preview}:this.pin;if(this.box.hidden=t||r.minimized,this.marker.hidden=t||!r.minimized,this.tether.hidden=t||r.minimized,!e||t)return;let{x:o,y:s}=e,{avoid:f,clip:l}=e,i=et(),u=tt();if(r.minimized){let T=f?f.right+H+9<=i?f.right+4:f.left-H-4:o+4,k=T<4?(f?.top??s)-H:s-H/2;this.marker.style.transform=`translate(${c(T,4,i-H-6)}px,${c(k,4,u-H-6)}px)`;return}let d=Math.min(Math.max(r.width,Je),i-16),n=Math.min(Math.max(r.height,Qe),u-16),p=8,m=u-n-8;l&&!this.preview&&Math.min(u,l.bottom)-Math.max(0,l.top)>=n+16&&(p=Math.max(8,l.top+8),m=Math.min(m,l.bottom-n-8));let x=c(o+r.dx,8,i-d-8),g=c(s+r.dy,p,m);if(!this.preview&&f&&(x!==o+r.dx||g!==s+r.dy)&&X(x,g,d,n,f))for(let[T,k]of rt(o,s,d,n,f)){let Ae=c(T,8,i-d-8),Pe=c(k,p,m);if(!X(Ae,Pe,d,n,f)){x=Ae,g=Pe;break}}f&&(x>f.right?o=f.right+4:x+d<f.left?o=f.left-4:g>f.bottom?s=f.bottom+3:g+n<f.top&&(s=f.top-3)),this.box.style.width=d+"px",this.box.style.height=n+"px",this.box.style.transform=`translate(${Math.round(x)}px,${Math.round(g)}px)`;let S=c(o,x+12,x+d-12)-o,y=c(s,g+12,g+n-12)-s,w=Math.hypot(S,y);this.tether.classList.toggle("far",w>70),this.tether.style.width=w+"px",this.tether.style.transform=`translate(${o}px,${s}px) rotate(${Math.atan2(y,S)}rad)`}focus(){this.raise(),(this.pin.minimized?this.marker:this.input).focus({preventScroll:!0}),this.pin.minimized||this.input.setSelectionRange(this.input.value.length,this.input.value.length)}lock(e){this.box.inert=this.marker.inert=e}flash(){let e=this.pin.minimized?this.marker:this.box;e.classList.remove("flash"),e.offsetWidth,e.classList.add("flash"),window.setTimeout(()=>e.classList.remove("flash"),1500),this.raise()}dispose(){this.box.remove(),this.marker.remove(),this.tether.remove()}};var at=a=>({transform:`translate(${a.left}px,${a.top}px)`,width:a.width+"px",height:a.height+"px"}),de=class{constructor(e){this.surface=e}surface;prefix="pagepins-"+crypto.getRandomValues(new Uint32Array(4)).join("-")+"-";sheet;marks=[];fallback=[];names=[];native=typeof Highlight=="function"&&!!CSS.highlights;paint(e){if(this.clear(),this.marks=e.sort((t,r)=>t.pin.createdAt-r.pin.createdAt||t.pin.id.localeCompare(r.pin.id)),!!e.length){if(!this.native)return this.position();try{let t=this.sheet=new CSSStyleSheet,r=this.marks.map(({range:o,pin:s},f)=>{let l=this.prefix+f;this.names.push(l);let i=new Highlight(o);return i.priority=f,CSS.highlights.set(l,i),`::highlight(${l}) { background-color: ${M[s.color]}; color: #211c2d; text-shadow: none }`});t.replaceSync(r.join(`
`)),document.adoptedStyleSheets=[...document.adoptedStyleSheets,t]}catch{this.clear(),this.native=!1,this.marks=e,this.position()}}}position(){if(!(this.native||!this.marks.length)){this.fallback.forEach(e=>e.remove()),this.fallback=[];for(let{range:e,pin:t}of this.marks)for(let r of e.getClientRects()){if(r.bottom<0||r.top>innerHeight||!r.width)continue;let o=h("span","ink");Object.assign(o.style,at(r)),o.style.setProperty("--paper",M[t.color]),this.fallback.push(o)}this.surface.mount().append(...this.fallback)}}hit(e,t){return this.marks.filter(({range:r})=>[...r.getClientRects()].some(o=>o.left<=e&&o.right>=e&&o.top<=t&&o.bottom>=t)).reverse()}flash(e){let t=h("div","glow");Object.assign(t.style,at(e)),this.surface.mount().append(t),window.setTimeout(()=>t.remove(),1500)}clear(){this.marks=[];for(let e of this.names)CSS.highlights.delete(e);this.names=[],this.fallback.forEach(e=>e.remove()),this.fallback=[],this.sheet&&(document.adoptedStyleSheets.includes(this.sheet)&&(document.adoptedStyleSheets=document.adoptedStyleSheets.filter(e=>e!==this.sheet)),this.sheet=void 0)}};function ot(a,e){let t=[...a.getClientRects()].find(s=>s.width&&s.height)??a.getBoundingClientRect(),r=z(a.commonAncestorContainer).getBoundingClientRect(),o=r.height<=160&&r.width<=innerWidth?r:void 0;return _(t.left,t.top,e,j(a.getBoundingClientRect(),!0),K,o)}var ue=class{constructor(e,t,r){this.surface=e;this.ink=t;this.actions=r;let o={capture:!0,signal:this.abort.signal},s=f=>f.target!==e.host;document.addEventListener("pointerdown",f=>{s(f)&&(this.pointing=!0,this.keyboard=!1,this.closeToolbar())},o),document.addEventListener("pointercancel",()=>{this.pointing=!1},o),document.addEventListener("pointerup",f=>{if(this.pointing=!1,!s(f)||f.button!==0||!f.isPrimary||!r.active()||this.placement)return;let l=f.target;if(!(l instanceof Element)||v(l))return;if(!getSelection()?.isCollapsed)return this.scheduleSelection();if(l.closest("a, button, summary, [role=button], [role=link]")&&!f.altKey)return;let i=t.hit(f.clientX,f.clientY);i.length&&!this.rebind&&this.edit(i)},o),document.addEventListener("selectionchange",()=>{this.pointing||this.placement||!r.active()||(getSelection()?.isCollapsed?this.toolbar?.dataset.action==="select"&&this.closeToolbar():this.scheduleSelection())},o),document.addEventListener("keydown",f=>{f.isComposing||(f.key==="Escape"&&(this.toolbar||this.hint)?(f.preventDefault(),f.stopImmediatePropagation(),this.reset()):this.placeKey&&this.placeKey(f.key)?(f.preventDefault(),f.stopImmediatePropagation()):f.key==="Tab"&&this.toolbar&&!this.toolbar.hidden&&s(f)&&!f.shiftKey?(f.preventDefault(),this.toolbar.querySelector("button")?.focus({preventScroll:!0})):s(f)&&(this.keyboard=!0))},o)}surface;ink;actions;toolbar;placement;hint;rebind;selectTimer;keyboard=!1;pointing=!1;abort=new AbortController;lastColor="lemon";placeKey;redraw;closeToolbar(){clearTimeout(this.selectTimer),this.toolbar?.remove(),this.toolbar=this.redraw=void 0}reset(){this.closeToolbar(),this.hint?.remove(),this.placement?.remove(),this.hint=this.placement=this.rebind=this.placeKey=void 0}dispose(){this.abort.abort(),this.reset()}position(){this.redraw?.()}mode(e,t){this.reset(),this.rebind=t;let r=this.hint=h("div","hint"),o=e==="place",s=t?o?"Yeni konuma t\u0131klay\u0131n":"Ba\u011Flamak istedi\u011Finiz metni se\xE7in":o?"Not b\u0131rakmak i\xE7in t\u0131klay\u0131n":"Vurgulamak i\xE7in metin se\xE7in";if(r.append(I(t?se:o?we:Se),h("span","",s),C("close","\u0130ptal (Esc)",N,()=>this.reset())),r.role="status",this.surface.mount().append(r),!o){t?getSelection()?.removeAllRanges():this.selection();return}let f=this.placement=h("div","placement"),l=h("div","preview",t?"Yeni konum":"Yeni not");l.style.setProperty("--paper",M[t?.color??this.lastColor]),f.append(l),this.surface.root.append(f);let i=innerWidth/2,u=innerHeight/2,d=(p,m)=>{i=c(p,0,innerWidth-1),u=c(m,0,innerHeight-1),l.style.transform=`translate(${c(i+14,4,innerWidth-115)}px, ${c(u+9,4,innerHeight-82)}px)`},n=p=>{let m=p?document.body:document.elementsFromPoint(i,u).find(S=>S!==this.surface.host);if(!m||v(m)){this.surface.toast("Yaz\u0131 alan\u0131n\u0131n d\u0131\u015F\u0131nda bir konum se\xE7in.");return}this.reset();let x=me(m,i,u),g=_(i,u,this.surface.root,j(m.getBoundingClientRect(),!1));t?this.actions.change(t.id,{anchor:x,...g,minimized:!1},!0):this.actions.add({anchor:x,...g,...K,card:!0,text:"",color:this.lastColor})};d(i,u),f.onpointermove=p=>d(p.clientX,p.clientY),f.onpointerdown=p=>p.preventDefault(),f.onclick=p=>{p.preventDefault(),d(p.clientX,p.clientY),n(p.shiftKey)},this.placeKey=p=>{if(p==="Enter")n(!1);else if(p==="ArrowUp")d(i,u-12);else if(p==="ArrowDown")d(i,u+12);else if(p==="ArrowLeft")d(i-12,u);else if(p==="ArrowRight")d(i+12,u);else return!1;return!0}}scheduleSelection(){clearTimeout(this.selectTimer),this.selectTimer=window.setTimeout(()=>this.selection(),this.keyboard?180:45)}selection(){if(!this.actions.active()||this.placement||this.pointing)return;let e=getSelection();if(!e||!e.rangeCount||e.isCollapsed)return;let t=e.getRangeAt(0).cloneRange(),r=t.startContainer instanceof Element?t.startContainer:t.startContainer.parentElement,o=t.endContainer instanceof Element?t.endContainer:t.endContainer.parentElement;if(!r||!o||v(r)||v(o)||document.activeElement!==this.surface.host&&v(document.activeElement)||t.startContainer.getRootNode()!==document||t.endContainer.getRootNode()!==document||t.startContainer===this.surface.host||t.endContainer===this.surface.host)return;let s=this.rebind,f=(i,u)=>{let d=Ke(t);if(!d){this.surface.toast("Bu metin vurgulanamad\u0131. Daha k\u0131sa bir b\xF6l\xFCm se\xE7in."),this.closeToolbar();return}let n=ot(t,this.surface.root);this.lastColor=i,this.reset(),e.removeAllRanges(),s?this.actions.change(s.id,{anchor:d,...n,minimized:!1},u):this.actions.add({anchor:d,...n,...K,color:i,card:u,text:""})},l=this.createToolbar(t,"select");s?l.append(C("confirm","Yeniden ba\u011Fla",D,()=>f(s.color,s.card),!0)):l.append(V(i=>f(i,!1)),C("attach","Not ekle",E,()=>f(this.lastColor,!0),!0)),this.position()}edit(e,t=0){let{pin:r,range:o}=e[t],s=this.createToolbar(o,"edit");s.append(V(f=>{this.lastColor=f,this.closeToolbar(),this.actions.change(r.id,{color:f})},r.color)),s.append(C("attach",r.card?"Notu a\xE7":"Not ekle",E,()=>{if(this.closeToolbar(),r.card)this.actions.reveal(r.id);else{let f=ot(o,this.surface.root);this.actions.change(r.id,{...f,card:!0,minimized:!1},!0)}},!0)),s.append(C("delete",r.card?"Vurguyu ve notu \xE7\xF6pe ta\u015F\u0131":"Vurguyu \xE7\xF6pe ta\u015F\u0131",q,()=>{this.closeToolbar(),this.actions.remove(r.id)})),e.length>1&&s.append(C("next",`${t+1}/${e.length}`,ge,()=>this.edit(e,(t+1)%e.length),!0)),this.position()}createToolbar(e,t){this.closeToolbar();let r=this.toolbar=h("div","toolbar");return r.role="group",r.ariaLabel="Vurgu ara\xE7lar\u0131",r.dataset.action=t,r.onpointerdown=o=>o.preventDefault(),this.surface.mount().append(r),this.redraw=()=>{let o=e.getBoundingClientRect();if(e.collapsed||!e.startContainer.isConnected||!o.width||!o.height)return this.closeToolbar();if(r.hidden=o.bottom<0||o.top>innerHeight||o.right<0||o.left>innerWidth,r.hidden)return;let s=r.offsetWidth,f=r.offsetHeight,l=o.top>f+13?o.top-f-10:o.bottom+10;r.style.left=c(o.left+o.width/2-s/2,6,innerWidth-s-6)+"px",r.style.top=c(l,6,innerHeight-f-6)+"px"},r}};function ht(a){let e=[];for(let t=a.parentElement;t&&t!==document.documentElement&&t!==document.body;t=t.parentElement){let r=getComputedStyle(t);/(auto|scroll|hidden|clip)/.test(r.overflowX+r.overflowY)&&e.push(t)}return e}function gt(a,e,t){t||a.element.scrollIntoView({block:"center",inline:"nearest",behavior:"instant"});for(let s of e){let f=a.rect(),l=s.getBoundingClientRect(),i=f.left<l.left||f.left>l.right?f.left-l.left-s.clientWidth/2:0;s.scrollBy({left:i,top:f.top-l.top-s.clientHeight/2,behavior:"instant"})}let r=a.rect(),o=r.left<0||r.left>innerWidth?r.left-innerWidth/2:0;window.scrollBy({left:o,top:r.top-innerHeight/2,behavior:"instant"})}var O=a=>a instanceof Error?a.message:"\u0130\u015Flem tamamlanamad\u0131.",ne=class{constructor(e){this.key=e;let t={signal:this.abort.signal,passive:!0,capture:!0};for(let r of["resize","scroll","load","transitionend","animationend"])window.addEventListener(r,()=>this.schedule(),t);document.fonts.addEventListener("loadingdone",()=>this.schedule(),t)}key;surface=new le;ink=new de(this.surface);tools=new ue(this.surface,this.ink,{active:()=>!this.disposed&&!this.hidden,add:e=>{this.add(e)},change:(e,t,r)=>this.change(e,t,r),remove:e=>{this.remove(e)},reveal:e=>this.jump(e)});entries=new Map;hidden=!1;disposed=!1;reads=0;z=1;abort=new AbortController;mutation=new MutationObserver(e=>this.mutated(e));resize=new ResizeObserver(()=>this.schedule());layout=new PerformanceObserver(()=>this.schedule());watching=!1;frame;retry;repair;jumpTimer;destination;acknowledged;schedule(){this.frame||this.disposed||this.hidden||!this.surface.host.isConnected||!this.surface.root.childElementCount||(this.frame=requestAnimationFrame(()=>{this.frame=void 0,this.position()}))}watch(e){if(this.watching!==e){if(this.watching=e,!e){this.mutation.disconnect(),this.resize.disconnect(),this.layout.disconnect(),clearTimeout(this.retry),clearTimeout(this.repair),this.retry=this.repair=void 0,R();return}this.mutation.observe(document.documentElement,{characterData:!0,childList:!0,subtree:!0,attributes:!0,attributeFilter:["class","style","hidden","aria-hidden","open","contenteditable","role","inert",...$]}),PerformanceObserver.supportedEntryTypes.includes("layout-shift")&&this.layout.observe({type:"layout-shift"})}}mutated(e){if(!this.watching)return;!this.surface.host.isConnected&&this.surface.root.childElementCount&&this.surface.mount(),R(e);let t=!1;for(let r of this.entries.values()){if(r.pin.anchor.kind==="free")continue;let o=r.target;(!o||!o.element.isConnected||o.range?.collapsed||e.some(s=>o.element.contains(s.target)||o.range?.commonAncestorContainer.contains(s.target)||s.type==="attributes"&&s.target.contains(o.element)))&&((!o?.element.isConnected||o.range?.collapsed)&&(r.target=void 0),r.dirty=!0,t=!0)}t&&!this.repair&&(this.repair=window.setTimeout(()=>{this.repair=void 0,this.resolve()},85)),this.schedule()}resolve(){if(this.hidden||this.disposed)return;let e=[...this.entries.values()];this.watch(e.length>0),this.resize.disconnect(),e.length&&this.resize.observe(document.documentElement);for(let t of e)(t.target===void 0||t.dirty)&&(t.dirty=!1,t.target=je(t.pin.anchor),t.clips=t.target?ht(t.target.element):[]),t.target&&this.resize.observe(t.target.element),this.updateCard(t);this.paint(),this.position(),this.destination&&this.entries.get(this.destination)?.target&&this.jump(this.destination),!this.retry&&e.some(t=>!t.target)&&this.retryUnresolved(0)}retryUnresolved(e){let t=[180,420,900,1700,3e3,6e3];e>=t.length||(this.retry=window.setTimeout(()=>{for(let r of this.entries.values())r.target||(r.target=void 0);this.resolve(),this.retry=void 0,[...this.entries.values()].some(r=>!r.target)&&this.retryUnresolved(e+1)},t[e]))}paint(){this.ink.paint([...this.entries.values()].flatMap(e=>e.target?.range?[{range:e.target.range,pin:e.pin}]:[]))}position(){if(!(this.hidden||this.disposed)){for(let{card:e,target:t,clips:r}of this.entries.values()){if(!e)continue;if(!t?.element.isConnected){e.locate(0,0,!1);continue}let o=t.rect(),s=o.left,f=o.top,l=s>=-1&&f>=-1&&s<=innerWidth&&f<=innerHeight&&(r??[]).every(d=>{let n=d.getBoundingClientRect();return s>=n.left-1&&s<=n.right+1&&f>=n.top-1&&f<=n.bottom+1}),i=j(t.range?.getBoundingClientRect()??t.element.getBoundingClientRect(),!!t.range),u=r?.find(d=>d.scrollHeight>d.clientHeight&&d.clientHeight>0)?.getBoundingClientRect();e.locate(s,f,l,i,u)}this.ink.position(),this.tools.position()}}updateCard(e){let{pin:t}=e;if(!t.card||this.hidden||!e.target){if(!e.target&&(e.failed||e.pending))return;e.card?.dispose(),e.card=void 0;return}e.card??=new ie(this.surface,t,{change:r=>this.change(t.id,r),remove:()=>{this.remove(t.id)},retry:()=>{this.retryWrite(e)},raise:()=>++this.z}),e.card.update(t,e.pending||e.retrying?"pending":e.failed?"failed":"saved")}async refresh(e){let t=++this.reads;try{let r=await L.state(this.key);if(this.disposed||t!==this.reads&&!e)return;let o=r.hidden!==this.hidden;this.hidden=r.hidden;let s=new Set(r.pins.map(l=>l.id)),f=o;for(let[l,i]of this.entries)!s.has(l)&&!i.pending&&!i.failed&&(i.card?.dispose(),this.entries.delete(l),f=!0);for(let l of r.pins){let i=this.entries.get(l.id);i?!i.pending&&!i.failed&&l.revision>i.pin.revision&&(JSON.stringify(l.anchor)!==JSON.stringify(i.pin.anchor)&&(i.target=void 0),i.pin=l,f=!0):(this.entries.set(l.id,{pin:l,pending:0}),f=!0)}if(this.hidden){o&&this.hide();return}f&&(R(),this.resolve()),e&&"mode"in e?this.tools.mode(e.mode):e?this.jump(e.id,e.rebind):r.target&&this.acknowledged!==r.target.id&&(this.acknowledged=r.target.id,this.jump(r.target.id,r.target.rebind),L.ack(this.key,r.target.id).catch(()=>{this.acknowledged=void 0}))}catch(r){!this.disposed&&e&&this.surface.toast(O(r))}}jump(e,t=!1){clearTimeout(this.jumpTimer),this.destination=void 0;let r=this.entries.get(e);if(!r)return this.surface.toast("Bu kay\u0131t art\u0131k bulunam\u0131yor.");if(t)return this.tools.mode(r.pin.anchor.kind==="text"?"highlight":"place",r.pin);if(!r.target){this.destination=e,this.surface.toast("Notun konumu aran\u0131yor\u2026","Yeniden ba\u011Fla",()=>this.jump(e,!0),8e3),this.jumpTimer=window.setTimeout(()=>{this.destination=void 0,this.surface.toast("Konum bulunamad\u0131. Notunuz kay\u0131tl\u0131.","Yeniden ba\u011Fla",()=>this.jump(e,!0),0)},8e3);return}this.surface.dismiss(),gt(r.target,r.clips??[],r.pin.anchor.kind==="free"),r.pin.minimized&&this.change(e,{minimized:!1}),this.position(),r.card?(r.card.flash(),r.card.focus()):this.ink.flash(r.target.rect())}async add(e){try{let t=await L.add(this.key,e);if(this.disposed)return;this.entries.set(t.id,{pin:t,pending:0}),R(),this.resolve();let r=this.entries.get(t.id);r.target?r.card?.focus():this.surface.toast("Konum bulunamad\u0131. Kay\u0131t sakland\u0131.","Yeniden ba\u011Fla",()=>this.jump(t.id,!0))}catch(t){!this.disposed&&!this.hidden&&this.surface.toast(O(t),"Tekrar dene",()=>{this.add(e)},0)}}change(e,t,r=!1){let o=this.entries.get(e);if(!o||this.disposed||o.retrying)return;let s=o.pin;if(o.pin={...s,...t},o.failed){for(let f of Object.keys(t))o.failed.fields.add(f);this.updateCard(o);return}o.pending++,L.patch(s,t).then(f=>{f.revision>o.pin.revision&&(o.pending===1&&!o.failed?o.pin=f:o.pin.revision=f.revision)},f=>{let l=!o.failed;o.failed??={base:s,fields:new Set};for(let i of Object.keys(t))o.failed.fields.add(i);l&&!this.disposed&&!this.hidden&&this.surface.toast(O(f),"Tekrar dene",()=>{this.retryWrite(o)},0)}).finally(()=>{o.pending--,!this.disposed&&!this.hidden&&this.updateCard(o)}),!this.hidden&&(t.anchor?(o.target=void 0,R(),this.resolve()):(this.updateCard(o),(t.color||t.card)&&this.paint(),(t.card||t.minimized!==void 0)&&this.position()),r&&o.card?.focus())}async retryWrite(e){if(!(!e.failed||e.pending||this.disposed||e.retrying)){e.retrying=!0,e.card?.lock(!0),this.updateCard(e);try{let t=(await L.state(this.key)).pins.find(s=>s.id===e.pin.id);if(this.disposed||!e.failed)return;let{base:r}=e.failed,o=Object.fromEntries([...e.failed.fields].map(s=>[s,e.pin[s]]));if(this.surface.dismiss(),!t||o.text!==void 0&&t.text!==r.text&&t.text!==o.text){let{anchor:s,color:f,card:l,text:i,dx:u,dy:d,height:n,width:p,favorite:m,tags:x}=e.pin,g=e.target?.rect(),S=g?_(g.left,g.top,this.surface.root,void 0,{width:p,height:n}):{dx:u,dy:d},y={anchor:s,color:f,card:l,text:i,...S,width:p,height:n,favorite:m,tags:x},w=await L.add(this.key,y);if(this.disposed)return;e.failed=void 0,e.card?.dispose(),this.entries.delete(e.pin.id),await this.refresh(),!this.disposed&&!this.hidden&&(this.entries.get(w.id)?.card?.focus(),this.surface.toast("Taslak ayr\u0131 bir kopya olarak kaydedildi."))}else e.failed=void 0,e.pin=t,e.retrying=!1,this.change(t.id,o)}catch(t){!this.disposed&&!this.hidden&&this.surface.toast(O(t),"Tekrar dene",()=>{this.retryWrite(e)},0)}finally{e.retrying=!1,e.card?.lock(!1),!this.disposed&&this.entries.get(e.pin.id)===e&&this.updateCard(e)}}}async remove(e){let t=this.entries.get(e);if(!(!t||this.disposed)){if(t.failed)return this.surface.toast("\xD6nce tasla\u011F\u0131 kaydedin.","Tekrar dene",()=>{this.retryWrite(t)});try{let r=await L.patch(t.pin,{deletedAt:Date.now()});if(this.disposed||(t.card?.dispose(),this.entries.delete(e),this.resolve(),this.hidden))return;this.surface.toast("\xC7\xF6p kutusuna ta\u015F\u0131nd\u0131.","Geri al",()=>{L.patch(r,{deletedAt:null}).then(()=>this.refresh(),o=>{!this.disposed&&!this.hidden&&this.surface.toast(O(o))})})}catch(r){!this.disposed&&!this.hidden&&this.surface.toast(O(r))}}}hide(){clearTimeout(this.jumpTimer),this.frame&&cancelAnimationFrame(this.frame),this.frame=void 0,this.destination=void 0,this.watch(!1),this.tools.reset(),this.ink.clear();for(let e of this.entries.values())e.card?.dispose(),e.target=e.card=void 0;this.surface.dispose()}dispose(){this.disposed=!0,this.abort.abort(),this.tools.dispose(),this.hide(),this.entries.clear()}};function Ct(){let a=globalThis;if(a.pagePinsActive||window.top!==window)return;a.pagePinsActive=!0;let e=new AbortController,t={signal:e.signal},r,o,s="",f;function l(){r?.dispose(),r=o=void 0,s=""}function i(){if(s===location.href)return;let n=Re(location.href)?.key;s=location.href,n!==o&&(r?.dispose(),o=n,r=n?new ne(n):void 0,r?.refresh())}function u(n,p){if(p.id===chrome.runtime.id){if(n.type==="stop"){if(n.origins&&!n.origins.includes(Te(location.href)))return;chrome.runtime.onMessage.removeListener(u),e.abort(),clearInterval(f),l(),a.pagePinsActive=!1;return}i(),n.type==="refresh"&&r?.refresh(),(n.type==="mode"||n.type==="jump")&&r?.refresh(n)}}chrome.runtime.onMessage.addListener(u),window.addEventListener("pagehide",l,t);for(let n of["pageshow","hashchange","popstate"])window.addEventListener(n,i,t);let d=window.navigation;d?d.addEventListener("currententrychange",i,t):f=window.setInterval(i,650),i()}Ct();})();
