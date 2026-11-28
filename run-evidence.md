# Run evidence

- Tool: Codex for VS Code, Playwright Test CLI
- Command: `node --env-file=.env ./node_modules/playwright/cli.js test tests/add-car.spec.ts --project=chromium`
- Working directory: `playwright-starter`
- Timestamp: `2026-11-27T22:19:36-06:00` (run completion, America/Chicago)
- Environment: `darwin arm64`, Node.js `v24.22.3`, Playwright `1.62.1`, project `chromium`, QAuto `https://qauto.forstudy.space`
- Actual: `1 passed (4.7s)`
- Exit code: `0`
- Test duration: `4.3s` for the test, `4.7s` total as reported by Playwright
- Result: **PASS**

## Automated test output

```text

Running 1 test using 1 worker

(node:21503) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
(Use `node --trace-warnings ...` to show where the warning was created)
  ✓  1 [chromium] › tests/add-car.spec.ts:3:5 › guest can add an Audi TT to Garage (4.3s)

  1 passed (4.7s)
```

| Елемент | Джерело |
| --- | --- |
| setup | The starter config supplies the Chromium project, base URL, and HTTP authentication. The test-scoped `page` fixture starts a fresh context, opens `/`, and enters Garage through **Guest log in**. [Starter config](playwright.config.ts), [test setup](tests/add-car.spec.ts#L3) |
| locator/action | The controlled CLI snapshots and `generate-locator` verified **Add car**, the dialog, the Brand and Model controls, the `Mileage` spinbutton, and the **Add** button. The test selects option labels `Audi` and `TT` and fills `12000`. [Form actions](tests/add-car.spec.ts#L10) |
| assertions | The test checks `/panel/garage` and the visible empty state before adding, waits for Model to be enabled, then checks dialog closure, the Garage URL, and the exact visible `Audi TT` title within the Garage list. [Course specification](specs/add-car.md), [test assertions](tests/add-car.spec.ts#L7) |

## Initial CLI inspection blocker

Playwright CLI opened `hw71-add-car-1795836422754` at `https://qauto.forstudy.space/`. The first `snapshot --raw` exited with code `1`. Its connection error persisted under elevated execution permissions.

```text
Error: Browser 'hw71-add-car-1795836422754' is not open. Run

  playwright-cli -s=hw71-add-car-1795836422754 open

to start the browser session.
```

The session registry matched the intended session and workspace. The daemon held its Unix socket descriptor, and the registered pathname returned `ENOENT`. A local probe reproduced the permission failure. The sandboxed client received `EPERM` while the elevated client connected, and the sandboxed process could unlink the pathname. The installed CLI attempts that unlink on Unix connection errors. The orphaned daemon was stopped gracefully, and both it and its Chromium child exited.

## Successful controlled CLI retry

The retry used the original starter CLI configuration in a new isolated session, `hw71-add-car-retry-1`. The opening command and initial snapshot ran in the same elevated invocation. Subsequent CLI commands used the same execution permissions.

- The guest reached `https://qauto.forstudy.space/panel/garage` and saw the empty Garage message.
- The snapshots and generated locators verified **Guest log in** (`e30`), the empty state (`e126`), **Add car** (`e122`), the dialog (`e138`), **Brand** (`e149`), **Model** (`e152`), **Mileage** (`e156`), and **Add** (`e161`). Each control matched once at the relevant step.
- The native selects showed `Audi` and `TT` selected. Mileage was `12000`, and **Add** was enabled.
- After submission the dialog closed. The CLI recorded `https://qauto.forstudy.space/panel/garage` and one visible exact `Audi TT` title (`e183`) in the Garage list. The saved entry displayed mileage `12000`.
- The CLI returned `Browser 'hw71-add-car-retry-1' closed`.

- FACTS: The approved test command ran once. The runner reported one test, one worker, and one pass with exit code `0`. The starter's configured retry was unused.
- ASSUMPTIONS: The initial CLI snapshot most likely hit the same `EPERM` observed in the probe. The original connection error code was unavailable.
- RISKS: Later runs depend on the live QAuto site and the observed Garage route, empty-state text, and accessible form labels.
- HUMAN CORRECTION: The reviewer accepted the verified locator inventory, directed the test to use the live **Add** button, and approved the implementation and targeted run.
- DECISION: `STOP` pending publication approval. The automated test result is `PASS`.

## Independent headed execution

- Tool: Playwright Test CLI, run independently by the user
- Command: `node --env-file=.env ./node_modules/playwright/cli.js test tests/add-car.spec.ts --project=chromium --headed`
- Working directory: `playwright-starter`
- Environment: `chromium` project in headed mode
- Source: User-supplied command and terminal output
- Timestamp and exit code: Unavailable in the supplied excerpt
- Actual: `1 passed (7.8s)`
- Test duration: `5.4s` for the test, `7.8s` total as reported by Playwright
- Result: **PASS**

```text
Running 1 test using 1 worker

  ✓  1 [chromium] › tests/add-car.spec.ts:3:5 › guest can add an Audi TT to Garage (5.4s)

  1 passed (7.8s)
```

### User-confirmed HTML report

| Outcome | Count |
| --- | ---: |
| Passed | 1 |
| Failed | 0 |
| Flaky | 0 |
| Skipped | 0 |

The original headless runner reported `4.3s` for the test and `4.7s` total. The local HTML archive inspected during the audit records `4.316s` for the same test, which rounds to the headless timing.

The user's independent headed transcript reports `5.4s` for the test and `7.8s` total. The user confirmed one pass with zero failures, flaky tests, or skips in the headed HTML report.
