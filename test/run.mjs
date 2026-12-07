// test/run.mjs —— 一条命令跑全部
import { run as frame } from "./frame.test.mjs"
import { run as ledger } from "./ledger.test.mjs"
import { run as stop } from "./stop.test.mjs"
import { run as scan } from "./scan.test.mjs"
import { run as contract } from "./contract.mjs"

let pass = 0, fail = 0
const ok = (n, c, x) => { c ? pass++ : fail++; console.log((c ? "  ok   " : "  FAIL ") + n + (x !== undefined && !c ? "  -> " + JSON.stringify(x) : "")) }

for (const [name, fn] of [["contract", contract], ["frame", frame], ["ledger", ledger], ["stop", stop], ["scan", scan]]) {
  console.log("\n[" + name + "]")
  try { fn(ok) } catch (e) { fail++; console.log("  FAIL " + name + " threw: " + e.message) }
}
console.log("\n" + "-".repeat(40))
console.log("total=" + (pass + fail) + " pass=" + pass + " fail=" + fail)
process.exit(fail ? 1 : 0)
