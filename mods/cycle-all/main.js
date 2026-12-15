import { View, div } from "gpui-kit";
import { spaces, focused, run, nextCommand, checking } from "herdr";

// Cmd+] / Cmd+[ ("cycle-all.next" / "cycle-all.prev" in keys.json): every tab of every space,
// in sidebar order (agents, shells, anything), wrapping from the last space to the first.
// Draws nothing; it sits in a 0px block only so it can receive key commands.
function step(dir) {
  const order = spaces().flatMap((s) => s.tabs.filter((t) => !t.settled).map((t) => t.id));
  if (!order.length) return;
  const at = order.indexOf(focused()?.tab ?? "");
  const next = at < 0 ? order[0] : order[(at + dir + order.length) % order.length];
  if (order.length > 1 || at < 0) run("tab.select", { id: next });
}

export default class CycleAll extends View {
  init(_props, cx) {
    if (checking()) return;
    cx.spawn(async (cx) => {
      for (;;) {
        const c = await nextCommand();
        if (c === "next") step(1);
        else if (c === "prev") step(-1);
      }
    });
  }
  render() { return div(); }
}
