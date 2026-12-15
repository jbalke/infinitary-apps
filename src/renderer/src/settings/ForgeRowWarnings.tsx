import { forgeCliScopesText, forgeOrgBlockText } from "@shared/forges";
import * as m from "@shared/i18n/messages.generated";
import { Button } from "../design";

/**
 * What GitHub said is wrong with a sign-in that still works (`docs/forge.md`,
 * "GitHub CLI's sign-in"): the scopes GitHub CLI's sign-in lacks, with the
 * command that adds them, and each organization that keeps it out, with
 * GitHub's single sign-on page where that is the reason.
 */
export function ForgeRowWarnings({
  host,
  signIn,
}: {
  host: string;
  signIn: {
    way?: "cli" | undefined;
    missingScopes?: string[] | undefined;
    orgBlocks?: { org: string; sso?: string | undefined }[] | undefined;
  };
}) {
  const scopes = signIn.missingScopes ?? [];
  const blocks = signIn.orgBlocks ?? [];
  if (scopes.length === 0 && blocks.length === 0) return null;
  return (
    <span className="fm-forges-warnings" data-forge-warnings={host}>
      {scopes.length > 0 && (
        <span className="fm-forges-state" data-tone="warn" data-forge-missing-scopes="">
          {forgeCliScopesText(host, scopes)}
        </span>
      )}
      {blocks.map(({ org, sso }) => (
        <span key={org} className="fm-forges-state" data-tone="warn" data-forge-org-block={org}>
          {forgeOrgBlockText({ org, sso }, { cli: signIn.way === "cli" })}
          {sso && (
            <Button
              variant="secondary"
              size="sm"
              onClick={() => void window.infinitary.app.openExternal(sso)}
            >
              {m.settingsForgeOrgSsoAuthorize()}
            </Button>
          )}
        </span>
      ))}
    </span>
  );
}
