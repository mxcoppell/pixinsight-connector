// The Gaia data releases the tools know, newest first: the one table behind run_plate_solve, run_spfc,
// catalog_stars and inspect_environment. A helper module: it exports no `tools` array.
//
// `id` is the Gaia process's dataRelease: a number for a release every supported PixInsight has, or
// the name of a Gaia constant for one only newer builds define (DR4: PixInsight 1.9.6 build 1722).
// `solver` is ImageSolver's catalog id, `spfc` the catalogId of the spectrophotometric ones.
export const GAIA_RELEASES = [
  { name: 'DR4', id: 'DataRelease_4', solver: 'GaiaDR4_XPSD' },
  { name: 'DR4/SP', id: 'DataRelease_4_SP', solver: 'GaiaDR4SP_XPSD', spfc: 'GaiaDR4SP' },
  { name: 'DR3/SP', id: 4, solver: 'GaiaDR3SP_XPSD', spfc: 'GaiaDR3SP' },
  { name: 'DR3', id: 3, solver: 'GaiaDR3_XPSD' },
  { name: 'EDR3', id: 2, solver: 'GaiaEDR3_XPSD' },
  { name: 'DR2', id: 1, solver: 'GaiaDR2_XPSD' },
  { name: 'DR4/PT', id: 'DataRelease_4_PT' },
];
