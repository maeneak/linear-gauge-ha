function t(t,e,i,n){var o,s=arguments.length,r=s<3?e:null===n?n=Object.getOwnPropertyDescriptor(e,i):n;if("object"==typeof Reflect&&"function"==typeof Reflect.decorate)r=Reflect.decorate(t,e,i,n);else for(var a=t.length-1;a>=0;a--)(o=t[a])&&(r=(s<3?o(r):s>3?o(e,i,r):o(e,i))||r);return s>3&&r&&Object.defineProperty(e,i,r),r}"function"==typeof SuppressedError&&SuppressedError;const e=globalThis,i=e.ShadowRoot&&(void 0===e.ShadyCSS||e.ShadyCSS.nativeShadow)&&"adoptedStyleSheets"in Document.prototype&&"replace"in CSSStyleSheet.prototype,n=Symbol(),o=new WeakMap;let s=class{constructor(t,e,i){if(this._$cssResult$=!0,i!==n)throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");this.cssText=t,this.t=e}get styleSheet(){let t=this.o;const e=this.t;if(i&&void 0===t){const i=void 0!==e&&1===e.length;i&&(t=o.get(e)),void 0===t&&((this.o=t=new CSSStyleSheet).replaceSync(this.cssText),i&&o.set(e,t))}return t}toString(){return this.cssText}};const r=(t,...e)=>{const i=1===t.length?t[0]:e.reduce((e,i,n)=>e+(t=>{if(!0===t._$cssResult$)return t.cssText;if("number"==typeof t)return t;throw Error("Value passed to 'css' function must be a 'css' function result: "+t+". Use 'unsafeCSS' to pass non-literal values, but take care to ensure page security.")})(i)+t[n+1],t[0]);return new s(i,t,n)},a=i?t=>t:t=>t instanceof CSSStyleSheet?(t=>{let e="";for(const i of t.cssRules)e+=i.cssText;return(t=>new s("string"==typeof t?t:t+"",void 0,n))(e)})(t):t,{is:l,defineProperty:c,getOwnPropertyDescriptor:h,getOwnPropertyNames:d,getOwnPropertySymbols:u,getPrototypeOf:p}=Object,m=globalThis,g=m.trustedTypes,f=g?g.emptyScript:"",v=m.reactiveElementPolyfillSupport,_=(t,e)=>t,y={toAttribute(t,e){switch(e){case Boolean:t=t?f:null;break;case Object:case Array:t=null==t?t:JSON.stringify(t)}return t},fromAttribute(t,e){let i=t;switch(e){case Boolean:i=null!==t;break;case Number:i=null===t?null:Number(t);break;case Object:case Array:try{i=JSON.parse(t)}catch(t){i=null}}return i}},b=(t,e)=>!l(t,e),$={attribute:!0,type:String,converter:y,reflect:!1,useDefault:!1,hasChanged:b};Symbol.metadata??=Symbol("metadata"),m.litPropertyMetadata??=new WeakMap;let x=class extends HTMLElement{static addInitializer(t){this._$Ei(),(this.l??=[]).push(t)}static get observedAttributes(){return this.finalize(),this._$Eh&&[...this._$Eh.keys()]}static createProperty(t,e=$){if(e.state&&(e.attribute=!1),this._$Ei(),this.prototype.hasOwnProperty(t)&&((e=Object.create(e)).wrapped=!0),this.elementProperties.set(t,e),!e.noAccessor){const i=Symbol(),n=this.getPropertyDescriptor(t,i,e);void 0!==n&&c(this.prototype,t,n)}}static getPropertyDescriptor(t,e,i){const{get:n,set:o}=h(this.prototype,t)??{get(){return this[e]},set(t){this[e]=t}};return{get:n,set(e){const s=n?.call(this);o?.call(this,e),this.requestUpdate(t,s,i)},configurable:!0,enumerable:!0}}static getPropertyOptions(t){return this.elementProperties.get(t)??$}static _$Ei(){if(this.hasOwnProperty(_("elementProperties")))return;const t=p(this);t.finalize(),void 0!==t.l&&(this.l=[...t.l]),this.elementProperties=new Map(t.elementProperties)}static finalize(){if(this.hasOwnProperty(_("finalized")))return;if(this.finalized=!0,this._$Ei(),this.hasOwnProperty(_("properties"))){const t=this.properties,e=[...d(t),...u(t)];for(const i of e)this.createProperty(i,t[i])}const t=this[Symbol.metadata];if(null!==t){const e=litPropertyMetadata.get(t);if(void 0!==e)for(const[t,i]of e)this.elementProperties.set(t,i)}this._$Eh=new Map;for(const[t,e]of this.elementProperties){const i=this._$Eu(t,e);void 0!==i&&this._$Eh.set(i,t)}this.elementStyles=this.finalizeStyles(this.styles)}static finalizeStyles(t){const e=[];if(Array.isArray(t)){const i=new Set(t.flat(1/0).reverse());for(const t of i)e.unshift(a(t))}else void 0!==t&&e.push(a(t));return e}static _$Eu(t,e){const i=e.attribute;return!1===i?void 0:"string"==typeof i?i:"string"==typeof t?t.toLowerCase():void 0}constructor(){super(),this._$Ep=void 0,this.isUpdatePending=!1,this.hasUpdated=!1,this._$Em=null,this._$Ev()}_$Ev(){this._$ES=new Promise(t=>this.enableUpdating=t),this._$AL=new Map,this._$E_(),this.requestUpdate(),this.constructor.l?.forEach(t=>t(this))}addController(t){(this._$EO??=new Set).add(t),void 0!==this.renderRoot&&this.isConnected&&t.hostConnected?.()}removeController(t){this._$EO?.delete(t)}_$E_(){const t=new Map,e=this.constructor.elementProperties;for(const i of e.keys())this.hasOwnProperty(i)&&(t.set(i,this[i]),delete this[i]);t.size>0&&(this._$Ep=t)}createRenderRoot(){const t=this.shadowRoot??this.attachShadow(this.constructor.shadowRootOptions);return((t,n)=>{if(i)t.adoptedStyleSheets=n.map(t=>t instanceof CSSStyleSheet?t:t.styleSheet);else for(const i of n){const n=document.createElement("style"),o=e.litNonce;void 0!==o&&n.setAttribute("nonce",o),n.textContent=i.cssText,t.appendChild(n)}})(t,this.constructor.elementStyles),t}connectedCallback(){this.renderRoot??=this.createRenderRoot(),this.enableUpdating(!0),this._$EO?.forEach(t=>t.hostConnected?.())}enableUpdating(t){}disconnectedCallback(){this._$EO?.forEach(t=>t.hostDisconnected?.())}attributeChangedCallback(t,e,i){this._$AK(t,i)}_$ET(t,e){const i=this.constructor.elementProperties.get(t),n=this.constructor._$Eu(t,i);if(void 0!==n&&!0===i.reflect){const o=(void 0!==i.converter?.toAttribute?i.converter:y).toAttribute(e,i.type);this._$Em=t,null==o?this.removeAttribute(n):this.setAttribute(n,o),this._$Em=null}}_$AK(t,e){const i=this.constructor,n=i._$Eh.get(t);if(void 0!==n&&this._$Em!==n){const t=i.getPropertyOptions(n),o="function"==typeof t.converter?{fromAttribute:t.converter}:void 0!==t.converter?.fromAttribute?t.converter:y;this._$Em=n;const s=o.fromAttribute(e,t.type);this[n]=s??this._$Ej?.get(n)??s,this._$Em=null}}requestUpdate(t,e,i,n=!1,o){if(void 0!==t){const s=this.constructor;if(!1===n&&(o=this[t]),i??=s.getPropertyOptions(t),!((i.hasChanged??b)(o,e)||i.useDefault&&i.reflect&&o===this._$Ej?.get(t)&&!this.hasAttribute(s._$Eu(t,i))))return;this.C(t,e,i)}!1===this.isUpdatePending&&(this._$ES=this._$EP())}C(t,e,{useDefault:i,reflect:n,wrapped:o},s){i&&!(this._$Ej??=new Map).has(t)&&(this._$Ej.set(t,s??e??this[t]),!0!==o||void 0!==s)||(this._$AL.has(t)||(this.hasUpdated||i||(e=void 0),this._$AL.set(t,e)),!0===n&&this._$Em!==t&&(this._$Eq??=new Set).add(t))}async _$EP(){this.isUpdatePending=!0;try{await this._$ES}catch(t){Promise.reject(t)}const t=this.scheduleUpdate();return null!=t&&await t,!this.isUpdatePending}scheduleUpdate(){return this.performUpdate()}performUpdate(){if(!this.isUpdatePending)return;if(!this.hasUpdated){if(this.renderRoot??=this.createRenderRoot(),this._$Ep){for(const[t,e]of this._$Ep)this[t]=e;this._$Ep=void 0}const t=this.constructor.elementProperties;if(t.size>0)for(const[e,i]of t){const{wrapped:t}=i,n=this[e];!0!==t||this._$AL.has(e)||void 0===n||this.C(e,void 0,i,n)}}let t=!1;const e=this._$AL;try{t=this.shouldUpdate(e),t?(this.willUpdate(e),this._$EO?.forEach(t=>t.hostUpdate?.()),this.update(e)):this._$EM()}catch(e){throw t=!1,this._$EM(),e}t&&this._$AE(e)}willUpdate(t){}_$AE(t){this._$EO?.forEach(t=>t.hostUpdated?.()),this.hasUpdated||(this.hasUpdated=!0,this.firstUpdated(t)),this.updated(t)}_$EM(){this._$AL=new Map,this.isUpdatePending=!1}get updateComplete(){return this.getUpdateComplete()}getUpdateComplete(){return this._$ES}shouldUpdate(t){return!0}update(t){this._$Eq&&=this._$Eq.forEach(t=>this._$ET(t,this[t])),this._$EM()}updated(t){}firstUpdated(t){}};x.elementStyles=[],x.shadowRootOptions={mode:"open"},x[_("elementProperties")]=new Map,x[_("finalized")]=new Map,v?.({ReactiveElement:x}),(m.reactiveElementVersions??=[]).push("2.1.2");const w=globalThis,C=t=>t,S=w.trustedTypes,A=S?S.createPolicy("lit-html",{createHTML:t=>t}):void 0,k="$lit$",M=`lit$${Math.random().toFixed(9).slice(2)}$`,H="?"+M,E=`<${H}>`,z=document,V=()=>z.createComment(""),P=t=>null===t||"object"!=typeof t&&"function"!=typeof t,O=Array.isArray,F="[ \t\n\f\r]",N=/<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g,j=/-->/g,L=/>/g,T=RegExp(`>|${F}(?:([^\\s"'>=/]+)(${F}*=${F}*(?:[^ \t\n\f\r"'\`<>=]|("|')|))|$)`,"g"),R=/'/g,U=/"/g,D=/^(?:script|style|textarea|title)$/i,B=t=>(e,...i)=>({_$litType$:t,strings:e,values:i}),I=B(1),W=B(2),G=Symbol.for("lit-noChange"),Z=Symbol.for("lit-nothing"),q=new WeakMap,J=z.createTreeWalker(z,129);function X(t,e){if(!O(t)||!t.hasOwnProperty("raw"))throw Error("invalid template strings array");return void 0!==A?A.createHTML(e):e}const Y=(t,e)=>{const i=t.length-1,n=[];let o,s=2===e?"<svg>":3===e?"<math>":"",r=N;for(let e=0;e<i;e++){const i=t[e];let a,l,c=-1,h=0;for(;h<i.length&&(r.lastIndex=h,l=r.exec(i),null!==l);)h=r.lastIndex,r===N?"!--"===l[1]?r=j:void 0!==l[1]?r=L:void 0!==l[2]?(D.test(l[2])&&(o=RegExp("</"+l[2],"g")),r=T):void 0!==l[3]&&(r=T):r===T?">"===l[0]?(r=o??N,c=-1):void 0===l[1]?c=-2:(c=r.lastIndex-l[2].length,a=l[1],r=void 0===l[3]?T:'"'===l[3]?U:R):r===U||r===R?r=T:r===j||r===L?r=N:(r=T,o=void 0);const d=r===T&&t[e+1].startsWith("/>")?" ":"";s+=r===N?i+E:c>=0?(n.push(a),i.slice(0,c)+k+i.slice(c)+M+d):i+M+(-2===c?e:d)}return[X(t,s+(t[i]||"<?>")+(2===e?"</svg>":3===e?"</math>":"")),n]};class K{constructor({strings:t,_$litType$:e},i){let n;this.parts=[];let o=0,s=0;const r=t.length-1,a=this.parts,[l,c]=Y(t,e);if(this.el=K.createElement(l,i),J.currentNode=this.el.content,2===e||3===e){const t=this.el.content.firstChild;t.replaceWith(...t.childNodes)}for(;null!==(n=J.nextNode())&&a.length<r;){if(1===n.nodeType){if(n.hasAttributes())for(const t of n.getAttributeNames())if(t.endsWith(k)){const e=c[s++],i=n.getAttribute(t).split(M),r=/([.?@])?(.*)/.exec(e);a.push({type:1,index:o,name:r[2],strings:i,ctor:"."===r[1]?nt:"?"===r[1]?ot:"@"===r[1]?st:it}),n.removeAttribute(t)}else t.startsWith(M)&&(a.push({type:6,index:o}),n.removeAttribute(t));if(D.test(n.tagName)){const t=n.textContent.split(M),e=t.length-1;if(e>0){n.textContent=S?S.emptyScript:"";for(let i=0;i<e;i++)n.append(t[i],V()),J.nextNode(),a.push({type:2,index:++o});n.append(t[e],V())}}}else if(8===n.nodeType)if(n.data===H)a.push({type:2,index:o});else{let t=-1;for(;-1!==(t=n.data.indexOf(M,t+1));)a.push({type:7,index:o}),t+=M.length-1}o++}}static createElement(t,e){const i=z.createElement("template");return i.innerHTML=t,i}}function Q(t,e,i=t,n){if(e===G)return e;let o=void 0!==n?i._$Co?.[n]:i._$Cl;const s=P(e)?void 0:e._$litDirective$;return o?.constructor!==s&&(o?._$AO?.(!1),void 0===s?o=void 0:(o=new s(t),o._$AT(t,i,n)),void 0!==n?(i._$Co??=[])[n]=o:i._$Cl=o),void 0!==o&&(e=Q(t,o._$AS(t,e.values),o,n)),e}class tt{constructor(t,e){this._$AV=[],this._$AN=void 0,this._$AD=t,this._$AM=e}get parentNode(){return this._$AM.parentNode}get _$AU(){return this._$AM._$AU}u(t){const{el:{content:e},parts:i}=this._$AD,n=(t?.creationScope??z).importNode(e,!0);J.currentNode=n;let o=J.nextNode(),s=0,r=0,a=i[0];for(;void 0!==a;){if(s===a.index){let e;2===a.type?e=new et(o,o.nextSibling,this,t):1===a.type?e=new a.ctor(o,a.name,a.strings,this,t):6===a.type&&(e=new rt(o,this,t)),this._$AV.push(e),a=i[++r]}s!==a?.index&&(o=J.nextNode(),s++)}return J.currentNode=z,n}p(t){let e=0;for(const i of this._$AV)void 0!==i&&(void 0!==i.strings?(i._$AI(t,i,e),e+=i.strings.length-2):i._$AI(t[e])),e++}}class et{get _$AU(){return this._$AM?._$AU??this._$Cv}constructor(t,e,i,n){this.type=2,this._$AH=Z,this._$AN=void 0,this._$AA=t,this._$AB=e,this._$AM=i,this.options=n,this._$Cv=n?.isConnected??!0}get parentNode(){let t=this._$AA.parentNode;const e=this._$AM;return void 0!==e&&11===t?.nodeType&&(t=e.parentNode),t}get startNode(){return this._$AA}get endNode(){return this._$AB}_$AI(t,e=this){t=Q(this,t,e),P(t)?t===Z||null==t||""===t?(this._$AH!==Z&&this._$AR(),this._$AH=Z):t!==this._$AH&&t!==G&&this._(t):void 0!==t._$litType$?this.$(t):void 0!==t.nodeType?this.T(t):(t=>O(t)||"function"==typeof t?.[Symbol.iterator])(t)?this.k(t):this._(t)}O(t){return this._$AA.parentNode.insertBefore(t,this._$AB)}T(t){this._$AH!==t&&(this._$AR(),this._$AH=this.O(t))}_(t){this._$AH!==Z&&P(this._$AH)?this._$AA.nextSibling.data=t:this.T(z.createTextNode(t)),this._$AH=t}$(t){const{values:e,_$litType$:i}=t,n="number"==typeof i?this._$AC(t):(void 0===i.el&&(i.el=K.createElement(X(i.h,i.h[0]),this.options)),i);if(this._$AH?._$AD===n)this._$AH.p(e);else{const t=new tt(n,this),i=t.u(this.options);t.p(e),this.T(i),this._$AH=t}}_$AC(t){let e=q.get(t.strings);return void 0===e&&q.set(t.strings,e=new K(t)),e}k(t){O(this._$AH)||(this._$AH=[],this._$AR());const e=this._$AH;let i,n=0;for(const o of t)n===e.length?e.push(i=new et(this.O(V()),this.O(V()),this,this.options)):i=e[n],i._$AI(o),n++;n<e.length&&(this._$AR(i&&i._$AB.nextSibling,n),e.length=n)}_$AR(t=this._$AA.nextSibling,e){for(this._$AP?.(!1,!0,e);t!==this._$AB;){const e=C(t).nextSibling;C(t).remove(),t=e}}setConnected(t){void 0===this._$AM&&(this._$Cv=t,this._$AP?.(t))}}class it{get tagName(){return this.element.tagName}get _$AU(){return this._$AM._$AU}constructor(t,e,i,n,o){this.type=1,this._$AH=Z,this._$AN=void 0,this.element=t,this.name=e,this._$AM=n,this.options=o,i.length>2||""!==i[0]||""!==i[1]?(this._$AH=Array(i.length-1).fill(new String),this.strings=i):this._$AH=Z}_$AI(t,e=this,i,n){const o=this.strings;let s=!1;if(void 0===o)t=Q(this,t,e,0),s=!P(t)||t!==this._$AH&&t!==G,s&&(this._$AH=t);else{const n=t;let r,a;for(t=o[0],r=0;r<o.length-1;r++)a=Q(this,n[i+r],e,r),a===G&&(a=this._$AH[r]),s||=!P(a)||a!==this._$AH[r],a===Z?t=Z:t!==Z&&(t+=(a??"")+o[r+1]),this._$AH[r]=a}s&&!n&&this.j(t)}j(t){t===Z?this.element.removeAttribute(this.name):this.element.setAttribute(this.name,t??"")}}class nt extends it{constructor(){super(...arguments),this.type=3}j(t){this.element[this.name]=t===Z?void 0:t}}class ot extends it{constructor(){super(...arguments),this.type=4}j(t){this.element.toggleAttribute(this.name,!!t&&t!==Z)}}class st extends it{constructor(t,e,i,n,o){super(t,e,i,n,o),this.type=5}_$AI(t,e=this){if((t=Q(this,t,e,0)??Z)===G)return;const i=this._$AH,n=t===Z&&i!==Z||t.capture!==i.capture||t.once!==i.once||t.passive!==i.passive,o=t!==Z&&(i===Z||n);n&&this.element.removeEventListener(this.name,this,i),o&&this.element.addEventListener(this.name,this,t),this._$AH=t}handleEvent(t){"function"==typeof this._$AH?this._$AH.call(this.options?.host??this.element,t):this._$AH.handleEvent(t)}}class rt{constructor(t,e,i){this.element=t,this.type=6,this._$AN=void 0,this._$AM=e,this.options=i}get _$AU(){return this._$AM._$AU}_$AI(t){Q(this,t)}}const at=w.litHtmlPolyfillSupport;at?.(K,et),(w.litHtmlVersions??=[]).push("3.3.2");const lt=globalThis;let ct=class extends x{constructor(){super(...arguments),this.renderOptions={host:this},this._$Do=void 0}createRenderRoot(){const t=super.createRenderRoot();return this.renderOptions.renderBefore??=t.firstChild,t}update(t){const e=this.render();this.hasUpdated||(this.renderOptions.isConnected=this.isConnected),super.update(t),this._$Do=((t,e,i)=>{const n=i?.renderBefore??e;let o=n._$litPart$;if(void 0===o){const t=i?.renderBefore??null;n._$litPart$=o=new et(e.insertBefore(V(),t),t,void 0,i??{})}return o._$AI(t),o})(e,this.renderRoot,this.renderOptions)}connectedCallback(){super.connectedCallback(),this._$Do?.setConnected(!0)}disconnectedCallback(){super.disconnectedCallback(),this._$Do?.setConnected(!1)}render(){return G}};ct._$litElement$=!0,ct.finalized=!0,lt.litElementHydrateSupport?.({LitElement:ct});const ht=lt.litElementPolyfillSupport;ht?.({LitElement:ct}),(lt.litElementVersions??=[]).push("4.2.2");const dt={attribute:!0,type:String,converter:y,reflect:!1,hasChanged:b},ut=(t=dt,e,i)=>{const{kind:n,metadata:o}=i;let s=globalThis.litPropertyMetadata.get(o);if(void 0===s&&globalThis.litPropertyMetadata.set(o,s=new Map),"setter"===n&&((t=Object.create(t)).wrapped=!0),s.set(i.name,t),"accessor"===n){const{name:n}=i;return{set(i){const o=e.get.call(this);e.set.call(this,i),this.requestUpdate(n,o,t,!0,i)},init(e){return void 0!==e&&this.C(n,void 0,t,e),e}}}if("setter"===n){const{name:n}=i;return function(i){const o=this[n];e.call(this,i),this.requestUpdate(n,o,t,!0,i)}}throw Error("Unsupported decorator location: "+n)};function pt(t){return(e,i)=>"object"==typeof i?ut(t,e,i):((t,e,i)=>{const n=e.hasOwnProperty(i);return e.constructor.createProperty(i,t),n?Object.getOwnPropertyDescriptor(e,i):void 0})(t,e,i)}function mt(t){return pt({...t,state:!0,attribute:!1})}const gt=1,ft=t=>(...e)=>({_$litDirective$:t,values:e});let vt=class{constructor(t){}get _$AU(){return this._$AM._$AU}_$AT(t,e,i){this._$Ct=t,this._$AM=e,this._$Ci=i}_$AS(t,e){return this.update(t,e)}update(t,e){return this.render(...e)}};const _t=ft(class extends vt{constructor(t){if(super(t),t.type!==gt||"class"!==t.name||t.strings?.length>2)throw Error("`classMap()` can only be used in the `class` attribute and must be the only part in the attribute.")}render(t){return" "+Object.keys(t).filter(e=>t[e]).join(" ")+" "}update(t,[e]){if(void 0===this.st){this.st=new Set,void 0!==t.strings&&(this.nt=new Set(t.strings.join(" ").split(/\s/).filter(t=>""!==t)));for(const t in e)e[t]&&!this.nt?.has(t)&&this.st.add(t);return this.render(e)}const i=t.element.classList;for(const t of this.st)t in e||(i.remove(t),this.st.delete(t));for(const t in e){const n=!!e[t];n===this.st.has(t)||this.nt?.has(t)||(n?(i.add(t),this.st.add(t)):(i.remove(t),this.st.delete(t)))}return G}}),yt=t=>t??Z,bt="important",$t=" !"+bt,xt=ft(class extends vt{constructor(t){if(super(t),t.type!==gt||"style"!==t.name||t.strings?.length>2)throw Error("The `styleMap` directive must be used in the `style` attribute and must be the only part in the attribute.")}render(t){return Object.keys(t).reduce((e,i)=>{const n=t[i];return null==n?e:e+`${i=i.includes("-")?i:i.replace(/(?:^(webkit|moz|ms|o)|)(?=[A-Z])/g,"-$&").toLowerCase()}:${n};`},"")}update(t,[e]){const{style:i}=t.element;if(void 0===this.ft)return this.ft=new Set(Object.keys(e)),this.render(e);for(const t of this.ft)null==e[t]&&(this.ft.delete(t),t.includes("-")?i.removeProperty(t):i[t]=null);for(const t in e){const n=e[t];if(null!=n){this.ft.add(t);const e="string"==typeof n&&n.endsWith($t);t.includes("-")||e?i.setProperty(t,e?n.slice(0,-11):n,e?bt:""):i[t]=n}}return G}});var wt="M7.41,8.58L12,13.17L16.59,8.58L18,10L12,16L6,10L7.41,8.58Z",Ct="M6,19A2,2 0 0,0 8,21H16A2,2 0 0,0 18,19V7H6V19M8,9H16V19H8V9M15.5,4L14.5,3H9.5L8.5,4H5V6H19V4H15.5Z",St="M12,22A10,10 0 0,1 2,12A10,10 0 0,1 12,2C17.5,2 22,6 22,11A6,6 0 0,1 16,17H14.2C13.9,17 13.7,17.2 13.7,17.5C13.7,17.6 13.8,17.7 13.8,17.8C14.2,18.3 14.4,18.9 14.4,19.5C14.5,20.9 13.4,22 12,22M12,4A8,8 0 0,0 4,12A8,8 0 0,0 12,20C12.3,20 12.5,19.8 12.5,19.5C12.5,19.3 12.4,19.2 12.4,19.1C12,18.6 11.8,18.1 11.8,17.5C11.8,16.1 12.9,15 14.3,15H16A4,4 0 0,0 20,11C20,7.1 16.4,4 12,4M6.5,10C7.3,10 8,10.7 8,11.5C8,12.3 7.3,13 6.5,13C5.7,13 5,12.3 5,11.5C5,10.7 5.7,10 6.5,10M9.5,6C10.3,6 11,6.7 11,7.5C11,8.3 10.3,9 9.5,9C8.7,9 8,8.3 8,7.5C8,6.7 8.7,6 9.5,6M14.5,6C15.3,6 16,6.7 16,7.5C16,8.3 15.3,9 14.5,9C13.7,9 13,8.3 13,7.5C13,6.7 13.7,6 14.5,6M17.5,10C18.3,10 19,10.7 19,11.5C19,12.3 18.3,13 17.5,13C16.7,13 16,12.3 16,11.5C16,10.7 16.7,10 17.5,10Z",At="M19,13H13V19H11V13H5V11H11V5H13V11H19V13Z";function kt(t,e){const i={...t};if(e)for(const[t,n]of Object.entries(e))null!=n&&(i[t]=n);return i}function Mt(t,e){if(null==t||""===t)return e;const i="number"==typeof t?t:Number(t);return Number.isFinite(i)?i:e}function Ht(t,e,i){return Math.min(i,Math.max(e,t))}function Et(t){if(!Number.isFinite(t))return 0;const e=t.toString(),i=e.indexOf("e-");if(i>=0)return Math.min(6,parseInt(e.slice(i+2),10));const n=e.indexOf(".");return n<0?0:Math.min(6,e.length-n-1)}function zt(t){if(!(t>0))return 0;const e=t/10,i=Math.pow(10,Math.floor(Math.log10(e))),n=e/i;return(n<=1.000001?1:n<=2.000001?2:n<=5.000001?5:10)*i}function Vt(t,e){return t<=0&&e>=0?0:t}function Pt(t,e){const i=t/e;return Math.abs(i-Math.round(i))<1e-6}function Ot(t){if(!(t>0))return 0;const e=Math.pow(10,Math.floor(Math.log10(t))),i=t/e;return([1,1.5,2,3,5,10].find(t=>i<=t+1e-9)??10)*e}function Ft(t,e,i){t.dispatchEvent(new CustomEvent(e,{detail:i,bubbles:!0,composed:!0}))}const Nt=new WeakMap;const jt=ft(class extends vt{update(t,[e]){return function(t,e){const i=Nt.get(t);if(i)return void(i.options=e);const n={options:e};let o;Nt.set(t,n);let s,r=!1,a=0,l=0;const c=()=>{void 0!==o&&(window.clearTimeout(o),o=void 0)},h=e=>Ft(t,"action",{action:e});t.addEventListener("pointerdown",t=>{r=!1,c(),n.options.disabled||!n.options.hasHold||t.button>0||(a=t.clientX,l=t.clientY,o=window.setTimeout(()=>{o=void 0,r=!0,h("hold")},500))}),t.addEventListener("pointermove",t=>{void 0!==o&&Math.hypot(t.clientX-a,t.clientY-l)>10&&c()});for(const e of["pointerup","pointercancel","pointerleave"])t.addEventListener(e,c);t.addEventListener("contextmenu",t=>{(r||void 0!==o)&&t.preventDefault()}),t.addEventListener("click",()=>{n.options.disabled||(r?r=!1:n.options.hasDoubleClick?void 0!==s?(window.clearTimeout(s),s=void 0,h("double_tap")):s=window.setTimeout(()=>{s=void 0,h("tap")},250):h("tap"))}),t.addEventListener("keydown",t=>{n.options.disabled||"Enter"!==t.key&&" "!==t.key||(t.preventDefault(),h("tap"))})}(t.element,e??{}),G}render(t){return G}}),Lt=new Set(["primary","accent","red","pink","purple","deep-purple","indigo","blue","light-blue","cyan","teal","green","light-green","lime","yellow","amber","orange","deep-orange","brown","light-grey","grey","dark-grey","blue-grey","black","white","primary-text","secondary-text","disabled"]);function Tt(t,e=""){return t?Lt.has(t)?`var(--${t}-color)`:t:e}const Rt="linear-gauge-card",Ut="linear-gauge-card-editor",Dt=100,Bt={size:12,width:2,color:"var(--primary-text-color)",labels:!0,labelFontSize:11,labelColor:"var(--primary-text-color)",labelSuffix:""},It={count:4,size:6,width:1,color:"var(--secondary-text-color)"},Wt={style:"bar-fill",color:"var(--primary-color)",size:4,length:14,showValue:!0,valueFontSize:14,valuePosition:"right",valueColor:"var(--primary-text-color)"},Gt={enabled:!1,hours:24,mode:"minmax",avgColor:"purple",dotColor:"accent",dotSize:3,minColor:"blue",maxColor:"red"},Zt={trackColor:"var(--divider-color, rgba(127,127,127,0.3))",segmentFill:"solid",roundedEnds:!0,endRadius:4},qt=["#4CAF50","#8BC34A","#FFEB3B","#FF9800","#F44336","#2196F3","#9C27B0","#00BCD4","#795548","#607D8B"],Jt=[1,2,5,10,20,50,100];function Xt(t){const e=t.display??{};if(!1===e.roundedEnds)return 0;const i=Mt(e.endRadius??e.borderRadius,Zt.endRadius);return Math.max(0,i)}function Yt(t,e,i,n){const o=i-e;if(!(o>0))return 0;if(null!=t&&""!==t){const e=Number(t);if(!(e>0))return 0;if(o/e<=n/3)return e}return function(t,e){const i=e-t,n=zt(i);if(!(n>0))return 0;const o=Vt(t,e);if(Pt(t-o,n)&&Pt(e-o,n))return n;const s=Math.pow(10,Math.floor(Math.log10(n)));for(const n of[1,2,5,2.5,1.5,3])for(const o of[s/10,s,10*s]){const s=Number((n*o).toPrecision(12)),r=i/s;if(r>=4&&r<=12&&Pt(t,s)&&Pt(e,s))return s}return n}(e,i)}function Kt(t,e){const i=Number(t.toFixed(Math.min(e+2,8)));return Number.isInteger(i)?i.toString():i.toFixed(Math.max(1,e))}function Qt(t,e=300){const i="vertical"===t.orientation,n=!0===t.condensed,{min:o,max:s}=function(t){const e=Mt(t.min,0),i=Mt(t.max,Dt);return{min:e,max:i>e?i:e}}(t),r=s-o,a=kt(Bt,t.ticks?.major),l=kt(It,t.ticks?.minor),c=kt(Wt,t.dial),h=kt(Gt,t.history),d=Ht(Mt(t.display?.thickness,n?8:12),2,80),u=n?1:2,p=n?6:Math.max(0,Mt(a.size,Bt.size)),m=n?4:Math.max(0,Mt(l.size,It.size)),g=n?9:Math.max(4,Mt(a.labelFontSize,Bt.labelFontSize)),f=Math.max(0,Mt(c.size,Wt.size)),v=Math.max(1,Mt(c.length,Wt.length)),_=n?4:8,y=Yt(t.ticks?.major?.interval,o,s,Math.max(10,e-2*_)),b=Vt(o,s),$=y>0?Math.ceil((o-b)/y-1e-6):0,x=y>0?Math.floor((s-b)/y+1e-6):-1,w=y>0?Math.max(Et(y),Et(b)):0,C=y>0&&!1!==a.labels,S=String(a.labelSuffix??"").length;let A=0,k=0;if(C)for(let t=$;t<=x;t++){const e=Kt(b+t*y,w).length+S;A=Math.max(A,e),t!==$&&t!==x||(k=Math.max(k,e))}const M=t=>.58*t*g,H=C?(i?g:M(k))/2+1:0,E=Math.min(Math.max(_,H,function(t,e){switch(t){case"needle":return Math.max(4,e+1);case"triangle":case"dot":return e;case"line":return e/2;default:return 0}}(c.style,f)+1),e/4),z=Math.max(1,e-2*E),V=y>0?y/r*z:0;let P=1;if(C&&V>0){const t=(i?g+2:M(A)+4)/V;P=Jt.find(e=>e>=t)??Math.ceil(t)}let O=0;const F=y>0?Math.max(0,Math.floor(Mt(l.count,0))):0;if(F>0&&m>0)for(let t=F+1;t>=2;t--)if((F+1)%t===0&&V/t>=1.75){O=t-1;break}const N=y>0?Math.max(p,O>0?m:0):0;let j=N>0?u+N:0;C?j+=i?3+M(A)+1:g+3:j>0&&(j+=1);let L=1,T=0;switch(c.style){case"needle":L=2,T=v+f/2+1;break;case"line":L=Math.max(L,f/2+.5),T=v+f/2+1;break;case"dot":L=Math.max(L,f-d/2+1),T=d/2+f+1;break;case"triangle":i?L=Math.max(L,2+1.5*f+1):T=d+2+1.5*f+1}if(h.enabled&&"dots"!==h.mode&&(L=Math.max(L,8.4)),h.enabled&&("dots"===h.mode||"both"===h.mode)){const t=Math.max(0,Mt(h.dotSize,Gt.dotSize));L=Math.max(L,t-d/2+1)}const R=L+Math.max(d+j,T);return{vertical:i,condensed:n,min:o,max:s,width:i?R:e,height:i?e:R,axisStart:E,length:z,crossStart:i?R-L:L,thickness:d,radius:Xt(t),majorStep:y,tickOrigin:b,tickFirst:$,tickLast:x,majorSize:p,minorCount:O,minorSize:m,tickGap:u,labels:C,labelFontSize:g,labelSkip:P,labelDecimals:w}}function te(t){const e=Qt(t);return e.vertical?e.width:e.height}function ee(t,e){const i=e.max-e.min,n=i>0?Ht((t-e.min)/i,0,1):0;return e.vertical?e.axisStart+(1-n)*e.length:e.axisStart+n*e.length}function ie(t,e,i){return t.vertical?[t.crossStart-i,e]:[e,t.crossStart+i]}function ne(t,e){return e.map(([e,i])=>ie(t,e,i).join(",")).join(" ")}function oe(t,e,i,n,o){const[s,r]=ie(t,e,n),[a,l]=ie(t,i,o);return{x:Math.min(s,a),y:Math.min(r,l),width:Math.abs(a-s),height:Math.abs(l-r)}}function se(t){return oe(t,t.axisStart,t.axisStart+t.length,0,t.thickness)}function re(t,e,i){return oe(t,ee(Math.max(e,t.min),t),ee(Math.min(i,t.max),t),0,t.thickness)}function ae(t,e,i){const n=t.segments??[];if(0===n.length)return Z;const o="gradient"===t.display?.segmentFill,s=[],r=n.map((t,r)=>{const a=re(e,Mt(t.from,e.min),Mt(t.to,e.max)),l=Tt(t.color);let c=l;if(o){const o=`${i}-seg-${r}`,a=Tt(n[r+1]?.color??t.color);s.push(W`
        <linearGradient
          id=${o}
          x1="0" y1=${e.vertical?1:0} x2=${e.vertical?0:1} y2="0"
        >
          <stop offset="0" stop-color=${l} />
          <stop offset="1" stop-color=${a} />
        </linearGradient>
      `),c=`url(#${o})`}return W`<rect x=${a.x} y=${a.y} width=${a.width} height=${a.height} fill=${c} />`});return W`
    ${s.length?W`<defs>${s}</defs>`:Z}
    <g class="gauge-segments" clip-path="url(#${i}-clip)" opacity=${function(t){const e=t.display?.segmentOpacity;return null!=e?Ht(Mt(e,1),0,1):"bar-fill"===(t.dial?.style??Wt.style)?.3:1}(t)}>
      ${r}
    </g>
  `}function le(t,e){const i=e.dial?.color??Wt.color;return"segment"!==i?Tt(i):Tt(function(t,e){return e.find(e=>t>=e.from&&t<=e.to)?.color}(t,e.segments??[]),"var(--primary-color)")}function ce({config:t,layout:e,id:i,value:n,history:o}){const s=se(e),r="bar-fill"===(t.dial?.style??Wt.style);return W`
    <defs>
      <clipPath id="${i}-clip">
        <rect x=${s.x} y=${s.y} width=${s.width} height=${s.height}
          rx=${e.radius} ry=${e.radius} />
      </clipPath>
    </defs>
    ${function(t,e){const i=kt(Zt,t.display),n=se(e);return W`
    <rect
      class="gauge-track"
      x=${n.x} y=${n.y} width=${n.width} height=${n.height}
      rx=${e.radius} ry=${e.radius}
      fill=${Tt(i.trackColor)}
    />
  `}(t,e)}
    ${null===n?Z:W`
          ${ae(t,e,i)}
          ${function(t,e,i){const n=t.warnings??[];if(0===n.length)return Z;const o=[],s=n.map((t,n)=>{const s=re(e,Mt(t.from,e.min),Mt(t.to,e.max)),r=Tt(t.color,"var(--error-color)"),a=t.style??"fill";if("hatch"===a){const t=`${i}-hatch-${n}`;return o.push(W`
        <pattern id=${t} width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <line x1="0" y1="0" x2="0" y2="6" stroke=${r} stroke-width="2" />
        </pattern>
      `),W`<rect x=${s.x} y=${s.y} width=${s.width} height=${s.height} fill="url(#${t})" />`}return"border"===a?W`<rect x=${s.x} y=${s.y} width=${s.width} height=${s.height}
        fill="none" stroke=${r} stroke-width="1.5" />`:W`<rect x=${s.x} y=${s.y} width=${s.width} height=${s.height} fill=${r} fill-opacity="0.3" />`});return W`
    ${o.length?W`<defs>${o}</defs>`:Z}
    <g class="gauge-warnings" clip-path="url(#${i}-clip)">${s}</g>
  `}(t,e,i)}
          ${r?function(t,e,i,n){const o=ee(function(t,e){return t.start_at_zero&&e.min<=0&&e.max>=0?0:e.min}(e,i),i),s=ee(t,i),r=Math.min(o,s),a=Math.abs(s-o),l=le(t,e),c=i.vertical?{x:i.crossStart-i.thickness,y:0,width:i.thickness,height:1}:{x:0,y:i.crossStart,width:1,height:i.thickness},h=i.vertical?`translate(0px, ${r}px) scaleY(${a})`:`translate(${r}px, 0px) scaleX(${a})`;return W`
    <g clip-path="url(#${n}-clip)">
      <rect
        class="gauge-dial gauge-dial-bar"
        x=${c.x} y=${c.y} width=${c.width} height=${c.height}
        style=${xt({transform:h,fill:l})}
      />
    </g>
  `}(n,t,e,i):Z}
          ${function(t,e,i){if(!t)return Z;const n=kt(Gt,e.history);if(!n.enabled)return Z;const o=[],s=(t,e,n)=>{const o=ee(t,i);return W`<polygon class=${n} fill=${Tt(e)}
      points=${ne(i,[[o-3,-7.4],[o+3,-7.4],[o,-2]])} />`};if("minmax"!==n.mode&&"both"!==n.mode||(o.push(s(t.min,n.minColor,"history-min")),o.push(s(t.max,n.maxColor,"history-max"))),"average"===n.mode){const e=t.values.filter(t=>Number.isFinite(t.value)&&0!==t.value);if(e.length>0){const t=e.reduce((t,e)=>t+e.value,0)/e.length;o.push(s(t,n.avgColor,"history-avg"))}}if(("dots"===n.mode||"both"===n.mode)&&t.values.length>0){const e=Math.max(1,Math.ceil(t.values.length/50)),s=Math.max(0,Mt(n.dotSize,Gt.dotSize)),r=Tt(n.dotColor);for(let n=0;n<t.values.length;n+=e){const[e,a]=ie(i,ee(t.values[n].value,i),i.thickness/2);o.push(W`<circle class="history-dot" cx=${e} cy=${a} r=${s} fill=${r} opacity="0.6" />`)}}return W`<g class="history-markers">${o}</g>`}(o,t,e)}
        `}
    ${function(t,e){if(e.majorStep<=0)return Z;const i=kt(Bt,t.ticks?.major),n=kt(It,t.ticks?.minor),{min:o,max:s,majorStep:r,tickOrigin:a,tickFirst:l,tickLast:c,thickness:h,tickGap:d}=e,u=h+d,p=1e-9*(s-o),m=Tt(i.color),g=Tt(n.color),f=Tt(i.labelColor),v=String(i.labelSuffix??""),_=[],y=[],b=[];for(let t=l-1;t<=c;t++){const i=a+t*r;if(t>=l){const n=ee(i,e);if(e.majorSize>0){const[t,i]=ie(e,n,u),[o,s]=ie(e,n,u+e.majorSize);_.push(W`<line x1=${t} y1=${i} x2=${o} y2=${s} />`)}if(e.labels&&t%e.labelSkip===0){const t=`${Kt(i,e.labelDecimals)}${v}`,o=u+e.majorSize;if(e.vertical){const[i,s]=ie(e,n,o+3);b.push(W`<text class="tick-label" x=${i} y=${s} dy="0.35em" text-anchor="end">${t}</text>`)}else{const[i,s]=ie(e,n,o+e.labelFontSize);b.push(W`<text class="tick-label" x=${i} y=${s} text-anchor="middle">${t}</text>`)}}}for(let t=1;t<=e.minorCount;t++){const n=i+r*t/(e.minorCount+1);if(n<o-p)continue;if(n>s+p)break;const a=ee(n,e),[l,c]=ie(e,a,u),[h,d]=ie(e,a,u+e.minorSize);y.push(W`<line x1=${l} y1=${c} x2=${h} y2=${d} />`)}}return W`
    <g class="major-ticks" stroke=${m} stroke-width=${Mt(i.width,Bt.width)}>
      ${_}
    </g>
    <g class="minor-ticks" stroke=${g} stroke-width=${Mt(n.width,It.width)}>
      ${y}
    </g>
    <g class="tick-labels" fill=${f} font-size=${e.labelFontSize}>${b}</g>
  `}(t,e)}
    ${null===n||r?Z:function(t,e,i){const n=kt(Wt,e.dial),o=Math.max(0,Mt(n.size,Wt.size)),s=Math.max(1,Mt(n.length,Wt.length)),r=le(t,e),{thickness:a}=i;let l;switch(n.style){case"needle":{const t=Math.max(4,o+1),e=Math.min(a-1,Math.max(5,o+3)),[n,r]=ie(i,0,0),[c,h]=ie(i,0,s);l=W`
        <line class="gauge-dial-needle" x1=${n} y1=${r} x2=${c} y2=${h}
          stroke-width=${o} stroke-linecap="round" />
        <polygon points=${ne(i,[[-t,-1],[t,-1],[0,e]])} stroke="none" />
      `;break}case"line":{const[t,e]=ie(i,0,0),[n,r]=ie(i,0,s);l=W`<line class="gauge-dial-line" x1=${t} y1=${e} x2=${n} y2=${r}
        stroke-width=${o} stroke-linecap="round" />`;break}case"triangle":{const t=i.vertical?-2:a+2,e=i.vertical?t-1.5*o:t+1.5*o;l=W`<polygon class="gauge-dial-triangle"
        points=${ne(i,[[-o,e],[o,e],[0,t]])} stroke="none" />`;break}case"dot":{const[t,e]=ie(i,0,a/2);l=W`<circle class="gauge-dial-dot" cx=${t} cy=${e} r=${o} stroke="none" />`;break}default:return Z}const c=ee(t,i),h=i.vertical?`translate(0px, ${c}px)`:`translate(${c}px, 0px)`;return W`
    <g class="gauge-dial" style=${xt({transform:h,fill:r,stroke:r})}>${l}</g>
  `}(n,t,e)}
  `}const he=3e5;const de=["sensor","input_number","number","counter"],ue=["unavailable","unknown"];function pe(t,e){const i=t.states[e];return!!i&&de.includes(e.split(".")[0])&&""!==i.state.trim()&&!isNaN(Number(i.state))}function me(t,e){const i={type:`custom:${Rt}`,entity:e},n=t.states[e],o=n?.attributes??{},s=Number(o.min),r=Number(o.max);if(Number.isFinite(s)&&Number.isFinite(r)&&r>s)return i.min=s,i.max=r,i;const a=Number(n?.state);return Number.isFinite(a)&&"%"!==o.unit_of_measurement&&(a>Dt&&(i.max=Ot(1.2*a)),a<0&&(i.min=-Ot(1.2*-a))),i}console.info("%c LINEAR-GAUGE-CARD %c v1.1.0 ","color: white; background: #555; font-weight: bold; padding: 2px 6px; border-radius: 4px 0 0 4px;","color: white; background: #1976D2; font-weight: bold; padding: 2px 6px; border-radius: 0 4px 4px 0;");class ge extends ct{constructor(){super(...arguments),this.preview=!1,this._history=null,this._animate=!1,this._instanceId="lg-"+ge._instanceCounter++,this._historyCache={current:null}}static{this._instanceCounter=0}static async getConfigElement(){return await Promise.resolve().then(function(){return ti}),document.createElement(Ut)}static getStubConfig(t,e=[],i=[]){const n=e=>e.find(e=>pe(t,e)),o=n(e)??n(i)??n(Object.keys(t.states))??"";return me(t,o)}setConfig(t){if(!t||"object"!=typeof t)throw new Error("Invalid configuration");if(!t.entity||"string"!=typeof t.entity)throw new Error("Please define an entity");for(const e of["segments","warnings"]){const i=t[e];if(null!=i&&!Array.isArray(i))throw new Error(`"${e}" must be a list`)}const e=this._config,i=!!e&&e.entity!==t.entity;i&&(this._history=null,this._historyCache.current=null),(i||JSON.stringify(e?.warnings)!==JSON.stringify(t.warnings))&&(this._activeWarnings=void 0),this._config=t}getCardSize(){return Math.max(1,Math.ceil(this._estimateHeight()/50))}getGridOptions(){const t=Math.max(1,Math.ceil((this._estimateHeight()+8)/64));return"vertical"===this._config?.orientation?{columns:3,rows:t,min_columns:3,min_rows:3}:{columns:6,rows:t,min_columns:3,min_rows:1}}_estimateHeight(){const t=this._config;if(!t)return 100;const e=!0===t.condensed,i="vertical"===t.orientation,n=kt(Wt,t.dial),o=this._valuePosition(),s=1.2*Mt(n.valueFontSize,Wt.valueFontSize)+10,r=this._padding()??(e?4:12),a=e?2:8,l=this._showName(),c="right"===o||"left"===o;let h=0;i?h=(l?20:0)+(c?s:0):(l||c)&&(h=Math.max(l?20:0,c?s:0));const d=this._fixedScale()??1;return 2*r+(h?h+a:0)+(i?Mt(t.height,250):te(t)*d)+("below"===o?s+a:0)}_showName(){return!1!==this._config?.show_name&&!1!==this._config?.name}_valuePosition(){const t=kt(Wt,this._config?.dial);return!1===t.showValue||"inside"===t.valuePosition?"none":"above"===t.valuePosition?"right":t.valuePosition}_padding(){const t=this._config?.display?.padding;return null==t?void 0:Math.max(0,Mt(t,0))}_fixedScale(){const t=Mt(this._config?.display?.scale,0);return t>0?t:this._config?.condensed?1:void 0}_fixedHeight(){return"grid"===this.layout&&"auto"!==this._config?.grid_options?.rows}_hasAction(){const t=this._config;if(!t)return!1;const e=t=>!!t&&"none"!==t.action;return!t.tap_action||e(t.tap_action)||e(t.hold_action)||e(t.double_tap_action)}connectedCallback(){super.connectedCallback(),this._historyTimer=window.setInterval(()=>this._loadHistory(),he),this.hasUpdated&&(this._observeGauge(),this._loadHistory())}disconnectedCallback(){super.disconnectedCallback(),window.clearInterval(this._historyTimer),this._resizeObserver?.disconnect(),this._resizeObserver=void 0,this._observed=void 0}shouldUpdate(t){if(t.size>1||!t.has("hass"))return!0;const e=t.get("hass");if(!e||!this.hass||!this._config)return!0;const i=this._config.entity;return e.states[i]!==this.hass.states[i]||e.entities!==this.hass.entities||e.locale!==this.hass.locale||e.localize!==this.hass.localize}updated(t){this._observeGauge(),(t.has("_config")||t.has("hass")&&!t.get("hass"))&&this._loadHistory(),(t.has("hass")||t.has("_config"))&&this._checkWarningNotifications(),!this._animate&&this._size&&requestAnimationFrame(()=>requestAnimationFrame(()=>this._animate=!0))}_observeGauge(){const t=this.renderRoot.querySelector(".gauge")??void 0;t!==this._observed&&(this._resizeObserver?.disconnect(),this._observed=t,t&&(this._resizeObserver??=new ResizeObserver(t=>{const e=t[t.length-1].contentRect,i={width:Math.round(2*e.width)/2,height:Math.round(2*e.height)/2};this._size?.width===i.width&&this._size.height===i.height||0===i.width&&0===i.height||(this._size=i,this._animate=!1)}),this._resizeObserver.observe(t)))}async _loadHistory(){const t=this._config,e=this.hass;if(!t||!e||!this.isConnected)return;const i=kt(Gt,t.history);if(!i.enabled)return void(this._history=null);const n=Math.max(.1,Mt(i.hours,Gt.hours)),o=await async function(t,e,i,n){const o=n.current;if(o&&o.entityId===e&&o.hours===i&&Date.now()-o.timestamp<27e4)return o.data;const s=new Date,r=new Date(s.getTime()-60*i*60*1e3);let a;try{const i=await t.callWS({type:"history/history_during_period",start_time:r.toISOString(),end_time:s.toISOString(),entity_ids:[e],minimal_response:!0,no_attributes:!0});a=i?.[e]??[]}catch(t){return console.warn("Linear Gauge Card: failed to fetch history",t),null}const l=[];let c=1/0,h=-1/0;for(const t of a){const e=parseFloat(t.s);Number.isFinite(e)&&(l.push({time:1e3*(t.lc??t.lu),value:e}),e<c&&(c=e),e>h&&(h=e))}const d=l.length>0?{min:c,max:h,values:l}:null;return n.current={entityId:e,hours:i,timestamp:Date.now(),data:d},d}(e,t.entity,n,this._historyCache);this._config?.entity===t.entity&&(this._history=o)}_warningIndices(t){const e=new Set;return(this._config?.warnings??[]).forEach((i,n)=>{t>=i.from&&t<=i.to&&e.add(n)}),e}_checkWarningNotifications(){const t=this._config,e=this.hass;if(!t||!e||this.preview)return;const i=e.states[t.entity],n=i?parseFloat(i.state):NaN;if(!i||!Number.isFinite(n))return;const o=this._warningIndices(n),s=this._activeWarnings;if(this._activeWarnings=o,s)for(const e of o){const n=t.warnings[e];!s.has(e)&&n.notification?.enabled&&this._sendNotification(n,i)}}_sendNotification(t,e){const i=t.notification,[n,o]=(i.service||"persistent_notification.create").split(".",2);if(!n||!o)return;const s=this._config.name||e.attributes.friendly_name||e.entity_id,r=t.label??`${t.from}–${t.to}`,a={title:i.title||s,message:i.message||`${s} is ${this._displayValue(e).text} (warning range ${r})`};"persistent_notification"===n&&"create"===o&&(a.notification_id=`linear_gauge_${e.entity_id}_${t.from}_${t.to}`),this.hass.callService(n,o,a).catch(t=>{console.warn(`Linear Gauge Card: could not call ${n}.${o}`,t)})}_localize(t,e){return this.hass?.localize?.(t)||e}_displayValue(t){const e=this.hass,i=t.state;if(ue.includes(i)){const t="unavailable"===i?"Unavailable":"Unknown";return{text:this._localize(`state.default.${i}`,t),unavailable:!0}}const n=parseFloat(i),o=this._config.unit;let s;if(Number.isFinite(n)&&"number"!=typeof e.entities?.[t.entity_id]?.display_precision&&(s=Number.isInteger(n)?n.toString():n.toFixed(Math.abs(n)>=10?1:2)),e.formatEntityStateToParts){const i=e.formatEntityStateToParts(t,s);if(void 0===o)return{text:i.map(t=>t.value).join(""),unavailable:!1};const n=i.filter(t=>"unit"!==t.type).map(t=>t.value).join("").trim();return{text:o?`${n} ${o}`:n,unavailable:!1}}const r=o??t.attributes.unit_of_measurement??"",a=s??i;return{text:r?`${a} ${r}`:a,unavailable:!1}}_gaugeGeometry(t){const e=this._size,i=this._fixedScale(),n=this._fixedHeight();if("vertical"===t.orientation){const o=i??1,s=n&&e&&e.height>0?e.height:Mt(t.height,250),r=Qt(t,Math.max(20,s/o));return{layout:r,style:{width:r.width*o+"px",height:`${s}px`}}}if(!e||e.width<=0){const e=Qt(t,300);return{layout:e,style:{width:"100%",height:void 0===i?"auto":e.height*i+"px"}}}let o=i??Ht(e.width/300,1,2);void 0===i&&n&&e.height>0&&(o=Math.max(.6,Math.min(o,e.height/te(t))));const s=Qt(t,e.width/o);return{layout:s,style:{width:"100%",height:s.height*o+"px"}}}render(){const t=this._config,e=this.hass;if(!t||!e)return Z;const i=e.states[t.entity];if(!i)return this._renderMessage(`${this._localize("ui.card.common.entity_not_found","Entity not found")}: ${t.entity}`);const n=kt(Wt,t.dial),o="vertical"===t.orientation,s=!0===t.condensed,r=this._valuePosition(),a=this._displayValue(i),l=parseFloat(i.state),c=!a.unavailable&&Number.isFinite(l)?l:null,h=this._showName()?t.name||i.attributes.friendly_name||t.entity:null,d=null!==c?(t.warnings??[]).find(t=>c>=t.from&&c<=t.to):void 0;let u=this._history;u&&null!==c&&(u={...u,min:Math.min(u.min,c),max:Math.max(u.max,c)});const{layout:p,style:m}=this._gaugeGeometry(t),g=this._hasAction(),f=this._padding(),v=t.display?.backgroundColor,_=xt({"font-size":`${Mt(n.valueFontSize,Wt.valueFontSize)}px`,color:a.unavailable?"":Tt(n.valueColor)}),y=t=>I`
      <div class="${t} ${a.unavailable?"unavailable":""}" style=${_}>${a.text}</div>
    `,b="right"===r||"left"===r;return I`
      <ha-card
        class=${_t({vertical:o,horizontal:!o,condensed:s,interactive:g,"fixed-height":this._fixedHeight()})}
        style=${xt({"--lg-padding":void 0===f?"":`${f}px`,background:v&&"none"!==v?Tt(v):""})}
        role=${yt(g?"button":void 0)}
        tabindex=${yt(g?"0":void 0)}
        aria-label=${yt(g?`${h??t.entity}: ${a.text}`:void 0)}
        @action=${this._handleAction}
        ${jt({hasHold:!!t.hold_action&&"none"!==t.hold_action.action,hasDoubleClick:!!t.double_tap_action&&"none"!==t.double_tap_action.action,disabled:!g})}
      >
        <div class="tint" style=${xt({"background-color":($=d?.cardBackgroundColor,$?Lt.has($)?`color-mix(in srgb, var(--${$}-color) 20%, transparent)`:$:"")})}></div>
        <div class="content">
          ${null!==h||b?I`
                <div class="header ${"left"===r?"value-left":""}">
                  ${"left"===r?y("value-badge"):Z}
                  ${null!==h?I`<div class="name" style=${xt({color:Tt(d?.headerTextColor)})}>
                        ${h}
                      </div>`:Z}
                  ${"right"===r?y("value-badge"):Z}
                </div>
              `:Z}
          <div class="gauge-row">
            ${"box-start"===r?y("value-box"):Z}
            <div
              class="gauge"
              role="meter"
              aria-label=${h??t.entity}
              aria-valuemin=${p.min}
              aria-valuemax=${p.max}
              aria-valuenow=${yt(c??void 0)}
              aria-valuetext=${a.text}
            >
              <svg
                class=${_t({"gauge-svg":!0,animate:this._animate,unavailable:null===c})}
                viewBox="0 0 ${p.width} ${p.height}"
                style=${xt(m)}
                aria-hidden="true"
              >
                ${ce({config:t,layout:p,id:this._instanceId,value:c,history:u})}
              </svg>
            </div>
            ${"box-end"===r?y("value-box"):Z}
          </div>
          ${"below"===r?I`<div class="footer">${y("value-badge")}</div>`:Z}
        </div>
      </ha-card>
    `;var $}_renderMessage(t){return I`
      <ha-card class="message">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d=${"M11,15H13V17H11V15M11,7H13V13H11V7M12,2C6.47,2 2,6.5 2,12A10,10 0 0,0 12,22A10,10 0 0,0 22,12A10,10 0 0,0 12,2M12,20A8,8 0 0,1 4,12A8,8 0 0,1 12,4A8,8 0 0,1 20,12A8,8 0 0,1 12,20Z"}></path></svg>
        <span>${t}</span>
      </ha-card>
    `}_handleAction(t){Ft(this,"hass-action",{config:this._config,action:t.detail.action})}static{this.styles=r`
    :host {
      display: block;
      height: 100%;
    }

    ha-card {
      position: relative;
      height: 100%;
      box-sizing: border-box;
      overflow: hidden;
      display: flex;
      flex-direction: column;
      justify-content: center;
    }

    ha-card.interactive {
      cursor: pointer;
    }

    ha-card:focus-visible {
      outline: 2px solid var(--primary-color);
      outline-offset: 2px;
    }

    /* Color wash shown while the value sits in a warning range. */
    .tint {
      position: absolute;
      inset: 0;
      pointer-events: none;
      background-color: transparent;
      transition: background-color 0.4s ease;
    }

    .content {
      position: relative;
      display: flex;
      flex-direction: column;
      gap: 8px;
      min-width: 0;
      padding: var(--lg-padding, 12px) var(--lg-padding, 16px);
    }

    .condensed .content {
      gap: 2px;
      padding: var(--lg-padding, 4px) var(--lg-padding, 12px);
    }

    .fixed-height .content {
      flex: 1;
      min-height: 0;
      justify-content: center;
    }

    /* ---- Header ---- */

    .header {
      display: flex;
      align-items: center;
      justify-content: flex-end;
      gap: 8px;
      min-width: 0;
    }

    .header.value-left {
      justify-content: flex-start;
    }

    .condensed .header {
      gap: 6px;
    }

    .name {
      flex: 1;
      min-width: 0;
      overflow: hidden;
      white-space: nowrap;
      text-overflow: ellipsis;
      color: var(--primary-text-color);
      font-size: var(--ha-font-size-m, 14px);
      font-weight: var(--ha-font-weight-medium, 500);
      line-height: 20px;
      transition: color 0.4s ease;
    }

    .condensed .name {
      font-size: 13px;
      line-height: 1.1;
    }

    /* ---- Value ---- */

    .value-badge,
    .value-box {
      flex: none;
      white-space: nowrap;
      line-height: 1.2;
      color: var(--primary-text-color);
      font-variant-numeric: tabular-nums;
      border: 1px solid var(--divider-color, rgba(127, 127, 127, 0.25));
    }

    .value-badge {
      font-weight: 600;
      padding: 4px 10px;
      border-radius: 12px;
      background: var(--card-background-color, var(--ha-card-background, rgba(127, 127, 127, 0.1)));
    }

    .value-box {
      font-weight: var(--ha-font-weight-medium, 500);
      padding: 2px 6px;
      border-radius: 4px;
    }

    .condensed .value-badge {
      padding: 1px 6px;
      border-radius: 10px;
      line-height: 1.1;
    }

    .condensed .value-box {
      padding: 1px 4px;
    }

    .unavailable.value-badge,
    .unavailable.value-box {
      color: var(--secondary-text-color);
      font-style: italic;
    }

    .footer {
      display: flex;
      justify-content: center;
    }

    /* ---- Gauge ---- */

    .gauge-row {
      display: flex;
      align-items: center;
      gap: 10px;
      min-width: 0;
    }

    .condensed .gauge-row {
      gap: 6px;
    }

    .gauge {
      flex: 1;
      min-width: 0;
      display: flex;
      align-items: center;
      justify-content: center;
    }

    .gauge-svg {
      display: block;
      flex: none;
      overflow: visible;
    }

    .gauge-svg.unavailable {
      opacity: 0.4;
    }

    .tick-label {
      font-family: var(--ha-card-header-font-family, inherit);
      font-variant-numeric: tabular-nums;
      user-select: none;
    }

    .animate .gauge-dial {
      transition:
        transform 0.6s cubic-bezier(0.4, 0, 0.2, 1),
        fill 0.4s ease,
        stroke 0.4s ease;
    }

    @media (prefers-reduced-motion: reduce) {
      .animate .gauge-dial,
      .tint,
      .name {
        transition: none;
      }
    }

    /* ---- Fixed-height cells: the gauge takes whatever the header leaves ---- */

    .fixed-height .gauge-row {
      flex: 1;
      min-height: 0;
    }

    .fixed-height .gauge {
      align-self: stretch;
      min-height: 0;
      overflow: hidden;
    }

    /* ---- Vertical orientation ---- */

    .vertical .content {
      align-items: center;
    }

    .vertical .header {
      flex-direction: column;
      justify-content: center;
      max-width: 100%;
      gap: 6px;
    }

    .vertical .name {
      flex: none;
      max-width: 100%;
      text-align: center;
    }

    .vertical .gauge-row {
      justify-content: center;
      max-width: 100%;
    }

    .vertical .gauge {
      flex: none;
    }

    /* ---- Error state ---- */

    ha-card.message {
      flex-direction: row;
      align-items: center;
      justify-content: flex-start;
      gap: 12px;
      padding: 12px 16px;
      color: var(--error-color, #db4437);
      font-weight: var(--ha-font-weight-medium, 500);
    }

    ha-card.message svg {
      flex: none;
      width: 24px;
      height: 24px;
      fill: currentColor;
    }

    ha-card.message span {
      min-width: 0;
      overflow-wrap: anywhere;
    }
  `}}t([pt({attribute:!1})],ge.prototype,"hass",void 0),t([pt({attribute:!1})],ge.prototype,"layout",void 0),t([pt({type:Boolean})],ge.prototype,"preview",void 0),t([mt()],ge.prototype,"_config",void 0),t([mt()],ge.prototype,"_history",void 0),t([mt()],ge.prototype,"_size",void 0),t([mt()],ge.prototype,"_animate",void 0),customElements.get(Rt)||customElements.define(Rt,ge);const fe=window;fe.customCards=fe.customCards||[],fe.customCards.some(t=>t.type===Rt)||fe.customCards.push({type:Rt,name:"Linear Gauge Card",description:"A customizable linear gauge with segments, ticks, dial, and history markers",preview:!0,documentationURL:"https://github.com/maeneak/linear-gauge-ha",getEntitySuggestion:(t,e)=>pe(t,e)?{config:me(t,e)}:null});const ve=(t,e,i={})=>({name:t,label:e,helper:i.helper,default:i.default,disabled:i.disabled,selector:{number:{mode:i.slider?"slider":"box",step:i.step??"any",...void 0!==i.min?{min:i.min}:{},...void 0!==i.max?{max:i.max}:{},...i.unit?{unit_of_measurement:i.unit}:{}}}}),_e=(t,e,i={})=>({name:t,label:e,helper:i.helper,default:i.default??!1,selector:{boolean:{}}}),ye=(t,e,i,n={})=>({name:t,label:e,helper:n.helper,default:n.default,required:!0,selector:{select:{mode:"dropdown",options:i.map(([t,e])=>({value:t,label:e}))}}}),be=(t,e,i={})=>({name:t,label:e,helper:i.helper,default:i.default,selector:{text:{}}}),$e={"primary-text":{label:"Text",display_color:"var(--primary-text-color)"},"secondary-text":{label:"Secondary text",display_color:"var(--secondary-text-color)"},divider:{label:"Divider",display_color:"var(--divider-color)"},card:{label:"Card",display_color:"var(--card-background-color)"}},xe=(t,e,i={})=>{const n=i.defaultColor?$e[i.defaultColor]:void 0;return{name:t,label:e,helper:i.helper,selector:{ui_color:{...i.defaultColor?{default_color:i.defaultColor}:{},...n?{extra_options:[{value:i.defaultColor,...n}]}:{}}}}},we=(t,e)=>({name:"",type:"grid",...e?{column_min_width:e}:{},schema:t});function Ce(t){const e=new Map,i=new WeakMap;let n=0;const o=t=>null===t||"object"!=typeof t?`${typeof t}:${String(t)}`:(i.has(t)||i.set(t,n++),`ref:${i.get(t)}`);return(...i)=>{const n=i.map(o).join("|");return e.has(n)||(e.size>50&&e.clear(),e.set(n,t(...i))),e.get(n)}}const Se=["sensor","input_number","number","counter"],Ae=[["horizontal","Horizontal"],["vertical","Vertical"]],ke=[["bar-fill","Bar fill"],["needle","Needle"],["line","Line"],["triangle","Triangle"],["dot","Dot"]],Me=[["fixed","Single color"],["segment","Color of the active segment"]],He=[["right","Header, right"],["left","Header, left"],["below","Below the gauge"],["box-start","Box before the gauge"],["box-end","Box after the gauge"]],Ee=[["solid","Solid"],["gradient","Gradient blend"]],ze=[["fill","Fill"],["hatch","Hatch"],["border","Border"]],Ve=[["minmax","Min / max markers"],["average","Average marker"],["dots","History dots"],["both","Min / max markers and dots"]],Pe=["more-info","navigate","url","perform-action","assist","none"],Oe="persistent_notification.create",Fe=(t,e)=>t.find(([t])=>t===e)?.[1]??e,Ne=[_e("showValue","Show value",{default:!0}),ye("valuePosition","Position",He,{default:Wt.valuePosition}),we([ve("valueFontSize","Font size",{default:Wt.valueFontSize,min:6,unit:"px"}),xe("valueColor","Color",{defaultColor:"primary-text"})])],je=[we([ve("from","From"),ve("to","To")],"60px")],Le=[xe("color","Color")],Te=Ce(t=>[we([ve("count","Per interval",{default:It.count,min:0,step:1}),xe("color","Color",{defaultColor:"secondary-text"})]),we([ve("size","Length",{default:It.size,min:0,disabled:t}),ve("width","Width",{default:It.width,min:0})])]),Re=Ce((t,e)=>[we([ve("interval","Interval",{helper:"Empty = automatic · 0 = hidden",min:0}),xe("color","Color",{defaultColor:"primary-text"})]),we([ve("size","Length",{default:Bt.size,min:0,disabled:t}),ve("width","Width",{default:Bt.width,min:0})]),_e("labels","Show labels",{default:!0}),...e?[we([ve("labelFontSize","Label font size",{default:Bt.labelFontSize,min:4,disabled:t}),be("labelSuffix","Label suffix")]),xe("labelColor","Label color",{defaultColor:"primary-text"})]:[]]),Ue=Ce((t,e)=>{const i={"bar-fill":"",needle:"Thickness",line:"Thickness",triangle:"Size",dot:"Radius"},n=[];return"bar-fill"!==t&&n.push(ve("size",i[t],{default:Wt.size,min:0})),"needle"!==t&&"line"!==t||n.push(ve("length","Length",{default:Wt.length,min:1})),[ye("style","Style",ke,{default:Wt.style}),we([ye("color_mode","Color",Me,{default:"fixed"}),...e?[xe("color","Indicator color",{defaultColor:"primary"})]:[]]),...n.length?[we(n)]:[]]}),De=[_e("start_at_zero","Fill from zero",{helper:"For ranges that cross zero: the bar grows from 0 instead of the minimum."})],Be=Ce(t=>[ye("segmentFill","Fill",Ee,{default:Zt.segmentFill}),ve("segment_opacity","Opacity",{default:t,min:0,max:100,step:5,unit:"%",slider:!0,helper:"Segments are dimmed automatically behind a bar fill so the fill stays readable."})]),Ie=Ce((t,e)=>{if(!t)return[_e("enabled","Show history markers")];const i=[];return"minmax"!==e&&"both"!==e||i.push(xe("minColor","Minimum color",{defaultColor:Gt.minColor}),xe("maxColor","Maximum color",{defaultColor:Gt.maxColor})),"average"===e&&i.push(xe("avgColor","Average color",{defaultColor:Gt.avgColor})),"dots"!==e&&"both"!==e||i.push(xe("dotColor","Dot color",{defaultColor:Gt.dotColor}),ve("dotSize","Dot radius",{default:Gt.dotSize,min:0})),[_e("enabled","Show history markers"),we([ye("mode","Show",Ve,{default:Gt.mode}),ve("hours","Period",{default:Gt.hours,min:.1,unit:"h"})]),we(i)]}),We=Ce((t,e)=>[we([xe("trackColor","Track color",{defaultColor:"divider"}),ve("thickness","Track thickness",{default:t?8:12,min:2,max:80})]),we([_e("roundedEnds","Rounded ends",{default:!0}),...e?[ve("endRadius","Corner radius",{default:Zt.endRadius,min:0})]:[]]),we([ve("scale","Gauge scale",{min:.25,max:6,step:.05,helper:t?"Compact uses 1 unless set":"Empty = fit the card width"}),ve("padding","Card padding",{min:0,unit:"px"})]),xe("backgroundColor","Card background",{defaultColor:"card"})]),Ge=[{name:"tap_action",label:"Tap behavior",selector:{ui_action:{actions:Pe,default_action:"more-info"}},context:{entity_id:"entity"}},{name:"hold_action",label:"Hold behavior",selector:{ui_action:{actions:Pe,default_action:"none"}},context:{entity_id:"entity"}},{name:"double_tap_action",label:"Double tap behavior",selector:{ui_action:{actions:Pe,default_action:"none"}},context:{entity_id:"entity"}}],Ze=Ce((t,e)=>[{name:"entity",label:"Entity",required:!0,selector:{entity:{domain:Se}}},we([be("name","Name",{default:e}),be("unit","Unit",{helper:"Overrides the entity unit"})]),we([ve("min","Minimum",{default:0}),ve("max","Maximum",{default:Dt})]),we([ye("orientation","Orientation",Ae,{default:"horizontal"}),...t?[ve("height","Gauge height",{default:250,min:40,unit:"px"})]:[]]),we([_e("show_name","Show name",{default:!0}),_e("condensed","Compact")])]),qe=Ce((t,e)=>[we([ve("from","From"),ve("to","To")],"60px"),we([xe("color","Color"),ye("style","Style",ze,{default:"fill"})]),xe("cardBackgroundColor","Card tint while active",{helper:"Theme colors give a soft tint. Custom colors are used as entered."}),xe("headerTextColor","Name color while active"),_e("notify_enabled","Send a notification",{helper:"Sent by this browser when the value enters the range while the dashboard is open."}),...t?[{name:"notify_service",label:"Notify action",default:Oe,selector:{select:{mode:"dropdown",custom_value:!0,options:e.map(t=>({value:t,label:t}))}}},be("notify_title","Title",{helper:"Defaults to the gauge name"}),be("notify_message","Message",{helper:"Defaults to the current value and range"})]:[]]),Je=t=>null==t||""===t;function Xe(t,e,i){if(0===e.length)return i;const[n,...o]=e,s=t,r=Xe(s[n]??{},o,i),a={...s},l=null!==r&&"object"==typeof r&&!Array.isArray(r)&&0===Object.keys(r).length;return void 0===r||l?delete a[n]:a[n]=r,a}function Ye(t,e){let i=t;for(const t of e)i=i?.[t];return i??{}}function Ke(t,e){const i={};for(const n of new Set([...Object.keys(t),...Object.keys(e)]))t[n]!==e[n]&&(i[n]=t[n]);return i}class Qe extends ct{constructor(){super(...arguments),this._formState=customElements.get("ha-form")?"ready":"loading",this._open=new Set,this._hexCache=new Map,this._computeLabel=t=>t.label??t.name,this._computeHelper=t=>t.helper,this._notifyActions=Ce(t=>[Oe,...Object.keys(t?.notify??{}).sort().map(t=>`notify.${t}`)])}setConfig(t){this._config=t}connectedCallback(){super.connectedCallback(),this._hexCache.clear(),"ready"!==this._formState&&this._loadForm()}async _loadForm(){if(!customElements.get("ha-form")){try{const t=await(window.loadCardHelpers?.());for(const e of["entity","tile"]){if(customElements.get("ha-form"))break;const i=await(t?.createCardElement({type:e,entity:"sun.sun"}));await(i?.constructor?.getConfigElement?.())}}catch(t){}await Promise.race([customElements.whenDefined("ha-form"),new Promise(t=>setTimeout(t,4e3))])}this._formState=customElements.get("ha-form")?"ready":"failed"}_commit(t){this._config=t,Ft(this,"config-changed",{config:t})}_formChanged(t,e,i,n,o){if(t.stopPropagation(),!this._config)return;const s=Ke(t.detail.value,n);if(0===Object.keys(s).length)return;const r={...Ye(this._config,e)},a=new Map(function(t){return t.flatMap(t=>"type"in t?[...t.schema]:[t])}(i).map(t=>[t.name,t]));o?o(r,s):((t,e)=>{for(const[i,n]of Object.entries(e)){const e=a.get(i),o=!!e&&("boolean"in e.selector||"select"in e.selector);Je(n)||o&&n===e.default?delete t[i]:t[i]=n}})(r,s),this._commit(Xe(this._config,e,r))}_renderForm(t,e,i,n){return I`
      <ha-form
        .hass=${this.hass}
        .data=${i}
        .schema=${e}
        .computeLabel=${this._computeLabel}
        .computeHelper=${this._computeHelper}
        @value-changed=${o=>this._formChanged(o,t,e,i,n)}
      ></ha-form>
    `}_assign(t,e,i={}){for(const[n,o]of Object.entries(e))Je(o)||n in i&&i[n]===o?delete t[n]:t[n]=o}render(){const t=this._config;if(!t||!this.hass)return Z;if("loading"===this._formState)return I`<div class="notice">Loading editor…</div>`;if("failed"===this._formState)return I`
        <div class="notice error">
          The visual editor could not load Home Assistant's form components. Use the code editor to edit
          this card, or reload the page and try again.
        </div>
      `;const e=t.segments??[],i=t.warnings??[],n=t.dial?.style??Wt.style,o=t.history??{},s=this._valuePosition();return I`
      <div class="editor">
        ${this._renderGeneral(t)}
        ${this._renderSection("indicator","M12 9C10.7 9 9.6 9.8 9.2 11H6.8C6.4 9.8 5.3 9 4 9C2.3 9 1 10.3 1 12S2.3 15 4 15C5.3 15 6.4 14.2 6.8 13H9.2C9.6 14.2 10.7 15 12 15S14.4 14.2 14.8 13H17.2C17.6 14.2 18.7 15 20 15C21.7 15 23 13.7 23 12S21.7 9 20 9C18.7 9 17.6 9.8 17.2 11H14.8C14.4 9.8 13.3 9 12 9M3 12C3 11.4 3.4 11 4 11S5 11.4 5 12 4.6 13 4 13 3 12.6 3 12M21 12C21 12.6 20.6 13 20 13S19 12.6 19 12 19.4 11 20 11 21 11.4 21 12Z","Indicator",Fe(ke,n),()=>this._renderIndicator(t,n))}
        ${this._renderSection("value","M4,17V9H2V7H6V17H4M22,15C22,16.11 21.1,17 20,17H16V15H20V13H18V11H20V9H16V7H20A2,2 0 0,1 22,9V10.5A1.5,1.5 0 0,1 20.5,12A1.5,1.5 0 0,1 22,13.5V15M14,15V17H8V13C8,11.89 8.9,11 10,11H12V9H8V7H12A2,2 0 0,1 14,9V11C14,12.11 13.1,13 12,13H10V15H14Z","Value","none"===s?"Hidden":Fe(He,s),()=>this._renderValue(t))}
        ${this._renderSection("segments","M21 4H3C2.45 4 2 4.45 2 5V19C2 19.55 2.45 20 3 20H21C21.55 20 22 19.55 22 19V5C22 4.45 21.55 4 21 4M8 18H4V6H8V18M14 18H10V6H14V18M20 18H16V6H20V18Z","Colored segments",e.length?`${e.length}`:"None",()=>this._renderSegments(t,e))}
        ${this._renderSection("scale","M3,5V21H9V19.5H7V18H9V16.5H5V15H9V13.5H7V12H9V10.5H5V9H9V5H10.5V9H12V7H13.5V9H15V5H16.5V9H18V7H19.5V9H21V3H5A2,2 0 0,0 3,5M6,7A1,1 0 0,1 5,6A1,1 0 0,1 6,5A1,1 0 0,1 7,6A1,1 0 0,1 6,7Z","Scale",this._scaleSummary(t),()=>this._renderScale(t))}
        ${this._renderSection("warnings","M12,2L1,21H23M12,6L19.53,19H4.47M11,10V14H13V10M11,16V18H13V16","Warning ranges",i.length?`${i.length}`:"None",()=>this._renderWarnings(t,i))}
        ${this._renderSection("history","M13.5,8H12V13L16.28,15.54L17,14.33L13.5,12.25V8M13,3A9,9 0 0,0 4,12H1L4.96,16.03L9,12H6A7,7 0 0,1 13,5A7,7 0 0,1 20,12A7,7 0 0,1 13,19C11.07,19 9.32,18.21 8.06,16.94L6.64,18.36C8.27,20 10.5,21 13,21A9,9 0 0,0 22,12A9,9 0 0,0 13,3","History",o.enabled?`${Fe(Ve,o.mode??Gt.mode)} · ${o.hours??Gt.hours} h`:"Off",()=>this._renderHistory(t))}
        ${this._renderSection("appearance",St,"Appearance","",()=>this._renderAppearance(t))}
        ${this._renderSection("interactions","M10,9A1,1 0 0,1 11,8A1,1 0 0,1 12,9V13.47L13.21,13.6L18.15,15.79C18.68,16.03 19,16.56 19,17.14V21.5C18.97,22.32 18.32,22.97 17.5,23H11C10.62,23 10.26,22.85 10,22.57L5.1,18.37L5.84,17.6C6.03,17.39 6.3,17.28 6.58,17.28H6.8L10,19V9M11,5A4,4 0 0,1 15,9C15,10.5 14.2,11.77 13,12.46V11.24C13.61,10.69 14,9.89 14,9A3,3 0 0,0 11,6A3,3 0 0,0 8,9C8,9.89 8.39,10.69 9,11.24V12.46C7.8,11.77 7,10.5 7,9A4,4 0 0,1 11,5Z","Interactions","",()=>this._renderForm([],Ge,{entity:t.entity,tap_action:t.tap_action,hold_action:t.hold_action,double_tap_action:t.double_tap_action}))}
      </div>
    `}_renderSection(t,e,i,n,o){const s=this._open.has(t);return I`
      <details class="section" ?open=${s} @toggle=${e=>this._toggled(e,t)}>
        <summary>
          <ha-svg-icon class="leading" .path=${e}></ha-svg-icon>
          <span class="title">${i}</span>
          ${n?I`<span class="summary">${n}</span>`:Z}
          <ha-svg-icon class="chevron" .path=${wt}></ha-svg-icon>
        </summary>
        ${s?I`<div class="section-body">${o()}</div>`:Z}
      </details>
    `}_toggled(t,e){const i=t.currentTarget.open;if(i===this._open.has(e))return;const n=new Set(this._open);i?n.add(e):n.delete(e),this._open=n}_renderGeneral(t){const e="vertical"===t.orientation,i=this.hass.states[t.entity]?.attributes.friendly_name??"",n=Ze(e,i),o={entity:t.entity,name:"string"==typeof t.name?t.name:void 0,unit:t.unit,min:t.min,max:t.max,orientation:t.orientation??"horizontal",height:t.height,show_name:!1!==t.show_name&&!1!==t.name,condensed:!0===t.condensed};return this._renderForm([],n,o,(t,e)=>{const{show_name:i,...n}=e;this._assign(t,n,{orientation:"horizontal",condensed:!1}),!0===i?(delete t.show_name,!1===t.name&&delete t.name):!1===i&&(t.show_name=!1)})}_renderIndicator(t,e){const i=t.dial??{},n="segment"===i.color,o={style:e,color_mode:n?"segment":"fixed",color:n?void 0:i.color,size:i.size,length:i.length};return I`
      <div class="forms">
        ${this._renderForm(["dial"],Ue(e,!n),o,(t,e)=>{const{color_mode:i,...n}=e;this._assign(t,n,{style:Wt.style}),"segment"===i?t.color="segment":"fixed"===i&&delete t.color})}
        ${n&&!(t.segments??[]).length?I`<div class="hint">Add colored segments below for the indicator to pick its color from.</div>`:Z}
        ${"bar-fill"===e?this._renderForm([],De,{start_at_zero:!0===t.start_at_zero}):Z}
      </div>
    `}_valuePosition(){const t=this._config?.dial??{};return!1===t.showValue||"inside"===t.valuePosition?"none":t.valuePosition&&"above"!==t.valuePosition?t.valuePosition:"right"}_renderValue(t){const e=t.dial??{},i=this._valuePosition(),n={showValue:"none"!==i,valuePosition:"none"===i?"right":i,valueFontSize:e.valueFontSize,valueColor:e.valueColor};return this._renderForm(["dial"],Ne,n,(t,e)=>{const{showValue:i,...n}=e;this._assign(t,n,{valuePosition:Wt.valuePosition}),!0===i?(delete t.showValue,"inside"===t.valuePosition&&delete t.valuePosition):!1===i&&(t.showValue=!1)})}_range(){const t=Mt(this._config?.min,0),e=Mt(this._config?.max,Dt);return{min:t,max:e,range:Math.max(0,e-t)}}_snap(t){const{range:e}=this._range(),i=zt(e)/10;return i>0?Number((Math.round(t/i)*i).toFixed(Et(i))):t}_hex(t){const e=t??"";return this._hexCache.has(e)||this._hexCache.set(e,function(t,e){if(!t)return;const i=/^#([0-9a-f]{6})([0-9a-f]{2})?$/i.exec(t);if(i)return`#${i[1].toLowerCase()}`;const n=document.createElement("span");n.style.display="none",n.style.color=Tt(t),(e.shadowRoot??e).appendChild(n);const o=getComputedStyle(n).color;n.remove();const s=/^rgba?\(\s*(\d+)[,\s]+(\d+)[,\s]+(\d+)/.exec(o);return s?"#"+s.slice(1,4).map(t=>Number(t).toString(16).padStart(2,"0")).join(""):void 0}(t,this)),this._hexCache.get(e)??"#808080"}_renderSwatch(t,e){return I`
      <label class="swatch" style=${xt({background:Tt(t,"transparent")})} title="Pick a custom color">
        <input
          type="color"
          aria-label="Pick a custom color"
          .value=${this._hex(t)}
          @input=${t=>e(t.target.value)}
          @click=${t=>t.stopPropagation()}
        />
      </label>
    `}_renderColorButton(t,e){return I`
      <label class="icon-button color-button" title="Pick a custom color">
        <ha-svg-icon .path=${St}></ha-svg-icon>
        <input
          type="color"
          aria-label="Pick a custom color"
          .value=${this._hex(t)}
          @input=${t=>e(t.target.value)}
        />
      </label>
    `}_renderRangeStrip(t){const{min:e,range:i}=this._range();return I`
      <div class="strip" aria-hidden="true">
        ${i>0?t.map(t=>{const n=Math.max(0,Math.min(1,(Math.min(t.from,t.to)-e)/i)),o=Math.max(0,Math.min(1,(Math.max(t.from,t.to)-e)/i));return I`<span
                style=${xt({left:100*n+"%",width:100*(o-n)+"%",background:Tt(t.color)})}
              ></span>`}):Z}
      </div>
    `}_renderSegments(t,e){const i=t.display??{},n=100*("bar-fill"===(t.dial?.style??Wt.style)?.3:1),{min:o,max:s}=this._range(),r=(i,n)=>this._commit(Xe(t,["segments"],this._replace(e,i,n)));return I`
      <div class="forms">
        ${e.length?I`
              <div>
                ${this._renderRangeStrip(e)}
                <div class="strip-ends"><span>${o}</span><span>${s}</span></div>
              </div>
              <div class="list segments">
                ${e.map((i,n)=>I`
                    <div class="segment" role="group" aria-label=${`Segment ${this._rangeLabel(i)}`}>
                      <div class="segment-range">
                        ${this._renderItemForm(je,i,t=>r(n,t))}
                      </div>
                      <div class="segment-color">
                        ${this._renderItemForm(Le,i,t=>r(n,t))}
                        ${this._renderColorButton(i.color,t=>r(n,{...i,color:t}))}
                        ${this._renderIconButton(Ct,"Remove segment",()=>this._commit(Xe(t,["segments"],this._without(e,n))))}
                      </div>
                    </div>
                  `)}
              </div>
            `:I`<div class="hint">
              Segments color parts of the gauge, for example green, yellow and red zones.
            </div>`}
        <div class="actions">
          ${this._renderButton(At,"Add segment",()=>this._addSegment())}
          ${0===e.length?this._renderButton(void 0,"Green · yellow · red",()=>this._addZones(),!0):Z}
        </div>
        ${e.length?this._renderForm(["display"],Be(n),{segmentFill:i.segmentFill??Zt.segmentFill,segment_opacity:void 0===i.segmentOpacity||null===i.segmentOpacity?void 0:Math.round(100*Mt(i.segmentOpacity,1))},(t,e)=>{const{segment_opacity:i,...o}=e;this._assign(t,o,{segmentFill:Zt.segmentFill}),"segment_opacity"in e&&(Je(i)||i===n?delete t.segmentOpacity:t.segmentOpacity=Number(i)/100)}):Z}
      </div>
    `}_rangeLabel(t){return`${t.from??"…"} – ${t.to??"…"}`}_replace(t,e,i){const n=[...t];return n[e]=i,n}_without(t,e){const i=t.filter((t,i)=>i!==e);return i.length?i:void 0}_renderItemForm(t,e,i,n){const o=n?.data??e;return I`
      <ha-form
        .hass=${this.hass}
        .data=${o}
        .schema=${t}
        .computeLabel=${this._computeLabel}
        .computeHelper=${this._computeHelper}
        @value-changed=${t=>{t.stopPropagation();const s=Ke(t.detail.value,o);if(0===Object.keys(s).length)return;const r={...e};n?n.apply(r,s):this._assign(r,s),i(r)}}
      ></ha-form>
    `}_addSegment(){const t=this._config,e=t.segments??[],{min:i,max:n,range:o}=this._range(),s=e[e.length-1];let r=s?Mt(s.to,i):i;r>=n&&(r=i);const a=n-r,l=0===e.length||a<=.2*o?n:this._snap(r+a/2),c=qt[e.length%qt.length];this._commit(Xe(t,["segments"],[...e,{from:r,to:l>r?l:n,color:c}]))}_addZones(){const{min:t,max:e,range:i}=this._range(),n=this._snap(t+i/3),o=this._snap(t+2*i/3);this._commit(Xe(this._config,["segments"],[{from:t,to:n,color:"green"},{from:n,to:o,color:"yellow"},{from:o,to:e,color:"red"}]))}_scaleSummary(t){const e=t.ticks?.major?.interval;return Je(e)?"Automatic":Number(e)>0?`Every ${e}`:"Hidden"}_renderScale(t){const e=t.ticks?.major??{},i=t.ticks?.minor??{},n=!0===t.condensed,o=!1!==e.labels;return I`
      <div class="forms">
        ${n?I`<div class="hint">Compact mode uses fixed tick lengths and label size.</div>`:Z}
        <div class="subheading">Major ticks</div>
        ${this._renderForm(["ticks","major"],Re(n,o),{interval:e.interval,size:e.size,width:e.width,color:e.color,labels:o,labelFontSize:e.labelFontSize,labelSuffix:e.labelSuffix,labelColor:e.labelColor})}
        <div class="subheading">Minor ticks</div>
        ${this._renderForm(["ticks","minor"],Te(n),{count:i.count,size:i.size,width:i.width,color:i.color})}
      </div>
    `}_renderWarnings(t,e){const i=(i,n)=>this._commit(Xe(t,["warnings"],this._replace(e,i,n)));return I`
      <div class="forms">
        ${e.length?I`
              <div class="list">
                ${e.map((t,e)=>{const n=`warning-${e}`,o=this._open.has(n),s=t.notification,r={from:t.from,to:t.to,color:t.color,style:t.style??"fill",cardBackgroundColor:t.cardBackgroundColor,headerTextColor:t.headerTextColor,notify_enabled:!0===s?.enabled,notify_service:s?.service??Oe,notify_title:s?.title,notify_message:s?.message};return I`
                    <details class="item" ?open=${o} @toggle=${t=>this._toggled(t,n)}>
                      <summary class="item-header">
                        ${this._renderSwatch(t.color,n=>i(e,{...t,color:n}))}
                        <span class="item-title">${this._rangeLabel(t)}</span>
                        <span class="summary">${Fe(ze,t.style??"fill")}</span>
                        ${s?.enabled?I`<ha-svg-icon class="flag" .path=${"M10 21H14C14 22.1 13.1 23 12 23S10 22.1 10 21M21 19V20H3V19L5 17V11C5 7.9 7 5.2 10 4.3V4C10 2.9 10.9 2 12 2S14 2.9 14 4V4.3C17 5.2 19 7.9 19 11V17L21 19M17 11C17 8.2 14.8 6 12 6S7 8.2 7 11V18H17V11Z"}></ha-svg-icon>`:Z}
                        ${this._renderIconButton(Ct,"Remove warning range",()=>this._removeWarning(e))}
                        <ha-svg-icon class="chevron" .path=${wt}></ha-svg-icon>
                      </summary>
                      ${o?I`<div class="item-body">
                            ${this._renderItemForm(qe(r.notify_enabled,this._notifyActions(this.hass.services)),t,t=>i(e,t),{data:r,apply:(t,e)=>this._applyWarning(t,e)})}
                          </div>`:Z}
                    </details>
                  `})}
              </div>
            `:I`<div class="hint">
              Warning ranges overlay part of the gauge and can tint the card or send a notification while
              the value is inside them.
            </div>`}
        <div class="actions">${this._renderButton(At,"Add warning range",()=>this._addWarning())}</div>
      </div>
    `}_applyWarning(t,e){const i={},n={};for(const[t,o]of Object.entries(e))t.startsWith("notify_")?n[t.slice(7)]=o:i[t]=o;if(this._assign(t,i,{style:"fill"}),0===Object.keys(n).length)return;if(!1===n.enabled)return void delete t.notification;const o={...t.notification};this._assign(o,n,{service:Oe}),o.enabled=!0,t.notification=o}_addWarning(){const t=this._config,e=t.warnings??[],{min:i,max:n,range:o}=this._range(),s=this._snap(i+.8*o);this._open=new Set([...this._open,`warning-${e.length}`]),this._commit(Xe(t,["warnings"],[...e,{from:s,to:n,color:"red",style:"hatch"}]))}_removeWarning(t){const e=this._config,i=e.warnings??[];this._open=new Set([...this._open].filter(t=>!t.startsWith("warning-"))),this._commit(Xe(e,["warnings"],this._without(i,t)))}_renderHistory(t){const e=t.history??{},i=!0===e.enabled,n=e.mode??Gt.mode;return I`
      <div class="forms">
        ${this._renderForm(["history"],Ie(i,n),{enabled:i,mode:n,hours:e.hours,minColor:e.minColor,maxColor:e.maxColor,avgColor:e.avgColor,dotColor:e.dotColor,dotSize:e.dotSize})}
        ${i&&"average"===n?I`<div class="hint">Readings of exactly 0 are left out of the average.</div>`:Z}
      </div>
    `}_renderAppearance(t){const e=t.display??{},i=!1!==e.roundedEnds,n=e.backgroundColor;return this._renderForm(["display"],We(!0===t.condensed,i),{trackColor:e.trackColor,thickness:e.thickness,roundedEnds:i,endRadius:e.endRadius??e.borderRadius,scale:e.scale,padding:e.padding,backgroundColor:"none"===n?void 0:n},(t,e)=>{this._assign(t,e,{roundedEnds:!0}),"endRadius"in e&&delete t.borderRadius})}_renderButton(t,e,i,n=!1){return I`
      <button type="button" class="button ${n?"plain":""}" @click=${i}>
        ${t?I`<ha-svg-icon .path=${t}></ha-svg-icon>`:Z}
        <span>${e}</span>
      </button>
    `}_renderIconButton(t,e,i){return I`
      <button
        type="button"
        class="icon-button"
        title=${e}
        aria-label=${e}
        @click=${t=>{t.preventDefault(),t.stopPropagation(),i()}}
      >
        <ha-svg-icon .path=${t}></ha-svg-icon>
      </button>
    `}static{this.styles=r`
    :host {
      display: block;
    }

    .editor,
    .forms {
      display: flex;
      flex-direction: column;
      gap: var(--ha-space-6, 24px);
    }

    .editor {
      gap: var(--ha-space-4, 16px);
    }

    ha-form {
      display: block;
    }

    .notice {
      padding: 16px;
      color: var(--secondary-text-color);
    }

    .notice.error {
      color: var(--error-color, #db4437);
    }

    /* ---- Collapsible sections (same look as Home Assistant's expansion panels) ---- */

    details {
      border: 1px solid var(--divider-color);
      border-radius: var(--ha-border-radius-md, 8px);
    }

    summary {
      display: flex;
      align-items: center;
      gap: 12px;
      min-height: 48px;
      padding: 0 12px;
      cursor: pointer;
      user-select: none;
      list-style: none;
      border-radius: inherit;
      color: var(--primary-text-color);
    }

    summary::-webkit-details-marker {
      display: none;
    }

    summary:focus-visible {
      outline: 2px solid var(--primary-color);
      outline-offset: -2px;
    }

    summary .leading,
    summary .chevron,
    summary .flag {
      flex: none;
      color: var(--secondary-text-color);
    }

    summary .flag {
      --mdc-icon-size: 18px;
    }

    summary .title {
      flex: 1;
      min-width: 0;
      font-weight: var(--ha-font-weight-medium, 500);
    }

    summary .summary,
    .item-header .summary {
      flex: none;
      max-width: 50%;
      overflow: hidden;
      white-space: nowrap;
      text-overflow: ellipsis;
      color: var(--secondary-text-color);
      font-size: var(--ha-font-size-s, 12px);
    }

    .chevron {
      transition: transform 0.2s ease;
    }

    details[open] > summary .chevron {
      transform: rotate(180deg);
    }

    .section-body {
      padding: 12px;
    }

    .subheading {
      margin-bottom: -12px;
      color: var(--secondary-text-color);
      font-size: var(--ha-font-size-s, 12px);
      font-weight: var(--ha-font-weight-medium, 500);
      letter-spacing: 0.06em;
      text-transform: uppercase;
    }

    .hint {
      color: var(--secondary-text-color);
      font-size: var(--ha-font-size-s, 12px);
      line-height: 1.4;
    }

    .forms > .hint {
      margin-top: -12px;
    }

    .forms > .hint:first-child {
      margin-top: 0;
    }

    /* ---- Lists (segments, warning ranges) ---- */

    .list {
      display: flex;
      flex-direction: column;
      gap: 8px;
    }

    .item {
      border: 1px solid var(--divider-color);
      border-radius: var(--ha-border-radius-md, 8px);
    }

    .segment,
    .segment-range,
    .segment-color {
      display: flex;
      align-items: center;
      gap: 8px;
      min-width: 0;
    }

    /* One line where there is room, range above color where there is not. */
    .segment {
      flex-wrap: wrap;
      row-gap: 4px;
    }

    .list.segments {
      gap: 12px;
    }

    .segment-range {
      flex: 1 1 150px;
    }

    .segment-color {
      flex: 1.3 1 240px;
      gap: 0;
    }

    .segment-color ha-form {
      margin-inline-end: 4px;
    }

    .segment ha-form {
      flex: 1;
      min-width: 0;
    }

    .item-header {
      display: flex;
      align-items: center;
      gap: 12px;
      min-height: 44px;
    }

    summary.item-header {
      padding: 0 4px 0 12px;
    }

    .item-title {
      flex: 1;
      min-width: 0;
      overflow: hidden;
      white-space: nowrap;
      text-overflow: ellipsis;
      font-weight: var(--ha-font-weight-medium, 500);
      font-variant-numeric: tabular-nums;
    }

    .item-body {
      padding: 4px 12px 12px;
    }

    .swatch {
      position: relative;
      flex: none;
      width: 24px;
      height: 24px;
      border-radius: 50%;
      border: 1px solid var(--outline-color, var(--divider-color));
      box-sizing: border-box;
      cursor: pointer;
      overflow: hidden;
    }

    .swatch:focus-within {
      outline: 2px solid var(--primary-color);
      outline-offset: 2px;
    }

    .swatch input,
    .color-button input {
      position: absolute;
      inset: 0;
      width: 100%;
      height: 100%;
      margin: 0;
      padding: 0;
      border: 0;
      opacity: 0;
      cursor: pointer;
    }

    .strip {
      position: relative;
      height: 10px;
      overflow: hidden;
      border-radius: 5px;
      background: var(--divider-color);
    }

    .strip span {
      position: absolute;
      top: 0;
      bottom: 0;
    }

    .strip-ends {
      display: flex;
      justify-content: space-between;
      margin-top: 4px;
      color: var(--secondary-text-color);
      font-size: var(--ha-font-size-s, 12px);
      font-variant-numeric: tabular-nums;
    }

    /* ---- Buttons ---- */

    .actions {
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
    }

    .list + .actions,
    .forms > .hint + .actions {
      margin-top: -12px;
    }

    button {
      font: inherit;
      cursor: pointer;
      border: 0;
      -webkit-tap-highlight-color: transparent;
    }

    .button {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      height: 36px;
      padding: 0 16px 0 12px;
      border-radius: 18px;
      color: var(--primary-color);
      background: color-mix(in srgb, var(--primary-color) 14%, transparent);
      font-size: var(--ha-font-size-m, 14px);
      font-weight: var(--ha-font-weight-medium, 500);
      transition: background-color 0.15s ease;
    }

    .button.plain {
      padding: 0 16px;
      color: var(--primary-text-color);
      background: color-mix(in srgb, var(--primary-text-color) 8%, transparent);
    }

    .button:hover {
      background: color-mix(in srgb, var(--primary-color) 22%, transparent);
    }

    .button.plain:hover {
      background: color-mix(in srgb, var(--primary-text-color) 14%, transparent);
    }

    .button ha-svg-icon {
      --mdc-icon-size: 20px;
    }

    .icon-button {
      flex: none;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: 36px;
      height: 36px;
      border-radius: 50%;
      color: var(--secondary-text-color);
      background: transparent;
      transition: background-color 0.15s ease;
    }

    .icon-button:hover {
      color: var(--error-color, #db4437);
      background: color-mix(in srgb, var(--error-color, #db4437) 12%, transparent);
    }

    .color-button {
      position: relative;
      overflow: hidden;
      cursor: pointer;
    }

    .color-button:hover {
      color: var(--primary-color);
      background: color-mix(in srgb, var(--primary-color) 12%, transparent);
    }

    .color-button:focus-within {
      outline: 2px solid var(--primary-color);
      outline-offset: 2px;
    }

    .button:focus-visible,
    .icon-button:focus-visible {
      outline: 2px solid var(--primary-color);
      outline-offset: 2px;
    }

    .icon-button ha-svg-icon {
      --mdc-icon-size: 20px;
    }
  `}}t([pt({attribute:!1})],Qe.prototype,"hass",void 0),t([mt()],Qe.prototype,"_config",void 0),t([mt()],Qe.prototype,"_formState",void 0),t([mt()],Qe.prototype,"_open",void 0),customElements.get(Ut)||customElements.define(Ut,Qe);var ti=Object.freeze({__proto__:null,LinearGaugeCardEditor:Qe});export{ge as LinearGaugeCard};
