import { expect, it } from "vitest";
import { stub } from "../../../../../tests/helpers/githubForgeStub";

const SSO = "https://github.com/orgs/initech/sso?authorization_request=A1";

async function refusing(answer: {
  status: number;
  message: string;
  headers?: Record<string, string>;
}) {
  const blocked: unknown[] = [];
  const { forge } = await stub(
    {
      "GET /repos/acme/lab": () => ({
        status: answer.status,
        json: { message: answer.message },
        ...(answer.headers ? { headers: answer.headers } : {}),
      }),
    },
    undefined,
    undefined,
    (block) => blocked.push(block),
  );
  return { forge, blocked };
}

it("reads an organization's OAuth app access restriction as a block naming it", async () => {
  const { forge, blocked } = await refusing({
    status: 403,
    message:
      "Although you appear to have the correct authorization credentials, the `acme` organization has enabled OAuth App access restrictions, meaning that data access to third-parties is limited.",
  });
  await expect(forge.findProject("acme/lab")).rejects.toMatchObject({
    failure: "permission",
    block: { org: "acme" },
  });
  expect(blocked).toEqual([{ org: "acme" }]);
});

it("reads required single sign-on as a block with GitHub's page that authorizes it", async () => {
  const { forge, blocked } = await refusing({
    status: 403,
    message: "Resource protected by organization SAML enforcement.",
    headers: { "X-GitHub-SSO": `required; url=${SSO}` },
  });
  await expect(forge.findProject("acme/lab")).rejects.toMatchObject({
    failure: "permission",
    block: { org: "initech", sso: SSO },
  });
  expect(blocked).toEqual([{ org: "initech", sso: SSO }]);
});

it("reads any other 403 and a 404 as no block", async () => {
  const { forge, blocked } = await refusing({
    status: 403,
    message: "Must have admin rights to Repository.",
  });
  await expect(forge.findProject("acme/lab")).rejects.not.toHaveProperty("block");
  expect(await forge.findProject("acme/gone")).toBeNull();
  expect(blocked).toEqual([]);
});
