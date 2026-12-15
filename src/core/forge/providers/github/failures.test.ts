import { expect, it } from "vitest";
import { stub } from "../../../../../tests/helpers/githubForgeStub";

it("reads GitHub's two organization blocks from a 403, and no other refusal as one", async () => {
  const sso = "https://github.com/orgs/initech/sso?authorization_request=A1";
  const blocked: unknown[] = [];
  const { forge } = await stub(
    {
      "GET /repos/acme/lab": () => ({
        status: 403,
        json: {
          message:
            "Although you appear to have the correct authorization credentials, the `acme` organization has enabled OAuth App access restrictions, meaning that data access to third-parties is limited.",
        },
      }),
      "GET /repos/initech/core": () => ({
        status: 403,
        headers: { "X-GitHub-SSO": `required; url=${sso}` },
        json: { message: "Resource protected by organization SAML enforcement." },
      }),
      "GET /repos/octo/private": () => ({
        status: 403,
        json: { message: "Must have admin rights to Repository." },
      }),
    },
    undefined,
    undefined,
    (block) => blocked.push(block),
  );
  await expect(forge.findProject("acme/lab")).rejects.toMatchObject({
    failure: "permission",
    block: { org: "acme" },
  });
  await expect(forge.findProject("initech/core")).rejects.toMatchObject({
    failure: "permission",
    block: { org: "initech", sso },
  });
  await expect(forge.findProject("octo/private")).rejects.not.toHaveProperty("block");
  expect(await forge.findProject("octo/missing")).toBeNull();
  expect(blocked).toEqual([{ org: "acme" }, { org: "initech", sso }]);
});
