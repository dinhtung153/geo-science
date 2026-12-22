import * as migration_20261222_031145_initial from './20261222_031145_initial';

export const migrations = [
  {
    up: migration_20261222_031145_initial.up,
    down: migration_20261222_031145_initial.down,
    name: '20261222_031145_initial'
  },
];
