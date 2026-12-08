const { JSDOM } = require('jsdom');
const fs = require('fs');
const css = fs.readFileSync('./css/diandian.css', 'utf8');
const html = `<!DOCTYPE html><html><head><style>` + css + `
html,body{margin:0;padding:0;background:#1a1a1a;color:#fff}
.zhang-main-content{display:flex;flex-direction:column;height:100vh;margin-left:240px}
.zhang-page-view{flex:1;display:flex;flex-direction:column}
.zhang-page-view.active{display:flex}
</style></head><body>
<main class="zhang-main-content">
<div class="zhang-page-view zhang-page-diandian active">
  <div class="zhang-dian-title-container"><h1>你好</h1></div>
  <div class="zhang-dian-chat-area" id="area">
    <div class="zhang-dian-msg user"><div class="zhang-dian-bubble">你好</div></div>
    <div class="zhang-dian-msg ai"><div class="zhang-dian-bubble">AI回复第一条</div><div class="zhang-dian-actions">act</div></div>
    <div class="zhang-dian-msg user"><div class="zhang-dian-bubble">你知道世界上第一个登月的是谁吗</div></div>
    <div class="zhang-dian-msg ai thinking"><div class="zhang-dian-bubble">...</div></div>
  </div>
  <div class="zhang-dian-input-wrapper"><input value="发消息..."></div>
</div>
</main>
</body></html>`;
const dom = new JSDOM(html, { runScripts: 'dangerously', pretendToBeVisual: true });
const document = dom.window.document;
function gs(el) { return dom.window.getComputedStyle(el); }
const area = document.getElementById('area');
console.log('=== chat-area ===');
const as = gs(area);
console.log('display=' + as.display + ' flexDir=' + as.flexDirection + ' alignItems=' + as.alignItems);
console.log('');
console.log('=== 子元素 ===');
for (let i = 0; i < area.children.length; i++) {
    const c = area.children[i];
    const bubble = c.querySelector('.zhang-dian-bubble');
    const cs = gs(c);
    console.log('[' + i + '] ' + c.className);
    console.log('     display=' + cs.display + ' flexDir=' + cs.flexDirection + ' align=' + cs.alignItems + ' alignSelf=' + cs.alignSelf + ' width=' + cs.width + ' maxWidth=' + cs.maxWidth);
    if (bubble) {
        const bs = gs(bubble);
        console.log('     bubble maxWidth=' + bs.maxWidth + ' width=' + bs.width);
    }
}
