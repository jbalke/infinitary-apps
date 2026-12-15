A GitHub sign-in row may carry `missingScopes` and `orgBlocks`.
`missingScopes` names the scopes the app asks for (`repo`, `workflow`, `read:org`) that GitHub reported a sign-in through GitHub CLI lacks; it is absent when the sign-in lacks none or GitHub reported no scopes for it.
`orgBlocks` names each organization GitHub said keeps the sign-in out, by its OAuth app access restriction or by SAML single sign-on, with GitHub's page that authorizes single sign-on.
A computer that runs work reports both on its own rows the same way.
An older view or home omits both fields and shows no warning on the row.
