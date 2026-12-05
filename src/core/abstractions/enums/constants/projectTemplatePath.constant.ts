export const CProjectTemplatePath = {
    mysql: "https://github.com/guyzoum77/opticore-api-restfull-template-mysql.git",
    postgresql: "https://github.com/guyzoum77/opticore-api-restfull-template-postgresdb.git",
    mongodb: "https://github.com/guyzoum77/opticore-api-restfull-template-mongodb.git",
    oracle: "https://github.com/guyzoum77/opticore-api-restfull-template-oracle.git",
    nodbcredentials: "https://github.com/guyzoum77/opticore-api-restfull-template-no-db-credential.git",
    otherdb: "https://github.com/guyzoum77/opticore-api-restfull-template-other-db.git",
}

/**
 * Git ref (tag or branch) the templates are cloned at, with `git clone --branch <ref> --depth 1`.
 * `null` clones the default branch of each template repository. Pin a release tag here once the template
 * repositories publish tags, so that a later push on their default branch cannot change what new projects get.
 * The OPTICORE_TEMPLATE_REF environment variable overrides it for a single run.
 */
export const CTemplateRef: string | null = null;
