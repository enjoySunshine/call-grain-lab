import { Parser } from "../dist/index.js";

function events(data, step) {
  const ev = [];
  let buf = "";
  function flush() {
    if (buf.length) {
      ev.push("T:" + JSON.stringify(buf));
      buf = "";
    }
  }
  const handler = {
    onparserinit() {},
    onreset() {},
    onend() {},
    onerror(err) {
      flush();
      ev.push("E:" + err.message);
    },
    onclosetag(name, implied) {
      flush();
      ev.push("C:" + name + (implied ? "*" : ""));
    },
    onopentagname(name) {
      flush();
      ev.push("O:" + name);
    },
    onattribute() {},
    onopentag() {},
    ontext(text) {
      buf += text;
    },
    oncomment() {},
    oncdatastart() {},
    oncdataend() {},
    oncommentend() {},
    onprocessinginstruction() {},
  };
  const parser = new Parser(handler, { decodeEntities: true });
  if (!step) parser.end(data);
  else {
    for (let i = 0; i < data.length; i += step) parser.write(data.slice(i, i + step));
    parser.end();
  }
  flush();
  return ev.join(" ");
}

const samples = [
  ["call", "<tool_call>if (a<b) return 1;</tool_call>"],
  ["amp", "<tool_call>if (a&amp;b) return;</tool_call>"],
  ["fake", "<tool_call>keep </tool_cal> inside</tool_call>"],
  ["mid", "<tool_call>x</title>y</tool_call>"],
  ["title", "<title>a&amp;b</title>"],
  ["area", "<textarea>a&amp;b</textarea>"],
  ["script", "<script>a&amp;b</script>"],
  ["para", "<p>a&amp;b</p>"],
  ["after", "<tool_call>if (a<b)</tool_call><title>a&amp;b</title>"],
];

for (const [name, data] of samples) {
  const full = events(data, 0);
  const byte = events(data, 1);
  const step = events(data, 3);
  console.log(name, "full", full);
  console.log(name, "byte", byte === full ? 1 : 0);
  console.log(name, "step", step === full ? 1 : 0);
}
