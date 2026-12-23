/**
 * Copyright 2023 Taeyoon Lee. All Right Reserved.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */

import fs from 'node:fs';
import path from 'node:path';

import { z } from 'zod';

import { Echoscriptrc } from '../src';

import type { ZodType } from 'zod';

/**
 * ### Schema Creation Path
 *
 * The path where the schema will be created.
 */
const SCHEMA_DIR = path.resolve(__dirname, '../schema');

/**
 * ### Schema Name
 *
 * The name to be used when creating the schema.
 */
const SCHEMA_NAME = 'echoscriptrc';

/**
 * ### Schema Path
 *
 * The path where the schema will be located.
 */
const SCHEMA_PATH = path.resolve(SCHEMA_DIR, `${SCHEMA_NAME}.schema.json`);

/**
 * Converts a given ZodType to JSON Schema and saves it.
 */
function main(): void {
  const presetSchema = getSchemaPreset(Echoscriptrc);
  const definition = z.toJSONSchema(presetSchema, { io: 'input' }) as Record<string, unknown>;
  const schema = {
    $ref: `#/definitions/${SCHEMA_NAME}`,
    definitions: {
      [SCHEMA_NAME]: definition,
    },
    $schema: 'http://json-schema.org/draft-07/schema#',
  };
  saveSchema(schema);
}

/**
 * Adds basic properties to a given ZodType so that it can be used to create a schema.
 *
 * @param zodType The ZodType to be used for creation
 * @returns zodType with added preset properties
 */
function getSchemaPreset(zodType: ZodType): ZodType {
  return zodType.and(
    z.object({
      /**
       * ### Schema Path
       *
       * Specifies the path for this schema.
       */
      $schema: z.string(),
    }),
  );
}

/**
 * Converts a given schema object into a string and saves it.
 *
 * @param schema The schema object
 */
function saveSchema(schema: Record<string, unknown>): void {
  fs.writeFileSync(SCHEMA_PATH, `${JSON.stringify(schema, null, 2)}\n`, 'utf-8');
}

main();
