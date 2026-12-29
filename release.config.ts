/**
 * Release Configuration for next-vibe
 *
 * This configuration file defines how releases are managed for the next-vibe project.
 * It supports both local development releases and CI/CD automated releases.
 *
 * Usage:
 *   Local release:  vibe release
 *   CI release:     vibe release --ci
 *   Force update:   vibe release --force-update
 *   Dry run:        vibe release --dry-run
 *   Prerelease:     vibe release --versionIncrement prerelease --prereleaseId alpha
 *
 * Releasing never deploys. The pushed tag triggers
 * .github/workflows/npm-publish.yml, which only publishes @next-vibe/checker
 * to npm. Prod deploys run separately via `vibe image-push`.
 */

import type { ReleaseConfig } from "./src/vibe/tooling/release/definition";
import { CHECKER_BUILD_DIR, PACKAGE_BUILD_DIR } from "./src/vibe/working-paths";

const releaseConfig: ReleaseConfig = {
  // Package manager to use for dependency operations
  packageManager: "bun",

  // Global version for synchronized releases (optional)
  // When set, all packages will use this version
  globalVersion: "3.3.4",

  // Branch configuration
  branch: {
    main: "main",
    develop: "dev",
    allowNonMain: false,
  },

  // Continue processing other packages if one fails
  continueOnError: false,

  // Package configurations
  packages: [
    // Keep dependency updates and version bumps in the source checkout.
    {
      directory: "./",
      updateDeps: true,
      clean: false,
      lint: false, // linter runs with typecheck
      typecheck: "vibe check",
      build: "vibe builder",
      // test: "vibe test",
      test: false,
      snyk: false, // Enable when Snyk is configured
      release: {
        tagPrefix: "v",

        // Git operations configuration
        git: {
          skipPush: false,
          skipTag: false,
          // eslint-disable-next-line no-template-curly-in-string -- Intentional template for semantic-release
          commitMessage: "chore(release): ${version}",
          remote: "origin",
        },

        // NPM publishing with provenance support
        npm: {
          enabled: true,
          access: "public",
          provenance: true, // Enable provenance attestation in CI
        },

        // CI release command (alternative to npm config)
        ciReleaseCommand: {
          command: [
            "npm",
            "publish",
            `./${PACKAGE_BUILD_DIR}`,
            "--access",
            "public",
          ],
          env: {
            NPM_TOKEN: "NPM_TOKEN",
          },
        },

        // Changelog generation
        changelog: {
          enabled: false,
          file: "CHANGELOG.md",
          preset: "conventional-commits",
        },

        // GitHub/GitLab release
        gitRelease: {
          enabled: false,
          generateNotes: true,
          draft: false,
        },

        // Version bumper for additional files
        versionBumper: [
          {
            filePath: "./src/vibe/platforms/cli/runtime/run-cli.ts",
            varName: "CLI_VERSION",
          },
        ],

        // Folders to zip for release assets
        foldersToZip: [],
      },

      hooks: {
        preTypecheck: {
          command: "vibe gen",
        },
        prePublish: {
          // A release version bump changes both the source manifest and the CLI.
          command: `if test -f ${PACKAGE_BUILD_DIR}/package.json && ! cmp -s package.json ${PACKAGE_BUILD_DIR}/package.json; then vibe builder; fi`,
        },
      },
    },

    // @next-vibe/checker publishes its generated package.
    {
      directory: CHECKER_BUILD_DIR,
      updateDeps: false,
      clean: false,
      lint: false,
      typecheck: false,
      build: "vibe builder --configPath=src/vibe/tooling/check/build.config.ts",
      test: false,
      snyk: false,
      release: {
        tagPrefix: "checker-v",
        git: {
          skipPush: false,
          skipTag: false,
          // eslint-disable-next-line no-template-curly-in-string -- Intentional template for semantic-release
          commitMessage: "chore(release): @next-vibe/checker@${version}",
          remote: "origin",
        },
        npm: {
          enabled: true,
          access: "public",
          provenance: true,
        },
        ciReleaseCommand: {
          command: ["npm", "publish", "--access", "public"],
          env: {
            NPM_TOKEN: "NPM_TOKEN",
          },
        },
        changelog: {
          enabled: false,
          file: "CHANGELOG.md",
          preset: "conventional-commits",
        },
        gitRelease: {
          enabled: false,
          generateNotes: true,
          draft: false,
        },
        versionBumper: [],
        foldersToZip: [],
      },
    },
  ],
};

export default releaseConfig;
