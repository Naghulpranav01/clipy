const fs = require("node:fs");

const mode = process.env.CLIPY_FAKE_ENGINE_MODE || "ok";
const marker = process.env.CLIPY_FAKE_ENGINE_MARKER;
let decodeCount = 0;

class OfflineRecognizer {
  static async createAsync() {
    if (mode === "throw-load") {
      throw new Error("boom during load");
    }
    if (mode === "exit-load") {
      if (marker) fs.appendFileSync(marker, "load\n");
      process.exit(1);
    }
    return new OfflineRecognizer();
  }

  createStream() {
    return {
      acceptWaveform() {},
    };
  }

  async decodeAsync() {
    decodeCount += 1;
    if (mode === "crash-all") {
      process.exit(1);
    }
    if (mode === "crash-second-once" && decodeCount === 2 && marker && !fs.existsSync(marker)) {
      fs.writeFileSync(marker, "crashed");
      process.exit(1);
    }
    return {
      text: "hello",
      tokens: ["hello"],
      timestamps: [0.1],
      lang: "en",
    };
  }
}

module.exports = { OfflineRecognizer };
