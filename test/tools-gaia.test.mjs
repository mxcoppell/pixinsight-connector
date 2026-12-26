import { test } from 'node:test';
import vm from 'node:vm';
import assert from 'node:assert/strict';
import { createFakeBridge, apiFrom } from './fake-bridge.mjs';
import { tools as astrometryTools } from '../src/tools/astrometry.mjs';
import { catalogStarsPjsr } from '../src/tools/catalog.mjs';
import { gaiaPjsr } from '../src/tools/environment.mjs';
import { GAIA_RELEASES } from '../src/tools/gaia-releases.mjs';

const plateSolve = astrometryTools.find((t) => t.name === 'run_plate_solve');
const SOLVED = '@@SOLVE@@' + JSON.stringify({ solved: true, seconds: 1, summary: [] });
const DR4 = { DataRelease_4: 5, DataRelease_4_SP: 6, DataRelease_4_PT: 7 };
const IDS_195 = ['GaiaDR2_XPSD', 'GaiaEDR3_XPSD', 'GaiaDR3_XPSD', 'GaiaDR3SP_XPSD'];
const IDS_196 = [...IDS_195, 'GaiaDR4_XPSD', 'GaiaDR4SP_XPSD'];

function fakeGaia({ valid, constants }) {
  function Gaia() {}
  Object.assign(Gaia, constants);
  Gaia.prototype.executeGlobal = function () { this.isValid = valid.includes(this.dataRelease); return true; };
  return Gaia;
}

// Runs run_plate_solve's snippet and returns the catalog it handed ImageSolver, or its error.
async function solveWith({ valid, constants = {}, ids = IDS_195, input = {} }) {
  const { ctx, emitted } = createFakeBridge({ replies: [SOLVED] });
  await plateSolve.handler(apiFrom(ctx), { view_id: 'L', ra_deg: 1, dec_deg: 2, pixel_scale: 1, ...input });
  let catalog = null;
  function ImageSolver() {
    this.solverCfg = {};
    this.metadata = {};
    this.initialize = () => {};
    this.solveImage = () => { catalog = this.solverCfg.catalog; return false; };
  }
  const out = vm.runInNewContext(emitted[0], {
    ImageSolver, Gaia: fakeGaia({ valid, constants }), JSON, Math, Date, isNaN,
    CatalogRegistry: { findById: (id) => (ids.includes(id) ? {} : null) },
    CatalogMode: { LocalXPSDServer: 1 },
    ImageWindow: { windowById: () => ({ isNull: false, keywords: [], hasAstrometricSolution: false }) },
    File: { directoryExists: () => true },
    console: { beginLog() {}, endLog() { return ''; } },
  });
  return { catalog, res: JSON.parse(out.slice('@@SOLVE@@'.length)) };
}

test('run_plate_solve takes the newest release that is valid on the install (issue #52)', async () => {
  const of = async (o) => (await solveWith(o)).catalog;
  assert.equal(await of({ valid: [4] }), 'GaiaDR3SP_XPSD');
  assert.equal(await of({ valid: [3, 4] }), 'GaiaDR3SP_XPSD');
  assert.equal(await of({ valid: [3] }), 'GaiaDR3_XPSD');
  assert.equal(await of({ valid: [4, 5, 6], constants: DR4, ids: IDS_196 }), 'GaiaDR4_XPSD');
  assert.equal(await of({ valid: [4, 6], constants: DR4, ids: IDS_196 }), 'GaiaDR4SP_XPSD');
});

test('run_plate_solve with nothing recognised as valid uses Gaia_XPSD where ImageSolver has it, else DR3/SP', async () => {
  assert.equal((await solveWith({ valid: [], ids: [...IDS_196, 'Gaia_XPSD'] })).catalog, 'Gaia_XPSD');
  assert.equal((await solveWith({ valid: [] })).catalog, 'GaiaDR3SP_XPSD');
});

test('run_plate_solve data_release forces that release, and fails without solving when it is not available', async () => {
  assert.equal((await solveWith({ valid: [3, 4], input: { data_release: 'DR3' } })).catalog, 'GaiaDR3_XPSD');
  for (const data_release of ['DR2', 'DR4']) {
    const { catalog, res } = await solveWith({ valid: [4], input: { data_release } });
    assert.equal(catalog, null);
    assert.match(res.error, new RegExp(`Gaia ${data_release} is not available`));
  }
});

test('catalog_stars searches DR4 first where the build has it, and reads the columns the Gaia process declares', () => {
  const row = [0.5, 0.5, 0, 0, 0, 0, 8, 9, 7];
  const Gaia = fakeGaia({ valid: [4, 5], constants: { ...DR4, sources_magG: 6, sources_magBP: 7, sources_magRP: 8 } });
  const get = Gaia.prototype.executeGlobal;
  Gaia.prototype.executeGlobal = function () { this.sources = [row]; return get.call(this); };
  const w = {
    isNull: false, hasAstrometricSolution: true,
    mainView: { image: { width: 100, height: 100, numberOfChannels: 1, sample: () => 0.1 } },
    imageToCelestial: (p) => ({ x: p.x / 100, y: p.y / 100 }),
    celestialToImage: (p) => ({ x: p.x * 100, y: p.y * 100 }),
  };
  const order = GAIA_RELEASES.map((r) => [r.name, r.id]);
  const out = JSON.parse(vm.runInNewContext(
    catalogStarsPjsr({ viewId: 'V', magLimit: 14, magLow: -2, release: null, order, marginFraction: 0, saturationLevel: null, supplement: [], mergePx: 3 }),
    { Gaia, Point: function (x, y) { this.x = x; this.y = y; }, JSON, Math, isFinite, console: { beginLog() {}, endLog() { return ''; } }, ImageWindow: { windowById: () => w } },
  ));
  assert.equal(out.release, 'DR4');
  assert.equal(out.list[0].G, 8);
  assert.equal(out.list[0].BP_RP, 2);
});

test('inspect_environment reports the DR4 releases only on a build that defines them', () => {
  const report = (constants) => JSON.parse(vm.runInNewContext(gaiaPjsr(0, 0), {
    Gaia: Object.assign(function () { this.databaseFilePaths = []; this.sources = []; this.executeGlobal = () => true; }, constants),
    CoreApplication: { versionMajor: 1, versionMinor: 9, versionRelease: 6 },
    console: { beginLog() {}, endLog() { return ''; } }, JSON, Date, String,
  })).releases.map((r) => r.release);
  assert.deepEqual(report({}), ['DR2', 'EDR3', 'DR3', 'DR3/SP']);
  assert.deepEqual(report(DR4), ['DR2', 'EDR3', 'DR3', 'DR3/SP', 'DR4', 'DR4/SP', 'DR4/PT']);
});
