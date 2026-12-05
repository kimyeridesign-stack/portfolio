/* 대문자만으로 쓴 영문을 첫 글자만 대문자로(예리 12/03 "대문자로 전체 한 건 없도록, Rebranding 이런 식으로 일괄 변경").
   원본 글(data.js·피그마 원문)은 그대로 두고 화면에 그릴 때만 바꾼다. 약어(KT, AI, SNS…)는 그대로 둔다 */
(function () {
  var KEEP = /^(KT|AI|SNS|USP|PC|ESG|VMD|UX|UI|CI|BI|BX|KV|OOH|FOOH|MD|TV|CJ|SKT|LG|PR|CEO|MZ|SK|GS|UV|NFT|QR|IP|VR|AR|BTL|ATL|PDP|CRM|SEO|LED|3D|2D|ABC|DM|CS|IT|OK|NY|US|UK|EU|RRI|SRHR|VIP|5G|USB|DIGICO)$/;
  var MAP = { ABBVIE: "AbbVie" };
  var RE = /\b[A-Z][A-Z0-9]*[A-Z][A-Z0-9]*\b/g;   // 대문자 2자 이상(숫자 섞여도)
  function fix(s) { return s.replace(RE, function (w) { if (KEEP.test(w)) return w; if (MAP[w]) return MAP[w]; return w.charAt(0) + w.slice(1).toLowerCase(); }); }
  function walk(root) {
    if (!root) return;
    var tw = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, { acceptNode: function (n) { var p = n.parentNode && n.parentNode.nodeName; return p === "SCRIPT" || p === "STYLE" || (n.parentNode.closest && n.parentNode.closest("[data-keepcase]")) ? 2 : 1; } });
    var n; while ((n = tw.nextNode())) { var v = n.nodeValue; if (/[A-Z]{2}/.test(v)) { var w = fix(v); if (w !== v) n.nodeValue = w; } }
  }
  function run() { walk(document.body); }
  run(); if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", run);
  // 나중에 그려지는 글(상세 본문, WORK 줄 등)도 같이
  var busy = false;
  new MutationObserver(function (ms) { if (busy) return; busy = true; ms.forEach(function (m) { m.addedNodes.forEach(function (a) { if (a.nodeType === 1) { if (!(a.closest && a.closest("[data-keepcase]"))) walk(a); } else if (a.nodeType === 3 && /[A-Z]{2}/.test(a.nodeValue)) { var w = fix(a.nodeValue); if (w !== a.nodeValue) a.nodeValue = w; } }); }); busy = false; }).observe(document.documentElement, { childList: true, subtree: true });
})();
