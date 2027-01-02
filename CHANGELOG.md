# Changelog

Each release's full notes are on its [GitHub release](https://github.com/mxcoppell/pixinsight-connector/releases).

## 2.6.5

**The workspace scan reads the headers of multi-image XISF files faster.** It was checked on synthetic files; it was not run on a live PixInsight.

- `scan_workspace` stops decoding an XISF header at the second image, since it reports only the first. A malformed character reference in a later image no longer leaves the file without metadata. (#75)

Thanks to @Bulquerque for the improvement.

## 2.6.4

**One fix to what the workspace scan reports.** It has unit tests on local fixtures; it was not run on a live PixInsight.

- `scan_workspace` lists a truncated XISF file without metadata instead of reporting partial values from its incomplete header. (#73)

Thanks to @Bulquerque for the fix.

## 2.6.3

**Three fixes to what the scan and measurement tools report.** Each has unit tests on synthetic data; none was run on a live PixInsight.

- `scan_workspace` reports `hasWCS: true` for a FITS CD matrix that has only the off-diagonal `CD1_2` and `CD2_1`, as a quarter-turn solution can. (#68)
- `scan_workspace` takes an XISF file's filter, exposure and astrometric solution from its first image only, instead of mixing in those of later images. (#70)
- `measure_highlight_texture` no longer picks a wrong automatic radius for a subject far down a tall mosaic. (#71)

CI no longer runs the tests on macOS; macOS remains supported.

Thanks to @loaff123 and @lord7a7 for the fixes.

## 2.6.2

**Two fixes to what the comparison and scan tools report.** Each has unit tests on synthetic data; neither was run on a live PixInsight.

- `compare_images` raises an error naming the channel when a pixel difference in the compared region is NaN or infinite. Before, it could report the views as identical with no mean difference. Two views holding the same infinity at a pixel also raise it. (#64)
- `scan_workspace` joins FITS header strings continued over `CONTINUE` cards instead of cutting them off at the first card. (#66)

Thanks to @loaff123 and @404rez for the fixes.

## 2.6.1

**Three fixes to what the measurement and scan tools report.** Each has unit tests on synthetic data; none was run on a live PixInsight.

- `measure_ringing` and `measure_core_clipping` now find the brightest block when no block has a positive mean, and `measure_core_clipping` reports a negative peak instead of 0. (#62)
- `measure_tonal_presence` computes the subject fraction from the number of points it actually sampled, so the fraction can change on an image whose width or height is not a multiple of the sampling step. (#61)
- `scan_workspace` reads a FITS exposure time written with a `D` exponent (`1.25D+02`) instead of reporting `null`. (#63)

Thanks to @loaff123, who found and fixed all three.

## 2.6.0

**Gaia DR4 (PixInsight 1.9.6) is used where it is installed.** `run_plate_solve` and `run_spfc` were fixed to Gaia DR3/SP, so they ignored DR4 and failed on a machine that had only DR4 databases. `run_plate_solve` now takes the newest release the install reports valid (DR4, DR4/SP, DR3/SP, DR3, EDR3, DR2), and `run_spfc` leaves the catalog at the process's own default. Both take an optional `data_release` to force one. (#52)

- `catalog_stars` and `inspect_environment` know DR4, DR4/SP and DR4/PT. `catalog_stars` searches the newest valid release when none is named.
- On a machine with DR3/SP, `run_plate_solve` still solves against DR3/SP unless a DR4 database is valid. A machine with only DR3, EDR3 or DR2 can now plate solve.
- Checked on PixInsight 1.9.5, which has no DR4. The DR4 paths have unit tests only and were not run on PixInsight 1.9.6.

**On Windows, the core settings file is found under `%APPDATA%\Pleiades`.** `doctor` reported it missing and `run_mgc` saw no configured MARS databases; `%APPDATA%\PixInsight` is still tried. (#53)

**A folder inside the Windows system folder (`C:\Windows`) is no longer accepted as the workspace.** Claude Desktop with no target folder set started in `C:\Windows\system32` and reported it usable. (#48)

Thanks to @tomansi, @jin-young and @Supermarine369 for the reports.

## 2.5.8

**Five measurement tools now include the complete blocks along the bottom and right edges of an image.** Their block scans stopped one block early when a block ended exactly at the image boundary, so an image whose width or height is a multiple of the block size lost its last column or row of blocks; `measure_clipped_blocks` reported zero blocks on a fully clipped 50×50 image at its default block size. Partial blocks at the edges are still skipped. The fix has unit tests on synthetic images that fail on the old code; it was not run on a live PixInsight. (#56)

- The tools are `measure_ringing` and `measure_core_clipping` (64 px blocks), `measure_clipped_blocks` (`block_size`, default 50), `measure_subject_detail` (32 px) and `measure_highlight_texture` (16 px, counted from the edge of its region of interest). Results on images where no block ends exactly at the right or bottom boundary are unchanged.

Thanks to @loaff123, who found and fixed it.

## 2.5.7

**Security: `hono` is bumped from 4.13.18 to 4.13.28 to fix [GHSA-fchq-xxfc-3c5m](https://github.com/advisories/GHSA-fchq-xxfc-3c5m) (low), an unchecked `Host` header in its AWS Lambda adapters, along with the other security fixes in [hono's releases](https://github.com/honojs/hono/releases) up to 4.13.28.** `hono` reaches the connector only transitively, through `@modelcontextprotocol/sdk`, whose HTTP server transport uses it; the connector serves over stdio and never calls `hono`. Lockfile-only change, no behaviour change. (#54)

- The `.mcpb` bundle on the GitHub release is built from the lockfile, so the 2.5.6 bundle shipped 4.13.18; this release's bundle ships 4.13.28. The npm package does not ship the lockfile, so a fresh `npm install -g pixinsight-connector` or `npx -y pixinsight-connector` resolves `hono` itself.

## 2.5.6

**Security: `cross-spawn` is bumped from 7.0.6 to 7.1.2 to fix [GHSA-m6qr-m48x-3xhh](https://github.com/advisories/GHSA-m6qr-m48x-3xhh) (high), argument injection on Windows through backslashes before a double quote.** `cross-spawn` reaches the connector only transitively, through `@modelcontextprotocol/sdk`, whose stdio client uses it; the connector's own code launches PixInsight with Node's `child_process` and never calls `cross-spawn`. Lockfile-only change, no behaviour change. (#50)

- The `.mcpb` bundle on the GitHub release is built from the lockfile, so every bundle up to 2.5.5 shipped 7.0.6; this release's bundle ships 7.1.2. A fresh `npm install -g pixinsight-connector` or `npx -y pixinsight-connector` already resolved a fixed 7.1.x, because the npm package does not ship the lockfile.

## 2.5.5

**`scan_workspace` now reports `hasWCS: true` for solutions saved by PixInsight 1.9.5 and later.** It required the `PCL:AstrometricSolution:*` property ids that PixInsight 1.8.9-2 to 1.9.4 wrote. 1.9.5 stores the solution in the standard XISF namespace, `AstrometricSolution:*` (only the `Generation` and `Grid` sub-blocks keep the `PCL:` prefix), so every file it saved was reported as having no solution. The fix has unit tests that fail on the old code and an opt-in live test (`PIXINSIGHT_CONNECTOR_LIVE=1`) that was run on PixInsight 1.9.5 and fails on the old scanner.

- The projection system, reference celestial coordinates and linear transformation matrix are accepted from either namespace, so files from 1.8.9-2 to 1.9.4 are still reported. The tool description says which PixInsight versions write which form. (#46)
- `hasWCS` now follows what PixInsight itself builds a solution from: the reference pixel (`ReferenceImageCoordinates`, or the `CRPIX1` and `CRPIX2` cards) is required, and a standard block whose `Version` major is not 1 does not count. Every real solved file checked, from PixInsight 1.9.3 and 1.9.5, is unaffected. (#46)

Thanks to @jin-young, who reported it with the exact property ids and the fix. (#45)

## 2.5.4

**Four tools that failed, reported success while changing nothing, or left state behind are fixed.** Each ships with a unit test that fails on the old code and an opt-in live test (`PIXINSIGHT_CONNECTOR_LIVE=1`) that was run on PixInsight 1.9.5.

- `multi_scale_enhance` failed on every grayscale view: its mono branch built the mask with `cloneView`, which is not a PJSR method (`w.mainView.window.cloneView is not a function`). The mask is now a one-channel copy of the view's image, built the way the other tools build a grayscale working window. The colour branch (ChannelExtraction, CIE L\*) is unchanged. (#40)
- `run_curves` with channel `L`, `S`, `R`, `G` or `B` on a grayscale view ran, replied `Curves (L) applied.` and changed no pixel, because CurvesTransformation applies only its RGB curve to a grayscale image. It now refuses those channels on a grayscale view before any PJSR is sent, and says why. Channel `RGB` on a grayscale view and every channel on a colour view run as before, and the tool description states the rule. (#41)
- `ha_inject_red`, `ha_inject_luminance`, `continuum_subtract_ha`, `dynamic_narrowband_blend`, `create_synthetic_luminance`, `star_protected_blend` and `restore_star_color` combine a second view with their target through PixelMath, which reads the other view at the same pixel coordinates whatever its size. Given a view a few pixels smaller than the target, each blended shifted content and reported success. Each now compares the views' widths and heights first and, when they differ, returns an error naming every view's size, with no view changed. (#42)
- `dynamic_narrowband_blend` left its temporary `__nb_blend_mask` window open when a step failed, and a failure after the mask was attached would have left it on the target as a hidden mask for every later process. The mask's lifetime is now one `try`/`finally`, and a grayscale target is refused up front with `target must be color`. (#43)

Thanks to @akshay87kumar, who found all four problems, fixed them, and tested each one against a live PixInsight.

## 2.5.3

**Security: transitive dependencies are pinned to patched versions.** `npm audit` flagged two packages from `@modelcontextprotocol/sdk`'s HTTP and server stack; the connector is a stdio server and uses none of the affected code paths, but the lockfile now carries the fixed versions so `npm audit` is clean for everyone who installs it. No direct dependency changed.

- `@hono/node-server` 2.1.5 → 2.1.8 (GHSA-qv5m-9pm6-hqp3, medium: an unhandled `ECONNRESET` on the socket during an asynchronous WebSocket upgrade crashes the process; GHSA-jpvv-r467-5p4w, medium: a backslash in the request path was parsed as a path separator, bypassing path-based access control at a reverse proxy).
- `hono` 4.13.11 → 4.13.18 (GHSA-4m76-xfj5-7975, GHSA-h7mg-cq63-vhpq, GHSA-3gg2-335m-rxc6, GHSA-46wx-v44x-9hh2 and GHSA-4h7h-rv7c-7m2v, low to medium: mount-prefix middleware bypass, wildcard middleware skips, `css` helper HTML injection, `csrf()` missing `text/ping` and `validator('form')` skipping multipart requests).

## 2.5.2

**Security: transitive dependencies are pinned to patched versions.** `npm audit` flagged seven packages from `@modelcontextprotocol/sdk`'s HTTP and server stack; the connector is a stdio server and uses none of the affected code paths, but the lockfile now carries the fixed versions so `npm audit` is clean for everyone who installs it. No direct dependency changed.

- `hono` 4.13.8 → 4.13.11 (GHSA-5r4p-p66f-jhc7, medium: `serveStatic` decoded the request path twice, so middleware mounted on a static path could be skipped).
- `@hono/node-server` 2.1.1 → 2.1.5 (GHSA-rmxm-3fg6-px4f, medium: the same double decoding in `serveStatic`).
- `body-parser` 2.3.0 → 2.4.0 (GHSA-27r3-jxmh-p828, high: denial of service via trailing bytes after a compressed request body).
- `qs` 6.16.0 → 6.17.1 (GHSA-6pq8-jhm2-2vcw, medium: `qs.stringify` with `arrayFormat: 'comma'` threw on an array element with a non-callable `toString`).
- `fast-uri` 3.1.8 → 3.1.9 (GHSA-w74x-v6f9-j3xg, GHSA-xhq7-xmqj-769h, GHSA-wjr9-j795-jxcr and GHSA-333x-w4r6-6crp, low to medium: URI scheme spoofing, path-equivalence and host-confusion issues).
- `ip-address` 10.7.2 → 10.7.5 (GHSA-rxp7-6hxx-x8q5, medium: a zone identifier in `Address6` was matched in quadratic time before its length check).
- `zod` 4.6.5 → 4.6.7 (GHSA-mrhx-c7xc-m3w5, high: memory exhaustion while validating oversized constrained collections).

## 2.5.1

**Security: `@modelcontextprotocol/sdk` is now `^1.31.0`** (locked at 1.32.1). `npm audit` flagged 1.12.0 through 1.30.1 as high severity (GHSA-6qxp-vccf-f47h: the SDK's OAuth client could send credentials to an authorization server chosen by the MCP server). The connector is a stdio server and uses neither the OAuth client nor an HTTP transport, which the advisory lists as not affected, so nothing was exposed; the new floor keeps `npm audit` clean for everyone who installs it.

**Documentation.** This repository is the PixInsight toolbox, not a directory of other people's skills or packs, so it no longer asks for listings.
- `COMMUNITY.md` is retitled "Companion skills and packs" and lists only the maintainer's own entries; its "Add yours" section is now "Write your own" and says to keep a skill or pack in your own repository.
- The README, QUICKSTART and CONTRIBUTING no longer ask for a PR that adds a row to it, and the issue-template link for technique questions points at the companion skills repository.

## 2.5.0

**A parameter the installed process does not have is refused, not ignored.** PJSR accepts an assignment to a name a process lacks and ignores it when the process runs, so a removed or misspelled parameter changed nothing and reported nothing. Every tool built with `defineProcessTool`, `run_process` and the hand-written tools in `processes.mjs` now check the parameters they are about to assign and fail with `<Process> has no parameter <name> in this PixInsight installation`. Checked live on PixInsight 1.9.5 build 1706: every parameter those tools set was run through the check, and the ones below were the only misses.
- `run_bxt` set `AI`, `nonstellar_then_stellar` and `sharpen_stellar`, and none of them exists in the unified RC Astro module, so the `sharpen_stellar` input never reached BlurXTerminator (its `sharpen_stars` stayed at the process's own value). It now sets `sharpen_stars` from `sharpen_stellar` and no longer sets the other two; `adjust_star_halos` is used in place of its alias `adjust_halos`. `run_bxt`, `run_nxt` and `run_sxt` take an optional `ml_version`.
- Dead assignments removed: `run_abe` (`useBezierSurface`, `verbosity`) and `run_hdrmt` (`scalingFunctionNoiseLayers`). `run_spcc` set `backgroundNeutralizationEnabled`, which SPCC does not have; it now sets `neutralizeBackground = true`, which is the value SPCC already had by default.
- The other tools that build PJSR by hand (PixelMath, StarAlignment, the channel and detail tools) are not checked yet.

**New `verify_astrometry`.** Runs the engine of PixInsight's AstrometricSolutionVerifier script (1.9.5 and later) on an open view, without its dialog, deviation map, graphs, files or new windows, and returns JSON: star counts, the catalogue and limit magnitude, the deviations (median, sigma, rms, 90th and 99th percentile, maximum) in pixels and arcseconds over the stars kept by sigma clipping and over all matched stars, the median bias, and the grid cell with the largest median deviation (with at least 3 stars) and its position. The script's own source is read from the install and translated (PixInsight's preprocessor does not run on evaluated code); a directive it cannot translate stops the call with its text. The script asks Gaia for the best available of DR3, EDR3 and DR2, which never includes DR3/SP, so on an install whose only database is DR3/SP it stops with "The Gaia process is not working"; the tool uses DR3/SP when no other release is valid and leaves the script alone when its text has changed. Live, on a 4814 x 3213 luminance master solved by `run_plate_solve` (Gaia DR3/SP only on this machine): 3860 of 40156 detected stars matched, median deviation 0.069 px (0.106") over the 3673 retained stars, in 4 s, with no window left open.

**`run_plate_solve` takes `recursive_splines`** (ImageSolver 6.5.0, PixInsight 1.9.5): ImageSolver's "Recursive surface splines" distortion option, off by default in ImageSolver. Omitted, the option keeps the value ImageSolver has; against an ImageSolver without the option the call fails. The result states whether distortion correction and recursive splines were on. The other solver options the tool turns off (model file, star and distortion windows, error image) are unchanged; ImageSolver 6.5.0 adds no new output. Live, same master and seed: `false` gave median 0.0735 px (711 control points), `true` 0.0688 px (710 control points, 13 rejected), each verified with `verify_astrometry`.

**`inspect_environment` has a `processes` section**, part of the default sections: the PixInsight core version, revision, build and codename (here 1.9.5, build 1706), whether MultiscaleAdaptiveStretch, MultiscaleGradientCorrection, BlurXTerminator, NoiseXTerminator and StarXTerminator are installed processes (nothing is instantiated), and whether ImageSolver, AstrometricSolutionVerifier, DistortionEvaluator, FFTRegistration and MosaicByCoordinates are installed scripts, with the version each declares. The other sections are unchanged.

Not verified against a real PixInsight: installs other than this one (PixInsight 1.9.5 build 1706 on macOS); the parameter check on Windows and Linux layouts beyond the path tests; `verify_astrometry` on an install that has a full Gaia DR3 database (the DR3/SP fallback was the path exercised live).

## 2.4.1

- `run_spcc`: narrowband mode takes the real filter centre and width per channel (`red_`, `green_`, `blue_` `wavelength_nm` and `bandwidth_nm`). Until now the bands stayed at PixInsight's defaults (656.3, 500.7 and 500.7 nm, 3 nm each), which is wrong for a 5 nm H-alpha filter: on one H-alpha 5 nm + [O III] 3 nm dataset the H-alpha/[O III] scale read 1.003 with the default widths and 0.966 with the real ones. Narrowband mode without bandwidths now says so in its result, and the parameters are refused outside narrowband mode. The description also says to use a solar-type white reference ("G2V Star") for star colour: the default "Average Spiral Galaxy" made the scale 0.741.

## 2.4.0

- New `reproject_to_reference`: resamples a plate-solved image onto the pixel grid of another plate-solved image through the two astrometric solutions (PixInsight's astrometric reprojection, called directly, so no script library is needed). One interpolation, default Lanczos3 with clamp 0.3. The result is a new 32-bit float view with the reference's size and solution; the source is untouched, and an empty result (no overlap) is reported. In one live check with masters from two telescopes on a 9549x6361 grid it took 3 s and left a star-centroid residual of 0.39 px, where StarAlignment had left 0.92 px on the same pair.
- `run_sxt`: the default `overlap` is now 0.5 (it was 0.10). The old default left a faint rectangular tile grid, cells of about 470 px, in linear starless images. Pass `overlap` to override.

## 2.3.0

**No more hidden dialogs or silent damage.**
- `crop_image` with all margins 0 runs nothing. Crop, and every process run through `run_process` or a declared process tool, runs with `noGUIMessages`, so PixInsight writes confirmations to the Process Console instead of opening a dialog that stalls the bridge. `crop_image` says when the crop removed the astrometric solution.
- New `ensure_dir` creates a folder inside `output/` or the state folder. `export_image`, `save_preview` and `align_to_reference` fail, naming the path, when `saveAs` returns false.
- `run_pixelmath` and `pixelmath_new_image` report, per channel, the fraction of samples truncated to [0,1]. `pixelmath_new_image` copies `size_from`'s astrometric solution.
- `run_mgc` refuses a mono image without `filter`.
- `get_image_stats` reports the fractions of samples at exactly 0 and exactly 1.

**Bridge and jobs.**
- A "busy" heartbeat left by a PixInsight that was killed, restarted, or whose command finished is cleared on the next call, and PixInsight and the watcher start again. It used to block every call until the file was removed by hand. `doctor` reports the heartbeat.
- A watcher launch into a PixInsight the connector just started is sent again if it does not come up within 10 s.
- `run_pjsr` and `run_pjsr_file` take `async`: the code runs as a job, `job_status` reports its state (queued, running, ending, done, failed, cancelled, stopped), progress and result, and `cancel_job` stops it at its next `processEvents()`. Scripts can call `mcpProgress(text)` and `mcpCancelRequested()`.
- Calls that use PixInsight are refused while a job runs, or while a `run_wbpp` run is alive in the workspace.
- A call that shows no progress for 90 s (`PIXINSIGHT_CONNECTOR_DIALOG_HINT_MS`) says PixInsight may be showing a dialog.

**New tools.**
- `set_stf`: sets PixInsight's auto-stretch as a view's STF, or copies another view's.
- `save_preview` takes an optional STF (`stf_from`, or `stf_m` with `stf_c0`), a `crop` rectangle and a `downsample` factor.
- `catalog_stars`: local Gaia stars over a solved view, one search per call, with a supplement list for the brightest stars.
- `compare_images`: per-channel max, mean and p99 absolute difference, and the out-of-range fractions.
- `resample_image`: IntegerResample, or Resample by a factor or to a reference size, with no confirmation dialog; it reports plate-solution loss.
- `align_files`: StarAlignment file to file, in batches of at most 20, with a matrix-only mode that keeps no image files.
- `run_wbpp` / `wbpp_status`: headless WBPP in a separate PixInsight instance, passing only the given parameters. Dark optimization and drizzle go through a pipeline-builder script.

**Other changes.**
- `run_plate_solve` retries with wider scale seeds and reports solved scale ÷ expected scale (the failed seeds' console errors do not flag a solve that succeeded). An image that already has a solution is now really re-solved.
- `docs/troubleshooting.md` covers stale heartbeats, jobs and cancel limits, hidden dialogs, plate-solution loss, `saveAs` error boxes, StarAlignment batching and matrix mode, Gaia, WBPP, and PJSR pitfalls.

## 2.2.3

- `QUICKSTART.md`: from a new computer to a processed LRGB image. What to install, copyable prompts to install
  the connector and skills and to start processing, the target folder before and after, what a run costs, how to
  build your own skill repository and how to report issues. The README links to it. No code change.

## 2.2.2

- `clone_image` keeps the source's FITS keywords, astrometric solution and view properties in the clone, as
  `export_image` does since 2.2.1. A clone used to hold only the pixels, so it could not stand in for a
  plate-solved or flux-calibrated image.

## 2.2.1

- `describe_process` and `run_process` check that the name is a PixInsight process before instantiating it.
  An abbreviation or any other name that is not a process constructor (`SPCC`, `CheckBox`) now fails with
  `No PixInsight process named SPCC. The name is a PJSR process constructor name; list_processes lists the ones
  installed.` instead of PixInsight's bare `SPCC is not defined`. Real process names run exactly as before.
- `export_image` keeps the image's FITS keywords, astrometric solution and view properties (for example SPFC's flux
  calibration) in the file. It used to save a bare pixel copy, so an exported stage file could not be plate-solved
  again from its own metadata or feed `copy_astrometric_solution`.

## 2.2.0

- New tool `inspect_environment`: reports what the PixInsight installation has by asking PixInsight. Gaia answers
  `get-info` for DR2, EDR3, DR3 and DR3/SP (valid, files, magnitude range, mean spectra), plus a 0.1-degree search.
  Each configured MARS file is tested with one MultiscaleGradientCorrection run on a temporary synthetic
  plate-solved image: readable, missing or corrupt, and how many MARS reference images cover a given position.
  BlurXTerminator, NoiseXTerminator and StarXTerminator run once on a 64x64 image to report their version, ML
  model version and gpu/cpu. Also free memory and free space on the workspace volume. Temporary images are closed.
- `doctor` and `install` name the companion skills repository, `mxcoppell/pixinsight-connector-skills`.
- A Gaia release with no database files reports `valid: false`; a console error PixInsight prints during the
  query (`No database files have been selected`, seen on the first query of a session) is reported in that
  release's `error` instead of failing the call.

## 2.1.3

- `run_pjsr` and every other tool report what a failing script actually threw. PixInsight's own methods and process
  setters throw a plain string, not an Error, which was reported as `Script error: undefined`; an invalid process
  parameter now reads, for example, `Script error: IntegerResample.downsamplingMode(): Invalid argument type: signed
  integer value expected.`
- A script that throws a falsy value (`undefined`, `0`, `""`, `false`, `null`) fails instead of being reported as a
  success.

## 2.1.2

- `doctor` has a `pixinsight-mcp` check: it fails when the 1.x command (this connector's old name) is still on
  PATH, and says to uninstall it and register one server, `pixinsight`, with the command `pixinsight-connector`.
  Two servers driving one PixInsight compete for its single script slot.
- The README says how to move from pixinsight-mcp 1.x without registering a second server.

## 2.1.1

- Published on npm as `pixinsight-connector` and listed in the MCP registry as
  `io.github.mxcoppell/pixinsight-connector`. Install with `npm install -g pixinsight-connector`, or register
  `npx -y pixinsight-connector`; `git` is no longer needed. The `install` command and the doctor hints print the
  npm form.
- Releases are published from the `v*` tag by CI, to npm with provenance and then to the MCP registry.

## 2.1.0

- `measure_stars` locates each star's half-maximum crossing to a fraction of a pixel, interpolating linearly between
  the samples either side, instead of reporting the first whole pixel below it. `median_fwhm_px` is no longer
  quantized to 0.5 px, so small changes such as a sharpening pass show up. Values are up to 1 px lower than 2.0.0
  reported for the same stars; the half-of-peak definition is unchanged. Checked against real PixInsight: Gaussian
  stars of FWHM 3.53, 3.77 and 5.89 px measure 3.55, 3.77 and 5.90 px (2.0.0 reported 4.0, 4.0 and 6.0).

## 2.0.0

The connector continues as **pixinsight-connector**, a new repository with the same tools and behaviour as
pixinsight-mcp 1.2.2. The history of 1.x is in the archived
[mxcoppell/pixinsight-mcp](https://github.com/mxcoppell/pixinsight-mcp) repository.

Breaking changes, all renames:

- Package and command: `pixinsight-mcp` → `pixinsight-connector`. Install with
  `npm install -g github:mxcoppell/pixinsight-connector#v2.0.0` and register the command `pixinsight-connector`.
  The MCP server name stays `pixinsight`, so tool names seen by agents do not change.
- Environment variables: `PIXINSIGHT_MCP_*` → `PIXINSIGHT_CONNECTOR_*` (`WORKSPACE`, `STATE`, `PACKS`, `LOG`,
  `AUTOSTART`, `AUTOLAUNCH`, `LINGER_MS`, `LAUNCH_PORT`). The old names are no longer read.
  `PIXINSIGHT_BIN` and `PIXINSIGHT_DIR` are unchanged.
- MCP registry name: `io.github.mxcoppell/pixinsight-connector`.

Also: a shorter README built around the toolbox/knowledge split; the tool list, setup reference and
troubleshooting moved to `docs/`.
