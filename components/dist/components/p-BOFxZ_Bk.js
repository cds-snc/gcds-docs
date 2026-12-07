/*!
 * @gcds-core/components v1.7.1 (2026-11-16)
 * https://design-system.canada.ca/
 * (c) Canadian Digital Service - Service numérique canadien
 * @license MIT
 */
import{p as t,H as s,h as e,d as a,t as c}from"./p-Du_M2ul7.js";import{d}from"./p-HXKuFtoE.js";const i=t(class extends s{constructor(t){super(),!1!==t&&this.__registerHost(),this.__attachShadow()}render(){const{hintId:t}=this;return e(a,{key:"25a3d5821435af859e29c04642bfce0909de92ff",id:`hint-${t}`},e("gcds-text",{key:"a285c7fbad21a028d9ad043d3f30189b57da7595",class:"gcds-hint","margin-bottom":"0",part:"hint"},e("slot",{key:"99d6f85ae16ce1522a41bf1ca671e454384200ec"})))}get el(){return this}static get style(){return"@layer reset,default;@layer reset{:host{display:block}:host slot{display:initial}}@layer default{:host .gcds-hint,:host gcds-text::part(text){color:var(--gcds-hint-text)}:host .gcds-hint{margin:var(--gcds-hint-margin)}}"}},[257,"gcds-hint",{hintId:[1,"hint-id"]}]);function n(){"undefined"!=typeof customElements&&["gcds-hint","gcds-text"].forEach((t=>{switch(t){case"gcds-hint":customElements.get(c(t))||customElements.define(c(t),i);break;case"gcds-text":customElements.get(c(t))||d()}}))}export{i as G,n as d}