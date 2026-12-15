A GitHub sign-in row may carry `missingScopes` and `orgBlocks`.
`missingScopes` names the scopes the app asks for (`repo`, `workflow`, `read:org`) that GitHub reported a sign-in through GitHub CLI lacks; it is absent when the sign-in lacks none or GitHub reported no scopes for it.
`orgBlocks` names each organization GitHub said keeps the sign-in out, by its OAuth app access restriction or by SAML single sign-on, with GitHub's page that authorizes single sign-on.
A computer that runs work reports only `missingScopes` on its own rows: it reads no GitHub API, so none of its rows carries `orgBlocks`.
An older view or home omits both fields and shows no warning on the row.
