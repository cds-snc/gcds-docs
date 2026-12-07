/*!
 * @gcds-core/components v1.7.1 (2026-11-16)
 * https://design-system.canada.ca/
 * (c) Canadian Digital Service - Service numérique canadien
 * @license MIT
 */
import { Host, h, } from "@stencil/core";
import { assignLanguage, observerConfig, emitEvent } from "../../utils/utils";
import I18N from "./i18n/i18n";
import { constructHref, constructClasses } from "./utils/render";
/**
 * Pagination is a division of content into multiple linked pages.
 */
export class GcdsPagination {
    constructor() {
        this.listitems = [];
        this.mobilePrevNext = [];
        /*
         * Props
         */
        /**
         * Determines the pagination display style.
         */
        this.display = 'list';
    }
    watchTotalPages() {
        if (this.display == 'list') {
            this.configureListPagination();
        }
    }
    watchCurrentPage(newValue) {
        this.currentStep = newValue;
    }
    /**
     * Convert url prop to object
     * (Object props get treated as string when using Stencil components without a framework)
     */
    urlChanged(newUrl) {
        if (typeof newUrl == 'string') {
            this.urlObject = JSON.parse(newUrl);
        }
        else if (typeof newUrl == 'object') {
            this.urlObject = newUrl;
        }
    }
    watchLang() {
        if (this.display == 'list') {
            this.configureListPagination();
        }
    }
    /**
     * Function to constuct <li> and <a> tags for display="list" pagination
     */
    configurePaginationStep(page, end, mobile) {
        const href = this.urlObject
            ? constructHref(this.urlObject, page, end)
            : 'javascript:void(0)';
        const linkAttrs = {
            'href': href,
            'tabindex': 0,
            'aria-label': !end
                ? I18N[this.lang].pageNumberOf
                    .replace('{#}', page)
                    .replace('{total}', this.totalPages)
                    .replace('{label}', this.label)
                : end == 'next'
                    ? `${I18N[this.lang].nextPage}: ${I18N[this.lang].pageNumberOf
                        .replace('{#}', ++page)
                        .replace('{total}', this.totalPages)
                        .replace('{label}', this.label)}`
                    : `${I18N[this.lang].previousPage}: ${I18N[this.lang].pageNumberOf
                        .replace('{#}', --page)
                        .replace('{total}', this.totalPages)
                        .replace('{label}', this.label)}`,
            'onBlur': () => this.gcdsBlur.emit(),
            'onFocus': () => this.gcdsFocus.emit(),
            'onClick': e => emitEvent(e, this.gcdsClick, { page: page, href }),
        };
        if (page == this.currentPage && !end) {
            linkAttrs['aria-current'] = 'page';
        }
        if (end) {
            return (h("li", { class: `list-btn-${end === 'next' ? 'next' : 'prev'}` }, end === 'next' ? (h("a", Object.assign({}, linkAttrs, { class: !mobile
                    ? 'gcds-pagination-end-button'
                    : 'gcds-pagination-end-button-mobile' }), h("span", null, I18N[this.lang].listNext), h("gcds-icon", { "margin-left": "150", name: "chevron-right" }))) : (h("a", Object.assign({}, linkAttrs, { class: !mobile
                    ? 'gcds-pagination-end-button'
                    : 'gcds-pagination-end-button-mobile' }), h("gcds-icon", { "margin-right": "150", name: "chevron-left" }), h("span", null, mobile
                ? I18N[this.lang].previousMobile
                : I18N[this.lang].listPrevious)))));
        }
        else {
            return (h("li", { class: page != 1 && page != this.totalPages
                    ? constructClasses(page, this.currentPage, this.totalPages)
                    : '' }, h("a", Object.assign({}, linkAttrs), page)));
        }
    }
    /**
     * Function to render the right steps for display="list" pagination
     */
    configureListPagination() {
        this.listitems = [];
        this.mobilePrevNext = [];
        // Add "previous" button if not on first page
        if (this.currentPage != 1) {
            this.listitems.push(this.configurePaginationStep(this.currentPage, 'previous'));
            this.mobilePrevNext.push(this.configurePaginationStep(this.currentPage, 'previous', true));
        }
        // Flags to see if ellipses have been rendered
        let previousEllipses = false;
        let nextEllipses = false;
        for (let i = 1; i <= this.totalPages; i++) {
            // === Conditions for showing page numbers ===
            const alwaysRender = i === 1 ||
                i === this.totalPages ||
                i === this.currentPage ||
                (i >= this.currentPage - 2 && i <= this.currentPage + 2) ||
                this.totalPages < 10;
            // Special cases for first few or last few pages
            const edgeRender = (this.currentPage <= 5 && i <= 7) ||
                (this.currentPage >= this.totalPages - 4 && i >= this.totalPages - 6) ||
                (this.currentPage === 5 && i === 2) ||
                (this.currentPage === this.totalPages - 4 && i === this.totalPages - 1);
            if (alwaysRender || edgeRender) {
                this.listitems.push(this.configurePaginationStep(i));
                continue;
            }
            // === Left ellipsis ===
            if (!previousEllipses && i < this.currentPage - 2) {
                this.listitems.push(h("li", { class: "list-ellipsis-left", "aria-hidden": "true" }, h("span", { class: "gcds-pagination-list-ellipses" }, "\u2026")));
                previousEllipses = true;
                continue;
            }
            // === Right ellipsis ===
            if (!nextEllipses && i > this.currentPage + 2 && i < this.totalPages) {
                this.listitems.push(h("li", { class: "list-ellipsis-right", "aria-hidden": "true" }, h("span", { class: "gcds-pagination-list-ellipses" }, "\u2026")));
                nextEllipses = true;
                continue;
            }
            // === Mobile-specific ellipses ===
            if ((i === 2 &&
                this.currentPage < 6 &&
                this.currentPage > 3 &&
                this.totalPages > 9) ||
                (i === 2 &&
                    this.totalPages < 10 &&
                    this.totalPages > 5 &&
                    this.currentPage > 3)) {
                this.listitems.push(h("li", { class: "gcds-pagination-list-mobile-ellipses", "aria-hidden": "true" }, h("span", { class: "gcds-pagination-list-ellipses" }, "\u2026")));
            }
            if ((i === this.totalPages - 1 &&
                this.currentPage > this.totalPages - 5 &&
                this.currentPage < this.totalPages - 2 &&
                this.totalPages > 9) ||
                (i === this.totalPages - 1 &&
                    this.totalPages < 10 &&
                    this.totalPages > 5 &&
                    this.currentPage < this.totalPages - 2)) {
                this.listitems.push(h("li", { class: "gcds-pagination-list-mobile-ellipses", "aria-hidden": "true" }, h("span", { class: "gcds-pagination-list-ellipses" }, "\u2026")));
            }
        }
        // Add "next" button if not on last page
        if (this.currentPage != this.totalPages) {
            this.listitems.push(this.configurePaginationStep(this.currentPage, 'next'));
            this.mobilePrevNext.push(this.configurePaginationStep(this.currentPage, 'next', true));
        }
    }
    /*
     * Observe lang attribute change
     */
    updateLang() {
        const observer = new MutationObserver(mutations => {
            if (mutations[0].oldValue != this.el.lang) {
                this.lang = this.el.lang;
            }
        });
        observer.observe(this.el, observerConfig);
    }
    async componentWillLoad() {
        // Define lang attribute
        this.lang = assignLanguage(this.el);
        this.updateLang();
        if (this.url && typeof this.url == 'string') {
            this.urlObject = JSON.parse(this.url);
        }
        else if (this.url && typeof this.url == 'object') {
            this.urlObject = this.url;
        }
        if (this.display == 'list') {
            this.configureListPagination();
        }
    }
    componentDidUpdate() {
        if (this.display == 'list') {
            this.configureListPagination();
        }
    }
    render() {
        const { display, label, previousHref, previousLabel, nextHref, nextLabel, lang, } = this;
        return (h(Host, { key: '5a22bb8478a48910d4c4704e396287597126291e', role: "navigation", "aria-label": label }, h("div", { key: 'b0a03a138b2c7b83eb77a4c05b18b80179a2ee21', class: "gcds-pagination" }, display === 'list' ? (h("div", null, h("ul", { class: "gcds-pagination-list" }, this.listitems), h("ul", { class: "gcds-pagination-list-mobile-prevnext" }, this.mobilePrevNext))) : (h("ul", { class: "gcds-pagination-simple" }, previousHref && (h("li", { class: "gcds-pagination-simple-listitem" }, h("a", { href: previousHref, tabindex: 0, "aria-label": `${I18N[lang].previousPage}${previousLabel ? `: ${previousLabel}` : ''}`, onBlur: () => this.gcdsBlur.emit(), onFocus: () => this.gcdsFocus.emit(), onClick: e => emitEvent(e, this.gcdsClick, previousHref) }, h("gcds-icon", { "margin-right": "150", name: "chevron-left", size: "h6" }), h("div", { class: "gcds-pagination-simple-text" }, I18N[lang].previous), h("span", null, previousLabel)))), nextHref && (h("li", { class: "gcds-pagination-simple-listitem" }, h("a", { href: nextHref, tabindex: 0, "aria-label": `${I18N[lang].nextPage}${nextLabel ? `: ${nextLabel}` : ''}`, onBlur: () => this.gcdsBlur.emit(), onFocus: () => this.gcdsFocus.emit(), onClick: e => emitEvent(e, this.gcdsClick, nextHref) }, h("gcds-icon", { "margin-right": "150", name: "chevron-right", size: "h6" }), h("div", { class: "gcds-pagination-simple-text" }, I18N[lang].next), h("span", null, nextLabel)))))))));
    }
    static get is() { return "gcds-pagination"; }
    static get encapsulation() { return "shadow"; }
    static get originalStyleUrls() {
        return {
            "$": ["gcds-pagination.scss"]
        };
    }
    static get styleUrls() {
        return {
            "$": ["gcds-pagination.css"]
        };
    }
    static get properties() {
        return {
            "display": {
                "type": "string",
                "mutable": false,
                "complexType": {
                    "original": "'list' | 'simple'",
                    "resolved": "\"list\" | \"simple\"",
                    "references": {}
                },
                "required": false,
                "optional": false,
                "docs": {
                    "tags": [],
                    "text": "Determines the pagination display style."
                },
                "getter": false,
                "setter": false,
                "reflect": false,
                "attribute": "display",
                "defaultValue": "'list'"
            },
            "label": {
                "type": "string",
                "mutable": false,
                "complexType": {
                    "original": "string",
                    "resolved": "string",
                    "references": {}
                },
                "required": true,
                "optional": false,
                "docs": {
                    "tags": [],
                    "text": "Navigation element label"
                },
                "getter": false,
                "setter": false,
                "reflect": false,
                "attribute": "label"
            },
            "previousHref": {
                "type": "string",
                "mutable": false,
                "complexType": {
                    "original": "string",
                    "resolved": "string",
                    "references": {}
                },
                "required": false,
                "optional": false,
                "docs": {
                    "tags": [],
                    "text": "Simple display - href for previous link"
                },
                "getter": false,
                "setter": false,
                "reflect": false,
                "attribute": "previous-href"
            },
            "previousLabel": {
                "type": "string",
                "mutable": false,
                "complexType": {
                    "original": "string",
                    "resolved": "string",
                    "references": {}
                },
                "required": false,
                "optional": false,
                "docs": {
                    "tags": [],
                    "text": "Simple display - label for previous link"
                },
                "getter": false,
                "setter": false,
                "reflect": true,
                "attribute": "previous-label"
            },
            "nextHref": {
                "type": "string",
                "mutable": false,
                "complexType": {
                    "original": "string",
                    "resolved": "string",
                    "references": {}
                },
                "required": false,
                "optional": false,
                "docs": {
                    "tags": [],
                    "text": "Simple display - href for next link"
                },
                "getter": false,
                "setter": false,
                "reflect": false,
                "attribute": "next-href"
            },
            "nextLabel": {
                "type": "string",
                "mutable": false,
                "complexType": {
                    "original": "string",
                    "resolved": "string",
                    "references": {}
                },
                "required": false,
                "optional": false,
                "docs": {
                    "tags": [],
                    "text": "Simple display - lable for next link"
                },
                "getter": false,
                "setter": false,
                "reflect": true,
                "attribute": "next-label"
            },
            "totalPages": {
                "type": "number",
                "mutable": false,
                "complexType": {
                    "original": "number",
                    "resolved": "number",
                    "references": {}
                },
                "required": false,
                "optional": false,
                "docs": {
                    "tags": [],
                    "text": "List display - Total number of pages"
                },
                "getter": false,
                "setter": false,
                "reflect": false,
                "attribute": "total-pages"
            },
            "currentPage": {
                "type": "number",
                "mutable": false,
                "complexType": {
                    "original": "number",
                    "resolved": "number",
                    "references": {}
                },
                "required": false,
                "optional": false,
                "docs": {
                    "tags": [],
                    "text": "List display - Current page number"
                },
                "getter": false,
                "setter": false,
                "reflect": true,
                "attribute": "current-page"
            },
            "url": {
                "type": "string",
                "mutable": false,
                "complexType": {
                    "original": "string | object",
                    "resolved": "object | string",
                    "references": {}
                },
                "required": false,
                "optional": false,
                "docs": {
                    "tags": [],
                    "text": "List display - URL object to create query strings and fragment on links"
                },
                "getter": false,
                "setter": false,
                "reflect": false,
                "attribute": "url"
            }
        };
    }
    static get states() {
        return {
            "currentStep": {},
            "lang": {}
        };
    }
    static get events() {
        return [{
                "method": "gcdsFocus",
                "name": "gcdsFocus",
                "bubbles": true,
                "cancelable": true,
                "composed": true,
                "docs": {
                    "tags": [],
                    "text": "Emitted when the link has focus."
                },
                "complexType": {
                    "original": "void",
                    "resolved": "void",
                    "references": {}
                }
            }, {
                "method": "gcdsBlur",
                "name": "gcdsBlur",
                "bubbles": true,
                "cancelable": true,
                "composed": true,
                "docs": {
                    "tags": [],
                    "text": "Emitted when the link loses focus."
                },
                "complexType": {
                    "original": "void",
                    "resolved": "void",
                    "references": {}
                }
            }, {
                "method": "gcdsClick",
                "name": "gcdsClick",
                "bubbles": true,
                "cancelable": true,
                "composed": true,
                "docs": {
                    "tags": [],
                    "text": "Emitted when the link has been clicked. Contains the href in event detail when using simple display,\nor an object with page and href when using list display."
                },
                "complexType": {
                    "original": "object | string",
                    "resolved": "object | string",
                    "references": {}
                }
            }];
    }
    static get elementRef() { return "el"; }
    static get watchers() {
        return [{
                "propName": "totalPages",
                "methodName": "watchTotalPages"
            }, {
                "propName": "currentPage",
                "methodName": "watchCurrentPage"
            }, {
                "propName": "url",
                "methodName": "urlChanged"
            }, {
                "propName": "lang",
                "methodName": "watchLang"
            }];
    }
}
