/*!
 * @gcds-core/components v1.7.1 (2026-11-16)
 * https://design-system.canada.ca/
 * (c) Canadian Digital Service - Service numérique canadien
 * @license MIT
 */
import { langProp, eventProp, } from "../../../utils/storybook/component-properties";
export default {
    title: 'Components/Search',
    argTypes: Object.assign(Object.assign({
        // Props
        action: {
            name: 'action',
            control: 'text',
            table: {
                type: { summary: 'string' },
                defaultValue: { summary: '/sr/srb.html' },
            },
        }, name: {
            name: 'name',
            control: 'text',
            table: {
                type: { summary: 'string' },
                defaultValue: { summary: 'q' },
            },
        }, value: {
            name: 'value',
            control: 'text',
            table: {
                type: { summary: 'string' },
                defaultValue: { summary: '-' },
            },
        }, placeholder: {
            name: 'placeholder',
            control: 'text',
            table: {
                type: { summary: 'string' },
                defaultValue: { summary: 'Canada.ca' },
            },
        }, method: {
            control: 'select',
            options: ['get', 'post'],
            table: {
                type: { summary: 'string' },
                defaultValue: { summary: 'get' },
            },
        }, searchId: {
            name: 'search-id',
            control: 'text',
            table: {
                type: { summary: 'string' },
                defaultValue: { summary: 'search' },
            },
        }
    }, langProp), {
        // Events
        gcdsChange: Object.assign({ action: 'change' }, eventProp), gcdsInput: Object.assign({ action: 'input' }, eventProp), gcdsFocus: Object.assign({ action: 'focus' }, eventProp), gcdsBlur: Object.assign({ action: 'blur' }, eventProp), gcdsSubmit: Object.assign({ action: 'submit' }, eventProp)
    }),
};
const Template = args => `
<!-- Web component code (HTML, Angular, Vue) -->
<gcds-search
  ${args.action != '/sr/srb.html' ? `action="${args.action}"` : null}
  ${args.method != 'get' ? `method="${args.method}"` : null}
  ${args.name != 'q' ? `name="${args.name}"` : null}
  ${args.placeholder != 'Canada.ca' ? `placeholder="${args.placeholder}"` : null}
  ${args.searchId != 'search' ? `search-id="${args.searchId}"` : null}
  ${args.value ? `value="${args.value}"` : null}
  ${args.lang != 'en' ? `lang="${args.lang}"` : null}
>
</gcds-search>

<!-- React code -->
<GcdsSearch
  ${args.action != '/sr/srb.html' ? `action="${args.action}"` : null}
  ${args.method != 'get' ? `method="${args.method}"` : null}
  ${args.name != 'q' ? `name="${args.name}"` : null}
  ${args.placeholder != 'Canada.ca' ? `placeholder="${args.placeholder}"` : null}
  ${args.searchId != 'search' ? `searchId="${args.searchId}"` : null}
  ${args.value ? `value="${args.value}"` : null}
  ${args.lang != 'en' ? `lang="${args.lang}"` : null}
>
</GcdsSearch>
`.replace(/\s\snull\n/g, '');
const TemplatePlayground = args => `
<gcds-search
  ${args.action != '/sr/srb.html' ? `action="${args.action}"` : null}
  ${args.method != 'get' ? `method="${args.method}"` : null}
  ${args.name != 'q' ? `name="${args.name}"` : null}
  ${args.placeholder != 'Canada.ca' ? `placeholder="${args.placeholder}"` : null}
  ${args.searchId != 'search' ? `search-id="${args.searchId}"` : null}
  ${args.value ? `value="${args.value}"` : null}
  ${args.lang != 'en' ? `lang="${args.lang}"` : null}
>
</gcds-search>
`;
// ------ Search default ------
export const Default = Template.bind({});
Default.args = {
    action: '/sr/srb.html',
    method: 'get',
    name: 'q',
    placeholder: 'Canada.ca',
    searchId: 'search',
    value: '',
    lang: 'en',
};
// ------ Search default ------
export const French = Template.bind({});
French.args = {
    action: '/sr/srb.html',
    method: 'get',
    name: 'q',
    placeholder: 'Canada.ca',
    searchId: 'search',
    value: '',
    lang: 'fr',
};
// ------ Search default ------
export const Custom = Template.bind({});
Custom.args = {
    action: 'search.html',
    method: 'post',
    name: 'search',
    placeholder: 'sitename',
    searchId: 'searchform',
    value: '',
    lang: 'en',
};
// ------ Search default ------
export const Value = Template.bind({});
Value.args = {
    action: 'search.html',
    method: 'post',
    name: 'search',
    placeholder: 'sitename',
    searchId: 'searchform',
    value: 'Design system',
    lang: 'en',
};
// ------ Search events & props ------
export const Props = Template.bind({});
Props.args = {
    action: '/sr/srb.html',
    method: 'get',
    name: 'q',
    placeholder: 'Canada.ca',
    searchId: 'search',
    value: '',
    lang: 'en',
};
// ------ Search playground ------
export const Playground = TemplatePlayground.bind({});
Playground.args = {
    action: '/sr/srb.html',
    method: 'get',
    name: 'q',
    placeholder: 'Canada.ca',
    searchId: 'search',
    value: '',
    lang: 'en',
};
