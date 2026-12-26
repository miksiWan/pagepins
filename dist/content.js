"use strict";(()=>{var qe=/^(?:utm_.+|fbclid|gclid|dclid|msclkid|twclid|gbraid|wbraid|mc_cid|mc_eid|_ga|_gl|igshid|igsh)$/i,xt=/(^|[^a-z0-9])(access_token|id_token|refresh_token|auth|authorization|signature|sig|session(id)?|sid|ticket|secret|password|passwd|passcode|token|jwt|code|key|api_?key|x-amz-[^= &#]+|x-goog-[^= &#]+|oauth_[^= &#]+)\s*=/i,ct=/\/(?:magic-?link|reset-?password|password\/reset|sign-?in|login|oauth2?|sso|auth\/callback)(?:[/?#]|$)/i,ht=/^(?:chatgpt\.com|chat\.openai\.com)$/i;function He(o){let e=new URL(o);return e.protocol+"//"+e.hostname+"/*"}function Ee(o){for(let e of[...o.keys()])qe.test(e)&&o.delete(e);return o.toString()}function gt(o){if(!/^https?:$/.test(o.protocol)||o.username||o.password||o.hostname==="chromewebstore.google.com"||o.hostname==="chrome.google.com"&&/^\/webstore(?:\/|$)/.test(o.pathname))return!1;for(let t of o.searchParams.keys())if(!qe.test(t)&&/(?:^auth(?:orization|key|code)?$|accesskey|api[-_]?key|token|signature|secret|password|credential|session(?:id)?|passcode|jwt|^sig$|^key$|^code$)/i.test(t))return!1;let e=o.pathname+o.search+o.hash;for(let t=0;t<3;t++){if(xt.test(e)||ct.test(e)||/[?&#][^=&#]*(?:token|secret|api[-_]?key|signature|password|credential|sessionid)=/i.test(e))return!1;if(!/%[a-f\d]{2}/i.test(e))break;try{e=decodeURIComponent(e)}catch{break}}return!0}function Oe(o,e=""){if(!o||o.length>8192)return null;try{let t=new URL(o);if(!gt(t))return null;if(t.search=Ee(t.searchParams),/^#!|^#.*[/?=&]/.test(t.hash)){let[s,f]=t.hash.split(/\?(.*)/s);if(f){let l=Ee(new URLSearchParams(f));t.hash=s+(l?"?"+l:"")}}else t.hash="";if(t.href.length>8192)return null;let r=t.href,a=/^(?:www\.|m\.)?sahibinden\.com$/.test(t.hostname)&&/^\/ilan\/[^/]+-(\d{6,14})\/detay\/?$/i.exec(t.pathname);if(a&&(r=t.origin+"/ilan/"+a[1]+"/detay"),ht.test(t.hostname)){let s=/^(?:\/g\/[\w-]+(?:\/project)?)?\/c\/([\w-]+)\/?$/.exec(t.pathname);if(s)r=t.origin+"/c/"+s[1];else if(!/^\/share\/[\w-]+\/?$/.test(t.pathname))return null}return{key:r,url:t.href,host:t.hostname,title:e.trim().slice(0,300).trimEnd()||t.hostname}}catch{return null}}var Z=["data-message-id","data-turn-id","data-comment-id","data-post-id","data-item-id","data-listing-id","data-id","id","data-testid","data-test-id","data-qa","data-test","itemprop"];function ce(o){return typeof o=="string"&&o.length<=128&&/^[\p{L}\p{N}_.:-]+$/u.test(o)}function U(o){return typeof o=="string"&&/^[a-z][a-z\d-]{0,62}$/.test(o)}var ze=["input","textarea","select","option","button[contenteditable]",'[contenteditable]:not([contenteditable="false" i])','[role="textbox"]','[role="searchbox"]','[role="combobox"]','[role="spinbutton"]',".monaco-editor",".cm-editor",".CodeMirror","[data-pagepins-host]"].join(","),We='script,style,noscript,template,iframe,canvas,object,[hidden],[inert],[aria-hidden="true" i]';function v(o){return!!o&&(document.designMode.toLowerCase()==="on"||o instanceof HTMLElement&&o.isContentEditable||!!o.closest(ze))}function Y(o){return o.matches(ze)||o.matches(We)}function A(o){return o.isConnected&&o.getRootNode()===document&&!v(o)&&!o.closest(We)}var Ct=new Set("address article aside blockquote br dd details dialog div dl dt fieldset figcaption figure footer form h1 h2 h3 h4 h5 h6 header hr li main nav ol p pre section summary table tbody td tfoot th thead tr ul".split(" "));function J(o){return Ct.has(o.localName)}function z(o){let e=o instanceof Element?o:o.parentElement??document.body;for(;!J(e)&&e!==document.body&&e.parentElement;)e=e.parentElement;return e}var B=new Map;function Q(){B.clear()}function ee(o){return"["+o.key+'="'+CSS.escape(o.value)+'"]'}function P(o){if(!o)return document.body;let e=ee(o);if(B.has(e))return B.get(e)??null;let t=document.querySelectorAll(e),r=t.length===1?t[0]:null;return B.size>=4096&&B.clear(),B.set(e,r),r}function Ne(o){let e=[];for(let t of Z){let r=o.getAttribute(t);ce(r)&&(t==="id"&&/^(?::|_r_|radix-|headlessui-|react-|mui-|ember\d)/i.test(r)||t==="data-testid"&&/^conversation-turn-\d+$/i.test(r)||e.push({key:t,value:r}))}return e}function St(o){let e=null;for(let t=o;t&&t!==document.body;t=t.parentElement)for(let r of Ne(t)){let a=r.key==="data-message-id"||r.key==="data-turn-id";if((!e||a)&&P(r)===t){if(a)return r;e=r}}return e}function Ge(o){let e=0,t=o.previousElementSibling;for(;t;)t.localName===o.localName&&e++,t=t.previousElementSibling;return e}function te(o){let e=St(o),t=P(e),r=[];for(let s=o;s&&s!==t&&r.length<16;s=s.parentElement)r.push({tag:U(s.localName)?s.localName:"div",index:Ge(s)});let a=Array.from(o.classList).filter(ce).slice(0,4);return{scope:e,tag:U(o.localName)?o.localName:"div",attr:Ne(o)[0]??null,classes:a,path:r.reverse()}}function re(o,e){let t=o;for(let r=e.path.length-1;r>=0;r--){let a=e.path[r];if(!t||t.localName!==a.tag||Ge(t)!==a.index)return!1;t=t.parentElement}return!e.path.length||e.path.length===16||t===P(e.scope)}function Ie(o,e){return e.attr!==null&&o.getAttribute(e.attr.key)===e.attr.value}function Ve(o,e){return e.classes.length>0&&e.classes.every(t=>o.classList.contains(t))}function Ke(o){let e=o.getAttribute("alt")||o.getAttribute("aria-label")||"";if(o instanceof HTMLImageElement&&!e){let r=o.currentSrc||o.src;/^https?:/i.test(r)&&URL.canParse(r)&&(e=new URL(r).pathname)}if(!e){let r=document.createTreeWalker(o,NodeFilter.SHOW_ELEMENT|NodeFilter.SHOW_TEXT,s=>s instanceof Element?Y(s)?NodeFilter.FILTER_REJECT:NodeFilter.FILTER_SKIP:NodeFilter.FILTER_ACCEPT),a=0;for(let s=r.nextNode();s&&e.length<128&&a<24;s=r.nextNode())e+=(s.nodeValue??"").slice(0,128).trim(),a++}if(e=e.slice(0,128).replace(/\s+/gu,""),!e)return"";let t=2166136261;for(let r=0;r<e.length;r++)t=Math.imul(t^e.charCodeAt(r),16777619);return(t>>>0).toString(16).padStart(8,"0")}function je(o){let e=o.target,t=P(e.scope);if(!t||!A(t))return null;if(!e.path.length)return t;if(e.attr){let f=t.querySelectorAll(ee(e.attr));if(f.length===1)return f[0]}let r=e.tag+e.classes.map(f=>"."+CSS.escape(f)).join(""),a=t.querySelectorAll(r);if(e.classes.length&&a.length===1&&re(a[0],e)||(!a.length&&e.classes.length&&(a=t.querySelectorAll(e.tag)),a.length===1&&e.scope&&!o.fingerprint))return a[0];if(a.length>2e3||!o.fingerprint)return null;let s=null;for(let f of a)if(A(f)&&Ke(f)===o.fingerprint){if(s)return null;s=f}return s}function _e(o){let e=je(o);return e&&A(e)&&e.getClientRects().length?e:null}function Xe(o){return Math.min(1,Math.max(0,o))}function he(o,e,t){Q();for(let r=o;r&&r!==document.body&&r!==document.documentElement;r=r.parentElement){if(!U(r.localName)||!A(r))continue;let a=r.getBoundingClientRect();if(!a.width||!a.height)continue;let s=te(r),f=P(s.scope);if(!f)continue;if(r!==f){s.attr&&f.querySelectorAll(ee(s.attr)).length!==1&&(s.attr=null);let i=s.tag+s.classes.map(n=>"."+CSS.escape(n)).join("");s.classes.length&&f.querySelectorAll(i).length!==1&&(s.classes=[])}let l={kind:"point",target:s,fingerprint:Ke(r),x:Xe((e-a.left)/a.width),y:Xe((t-a.top)/a.height)};if(je(l)===r)return l}return{kind:"free",x:e+window.scrollX,y:t+window.scrollY}}function $e(o,e){let t=o.start;for(let r of o.node.data.matchAll(/\S+/gu)){if(e<t+r[0].length)return r.index+e-t;t+=r[0].length+1}return null}function Ze(o,e){let t=o.node.data.slice(0,e).trimStart().replace(/\s+/gu," ").length;return Math.min(o.start+t,o.end)}function ae(o,e){let t=0,r=o.length;for(;t<r;){let a=t+r>>>1;e(o[a])?r=a:t=a+1}return t}var W=class{text;#e=[];constructor(e){let t=[],r=0,a=!1,s=0,f=e.firstChild;for(;f;){let l=!0;if(f instanceof Element)Y(f)?(v(f)&&(s++,a=!0),l=!1):J(f)&&(a=!0);else if(f instanceof Text&&f.length){let i=f.data,n=i.trim().replace(/\s+/gu," ");if(!n)a=!0;else{r&&(a||/^\s/u.test(i))&&(t.push(" "),r++);let d=r+n.length;this.#e.push({node:f,start:r,end:d,section:s}),t.push(n),r=d,a=/\s$/u.test(i)}}if(l&&f.firstChild)f=f.firstChild;else{for(;f&&f!==e&&!f.nextSibling;)f=f.parentNode,f instanceof Element&&J(f)&&(a=!0);f=f===e?null:f?.nextSibling??null}}this.text=t.join("")}offsets(e){let t=this.#e,r=t[ae(t,l=>e.comparePoint(l.node,l.node.length)>=0)],a=t[ae(t,l=>e.comparePoint(l.node,0)>0)-1];if(!r||!a||r.section!==a.section)return null;let s=r.node===e.startContainer?Ze(r,e.startOffset):r.start,f=a.node===e.endContainer?Ze(a,e.endOffset):a.end;return this.text[s]===" "&&s++,this.text[f-1]===" "&&f--,s>=f||f-s>12e3?null:{start:s,end:f}}range(e,t){let r=this.#e,a=r[ae(r,n=>n.end>e)],s=r[ae(r,n=>n.end>=t)];if(!a||!s||a.section!==s.section||!a.node.isConnected||!s.node.isConnected)return null;let f=$e(a,e),l=$e(s,t-1);if(f===null||l===null)return null;let i=document.createRange();return i.setStart(a.node,f),i.setEnd(s.node,l+1),i}},F=new Map,oe=0;function Ye(o){let e=F.get(o);if(e)return e;let t=new W(o);return(F.size>=256||oe>3e6)&&ge(),F.set(o,t),oe+=t.text.length,t}function ge(o){if(!o||o.length>100){F.clear(),oe=0;return}for(let[e,t]of F)(!e.isConnected||o.some(r=>e.contains(r.target)||r.type==="childList"&&Array.from(r.addedNodes).some(a=>a.contains(e))))&&(F.delete(e),oe-=t.text.length)}function D(o){Q(),ge(o)}function Ce(o){return o instanceof Element?o:o.parentElement}function Qe(o){let e=Ce(o.startContainer),t=Ce(o.endContainer);if(o.collapsed||!e||!t||!A(e)||!A(t))return null;D();let r=te(z(o.commonAncestorContainer)),a=P(r.scope);if(!a||!a.contains(e)||!a.contains(t))return null;let s=new W(a),f=s.offsets(o);if(!f)return null;let{start:l,end:i}=f,n=s.text,d=n.slice(l,i);return{kind:"text",target:r,start:l,end:i,quote:d,unique:n.indexOf(d)===n.lastIndexOf(d),prefix:n.slice(Math.max(0,l-64),l),suffix:n.slice(i,i+64)}}function kt(o,e,t){let r=new RegExp("\\p{N}[., ]?$","u"),a=new RegExp("^[., ]?\\p{N}","u");return(!new RegExp("^\\p{N}","u").test(o.quote)||r.exec(e)?.[0]===r.exec(o.prefix)?.[0])&&(!new RegExp("\\p{N}$","u").test(o.quote)||a.exec(t)?.[0]===a.exec(o.suffix)?.[0])}function wt(o,e,t){let r=0,a=0;for(;r<o.prefix.length&&o.prefix.at(-1-r)===e.at(-1-r);)r++;for(;a<o.suffix.length&&o.suffix[a]===t[a];)a++;return r+a}function Je(o){for(let e of o.getClientRects())if(e.width&&e.height)return e;return o.getBoundingClientRect()}function yt(o){let e=P(o.target.scope);if(!e||!A(e))return null;let t=Ye(e),{text:r}=t,{quote:a,target:s}=o,f=null,l=-1,i=-1,n=-1,d=0;for(let m=r.indexOf(a);m!==-1;m=r.indexOf(a,m+1)){if(++d>1024)return null;let c=m+a.length,C=r.slice(Math.max(0,m-64),m),b=r.slice(c,c+64);if(!kt(o,C,b))continue;let y=t.range(m,c);if(!y)continue;let k=z(y.commonAncestorContainer),T=wt(o,C,b),w=T;Ie(k,s)&&(w+=4),Ve(k,s)&&(w+=2),m===o.start&&w++,k.localName===s.tag&&re(k,s)&&w++,w>i?(n=i,i=w,l=T,f=y):n=Math.max(n,w)}if(!f||!o.unique&&d===1)return null;if(!s.scope&&a.length<24&&d===1){let m=o.prefix.length+o.suffix.length;if(m?l<Math.min(6,m):r!==a)return null}if((!o.unique||d>1)&&(i<10||i-n<6))return null;let u=f,p=Ce(u.startContainer);return!p||!A(p)||!Je(u).height?null:{element:p,range:u,rect:()=>Je(u)}}function et(o){if(o.kind==="text")return yt(o);if(o.kind==="free"){let t=document.documentElement;return{element:t,rect:()=>new DOMRect(Math.min(t.scrollWidth,o.x)-window.scrollX,Math.min(t.scrollHeight,o.y)-window.scrollY)}}let e=_e(o);return e?{element:e,rect:()=>{let t=e.getBoundingClientRect();return new DOMRect(t.left+t.width*o.x,t.top+t.height*o.y)}}:null}async function S(o,e){let t=await chrome.runtime.sendMessage({op:o,...e});if(!t?.ok)throw new Error(t?.error||"PagePins ba\u011Flant\u0131s\u0131 kesildi. Sayfay\u0131 yenileyin.");return t.value}var L={presentation:o=>S("presentation",{enabled:o}),tag:(o,e)=>S("tag",{refs:o.map(({id:t,revision:r})=>({id:t,revision:r})),tag:e}),state:o=>S("state",{key:o}),add:(o,e)=>S("add",{key:o,draft:e}),patch:(o,e)=>S("patch",{id:o.id,revision:o.revision,key:o.page.key,base:Object.fromEntries(Object.keys(e).map(t=>[t,o[t]])),change:e}),ack:(o,e)=>S("ack",{key:o,id:e}),tab:o=>S("tab",{tabId:o}),auto:(o,e,t)=>S("auto",{tabId:o,enabled:e,key:t}),mode:(o,e,t)=>S("mode",{tabId:o,mode:e,key:t}),hide:(o,e,t)=>S("hide",{tabId:o,hidden:e,key:t}),jump:(o,e,t,r)=>S("jump",{tabId:o,id:e,rebind:t,key:r}),open:(o,e=!1)=>S("open",{id:o,rebind:e}),purge:(o,e)=>S("purge",{id:o,revision:e}),restore:o=>S("restore",{pins:o}),subscribe:o=>{let e,t=r=>{r?.type==="changed"&&(clearTimeout(e),e=window.setTimeout(o,175))};return chrome.runtime.onMessage.addListener(t),()=>{clearTimeout(e),chrome.runtime.onMessage.removeListener(t)}}};var tt={xmlns:"http://www.w3.org/2000/svg",width:24,height:24,viewBox:"0 0 24 24",fill:"none",stroke:"currentColor","stroke-width":2,"stroke-linecap":"round","stroke-linejoin":"round"};var rt=([o,e,t])=>{let r=document.createElementNS("http://www.w3.org/2000/svg",o);return Object.keys(e).forEach(a=>{e[a]!=null&&r.setAttribute(a,String(e[a]))}),t?.length&&t.forEach(a=>{let s=rt(a);r.appendChild(s)}),r},Se=(o,e={})=>{let r={...tt,...e};return rt(["svg",r,o])};var be=[["path",{d:"M5 12h14"}],["path",{d:"m12 5 7 7-7 7"}]];var R=[["path",{d:"M20 6 9 17l-5-5"}]];var N=[["circle",{cx:"12",cy:"12",r:"10"}],["line",{x1:"12",x2:"12",y1:"8",y2:"12"}],["line",{x1:"12",x2:"12.01",y1:"16",y2:"16"}]];var fe=[["circle",{cx:"12",cy:"12",r:"1"}],["circle",{cx:"19",cy:"12",r:"1"}],["circle",{cx:"5",cy:"12",r:"1"}]];var ke=[["circle",{cx:"12",cy:"9",r:"1"}],["circle",{cx:"19",cy:"9",r:"1"}],["circle",{cx:"5",cy:"9",r:"1"}],["circle",{cx:"12",cy:"15",r:"1"}],["circle",{cx:"19",cy:"15",r:"1"}],["circle",{cx:"5",cy:"15",r:"1"}]];var we=[["path",{d:"m9 11-6 6v3h9l3-3"}],["path",{d:"m22 12-4.6 4.6a2 2 0 0 1-2.8 0l-5.2-5.2a2 2 0 0 1 0-2.8L14 4"}]];var le=[["path",{d:"M9 17H7A5 5 0 0 1 7 7h2"}],["path",{d:"M15 7h2a5 5 0 1 1 0 10h-2"}],["line",{x1:"8",x2:"16",y1:"12",y2:"12"}]];var ye=[["path",{d:"M13 5h8"}],["path",{d:"M13 12h8"}],["path",{d:"M13 19h8"}],["path",{d:"m3 17 2 2 4-4"}],["path",{d:"m3 7 2 2 4-4"}]];var ve=[["path",{d:"M5 12h14"}]];var Ae=[["path",{d:"M13.97 15.76a3 3 0 0 1 1.8-1.8l5.71-2.08a1 1 0 0 0-.1-1.8l-17-7a1 1 0 0 0-1.3 1.3l7 17a1 1 0 0 0 1.86-.04z"}]];var Pe=[["path",{d:"M12 22a1 1 0 0 1 0-20 10 9 0 0 1 10 9 5 5 0 0 1-5 5h-2.25a1.75 1.75 0 0 0-1.4 2.8l.3.4a1.75 1.75 0 0 1-1.4 2.8z"}],["circle",{cx:"13.5",cy:"6.5",r:".5",fill:"currentColor"}],["circle",{cx:"17.5",cy:"10.5",r:".5",fill:"currentColor"}],["circle",{cx:"6.5",cy:"12.5",r:".5",fill:"currentColor"}],["circle",{cx:"8.5",cy:"7.5",r:".5",fill:"currentColor"}]];var Le=[["path",{d:"M21.174 6.812a1 1 0 0 0-3.986-3.987L3.842 16.174a2 2 0 0 0-.5.83l-1.321 4.352a.5.5 0 0 0 .623.622l4.353-1.32a2 2 0 0 0 .83-.497z"}],["path",{d:"m15 5 4 4"}]];var Me=[["path",{d:"M11.525 2.295a.53.53 0 0 1 .95 0l2.31 4.679a2.12 2.12 0 0 0 1.595 1.16l5.166.756a.53.53 0 0 1 .294.904l-3.736 3.638a2.12 2.12 0 0 0-.611 1.878l.882 5.14a.53.53 0 0 1-.771.56l-4.618-2.428a2.12 2.12 0 0 0-1.973 0L6.396 21.01a.53.53 0 0 1-.77-.56l.881-5.139a2.12 2.12 0 0 0-.611-1.879L2.16 9.795a.53.53 0 0 1 .294-.906l5.165-.755a2.12 2.12 0 0 0 1.597-1.16z"}]];var E=[["path",{d:"M21 9a2.4 2.4 0 0 0-.706-1.706l-3.588-3.588A2.4 2.4 0 0 0 15 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2z"}],["path",{d:"M15 3v5a1 1 0 0 0 1 1h5"}]];var q=[["path",{d:"M10 11v6"}],["path",{d:"M14 11v6"}],["path",{d:"M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6"}],["path",{d:"M3 6h18"}],["path",{d:"M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"}]];var G=[["path",{d:"M18 6 6 18"}],["path",{d:"m6 6 12 12"}]];var Te={lemon:"Limon",peach:"\u015Eeftali",rose:"G\xFCl",mint:"Nane",sky:"G\xF6ky\xFCz\xFC",lilac:"Leylak"},M={lemon:"#FFF1A6",peach:"#FFD6AD",rose:"#FFC9D9",mint:"#BDF1D5",sky:"#C6E6FF",lilac:"#E0D2FF"},ie=2e4;var I=/^([ \t]*-[ \t]+\[)([ xX])\](?:[ \t]|(?=\r?$))/,De="- [ ] ";function de(o){let e=[];return o.split(`
`).forEach((t,r)=>{let a=I.exec(t);if(!a)return;let s=t.slice(a[0].length).trim();s&&e.push({line:r,label:s,done:a[2]!==" "})}),e}function at(o,e){if(!Number.isSafeInteger(e)||e<0)return o;let t=o.split(`
`);if(e>=t.length)return o;let r=t[e],a=I.exec(r);if(!a||!r.slice(a[0].length).trim())return o;let s=a[1].length;return t[e]=r.slice(0,s)+(a[2]===" "?"x":" ")+r.slice(s+1),t.join(`
`)}function ot(o){let e=o.split(`
`);return e.some(t=>I.test(t))?e.map(t=>t.replace(I,r=>r.slice(0,r.indexOf("-")))).join(`
`):o.trim()?e.map(t=>t.trim()?De+t:t).join(`
`):De+o}function Re(o){return I.exec(o)?.[0]}function st(o,e,t){let r=e?o.lastIndexOf(`
`,e-1)+1:0,a=o.indexOf(`
`,e),s=a===-1?o.length:a,f=o.slice(r,s),l=Re(f);if(!l||e<r+l.length||t>s)return;if(!f.slice(l.length).trim())return{start:r,end:s,insert:""};let i=`
`+l.slice(0,l.indexOf("-"))+De;return{start:e,end:t,insert:i}}var ft=`/* Keep host-page resets, inherited writing modes and dark themes out. */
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
  border-radius: 13px;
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
button.checklist[aria-pressed="true"] { opacity: 1; background: #30293410 }
.task-list {
  padding: 3px 1px;
  cursor: default;
  font-size: 14px;
}
.task-copy { padding: 2px 6px; min-height: 1em }
.task-row {
  display: flex;
  align-items: flex-start;
  gap: 9px;
  cursor: pointer;
  padding: 4px 6px;
  border-radius: 7px;
  user-select: none;
  transition: background-color .14s ease;
}
.task-row:hover { background: #3029340c }
.task-row span { min-width: 0; transition: opacity .14s ease }
.task-check {
  flex: 0 0 auto;
  cursor: pointer;
  margin: 2px 0 0;
  width: 16px;
  height: 16px;
  accent-color: #5736b8;
}
.task-check:checked + span { text-decoration: line-through; opacity: .69 }
.task-check:focus-visible { outline: 2px solid #5133c7; outline-offset: 2px }
.task-progress {
  display: flex;
  align-items: center;
  gap: 5px;
  flex: 1 1 auto;
  padding: 0 4px;
  font-size: 11px;
  font-weight: 650;
  font-variant-numeric: tabular-nums;
}
.task-progress::after {
  content: "";
  flex: 1 1 25px;
  max-width: 54px;
  height: 4px;
  border-radius: 2px;
  background: linear-gradient(to right, #5736b8 var(--done), #30293421 var(--done));
}
.task-progress:not([hidden]) ~ :is(.save-status, .retry) {
  min-width: 0;
  flex-shrink: 1;
  overflow: hidden;
  white-space: nowrap;
}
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
`;var h=(o,e,t)=>Math.max(e,Math.min(o,t));function x(o,e,t){let r=document.createElement(o);return r.className=e,t!==void 0&&(r.textContent=t),r}function V(o,e=16){return Se(o,{width:e,height:e,"stroke-width":1.9,"aria-hidden":"true"})}function g(o,e,t,r,a=!1){let s=x("button",o);return s.type="button",s.title=e,s.setAttribute("aria-label",e),t&&s.append(V(t)),a&&s.append(e),r&&s.addEventListener("click",r),s}function X(o,e){let t=x("div","swatches");t.role="group",t.ariaLabel="Renk se\xE7in";for(let r of Object.keys(Te)){let a=g("swatch",Te[r],R,()=>o(r));a.setAttribute("aria-pressed",String(r===e)),a.style.setProperty("--paper",M[r]),a.dataset.color=r,t.append(a)}return t}var ne=class{host=x("div","");root=this.host.attachShadow({mode:"closed"});notice;timer;constructor(){this.host.setAttribute("data-pagepins-host",""),this.host.setAttribute("data-pagepins",""),this.host.lang="tr",this.host.dir="ltr";let e=new CSSStyleSheet;e.replaceSync(ft),this.root.adoptedStyleSheets=[e];for(let t of["keydown","keypress","keyup","input","change","beforeinput","paste","cut","copy","click","dblclick","contextmenu","mousedown","mouseup","pointerdown","pointerup","pointermove","touchstart","touchend"])this.root.addEventListener(t,r=>r.stopPropagation())}mount(){return this.host.isConnected||document.documentElement.append(this.host),this.root}dismiss(){clearTimeout(this.timer),this.notice?.remove(),this.notice=void 0}toast(e,t,r,a=5200){this.dismiss();let s=this.notice=x("div","toast");s.role="status",s.append(x("span","",e)),r&&t&&s.append(g("undo",t,void 0,()=>{this.dismiss(),r()},!0)),s.append(g("close","Kapat",G,()=>this.dismiss())),this.mount().append(s),a&&(this.timer=window.setTimeout(()=>this.dismiss(),a))}dispose(){this.dismiss(),this.host.remove()}};var j={width:242,height:170},lt=194,it=124,H=32,dt=()=>Math.min(innerWidth,document.documentElement.clientWidth||innerWidth),nt=()=>Math.min(innerHeight,document.documentElement.clientHeight||innerHeight);function K(o,e,t,r,a){let s=Math.min(a.right+5,o+t)-Math.max(a.left-5,o),f=Math.min(a.bottom+5,e+r)-Math.max(a.top-5,e);return Math.max(s,0)*Math.max(f,0)}function _(o,e){if(!(!o.width||!o.height)&&(e?o.height<=180:o.width<=300&&o.height<=88))return o}function ut(o,e,t,r,a){let s=(a?.left??o)-t-16,f=(a?.right??o)+16,l=(a?.bottom??e)+12,i=(a?.top??e)-r-12;return[[f,e-19],[s,e-19],[o+16,l],[o+16,i],[o-t+8,l],[o-t+8,i],[f,l+r],[s,l+r]]}function $(o,e,t,r,a=j,s){let f=[...t.querySelectorAll(".card:not([hidden])")].map(u=>u.getBoundingClientRect()),{width:l,height:i}=a,n=1/0,d={dx:16,dy:12};for(let[u,p]of ut(o,e,l,i,r)){let m=h(u,8,dt()-l-8),c=h(p,8,nt()-i-8),b=f.reduce((y,k)=>y+K(m,c,l,i,k),0)+(s?.25*K(m,c,l,i,s):0)+(r?2*K(m,c,l,i,r):0)+Math.abs(m-u)+Math.abs(c-p)+.1*Math.abs(c-e);b<n&&(n=b,d={dx:Math.round(m-o),dy:Math.round(c-e)})}return d}var ue=class{constructor(e,t,r){this.surface=e;this.pin=t;this.actions=r;this.box.ariaLabel="Yap\u0131\u015Fkan not",this.box.dataset.id=this.marker.dataset.id=t.id,this.box.hidden=this.marker.hidden=this.tether.hidden=!0;let a=g("grip","Ta\u015F\u0131 \xB7 S\xFCr\xFCkleyin veya ok tu\u015Flar\u0131n\u0131 kullan\u0131n",ke),s=g("collapse","K\xFC\xE7\xFClt",ve,()=>{this.actions.change({minimized:!0}),this.marker.focus({preventScroll:!0})}),f=x("div","head");f.append(a,this.editTasks,this.checklist,this.favorite,this.palette,s),this.list.role="group",this.list.ariaLabel="Kontrol listesi",this.progress.role="progressbar",this.progress.ariaLabel="Tamamlanan g\xF6revler",this.list.addEventListener("change",d=>{if(!(d.target instanceof HTMLInputElement))return;let u=this.pin.text,p=at(u,Number(d.target.dataset.line));u!==p&&(this.renderedText=p,this.undoTask={before:u,after:p},this.actions.change({text:p}))}),this.list.addEventListener("keydown",d=>{(d.ctrlKey||d.metaKey)&&!d.shiftKey&&d.key.toLowerCase()==="z"&&this.undoTask&&(d.preventDefault(),this.undo(this.undoTask))}),this.input.placeholder="Bir not yaz\u0131n\u2026",this.input.ariaLabel="Not metni",this.input.maxLength=ie,this.input.autocomplete="off",this.input.spellcheck=!1,this.input.addEventListener("input",()=>this.actions.change({text:this.input.value})),this.input.addEventListener("blur",()=>this.syncList()),this.input.addEventListener("keydown",d=>{d.isComposing||(d.key==="Escape"||d.key==="Enter"&&(d.ctrlKey||d.metaKey)?(d.preventDefault(),this.input.blur()):d.key==="Enter"&&!d.shiftKey&&!d.altKey&&this.continueList(d))});let l=g("delete","\xC7\xF6pe ta\u015F\u0131",q,this.actions.remove),i=g("resize","Boyutland\u0131r \xB7 S\xFCr\xFCkleyin veya ok tu\u015Flar\u0131n\u0131 kullan\u0131n"),n=x("div","foot");n.append(l,this.progress,this.status,this.retry,i),this.box.append(f,this.input,this.list,n),this.box.addEventListener("focusin",()=>this.raise()),this.box.addEventListener("pointerdown",()=>this.raise()),this.box.addEventListener("focusout",d=>{this.box.contains(d.relatedTarget)||this.showColors(!1)}),this.box.addEventListener("keydown",d=>{d.key==="Escape"&&this.choices&&(this.showColors(!1),this.palette.focus({preventScroll:!0}))}),this.handle(a,!1),this.handle(i,!0),this.surface.mount().append(this.tether,this.box,this.marker),this.raise(),this.update(t,"saved")}surface;pin;actions;box=x("section","card");marker=g("pin","Notu a\xE7",E,()=>{this.actions.change({minimized:!1}),this.focus()});tether=x("div","tether");input=x("textarea","body");checklist=g("checklist","Kontrol listesine d\xF6n\xFC\u015Ft\xFCr",ye,()=>this.convertList());editTasks=g("task-edit","Listeyi d\xFCzenle",Le,()=>this.edit());list=x("div","body task-list");progress=x("span","task-progress");renderedText;undoTask;status=x("span","save-status");retry=g("retry","Tekrar dene",N,()=>this.actions.retry(),!0);favorite=g("favorite","Favori",Me,()=>this.actions.change({favorite:!this.pin.favorite}));palette=g("palette","Rengi de\u011Fi\u015Ftir",Pe,()=>this.showColors(!this.choices));choices;position;preview;state;z=1;convertList(){let e=this.pin.text,t=ot(e);if(t.length>ie)return this.surface.toast("Liste i\xE7in yeterli yer yok. Notu biraz k\u0131salt\u0131n.");this.actions.change({text:t}),de(t).length||this.edit(),de(e).some(r=>r.done)&&this.surface.toast("Liste d\xFCz metne d\xF6n\xFC\u015Ft\xFCr\xFCld\xFC.","Geri al",()=>this.undo({before:e,after:t}))}undo({before:e,after:t}){!this.box.isConnected||this.pin.text!==t||(this.undoTask=void 0,this.actions.change({text:e}),this.focus())}continueList(e){let{value:t,selectionStart:r,selectionEnd:a}=this.input,s=st(t,r,a);if(s){if(e.preventDefault(),t.length+s.insert.length-(s.end-s.start)>ie)return this.surface.toast("Notta yeni madde i\xE7in yeterli yer yok.");this.input.setRangeText(s.insert,s.start,s.end,"end"),a===t.length&&(this.input.scrollTop=this.input.scrollHeight),this.actions.change({text:this.input.value})}}syncList(e=!1){let t=this.pin.text;this.undoTask?.after!==t&&(this.undoTask=void 0);let r=de(t),a=r.length>0||!!Re(t);this.checklist.setAttribute("aria-pressed",String(a)),this.checklist.title=a?"D\xFCz metne d\xF6n\xFC\u015Ft\xFCr":"Kontrol listesine d\xF6n\xFC\u015Ft\xFCr",this.checklist.ariaLabel=this.checklist.title;let s=r.length>0&&(e||this.surface.root.activeElement!==this.input);if(this.input.hidden=s,this.list.hidden=this.editTasks.hidden=!s,this.progress.hidden=!r.length,!r.length)return;let f=r.filter(l=>l.done).length;this.progress.textContent=f+"/"+r.length,this.progress.ariaValueNow=String(f),this.progress.ariaValueMax=String(r.length),this.progress.title=this.progress.ariaValueText=`${r.length} g\xF6revden ${f} tanesi tamamland\u0131`,this.progress.style.setProperty("--done",f/r.length*100+"%"),s&&this.renderedText!==t&&this.renderList(t,r)}renderList(e,t){let r=document.createDocumentFragment(),a=e.split(/\r?\n/),s=0,f=l=>{l>s&&r.append(x("div","task-copy",a.slice(s,l).join(`
`)))};for(let l of t){f(l.line);let i=x("label","task-row"),n=x("input","task-check");n.type="checkbox",n.checked=l.done,n.dataset.line=i.dataset.line=String(l.line),i.append(n,x("span","",l.label)),r.append(i),s=l.line+1}f(a.length),this.list.replaceChildren(r),this.renderedText=e}showColors(e){this.palette.setAttribute("aria-expanded",String(e));let t=this.choices;if(this.choices=void 0,t?.remove(),!e)return;let r=X(a=>{this.showColors(!1),this.actions.change({color:a}),this.focus()},this.pin.color);this.choices=r,this.box.append(r),r.querySelector('button[aria-pressed="true"]')?.focus({preventScroll:!0})}handle(e,t){let r=(a,s,f)=>this.position?t?{width:Math.round(h(a.width+s,lt,Math.min(1400,innerWidth-a.x-8))),height:Math.round(h(a.height+f,it,Math.min(1400,innerHeight-a.y-8)))}:{dx:Math.round(h(a.x+s,8,innerWidth-a.width-8)-this.position.x),dy:Math.round(h(a.y+f,8,innerHeight-a.height-8)-this.position.y)}:{};e.addEventListener("pointerdown",a=>{if(a.button!==0||!a.isPrimary)return;a.preventDefault(),e.setPointerCapture(a.pointerId),this.showColors(!1),this.box.classList.add("moving");let s=this.box.getBoundingClientRect();e.onpointermove=l=>{l.pointerId===a.pointerId&&(this.preview=r(s,l.clientX-a.clientX,l.clientY-a.clientY),this.draw())};let f=l=>{if(l.pointerId!==a.pointerId)return;e.onpointermove=e.onpointerup=e.onlostpointercapture=null,this.box.classList.remove("moving");let i=this.preview;this.preview=void 0,i&&l.type==="pointerup"&&this.actions.change(i),this.draw()};e.onpointerup=e.onlostpointercapture=f}),e.addEventListener("keydown",a=>{let s=a.shiftKey?1:10,f=a.key==="ArrowLeft"?-s:a.key==="ArrowRight"?s:0,l=a.key==="ArrowUp"?-s:a.key==="ArrowDown"?s:0;!f&&!l||(a.preventDefault(),this.actions.change(r(this.box.getBoundingClientRect(),f,l)))})}raise(){this.z=this.actions.raise(),this.box.style.zIndex=this.marker.style.zIndex=String(this.z)}update(e,t){let r=!this.state||this.pin.text!==e.text;this.pin=e;for(let s of[this.box,this.marker,this.tether])s.style.setProperty("--paper",M[e.color]);let a=r&&this.input.value!==e.text;a&&(this.input.value=e.text),r&&this.syncList(a),this.favorite.setAttribute("aria-pressed",String(e.favorite)),t!==this.state&&(this.state=t,this.box.dataset.state=t,this.status.hidden=t==="failed",this.retry.hidden=t!=="failed",this.status.replaceChildren(V(t==="saved"?R:fe,13),t==="saved"?"Kaydedildi":"Kaydediliyor")),this.draw()}locate(e,t,r,a,s){this.position={x:e,y:t,visible:r,avoid:a,clip:s},this.draw()}draw(){let e=this.position,t=!e?.visible,r=this.preview?{...this.pin,...this.preview}:this.pin;if(this.box.hidden=t||r.minimized,this.marker.hidden=t||!r.minimized,this.tether.hidden=t||r.minimized,!e||t)return;let{x:a,y:s}=e,{avoid:f,clip:l}=e,i=dt(),n=nt();if(r.minimized){let T=f?f.right+H+9<=i?f.right+4:f.left-H-4:a+4,w=T<4?(f?.top??s)-H:s-H/2;this.marker.style.translate=`${h(T,4,i-H-6)}px ${h(w,4,n-H-6)}px`;return}let d=Math.min(Math.max(r.width,lt),i-16),u=Math.min(Math.max(r.height,it),n-16),p=8,m=n-u-8;l&&!this.preview&&Math.min(n,l.bottom)-Math.max(0,l.top)>=u+16&&(p=Math.max(8,l.top+8),m=Math.min(m,l.bottom-u-8));let c=h(a+r.dx,8,i-d-8),C=h(s+r.dy,p,m);if(!this.preview&&f&&(c!==a+r.dx||C!==s+r.dy)&&K(c,C,d,u,f))for(let[T,w]of ut(a,s,d,u,f)){let Be=h(T,8,i-d-8),Fe=h(w,p,m);if(!K(Be,Fe,d,u,f)){c=Be,C=Fe;break}}f&&(c>f.right?a=f.right+4:c+d<f.left?a=f.left-4:C>f.bottom?s=f.bottom+3:C+u<f.top&&(s=f.top-3)),this.box.style.width=d+"px",this.box.style.height=u+"px",this.box.style.transform=`translate(${Math.round(c)}px,${Math.round(C)}px)`;let b=h(a,c+12,c+d-12)-a,y=h(s,C+12,C+u-12)-s,k=Math.hypot(b,y);this.tether.classList.toggle("far",k>70),this.tether.style.width=k+"px",this.tether.style.transform=`translate(${a}px,${s}px) rotate(${Math.atan2(y,b)}rad)`}focus(){this.raise(),this.pin.minimized?this.marker.focus({preventScroll:!0}):this.list.hidden?this.edit():this.editTasks.focus({preventScroll:!0})}edit(){this.list.hidden=this.editTasks.hidden=!0,this.input.hidden=!1,this.input.focus({preventScroll:!0}),this.input.setSelectionRange(this.input.value.length,this.input.value.length)}lock(e){this.box.inert=this.marker.inert=e}flash(){let e=this.pin.minimized?this.marker:this.box;e.classList.remove("flash"),e.offsetWidth,e.classList.add("flash"),window.setTimeout(()=>e.classList.remove("flash"),1500),this.raise()}dispose(){this.box.remove(),this.marker.remove(),this.tether.remove()}};var pt=o=>({transform:`translate(${o.left}px,${o.top}px)`,width:o.width+"px",height:o.height+"px"}),pe=class{constructor(e){this.surface=e}surface;prefix="pagepins-"+crypto.getRandomValues(new Uint32Array(4)).join("-")+"-";sheet;marks=[];fallback=[];names=[];native=typeof Highlight=="function"&&!!CSS.highlights;paint(e){if(this.clear(),this.marks=e.sort((t,r)=>t.pin.createdAt-r.pin.createdAt||t.pin.id.localeCompare(r.pin.id)),!!e.length){if(!this.native)return this.position();try{let t=this.sheet=new CSSStyleSheet,r=this.marks.map(({range:a,pin:s},f)=>{let l=this.prefix+f;this.names.push(l);let i=new Highlight(a);return i.priority=f,CSS.highlights.set(l,i),`::highlight(${l}) { background-color: ${M[s.color]}; color: #211c2d; text-shadow: none }`});t.replaceSync(r.join(`
`)),document.adoptedStyleSheets=[...document.adoptedStyleSheets,t]}catch{this.clear(),this.native=!1,this.marks=e,this.position()}}}position(){if(!(this.native||!this.marks.length)){this.fallback.forEach(e=>e.remove()),this.fallback=[];for(let{range:e,pin:t}of this.marks)for(let r of e.getClientRects()){if(r.bottom<0||r.top>innerHeight||!r.width)continue;let a=x("span","ink");Object.assign(a.style,pt(r)),a.style.setProperty("--paper",M[t.color]),this.fallback.push(a)}this.surface.mount().append(...this.fallback)}}hit(e,t){return this.marks.filter(({range:r})=>[...r.getClientRects()].some(a=>a.left<=e&&a.right>=e&&a.top<=t&&a.bottom>=t)).reverse()}flash(e){let t=x("div","glow");Object.assign(t.style,pt(e)),this.surface.mount().append(t),window.setTimeout(()=>t.remove(),1500)}clear(){this.marks=[];for(let e of this.names)CSS.highlights.delete(e);this.names=[],this.fallback.forEach(e=>e.remove()),this.fallback=[],this.sheet&&(document.adoptedStyleSheets.includes(this.sheet)&&(document.adoptedStyleSheets=document.adoptedStyleSheets.filter(e=>e!==this.sheet)),this.sheet=void 0)}};function mt(o,e){let t=[...o.getClientRects()].find(s=>s.width&&s.height)??o.getBoundingClientRect(),r=z(o.commonAncestorContainer).getBoundingClientRect(),a=r.height<=160&&r.width<=innerWidth?r:void 0;return $(t.left,t.top,e,_(o.getBoundingClientRect(),!0),j,a)}var me=class{constructor(e,t,r){this.surface=e;this.ink=t;this.actions=r;let a={capture:!0,signal:this.abort.signal},s=f=>f.target!==e.host;document.addEventListener("pointerdown",f=>{s(f)&&(this.pointing=!0,this.keyboard=!1,this.closeToolbar())},a),document.addEventListener("pointercancel",()=>{this.pointing=!1},a),document.addEventListener("pointerup",f=>{if(this.pointing=!1,!s(f)||f.button!==0||!f.isPrimary||!r.active()||this.placement)return;let l=f.target;if(!(l instanceof Element)||v(l))return;if(!getSelection()?.isCollapsed)return this.scheduleSelection();if(l.closest("a, button, summary, [role=button], [role=link]")&&!f.altKey)return;let i=t.hit(f.clientX,f.clientY);i.length&&!this.rebind&&this.edit(i)},a),document.addEventListener("selectionchange",()=>{this.pointing||this.placement||!r.active()||(getSelection()?.isCollapsed?this.toolbar?.dataset.action==="select"&&this.closeToolbar():this.scheduleSelection())},a),document.addEventListener("keydown",f=>{f.isComposing||(f.key==="Escape"&&(this.toolbar||this.hint)?(f.preventDefault(),f.stopImmediatePropagation(),this.reset()):this.placeKey&&this.placeKey(f.key)?(f.preventDefault(),f.stopImmediatePropagation()):f.key==="Tab"&&this.toolbar&&!this.toolbar.hidden&&s(f)&&!f.shiftKey?(f.preventDefault(),this.toolbar.querySelector("button")?.focus({preventScroll:!0})):s(f)&&(this.keyboard=!0))},a)}surface;ink;actions;toolbar;placement;hint;rebind;selectTimer;keyboard=!1;pointing=!1;abort=new AbortController;lastColor="lemon";placeKey;redraw;closeToolbar(){clearTimeout(this.selectTimer),this.toolbar?.remove(),this.toolbar=this.redraw=void 0}reset(){this.closeToolbar(),this.hint?.remove(),this.placement?.remove(),this.hint=this.placement=this.rebind=this.placeKey=void 0}dispose(){this.abort.abort(),this.reset()}position(){this.redraw?.()}mode(e,t){this.reset(),this.rebind=t;let r=this.hint=x("div","hint"),a=e==="place",s=t?a?"Yeni konuma t\u0131klay\u0131n":"Ba\u011Flamak istedi\u011Finiz metni se\xE7in":a?"Not b\u0131rakmak i\xE7in t\u0131klay\u0131n":"Vurgulamak i\xE7in metin se\xE7in";if(r.append(V(t?le:a?Ae:we),x("span","",s),g("close","\u0130ptal (Esc)",G,()=>this.reset())),r.role="status",this.surface.mount().append(r),!a){t?getSelection()?.removeAllRanges():this.selection();return}let f=this.placement=x("div","placement"),l=x("div","preview",t?"Yeni konum":"Yeni not");l.style.setProperty("--paper",M[t?.color??this.lastColor]),f.append(l),this.surface.root.append(f);let i=innerWidth/2,n=innerHeight/2,d=(p,m)=>{i=h(p,0,innerWidth-1),n=h(m,0,innerHeight-1),l.style.transform=`translate(${h(i+14,4,innerWidth-115)}px, ${h(n+9,4,innerHeight-82)}px)`},u=p=>{let m=p?document.body:document.elementsFromPoint(i,n).find(b=>b!==this.surface.host);if(!m||v(m)){this.surface.toast("Yaz\u0131 alan\u0131n\u0131n d\u0131\u015F\u0131nda bir konum se\xE7in.");return}this.reset();let c=he(m,i,n),C=$(i,n,this.surface.root,_(m.getBoundingClientRect(),!1));t?this.actions.change(t.id,{anchor:c,...C,minimized:!1},!0):this.actions.add({anchor:c,...C,...j,card:!0,text:"",color:this.lastColor})};d(i,n),f.onpointermove=p=>d(p.clientX,p.clientY),f.onpointerdown=p=>p.preventDefault(),f.onclick=p=>{p.preventDefault(),d(p.clientX,p.clientY),u(p.shiftKey)},this.placeKey=p=>{if(p==="Enter")u(!1);else if(p==="ArrowUp")d(i,n-12);else if(p==="ArrowDown")d(i,n+12);else if(p==="ArrowLeft")d(i-12,n);else if(p==="ArrowRight")d(i+12,n);else return!1;return!0}}scheduleSelection(){clearTimeout(this.selectTimer),this.selectTimer=window.setTimeout(()=>this.selection(),this.keyboard?180:45)}selection(){if(!this.actions.active()||this.placement||this.pointing)return;let e=getSelection();if(!e||!e.rangeCount||e.isCollapsed)return;let t=e.getRangeAt(0).cloneRange(),r=t.startContainer instanceof Element?t.startContainer:t.startContainer.parentElement,a=t.endContainer instanceof Element?t.endContainer:t.endContainer.parentElement;if(!r||!a||v(r)||v(a)||document.activeElement!==this.surface.host&&v(document.activeElement)||t.startContainer.getRootNode()!==document||t.endContainer.getRootNode()!==document||t.startContainer===this.surface.host||t.endContainer===this.surface.host)return;let s=this.rebind,f=(i,n)=>{let d=Qe(t);if(!d){this.surface.toast("Bu metin vurgulanamad\u0131. Daha k\u0131sa bir b\xF6l\xFCm se\xE7in."),this.closeToolbar();return}let u=mt(t,this.surface.root);this.lastColor=i,this.reset(),e.removeAllRanges(),s?this.actions.change(s.id,{anchor:d,...u,minimized:!1},n):this.actions.add({anchor:d,...u,...j,color:i,card:n,text:""})},l=this.createToolbar(t,"select");s?l.append(g("confirm","Yeniden ba\u011Fla",R,()=>f(s.color,s.card),!0)):l.append(X(i=>f(i,!1)),g("attach","Not ekle",E,()=>f(this.lastColor,!0),!0)),this.position()}edit(e,t=0){let{pin:r,range:a}=e[t],s=this.createToolbar(a,"edit");s.append(X(f=>{this.lastColor=f,this.closeToolbar(),this.actions.change(r.id,{color:f})},r.color)),s.append(g("attach",r.card?"Notu a\xE7":"Not ekle",E,()=>{if(this.closeToolbar(),r.card)this.actions.reveal(r.id);else{let f=mt(a,this.surface.root);this.actions.change(r.id,{...f,card:!0,minimized:!1},!0)}},!0)),s.append(g("delete",r.card?"Vurguyu ve notu \xE7\xF6pe ta\u015F\u0131":"Vurguyu \xE7\xF6pe ta\u015F\u0131",q,()=>{this.closeToolbar(),this.actions.remove(r.id)})),e.length>1&&s.append(g("next",`${t+1}/${e.length}`,be,()=>this.edit(e,(t+1)%e.length),!0)),this.position()}createToolbar(e,t){this.closeToolbar();let r=this.toolbar=x("div","toolbar");return r.role="group",r.ariaLabel="Vurgu ara\xE7lar\u0131",r.dataset.action=t,r.onpointerdown=a=>a.preventDefault(),this.surface.mount().append(r),this.redraw=()=>{let a=e.getBoundingClientRect();if(e.collapsed||!e.startContainer.isConnected||!a.width||!a.height)return this.closeToolbar();if(r.hidden=a.bottom<0||a.top>innerHeight||a.right<0||a.left>innerWidth,r.hidden)return;let s=r.offsetWidth,f=r.offsetHeight,l=a.top>f+13?a.top-f-10:a.bottom+10;r.style.left=h(a.left+a.width/2-s/2,6,innerWidth-s-6)+"px",r.style.top=h(l,6,innerHeight-f-6)+"px"},r}};function At(o){let e=[];for(let t=o.parentElement;t&&t!==document.documentElement&&t!==document.body;t=t.parentElement){let r=getComputedStyle(t);/(auto|scroll|hidden|clip)/.test(r.overflowX+r.overflowY)&&e.push(t)}return e}function Pt(o,e,t){t||o.element.scrollIntoView({block:"center",inline:"nearest",behavior:"instant"});for(let s of e){let f=o.rect(),l=s.getBoundingClientRect(),i=f.left<l.left||f.left>l.right?f.left-l.left-s.clientWidth/2:0;s.scrollBy({left:i,top:f.top-l.top-s.clientHeight/2,behavior:"instant"})}let r=o.rect(),a=r.left<0||r.left>innerWidth?r.left-innerWidth/2:0;window.scrollBy({left:a,top:r.top-innerHeight/2,behavior:"instant"})}var O=o=>o instanceof Error?o.message:"\u0130\u015Flem tamamlanamad\u0131.",xe=class{constructor(e){this.key=e;let t={signal:this.abort.signal,passive:!0,capture:!0};for(let r of["resize","scroll","load","transitionend","animationend"])window.addEventListener(r,()=>this.schedule(),t);document.fonts.addEventListener("loadingdone",()=>this.schedule(),t)}key;surface=new ne;ink=new pe(this.surface);tools=new me(this.surface,this.ink,{active:()=>!this.disposed&&!this.hidden,add:e=>{this.add(e)},change:(e,t,r)=>this.change(e,t,r),remove:e=>{this.remove(e)},reveal:e=>this.jump(e)});entries=new Map;hidden=!0;concealment=0;disposed=!1;reads=0;z=1;abort=new AbortController;mutation=new MutationObserver(e=>this.mutated(e));resize=new ResizeObserver(()=>this.schedule());layout=new PerformanceObserver(()=>this.schedule());watching=!1;frame;retry;repair;jumpTimer;destination;acknowledged;schedule(){this.frame||this.disposed||this.hidden||!this.surface.host.isConnected||!this.surface.root.childElementCount||(this.frame=requestAnimationFrame(()=>{this.frame=void 0,this.position()}))}watch(e){if(this.watching!==e){if(this.watching=e,!e){this.mutation.disconnect(),this.resize.disconnect(),this.layout.disconnect(),clearTimeout(this.retry),clearTimeout(this.repair),this.retry=this.repair=void 0,D();return}this.mutation.observe(document.documentElement,{characterData:!0,childList:!0,subtree:!0,attributes:!0,attributeFilter:["class","style","hidden","aria-hidden","open","contenteditable","role","inert",...Z]}),PerformanceObserver.supportedEntryTypes.includes("layout-shift")&&this.layout.observe({type:"layout-shift"})}}mutated(e){if(!this.watching)return;!this.surface.host.isConnected&&this.surface.root.childElementCount&&this.surface.mount(),D(e);let t=!1;for(let r of this.entries.values()){if(r.pin.anchor.kind==="free")continue;let a=r.target;(!a||!a.element.isConnected||a.range?.collapsed||e.some(s=>a.element.contains(s.target)||a.range?.commonAncestorContainer.contains(s.target)||s.type==="attributes"&&s.target.contains(a.element)))&&((!a?.element.isConnected||a.range?.collapsed)&&(r.target=void 0),r.dirty=!0,t=!0)}t&&!this.repair&&(this.repair=window.setTimeout(()=>{this.repair=void 0,this.resolve()},85)),this.schedule()}resolve(){if(this.hidden||this.disposed)return;let e=[...this.entries.values()];this.watch(e.length>0),this.resize.disconnect(),e.length&&this.resize.observe(document.documentElement);for(let t of e)(t.target===void 0||t.dirty)&&(t.dirty=!1,t.target=et(t.pin.anchor),t.clips=t.target?At(t.target.element):[]),t.target&&this.resize.observe(t.target.element),this.updateCard(t);this.paint(),this.position(),this.destination&&this.entries.get(this.destination)?.target&&this.jump(this.destination),!this.retry&&e.some(t=>!t.target)&&this.retryUnresolved(0)}retryUnresolved(e){let t=[180,420,900,1700,3e3,6e3];e>=t.length||(this.retry=window.setTimeout(()=>{for(let r of this.entries.values())r.target||(r.target=void 0);this.resolve(),this.retry=void 0,[...this.entries.values()].some(r=>!r.target)&&this.retryUnresolved(e+1)},t[e]))}paint(){this.ink.paint([...this.entries.values()].flatMap(e=>e.target?.range?[{range:e.target.range,pin:e.pin}]:[]))}position(){if(!(this.hidden||this.disposed)){for(let{card:e,target:t,clips:r}of this.entries.values()){if(!e)continue;if(!t?.element.isConnected){e.locate(0,0,!1);continue}let a=t.rect(),s=a.left,f=a.top,l=s>=-1&&f>=-1&&s<=innerWidth&&f<=innerHeight&&(r??[]).every(d=>{let u=d.getBoundingClientRect();return s>=u.left-1&&s<=u.right+1&&f>=u.top-1&&f<=u.bottom+1}),i=_(t.range?.getBoundingClientRect()??t.element.getBoundingClientRect(),!!t.range),n=r?.find(d=>d.scrollHeight>d.clientHeight&&d.clientHeight>0)?.getBoundingClientRect();e.locate(s,f,l,i,n)}this.ink.position(),this.tools.position()}}updateCard(e){let{pin:t}=e;if(!t.card||this.hidden||!e.target){if(!e.target&&(e.failed||e.pending))return;e.card?.dispose(),e.card=void 0;return}e.card??=new ue(this.surface,t,{change:r=>this.change(t.id,r),remove:()=>{this.remove(t.id)},retry:()=>{this.retryWrite(e)},raise:()=>++this.z}),e.card.update(t,e.pending||e.retrying?"pending":e.failed?"failed":"saved")}async refresh(e){let t=++this.reads,r=this.concealment;try{let a=await L.state(this.key);if(this.disposed||r!==this.concealment||t!==this.reads&&!e)return;let s=a.hidden!==this.hidden;this.hidden=a.hidden;let f=new Set(a.pins.map(i=>i.id)),l=s;for(let[i,n]of this.entries)!f.has(i)&&!n.pending&&!n.failed&&(n.card?.dispose(),this.entries.delete(i),l=!0);for(let i of a.pins){let n=this.entries.get(i.id);n?!n.pending&&!n.failed&&i.revision>n.pin.revision&&(JSON.stringify(i.anchor)!==JSON.stringify(n.pin.anchor)&&(n.target=void 0),n.pin=i,l=!0):(this.entries.set(i.id,{pin:i,pending:0}),l=!0)}if(this.hidden){s&&this.hide();return}l&&(D(),this.resolve()),e&&"mode"in e?this.tools.mode(e.mode):e?this.jump(e.id,e.rebind):a.target&&this.acknowledged!==a.target.id&&(this.acknowledged=a.target.id,this.jump(a.target.id,a.target.rebind),L.ack(this.key,a.target.id).catch(()=>{this.acknowledged=void 0}))}catch(a){!this.disposed&&e&&r===this.concealment&&this.surface.toast(O(a))}}jump(e,t=!1){clearTimeout(this.jumpTimer),this.destination=void 0;let r=this.entries.get(e);if(!r)return this.surface.toast("Bu kay\u0131t art\u0131k bulunam\u0131yor.");if(t)return this.tools.mode(r.pin.anchor.kind==="text"?"highlight":"place",r.pin);if(!r.target){this.destination=e,this.surface.toast("Notun konumu aran\u0131yor\u2026","Yeniden ba\u011Fla",()=>this.jump(e,!0),8e3),this.jumpTimer=window.setTimeout(()=>{this.destination=void 0,this.surface.toast("Konum bulunamad\u0131. Notunuz kay\u0131tl\u0131.","Yeniden ba\u011Fla",()=>this.jump(e,!0),0)},8e3);return}this.surface.dismiss(),Pt(r.target,r.clips??[],r.pin.anchor.kind==="free"),r.pin.minimized&&this.change(e,{minimized:!1}),this.position(),r.card?(r.card.flash(),r.card.focus()):this.ink.flash(r.target.rect())}async add(e){try{let t=await L.add(this.key,e);if(this.disposed||(this.entries.set(t.id,{pin:t,pending:0}),this.hidden))return;D(),this.resolve();let r=this.entries.get(t.id);r.target?r.card?.focus():this.surface.toast("Konum bulunamad\u0131. Kay\u0131t sakland\u0131.","Yeniden ba\u011Fla",()=>this.jump(t.id,!0))}catch(t){!this.disposed&&!this.hidden&&this.surface.toast(O(t),"Tekrar dene",()=>{this.add(e)},0)}}change(e,t,r=!1){let a=this.entries.get(e);if(!a||this.disposed||a.retrying)return;let s=a.pin;if(a.pin={...s,...t},a.failed){for(let f of Object.keys(t))a.failed.fields.add(f);this.updateCard(a);return}a.pending++,L.patch(s,t).then(f=>{f.revision>a.pin.revision&&(a.pending===1&&!a.failed?a.pin=f:a.pin.revision=f.revision)},f=>{let l=!a.failed;a.failed??={base:s,fields:new Set};for(let i of Object.keys(t))a.failed.fields.add(i);l&&!this.disposed&&!this.hidden&&this.surface.toast(O(f),"Tekrar dene",()=>{this.retryWrite(a)},0)}).finally(()=>{a.pending--,!this.disposed&&!this.hidden&&this.updateCard(a)}),!this.hidden&&(t.anchor?(a.target=void 0,D(),this.resolve()):(this.updateCard(a),(t.color||t.card)&&this.paint(),(t.card||t.minimized!==void 0)&&this.position()),r&&a.card?.focus())}async retryWrite(e){if(!(!e.failed||e.pending||this.disposed||e.retrying)){e.retrying=!0,e.card?.lock(!0),this.updateCard(e);try{let t=(await L.state(this.key)).pins.find(s=>s.id===e.pin.id);if(this.disposed||!e.failed)return;let{base:r}=e.failed,a=Object.fromEntries([...e.failed.fields].map(s=>[s,e.pin[s]]));if(this.surface.dismiss(),!t||a.text!==void 0&&t.text!==r.text&&t.text!==a.text){let{anchor:s,color:f,card:l,text:i,dx:n,dy:d,height:u,width:p,favorite:m,tags:c}=e.pin,C=e.target?.rect(),b=C?$(C.left,C.top,this.surface.root,void 0,{width:p,height:u}):{dx:n,dy:d},y={anchor:s,color:f,card:l,text:i,...b,width:p,height:u,favorite:m,tags:c},k=await L.add(this.key,y);if(this.disposed)return;e.failed=void 0,e.card?.dispose(),this.entries.delete(e.pin.id),await this.refresh(),!this.disposed&&!this.hidden&&(this.entries.get(k.id)?.card?.focus(),this.surface.toast("Taslak ayr\u0131 bir kopya olarak kaydedildi."))}else e.failed=void 0,e.pin=t,e.retrying=!1,this.change(t.id,a)}catch(t){!this.disposed&&!this.hidden&&this.surface.toast(O(t),"Tekrar dene",()=>{this.retryWrite(e)},0)}finally{e.retrying=!1,e.card?.lock(!1),!this.disposed&&this.entries.get(e.pin.id)===e&&this.updateCard(e)}}}async remove(e){let t=this.entries.get(e);if(!(!t||this.disposed)){if(t.failed)return this.surface.toast("\xD6nce tasla\u011F\u0131 kaydedin.","Tekrar dene",()=>{this.retryWrite(t)});try{let r=await L.patch(t.pin,{deletedAt:Date.now()});if(this.disposed||(t.card?.dispose(),this.entries.delete(e),this.resolve(),this.hidden))return;this.surface.toast("\xC7\xF6p kutusuna ta\u015F\u0131nd\u0131.","Geri al",()=>{L.patch(r,{deletedAt:null}).then(()=>this.refresh(),a=>{!this.disposed&&!this.hidden&&this.surface.toast(O(a))})})}catch(r){!this.disposed&&!this.hidden&&this.surface.toast(O(r))}}}conceal(){this.concealment++,this.hidden=!0,this.hide()}hide(){clearTimeout(this.jumpTimer),this.frame&&cancelAnimationFrame(this.frame),this.frame=void 0,this.destination=void 0,this.watch(!1),this.tools.reset(),this.ink.clear();for(let e of this.entries.values())e.card?.dispose(),e.target=e.card=void 0;this.surface.dispose()}dispose(){this.disposed=!0,this.abort.abort(),this.tools.dispose(),this.hide(),this.entries.clear()}};function Lt(){let o=globalThis;if(o.pagePinsActive||window.top!==window)return;o.pagePinsActive=!0;let e=new AbortController,t={signal:e.signal},r,a,s="",f;function l(){r?.dispose(),r=a=void 0,s=""}function i(){if(s===location.href)return;let u=Oe(location.href)?.key;s=location.href,u!==a&&(r?.dispose(),a=u,r=u?new xe(u):void 0,r?.refresh())}function n(u,p){if(p.id===chrome.runtime.id){if(u.type==="stop"){if(u.origins&&!u.origins.includes(He(location.href)))return;chrome.runtime.onMessage.removeListener(n),e.abort(),clearInterval(f),l(),o.pagePinsActive=!1;return}i(),u.type==="presentation"&&(u.enabled?r?.conceal():r?.refresh()),u.type==="refresh"&&r?.refresh(),(u.type==="mode"||u.type==="jump")&&r?.refresh(u)}}chrome.runtime.onMessage.addListener(n),window.addEventListener("pagehide",l,t);for(let u of["pageshow","hashchange","popstate"])window.addEventListener(u,i,t);let d=window.navigation;d?d.addEventListener("currententrychange",i,t):f=window.setInterval(i,650),i()}Lt();})();
