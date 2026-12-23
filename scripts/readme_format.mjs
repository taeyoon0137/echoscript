/**
 * Copyright 2026 Taeyoon Lee. All Right Reserved.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */

import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

import config from "@taeyoon0137/configs/remark";
import { remark } from "remark";

// Use the API because remark-cli cannot load remark through Yarn PnP.
const path = fileURLToPath(new URL("../README.md", import.meta.url));
const file = await remark()
  .use(config)
  .process({ path, value: readFileSync(path) });
for (const message of file.messages) console.warn(String(message));
writeFileSync(path, String(file));
