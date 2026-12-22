#!/usr/bin/env bun
// atelic-picture-cuts: writes src/content/images.gen.ts and makes every picture cut the built pages name; --check fails a build that names one that is not there.
import { main } from "../src/scripts/picture-cuts";

main();
