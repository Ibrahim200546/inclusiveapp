// Local Twemoji graphics, CC BY 4.0. See assets/emoji/NOTICE.txt.
(() => {
  'use strict';
  const icons = {"2600":"2:2600","2705":"0:2705","2728":"1:2728","2753":"0:2753","2757":"1:2757","2795":"2:2795","2796":"3:2796","2797":"0:2797","1f1ec-1f1e7":"0:1f1ec-1f1e7","1f1f0-1f1ff":"1:1f1f0-1f1ff","1f1f7-1f1fa":"2:1f1f7-1f1fa","1f308":"3:1f308","1f30a":"0:1f30a","1f30b":"1:1f30b","1f319":"2:1f319","1f31f":"3:1f31f","1f327-fe0f":"0:1f327","1f32a-fe0f":"1:1f32a","1f32c-fe0f":"2:1f32c","1f331":"3:1f331","1f332":"0:1f332","1f333":"1:1f333","1f338":"2:1f338","1f33a":"3:1f33a","1f33e":"0:1f33e","1f33f":"1:1f33f","1f342":"2:1f342","1f347":"3:1f347","1f348":"0:1f348","1f349":"1:1f349","1f34a":"2:1f34a","1f34c":"3:1f34c","1f34e":"0:1f34e","1f34f":"1:1f34f","1f351":"2:1f351","1f35e":"3:1f35e","1f375":"0:1f375","1f37d-fe0f":"1:1f37d","1f386":"2:1f386","1f388":"3:1f388","1f389":"0:1f389","1f392":"1:1f392","1f393":"2:1f393","1f399-fe0f":"3:1f399","1f3a4":"0:1f3a4","1f3a7":"1:1f3a7","1f3aa":"2:1f3aa","1f3ad":"3:1f3ad","1f3ae":"0:1f3ae","1f3af":"1:1f3af","1f3b2":"2:1f3b2","1f3b5":"3:1f3b5","1f3b6":"0:1f3b6","1f3b8":"1:1f3b8","1f3b9":"2:1f3b9","1f3ba":"3:1f3ba","1f3bb":"0:1f3bb","1f3bc":"1:1f3bc","1f3c3":"2:1f3c3","1f3c6":"3:1f3c6","1f3cb-fe0f":"0:1f3cb","1f3cd-fe0f":"1:1f3cd","1f3d4-fe0f":"2:1f3d4","1f3d7-fe0f":"3:1f3d7","1f3e0":"0:1f3e0","1f3e2":"1:1f3e2","1f3ea":"2:1f3ea","1f3eb":"3:1f3eb","1f3f0":"0:1f3f0","1f3f9":"1:1f3f9","1f401":"2:1f401","1f404":"3:1f404","1f405":"0:1f405","1f407":"1:1f407","1f408":"2:1f408","1f409":"3:1f409","1f40a":"0:1f40a","1f410":"1:1f410","1f411":"2:1f411","1f413":"3:1f413","1f414":"0:1f414","1f415":"1:1f415","1f418":"2:1f418","1f41e":"3:1f41e","1f41f":"0:1f41f","1f422":"1:1f422","1f423":"2:1f423","1f426":"3:1f426","1f42a":"0:1f42a","1f42e":"1:1f42e","1f430":"2:1f430","1f431":"3:1f431","1f434":"0:1f434","1f436":"1:1f436","1f438":"2:1f438","1f43a":"3:1f43a","1f43b":"0:1f43b","1f43e":"1:1f43e","1f43f-fe0f":"2:1f43f","1f441-fe0f":"3:1f441","1f442":"0:1f442","1f443":"1:1f443","1f444":"2:1f444","1f446":"3:1f446","1f44b":"0:1f44b","1f44f":"1:1f44f","1f463":"2:1f463","1f466":"3:1f466","1f467":"0:1f467","1f468":"1:1f468","1f468-200d-1f469-200d-1f467":"2:1f468-200d-1f469-200d-1f467","1f469":"3:1f469","1f474":"0:1f474","1f475":"1:1f475","1f476":"2:1f476","1f477":"3:1f477","1f478-1f3fb":"0:1f478-1f3fb","1f483":"1:1f483","1f49b":"2:1f49b","1f4a3":"3:1f4a3","1f4a5":"0:1f4a5","1f4a6":"1:1f4a6","1f4a7":"2:1f4a7","1f4a8":"3:1f4a8","1f4ac":"0:1f4ac","1f4d0":"1:1f4d0","1f4d6":"2:1f4d6","1f4da":"3:1f4da","1f4dd":"0:1f4dd","1f4de":"1:1f4de","1f4e2":"2:1f4e2","1f4e3":"3:1f4e3","1f4f1":"0:1f4f1","1f4f7":"1:1f4f7","1f501":"2:1f501","1f504":"3:1f504","1f507":"0:1f507","1f508":"1:1f508","1f509":"2:1f509","1f50a":"3:1f50a","1f50c":"0:1f50c","1f50d":"1:1f50d","1f511":"2:1f511","1f512":"3:1f512","1f514":"0:1f514","1f515":"1:1f515","1f517":"2:1f517","1f520":"3:1f520","1f522":"0:1f522","1f524":"1:1f524","1f525":"2:1f525","1f52b":"3:1f52b","1f552":"0:1f552","1f579-fe0f":"1:1f579","1f590-fe0f":"2:1f590","1f5a5-fe0f":"3:1f5a5","1f5bc-fe0f":"0:1f5bc","1f5d3-fe0f":"1:1f5d3","1f5e3-fe0f":"2:1f5e3","1f602":"3:1f602","1f60a":"0:1f60a","1f614":"1:1f614","1f622":"2:1f622","1f62d":"3:1f62d","1f62e-200d-1f4a8":"0:1f62e-200d-1f4a8","1f634":"1:1f634","1f637":"2:1f637","1f680":"3:1f680","1f681":"0:1f681","1f682":"1:1f682","1f683":"2:1f683","1f687":"3:1f687","1f68c":"0:1f68c","1f692":"1:1f692","1f697":"2:1f697","1f69b":"3:1f69b","1f69c":"0:1f69c","1f6a2":"1:1f6a2","1f6aa":"2:1f6aa","1f6b2":"3:1f6b2","1f6b6":"0:1f6b6","1f6e0-fe0f":"1:1f6e0","1f915":"2:1f915","1f916":"3:1f916","1f925":"0:1f925","1f927":"1:1f927","1f92b":"2:1f92b","1f931":"3:1f931","1f941":"0:1f941","1f944":"1:1f944","1f952":"2:1f952","1f955":"3:1f955","1f95b":"0:1f95b","1f963":"1:1f963","1f964":"2:1f964","1f971":"3:1f971","1f973":"0:1f973","1f981":"1:1f981","1f985":"2:1f985","1f986":"3:1f986","1f989":"0:1f989","1f98a":"1:1f98a","1f993":"2:1f993","1f994":"3:1f994","1f99c":"0:1f99c","1f99d":"1:1f99d","1f9a2":"2:1f9a2","1f9c0":"3:1f9c0","1f9d0":"0:1f9d0","1f9d1":"1:1f9d1","1f9d1-200d-1f3eb":"2:1f9d1-200d-1f3eb","1f9d1-200d-1f9d2":"3:1f9d1-200d-1f9d2","1f9d2":"0:1f9d2","1f9d2-1f3fb":"1:1f9d2-1f3fb","1f9e4":"2:1f9e4","1f9e9":"3:1f9e9","1f9ed":"0:1f9ed","1f9ee":"1:1f9ee","1f9f3":"2:1f9f3","1f9f5":"3:1f9f5","1f9f8":"0:1f9f8","1f9f9":"1:1f9f9","1f9fa":"2:1f9fa","1fa87":"3:1fa87","1fa88":"0:1fa88","1fa91":"1:1fa91","1fa95":"2:1fa95","1fa9a":"3:1fa9a","1faa1":"0:1faa1","1faa5":"1:1faa5","1fab2":"2:1fab2","1fab5":"3:1fab5","1fabf":"0:1fabf","1fac1":"1:1fac1","1fad0":"2:1fad0","2194-fe0f":"3:2194","23f0":"0:23f0","23f1-fe0f":"1:23f1","23f3":"2:23f3","23f8":"3:23f8","23f8-fe0f":"3:23f8","23f9":"0:23f9","23f9-fe0f":"0:23f9","25b6":"1:25b6","25b6-fe0f":"1:25b6","2600-fe0f":"2:2600","2601-fe0f":"3:2601","2694-fe0f":"0:2694","2696-fe0f":"1:2696","2699-fe0f":"2:2699","26a1":"3:26a1","26bd":"0:26bd","26f0-fe0f":"1:26f0","26f2":"2:26f2","2702-fe0f":"3:2702","2708-fe0f":"1:2708","270d":"2:270d","270f-fe0f":"3:270f","2716-fe0f":"0:2716","2744-fe0f":"2:2744","274c":"3:274c","27a1":"1:27a1","27a1-fe0f":"1:27a1","27bf":"2:27bf","2b05":"3:2b05","2b05-fe0f":"3:2b05","2b06-fe0f":"0:2b06","2b07-fe0f":"1:2b07","2b50":"2:2b50"};
  const svgNS = 'http://www.w3.org/2000/svg';
  const assets = new URL('assets/emoji/', document.currentScript.src);
  const pictographic = /[\p{Extended_Pictographic}\p{Regional_Indicator}\u20e3]/u;
  const grapheme = typeof Intl.Segmenter === 'function' ? new Intl.Segmenter(undefined, { granularity: 'grapheme' }) : null;
  const fallback = /(?:\p{Regional_Indicator}{2}|[0-9#*]\uFE0F?\u20E3|\p{Extended_Pictographic}(?:[\uFE0E\uFE0F]|\p{Emoji_Modifier})*(?:\u200D\p{Extended_Pictographic}(?:[\uFE0E\uFE0F]|\p{Emoji_Modifier})*)*)/gu;
  const ignore = '.corex-emoji,script,style,noscript,template,svg,textarea,option,[contenteditable]:not([contenteditable=false])';

  function iconFor(segment) {
    const key = value => Array.from(value, x => x.codePointAt(0).toString(16)).join('-');
    const icon = icons[key(segment)] || icons[key(segment.replace(/\uFE0F/g, ''))];
    if (!icon) return null;
    const [group, id] = icon.split(':');
    const wrapper = document.createElement('corex-emoji');
    wrapper.className = 'corex-emoji';
    const label = document.createElement('corex-emoji-label');
    label.className = 'corex-emoji-text';
    label.textContent = segment;
    const svg = document.createElementNS(svgNS, 'svg');
    svg.setAttribute('aria-hidden', 'true');
    svg.setAttribute('focusable', 'false');
    const use = document.createElementNS(svgNS, 'use');
    use.setAttribute('href', new URL(`icons-${group}.svg#u${id}`, assets).href);
    svg.append(use);
    wrapper.append(label, svg);
    return wrapper;
  }

  function render(text) {
    const parent = text.parentElement;
    if (!parent || !pictographic.test(text.data) || parent.closest(ignore)) return;
    const visitor = grapheme
      ? grapheme.segment(text.data)
      : Array.from(text.data.matchAll(fallback), match => ({ segment: match[0], index: match.index }));
    let offset = 0;
    let fragment;
    for (const { segment, index } of visitor) {
      if (!pictographic.test(segment)) continue;
      const icon = iconFor(segment);
      if (!icon) continue;
      fragment ||= document.createDocumentFragment();
      if (offset < index) fragment.append(text.data.slice(offset, index));
      fragment.append(icon);
      offset = index + segment.length;
    }
    if (!fragment) return;
    if (offset < text.length) fragment.append(text.data.slice(offset));
    text.replaceWith(fragment);
  }

  function scan(root) {
    if (root.nodeType === Node.TEXT_NODE) { render(root); return; }
    if (root.nodeType !== Node.ELEMENT_NODE || root.closest(ignore)) return;
    const walk = document.createTreeWalker(root, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT, {
      acceptNode(node) {
        if (node.nodeType === Node.TEXT_NODE) return NodeFilter.FILTER_ACCEPT;
        return node.matches(ignore) ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_SKIP;
      }
    });
    const candidates = [];
    while (walk.nextNode()) if (pictographic.test(walk.currentNode.data)) candidates.push(walk.currentNode);
    candidates.forEach(render);
  }

  scan(document.body);
  new MutationObserver(records => {
    const pending = new Set();
    for (const entry of records) {
      if (entry.type === 'characterData') pending.add(entry.target);
      else entry.addedNodes.forEach(node => pending.add(node));
    }
    pending.forEach(node => { if (node.isConnected) scan(node); });
  }).observe(document.body, { subtree: true, childList: true, characterData: true });
})();
