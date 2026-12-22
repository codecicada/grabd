import { describe, expect, it } from "vitest";
import changelog from "../CHANGELOG.md?raw";
import packageJson from "../package.json?raw";
import manifest from "../public/manifest.json?raw";
import { newestChangelogVersion, undatedReleases, versionMismatch } from "./release";

const versionOf = (json: string) => (JSON.parse(json) as { version: string }).version;

describe("release versions", () => {
  it("are each dated in the changelog", () => {
    expect(undatedReleases(changelog)).toEqual([]);
  });

  it("agree across package.json, the manifest and the changelog", () => {
    expect(
      versionMismatch({
        packageJson: versionOf(packageJson),
        manifest: versionOf(manifest),
        changelog: newestChangelogVersion(changelog),
      }),
    ).toBeUndefined();
  });
});

describe("manifest", () => {
  const { permissions, optional_permissions, minimum_chrome_version } = JSON.parse(manifest) as chrome.runtime.ManifestV3;

  it("keeps copying optional, so an update asks for no new permission", () => {
    expect(permissions).toEqual(["activeTab", "downloads", "scripting"]);
    expect(optional_permissions).toEqual(["clipboardWrite"]);
  });

  it("needs Chrome 157, the first whose workers can write to the clipboard", () => {
    expect(minimum_chrome_version).toBe("157");
  });
});

describe("versionMismatch", () => {
  it("accepts one version everywhere", () => {
    expect(versionMismatch({ packageJson: "0.1.0", manifest: "0.1.0", changelog: "0.1.0" })).toBeUndefined();
  });

  it("names both versions when the manifest is bumped alone", () => {
    const message = versionMismatch({ packageJson: "0.1.0", manifest: "0.2.0", changelog: "0.1.0" });
    expect(message).toContain("0.1.0");
    expect(message).toContain("0.2.0");
  });

  it("names the changelog when it lags", () => {
    const message = versionMismatch({ packageJson: "0.2.0", manifest: "0.2.0", changelog: "0.1.0" });
    expect(message).toContain("CHANGELOG.md");
    expect(message).toContain("0.1.0");
  });

  it("names the changelog when it has no entry", () => {
    expect(versionMismatch({ packageJson: "0.1.0", manifest: "0.1.0", changelog: undefined })).toContain(
      "CHANGELOG.md",
    );
  });
});

describe("newestChangelogVersion", () => {
  it("reads the first entry heading", () => {
    expect(newestChangelogVersion("# Changelog\n\n## [0.2.0] - 2026-11-01\n\n## [0.1.0] - 2026-10-28\n")).toBe(
      "0.2.0",
    );
  });

  it("returns undefined without an entry", () => {
    expect(newestChangelogVersion("# Changelog\n")).toBeUndefined();
  });
});

describe("undatedReleases", () => {
  it("finds nothing when every release has its date", () => {
    expect(undatedReleases("# Changelog\n\n## [0.2.0] - 2026-12-21\n\n## [0.1.0] - 2026-12-20\n")).toEqual([]);
  });

  it("names a release left undated, or with something else than a date", () => {
    expect(
      undatedReleases("## [0.3.0]\n\n## [0.2.0] - soon\n\n## [0.1.0] - Unreleased\n\n## [0.0.1] - 2026-12-01\n"),
    ).toEqual(["0.3.0", "0.2.0", "0.1.0"]);
  });

  it("allows work not yet released, above dated releases", () => {
    expect(undatedReleases("## Unreleased\n\n### Added\n\n## [0.1.0] - 2026-12-20\n")).toEqual([]);
  });
});
