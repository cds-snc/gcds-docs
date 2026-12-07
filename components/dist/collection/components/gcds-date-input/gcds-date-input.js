/*!
 * @gcds-core/components v1.7.1 (2026-11-16)
 * https://design-system.canada.ca/
 * (c) Canadian Digital Service - Service numérique canadien
 * @license MIT
 */
import { Host, h, } from "@stencil/core";
import { assignLanguage, observerConfig, isValidDate, logError, handleValidationResult, } from "../../utils/utils";
import { defaultValidator, getValidator, requiredValidator, } from "../../validators";
import i18n from "./i18n/i18n";
import { getDateInputError } from "../../validators/input-validators/input-validators";
/**
 * A date input is a space to enter a known date.
 */
export class GcdsDateInput {
    constructor() {
        // Array to store which native HTML errors are happening on the input
        this.htmlValidationErrors = [];
        this._validator = defaultValidator;
        /**
         * Specifies if a form field is required or not.
         */
        this.required = false;
        /**
         * Specifies if the date input is disabled or not.
         */
        this.disabled = false;
        /**
         * Set event to call validator
         */
        this.validateOn = 'blur';
        /**
         * States
         */
        /**
         * State to track individual month value
         */
        this.monthValue = '';
        /**
         * State to track individual month value
         */
        this.dayValue = '';
        /**
         * State to track individual month value
         */
        this.yearValue = '';
        /**
         * Specifies if the date input is invalid.
         */
        this.hasError = {
            day: false,
            month: false,
            year: false,
        };
        /**
         * State to track validation on properties
         * Contains a list of properties that have an error associated with them
         */
        this.errors = [];
        this.onBlur = () => {
            if (this.validateOn == 'blur') {
                this.validate();
            }
        };
        /*
         * Block non-numeric keys in year and day inputs
         * This replicates how a number input would function
         */
        this.blockInvalidKeys = (ev) => {
            const allowed = [
                'Backspace',
                'Delete',
                'ArrowLeft',
                'ArrowRight',
                'Tab',
                'Home',
                'End',
            ];
            if (allowed.includes(ev.key))
                return;
            if (!/^\d$/.test(ev.key)) {
                ev.preventDefault();
            }
        };
        /*
         * Handle input event to update state
         */
        this.handleInput = (e, type) => {
            const val = e.target && e.target.value;
            if (type === 'year') {
                this.yearValue = val;
            }
            else if (type === 'month') {
                this.monthValue = val;
            }
            else if (type === 'day') {
                this.dayValue = val;
            }
            this.setValue();
            if (e.type === 'change') {
                const changeEvt = new e.constructor(e.type, e);
                this.el.dispatchEvent(changeEvt);
            }
        };
    }
    validateName() {
        if (!this.name) {
            this.errors.push('name');
        }
        else if (this.errors.includes('name')) {
            this.errors.splice(this.errors.indexOf('name'), 1);
        }
    }
    validateLegend() {
        if (!this.legend) {
            this.errors.push('legend');
        }
        else if (this.errors.includes('legend')) {
            this.errors.splice(this.errors.indexOf('legend'), 1);
        }
    }
    validateFormat() {
        if (!this.format ||
            (this.format !== 'full' &&
                this.format !== 'compact' &&
                this.format !== 'iso')) {
            this.errors.push('format');
        }
        else if (this.errors.includes('format')) {
            this.errors.splice(this.errors.indexOf('format'), 1);
        }
    }
    watchValue() {
        if (this.value) {
            this.splitFormValue();
            this.internals.setFormValue(this.value);
        }
        else {
            this.yearValue = '';
            this.monthValue = '';
            this.dayValue = '';
            this.internals.setFormValue(null);
        }
        this.updateValidity();
    }
    /**
     * Read-only property of the date-input, returns a ValidityState object that represents the validity states this element is in.
     */
    get validity() {
        return this.internals.validity;
    }
    validateValidator() {
        this._validator = getValidator(this.validator);
    }
    /**
     * Call any active validators
     */
    async validate() {
        var _a, _b, _c, _d;
        const format = this.format;
        const value = format === 'full' || format === 'iso'
            ? `${this.yearValue}-${this.monthValue}-${this.dayValue}`
            : `${this.yearValue}-${this.monthValue}`;
        this.hasError = handleValidationResult(this.el, this._validator.validate(value, { params: { format } }), this.legend, this.gcdsError, this.gcdsValid, this.lang, { day: false, month: false, year: false });
        // Don't use the valueMissing and badInput errors here since they are handled by the validator above
        if (!this.internals.checkValidity() && !((_a = this.internals.validity) === null || _a === void 0 ? void 0 : _a.valueMissing) && !((_b = this.internals.validity) === null || _b === void 0 ? void 0 : _b.badInput)) {
            this.errorMessage = (_c = this.htmlValidationErrors[0]) === null || _c === void 0 ? void 0 : _c.errorMessage;
            this.hasError = Object.assign(Object.assign({}, this.hasError), (_d = this.htmlValidationErrors[0]) === null || _d === void 0 ? void 0 : _d.hasError);
        }
    }
    /**
     * Check the validity of gcds-date-input
     */
    async checkValidity() {
        return this.internals.checkValidity();
    }
    /**
     * Get validationMessage of gcds-date-input
     */
    async getValidationMessage() {
        return this.internals.validationMessage;
    }
    /*
     * Event listeners
     */
    async submitListener(e) {
        if (e.target == this.el.closest('form')) {
            if (this.validateOn && this.validateOn != 'other') {
                this.validate();
            }
            for (const key in this.hasError) {
                if (this.hasError[key] && this.validateOn != 'other') {
                    e.preventDefault();
                }
            }
        }
    }
    /*
     * Form internal functions
     */
    formResetCallback() {
        if (this.value != this.initialValue) {
            this.internals.setFormValue(this.initialValue);
            this.value = this.initialValue;
        }
    }
    formStateRestoreCallback(state) {
        this.internals.setFormValue(state);
        this.value = state;
    }
    /*
     * Combine validity states of internal form elements and validate
     * Returns combined ValidityState, array of elements with errors and error message
     */
    checkAndValidateValidity() {
        var _a, _b, _c, _d, _e, _f;
        // Order elements based on format and language
        let elements = [this.monthInput, this.yearInput];
        if (this.format === 'full') {
            this.lang === 'en' ? elements.splice(1, 0, this.dayInput) : elements.unshift(this.dayInput);
        }
        else if (this.format === 'iso') {
            elements = [this.yearInput, this.monthInput, this.dayInput];
        }
        this.htmlValidationErrors = [];
        let valid = true;
        let valueMissing = false;
        let badInput = false;
        let rangeUnderflow = false;
        let rangeOverflow = false;
        let formError = [];
        let errorMessage = null;
        // Check if required or some value has been entered
        if (this.required || this.value != null) {
            elements.forEach(el => {
                // valueMissing validation
                if (el.value === '' || el.value == null) {
                    valueMissing = true;
                    valid = false;
                    formError.push(el);
                }
            });
            errorMessage = getDateInputError({
                day: (_a = this.dayInput) === null || _a === void 0 ? void 0 : _a.value,
                month: (_b = this.monthInput) === null || _b === void 0 ? void 0 : _b.value,
                year: (_c = this.yearInput) === null || _c === void 0 ? void 0 : _c.value
            }, this.format).reason[this.lang];
        }
        // Check if any field has bad input
        if (this.required && !valueMissing) {
            const badInputError = getDateInputError({
                day: (_d = this.dayInput) === null || _d === void 0 ? void 0 : _d.value,
                month: (_e = this.monthInput) === null || _e === void 0 ? void 0 : _e.value,
                year: (_f = this.yearInput) === null || _f === void 0 ? void 0 : _f.value
            }, this.format);
            if (badInputError.reason.en != '') {
                badInput = true;
                errorMessage = badInputError.reason[this.lang];
                formError = elements;
                this.htmlValidationErrors.push({
                    error: 'badInput',
                    hasError: badInputError.errors,
                    errorMessage
                });
            }
        }
        // Only check min if all values are present and valid
        if (this.value != null && this.min && !valueMissing && !badInput) {
            const setDate = new Date(this.value);
            const minDate = new Date(this.min);
            if (setDate < minDate) {
                valid = false;
                rangeUnderflow = true;
                formError = elements;
                errorMessage = i18n[this.lang].rangeUnderflow.replace('{{min}}', this.min);
                this.htmlValidationErrors.push({
                    error: 'rangeUnderflow',
                    hasError: { day: true, month: true, year: true },
                    errorMessage
                });
            }
        }
        // Only check max if all values are present, valid and no min error
        if (this.value != null && this.max && !valueMissing && !badInput && !rangeUnderflow) {
            const setDate = new Date(this.value);
            const maxDate = new Date(this.max);
            if (setDate > maxDate) {
                valid = false;
                rangeOverflow = true;
                errorMessage = i18n[this.lang].rangeOverflow.replace('{{max}}', this.max);
                this.htmlValidationErrors.push({
                    error: 'rangeOverflow',
                    hasError: { day: true, month: true, year: true },
                    errorMessage
                });
                formError = elements;
            }
        }
        const validity = {
            valueMissing,
            typeMismatch: false,
            patternMismatch: false,
            tooLong: false,
            tooShort: false,
            rangeUnderflow,
            rangeOverflow,
            stepMismatch: false,
            badInput,
            customError: false,
            valid,
        };
        return {
            validity,
            formError,
            errorMessage
        };
    }
    /**
     * Update gcds-date-input's validity using internal form elements
     */
    updateValidity() {
        if (((this.format === 'full' || this.format === 'iso') &&
            (!this.yearInput || !this.monthInput || !this.dayInput)) ||
            (this.format === 'compact' && (!this.yearInput || !this.monthInput)))
            return;
        const { validity, formError, errorMessage } = this.checkAndValidateValidity();
        let validationMessage = null;
        if ((validity === null || validity === void 0 ? void 0 : validity.valueMissing) || (validity === null || validity === void 0 ? void 0 : validity.badInput) || (validity === null || validity === void 0 ? void 0 : validity.rangeUnderflow) || (validity === null || validity === void 0 ? void 0 : validity.rangeOverflow)) {
            validationMessage = errorMessage;
        }
        this.internals.setValidity(validity, validationMessage, formError[0]);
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
    /**
     * Logic to combine all input values together based on format
     */
    setValue() {
        const { format } = this;
        let { yearValue, monthValue, dayValue } = this;
        // Sanitizes a numeric date value, optionally normalizing to two digits with padding
        const sanitizeValue = (value, pad = true) => {
            if (!value || value === '0')
                return value;
            let sanitizedValue = value.replace(/[eE-]/g, '');
            // Normalize to two digits if possible, e.g. '3' -> '03'
            if (pad)
                sanitizedValue = String(parseInt(sanitizedValue, 10)).padStart(2, '0');
            return sanitizedValue;
        };
        dayValue = sanitizeValue(dayValue);
        this.dayValue = dayValue;
        if (format === 'iso') {
            monthValue = sanitizeValue(monthValue);
            this.monthValue = monthValue;
        }
        yearValue = sanitizeValue(yearValue, false);
        this.yearValue = yearValue;
        if (format === 'full' || format === 'iso') {
            this.value = `${yearValue}-${monthValue}-${dayValue}`;
        }
        else if (format === 'compact') {
            this.value = `${yearValue}-${monthValue}`;
        }
        this.internals.setFormValue(this.value);
        this.updateValidity();
        return true;
    }
    /**
     * Split value into parts depending on format
     */
    splitFormValue() {
        if (this.format === 'compact') {
            const splitValue = this.value.split('-');
            this.yearValue = splitValue[0];
            this.monthValue = splitValue[1];
        }
        else {
            const splitValue = this.value.split('-');
            this.yearValue = splitValue[0];
            this.monthValue = splitValue[1];
            this.dayValue = splitValue[2];
        }
    }
    validateRequiredProps() {
        this.validateName();
        this.validateLegend();
        this.validateFormat();
        if (this.errors.includes('name') ||
            this.errors.includes('legend') ||
            this.errors.includes('format')) {
            return false;
        }
        return true;
    }
    async componentWillLoad() {
        // Define lang attribute
        this.lang = assignLanguage(this.el);
        this.updateLang();
        // Assign required validator if needed
        requiredValidator(this.el, 'date-input');
        this.validateValidator();
        const valid = this.validateRequiredProps();
        if (!valid) {
            logError('gcds-date-input', this.errors);
        }
        this.watchValue();
        if (this.value && isValidDate(this.value)) {
            this.splitFormValue();
            this.setValue();
            this.initialValue = this.value;
        }
    }
    async componentDidLoad() {
        this.updateValidity();
        // Logic to enable autofocus
        if (this.autofocus) {
            requestAnimationFrame(() => {
                var _a;
                (_a = this.fieldset) === null || _a === void 0 ? void 0 : _a.focus();
            });
        }
    }
    render() {
        const { legend, name, format, required, hint, errorMessage, disabled, lang, hasError, autocomplete, form, } = this;
        const requiredAttr = {};
        if (required) {
            requiredAttr['aria-required'] = 'true';
        }
        const fieldsetAttrs = {
            'tabindex': '-1',
            'aria-labelledby': 'date-input-legend',
        };
        if (hint) {
            const hintID = this.hint ? `date-input-hint ` : '';
            fieldsetAttrs['aria-labelledby'] =
                `${fieldsetAttrs['aria-labelledby']} ${hintID}`.trim();
        }
        // Array of months 01 - 12
        const options = this.format !== 'iso' ? Array.from({ length: 12 }, (_, i) => i + 1 < 10 ? `0${i + 1}` : `${i + 1}`) : null;
        let autocompleteToUse = autocomplete;
        if ((autocomplete != null && autocomplete !== 'off' && autocomplete !== 'on' && autocomplete !== 'bday' && autocomplete !== 'cc-exp') // don't allow unspecified values
            || (autocomplete === 'cc-exp' && format !== 'compact')) // don't allow cc-exp if format is not compact
         {
            console.error('Invalid autocomplete set for date');
            autocompleteToUse = undefined;
        }
        const autocompleteDay = autocompleteToUse && autocompleteToUse !== 'off' && autocompleteToUse !== 'on' ? `${autocompleteToUse}-day` : autocompleteToUse;
        const autocompleteMonth = autocompleteToUse && autocompleteToUse !== 'off' && autocompleteToUse !== 'on' ? `${autocompleteToUse}-month` : autocompleteToUse;
        const autocompleteYear = autocompleteToUse && autocompleteToUse !== 'off' && autocompleteToUse !== 'on' ? `${autocompleteToUse}-year` : autocompleteToUse;
        const month = this.format !== 'iso' ? (h("gcds-select", Object.assign({ label: i18n[lang].month, selectId: "month", name: "month", defaultValue: i18n[lang].selectmonth, autocomplete: autocompleteMonth, disabled: disabled, onInput: e => this.handleInput(e, 'month'), onChange: e => this.handleInput(e, 'month'), value: this.monthValue, class: `gcds-date-input__month ${hasError['month'] ? 'gcds-date-input--error' : ''}` }, requiredAttr, { "aria-invalid": hasError['month'].toString(), "aria-description": hasError['month'] && errorMessage, form: form, ref: el => (this.monthInput = el) }), options.map(option => (h("option", { key: option, value: option }, i18n[lang]['months'][option]))))) : (h("gcds-input", Object.assign({ name: "month", label: i18n[lang].month, inputId: "month", type: "text", inputmode: "numeric", size: 2, autocomplete: autocompleteMonth, disabled: disabled, value: this.monthValue, onInput: e => this.handleInput(e, 'month'), onChange: e => this.handleInput(e, 'month'), onKeyDown: this.blockInvalidKeys, class: `gcds-date-input__month ${hasError['month'] ? 'gcds-date-input--error' : ''}`, "validate-on": 'other' }, requiredAttr, { "aria-invalid": hasError['month'].toString(), "aria-description": hasError['month'] && errorMessage, form: form, ref: el => (this.monthInput = el) })));
        const year = (h("gcds-input", Object.assign({ key: 'e8c05411482aaceab43909e179d064addc3268a7', name: "year", label: i18n[lang].year, inputId: "year", type: "text", inputmode: "numeric", size: 4, autocomplete: autocompleteYear, disabled: disabled, value: this.yearValue, onInput: e => this.handleInput(e, 'year'), onChange: e => this.handleInput(e, 'year'), onKeyDown: this.blockInvalidKeys, class: `gcds-date-input__year ${hasError['year'] ? 'gcds-date-input--error' : ''}`, "validate-on": 'other' }, requiredAttr, { "aria-invalid": hasError['year'].toString(), "aria-description": hasError['year'] && errorMessage, form: form, ref: el => (this.yearInput = el) })));
        const day = (h("gcds-input", Object.assign({ key: '17a1dc86d0cf872cb84f6dfc06f2508c97cce418', name: "day", label: i18n[lang].day, inputId: "day", type: "text", inputmode: "numeric", size: 2, autocomplete: autocompleteDay, disabled: disabled, value: this.dayValue, onInput: e => this.handleInput(e, 'day'), onChange: e => this.handleInput(e, 'day'), onKeyDown: this.blockInvalidKeys, "validate-on": 'other', class: `gcds-date-input__day ${hasError['day'] ? 'gcds-date-input--error' : ''}` }, requiredAttr, { "aria-invalid": hasError['day'].toString(), "aria-description": hasError['day'] && errorMessage, form: form, ref: el => (this.dayInput = el) })));
        let formatArray;
        if (format === 'iso') {
            formatArray = [year, month, day];
        }
        else if (format === 'compact') {
            formatArray = [month, year];
        }
        else if (format === 'full') {
            formatArray = lang === 'en' ? [month, day, year] : [day, month, year];
        }
        return (h(Host, { key: 'fa925cb177d5ba456734bbdb5af88a08145787c1', name: name, onBlur: () => this.onBlur() }, this.validateRequiredProps() && (h("fieldset", Object.assign({ key: 'a380f755da06479c8e6f3a397d315c98f32306c4', class: "gcds-date-input__fieldset" }, fieldsetAttrs, { ref: el => (this.fieldset = el) }), h("legend", { key: '12d384321e27160d86d545affdf86ee98c6637a8', id: "date-input-legend" }, legend, required ? (h("span", { class: "legend__required" }, i18n[lang].required)) : null), hint ? (h("gcds-hint", { id: "date-input-hint", "hint-id": "date-input" }, hint)) : null, errorMessage ? (h("div", null, h("gcds-error-message", { id: "date-input-error", messageId: "date-input" }, errorMessage))) : null, formatArray))));
    }
    static get is() { return "gcds-date-input"; }
    static get encapsulation() { return "shadow"; }
    static get delegatesFocus() { return true; }
    static get formAssociated() { return true; }
    static get originalStyleUrls() {
        return {
            "$": ["gcds-date-input.css"]
        };
    }
    static get styleUrls() {
        return {
            "$": ["gcds-date-input.css"]
        };
    }
    static get properties() {
        return {
            "name": {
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
                    "text": "Name attribute for the date input."
                },
                "getter": false,
                "setter": false,
                "reflect": false,
                "attribute": "name"
            },
            "legend": {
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
                    "text": "Fieldset legend"
                },
                "getter": false,
                "setter": false,
                "reflect": false,
                "attribute": "legend"
            },
            "format": {
                "type": "string",
                "mutable": false,
                "complexType": {
                    "original": "'full' | 'compact' | 'iso'",
                    "resolved": "\"compact\" | \"full\" | \"iso\"",
                    "references": {}
                },
                "required": true,
                "optional": false,
                "docs": {
                    "tags": [],
                    "text": "Set this property to full to show month, day, and year form elements. Set it to compact to show only the month and year form elements.  Set it to `iso` to use numeric month input and `YYYY-MM-DD` entry order."
                },
                "getter": false,
                "setter": false,
                "reflect": false,
                "attribute": "format"
            },
            "value": {
                "type": "string",
                "mutable": true,
                "complexType": {
                    "original": "string",
                    "resolved": "string",
                    "references": {}
                },
                "required": false,
                "optional": true,
                "docs": {
                    "tags": [],
                    "text": "Combined date value from the two/three form elements. Format: YYYY-MM-DD or YYYY-MM"
                },
                "getter": false,
                "setter": false,
                "reflect": false,
                "attribute": "value"
            },
            "required": {
                "type": "boolean",
                "mutable": false,
                "complexType": {
                    "original": "boolean",
                    "resolved": "boolean",
                    "references": {}
                },
                "required": false,
                "optional": true,
                "docs": {
                    "tags": [],
                    "text": "Specifies if a form field is required or not."
                },
                "getter": false,
                "setter": false,
                "reflect": false,
                "attribute": "required",
                "defaultValue": "false"
            },
            "hint": {
                "type": "string",
                "mutable": false,
                "complexType": {
                    "original": "string",
                    "resolved": "string",
                    "references": {}
                },
                "required": false,
                "optional": true,
                "docs": {
                    "tags": [],
                    "text": "Hint displayed below the legend and above form fields."
                },
                "getter": false,
                "setter": false,
                "reflect": false,
                "attribute": "hint"
            },
            "errorMessage": {
                "type": "string",
                "mutable": true,
                "complexType": {
                    "original": "string",
                    "resolved": "string",
                    "references": {}
                },
                "required": false,
                "optional": true,
                "docs": {
                    "tags": [],
                    "text": "Error message displayed below the legend and above form fields."
                },
                "getter": false,
                "setter": false,
                "reflect": false,
                "attribute": "error-message"
            },
            "disabled": {
                "type": "boolean",
                "mutable": true,
                "complexType": {
                    "original": "boolean",
                    "resolved": "boolean",
                    "references": {}
                },
                "required": false,
                "optional": true,
                "docs": {
                    "tags": [],
                    "text": "Specifies if the date input is disabled or not."
                },
                "getter": false,
                "setter": false,
                "reflect": false,
                "attribute": "disabled",
                "defaultValue": "false"
            },
            "autocomplete": {
                "type": "string",
                "mutable": false,
                "complexType": {
                    "original": "'cc-exp' | 'bday' | 'off' | 'on'",
                    "resolved": "\"bday\" | \"cc-exp\" | \"off\" | \"on\"",
                    "references": {}
                },
                "required": false,
                "optional": true,
                "docs": {
                    "tags": [],
                    "text": "String to have autocomplete enabled."
                },
                "getter": false,
                "setter": false,
                "reflect": false,
                "attribute": "autocomplete"
            },
            "autofocus": {
                "type": "boolean",
                "mutable": false,
                "complexType": {
                    "original": "boolean",
                    "resolved": "boolean",
                    "references": {}
                },
                "required": false,
                "optional": false,
                "docs": {
                    "tags": [],
                    "text": "If true, the date-input will be focused on component render"
                },
                "getter": false,
                "setter": false,
                "reflect": true,
                "attribute": "autofocus"
            },
            "max": {
                "type": "string",
                "mutable": false,
                "complexType": {
                    "original": "string",
                    "resolved": "string",
                    "references": {}
                },
                "required": false,
                "optional": true,
                "docs": {
                    "tags": [],
                    "text": "The maximum date that the date-input field can accept.\nFormat: YYYY-MM-DD or YYYY-MM"
                },
                "getter": false,
                "setter": false,
                "reflect": true,
                "attribute": "max"
            },
            "min": {
                "type": "string",
                "mutable": false,
                "complexType": {
                    "original": "string",
                    "resolved": "string",
                    "references": {}
                },
                "required": false,
                "optional": true,
                "docs": {
                    "tags": [],
                    "text": "The minimum date that the date-input field can accept.\nFormat: YYYY-MM-DD or YYYY-MM"
                },
                "getter": false,
                "setter": false,
                "reflect": true,
                "attribute": "min"
            },
            "form": {
                "type": "string",
                "mutable": false,
                "complexType": {
                    "original": "string",
                    "resolved": "string",
                    "references": {}
                },
                "required": false,
                "optional": true,
                "docs": {
                    "tags": [],
                    "text": "The ID of the form that the date-input field belongs to."
                },
                "getter": false,
                "setter": false,
                "reflect": true,
                "attribute": "form"
            },
            "validity": {
                "type": "unknown",
                "mutable": false,
                "complexType": {
                    "original": "ValidityState",
                    "resolved": "ValidityState",
                    "references": {
                        "ValidityState": {
                            "location": "global",
                            "id": "global::ValidityState"
                        }
                    }
                },
                "required": false,
                "optional": false,
                "docs": {
                    "tags": [],
                    "text": "Read-only property of the date-input, returns a ValidityState object that represents the validity states this element is in."
                },
                "getter": true,
                "setter": false
            },
            "validator": {
                "type": "unknown",
                "mutable": true,
                "complexType": {
                    "original": "Array<\n    string | ValidatorEntry | Validator<string>\n  >",
                    "resolved": "(string | ValidatorEntry | Validator<string>)[]",
                    "references": {
                        "Array": {
                            "location": "global",
                            "id": "global::Array"
                        },
                        "ValidatorEntry": {
                            "location": "import",
                            "path": "../../validators",
                            "id": "src/validators/index.ts::ValidatorEntry",
                            "referenceLocation": "ValidatorEntry"
                        },
                        "Validator": {
                            "location": "import",
                            "path": "../../validators",
                            "id": "src/validators/index.ts::Validator",
                            "referenceLocation": "Validator"
                        }
                    }
                },
                "required": false,
                "optional": false,
                "docs": {
                    "tags": [],
                    "text": "Array of validators"
                },
                "getter": false,
                "setter": false
            },
            "validateOn": {
                "type": "string",
                "mutable": true,
                "complexType": {
                    "original": "'blur' | 'submit' | 'other'",
                    "resolved": "\"blur\" | \"other\" | \"submit\"",
                    "references": {}
                },
                "required": false,
                "optional": false,
                "docs": {
                    "tags": [],
                    "text": "Set event to call validator"
                },
                "getter": false,
                "setter": false,
                "reflect": false,
                "attribute": "validate-on",
                "defaultValue": "'blur'"
            }
        };
    }
    static get states() {
        return {
            "monthValue": {},
            "dayValue": {},
            "yearValue": {},
            "hasError": {},
            "errors": {},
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
                    "text": "Emitted when a date-input has focus."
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
                    "text": "Emitted when a date-input loses focus."
                },
                "complexType": {
                    "original": "void",
                    "resolved": "void",
                    "references": {}
                }
            }, {
                "method": "gcdsInput",
                "name": "gcdsInput",
                "bubbles": true,
                "cancelable": true,
                "composed": true,
                "docs": {
                    "tags": [],
                    "text": "Emitted when the date-input has received input. Contains the new value in the event detail."
                },
                "complexType": {
                    "original": "string",
                    "resolved": "string",
                    "references": {}
                }
            }, {
                "method": "gcdsChange",
                "name": "gcdsChange",
                "bubbles": true,
                "cancelable": true,
                "composed": true,
                "docs": {
                    "tags": [],
                    "text": "Emitted when a date-input has changed. Contains the new value in the event detail."
                },
                "complexType": {
                    "original": "string",
                    "resolved": "string",
                    "references": {}
                }
            }, {
                "method": "gcdsError",
                "name": "gcdsError",
                "bubbles": true,
                "cancelable": true,
                "composed": true,
                "docs": {
                    "tags": [],
                    "text": "Emitted when a date-input has a validation error."
                },
                "complexType": {
                    "original": "object",
                    "resolved": "object",
                    "references": {}
                }
            }, {
                "method": "gcdsValid",
                "name": "gcdsValid",
                "bubbles": true,
                "cancelable": true,
                "composed": true,
                "docs": {
                    "tags": [],
                    "text": "Emitted when a date-input has validated."
                },
                "complexType": {
                    "original": "object",
                    "resolved": "object",
                    "references": {}
                }
            }];
    }
    static get methods() {
        return {
            "validate": {
                "complexType": {
                    "signature": "() => Promise<void>",
                    "parameters": [],
                    "references": {
                        "Promise": {
                            "location": "global",
                            "id": "global::Promise"
                        },
                        "HTMLGcdsDateInputElement": {
                            "location": "global",
                            "id": "global::HTMLGcdsDateInputElement"
                        }
                    },
                    "return": "Promise<void>"
                },
                "docs": {
                    "text": "Call any active validators",
                    "tags": []
                }
            },
            "checkValidity": {
                "complexType": {
                    "signature": "() => Promise<boolean>",
                    "parameters": [],
                    "references": {
                        "Promise": {
                            "location": "global",
                            "id": "global::Promise"
                        }
                    },
                    "return": "Promise<boolean>"
                },
                "docs": {
                    "text": "Check the validity of gcds-date-input",
                    "tags": []
                }
            },
            "getValidationMessage": {
                "complexType": {
                    "signature": "() => Promise<string>",
                    "parameters": [],
                    "references": {
                        "Promise": {
                            "location": "global",
                            "id": "global::Promise"
                        }
                    },
                    "return": "Promise<string>"
                },
                "docs": {
                    "text": "Get validationMessage of gcds-date-input",
                    "tags": []
                }
            }
        };
    }
    static get elementRef() { return "el"; }
    static get watchers() {
        return [{
                "propName": "name",
                "methodName": "validateName"
            }, {
                "propName": "legend",
                "methodName": "validateLegend"
            }, {
                "propName": "format",
                "methodName": "validateFormat"
            }, {
                "propName": "value",
                "methodName": "watchValue"
            }, {
                "propName": "validator",
                "methodName": "validateValidator"
            }];
    }
    static get listeners() {
        return [{
                "name": "submit",
                "method": "submitListener",
                "target": "document",
                "capture": false,
                "passive": false
            }];
    }
    static get attachInternalsMemberName() { return "internals"; }
}
