# Security checklist

Result for each item: met (evidence), finding, not applicable or not reviewed (reason).

## Every project

**Secrets**

- [ ] No key, password, token, private key or service account file in the repository or git history.
- [ ] No backend admin key or secret endpoint in the client build.
- [ ] Secrets come from environment variables or a vault; `.gitignore` excludes them.
- [ ] Signing keys are outside the repository, backed up and access-limited.

**Dependencies and build**

- [ ] Lock file in the repository; versions pinned.
- [ ] Known vulnerability scan is clean or findings are assessed.
- [ ] Every dependency and plugin has a trustworthy source and is maintained.
- [ ] No debug code, cheat menu, test endpoint or development address in the release build.
- [ ] CI secrets are narrowly scoped and not printed to logs.

**Downloaded assets and tools**

- [ ] Every outside asset in the game has a `studio/ASSET-LICENSES.md` record and a licence allowing commercial use.
- [ ] Code, editor plugins or scripts from asset packs were not taken into the project unchecked.
- [ ] Development tools were installed from their official sources.
- [ ] The `assets/_incoming/` folder does not enter the release build.

**Input and data**

- [ ] All outside data (files, network, configuration, user content) is validated for format, type, range and size.
- [ ] No unsafe object deserialisation.
- [ ] Outside data is not executed as code.
- [ ] Broken input causes no crash, hang or memory exhaustion.

**Cryptography and communication**

- [ ] No home-made encryption algorithm or protocol.
- [ ] All network traffic over TLS; certificate validation not disabled.

**Privacy**

- [ ] Every kind of data collected is documented and needed.
- [ ] The consent flow runs before collection; without consent nothing is sent.
- [ ] Logs, crash reports and telemetry hold no personal data, tokens or payment information.
- [ ] There is a path for deletion and access requests.
- [ ] Data collected by third-party SDKs is reviewed and matches declarations.

**Readiness**

- [ ] Threat model is current.
- [ ] Incident response plan is written; there are server-side feature kill switches.

## Single player

- [ ] Save writes are atomic; checksum and backup against corruption.
- [ ] The game recovers safely from a broken or tampered save.
- [ ] Save and mod parsers withstand oversized, deeply nested or malformed data.
- [ ] Mods or user content cannot run arbitrary code (or this is a deliberate decision told plainly to the player).
- [ ] With online leaderboards or achievements, scores are validated on the server.
- [ ] Anti-tamper measures are proportional and do not hurt honest players or performance.

## Online multiplayer

**Server authority**

- [ ] The client sends only intent; the server computes results.
- [ ] Movement, speed, range, cooldown, resource sufficiency and state validity are checked on the server.
- [ ] The client is not sent information it must not see.
- [ ] Every message handler checks identity, permission, format, size, range and rate limit.

**Accounts and sessions**

- [ ] Passwords are stored with a current slow hash.
- [ ] Tokens are short-lived, revocable and in secure storage.
- [ ] Login, registration and recovery endpoints have attempt limits.
- [ ] Account recovery does not allow takeover.
- [ ] Every request has object-level authorisation; another person's data cannot be read or changed with their id.

**Economy**

- [ ] Value-bearing operations are atomic and replay-safe.
- [ ] Duplication by concurrent requests has been tried and blocked.
- [ ] Negative amounts, overflow and rounding holes are tested.
- [ ] Time-based rewards rely on server time.

**Abuse and resilience**

- [ ] Connection, message size and request rate limits exist.
- [ ] Player IP addresses are not exposed to other players.
- [ ] Chat and player names are sanitised; reporting and blocking work.
- [ ] There is logging for cheat detection and a sanction path.
- [ ] Admin tools are separately authenticated, least-privileged and audit-logged.

**Server**

- [ ] Services run with least privilege; no unneeded open ports.
- [ ] Database closed to the outside; queries parameterised.
- [ ] Backups encrypted and restore tested.
- [ ] Monitoring and alerts are set up.

## Mobile and in-app purchases

- [ ] Purchase verification on the server via the store's official server API.
- [ ] Every transaction id is processed once.
- [ ] Refund and chargeback notifications are processed.
- [ ] Restore purchases works.
- [ ] In-game currency and purchased content are kept on the server (or the user accepted the risk of keeping them on the client).
- [ ] Sensitive data is in the platform's secure store.
- [ ] Unpacking the app reveals no secrets.
- [ ] Device integrity and root signals are not the sole decision criteria.
- [ ] Requested permissions are minimal and justified.
- [ ] Deep links and external parameters are validated.
- [ ] Store privacy declarations match the real data collection.
- [ ] With a child audience, ad, analytics and purchase restrictions are applied.

## Web and browser

- [ ] No secret keys in the client bundle.
- [ ] Authentication and object-level authorisation on every API endpoint.
- [ ] All user-sourced text is shown escaped; a content security policy is defined.
- [ ] Cookies set HttpOnly, Secure and a suitable SameSite.
- [ ] Cross-site request forgery protection on state-changing requests.
- [ ] CORS open only to needed origins.
- [ ] Origin check, authentication, size and rate limits on WebSocket connections.
- [ ] Score and progress submissions are validated on the server and rate limited.
- [ ] HTTPS mandatory; security headers defined; framing policy deliberate.
- [ ] Integrity checks on externally loaded scripts.
- [ ] Error responses leak no internals (stack traces, queries, paths).
