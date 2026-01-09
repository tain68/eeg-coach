// Some RN environments may not have atob/btoa.
import { decode as atob, encode as btoa } from "base-64";

// @ts-ignore
if (global.atob == null) global.atob = atob;
// @ts-ignore
if (global.btoa == null) global.btoa = btoa;
