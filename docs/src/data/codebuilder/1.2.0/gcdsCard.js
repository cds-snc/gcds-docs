// AUTO-GENERATED — DO NOT EDIT

export const gcdsCard = {
  "tag": "gcds-card",
  "attributes": [
    {
      "name": "badge",
      "control": "text",
      "type": "string"
    },
    {
      "name": "card-title",
      "control": "text",
      "type": "string",
      "required": true
    },
    {
      "name": "card-title-tag",
      "control": "select",
      "type": "\"h3\" | \"h4\" | \"h5\" | \"h6\"",
      "options": [
        "h3",
        "h4",
        "h5",
        "h6"
      ]
    },
    {
      "name": "description",
      "control": "text",
      "type": "string"
    },
    {
      "name": "href",
      "control": "text",
      "type": "string",
      "required": true
    },
    {
      "name": "img-alt",
      "control": "text",
      "type": "string"
    },
    {
      "name": "img-src",
      "control": "text",
      "type": "string"
    },
    {
      "name": "rel",
      "control": "text",
      "type": "string"
    },
    {
      "name": "target",
      "control": "text",
      "type": "string"
    }
  ],
  "slots": [
    {
      "name": "default",
      "description": {
        "en": "The default slot is for adding description content to the card. It will overwrite the description attribute if it’s used.",
        "fr": "L'emplacement par défaut sert à ajouter du contenu descriptif à la carte. Il remplace l'attribut description s'il est utilisé."
      }
    }
  ],
  "events": [
    {
      "name": "gcdsBlur",
      "description": {
        "en": "The gcdsBlur event is emitted when the card loses focus.",
        "fr": "L’événement gcdsBlur est émis lorsque la carte cesse d'être ciblée."
      },
      "details": "void"
    },
    {
      "name": "gcdsClick",
      "description": {
        "en": "The gcdsClick event is emitted when the card has been clicked. It contains the href in the event detail.",
        "fr": "L’événement gcdsClick est émis lorsque l’on clique sur la carte. Les détails de l’événement contiennent l’attribut href."
      },
      "details": "string"
    },
    {
      "name": "gcdsFocus",
      "description": {
        "en": "The gcdsFocus event is emitted when the card has focus.",
        "fr": "L’événement gcdsFocus est émis lorsque la carte est ciblée."
      },
      "details": "void"
    }
  ]
};
