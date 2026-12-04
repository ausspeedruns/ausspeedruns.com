import * as migration_20261120_061124_initial from './20261120_061124_initial';
import * as migration_20261204_232134_product_block_improvements from './20261204_232134_product_block_improvements';

export const migrations = [
  {
    up: migration_20261120_061124_initial.up,
    down: migration_20261120_061124_initial.down,
    name: '20261120_061124_initial',
  },
  {
    up: migration_20261204_232134_product_block_improvements.up,
    down: migration_20261204_232134_product_block_improvements.down,
    name: '20261204_232134_product_block_improvements'
  },
];
