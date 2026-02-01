# Developer Onboarding Prompts

This folder contains the AI prompts currently used during the onboarding phase of Astro Vault. 

## Contents

- `01-company-overview.txt`: Used to extract core company details.
- `02-product-information.txt`: Used to identify and describe AI products/solutions.
- `03-integrations.txt`: Used to categorize third-party integrations (EHRs, Payments, etc.).
- `04-contact-information.txt`: Used to extract primary contact person details.
- `05-compliance-certifications.txt`: Used to identify security and regulatory compliance.
- `vendor-website-extraction.txt`: The comprehensive master prompt (formerly used, now replaced by partitioned prompts for better performance).

## Integration

These prompts are utilized by the website parsing automation in `src/app/api/automation/vendor/parse-website`.
