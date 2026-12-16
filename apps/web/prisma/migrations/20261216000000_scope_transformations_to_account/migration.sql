DROP INDEX "Transformation_domain_key";

CREATE UNIQUE INDEX "Transformation_userId_domain_key"
ON "Transformation"("userId", "domain");
