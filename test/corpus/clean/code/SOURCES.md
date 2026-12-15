# Clean code corpus sources

Every file here is copied verbatim, license header included, from the repo and commit below.
`scripts/fetch-code-corpus.sh` holds the selection rule and rebuilds this folder:
in each repo at its pinned commit (dated before 2022-01-01, license MIT, Apache-2.0 or BSD),
take the first 5 files by sorted path under the listed directory that have the language's
extension and more than 50 lines, skipping test and generated files.
Terraform is the one exception: it takes the module's own `variables.tf` and
`outputs.tf` first, then fills up to 5 by the same rule. Sorted paths put
`examples/` ahead of them, and the root files are where the `description` lines
are, so without this the Terraform rules would barely be exercised.
File names are `<repo>__<path with / as _>`.

## Repos

| lang | repo | commit | license | why it fits |
| --- | --- | --- | --- | --- |
| go | [spf13/cobra](https://github.com/spf13/cobra) | `178edbb247f3` | Apache-2.0 | CLI library used by kubectl and hugo; long, hand-written doc comments. |
| go | [gorilla/mux](https://github.com/gorilla/mux) | `98cb6bf42e08` | BSD-3-Clause | HTTP router with a tutorial-style doc.go; a classic of idiomatic Go comments. |
| rust | [dtolnay/anyhow](https://github.com/dtolnay/anyhow) | `871be23b2c33` | MIT OR Apache-2.0 | Error library by a prolific Rust author; dense rustdoc and inline reasoning comments. |
| rust | [rust-lang/log](https://github.com/rust-lang/log) | `9d4206770dd9` | MIT OR Apache-2.0 | The rust-lang logging facade; rustdoc with examples and `Note that` phrasing. |
| php | [guzzle/guzzle](https://github.com/guzzle/guzzle) | `ee0a041b1760` | MIT | PHP HTTP client with PHPDoc on every method. |
| php | [slimphp/Slim](https://github.com/slimphp/Slim) | `44d3c9c0bfcc` | MIT | PHP micro framework; error renderers print HTML and JSON. |
| js | [expressjs/express](https://github.com/expressjs/express) | `ea537d907d61` | MIT | Node web framework in plain JS with JSDoc blocks. |
| js | [axios/axios](https://github.com/axios/axios) | `53d6d37556a3` | MIT | HTTP client in plain JS; adapters full of short inline comments. |
| ts | [colinhacks/zod](https://github.com/colinhacks/zod) | `fdd708493e44` | MIT | TypeScript schema library; includes benchmark code with empty catches. |
| ts | [ReactiveX/rxjs](https://github.com/ReactiveX/rxjs) | `2e25e2e466ff` | Apache-2.0 | TypeScript library with long TSDoc prose. |
| sh | [bats-core/bats-core](https://github.com/bats-core/bats-core) | `99d64eb017ab` | MIT | Bash test runner; library code in .bash files. |
| sh | [asdf-vm/asdf](https://github.com/asdf-vm/asdf) | `9ee24a3a75e2` | MIT | Version manager written in Bash, one file per command. |
| sh | [ohmyzsh/ohmyzsh](https://github.com/ohmyzsh/ohmyzsh) | `116fc2feaa40` | MIT | Shell framework; install and upgrade scripts that print to the user. Added because bats-core has only 4 qualifying files. |
| tf | [terraform-aws-modules/terraform-aws-vpc](https://github.com/terraform-aws-modules/terraform-aws-vpc) | `89a916e825a6` | Apache-2.0 | Widely used AWS module; root variables.tf and outputs.tf carry hundreds of descriptions. |
| tf | [terraform-aws-modules/terraform-aws-eks](https://github.com/terraform-aws-modules/terraform-aws-eks) | `e90c877a741a` | Apache-2.0 | Widely used AWS module; root variables.tf and outputs.tf plus examples. |

## Files

| file | repo | commit | path | license |
| --- | --- | --- | --- | --- |
| go/cobra__args.go | spf13/cobra | `178edbb247f3` | args.go | Apache-2.0 |
| go/cobra__bash_completions.go | spf13/cobra | `178edbb247f3` | bash_completions.go | Apache-2.0 |
| go/cobra__bash_completionsV2.go | spf13/cobra | `178edbb247f3` | bash_completionsV2.go | Apache-2.0 |
| go/cobra__cobra.go | spf13/cobra | `178edbb247f3` | cobra.go | Apache-2.0 |
| go/cobra__cobra_cmd_add.go | spf13/cobra | `178edbb247f3` | cobra/cmd/add.go | Apache-2.0 |
| go/mux__doc.go | gorilla/mux | `98cb6bf42e08` | doc.go | BSD-3-Clause |
| go/mux__middleware.go | gorilla/mux | `98cb6bf42e08` | middleware.go | BSD-3-Clause |
| go/mux__mux.go | gorilla/mux | `98cb6bf42e08` | mux.go | BSD-3-Clause |
| go/mux__regexp.go | gorilla/mux | `98cb6bf42e08` | regexp.go | BSD-3-Clause |
| go/mux__route.go | gorilla/mux | `98cb6bf42e08` | route.go | BSD-3-Clause |
| rust/anyhow__src_backtrace.rs | dtolnay/anyhow | `871be23b2c33` | src/backtrace.rs | MIT OR Apache-2.0 |
| rust/anyhow__src_chain.rs | dtolnay/anyhow | `871be23b2c33` | src/chain.rs | MIT OR Apache-2.0 |
| rust/anyhow__src_context.rs | dtolnay/anyhow | `871be23b2c33` | src/context.rs | MIT OR Apache-2.0 |
| rust/anyhow__src_ensure.rs | dtolnay/anyhow | `871be23b2c33` | src/ensure.rs | MIT OR Apache-2.0 |
| rust/anyhow__src_error.rs | dtolnay/anyhow | `871be23b2c33` | src/error.rs | MIT OR Apache-2.0 |
| rust/log__src_kv_error.rs | rust-lang/log | `9d4206770dd9` | src/kv/error.rs | MIT OR Apache-2.0 |
| rust/log__src_kv_key.rs | rust-lang/log | `9d4206770dd9` | src/kv/key.rs | MIT OR Apache-2.0 |
| rust/log__src_kv_source.rs | rust-lang/log | `9d4206770dd9` | src/kv/source.rs | MIT OR Apache-2.0 |
| rust/log__src_kv_value.rs | rust-lang/log | `9d4206770dd9` | src/kv/value.rs | MIT OR Apache-2.0 |
| rust/log__src_lib.rs | rust-lang/log | `9d4206770dd9` | src/lib.rs | MIT OR Apache-2.0 |
| php/guzzle__src_Client.php | guzzle/guzzle | `ee0a041b1760` | src/Client.php | MIT |
| php/guzzle__src_ClientInterface.php | guzzle/guzzle | `ee0a041b1760` | src/ClientInterface.php | MIT |
| php/guzzle__src_ClientTrait.php | guzzle/guzzle | `ee0a041b1760` | src/ClientTrait.php | MIT |
| php/guzzle__src_Cookie_CookieJar.php | guzzle/guzzle | `ee0a041b1760` | src/Cookie/CookieJar.php | MIT |
| php/guzzle__src_Cookie_CookieJarInterface.php | guzzle/guzzle | `ee0a041b1760` | src/Cookie/CookieJarInterface.php | MIT |
| php/Slim__Slim_App.php | slimphp/Slim | `44d3c9c0bfcc` | Slim/App.php | MIT |
| php/Slim__Slim_CallableResolver.php | slimphp/Slim | `44d3c9c0bfcc` | Slim/CallableResolver.php | MIT |
| php/Slim__Slim_Error_AbstractErrorRenderer.php | slimphp/Slim | `44d3c9c0bfcc` | Slim/Error/AbstractErrorRenderer.php | MIT |
| php/Slim__Slim_Error_Renderers_HtmlErrorRenderer.php | slimphp/Slim | `44d3c9c0bfcc` | Slim/Error/Renderers/HtmlErrorRenderer.php | MIT |
| php/Slim__Slim_Error_Renderers_JsonErrorRenderer.php | slimphp/Slim | `44d3c9c0bfcc` | Slim/Error/Renderers/JsonErrorRenderer.php | MIT |
| js/express__lib_application.js | expressjs/express | `ea537d907d61` | lib/application.js | MIT |
| js/express__lib_express.js | expressjs/express | `ea537d907d61` | lib/express.js | MIT |
| js/express__lib_request.js | expressjs/express | `ea537d907d61` | lib/request.js | MIT |
| js/express__lib_response.js | expressjs/express | `ea537d907d61` | lib/response.js | MIT |
| js/express__lib_router_index.js | expressjs/express | `ea537d907d61` | lib/router/index.js | MIT |
| js/axios__lib_adapters_http.js | axios/axios | `53d6d37556a3` | lib/adapters/http.js | MIT |
| js/axios__lib_adapters_xhr.js | axios/axios | `53d6d37556a3` | lib/adapters/xhr.js | MIT |
| js/axios__lib_axios.js | axios/axios | `53d6d37556a3` | lib/axios.js | MIT |
| js/axios__lib_cancel_CancelToken.js | axios/axios | `53d6d37556a3` | lib/cancel/CancelToken.js | MIT |
| js/axios__lib_core_Axios.js | axios/axios | `53d6d37556a3` | lib/core/Axios.js | MIT |
| ts/zod__src_ZodError.ts | colinhacks/zod | `fdd708493e44` | src/ZodError.ts | MIT |
| ts/zod__src_benchmarks_object.ts | colinhacks/zod | `fdd708493e44` | src/benchmarks/object.ts | MIT |
| ts/zod__src_benchmarks_union.ts | colinhacks/zod | `fdd708493e44` | src/benchmarks/union.ts | MIT |
| ts/zod__src_helpers_parseUtil.ts | colinhacks/zod | `fdd708493e44` | src/helpers/parseUtil.ts | MIT |
| ts/zod__src_helpers_partialUtil.ts | colinhacks/zod | `fdd708493e44` | src/helpers/partialUtil.ts | MIT |
| ts/rxjs__src_internal_Notification.ts | ReactiveX/rxjs | `2e25e2e466ff` | src/internal/Notification.ts | Apache-2.0 |
| ts/rxjs__src_internal_Observable.ts | ReactiveX/rxjs | `2e25e2e466ff` | src/internal/Observable.ts | Apache-2.0 |
| ts/rxjs__src_internal_ReplaySubject.ts | ReactiveX/rxjs | `2e25e2e466ff` | src/internal/ReplaySubject.ts | Apache-2.0 |
| ts/rxjs__src_internal_Scheduler.ts | ReactiveX/rxjs | `2e25e2e466ff` | src/internal/Scheduler.ts | Apache-2.0 |
| ts/rxjs__src_internal_Subject.ts | ReactiveX/rxjs | `2e25e2e466ff` | src/internal/Subject.ts | Apache-2.0 |
| sh/bats-core__contrib_release.sh | bats-core/bats-core | `99d64eb017ab` | contrib/release.sh | MIT |
| sh/bats-core__lib_bats-core_formatter.bash | bats-core/bats-core | `99d64eb017ab` | lib/bats-core/formatter.bash | MIT |
| sh/bats-core__lib_bats-core_semaphore.bash | bats-core/bats-core | `99d64eb017ab` | lib/bats-core/semaphore.bash | MIT |
| sh/bats-core__lib_bats-core_tracing.bash | bats-core/bats-core | `99d64eb017ab` | lib/bats-core/tracing.bash | MIT |
| sh/asdf__lib_commands_command-current.bash | asdf-vm/asdf | `9ee24a3a75e2` | lib/commands/command-current.bash | MIT |
| sh/asdf__lib_commands_command-export-shell-version.bash | asdf-vm/asdf | `9ee24a3a75e2` | lib/commands/command-export-shell-version.bash | MIT |
| sh/asdf__lib_commands_command-help.bash | asdf-vm/asdf | `9ee24a3a75e2` | lib/commands/command-help.bash | MIT |
| sh/asdf__lib_commands_command-install.bash | asdf-vm/asdf | `9ee24a3a75e2` | lib/commands/command-install.bash | MIT |
| sh/asdf__lib_commands_command-plugin-add.bash | asdf-vm/asdf | `9ee24a3a75e2` | lib/commands/command-plugin-add.bash | MIT |
| sh/ohmyzsh__tools_changelog.sh | ohmyzsh/ohmyzsh | `116fc2feaa40` | tools/changelog.sh | MIT |
| sh/ohmyzsh__tools_check_for_upgrade.sh | ohmyzsh/ohmyzsh | `116fc2feaa40` | tools/check_for_upgrade.sh | MIT |
| sh/ohmyzsh__tools_install.sh | ohmyzsh/ohmyzsh | `116fc2feaa40` | tools/install.sh | MIT |
| sh/ohmyzsh__tools_require_tool.sh | ohmyzsh/ohmyzsh | `116fc2feaa40` | tools/require_tool.sh | MIT |
| sh/ohmyzsh__tools_theme_chooser.sh | ohmyzsh/ohmyzsh | `116fc2feaa40` | tools/theme_chooser.sh | MIT |
| tf/terraform-aws-vpc__outputs.tf | terraform-aws-modules/terraform-aws-vpc | `89a916e825a6` | outputs.tf | Apache-2.0 |
| tf/terraform-aws-vpc__variables.tf | terraform-aws-modules/terraform-aws-vpc | `89a916e825a6` | variables.tf | Apache-2.0 |
| tf/terraform-aws-vpc__examples_complete-vpc_main.tf | terraform-aws-modules/terraform-aws-vpc | `89a916e825a6` | examples/complete-vpc/main.tf | Apache-2.0 |
| tf/terraform-aws-vpc__examples_complete-vpc_outputs.tf | terraform-aws-modules/terraform-aws-vpc | `89a916e825a6` | examples/complete-vpc/outputs.tf | Apache-2.0 |
| tf/terraform-aws-vpc__examples_issues_main.tf | terraform-aws-modules/terraform-aws-vpc | `89a916e825a6` | examples/issues/main.tf | Apache-2.0 |
| tf/terraform-aws-eks__outputs.tf | terraform-aws-modules/terraform-aws-eks | `e90c877a741a` | outputs.tf | Apache-2.0 |
| tf/terraform-aws-eks__variables.tf | terraform-aws-modules/terraform-aws-eks | `e90c877a741a` | variables.tf | Apache-2.0 |
| tf/terraform-aws-eks__aws_auth.tf | terraform-aws-modules/terraform-aws-eks | `e90c877a741a` | aws_auth.tf | Apache-2.0 |
| tf/terraform-aws-eks__data.tf | terraform-aws-modules/terraform-aws-eks | `e90c877a741a` | data.tf | Apache-2.0 |
| tf/terraform-aws-eks__examples_bottlerocket_main.tf | terraform-aws-modules/terraform-aws-eks | `e90c877a741a` | examples/bottlerocket/main.tf | Apache-2.0 |
